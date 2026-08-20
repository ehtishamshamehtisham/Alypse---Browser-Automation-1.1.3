const fs = require('fs');
const path = require('path');

const cwd = process.cwd(); // Run from ./Dreamhouse

const oppFieldsDir = path.join(cwd, 'force-app', 'main', 'default', 'objects', 'Opportunity', 'fields');
const profilesDir = path.join(cwd, 'force-app', 'main', 'default', 'profiles');

[oppFieldsDir, profilesDir].forEach(dir => {
    fs.mkdirSync(dir, { recursive: true });
});

// 1. Commission__c on Opportunity
fs.writeFileSync(path.join(oppFieldsDir, 'Commission__c.field-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Commission__c</fullName>
    <description>Calculates sales rep commission of 10 percent when opportunity is won.</description>
    <externalId>false</externalId>
    <formula>IF( ISPICKVAL( StageName , "Closed Won") , Amount * 0.1, 0)</formula>
    <formulaTreatBlanksAs>BlankAsZero</formulaTreatBlanksAs>
    <inlineHelpText>Sales rep commission when opportunity is won.</inlineHelpText>
    <label>Commission</label>
    <precision>18</precision>
    <scale>2</scale>
    <trackHistory>false</trackHistory>
    <trackTrending>false</trackTrending>
    <type>Currency</type>
</CustomField>`);

// 2. Region_Zone__c on Opportunity
fs.writeFileSync(path.join(oppFieldsDir, 'Region_Zone__c.field-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Region_Zone__c</fullName>
    <description>Displays the Region and Zone values from the account record.</description>
    <externalId>false</externalId>
    <formula>TEXT( Account.Region__c ) &amp; "/" &amp; TEXT( Account.Zone__c )</formula>
    <formulaTreatBlanksAs>BlankAsZero</formulaTreatBlanksAs>
    <inlineHelpText>Account region and zone.</inlineHelpText>
    <label>Region/Zone</label>
    <trackHistory>false</trackHistory>
    <trackTrending>false</trackTrending>
    <type>Text</type>
    <unique>false</unique>
</CustomField>`);

// 3. Discount_Percentage__c on Opportunity
fs.writeFileSync(path.join(oppFieldsDir, 'Discount_Percentage__c.field-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Discount_Percentage__c</fullName>
    <externalId>false</externalId>
    <label>Discount Percentage</label>
    <precision>3</precision>
    <required>false</required>
    <scale>0</scale>
    <trackFeedHistory>false</trackFeedHistory>
    <trackHistory>false</trackHistory>
    <trackTrending>false</trackTrending>
    <type>Percent</type>
</CustomField>`);

// 4. Amount_After_Discount__c on Opportunity
fs.writeFileSync(path.join(oppFieldsDir, 'Amount_After_Discount__c.field-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Amount_After_Discount__c</fullName>
    <description>Calculates the opportunity amount after any discount has been applied.</description>
    <externalId>false</externalId>
    <formula>Amount * ( 1 - Discount_Percentage__c )</formula>
    <formulaTreatBlanksAs>BlankAsZero</formulaTreatBlanksAs>
    <inlineHelpText>Opportunity amount after discount has been applied.</inlineHelpText>
    <label>Amount After Discount</label>
    <precision>18</precision>
    <scale>2</scale>
    <trackHistory>false</trackHistory>
    <trackTrending>false</trackTrending>
    <type>Currency</type>
</CustomField>`);

// Profiles

const restrictedFields = `
    <fieldPermissions><editable>false</editable><field>Opportunity.Commission__c</field><readable>false</readable></fieldPermissions>
    <fieldPermissions><editable>false</editable><field>Opportunity.Discount_Percentage__c</field><readable>false</readable></fieldPermissions>
    <fieldPermissions><editable>false</editable><field>Opportunity.Region_Zone__c</field><readable>true</readable></fieldPermissions>
    <fieldPermissions><editable>false</editable><field>Opportunity.Amount_After_Discount__c</field><readable>true</readable></fieldPermissions>
`;

const visibleFields = `
    <fieldPermissions><editable>false</editable><field>Opportunity.Commission__c</field><readable>true</readable></fieldPermissions>
    <fieldPermissions><editable>true</editable><field>Opportunity.Discount_Percentage__c</field><readable>true</readable></fieldPermissions>
    <fieldPermissions><editable>false</editable><field>Opportunity.Region_Zone__c</field><readable>true</readable></fieldPermissions>
    <fieldPermissions><editable>false</editable><field>Opportunity.Amount_After_Discount__c</field><readable>true</readable></fieldPermissions>
`;

function createProfile(name, fieldXml) {
    let content = '<?xml version="1.0" encoding="UTF-8"?><Profile xmlns="http://soap.sforce.com/2006/04/metadata">';
    content += fieldXml;
    content += '</Profile>';
    fs.writeFileSync(path.join(profilesDir, name), content);
}

// Sales User & Admin get visibility to Commission and Discount Percentage.
createProfile('Sales User.profile-meta.xml', visibleFields);
createProfile('Admin.profile-meta.xml', visibleFields);
createProfile('Custom%3A Sales Profile.profile-meta.xml', visibleFields);

// Others do not see Commission and Discount Percentage.
createProfile('Standard User.profile-meta.xml', restrictedFields);
createProfile('Support User.profile-meta.xml', restrictedFields);
createProfile('Custom%3A Support Profile.profile-meta.xml', restrictedFields);

console.log("Metadata generation complete for Formula Fields.");
