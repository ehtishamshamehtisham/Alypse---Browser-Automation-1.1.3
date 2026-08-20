const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const objectDir = path.join(process.cwd(), 'force-app', 'main', 'default', 'objects', 'Job_Posting_Site__c');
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
    <label>Job Posting Site</label>
    <nameField>
        <label>Site Name</label>
        <type>Text</type>
    </nameField>
    <pluralLabel>Job Posting Sites</pluralLabel>
    <sharingModel>ReadWrite</sharingModel>
    <visibility>Public</visibility>
</CustomObject>`;
fs.writeFileSync(path.join(objectDir, 'Job_Posting_Site__c.object-meta.xml'), objectXml);

const urlFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Job_Posting_Site_URL__c</fullName>
    <label>Job Posting Site URL</label>
    <required>false</required>
    <trackHistory>false</trackHistory>
    <type>Url</type>
</CustomField>`;
fs.writeFileSync(path.join(fieldsDir, 'Job_Posting_Site_URL__c.field-meta.xml'), urlFieldXml);

const statusFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Status__c</fullName>
    <label>Status</label>
    <required>false</required>
    <trackHistory>false</trackHistory>
    <type>Picklist</type>
    <valueSet>
        <restricted>true</restricted>
        <valueSetDefinition>
            <sorted>false</sorted>
            <value>
                <fullName>Active</fullName>
                <default>false</default>
                <label>Active</label>
            </value>
            <value>
                <fullName>Inactive</fullName>
                <default>false</default>
                <label>Inactive</label>
            </value>
        </valueSetDefinition>
    </valueSet>
</CustomField>`;
fs.writeFileSync(path.join(fieldsDir, 'Status__c.field-meta.xml'), statusFieldXml);

const technicalSiteFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Technical_Site__c</fullName>
    <defaultValue>false</defaultValue>
    <label>Technical Site</label>
    <trackHistory>false</trackHistory>
    <type>Checkbox</type>
</CustomField>`;
fs.writeFileSync(path.join(fieldsDir, 'Technical_Site__c.field-meta.xml'), technicalSiteFieldXml);

const descriptionFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Description__c</fullName>
    <label>Description</label>
    <required>false</required>
    <trackHistory>false</trackHistory>
    <type>TextArea</type>
</CustomField>`;
fs.writeFileSync(path.join(fieldsDir, 'Description__c.field-meta.xml'), descriptionFieldXml);

const layoutDir = path.join(process.cwd(), 'force-app', 'main', 'default', 'layouts');
if (!fs.existsSync(layoutDir)) fs.mkdirSync(layoutDir, { recursive: true });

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
            <layoutItems>
                <behavior>Edit</behavior>
                <field>Job_Posting_Site_URL__c</field>
            </layoutItems>
            <layoutItems>
                <behavior>Edit</behavior>
                <field>Status__c</field>
            </layoutItems>
            <layoutItems>
                <behavior>Edit</behavior>
                <field>Technical_Site__c</field>
            </layoutItems>
            <layoutItems>
                <behavior>Edit</behavior>
                <field>Description__c</field>
            </layoutItems>
        </layoutColumns>
        <layoutColumns>
            <layoutItems>
                <behavior>Edit</behavior>
                <field>OwnerId</field>
            </layoutItems>
        </layoutColumns>
        <style>TwoColumnsTopToBottom</style>
    </layoutSections>
    <layoutSections>
        <customLabel>false</customLabel>
        <detailHeading>false</detailHeading>
        <editHeading>true</editHeading>
        <label>System Information</label>
        <layoutColumns>
            <layoutItems>
                <behavior>Readonly</behavior>
                <field>CreatedById</field>
            </layoutItems>
        </layoutColumns>
        <layoutColumns>
            <layoutItems>
                <behavior>Readonly</behavior>
                <field>LastModifiedById</field>
            </layoutItems>
        </layoutColumns>
        <style>TwoColumnsTopToBottom</style>
    </layoutSections>
    <layoutSections>
        <customLabel>true</customLabel>
        <detailHeading>false</detailHeading>
        <editHeading>true</editHeading>
        <label>Custom Links</label>
        <layoutColumns/>
        <layoutColumns/>
        <layoutColumns/>
        <style>CustomLinks</style>
    </layoutSections>
    <relatedLists>
        <relatedList>RelatedNoteList</relatedList>
    </relatedLists>
    <showEmailCheckbox>false</showEmailCheckbox>
    <showHighlightsPanel>false</showHighlightsPanel>
    <showInteractionLogPanel>false</showInteractionLogPanel>
    <showRunAssignmentRulesCheckbox>false</showRunAssignmentRulesCheckbox>
    <showSubmitAndAttachButton>false</showSubmitAndAttachButton>
    <summaryLayout>
        <masterLabel>00h000000000000</masterLabel>
        <sizeX>4</sizeX>
        <sizeY>0</sizeY>
        <summaryLayoutStyle>Default</summaryLayoutStyle>
    </summaryLayout>
</Layout>`;
fs.writeFileSync(path.join(layoutDir, 'Job_Posting_Site__c-Job Posting Site Layout.layout-meta.xml'), layoutXml);

const tabDir = path.join(process.cwd(), 'force-app', 'main', 'default', 'tabs');
if (!fs.existsSync(tabDir)) fs.mkdirSync(tabDir, { recursive: true });
const tabXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomTab xmlns="http://soap.sforce.com/2006/04/metadata">
    <customObject>true</customObject>
    <motif>Custom1: Heart</motif>
</CustomTab>`;
fs.writeFileSync(path.join(tabDir, 'Job_Posting_Site__c.tab-meta.xml'), tabXml);

const profileDir = path.join(process.cwd(), 'force-app', 'main', 'default', 'profiles');
if (!fs.existsSync(profileDir)) fs.mkdirSync(profileDir, { recursive: true });
const profileXml = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <fieldPermissions>
        <editable>true</editable>
        <field>Job_Posting_Site__c.Job_Posting_Site_URL__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Job_Posting_Site__c.Status__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Job_Posting_Site__c.Technical_Site__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Job_Posting_Site__c.Description__c</field>
        <readable>true</readable>
    </fieldPermissions>
</Profile>`;
fs.writeFileSync(path.join(profileDir, 'Admin.profile-meta.xml'), profileXml);

console.log('Created Job_Posting_Site__c metadata, layout, tab, and profile. Deploying...');
try {
    execSync('sf project deploy start -d "force-app/main/default/objects/Job_Posting_Site__c" -d "force-app/main/default/layouts/Job_Posting_Site__c-Job Posting Site Layout.layout-meta.xml" -d "force-app/main/default/tabs/Job_Posting_Site__c.tab-meta.xml" -d "force-app/main/default/profiles/Admin.profile-meta.xml"', { stdio: 'inherit', cwd: process.cwd() });
    console.log('Successfully deployed Job_Posting_Site__c object!');
} catch (e) {
    console.error('Deployment failed', e.message);
    process.exit(1);
}
