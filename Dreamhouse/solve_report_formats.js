const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(__dirname, 'force-app');
const REPORTS_DIR = path.join(REPO_DIR, 'main', 'default', 'reports', 'unfiled$public');

if (!fs.existsSync(REPORTS_DIR)) {
    fs.mkdirSync(REPORTS_DIR, { recursive: true });
}

console.log('Creating Case Status Report...');
const reportXml = `<?xml version="1.0" encoding="UTF-8"?>
<Report xmlns="http://soap.sforce.com/2006/04/metadata">
    <columns>
        <field>OWNER</field>
    </columns>
    <columns>
        <field>SUBJECT</field>
    </columns>
    <columns>
        <field>ACCOUNT.NAME</field>
    </columns>
    <format>Summary</format>
    <groupingsDown>
        <dateGranularity>Day</dateGranularity>
        <field>STATUS</field>
        <sortOrder>Asc</sortOrder>
    </groupingsDown>
    <name>Case Status</name>
    <params>
        <name>units</name>
        <value>d</value>
    </params>
    <params>
        <name>co</name>
        <value>1</value>
    </params>
    <reportType>CaseList</reportType>
    <scope>organization</scope>
    <showDetails>true</showDetails>
    <showGrandTotal>true</showGrandTotal>
    <showSubTotals>true</showSubTotals>
    <timeFrameFilter>
        <dateColumn>CREATED_DATEONLY</dateColumn>
        <interval>INTERVAL_CUSTOM</interval>
    </timeFrameFilter>
</Report>`;

const reportPath = path.join(REPORTS_DIR, 'Case_Status.report-meta.xml');
fs.writeFileSync(reportPath, reportXml);

console.log('Deploying Report...');
try {
    execSync(`sf project deploy start --source-dir "${reportPath}" --ignore-conflicts`, { cwd: __dirname, stdio: 'inherit' });
    console.log('✅ Deployment successful!');
} catch (err) {
    console.error('❌ Error during deployment.');
    process.exit(1);
}

console.log('Done!');
