const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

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

console.log('Deploying Admin profile tab visibility...');
execSync('sf project deploy start --source-dir force-app/main/default/profiles/Admin.profile-meta.xml -o shamm@gmail.com --ignore-conflicts', { stdio: 'inherit', cwd: __dirname });
