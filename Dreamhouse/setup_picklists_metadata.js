const fs = require('fs');
const path = require('path');

const cwd = process.cwd(); // Run from ./Dreamhouse

const globalValueSetsDir = path.join(cwd, 'force-app', 'main', 'default', 'globalValueSets');
const leadFieldsDir = path.join(cwd, 'force-app', 'main', 'default', 'objects', 'Lead', 'fields');
const accountFieldsDir = path.join(cwd, 'force-app', 'main', 'default', 'objects', 'Account', 'fields');
const oppFieldsDir = path.join(cwd, 'force-app', 'main', 'default', 'objects', 'Opportunity', 'fields');
const profilesDir = path.join(cwd, 'force-app', 'main', 'default', 'profiles');

[globalValueSetsDir, leadFieldsDir, accountFieldsDir, oppFieldsDir, profilesDir].forEach(dir => {
    fs.mkdirSync(dir, { recursive: true });
});

// 1. GlobalValueSet: Region
fs.writeFileSync(path.join(globalValueSetsDir, 'Region.globalValueSet-meta.xml'), 
`<?xml version="1.0" encoding="UTF-8"?>
<GlobalValueSet xmlns="http://soap.sforce.com/2006/04/metadata">
    <customValue>
        <fullName>APAC</fullName>
        <default>false</default>
        <label>APAC</label>
    </customValue>
    <customValue>
        <fullName>EMEA</fullName>
        <default>false</default>
        <label>EMEA</label>
    </customValue>
    <customValue>
        <fullName>LATAM</fullName>
        <default>false</default>
        <label>LATAM</label>
    </customValue>
    <customValue>
        <fullName>US</fullName>
        <default>false</default>
        <label>US</label>
    </customValue>
    <customValue>
        <fullName>Canada</fullName>
        <default>false</default>
        <label>Canada</label>
    </customValue>
    <description>For use in region fields throughout AW’s org.</description>
    <masterLabel>Region</masterLabel>
    <sorted>false</sorted>
</GlobalValueSet>`);

// 2. Custom Picklist: Region__c on Lead
const regionFieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Region__c</fullName>
    <description>Customer’s geographical region—for sales operations use only.</description>
    <externalId>false</externalId>
    <inlineHelpText>In which region is the customer based?</inlineHelpText>
    <label>Region</label>
    <trackFeedHistory>false</trackFeedHistory>
    <type>Picklist</type>
    <valueSet>
        <restricted>true</restricted>
        <valueSetName>Region</valueSetName>
    </valueSet>
