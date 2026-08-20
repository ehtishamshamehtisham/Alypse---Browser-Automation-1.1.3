const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const xml2js = require('xml2js');

async function main() {
    const objectDir = path.join(process.cwd(), 'force-app', 'main', 'default', 'objects', 'Position__c');
    const fieldsDir = path.join(objectDir, 'fields');
    if (!fs.existsSync(fieldsDir)) fs.mkdirSync(fieldsDir, { recursive: true });

    const relatedPositionXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Related_Position__c</fullName>
    <label>Related Position</label>
    <referenceTo>Position__c</referenceTo>
    <relationshipLabel>Related Positions</relationshipLabel>
    <relationshipName>Related_Positions</relationshipName>
    <required>false</required>
    <trackFeedHistory>false</trackFeedHistory>
    <trackTrending>false</trackTrending>
    <type>Lookup</type>
    <lookupFilter>
        <active>true</active>
        <errorMessage>The related position must be in the same department. You cannot relate a position to itself.</errorMessage>
        <filterItems>
            <field>Position__c.Department__c</field>
            <operation>equals</operation>
            <valueField>$Source.Department__c</valueField>
        </filterItems>
        <filterItems>
            <field>Position__c.Id</field>
            <operation>notEqual</operation>
            <valueField>$Source.Id</valueField>
        </filterItems>
        <isOptional>false</isOptional>
    </lookupFilter>
</CustomField>`;

    fs.writeFileSync(path.join(fieldsDir, 'Related_Position__c.field-meta.xml'), relatedPositionXml);

    console.log('Deploying Related_Position__c field...');
    try {
        execSync('sf project deploy start -m CustomField:Position__c.Related_Position__c', { stdio: 'inherit', cwd: process.cwd() });
        console.log('Successfully deployed Related_Position__c field!');
    } catch (e) {
        console.error('Deployment failed', e.message);
        process.exit(1);
    }

    console.log('Retrieving existing metadata...');
    try {
        execSync('sf project retrieve start -m "Layout:Position__c-Position Layout"', { stdio: 'inherit', cwd: process.cwd() });
    } catch (e) {
        console.error('Failed to retrieve layout. Error:', e.message);
    }

    const parser = new xml2js.Parser();
    const builder = new xml2js.Builder();

    async function modifyXmlFile(filePath, modificationFn) {
        if (!fs.existsSync(filePath)) {
            console.log(`File not found: ${filePath}, skipping...`);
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
            let relList = result.Layout.relatedLists.find(l => l.relatedList && l.relatedList[0] === 'Position__c.Related_Position__c');
            if (!relList) {
                relList = { relatedList: ['Position__c.Related_Position__c'], fields: ['NAME'] };
                result.Layout.relatedLists.push(relList);
            }
        }
    });

    console.log('Deploying layout...');
    try {
        execSync('sf project deploy start -m "Layout:Position__c-Position Layout"', { stdio: 'inherit', cwd: process.cwd() });
        console.log('Successfully deployed Layout!');
    } catch (e) {
        console.error('Deployment of layout failed', e.message);
    }
}

main().catch(console.error);
