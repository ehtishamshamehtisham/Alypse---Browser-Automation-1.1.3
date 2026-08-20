const { execSync } = require('child_process');
const fs = require('fs');

async function run() {
    try {
        const result = JSON.parse(execSync('sf org display --json').toString());
        const accessToken = result.result.accessToken;
        const instanceUrl = result.result.instanceUrl;

        const url = `${instanceUrl}/services/data/v60.0/analytics/reportTypes/CaseList`;
        
        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });

        const data = await response.json();
        const columns = [];
        if (data.reportTypeMetadata && data.reportTypeMetadata.categories) {
            for (const cat of data.reportTypeMetadata.categories) {
                for (const col of Object.keys(cat.columns)) {
                    columns.push({ api: col, label: cat.columns[col].label, category: cat.label });
                }
            }
        }
        fs.writeFileSync('caselist_columns.json', JSON.stringify(columns, null, 2));
        console.log('Saved columns to caselist_columns.json');
    } catch (err) {
        console.error(err);
    }
}

run();
