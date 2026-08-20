const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPO_DIR = path.join(__dirname, 'temp_meta_profiles');
const APP_DIR = path.join(REPO_DIR, 'force-app', 'main', 'default');
const PROFILES_DIR = path.join(APP_DIR, 'profiles');
const OBJECTS_DIR = path.join(APP_DIR, 'objects');

// Ensure directories
[REPO_DIR, APP_DIR, PROFILES_DIR, OBJECTS_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

fs.writeFileSync(path.join(REPO_DIR, 'sfdx-project.json'), JSON.stringify({
  packageDirectories: [{ path: "force-app", default: true }],
  name: "temp_meta_profiles",
  namespace: "",
  sfdcLoginUrl: "https://login.salesforce.com",
  sourceApiVersion: "58.0"
}, null, 2));

function writeObject(apiName, label) {
    const dir = path.join(OBJECTS_DIR, apiName);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    
    const objXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>${label}</label>
    <pluralLabel>${label}s</pluralLabel>
    <nameField>
        <label>${label} Name</label>
        <type>Text</type>
    </nameField>
    <sharingModel>ReadWrite</sharingModel>
</CustomObject>`;
    fs.writeFileSync(path.join(dir, `${apiName}.object-meta.xml`), objXml);
}

// Create objects to avoid deployment errors
writeObject('Candidate__c', 'Candidate');
writeObject('Interviewer__c', 'Interviewer');
writeObject('Job_Application__c', 'Job Application');
writeObject('Job_Posting__c', 'Job Posting');
writeObject('Job_Posting_Site__c', 'Job Posting Site');
writeObject('Position__c', 'Position');
writeObject('Review__c', 'Review');

// Create HR Recruiter Profile
const profileXml = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <custom>true</custom>
    <userLicense>Salesforce</userLicense>
    
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>false</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>false</modifyAllRecords>
        <object>Candidate__c</object>
        <viewAllRecords>false</viewAllRecords>
    </objectPermissions>
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>true</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>false</modifyAllRecords>
        <object>Interviewer__c</object>
        <viewAllRecords>false</viewAllRecords>
    </objectPermissions>
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>true</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>false</modifyAllRecords>
        <object>Job_Application__c</object>
        <viewAllRecords>false</viewAllRecords>
    </objectPermissions>
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>true</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>false</modifyAllRecords>
        <object>Job_Posting__c</object>
        <viewAllRecords>false</viewAllRecords>
    </objectPermissions>
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>true</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>false</modifyAllRecords>
        <object>Job_Posting_Site__c</object>
        <viewAllRecords>false</viewAllRecords>
    </objectPermissions>
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>false</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>false</modifyAllRecords>
        <object>Position__c</object>
        <viewAllRecords>false</viewAllRecords>
    </objectPermissions>
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>true</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>false</modifyAllRecords>
        <object>Review__c</object>
        <viewAllRecords>false</viewAllRecords>
    </objectPermissions>
</Profile>`;

fs.writeFileSync(path.join(PROFILES_DIR, 'HR Recruiter.profile-meta.xml'), profileXml);

console.log('Deploying HR Recruiter Profile...');
try {
    const output = execSync('sf project deploy start', { cwd: REPO_DIR, encoding: 'utf-8' });
    console.log('Deployment successful:');
    console.log(output);
} catch (error) {
    console.error('Deployment failed:');
    if (error.stdout) console.error(error.stdout);
    if (error.stderr) console.error(error.stderr);
    process.exit(1);
}
