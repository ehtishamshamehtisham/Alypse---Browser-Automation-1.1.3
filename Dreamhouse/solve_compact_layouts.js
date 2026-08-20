const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

try {
    console.log('📝 Setting up Opportunity Compact Layout...');
    
    const REPO_DIR = path.join(__dirname, 'force-app');
    
    // Create directories
    const objectDir = path.join(REPO_DIR, 'main', 'default', 'objects', 'Opportunity');
    const compactLayoutsDir = path.join(objectDir, 'compactLayouts');
    
    fs.mkdirSync(compactLayoutsDir, { recursive: true });
    
    // 1. Create Compact Layout Metadata
    const compactLayoutMeta = `<?xml version="1.0" encoding="UTF-8"?>
<CompactLayout xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>New_Oppty_Compact_Layout</fullName>
    <fields>Name</fields>
    <fields>Probability</fields>
    <fields>CloseDate</fields>
    <fields>StageName</fields>
    <fields>Amount</fields>
    <fields>OwnerId</fields>
    <label>New Oppty Compact Layout</label>
</CompactLayout>`;
    fs.writeFileSync(path.join(compactLayoutsDir, 'New_Oppty_Compact_Layout.compactLayout-meta.xml'), compactLayoutMeta);

    // 2. Set as Primary Compact Layout for the Opportunity object
    const objectMeta = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <compactLayoutAssignment>New_Oppty_Compact_Layout</compactLayoutAssignment>
</CustomObject>`;
    fs.writeFileSync(path.join(objectDir, 'Opportunity.object-meta.xml'), objectMeta);

    // Ensure sfdx-project.json exists
    if (!fs.existsSync(path.join(__dirname, 'sfdx-project.json'))) {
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
        fs.writeFileSync(path.join(__dirname, 'sfdx-project.json'), sfdxProjectJson);
    }

    console.log('🚀 Deploying Compact Layout Metadata...');
    console.log(execSync('sf project deploy start --source-dir force-app/main/default/objects/Opportunity/compactLayouts/New_Oppty_Compact_Layout.compactLayout-meta.xml --source-dir force-app/main/default/objects/Opportunity/Opportunity.object-meta.xml --ignore-conflicts', { cwd: __dirname, encoding: 'utf-8' }));

    console.log('✅ Configuration complete!');
} catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stdout) console.error(error.stdout.toString());
    process.exit(1);
}
