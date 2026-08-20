const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const OBJECTS_DIR = path.join(REPO_DIR, 'force-app/main/default/objects/Referral__c');

if (!fs.existsSync(OBJECTS_DIR)) fs.mkdirSync(OBJECTS_DIR, { recursive: true });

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

console.log('📝 Creating Referral__c Custom Object metadata...');
const objPath = path.join(OBJECTS_DIR, 'Referral__c.object-meta.xml');
const objContent = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>Referral</label>
    <pluralLabel>Referrals</pluralLabel>
    <nameField>
        <label>Referral Name</label>
        <type>Text</type>
    </nameField>
    <sharingModel>Private</sharingModel>
</CustomObject>`;
fs.writeFileSync(objPath, objContent);

console.log('🚀 Deploying metadata to the org...');
try {
    execSync('sf project deploy start -d force-app/main/default/objects', { cwd: REPO_DIR, stdio: 'inherit' });
    console.log('✅ Successfully deployed Referral__c Custom Object with Private OWD!');
} catch (e) {
    console.error('⚠️ Deployment failed:', e.message);
    process.exit(1);
}
