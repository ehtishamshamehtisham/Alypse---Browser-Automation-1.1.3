const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPO_DIR = path.join(__dirname, 'temp_automation_flow');
const APP_DIR = path.join(REPO_DIR, 'force-app', 'main', 'default');
const OBJECTS_DIR = path.join(APP_DIR, 'objects');
const FLOWS_DIR = path.join(APP_DIR, 'flows');

// Ensure directories
[REPO_DIR, APP_DIR, OBJECTS_DIR, FLOWS_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

fs.writeFileSync(path.join(REPO_DIR, 'sfdx-project.json'), JSON.stringify({
    packageDirectories: [{ path: "force-app", default: true }],
    name: "temp_automation_flow",
    namespace: "",
    sfdcLoginUrl: "https://login.salesforce.com",
    sourceApiVersion: "58.0"
}, null, 2));

// 1. Ensure Position__c and Hiring_Manager__c exist (in case the org is missing it)
const posObjDir = path.join(OBJECTS_DIR, 'Position__c');
const posObjFieldsDir = path.join(posObjDir, 'fields');
const posObjVrDir = path.join(posObjDir, 'validationRules');
fs.mkdirSync(posObjFieldsDir, { recursive: true });
fs.mkdirSync(posObjVrDir, { recursive: true });

const posObjXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>Position</label>
    <nameField>
        <label>Position Name</label>
        <type>Text</type>
    </nameField>
    <pluralLabel>Positions</pluralLabel>
    <sharingModel>ReadWrite</sharingModel>
    <visibility>Public</visibility>
</CustomObject>`;
fs.writeFileSync(path.join(posObjDir, 'Position__c.object-meta.xml'), posObjXml);


const hiringManagerFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Hiring_Manager__c</fullName>
    <deleteConstraint>SetNull</deleteConstraint>
    <label>Hiring Manager</label>
    <referenceTo>User</referenceTo>
    <relationshipName>Positions</relationshipName>
    <required>false</required>
    <trackFeedHistory>false</trackFeedHistory>
    <trackTrending>false</trackTrending>
    <type>Lookup</type>
</CustomField>`;
fs.writeFileSync(path.join(posObjFieldsDir, 'Hiring_Manager__c.field-meta.xml'), hiringManagerFieldXml);

// Ensure Interviewer__c and Employee__c / Position__c exist
const intObjDir = path.join(OBJECTS_DIR, 'Interviewer__c');
const intObjFieldsDir = path.join(intObjDir, 'fields');
fs.mkdirSync(intObjFieldsDir, { recursive: true });

const intObjXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>Interviewer</label>
    <nameField>
        <displayFormat>INT-{0000}</displayFormat>
        <label>Interviewer Number</label>
        <type>AutoNumber</type>
    </nameField>
    <pluralLabel>Interviewers</pluralLabel>
    <sharingModel>ControlledByParent</sharingModel>
    <visibility>Public</visibility>
</CustomObject>`;
fs.writeFileSync(path.join(intObjDir, 'Interviewer__c.object-meta.xml'), intObjXml);

const employeeFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Employee__c</fullName>
    <label>Employee</label>
    <referenceTo>User</referenceTo>
    <relationshipName>Interviewers</relationshipName>
    <type>Lookup</type>
</CustomField>`;
fs.writeFileSync(path.join(intObjFieldsDir, 'Employee__c.field-meta.xml'), employeeFieldXml);

const intPosFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Position__c</fullName>
    <label>Position</label>
    <referenceTo>Position__c</referenceTo>
    <relationshipLabel>Interviewers</relationshipLabel>
    <relationshipName>Interviewers</relationshipName>
    <relationshipOrder>0</relationshipOrder>
    <reparentableMasterDetail>false</reparentableMasterDetail>
    <type>MasterDetail</type>
    <writeRequiresMasterRead>false</writeRequiresMasterRead>
</CustomField>`;
fs.writeFileSync(path.join(intObjFieldsDir, 'Position__c.field-meta.xml'), intPosFieldXml);

// 2. Deactivate Validation Rule

const validationRuleXml = `<?xml version="1.0" encoding="UTF-8"?>
<ValidationRule xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Every_Position_Must_Have_a_Hiring_Mgr</fullName>
    <active>false</active>
    <errorConditionFormula>ISBLANK(Hiring_Manager__c)</errorConditionFormula>
    <errorMessage>Every position must have a hiring manager.</errorMessage>
</ValidationRule>`;
fs.writeFileSync(path.join(posObjVrDir, 'Every_Position_Must_Have_a_Hiring_Mgr.validationRule-meta.xml'), validationRuleXml);

// 2. Create the Flow
const flowXml = `<?xml version="1.0" encoding="UTF-8"?>
<Flow xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <environments>Default</environments>
    <interviewLabel>Create Interviewer Record {!$Flow.CurrentDateTime}</interviewLabel>
    <label>Create Interviewer Record</label>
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
    <processType>AutoLaunchedFlow</processType>
    
    <recordCreates>
        <name>Create_Interviewer_Record</name>
        <label>Create Interviewer Record</label>
        <locationX>176</locationX>
        <locationY>323</locationY>
        <inputAssignments>
            <field>Employee__c</field>
            <value>
                <elementReference>$Record.Hiring_Manager__c</elementReference>
            </value>
        </inputAssignments>
        <inputAssignments>
            <field>Position__c</field>
            <value>
                <elementReference>$Record.Id</elementReference>
            </value>
        </inputAssignments>
        <object>Interviewer__c</object>
    </recordCreates>
    
    <start>
        <locationX>50</locationX>
        <locationY>0</locationY>
        <connector>
            <targetReference>Create_Interviewer_Record</targetReference>
        </connector>
        <filterLogic>and</filterLogic>
        <filters>
            <field>Hiring_Manager__c</field>
            <operator>IsNull</operator>
            <value>
                <booleanValue>false</booleanValue>
            </value>
        </filters>
        <object>Position__c</object>
        <recordTriggerType>Create</recordTriggerType>
        <triggerType>RecordAfterSave</triggerType>
    </start>
    
    <status>Active</status>
</Flow>`;
fs.writeFileSync(path.join(FLOWS_DIR, 'Create_Interviewer_Record.flow-meta.xml'), flowXml);

// 2.5 Ensure Admin profile has FLS for the new fields
const profilesDir = path.join(APP_DIR, 'profiles');
fs.mkdirSync(profilesDir, { recursive: true });

const adminProfileXml = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <custom>false</custom>
    <fieldPermissions>
        <editable>true</editable>
        <field>Position__c.Hiring_Manager__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Interviewer__c.Employee__c</field>
        <readable>true</readable>
    </fieldPermissions>
</Profile>`;
fs.writeFileSync(path.join(profilesDir, 'Admin.profile-meta.xml'), adminProfileXml);


console.log('Deploying Validation Rule Deactivation and new Flow...');
try {
    const deployOut = execSync('sf project deploy start --source-dir force-app --ignore-conflicts --json', { cwd: REPO_DIR, encoding: 'utf-8', stdio: 'pipe' });
    console.log('✅ Metadata deployed successfully.');
} catch (err) {
    console.error('❌ Error deploying metadata. Checking JSON output...');
    if (err.stdout) {
        try {
            const result = JSON.parse(err.stdout);
            const componentFailures = result.result?.details?.componentFailures;
            if (componentFailures && componentFailures.length > 0) {
                componentFailures.forEach(f => {
                    console.error(`- Component: ${f.fullName} (${f.componentType}): ${f.problem}`);
                });
            } else {
                console.error(JSON.stringify(result, null, 2));
            }
        } catch (e) {
            console.error('Could not parse JSON output:', err.stdout);
        }
    } else {
        console.error(err.message);
    }
    process.exit(1); // Exit early if metadata fails to deploy!
}

// 3. Create User Kathy Cooper
console.log('Creating User Kathy Cooper...');
let kathyUserId = null;
try {
    // Get Profile ID
    const profileRes = JSON.parse(execSync('sf data query -q "SELECT Id FROM Profile WHERE Name=\'Standard Platform User\' LIMIT 1" --json', { encoding: 'utf-8' }));
    const profileId = profileRes.result.records[0].Id;

    // Get Role ID
    let roleId = '';
    try {
        const roleRes = JSON.parse(execSync('sf data query -q "SELECT Id FROM UserRole WHERE Name=\'Customer Support, North America\' LIMIT 1" --json', { encoding: 'utf-8' }));
        if (roleRes.result.records.length > 0) {
            roleId = roleRes.result.records[0].Id;
        }
    } catch (e) {
        console.log('Role not found or query failed, attempting to create user without role if possible, or it might fail.');
    }

    // Check if Kathy Cooper already exists
    try {
        const checkUser = JSON.parse(execSync('sf data query -q "SELECT Id, Username FROM User WHERE Alias=\'kcoop\' LIMIT 1" --json', { encoding: 'utf-8' }));
        if (checkUser.result.records.length > 0) {
            kathyUserId = checkUser.result.records[0].Id;
            console.log(`✅ User Kathy Cooper already exists with ID: ${kathyUserId} and Username: ${checkUser.result.records[0].Username}`);
        }
    } catch (e) {
        // Continue if query fails
    }

    if (!kathyUserId) {
        const timestamp = new Date().getTime();
        const uniqueUsername = `kcooper_${timestamp}@awcomputing.demo.com`;

        let createUserCmd = `sf data create record -s User -v "FirstName='Kathy' LastName='Cooper' Email='kcooper@example.com' Username='${uniqueUsername}' Alias='kcoop' Title='Customer Support Manager' ProfileId='${profileId}' TimeZoneSidKey='America/Los_Angeles' LocaleSidKey='en_US' EmailEncodingKey='UTF-8' LanguageLocaleKey='en_US'" --json`;

        if (roleId) {
            createUserCmd = `sf data create record -s User -v "FirstName='Kathy' LastName='Cooper' Email='kcooper@example.com' Username='${uniqueUsername}' Alias='kcoop' Title='Customer Support Manager' UserRoleId='${roleId}' ProfileId='${profileId}' TimeZoneSidKey='America/Los_Angeles' LocaleSidKey='en_US' EmailEncodingKey='UTF-8' LanguageLocaleKey='en_US'" --json`;
        }

        const userCreateRes = JSON.parse(execSync(createUserCmd, { encoding: 'utf-8' }));
        kathyUserId = userCreateRes.result.id;
        console.log(`✅ User created successfully with ID: ${kathyUserId} and Username: ${uniqueUsername}`);
    }
} catch (err) {
    console.error('❌ Error creating user:', err.message);
    if (err.stdout) console.error(err.stdout);
}

// 4. Test the flow by creating a Position record
if (kathyUserId) {
    console.log('Creating Position record...');
    try {
        const posCheck = JSON.parse(execSync('sf data query -q "SELECT Id FROM Position__c WHERE Name=\'Super Support Supervisor\' LIMIT 1" --json', { encoding: 'utf-8' }));
        if (posCheck.result.records.length === 0) {
            const posCreateRes = JSON.parse(execSync(`sf data create record -s Position__c -v "Name='Super Support Supervisor' Hiring_Manager__c='${kathyUserId}'" --json`, { encoding: 'utf-8' }));
            console.log(`✅ Position 'Super Support Supervisor' created with ID: ${posCreateRes.result.id}`);
        } else {
            console.log(`✅ Position 'Super Support Supervisor' already exists with ID: ${posCheck.result.records[0].Id}`);
        }
    } catch(err) {
        console.error('❌ Error creating position:', err.message);
        if (err.stdout) console.error(err.stdout);
    }
}

console.log('Done!');
