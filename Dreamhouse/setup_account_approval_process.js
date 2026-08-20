const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const deployDir = path.join(process.cwd(), 'temp_approval_deploy');

// Ensure clean deployment directory
if (fs.existsSync(deployDir)) {
    fs.rmSync(deployDir, { recursive: true, force: true });
}
fs.mkdirSync(deployDir, { recursive: true });

// Create package.xml
const packageXml = `<?xml version="1.0" encoding="UTF-8"?>
<Package xmlns="http://soap.sforce.com/2006/04/metadata">
    <types>
        <members>AccountType</members>
        <name>StandardValueSet</name>
    </types>
    <types>
        <members>unfiled$public/Account_Approval_Template</members>
        <name>EmailTemplate</name>
    </types>
    <types>
        <members>Account.Account_Type_To_Pending</members>
        <members>Account.Account_Type_To_Customer</members>
        <members>Account.Account_Type_To_Prospect</members>
        <name>WorkflowFieldUpdate</name>
    </types>
    <types>
        <members>Account.Approve_New_Account</members>
        <name>ApprovalProcess</name>
    </types>
    <version>67.0</version>
</Package>`;

fs.writeFileSync(path.join(deployDir, 'package.xml'), packageXml);

// 1. StandardValueSet: AccountType
const svsDir = path.join(deployDir, 'standardValueSets');
fs.mkdirSync(svsDir, { recursive: true });
const accountTypeXml = `<?xml version="1.0" encoding="UTF-8"?>
<StandardValueSet xmlns="http://soap.sforce.com/2006/04/metadata">
    <sorted>false</sorted>
    <standardValue>
        <fullName>Prospect</fullName>
        <default>false</default>
        <label>Prospect</label>
    </standardValue>
    <standardValue>
        <fullName>Customer</fullName>
        <default>false</default>
        <label>Customer</label>
    </standardValue>
    <standardValue>
        <fullName>Pending</fullName>
        <default>false</default>
        <label>Pending</label>
    </standardValue>
    <standardValue>
        <fullName>Customer - Direct</fullName>
        <default>false</default>
        <label>Customer - Direct</label>
    </standardValue>
    <standardValue>
        <fullName>Customer - Channel</fullName>
        <default>false</default>
        <label>Customer - Channel</label>
    </standardValue>
    <standardValue>
        <fullName>Channel Partner / Reseller</fullName>
        <default>false</default>
        <label>Channel Partner / Reseller</label>
    </standardValue>
    <standardValue>
        <fullName>Installation Partner</fullName>
        <default>false</default>
        <label>Installation Partner</label>
    </standardValue>
    <standardValue>
        <fullName>Technology Partner</fullName>
        <default>false</default>
        <label>Technology Partner</label>
    </standardValue>
    <standardValue>
        <fullName>Other</fullName>
        <default>false</default>
        <label>Other</label>
    </standardValue>
</StandardValueSet>`;
fs.writeFileSync(path.join(svsDir, 'AccountType.standardValueSet'), accountTypeXml);

// 2. EmailTemplate: unfiled$public/Account_Approval_Template
const emailDir = path.join(deployDir, 'email', 'unfiled$public');
fs.mkdirSync(emailDir, { recursive: true });
const emailTemplateXml = `<?xml version="1.0" encoding="UTF-8"?>
<EmailTemplate xmlns="http://soap.sforce.com/2006/04/metadata">
    <available>true</available>
    <encodingKey>ISO-8859-1</encodingKey>
    <name>Account_Approval_Template</name>
    <style>none</style>
    <subject>Account Approval Request</subject>
    <type>text</type>
    <uiType>Aloha</uiType>
</EmailTemplate>`;
const emailTemplateBody = `Please approve this new account.`;
fs.writeFileSync(path.join(emailDir, 'Account_Approval_Template.email-meta.xml'), emailTemplateXml);
fs.writeFileSync(path.join(emailDir, 'Account_Approval_Template.email'), emailTemplateBody);

