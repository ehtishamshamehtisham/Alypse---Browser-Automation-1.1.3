const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const PERM_SETS_DIR = path.join(REPO_DIR, 'force-app/main/default/permissionsets');

if (!fs.existsSync(PERM_SETS_DIR)) fs.mkdirSync(PERM_SETS_DIR, { recursive: true });

// ✅ Auto-create sfdx-project.json if missing (fixes InvalidProjectWorkspaceError for new users)
const _sfdxProjectPath = path.join(REPO_DIR, 'sfdx-project.json');
if (!fs.existsSync(_sfdxProjectPath)) {
    const _sfdxProject = {
        packageDirectories: [{ path: 'force-app', default: true }],
        namespace: '',
        sfdcLoginUrl: 'https://login.salesforce.com',
        sourceApiVersion: '60.0'
    };
    fs.writeFileSync(_sfdxProjectPath, JSON.stringify(_sfdxProject, null, 2));
    console.log('📁 Initialized sfdx-project.json');
}


console.log('🔍 Querying Job_Application__c fields from the org...');
let fields = [];
let createObjects = false;
try {
    const output = execSync('sf data query -q "SELECT QualifiedApiName FROM FieldDefinition WHERE EntityDefinition.QualifiedApiName = \'Job_Application__c\'" --json', { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] });
    const result = JSON.parse(output);
    if (result && result.result && result.result.records) {
        fields = result.result.records.map(r => r.QualifiedApiName);
    }
    if (fields.length === 0) createObjects = true;
} catch (e) {
    createObjects = true;
}

if (createObjects) {
    console.log('⚠️ Job_Application__c not found in org. Creating dummy objects...');
    const OBJECTS_DIR = path.join(REPO_DIR, 'force-app/main/default/objects');

    fs.mkdirSync(path.join(OBJECTS_DIR, 'Job_Application__c'), { recursive: true });
    fs.writeFileSync(path.join(OBJECTS_DIR, 'Job_Application__c', 'Job_Application__c.object-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>Job Application</label>
    <pluralLabel>Job Applications</pluralLabel>
    <nameField><label>Name</label><type>Text</type></nameField>
    <sharingModel>ReadWrite</sharingModel>
</CustomObject>`);

    const jaFieldsDir = path.join(OBJECTS_DIR, 'Job_Application__c', 'fields');
    fs.mkdirSync(jaFieldsDir, { recursive: true });

    fs.writeFileSync(path.join(jaFieldsDir, 'Candidate__c.field-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Candidate__c</fullName>
    <label>Candidate</label>
    <type>Lookup</type>
    <referenceTo>Candidate__c</referenceTo>
    <relationshipLabel>Job Applications</relationshipLabel>
    <relationshipName>Job_Applications</relationshipName>
</CustomField>`);

    fs.writeFileSync(path.join(jaFieldsDir, 'Position__c.field-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Position__c</fullName>
    <label>Position</label>
    <type>Lookup</type>
    <referenceTo>Position__c</referenceTo>
    <relationshipLabel>Job Applications</relationshipLabel>
    <relationshipName>Job_Applications</relationshipName>
</CustomField>`);

    fs.mkdirSync(path.join(OBJECTS_DIR, 'Candidate__c'), { recursive: true });
    fs.writeFileSync(path.join(OBJECTS_DIR, 'Candidate__c', 'Candidate__c.object-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>Candidate</label>
    <pluralLabel>Candidates</pluralLabel>
    <nameField><label>Name</label><type>Text</type></nameField>
    <sharingModel>ReadWrite</sharingModel>
</CustomObject>`);

    fs.mkdirSync(path.join(OBJECTS_DIR, 'Position__c'), { recursive: true });
    fs.writeFileSync(path.join(OBJECTS_DIR, 'Position__c', 'Position__c.object-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>Position</label>
    <pluralLabel>Positions</pluralLabel>
    <nameField><label>Name</label><type>Text</type></nameField>
    <sharingModel>ReadWrite</sharingModel>
</CustomObject>`);

    fields = ['Candidate__c', 'Position__c'];
}

let fieldPermissionsXml = '';
fields.forEach(field => {
    // Only apply Field-Level Security to custom fields (__c).
    // Standard system fields (Id, OwnerId, UserRecordAccessId, etc.) do not support FLS.
    if (!field.endsWith('__c')) return;

    let editable = true;
    let readable = true;

    if (field === 'Position__c' || field === 'Candidate__c') {
        editable = false;
    }

    fieldPermissionsXml += `
    <fieldPermissions>
        <editable>${editable}</editable>
        <field>Job_Application__c.${field}</field>
        <readable>${readable}</readable>
    </fieldPermissions>`;
});

const psPath = path.join(PERM_SETS_DIR, 'Manage_Job_Applications.permissionset-meta.xml');
const psContent = `<?xml version="1.0" encoding="UTF-8"?>
<PermissionSet xmlns="http://soap.sforce.com/2006/04/metadata">
    <hasActivationRequired>false</hasActivationRequired>
    <label>Manage Job Applications</label>
    <objectPermissions>
        <allowCreate>false</allowCreate>
        <allowDelete>false</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>false</modifyAllRecords>
        <object>Job_Application__c</object>
        <viewAllRecords>false</viewAllRecords>
    </objectPermissions>${fieldPermissionsXml}
</PermissionSet>`;
fs.writeFileSync(psPath, psContent);

console.log('📝 Created Manage_Job_Applications permission set metadata.');

console.log('🚀 Deploying metadata to the org...');
try {
    let deployCmd = 'sf project deploy start -d force-app/main/default/permissionsets';
    if (createObjects) {
        deployCmd = 'sf project deploy start -d force-app/main/default/objects -d force-app/main/default/permissionsets';
    }
    execSync(deployCmd, { cwd: REPO_DIR, stdio: 'inherit' });
    console.log('✅ Successfully deployed Permission Set!');
} catch (e) {
    console.error('⚠️ Deployment failed:', e.message);
    process.exit(1);
}
