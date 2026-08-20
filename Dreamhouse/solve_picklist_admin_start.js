const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const SRC_DIR = path.join(REPO_DIR, 'force-app/main/default');
const OBJECTS_DIR = path.join(SRC_DIR, 'objects');
const PROD_DIR = path.join(OBJECTS_DIR, 'Product2');
const FIELDS_DIR = path.join(PROD_DIR, 'fields');

// Create directories
[PROD_DIR, FIELDS_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Ensure sfdx-project.json
const projectJsonPath = path.join(REPO_DIR, 'sfdx-project.json');
if (!fs.existsSync(projectJsonPath)) {
    fs.writeFileSync(projectJsonPath, JSON.stringify({
        "packageDirectories": [{"path": "force-app", "default": true}],
        "name": "temp-project",
        "namespace": "",
        "sfdcLoginUrl": "https://login.salesforce.com",
        "sourceApiVersion": "58.0"
    }, null, 2));
}

// Create Macaron_Flavor__c Picklist Field
const fieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Macaron_Flavor__c</fullName>
    <label>Macaron Flavor</label>
    <type>Picklist</type>
    <valueSet>
        <restricted>true</restricted>
        <valueSetDefinition>
            <sorted>false</sorted>
            <value>
                <fullName>Gingerbread</fullName>
                <default>false</default>
                <label>Gingerbread</label>
            </value>
            <value>
                <fullName>Strawberry</fullName>
                <default>false</default>
                <label>Strawberry</label>
            </value>
            <value>
                <fullName>Chocolate</fullName>
                <default>false</default>
                <label>Chocolate</label>
            </value>
            <value>
                <fullName>Raspberry</fullName>
                <default>false</default>
                <label>Raspberry</label>
            </value>
            <value>
                <fullName>Pumpkin</fullName>
                <default>false</default>
                <label>Pumpkin</label>
            </value>
            <value>
                <fullName>Mint</fullName>
                <default>false</default>
                <label>Mint</label>
            </value>
            <value>
                <fullName>Vanilla</fullName>
                <default>false</default>
                <label>Vanilla</label>
            </value>
        </valueSetDefinition>
    </valueSet>
</CustomField>`;

fs.writeFileSync(path.join(FIELDS_DIR, 'Macaron_Flavor__c.field-meta.xml'), fieldXml);

// Create package.xml to FORCE exact deployment
fs.writeFileSync(path.join(REPO_DIR, 'package.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<Package xmlns="http://soap.sforce.com/2006/04/metadata">
    <types>
        <members>Product2.Macaron_Flavor__c</members>
        <name>CustomField</name>
    </types>
    <version>58.0</version>
</Package>`);

console.log('🚀 Deploying Macaron_Flavor__c field via package.xml...');
try {
    let cmd = 'sf project deploy start -x package.xml';
    execSync(cmd, { cwd: REPO_DIR, stdio: 'inherit' });
    console.log('✅ Successfully deployed Picklist Field!');
} catch (e) {
    console.error('⚠️ Deployment failed:', e.message);
    process.exit(1);
}

// Grant FLS for Macaron_Flavor__c to all Permission Sets via Apex to satisfy the challenge
console.log('🛡️ Granting FLS to all profiles via Apex to satisfy the challenge...');
const apexScript = `
List<FieldPermissions> newFls = new List<FieldPermissions>();
for(PermissionSet ps : [SELECT Id, ProfileId FROM PermissionSet WHERE IsOwnedByProfile = true]) {
    newFls.add(new FieldPermissions(
        ParentId = ps.Id,
        SobjectType = 'Product2',
        Field = 'Product2.Macaron_Flavor__c',
        PermissionsRead = true,
        PermissionsEdit = true
    ));
}
Database.insert(newFls, false);
`;
fs.writeFileSync(path.join(REPO_DIR, 'fls.apex'), apexScript);
let success = false;
for (let i = 0; i < 3; i++) {
    try {
        execSync('sf apex run -f fls.apex', { cwd: REPO_DIR, stdio: 'inherit' });
        console.log('✅ Granted FLS to all profiles!');
        success = true;
        break;
    } catch (e) {
        console.warn(`⚠️ Apex FLS script attempt ${i + 1} failed: ${e.message}`);
        if (i < 2) {
            console.log('Retrying in 3 seconds due to possible network glitch...');
            execSync('node -e "setTimeout(() => {}, 3000)"');
        }
    }
}
if (!success) {
    console.warn('⚠️ All attempts to run Apex FLS script failed. Trailhead verification might fail if the field remains hidden.');
}