</CustomField>`;
fs.writeFileSync(path.join(leadFieldsDir, 'Region__c.field-meta.xml'), regionFieldXml);

// 3. Custom Picklist: Region__c on Account
fs.writeFileSync(path.join(accountFieldsDir, 'Region__c.field-meta.xml'), regionFieldXml);

// 4. Custom Picklist: Zone__c on Account
fs.writeFileSync(path.join(accountFieldsDir, 'Zone__c.field-meta.xml'), 
`<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Zone__c</fullName>
    <description>Customer’s zone within the selected region—for sales operations use only.</description>
    <externalId>false</externalId>
    <inlineHelpText>In which zone is this customer based? Depends on region.</inlineHelpText>
    <label>Zone</label>
    <trackFeedHistory>false</trackFeedHistory>
    <type>Picklist</type>
    <valueSet>
        <controllingField>Region__c</controllingField>
        <restricted>true</restricted>
        <valueSetDefinition>
            <sorted>false</sorted>
            <value><fullName>East Asia</fullName><default>false</default><label>East Asia</label></value>
            <value><fullName>Oceania</fullName><default>false</default><label>Oceania</label></value>
            <value><fullName>Southeast Asia</fullName><default>false</default><label>Southeast Asia</label></value>
            <value><fullName>Africa</fullName><default>false</default><label>Africa</label></value>
            <value><fullName>Europe</fullName><default>false</default><label>Europe</label></value>
            <value><fullName>Middle East</fullName><default>false</default><label>Middle East</label></value>
            <value><fullName>UK + Ireland</fullName><default>false</default><label>UK + Ireland</label></value>
            <value><fullName>Mexico</fullName><default>false</default><label>Mexico</label></value>
            <value><fullName>Caribbean</fullName><default>false</default><label>Caribbean</label></value>
            <value><fullName>Central America</fullName><default>false</default><label>Central America</label></value>
            <value><fullName>South America</fullName><default>false</default><label>South America</label></value>
            <value><fullName>Midwest US</fullName><default>false</default><label>Midwest US</label></value>
            <value><fullName>Northeast US</fullName><default>false</default><label>Northeast US</label></value>
            <value><fullName>Southeast US</fullName><default>false</default><label>Southeast US</label></value>
            <value><fullName>Southwest US</fullName><default>false</default><label>Southwest US</label></value>
            <value><fullName>West US</fullName><default>false</default><label>West US</label></value>
            <value><fullName>Northern Canada</fullName><default>false</default><label>Northern Canada</label></value>
            <value><fullName>Mountains and the West</fullName><default>false</default><label>Mountains and the West</label></value>
            <value><fullName>The Prairies</fullName><default>false</default><label>The Prairies</label></value>
            <value><fullName>Central Canada</fullName><default>false</default><label>Central Canada</label></value>
            <value><fullName>East Coast</fullName><default>false</default><label>East Coast</label></value>
        </valueSetDefinition>
        <valueSettings><controllingFieldValue>APAC</controllingFieldValue><valueName>East Asia</valueName></valueSettings>
        <valueSettings><controllingFieldValue>APAC</controllingFieldValue><valueName>Oceania</valueName></valueSettings>
        <valueSettings><controllingFieldValue>APAC</controllingFieldValue><valueName>Southeast Asia</valueName></valueSettings>
        <valueSettings><controllingFieldValue>EMEA</controllingFieldValue><valueName>Africa</valueName></valueSettings>
        <valueSettings><controllingFieldValue>EMEA</controllingFieldValue><valueName>Europe</valueName></valueSettings>
        <valueSettings><controllingFieldValue>EMEA</controllingFieldValue><valueName>Middle East</valueName></valueSettings>
        <valueSettings><controllingFieldValue>EMEA</controllingFieldValue><valueName>UK + Ireland</valueName></valueSettings>
        <valueSettings><controllingFieldValue>LATAM</controllingFieldValue><valueName>Mexico</valueName></valueSettings>
        <valueSettings><controllingFieldValue>LATAM</controllingFieldValue><valueName>Caribbean</valueName></valueSettings>
        <valueSettings><controllingFieldValue>LATAM</controllingFieldValue><valueName>Central America</valueName></valueSettings>
        <valueSettings><controllingFieldValue>LATAM</controllingFieldValue><valueName>South America</valueName></valueSettings>
        <valueSettings><controllingFieldValue>US</controllingFieldValue><valueName>Midwest US</valueName></valueSettings>
        <valueSettings><controllingFieldValue>US</controllingFieldValue><valueName>Northeast US</valueName></valueSettings>
        <valueSettings><controllingFieldValue>US</controllingFieldValue><valueName>Southeast US</valueName></valueSettings>
        <valueSettings><controllingFieldValue>US</controllingFieldValue><valueName>Southwest US</valueName></valueSettings>
        <valueSettings><controllingFieldValue>US</controllingFieldValue><valueName>West US</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Canada</controllingFieldValue><valueName>Northern Canada</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Canada</controllingFieldValue><valueName>Mountains and the West</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Canada</controllingFieldValue><valueName>The Prairies</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Canada</controllingFieldValue><valueName>Central Canada</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Canada</controllingFieldValue><valueName>East Coast</valueName></valueSettings>
    </valueSet>
