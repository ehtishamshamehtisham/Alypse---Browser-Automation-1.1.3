const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

const META_DIR = path.join(process.cwd(), 'force-app', 'main', 'default');
const FLOW_DIR = path.join(META_DIR, 'flows');
const GROUP_DIR = path.join(META_DIR, 'groups');
const WORKFLOW_DIR = path.join(META_DIR, 'workflows');

[META_DIR, FLOW_DIR, GROUP_DIR, WORKFLOW_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const groupContent = `<?xml version="1.0" encoding="UTF-8"?>
<Group xmlns="http://soap.sforce.com/2006/04/metadata">
    <doesIncludeBosses>true</doesIncludeBosses>
    <name>Lead Routing</name>
</Group>`;
fs.writeFileSync(path.join(GROUP_DIR, 'Lead_Routing.group-meta.xml'), groupContent);

const workflowContent = `<?xml version="1.0" encoding="UTF-8"?>
<Workflow xmlns="http://soap.sforce.com/2006/04/metadata">
    <alerts>
        <fullName>Send_Matching_Account_to_Lead_Routing</fullName>
        <description>Send Matching Account to Lead Routing</description>
        <protected>false</protected>
        <recipients>
            <recipient>Lead_Routing</recipient>
            <type>group</type>
        </recipients>
        <senderType>CurrentUser</senderType>
        <template>unfiled$public/SalesNewCustomerEmail</template>
    </alerts>
</Workflow>`;
fs.writeFileSync(path.join(WORKFLOW_DIR, 'Lead.workflow-meta.xml'), workflowContent);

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
    
    <textTemplates>
        <name>ChatterMessage</name>
        <isViewedAsPlainText>true</isViewedAsPlainText>
        <text>@[{!Look_for_Matching_Account.OwnerId}]</text>
    </textTemplates>
    
    <actionCalls>
        <name>Chatter_Post_to_Account_Owner</name>
        <label>Chatter Post to Account Owner</label>
        <locationX>176</locationX>
        <locationY>539</locationY>
        <actionName>chatterPost</actionName>
        <actionType>chatterPost</actionType>
        <connector>
            <targetReference>Email_Lead_Routing</targetReference>
        </connector>
        <inputParameters>
            <name>text</name>
            <value>
                <elementReference>ChatterMessage</elementReference>
            </value>
        </inputParameters>
        <inputParameters>
            <name>subjectNameOrId</name>
            <value>
                <elementReference>$Record.Id</elementReference>
            </value>
        </inputParameters>
        <storeOutputAutomatically>true</storeOutputAutomatically>
    </actionCalls>
    
    <actionCalls>
        <name>Email_Lead_Routing</name>
        <label>Email Lead Routing</label>
        <locationX>176</locationX>
        <locationY>647</locationY>
        <actionName>Lead.Send_Matching_Account_to_Lead_Routing</actionName>
        <actionType>emailAlert</actionType>
        <inputParameters>
            <name>SObjectRowId</name>
            <value>
                <elementReference>$Record.Id</elementReference>
            </value>
        </inputParameters>
    </actionCalls>
    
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
        <connector>
            <targetReference>Chatter_Post_to_Account_Owner</targetReference>
        </connector>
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

console.log('Deploying Group...');
try {
    execSync('sf project deploy start -m Group:Lead_Routing --ignore-conflicts', { cwd: process.cwd(), encoding: 'utf-8' });
    console.log('Group Deployment Successful.');
    
    console.log('Deploying Workflow...');
    execSync('sf project deploy start -m Workflow:Lead --ignore-conflicts', { cwd: process.cwd(), encoding: 'utf-8' });
    console.log('Workflow Deployment Successful.');
    
    console.log('Deploying Flow...');
    const deployOutput = execSync('sf project deploy start -m Flow:Check_New_Lead_for_Matching_Account --ignore-conflicts', { cwd: process.cwd(), encoding: 'utf-8' });
    console.log('Flow Deployment Successful:');
    console.log(deployOutput);
} catch (error) {
    console.error('Error executing deployment command:');
    console.error(error.message);
    if (error.stdout) console.error(error.stdout);
    if (error.stderr) console.error(error.stderr);
    process.exit(1);
}
