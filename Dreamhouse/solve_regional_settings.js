const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPO_DIR = process.cwd();

console.log('📝 Updating User and Organization Regional Settings...');

try {
    // 1. Get Org ID
    const orgResultStr = execSync('sf data query -q "SELECT Id FROM Organization LIMIT 1" --json', { cwd: REPO_DIR, encoding: 'utf-8' });
    const orgId = JSON.parse(orgResultStr).result.records[0].Id;

    // 2. Update Organization
    console.log('🚀 Updating Organization via Tooling API...');
    const orgUpdateCmd = `sf data update record -s Organization -w "Id='${orgId}'" -v "Street='123 Secret Street' City='Baltimore' State='Maryland' PostalCode='21201' TimeZoneSidKey='America/Phoenix'" --json`;
    execSync(orgUpdateCmd, { cwd: REPO_DIR, encoding: 'utf-8' });
    console.log('✅ Organization updated');

    // 3. Get Current User ID
    const userResultStr = execSync('sf org display user --json', { cwd: REPO_DIR, encoding: 'utf-8' });
    const userId = JSON.parse(userResultStr).result.id;

    // 4. Update Current User
    console.log('🚀 Updating Personal Settings...');
    const userUpdateCmd = `sf data update record -s User -w "Id='${userId}'" -v "TimeZoneSidKey='America/Caracas'" --json`;
    execSync(userUpdateCmd, { cwd: REPO_DIR, encoding: 'utf-8' });
    console.log('✅ Personal settings updated');

    // 5. Update Fiscal Year via Metadata (Company Settings)
    const settingsDir = path.join(REPO_DIR, 'force-app', 'main', 'default', 'settings');
    if (!fs.existsSync(settingsDir)) {
        fs.mkdirSync(settingsDir, { recursive: true });
    }

    const companySettingsXML = `<?xml version="1.0" encoding="UTF-8"?>
<CompanySettings xmlns="http://soap.sforce.com/2006/04/metadata">
    <fiscalYear>
        <fiscalYearNameBasedOn>endingMonth</fiscalYearNameBasedOn>
        <startMonth>February</startMonth>
    </fiscalYear>
</CompanySettings>`;

    fs.writeFileSync(path.join(settingsDir, 'Company.settings-meta.xml'), companySettingsXML);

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
    fs.writeFileSync(path.join(REPO_DIR, 'sfdx-project.json'), sfdxProjectJson);

    console.log('🚀 Deploying Company Settings Metadata for Fiscal Year...');
    console.log(execSync('sf project deploy start -m Settings:Company --ignore-conflicts', { cwd: REPO_DIR, encoding: 'utf-8' }));
    
    console.log('✅ Regional Settings updated successfully!');

} catch (err) {
    console.error('❌ Error during execution:', err.message);
    if (err.stdout) console.log(err.stdout);
    if (err.stderr) console.error(err.stderr);
    process.exit(1);
}
