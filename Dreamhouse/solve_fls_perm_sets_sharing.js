const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPO_DIR = path.join(__dirname, 'temp_meta_fls');
const APP_DIR = path.join(REPO_DIR, 'force-app', 'main', 'default');
const OBJECTS_DIR = path.join(APP_DIR, 'objects');
const PROFILES_DIR = path.join(APP_DIR, 'profiles');
const PERMSETS_DIR = path.join(APP_DIR, 'permissionsets');

const TABS_DIR = path.join(APP_DIR, 'tabs');

// Ensure directories
[REPO_DIR, APP_DIR, OBJECTS_DIR, PROFILES_DIR, PERMSETS_DIR, TABS_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

fs.writeFileSync(path.join(REPO_DIR, 'sfdx-project.json'), JSON.stringify({
  packageDirectories: [{ path: "force-app", default: true }],
  name: "temp_meta_fls",
  namespace: "",
  sfdcLoginUrl: "https://login.salesforce.com",
  sourceApiVersion: "58.0"
}, null, 2));

function writeObject(apiName, label, sharingModel) {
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
    <sharingModel>${sharingModel}</sharingModel>
</CustomObject>`;
    fs.writeFileSync(path.join(dir, `${apiName}.object-meta.xml`), objXml);
}

function writeField(objApiName, fieldApiName, fieldXmlBody) {
    const dir = path.join(OBJECTS_DIR, objApiName, 'fields');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    
    const fieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    ${fieldXmlBody}
</CustomField>`;
    fs.writeFileSync(path.join(dir, `${fieldApiName}.field-meta.xml`), fieldXml);
}

function writeTab(objApiName) {
    const tabXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomTab xmlns="http://soap.sforce.com/2006/04/metadata">
    <customObject>true</customObject>
    <motif>Custom1: Heart</motif>
</CustomTab>`;
    fs.writeFileSync(path.join(TABS_DIR, `${objApiName}.tab-meta.xml`), tabXml);
}

// 1. Update Organization-Wide Defaults via CustomObjects
writeObject('Candidate__c', 'Candidate', 'Private');
writeObject('Interviewer__c', 'Interviewer', 'Private');
writeObject('Job_Application__c', 'Job Application', 'Private');
writeObject('Job_Posting__c', 'Job Posting', 'ReadWrite'); // Unchanged
writeObject('Job_Posting_Site__c', 'Job Posting Site', 'Read');
writeObject('Position__c', 'Position', 'Private');
writeObject('Review__c', 'Review', 'ReadWrite'); // Unchanged

// 1.5 Create Dummy Tabs
writeTab('Interviewer__c');
writeTab('Job_Application__c');
writeTab('Job_Posting_Site__c');
writeTab('Position__c');

// 2. Add Salary_Range__c field to Position__c
writeField('Position__c', 'Salary_Range__c', `
    <fullName>Salary_Range__c</fullName>
    <label>Salary Range</label>
    <precision>18</precision>
    <scale>0</scale>
    <type>Currency</type>
`);

// 3. Create Hiring Manager Permission Set
const permSetXml = `<?xml version="1.0" encoding="UTF-8"?>
<PermissionSet xmlns="http://soap.sforce.com/2006/04/metadata">
    <description>Temporary permission set for those Hiring Managers that need to interview candidates for positions in their department</description>
    <hasActivationRequired>false</hasActivationRequired>
    <label>Hiring Manager</label>
    <license>Salesforce</license>
    
    <tabSettings>
        <tab>Interviewer__c</tab>
        <visibility>Visible</visibility>
    </tabSettings>
    <tabSettings>
        <tab>Job_Application__c</tab>
        <visibility>Visible</visibility>
    </tabSettings>
    <tabSettings>
        <tab>Job_Posting_Site__c</tab>
        <visibility>Visible</visibility>
    </tabSettings>
    <tabSettings>
        <tab>Position__c</tab>
        <visibility>Visible</visibility>
    </tabSettings>

    <fieldPermissions>
        <editable>true</editable>
        <field>Position__c.Salary_Range__c</field>
        <readable>true</readable>
    </fieldPermissions>
    
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>false</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>false</modifyAllRecords>
        <object>Interviewer__c</object>
        <viewAllRecords>false</viewAllRecords>
    </objectPermissions>
    <objectPermissions>
        <allowCreate>false</allowCreate>
        <allowDelete>false</allowDelete>
        <allowEdit>false</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>false</modifyAllRecords>
        <object>Job_Application__c</object>
        <viewAllRecords>false</viewAllRecords>
    </objectPermissions>
    <objectPermissions>
        <allowCreate>false</allowCreate>
        <allowDelete>false</allowDelete>
        <allowEdit>false</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>false</modifyAllRecords>
        <object>Job_Posting__c</object>
        <viewAllRecords>false</viewAllRecords>
    </objectPermissions>
    <objectPermissions>
        <allowCreate>false</allowCreate>
        <allowDelete>false</allowDelete>
        <allowEdit>false</allowEdit>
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
</PermissionSet>`;
fs.writeFileSync(path.join(PERMSETS_DIR, 'Hiring_Manager.permissionset-meta.xml'), permSetXml);

// 4. Update HR Recruiter Profile with Salary_Range__c FLS
// FLS: Visible for HR Recruiter
const hrRecruiterXml = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <custom>true</custom>
    <fieldPermissions>
        <editable>true</editable>
        <field>Position__c.Salary_Range__c</field>
        <readable>true</readable>
    </fieldPermissions>
</Profile>`;
fs.writeFileSync(path.join(PROFILES_DIR, 'HR Recruiter.profile-meta.xml'), hrRecruiterXml);

// FLS: Visible for System Administrator
const adminXml = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <custom>false</custom>
    <fieldPermissions>
        <editable>true</editable>
        <field>Position__c.Salary_Range__c</field>
        <readable>true</readable>
    </fieldPermissions>
</Profile>`;
fs.writeFileSync(path.join(PROFILES_DIR, 'Admin.profile-meta.xml'), adminXml);

console.log('Deploying FLS, Perm Sets, and Sharing Settings...');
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
