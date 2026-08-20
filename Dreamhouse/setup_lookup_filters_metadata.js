const fs = require('fs');
const path = require('path');

const cwd = process.cwd(); // Run from ./Dreamhouse

const caseFieldsDir = path.join(cwd, 'force-app', 'main', 'default', 'objects', 'Case', 'fields');
const profilesDir = path.join(cwd, 'force-app', 'main', 'default', 'profiles');

[caseFieldsDir, profilesDir].forEach(dir => {
    fs.mkdirSync(dir, { recursive: true });
});

// 1. Custom Lookup: Backup_Agent__c on Case
const backupAgentXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Backup_Agent__c</fullName>
    <deleteConstraint>SetNull</deleteConstraint>
    <description>Used to identify the assigned support rep when case owner is away — for support use only.</description>
    <externalId>false</externalId>
    <inlineHelpText>Who is the assigned support rep when case owner is away?</inlineHelpText>
    <label>Backup Agent</label>
    <lookupFilter>
        <active>true</active>
        <filterItems>
            <field>User.Profile.Name</field>
            <operation>equals</operation>
            <value>Support User</value>
        </filterItems>
        <isOptional>false</isOptional>
    </lookupFilter>
    <referenceTo>User</referenceTo>
    <relationshipName>Cases</relationshipName>
    <required>false</required>
    <trackFeedHistory>false</trackFeedHistory>
    <trackHistory>false</trackHistory>
    <trackTrending>false</trackTrending>
    <type>Lookup</type>
</CustomField>`;
fs.writeFileSync(path.join(caseFieldsDir, 'Backup_Agent__c.field-meta.xml'), backupAgentXml);

// 2. Modify standard Lookup: ContactId on Case
const contactIdXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>ContactId</fullName>
    <lookupFilter>
        <active>true</active>
        <filterItems>
            <field>Contact.AccountId</field>
            <operation>equals</operation>
            <valueField>$Source.AccountId</valueField>
        </filterItems>
        <isOptional>false</isOptional>
    </lookupFilter>
    <trackFeedHistory>false</trackFeedHistory>
    <trackHistory>true</trackHistory>
    <trackTrending>false</trackTrending>
    <type>Lookup</type>
</CustomField>`;
fs.writeFileSync(path.join(caseFieldsDir, 'ContactId.field-meta.xml'), contactIdXml);

// 3. Profiles
const readOnlyFields = `
    <fieldPermissions><editable>false</editable><field>Case.Backup_Agent__c</field><readable>true</readable></fieldPermissions>
`;

const editableFields = `
    <fieldPermissions><editable>true</editable><field>Case.Backup_Agent__c</field><readable>true</readable></fieldPermissions>
`;

function createProfile(name, fieldXml) {
    let content = '<?xml version="1.0" encoding="UTF-8"?><Profile xmlns="http://soap.sforce.com/2006/04/metadata">';
    content += fieldXml;
    content += '</Profile>';
    fs.writeFileSync(path.join(profilesDir, name), content);
}

// Trailhead states: Editable by Support Users only.
createProfile('Support User.profile-meta.xml', editableFields);
createProfile('Sales User.profile-meta.xml', readOnlyFields);
createProfile('Standard User.profile-meta.xml', readOnlyFields);
createProfile('Admin.profile-meta.xml', readOnlyFields);
createProfile('Custom%3A Sales Profile.profile-meta.xml', readOnlyFields);
createProfile('Custom%3A Support Profile.profile-meta.xml', editableFields);

console.log("Metadata generation complete for Lookup Filters.");
