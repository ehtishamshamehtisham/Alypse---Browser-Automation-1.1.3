const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const dxDir = path.join(process.cwd(), 'temp_dx_test');
fs.mkdirSync(dxDir, { recursive: true });

fs.writeFileSync(path.join(dxDir, 'sfdx-project.json'), JSON.stringify({
    packageDirectories: [{ path: 'force-app', default: true }],
    name: 'test',
    namespace: '',
    sfdcLoginUrl: 'https://login.salesforce.com',
    sourceApiVersion: '58.0'
}, null, 2));

const forceAppDir = path.join(dxDir, 'force-app', 'main', 'default');
const svsDir = path.join(forceAppDir, 'standardValueSets');
fs.mkdirSync(svsDir, { recursive: true });

fs.writeFileSync(path.join(svsDir, 'Product2Family.standardValueSet-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<StandardValueSet xmlns="http://soap.sforce.com/2006/04/metadata">
    <sorted>false</sorted>
    <standardValue>
        <fullName>Service Packages</fullName>
        <default>false</default>
        <label>Service Packages</label>
    </standardValue>
    <standardValue>
        <fullName>Panels</fullName>
        <default>false</default>
        <label>Panels</label>
    </standardValue>
</StandardValueSet>`);

console.log('Deploying StandardValueSet...');
try {
    const out = execSync('sf project deploy start -w 10', { cwd: dxDir, encoding: 'utf-8' });
    console.log(out);
} catch (e) {
    console.log(e.stdout);
    console.log(e.stderr);
}