</CustomField>`);

// 5. Custom Multi-Select Picklist: Close_Reason__c on Opportunity
fs.writeFileSync(path.join(oppFieldsDir, 'Close_Reason__c.field-meta.xml'), 
`<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Close_Reason__c</fullName>
    <description>Created for the VP of Global Sales to track wins and losses.</description>
    <externalId>false</externalId>
    <inlineHelpText>When you close the opportunity, select one or more values that best describe your reason for closing.</inlineHelpText>
    <label>Close Reason</label>
    <trackFeedHistory>false</trackFeedHistory>
    <trackTrending>false</trackTrending>
    <type>MultiselectPicklist</type>
    <valueSet>
        <controllingField>StageName</controllingField>
        <restricted>true</restricted>
        <valueSetDefinition>
            <sorted>false</sorted>
            <value><fullName>Lost: Competitor</fullName><default>false</default><label>Lost: Competitor</label></value>
            <value><fullName>Lost: Price</fullName><default>false</default><label>Lost: Price</label></value>
            <value><fullName>Lost: Product Features</fullName><default>false</default><label>Lost: Product Features</label></value>
            <value><fullName>Lost: Project Abandoned</fullName><default>false</default><label>Lost: Project Abandoned</label></value>
            <value><fullName>Lost: Company Budget Constraints</fullName><default>false</default><label>Lost: Company Budget Constraints</label></value>
            <value><fullName>Lost: Other Reason</fullName><default>false</default><label>Lost: Other Reason</label></value>
            <value><fullName>Won: Competitor</fullName><default>false</default><label>Won: Competitor</label></value>
            <value><fullName>Won: Price</fullName><default>false</default><label>Won: Price</label></value>
            <value><fullName>Won: Product Features</fullName><default>false</default><label>Won: Product Features</label></value>
            <value><fullName>Won: Other Reason</fullName><default>false</default><label>Won: Other Reason</label></value>
        </valueSetDefinition>
        <valueSettings><controllingFieldValue>Closed Lost</controllingFieldValue><valueName>Lost: Competitor</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Closed Lost</controllingFieldValue><valueName>Lost: Price</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Closed Lost</controllingFieldValue><valueName>Lost: Product Features</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Closed Lost</controllingFieldValue><valueName>Lost: Project Abandoned</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Closed Lost</controllingFieldValue><valueName>Lost: Company Budget Constraints</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Closed Lost</controllingFieldValue><valueName>Lost: Other Reason</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Closed Won</controllingFieldValue><valueName>Won: Competitor</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Closed Won</controllingFieldValue><valueName>Won: Price</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Closed Won</controllingFieldValue><valueName>Won: Product Features</valueName></valueSettings>
        <valueSettings><controllingFieldValue>Closed Won</controllingFieldValue><valueName>Won: Other Reason</valueName></valueSettings>
    </valueSet>
    <visibleLines>6</visibleLines>
</CustomField>`);

// 6. Profiles
const readOnlyFields = `
    <fieldPermissions><editable>false</editable><field>Lead.Region__c</field><readable>true</readable></fieldPermissions>
    <fieldPermissions><editable>false</editable><field>Account.Region__c</field><readable>true</readable></fieldPermissions>
    <fieldPermissions><editable>false</editable><field>Account.Zone__c</field><readable>true</readable></fieldPermissions>
    <fieldPermissions><editable>false</editable><field>Opportunity.Close_Reason__c</field><readable>true</readable></fieldPermissions>
`;

const editableFields = `
    <fieldPermissions><editable>true</editable><field>Lead.Region__c</field><readable>true</readable></fieldPermissions>
    <fieldPermissions><editable>true</editable><field>Account.Region__c</field><readable>true</readable></fieldPermissions>
    <fieldPermissions><editable>true</editable><field>Account.Zone__c</field><readable>true</readable></fieldPermissions>
    <fieldPermissions><editable>true</editable><field>Opportunity.Close_Reason__c</field><readable>true</readable></fieldPermissions>
`;

function createProfile(name, fieldXml) {
    // If the profile exists, append to it, otherwise create it.
    let content = '<?xml version="1.0" encoding="UTF-8"?><Profile xmlns="http://soap.sforce.com/2006/04/metadata">';
    content += fieldXml;
    content += '</Profile>';
    fs.writeFileSync(path.join(profilesDir, name), content);
}

// Trailhead states: Read-Only for all except Sales User.
createProfile('Sales User.profile-meta.xml', editableFields);
createProfile('Standard User.profile-meta.xml', readOnlyFields);
createProfile('Support User.profile-meta.xml', readOnlyFields);
createProfile('Admin.profile-meta.xml', readOnlyFields);
createProfile('Custom%3A Sales Profile.profile-meta.xml', editableFields);

console.log("Metadata generation complete for Picklists and Field Dependencies.");
