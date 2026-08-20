const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

try {
    console.log('📝 Setting up Review Tab and Recruiting App Navigation...');

    // Ensure sfdx-project.json exists
    if (!fs.existsSync(path.join(__dirname, 'sfdx-project.json'))) {
        const sfdxProjectJson = `{
          "packageDirectories": [
            {
              "path": "force-app",
              "default": true
            }
          ],
          "name": "temp-project",
          "namespace": "",
          "sfdcLoginUrl": "https://login.salesforce.com",
          "sourceApiVersion": "60.0"
        }`;
        fs.writeFileSync(path.join(__dirname, 'sfdx-project.json'), sfdxProjectJson);
    }

    // 1. Create a minimal Review__c object so that the tab deployment doesn't fail
    const objDir = path.join(__dirname, 'force-app', 'main', 'default', 'objects', 'Review__c');
    fs.mkdirSync(objDir, { recursive: true });

    const reviewObjXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <enableActivities>true</enableActivities>
    <label>Review</label>
    <nameField>
        <displayFormat>REV-{0000}</displayFormat>
        <label>Review Number</label>
        <type>AutoNumber</type>
    </nameField>
    <pluralLabel>Reviews</pluralLabel>
    <sharingModel>ReadWrite</sharingModel>
    <visibility>Public</visibility>
</CustomObject>`;
    fs.writeFileSync(path.join(objDir, 'Review__c.object-meta.xml'), reviewObjXml);

    // 2. Create the Review tab XML
    const tabsDir = path.join(__dirname, 'force-app', 'main', 'default', 'tabs');
    fs.mkdirSync(tabsDir, { recursive: true });

    const reviewTabXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomTab xmlns="http://soap.sforce.com/2006/04/metadata">
    <customObject>true</customObject>
    <motif>Custom53: Thermometer</motif>
</CustomTab>`;
    fs.writeFileSync(path.join(tabsDir, 'Review__c.tab-meta.xml'), reviewTabXml);

    // 3. Create/update the Recruiting App
    const appsDir = path.join(__dirname, 'force-app', 'main', 'default', 'applications');
    fs.mkdirSync(appsDir, { recursive: true });

    console.log('⬇️ Retrieving Recruiting App...');
    try {
        execSync('sf project retrieve start -m CustomApplication:Recruiting', { cwd: __dirname, stdio: 'inherit' });
    } catch (e) {
        console.log('App might not exist locally, ignoring retrieve error.');
    }

    const appPath = path.join(appsDir, 'Recruiting.app-meta.xml');
    
    // We removed shouldOverrideLogo to fix the deployment error.
    const newAppXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomApplication xmlns="http://soap.sforce.com/2006/04/metadata">
    <brand>
        <headerColor>#0070D2</headerColor>
    </brand>
    <description>Recruiting App</description>
    <formFactors>Small</formFactors>
    <formFactors>Large</formFactors>
    <isNavAutoTempTabsDisabled>false</isNavAutoTempTabsDisabled>
    <isNavPersonalizationDisabled>false</isNavPersonalizationDisabled>
    <label>Recruiting</label>
    <navType>Standard</navType>
    <tabs>standard-home</tabs>
    <tabs>Review__c</tabs>
    <tabs>standard-report</tabs>
    <tabs>standard-Dashboard</tabs>
    <uiType>Lightning</uiType>
</CustomApplication>`;
    
    fs.writeFileSync(appPath, newAppXml);

    console.log('🚀 Deploying Review Object...');
    try {
        execSync('sf project deploy start --source-dir force-app/main/default/objects/Review__c --ignore-conflicts', { cwd: __dirname, stdio: 'pipe' });
    } catch (e) {
        console.error('❌ Review Object Deploy Failed:');
        console.error(e.stdout ? e.stdout.toString() : '');
        console.error(e.stderr ? e.stderr.toString() : '');
        throw e;
    }

    console.log('🚀 Deploying Tabs and Applications...');
    try {
        execSync('sf project deploy start --source-dir force-app/main/default/tabs/Review__c.tab-meta.xml force-app/main/default/applications/Recruiting.app-meta.xml --ignore-conflicts', { cwd: __dirname, stdio: 'pipe' });
    } catch (e) {
        console.error('❌ Tabs/Apps Deploy Failed:');
        console.error(e.stdout ? e.stdout.toString() : '');
        console.error(e.stderr ? e.stderr.toString() : '');
        throw e;
    }

    // 4. Update Admin Profile to make the tab visible
    console.log('🚀 Updating Admin Profile Tab Visibility...');
    const profileDir = path.join(__dirname, 'force-app', 'main', 'default', 'profiles');
    fs.mkdirSync(profileDir, { recursive: true });

    const profileXml = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <custom>false</custom>
    <tabVisibilities>
        <tab>Review__c</tab>
        <visibility>DefaultOn</visibility>
    </tabVisibilities>
</Profile>`;
    fs.writeFileSync(path.join(profileDir, 'Admin.profile-meta.xml'), profileXml);

    try {
        execSync('sf project deploy start --source-dir force-app/main/default/profiles/Admin.profile-meta.xml --ignore-conflicts', { cwd: __dirname, stdio: 'pipe' });
    } catch (e) {
        console.error('❌ Admin Profile Deploy Failed:');
        console.error(e.stdout ? e.stdout.toString() : '');
        console.error(e.stderr ? e.stderr.toString() : '');
        throw e;
    }

    console.log('✅ Custom Tab and App Navigation deployed successfully!');
} catch (error) {
    console.error('❌ Error during setup:', error.message);
    process.exit(1);
}
