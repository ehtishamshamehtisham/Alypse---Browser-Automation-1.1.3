const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

try {
    console.log('📝 Setting up Object-Specific Quick Action...');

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

    const defaultDir = path.join(__dirname, 'force-app', 'main', 'default');

    // 1. Ensure minimal Candidate__c object
    const candidateDir = path.join(defaultDir, 'objects', 'Candidate__c');
    fs.mkdirSync(candidateDir, { recursive: true });
    const candidateXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <enableActivities>true</enableActivities>
    <label>Candidate</label>
    <nameField>
        <displayFormat>C-{0000}</displayFormat>
        <label>Candidate Number</label>
        <type>AutoNumber</type>
    </nameField>
    <pluralLabel>Candidates</pluralLabel>
    <sharingModel>ReadWrite</sharingModel>
    <visibility>Public</visibility>
</CustomObject>`;
    fs.writeFileSync(path.join(candidateDir, 'Candidate__c.object-meta.xml'), candidateXml);

    // 2. Ensure minimal Job_Application__c object
    const jobAppDir = path.join(defaultDir, 'objects', 'Job_Application__c');
    fs.mkdirSync(jobAppDir, { recursive: true });
    const jobAppXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <enableActivities>true</enableActivities>
    <label>Job Application</label>
    <nameField>
        <displayFormat>JA-{0000}</displayFormat>
        <label>Job Application Number</label>
        <type>AutoNumber</type>
    </nameField>
    <pluralLabel>Job Applications</pluralLabel>
    <sharingModel>ReadWrite</sharingModel>
    <visibility>Public</visibility>
</CustomObject>`;
    fs.writeFileSync(path.join(jobAppDir, 'Job_Application__c.object-meta.xml'), jobAppXml);

    const jobAppFieldsDir = path.join(jobAppDir, 'fields');
    fs.mkdirSync(jobAppFieldsDir, { recursive: true });

    // Candidate lookup
    const candFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Candidate__c</fullName>
    <label>Candidate</label>
    <referenceTo>Candidate__c</referenceTo>
    <relationshipLabel>Job Applications</relationshipLabel>
    <relationshipName>Job_Applications</relationshipName>
    <type>Lookup</type>
</CustomField>`;
    fs.writeFileSync(path.join(jobAppFieldsDir, 'Candidate__c.field-meta.xml'), candFieldXml);

    // Stage field
    const stageFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Stage__c</fullName>
    <label>Stage</label>
    <type>Picklist</type>
    <valueSet>
        <valueSetDefinition>
            <sorted>false</sorted>
            <value>
                <fullName>New</fullName>
                <default>false</default>
                <label>New</label>
            </value>
        </valueSetDefinition>
    </valueSet>
</CustomField>`;
    fs.writeFileSync(path.join(jobAppFieldsDir, 'Stage__c.field-meta.xml'), stageFieldXml);

    // Status field
    const statusFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Status__c</fullName>
    <label>Status</label>
    <type>Picklist</type>
    <valueSet>
        <valueSetDefinition>
            <sorted>false</sorted>
            <value>
                <fullName>Open</fullName>
                <default>false</default>
                <label>Open</label>
            </value>
        </valueSetDefinition>
    </valueSet>
</CustomField>`;
    fs.writeFileSync(path.join(jobAppFieldsDir, 'Status__c.field-meta.xml'), statusFieldXml);

    // 3. Create the Quick Action
    const quickActionsDir = path.join(defaultDir, 'quickActions');
    fs.mkdirSync(quickActionsDir, { recursive: true });
    
    const quickActionXml = `<?xml version="1.0" encoding="UTF-8"?>
<QuickAction xmlns="http://soap.sforce.com/2006/04/metadata">
    <description>Action to create a job application from a Candidate record. This description is not visible to users.</description>
    <fieldOverrides>
        <field>Stage__c</field>
        <literalValue>New</literalValue>
    </fieldOverrides>
    <label>New Job App</label>
    <optionsCreateFeedItem>true</optionsCreateFeedItem>
    <quickActionLayout>
        <layoutSectionStyle>TwoColumnsLeftToRight</layoutSectionStyle>
        <quickActionLayoutColumns>
            <quickActionLayoutItems>
                <emptySpace>false</emptySpace>
                <field>Candidate__c</field>
                <uiBehavior>Edit</uiBehavior>
            </quickActionLayoutItems>
        </quickActionLayoutColumns>
        <quickActionLayoutColumns>
            <quickActionLayoutItems>
                <emptySpace>false</emptySpace>
                <field>Status__c</field>
                <uiBehavior>Edit</uiBehavior>
            </quickActionLayoutItems>
        </quickActionLayoutColumns>
    </quickActionLayout>
    <targetObject>Job_Application__c</targetObject>
    <targetParentField>Candidate__c</targetParentField>
    <type>Create</type>
    <successMessage>Job Application created</successMessage>
</QuickAction>`;
    fs.writeFileSync(path.join(quickActionsDir, 'Candidate__c.New_Job_App.quickAction-meta.xml'), quickActionXml);

    // 4. Update the Candidate Layout
    const layoutsDir = path.join(defaultDir, 'layouts');
    fs.mkdirSync(layoutsDir, { recursive: true });
    
    // We attempt to retrieve it first to preserve other actions if possible, but fallback to creating one
    try {
        console.log('⬇️ Retrieving Candidate Layout...');
        execSync('sf project retrieve start -m "Layout:Candidate__c-Candidate Layout"', { cwd: __dirname, stdio: 'pipe' });
    } catch (e) {
        console.log('Layout might not exist, creating a new one.');
        const layoutXml = `<?xml version="1.0" encoding="UTF-8"?>
<Layout xmlns="http://soap.sforce.com/2006/04/metadata">
    <layoutSections>
        <customLabel>false</customLabel>
        <detailHeading>false</detailHeading>
        <editHeading>true</editHeading>
        <label>Information</label>
        <layoutColumns>
            <layoutItems>
                <behavior>Required</behavior>
                <field>Name</field>
            </layoutItems>
        </layoutColumns>
        <layoutColumns/>
        <style>TwoColumnsTopToBottom</style>
    </layoutSections>
    <quickActionList>
        <quickActionListItems>
            <quickActionName>FeedItem.TextPost</quickActionName>
        </quickActionListItems>
        <quickActionListItems>
            <quickActionName>Candidate__c.New_Job_App</quickActionName>
        </quickActionListItems>
    </quickActionList>
    <platformActionList>
        <actionListContext>Record</actionListContext>
        <platformActionListItems>
            <actionName>FeedItem.TextPost</actionName>
            <actionType>QuickAction</actionType>
            <sortOrder>0</sortOrder>
        </platformActionListItems>
        <platformActionListItems>
            <actionName>Candidate__c.New_Job_App</actionName>
            <actionType>QuickAction</actionType>
            <sortOrder>1</sortOrder>
        </platformActionListItems>
    </platformActionList>
    <showEmailCheckbox>false</showEmailCheckbox>
    <showHighlightsPanel>false</showHighlightsPanel>
    <showInteractionLogPanel>false</showInteractionLogPanel>
    <showRunAssignmentRulesCheckbox>false</showRunAssignmentRulesCheckbox>
    <showSubmitAndAttachButton>false</showSubmitAndAttachButton>
</Layout>`;
        fs.writeFileSync(path.join(layoutsDir, 'Candidate__c-Candidate Layout.layout-meta.xml'), layoutXml);
    }
    
    // If it was successfully retrieved, we need to inject the Quick Action if it's not there
    const layoutPath = path.join(layoutsDir, 'Candidate__c-Candidate Layout.layout-meta.xml');
    if (fs.existsSync(layoutPath)) {
        let layoutData = fs.readFileSync(layoutPath, 'utf8');
        if (!layoutData.includes('Candidate__c.New_Job_App')) {
            // Replace the end of platformActionList or create it
            if (layoutData.includes('<platformActionList>')) {
                layoutData = layoutData.replace('</platformActionList>', `
        <platformActionListItems>
            <actionName>Candidate__c.New_Job_App</actionName>
            <actionType>QuickAction</actionType>
            <sortOrder>1</sortOrder>
        </platformActionListItems>
    </platformActionList>`);
            } else {
                layoutData = layoutData.replace('</Layout>', `
    <platformActionList>
        <actionListContext>Record</actionListContext>
        <platformActionListItems>
            <actionName>FeedItem.TextPost</actionName>
            <actionType>QuickAction</actionType>
            <sortOrder>0</sortOrder>
        </platformActionListItems>
        <platformActionListItems>
            <actionName>Candidate__c.New_Job_App</actionName>
            <actionType>QuickAction</actionType>
            <sortOrder>1</sortOrder>
        </platformActionListItems>
    </platformActionList>
</Layout>`);
            }
            fs.writeFileSync(layoutPath, layoutData);
            if (layoutData.includes('<quickActionList>')) {
                layoutData = layoutData.replace('</quickActionList>', `
        <quickActionListItems>
            <quickActionName>Candidate__c.New_Job_App</quickActionName>
        </quickActionListItems>
    </quickActionList>`);
            } else {
                layoutData = layoutData.replace('</Layout>', `
    <quickActionList>
        <quickActionListItems>
            <quickActionName>Candidate__c.New_Job_App</quickActionName>
        </quickActionListItems>
    </quickActionList>
</Layout>`);
            }
            fs.writeFileSync(layoutPath, layoutData);
        }
    }

    console.log('🚀 Deploying Objects (Candidate & Job Application)...');
    try {
        execSync('sf project deploy start --source-dir force-app/main/default/objects/Candidate__c force-app/main/default/objects/Job_Application__c --ignore-conflicts', { cwd: __dirname, stdio: 'pipe' });
    } catch (e) {
        console.error('❌ Objects Deploy Failed:');
        console.error(e.stdout ? e.stdout.toString() : '');
        console.error(e.stderr ? e.stderr.toString() : '');
        throw e;
    }

    console.log('🚀 Deploying Quick Action & Layout...');
    try {
        execSync('sf project deploy start --source-dir force-app/main/default/quickActions/Candidate__c.New_Job_App.quickAction-meta.xml force-app/main/default/layouts --ignore-conflicts', { cwd: __dirname, stdio: 'pipe' });
    } catch (e) {
        console.error('❌ Quick Action / Layout Deploy Failed:');
        console.error(e.stdout ? e.stdout.toString() : '');
        console.error(e.stderr ? e.stderr.toString() : '');
        throw e;
    }

    console.log('✅ Object-Specific Quick Action created and deployed successfully!');
} catch (error) {
    console.error('❌ Error during setup:', error.message);
    process.exit(1);
}
