const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const PERM_SETS_DIR = path.join(REPO_DIR, 'force-app/main/default/permissionsets');
const PERM_SET_GROUPS_DIR = path.join(REPO_DIR, 'force-app/main/default/permissionsetgroups');
const OBJECTS_DIR = path.join(REPO_DIR, 'force-app/main/default/objects/Position__c');

if (!fs.existsSync(PERM_SETS_DIR)) fs.mkdirSync(PERM_SETS_DIR, { recursive: true });
if (!fs.existsSync(PERM_SET_GROUPS_DIR)) fs.mkdirSync(PERM_SET_GROUPS_DIR, { recursive: true });
if (!fs.existsSync(OBJECTS_DIR)) fs.mkdirSync(OBJECTS_DIR, { recursive: true });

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


// 1. Create Position__c Object (in case it is missing in the user's org)
const objPath = path.join(OBJECTS_DIR, 'Position__c.object-meta.xml');
const objContent = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>Position</label>
    <pluralLabel>Positions</pluralLabel>
    <nameField>
        <label>Position Title</label>
        <type>Text</type>
    </nameField>
    <sharingModel>ReadWrite</sharingModel>
</CustomObject>`;
fs.writeFileSync(objPath, objContent);

// 2. Create Permission Set
const psPath = path.join(PERM_SETS_DIR, 'Manage_Positions.permissionset-meta.xml');
const psContent = `<?xml version="1.0" encoding="UTF-8"?>
<PermissionSet xmlns="http://soap.sforce.com/2006/04/metadata">
    <hasActivationRequired>false</hasActivationRequired>
    <label>Manage Positions</label>
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>false</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>false</modifyAllRecords>
        <object>Position__c</object>
        <viewAllRecords>false</viewAllRecords>
    </objectPermissions>
</PermissionSet>`;
fs.writeFileSync(psPath, psContent);

// 3. Create Permission Set Group
const psgPath = path.join(PERM_SET_GROUPS_DIR, 'Recruiters.permissionsetgroup-meta.xml');
const psgContent = `<?xml version="1.0" encoding="UTF-8"?>
<PermissionSetGroup xmlns="http://soap.sforce.com/2006/04/metadata">
    <hasActivationRequired>false</hasActivationRequired>
    <label>Recruiters</label>
    <permissionSets>Manage_Positions</permissionSets>
</PermissionSetGroup>`;
fs.writeFileSync(psgPath, psgContent);

console.log('📝 Creating Position__c, Manage_Positions, and Recruiters metadata...');

console.log('🚀 Deploying metadata to the org...');
try {
    // Use 'sf project deploy start' targeting specific source directories
    execSync('sf project deploy start -d force-app/main/default/objects -d force-app/main/default/permissionsets -d force-app/main/default/permissionsetgroups', { cwd: REPO_DIR, stdio: 'inherit' });
    console.log('✅ Successfully deployed Permission Set and Permission Set Group!');
} catch (e) {
    console.error('⚠️ Deployment failed:', e.message);
    process.exit(1);
}
