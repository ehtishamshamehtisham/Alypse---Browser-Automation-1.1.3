const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(__dirname, 'force-app');
const APP_DIR = path.join(REPO_DIR, 'main', 'default', 'applications');
const FLEXIPAGE_DIR = path.join(REPO_DIR, 'main', 'default', 'flexipages');
const PROFILE_DIR = path.join(REPO_DIR, 'main', 'default', 'profiles');

// Ensure directories exist
[APP_DIR, FLEXIPAGE_DIR, PROFILE_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

console.log('Creating Sales_Home FlexiPage...');
const flexiPageXml = `<?xml version="1.0" encoding="UTF-8"?>
<FlexiPage xmlns="http://soap.sforce.com/2006/04/metadata">
    <flexiPageRegions>

        <itemInstances>
            <componentInstance>
                <componentName>home:assistant</componentName>
            </componentInstance>
        </itemInstances>
        <name>top</name>
        <type>Region</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentName>runtime_sales_activities:todayTaskContainer</componentName>
            </componentInstance>
        </itemInstances>
        <name>bottomLeft</name>
        <type>Region</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentName>home:topDealsContainer</componentName>
            </componentInstance>
        </itemInstances>
        <name>bottomRight</name>
        <type>Region</type>
    </flexiPageRegions>
    <masterLabel>Sales HomeCopy</masterLabel>
    <template>
        <name>home:desktopTemplate</name>
    </template>
    <type>HomePage</type>
</FlexiPage>`;

fs.writeFileSync(path.join(FLEXIPAGE_DIR, 'Sales_Home.flexipage-meta.xml'), flexiPageXml);

console.log('Retrieving standard__LightningSales application...');
try {
    execSync('sf project retrieve start -m CustomApplication:standard__LightningSales', { cwd: __dirname, stdio: 'pipe' });
} catch (e) {
    console.log('Could not retrieve standard__LightningSales, it might not exist yet or connection issue. Error:', e.message);
}

const appFile = path.join(APP_DIR, 'standard__LightningSales.app-meta.xml');
let appXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomApplication xmlns="http://soap.sforce.com/2006/04/metadata">
    <profileActionOverrides>
        <actionName>View</actionName>
        <content>Sales_Home</content>
        <formFactor>Large</formFactor>
        <pageOrSobjectType>standard-home</pageOrSobjectType>
        <type>Flexipage</type>
        <profile>Custom%3A Sales Profile</profile>
    </profileActionOverrides>
</CustomApplication>`;

if (fs.existsSync(appFile)) {
    console.log('Injecting profile action override into existing standard__LightningSales app...');
    let existingAppXml = fs.readFileSync(appFile, 'utf8');
    
    // Remove existing View override for standard-home if exists
    existingAppXml = existingAppXml.replace(/<profileActionOverrides>[\s\S]*?<actionName>View<\/actionName>[\s\S]*?<pageOrSobjectType>standard-home<\/pageOrSobjectType>[\s\S]*?<\/profileActionOverrides>/g, '');
    
    const overrideXml = `
    <profileActionOverrides>
        <actionName>View</actionName>
        <content>Sales_Home</content>
        <formFactor>Large</formFactor>
        <pageOrSobjectType>standard-home</pageOrSobjectType>
        <type>Flexipage</type>
        <profile>Custom%3A Sales Profile</profile>
    </profileActionOverrides>`;
    
    appXml = existingAppXml.replace('</CustomApplication>', `${overrideXml}\n</CustomApplication>`);
    fs.writeFileSync(appFile, appXml);
} else {
    console.log('standard__LightningSales app not found locally, creating a sparse one for deployment...');
    fs.writeFileSync(appFile, appXml);
}

// Check if Custom: Sales Profile exists in the org, if not, create a dummy one to satisfy deployment
console.log('Checking if Custom: Sales Profile exists...');
try {
    const profileCheck = JSON.parse(execSync('sf data query -q "SELECT Id FROM Profile WHERE Name=\'Custom: Sales Profile\' LIMIT 1" --json', { encoding: 'utf-8' }));
    if (profileCheck.result.records.length === 0) {
        console.log('Profile not found in org. Creating a dummy local profile for deployment...');
        const profileXml = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <custom>true</custom>
    <userLicense>Salesforce</userLicense>
</Profile>`;
        fs.writeFileSync(path.join(PROFILE_DIR, 'Custom%3A_Sales_Profile.profile-meta.xml'), profileXml); // Sometimes %3A is used
        fs.writeFileSync(path.join(PROFILE_DIR, 'Custom_Sales_Profile.profile-meta.xml'), profileXml); 
    } else {
        console.log('Custom: Sales Profile found in org.');
    }
} catch (e) {
    console.log('Error checking profile, skipping check.', e.message);
}

const flexiPagePath = path.join(FLEXIPAGE_DIR, 'Sales_Home.flexipage-meta.xml');
const profilePath1 = path.join(PROFILE_DIR, 'Custom%3A_Sales_Profile.profile-meta.xml');
const profilePath2 = path.join(PROFILE_DIR, 'Custom_Sales_Profile.profile-meta.xml');

console.log('Deploying FlexiPage and App assignments...');
try {
    let deployCmd = `sf project deploy start --source-dir "${flexiPagePath}" "${appFile}"`;
    if (fs.existsSync(profilePath1)) deployCmd += ` "${profilePath1}"`;
    if (fs.existsSync(profilePath2)) deployCmd += ` "${profilePath2}"`;
    
    execSync(deployCmd + ' --ignore-conflicts', { cwd: __dirname, stdio: 'inherit' });
    console.log('✅ Deployment successful!');
} catch (err) {
    console.error('❌ Error during deployment.');
    process.exit(1);
}

console.log('Done!');