// 3. Workflow Field Updates (Account.workflow)
const workflowDir = path.join(deployDir, 'workflows');
fs.mkdirSync(workflowDir, { recursive: true });
const workflowXml = `<?xml version="1.0" encoding="UTF-8"?>
<Workflow xmlns="http://soap.sforce.com/2006/04/metadata">
    <fieldUpdates>
        <fullName>Account_Type_To_Pending</fullName>
        <field>Type</field>
        <literalValue>Pending</literalValue>
        <name>Account Type To Pending</name>
        <notifyAssignee>false</notifyAssignee>
        <operation>Literal</operation>
        <protected>false</protected>
    </fieldUpdates>
    <fieldUpdates>
        <fullName>Account_Type_To_Customer</fullName>
        <field>Type</field>
        <literalValue>Customer</literalValue>
        <name>Account Type To Customer</name>
        <notifyAssignee>false</notifyAssignee>
        <operation>Literal</operation>
        <protected>false</protected>
    </fieldUpdates>
    <fieldUpdates>
        <fullName>Account_Type_To_Prospect</fullName>
        <field>Type</field>
        <literalValue>Prospect</literalValue>
        <name>Account Type To Prospect</name>
        <notifyAssignee>false</notifyAssignee>
        <operation>Literal</operation>
        <protected>false</protected>
    </fieldUpdates>
</Workflow>`;
fs.writeFileSync(path.join(workflowDir, 'Account.workflow'), workflowXml);

// 4. ApprovalProcess (Account.Approve_New_Account.approvalProcess)
const approvalDir = path.join(deployDir, 'approvalProcesses');
fs.mkdirSync(approvalDir, { recursive: true });
const approvalProcessXml = `<?xml version="1.0" encoding="UTF-8"?>
<ApprovalProcess xmlns="http://soap.sforce.com/2006/04/metadata">
    <active>true</active>
    <allowRecall>false</allowRecall>
    <allowedSubmitters>
        <type>owner</type>
    </allowedSubmitters>
    <approvalPageFields>
        <field>Name</field>
        <field>Owner</field>
    </approvalPageFields>
    <approvalStep>
        <allowDelegate>false</allowDelegate>
        <assignedApprover>
            <approver>
                <name>mdehtisham2023@empathetic-goat-oa7j18.com</name>
                <type>user</type>
            </approver>
            <whenMultipleApprovers>FirstResponse</whenMultipleApprovers>
        </assignedApprover>
        <label>Step 1</label>
        <name>Step_1</name>
        <rejectBehavior>
            <type>RejectRequest</type>
        </rejectBehavior>
    </approvalStep>
    <emailTemplate>unfiled$public/Account_Approval_Template</emailTemplate>
    <enableMobileDeviceAccess>false</enableMobileDeviceAccess>
    <entryCriteria>
        <criteriaItems>
            <field>Account.Type</field>
            <operation>equals</operation>
            <value>Prospect</value>
        </criteriaItems>
        <criteriaItems>
            <field>Account.NumberOfEmployees</field>
            <operation>greaterThan</operation>
            <value>500</value>
        </criteriaItems>
    </entryCriteria>
    <finalApprovalActions>
        <action>
            <name>Account_Type_To_Customer</name>
            <type>FieldUpdate</type>
        </action>
    </finalApprovalActions>
    <finalApprovalRecordLock>false</finalApprovalRecordLock>
    <finalRejectionActions>
        <action>
            <name>Account_Type_To_Prospect</name>
            <type>FieldUpdate</type>
        </action>
    </finalRejectionActions>
    <finalRejectionRecordLock>false</finalRejectionRecordLock>
    <initialSubmissionActions>
        <action>
            <name>Account_Type_To_Pending</name>
            <type>FieldUpdate</type>
        </action>
    </initialSubmissionActions>
    <label>Approve New Account</label>
    <processOrder>1</processOrder>
    <recordEditability>AdminOnly</recordEditability>
    <showApprovalHistory>true</showApprovalHistory>
</ApprovalProcess>`;
fs.writeFileSync(path.join(approvalDir, 'Account.Approve_New_Account.approvalProcess'), approvalProcessXml);

// Run deployment
try {
    console.log('Deploying Approval Process Metadata...');
    const result = execSync('sf project deploy start -d "' + deployDir + '" --json', { encoding: 'utf-8', cwd: process.cwd() });
    const deployResult = JSON.parse(result);
    if (deployResult.status === 0) {
        console.log('Metadata deployed successfully!');
    } else {
        console.error('Deployment failed:', result);
    }
} catch (e) {
    console.error('Error executing deployment command:');
    if (e.stdout) {
        console.error(e.stdout.toString());
    } else {
        console.error(e);
    }
} finally {
    // Cleanup
    if (fs.existsSync(deployDir)) {
        fs.rmSync(deployDir, { recursive: true, force: true });
    }
}
