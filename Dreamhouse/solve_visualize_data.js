const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(__dirname, 'force-app');
const REPORTS_DIR = path.join(REPO_DIR, 'main', 'default', 'reports', 'unfiled$public');
const DASHBOARDS_BASE_DIR = path.join(REPO_DIR, 'main', 'default', 'dashboards');
const DASHBOARDS_DIR = path.join(DASHBOARDS_BASE_DIR, 'Public_Dashboards');

if (!fs.existsSync(REPORTS_DIR)) fs.mkdirSync(REPORTS_DIR, { recursive: true });
if (!fs.existsSync(DASHBOARDS_DIR)) fs.mkdirSync(DASHBOARDS_DIR, { recursive: true });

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


console.log('Creating Opportunities Report...');
const reportXml = `<?xml version="1.0" encoding="UTF-8"?>
<Report xmlns="http://soap.sforce.com/2006/04/metadata">
    <columns>
        <field>OPPORTUNITY_NAME</field>
    </columns>
    <columns>
        <field>FULL_NAME</field>
    </columns>
    <format>Summary</format>
    <groupingsDown>
        <dateGranularity>Day</dateGranularity>
        <field>STAGE_NAME</field>
        <sortOrder>Asc</sortOrder>
    </groupingsDown>
    <name>Opportunities in Stages</name>
    <params>
        <name>co</name>
        <value>1</value>
    </params>
    <reportType>Opportunity</reportType>
    <scope>organization</scope>
    <showDetails>true</showDetails>
    <showGrandTotal>true</showGrandTotal>
    <showSubTotals>true</showSubTotals>
    <timeFrameFilter>
        <dateColumn>CLOSE_DATE</dateColumn>
        <interval>INTERVAL_CUSTOM</interval>
    </timeFrameFilter>
</Report>`;
const reportPath = path.join(REPORTS_DIR, 'Opportunities_in_Stages.report-meta.xml');
fs.writeFileSync(reportPath, reportXml);

console.log('Creating Dashboard Folder...');
const dashboardFolderXml = `<?xml version="1.0" encoding="UTF-8"?>
<DashboardFolder xmlns="http://soap.sforce.com/2006/04/metadata">
    <accessType>Public</accessType>
    <name>Public Dashboards</name>
    <publicFolderAccess>ReadWrite</publicFolderAccess>
</DashboardFolder>`;
fs.writeFileSync(path.join(DASHBOARDS_BASE_DIR, 'Public_Dashboards.dashboardFolder-meta.xml'), dashboardFolderXml);

console.log('Creating Dashboard...');
const dashboardXml = `<?xml version="1.0" encoding="UTF-8"?>
<Dashboard xmlns="http://soap.sforce.com/2006/04/metadata">
    <backgroundEndColor>#FFFFFF</backgroundEndColor>
    <backgroundFadeDirection>Diagonal</backgroundFadeDirection>
    <backgroundStartColor>#FFFFFF</backgroundStartColor>
    <dashboardGridLayout>
        <dashboardGridComponents>
            <colSpan>4</colSpan>
            <columnIndex>0</columnIndex>
            <dashboardComponent>
                <autoselectColumnsFromReport>false</autoselectColumnsFromReport>
                <chartAxisRange>Auto</chartAxisRange>
                <chartSummary>
                    <axisBinding>y</axisBinding>
                    <column>RowCount</column>
                </chartSummary>
                <componentType>Donut</componentType>
                <groupingColumn>STAGE_NAME</groupingColumn>
                <header>Opportunities in Stages</header>
                <report>unfiled$public/Opportunities_in_Stages</report>
                <showPercentage>false</showPercentage>
                <showValues>true</showValues>
                <sortBy>RowLabelAscending</sortBy>
                <useReportChart>false</useReportChart>
            </dashboardComponent>
            <rowIndex>0</rowIndex>
            <rowSpan>8</rowSpan>
        </dashboardGridComponents>
        <numberOfColumns>12</numberOfColumns>
        <rowHeight>36</rowHeight>
    </dashboardGridLayout>
    <dashboardType>SpecifiedUser</dashboardType>
    <isGridLayout>true</isGridLayout>
    <textColor>#000000</textColor>
    <title>Big Deals</title>
    <titleColor>#000000</titleColor>
    <titleSize>12</titleSize>
</Dashboard>`;
const dashboardPath = path.join(DASHBOARDS_DIR, 'Big_Deals.dashboard-meta.xml');
fs.writeFileSync(dashboardPath, dashboardXml);

console.log('Deploying Report and Dashboard...');
try {
    execSync(`sf project deploy start --source-dir "${REPORTS_DIR}" --source-dir "${DASHBOARDS_BASE_DIR}" --ignore-conflicts`, { cwd: __dirname, stdio: 'inherit' });
    console.log('✅ Deployment successful!');
} catch (err) {
    console.error('❌ Error during deployment.');
    process.exit(1);
}

console.log('Done!');
