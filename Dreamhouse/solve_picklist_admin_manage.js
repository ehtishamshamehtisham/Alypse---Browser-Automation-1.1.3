const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const SRC_DIR = path.join(REPO_DIR, 'force-app/main/default');
const OBJECTS_DIR = path.join(SRC_DIR, 'objects');
const PROD_DIR = path.join(OBJECTS_DIR, 'Product2');
const FIELDS_DIR = path.join(PROD_DIR, 'fields');

// Ensure directories exist
[PROD_DIR, FIELDS_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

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

});

// Create Macaron_Flavor__c Picklist Field with the formula as defaultValue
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
    <defaultValue>CASE(MONTH(TODAY()), 1, "Gingerbread", 2, "Strawberry", 4, "Chocolate", 7, "Raspberry", 11, "Pumpkin", 12, "Mint", "Vanilla")</defaultValue>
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

console.log('🚀 Deploying updated Macaron_Flavor__c field via package.xml...');
try {
    let cmd = 'sf project deploy start -x package.xml';
    execSync(cmd, { cwd: REPO_DIR, stdio: 'inherit' });
    console.log('✅ Successfully deployed updated Picklist Field with default Formula!');
} catch (e) {
    console.error('⚠️ Deployment failed:', e.message);
    process.exit(1);
}
