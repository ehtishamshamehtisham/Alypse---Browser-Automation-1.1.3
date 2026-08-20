const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

const META_DIR = path.join(process.cwd(), 'force-app', 'main', 'default');
const FLOW_DIR = path.join(META_DIR, 'flows');
const OBJECT_DIR = path.join(META_DIR, 'objects', 'Lead', 'fields');

if (!fs.existsSync(META_DIR)) fs.mkdirSync(META_DIR, { recursive: true });
if (!fs.existsSync(FLOW_DIR)) fs.mkdirSync(FLOW_DIR, { recursive: true });
if (!fs.existsSync(OBJECT_DIR)) fs.mkdirSync(OBJECT_DIR, { recursive: true });

const customFieldContent = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Possible_Matching_Account__c</fullName>
    <externalId>false</externalId>
    <label>Possible Matching Account</label>
    <referenceTo>Account</referenceTo>
    <relationshipLabel>Leads</relationshipLabel>
    <relationshipName>Leads</relationshipName>
    <required>false</required>
    <trackFeedHistory>false</trackFeedHistory>
    <type>Lookup</type>
</CustomField>`;

fs.writeFileSync(path.join(OBJECT_DIR, 'Possible_Matching_Account__c.field-meta.xml'), customFieldContent);

const flowContent = `<?xml version="1.0" encoding="UTF-8"?>
<Flow xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <environments>Default</environments>
    
    <interviewLabel>Check New Lead for Matching Account {!$Flow.CurrentDateTime}</interviewLabel>
    <label>Check New Lead for Matching Account</label>
    <processMetadataValues>
        <name>BuilderType</name>
        <value>
            <stringValue>LightningFlowBuilder</stringValue>
        </value>
    </processMetadataValues>
    <processMetadataValues>
        <name>CanvasMode</name>
        <value>
            <stringValue>AUTO_LAYOUT_CANVAS</stringValue>
        </value>
    </processMetadataValues>
    <processMetadataValues>
        <name>OriginBuilderType</name>
        <value>
            <stringValue>LightningFlowBuilder</stringValue>
        </value>
    </processMetadataValues>
    <processType>AutoLaunchedFlow</processType>
    
    <recordLookups>
        <name>Look_for_Matching_Account</name>
        <label>Look for Matching Account</label>
        <locationX>176</locationX>
        <locationY>323</locationY>
        <assignNullValuesIfNoRecordsFound>false</assignNullValuesIfNoRecordsFound>
        <connector>
            <targetReference>Update_Matching_Account</targetReference>
        </connector>
        <filterLogic>and</filterLogic>
        <filters>
            <field>Name</field>
            <operator>EqualTo</operator>
            <value>
                <elementReference>$Record.Company</elementReference>
            </value>
        </filters>
        <getFirstRecordOnly>true</getFirstRecordOnly>
        <object>Account</object>
        <sortField>CreatedDate</sortField>
        <sortOrder>Desc</sortOrder>
        <storeOutputAutomatically>true</storeOutputAutomatically>
    </recordLookups>
    
    <recordUpdates>
        <name>Update_Matching_Account</name>
        <label>Update Matching Account</label>
        <locationX>176</locationX>
        <locationY>431</locationY>
        <inputAssignments>
            <field>Possible_Matching_Account__c</field>
            <value>
                <elementReference>Look_for_Matching_Account.Id</elementReference>
            </value>
        </inputAssignments>
        <inputReference>$Record</inputReference>
    </recordUpdates>
    
    <start>
        <locationX>50</locationX>
        <locationY>0</locationY>
        <connector>
            <targetReference>Look_for_Matching_Account</targetReference>
        </connector>
        <object>Lead</object>
        <recordTriggerType>Create</recordTriggerType>
        <triggerType>RecordAfterSave</triggerType>
    </start>
    
    <status>Active</status>
</Flow>`;

fs.writeFileSync(path.join(FLOW_DIR, 'Check_New_Lead_for_Matching_Account.flow-meta.xml'), flowContent);

console.log('Deploying Flow Metadata...');
try {
    const deployOutput = execSync('sf project deploy start -m CustomField:Lead.Possible_Matching_Account__c -m Flow:Check_New_Lead_for_Matching_Account --ignore-conflicts', { cwd: process.cwd(), encoding: 'utf-8' });
    console.log('Deployment Successful:');
    console.log(deployOutput);
} catch (error) {
    console.error('Error executing deployment command:');
    console.error(error.message);
    if (error.stdout) console.error(error.stdout);
    if (error.stderr) console.error(error.stderr);
    process.exit(1);
}
