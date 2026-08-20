const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

try {
    console.log('📝 Setting up High Probability Opportunities List View...');
    
    const REPO_DIR = path.join(__dirname, 'force-app');
    
    // Create directory for Opportunity listViews
    const listViewsDir = path.join(REPO_DIR, 'main', 'default', 'objects', 'Opportunity', 'listViews');
    fs.mkdirSync(listViewsDir, { recursive: true });
    
    // Create ListView Metadata
    const listViewMeta = `<?xml version="1.0" encoding="UTF-8"?>
<ListView xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>High_Probability_Opportunities</fullName>
    <columns>OPPORTUNITY.NAME</columns>
    <columns>ACCOUNT.NAME</columns>
    <columns>OPPORTUNITY.STAGE_NAME</columns>
    <columns>OPPORTUNITY.CLOSE_DATE</columns>
    <columns>OPPORTUNITY.AMOUNT</columns>
    <columns>CORE.USERS.ALIAS</columns>
    <filterScope>Everything</filterScope>
    <filters>
        <field>OPPORTUNITY.STAGE_NAME</field>
        <operation>equals</operation>
        <value>Proposal/Price Quote,Negotiation/Review</value>
    </filters>
    <filters>
        <field>OPPORTUNITY.PROBABILITY</field>
        <operation>greaterOrEqual</operation>
        <value>50</value>
    </filters>
    <label>High Probability Opportunities</label>
</ListView>`;
    fs.writeFileSync(path.join(listViewsDir, 'High_Probability_Opportunities.listView-meta.xml'), listViewMeta);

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

    console.log('🚀 Deploying ListView Metadata...');
    console.log(execSync('sf project deploy start --source-dir force-app/main/default/objects/Opportunity/listViews/High_Probability_Opportunities.listView-meta.xml --ignore-conflicts', { cwd: __dirname, encoding: 'utf-8' }));

    console.log('✅ Configuration complete!');
} catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stdout) console.error(error.stdout.toString());
    process.exit(1);
}
