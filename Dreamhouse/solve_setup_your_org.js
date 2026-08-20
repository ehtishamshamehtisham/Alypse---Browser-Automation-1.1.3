const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

try {
    console.log('📝 Setting up Your Org (Energy Audit Custom Object)...');
    
    const REPO_DIR = path.join(__dirname, 'force-app');
    
    // Create directories
    const objectDir = path.join(REPO_DIR, 'main', 'default', 'objects', 'Energy_Audit__c');
    const fieldsDir = path.join(objectDir, 'fields');
    const tabsDir = path.join(REPO_DIR, 'main', 'default', 'tabs');
    const profilesDir = path.join(REPO_DIR, 'main', 'default', 'profiles');
    
    fs.mkdirSync(fieldsDir, { recursive: true });
    fs.mkdirSync(tabsDir, { recursive: true });
    fs.mkdirSync(profilesDir, { recursive: true });
    
    // 1. Create Custom Object
    const objectMeta = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <enableActivities>true</enableActivities>
    <enableBulkApi>true</enableBulkApi>
    <enableFeeds>true</enableFeeds>
    <enableHistory>true</enableHistory>
    <enableReports>true</enableReports>
    <enableSearch>true</enableSearch>
    <enableSharing>true</enableSharing>
    <enableStreamingApi>true</enableStreamingApi>
    <label>Energy Audit</label>
    <nameField>
        <label>Energy Audit Name</label>
        <type>Text</type>
        <trackFeedHistory>true</trackFeedHistory>
    </nameField>
    <pluralLabel>Energy Audits</pluralLabel>
    <searchLayouts/>
    <sharingModel>ReadWrite</sharingModel>
</CustomObject>`;
    fs.writeFileSync(path.join(objectDir, 'Energy_Audit__c.object-meta.xml'), objectMeta);

    // 2. Custom Fields
    const fieldTypeInstallation = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Type_of_Installation__c</fullName>
    <label>Type of Installation</label>
    <required>false</required>
    <trackFeedHistory>true</trackFeedHistory>
    <trackHistory>false</trackHistory>
    <type>Picklist</type>
    <valueSet>
        <restricted>false</restricted>
        <valueSetDefinition>
            <sorted>false</sorted>
            <value>
                <fullName>Rooftop</fullName>
                <default>true</default>
                <label>Rooftop</label>
            </value>
            <value>
                <fullName>Carport</fullName>
                <default>false</default>
                <label>Carport</label>
            </value>
            <value>
                <fullName>Ground Mounted</fullName>
                <default>false</default>
                <label>Ground Mounted</label>
            </value>
        </valueSetDefinition>
    </valueSet>
</CustomField>`;
    fs.writeFileSync(path.join(fieldsDir, 'Type_of_Installation__c.field-meta.xml'), fieldTypeInstallation);

    const fieldAccount = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Account__c</fullName>
    <label>Account</label>
    <referenceTo>Account</referenceTo>
    <relationshipLabel>Energy Audits</relationshipLabel>
    <relationshipName>Energy_Audits</relationshipName>
    <required>true</required>
    <deleteConstraint>Restrict</deleteConstraint>
    <trackFeedHistory>true</trackFeedHistory>
    <trackHistory>false</trackHistory>
    <type>Lookup</type>
</CustomField>`;
    fs.writeFileSync(path.join(fieldsDir, 'Account__c.field-meta.xml'), fieldAccount);

    const fieldAvgAnnualCost = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Average_Annual_Electric_Cost__c</fullName>
    <inlineHelpText>Annual cost per square foot</inlineHelpText>
    <label>Average Annual Electric Cost</label>
    <precision>18</precision>
    <required>true</required>
    <scale>2</scale>
    <trackFeedHistory>true</trackFeedHistory>
    <trackHistory>false</trackHistory>
    <type>Currency</type>
</CustomField>`;
    fs.writeFileSync(path.join(fieldsDir, 'Average_Annual_Electric_Cost__c.field-meta.xml'), fieldAvgAnnualCost);

    const fieldAnnualUsage = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Annual_Energy_Usage_kWh__c</fullName>
    <inlineHelpText>Usage per square foot</inlineHelpText>
    <label>Annual Energy Usage (kWh)</label>
    <precision>18</precision>
    <required>true</required>
    <scale>0</scale>
    <trackFeedHistory>true</trackFeedHistory>
    <trackHistory>false</trackHistory>
    <type>Number</type>
</CustomField>`;
    fs.writeFileSync(path.join(fieldsDir, 'Annual_Energy_Usage_kWh__c.field-meta.xml'), fieldAnnualUsage);

    const fieldAuditNotes = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Audit_Notes__c</fullName>
    <label>Audit Notes</label>
    <length>32768</length>
    <required>false</required>
    <trackFeedHistory>true</trackFeedHistory>
    <trackHistory>false</trackHistory>
    <type>LongTextArea</type>
    <visibleLines>5</visibleLines>
</CustomField>`;
    fs.writeFileSync(path.join(fieldsDir, 'Audit_Notes__c.field-meta.xml'), fieldAuditNotes);

    // 3. Custom Tab
    const customTab = `<?xml version="1.0" encoding="UTF-8"?>
<CustomTab xmlns="http://soap.sforce.com/2006/04/metadata">
    <customObject>true</customObject>
    <motif>Custom33: Desk</motif>
</CustomTab>`;
    fs.writeFileSync(path.join(tabsDir, 'Energy_Audit__c.tab-meta.xml'), customTab);

    // 4. Admin Profile to grant access
    const adminProfile = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <custom>false</custom>
    <fieldPermissions>
        <editable>true</editable>
        <field>Energy_Audit__c.Type_of_Installation__c</field>
        <readable>true</readable>
    </fieldPermissions>

    <fieldPermissions>
        <editable>true</editable>
        <field>Energy_Audit__c.Audit_Notes__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>true</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>true</modifyAllRecords>
        <object>Energy_Audit__c</object>
        <viewAllRecords>true</viewAllRecords>
    </objectPermissions>
    <tabVisibilities>
        <tab>Energy_Audit__c</tab>
        <visibility>DefaultOn</visibility>
    </tabVisibilities>
</Profile>`;
    fs.writeFileSync(path.join(profilesDir, 'Admin.profile-meta.xml'), adminProfile);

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

    console.log('🚀 Deploying Metadata...');
    console.log(execSync('sf project deploy start --source-dir force-app/main/default/objects/Energy_Audit__c --source-dir force-app/main/default/tabs/Energy_Audit__c.tab-meta.xml --source-dir force-app/main/default/profiles/Admin.profile-meta.xml --ignore-conflicts', { cwd: __dirname, encoding: 'utf-8' }));

    console.log('✅ Configuration complete!');
} catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stdout) console.error(error.stdout.toString());
    process.exit(1);
}
