const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const xml2js = require('xml2js');

async function main() {
    console.log('Retrieving existing metadata...');
    try {
        execSync('sf project retrieve start -m CustomObject:Position__c "Layout:Position__c-Position Layout" "Layout:Job_Posting_Site__c-Job Posting Site Layout"', { stdio: 'inherit', cwd: process.cwd() });
    } catch (e) {
        console.error('Failed to retrieve metadata. Error:', e.message);
    }

    const objectDir = path.join(process.cwd(), 'force-app', 'main', 'default', 'objects', 'Job_Posting__c');
    const fieldsDir = path.join(objectDir, 'fields');
    if (!fs.existsSync(objectDir)) fs.mkdirSync(objectDir, { recursive: true });
    if (!fs.existsSync(fieldsDir)) fs.mkdirSync(fieldsDir, { recursive: true });

    const objectXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <enableActivities>true</enableActivities>
    <enableBulkApi>true</enableBulkApi>
    <enableFeeds>false</enableFeeds>
    <enableHistory>true</enableHistory>
    <enableLicensing>false</enableLicensing>
    <enableReports>true</enableReports>
    <enableSearch>true</enableSearch>
    <enableSharing>true</enableSharing>
    <enableStreamingApi>true</enableStreamingApi>
    <label>Job Posting</label>
    <nameField>
        <displayFormat>JOBPOST-{0000}</displayFormat>
        <label>Job Posting Number</label>
        <type>AutoNumber</type>
    </nameField>
    <pluralLabel>Job Postings</pluralLabel>
    <sharingModel>ControlledByParent</sharingModel>
    <visibility>Public</visibility>
</CustomObject>`;
    fs.writeFileSync(path.join(objectDir, 'Job_Posting__c.object-meta.xml'), objectXml);

    const positionFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Position__c</fullName>
    <label>Position</label>
    <referenceTo>Position__c</referenceTo>
    <relationshipLabel>Job Postings</relationshipLabel>
    <relationshipName>Job_Postings</relationshipName>
    <relationshipOrder>0</relationshipOrder>
    <reparentableMasterDetail>false</reparentableMasterDetail>
    <trackHistory>false</trackHistory>
    <type>MasterDetail</type>
    <writeRequiresMasterRead>false</writeRequiresMasterRead>
</CustomField>`;
    fs.writeFileSync(path.join(fieldsDir, 'Position__c.field-meta.xml'), positionFieldXml);

    const siteFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Job_Posting_Site__c</fullName>
    <label>Job Posting Site</label>
    <referenceTo>Job_Posting_Site__c</referenceTo>
    <relationshipLabel>Job Postings</relationshipLabel>
    <relationshipName>Job_Postings</relationshipName>
    <relationshipOrder>1</relationshipOrder>
    <reparentableMasterDetail>false</reparentableMasterDetail>
    <trackHistory>false</trackHistory>
    <type>MasterDetail</type>
    <writeRequiresMasterRead>false</writeRequiresMasterRead>
</CustomField>`;
    fs.writeFileSync(path.join(fieldsDir, 'Job_Posting_Site__c.field-meta.xml'), siteFieldXml);

    const builder = new xml2js.Builder();
    const parser = new xml2js.Parser();

    async function modifyXmlFile(filePath, modificationFn) {
        if (!fs.existsSync(filePath)) {
            console.error(`File not found: ${filePath}`);
            return;
        }
        const xmlData = fs.readFileSync(filePath, 'utf8');
        const result = await parser.parseStringPromise(xmlData);
        modificationFn(result);
        const newXml = builder.buildObject(result);
        fs.writeFileSync(filePath, newXml);
        console.log(`Successfully updated: ${path.basename(filePath)}`);
    }

    const posLayoutPath = path.join(process.cwd(), 'force-app', 'main', 'default', 'layouts', 'Position__c-Position Layout.layout-meta.xml');
    await modifyXmlFile(posLayoutPath, (result) => {
        if (result.Layout && result.Layout.relatedLists) {
            let jpList = result.Layout.relatedLists.find(l => l.relatedList && l.relatedList[0] === 'Job_Posting__c.Position__c');
            if (!jpList) {
                jpList = { relatedList: ['Job_Posting__c.Position__c'], fields: [] };
                result.Layout.relatedLists.push(jpList);
            }
            jpList.fields = [
                'NAME'
            ];
        }
    });

    const siteLayoutPath = path.join(process.cwd(), 'force-app', 'main', 'default', 'layouts', 'Job_Posting_Site__c-Job Posting Site Layout.layout-meta.xml');
    await modifyXmlFile(siteLayoutPath, (result) => {
        if (result.Layout && result.Layout.relatedLists) {
            let jpList = result.Layout.relatedLists.find(l => l.relatedList && l.relatedList[0] === 'Job_Posting__c.Job_Posting_Site__c');
            if (!jpList) {
                jpList = { relatedList: ['Job_Posting__c.Job_Posting_Site__c'], fields: [] };
                result.Layout.relatedLists.push(jpList);
            }
            // Often, Position Title is just Name. Let's try Name and Status__c.
            // But if there's a Title__c custom field, we'll see deployment errors.
            jpList.fields = [
                'NAME'
            ];
        }
    });

    console.log('Deploying Custom Object first...');
    try {
        execSync('sf project deploy start -m CustomObject:Job_Posting__c', { stdio: 'inherit', cwd: process.cwd() });
        console.log('Successfully deployed Junction object!');
    } catch (e) {
        console.error('Deployment of object failed', e.message);
        process.exit(1);
    }

    console.log('Deploying layouts...');
    try {
        execSync('sf project deploy start -m "Layout:Position__c-Position Layout" "Layout:Job_Posting_Site__c-Job Posting Site Layout"', { stdio: 'inherit', cwd: process.cwd() });
        console.log('Successfully deployed Layouts!');
    } catch (e) {
        console.error('Deployment failed', e.message);
        process.exit(1);
    }
}

main().catch(console.error);
