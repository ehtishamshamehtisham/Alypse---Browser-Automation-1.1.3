const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');

// 1. Create the Custom Field on Account
const FIELDS_DIR = path.join(REPO_DIR, 'force-app/main/default/objects/Account/fields');
if (!fs.existsSync(FIELDS_DIR)) {
  fs.mkdirSync(FIELDS_DIR, { recursive: true });
}

const fieldPath = path.join(FIELDS_DIR, 'Match_Billing_Address__c.field-meta.xml');
const fieldMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Match_Billing_Address__c</fullName>
    <defaultValue>false</defaultValue>
    <externalId>false</externalId>
    <label>Match Billing Address</label>
    <trackFeedHistory>false</trackFeedHistory>
    <type>Checkbox</type>
</CustomField>`;
fs.writeFileSync(fieldPath, fieldMetaContent);


// 2. Create the Apex Trigger
const TRIGGERS_DIR = path.join(REPO_DIR, 'force-app/main/default/triggers');
if (!fs.existsSync(TRIGGERS_DIR)) {
  fs.mkdirSync(TRIGGERS_DIR, { recursive: true });
}

const triggerPath = path.join(TRIGGERS_DIR, 'AccountAddressTrigger.trigger');
const triggerMetaPath = path.join(TRIGGERS_DIR, 'AccountAddressTrigger.trigger-meta.xml');

const triggerContent = `trigger AccountAddressTrigger on Account (before insert, before update) {
    for(Account a : Trigger.new) {
        if(a.Match_Billing_Address__c == true && a.BillingPostalCode != null) {
            a.ShippingPostalCode = a.BillingPostalCode;
        }
    }
}`;

const triggerMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexTrigger xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <status>Active</status>
</ApexTrigger>`;

fs.writeFileSync(triggerPath, triggerContent);
fs.writeFileSync(triggerMetaPath, triggerMetaContent);

// 3. Create Admin Profile for FLS
const PROFILES_DIR = path.join(REPO_DIR, 'force-app/main/default/profiles');
if (!fs.existsSync(PROFILES_DIR)) {
  fs.mkdirSync(PROFILES_DIR, { recursive: true });
}
const profilePath = path.join(PROFILES_DIR, 'Admin.profile-meta.xml');
const profileContent = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Match_Billing_Address__c</field>
        <readable>true</readable>
    </fieldPermissions>
</Profile>`;
fs.writeFileSync(profilePath, profileContent);

console.log('🚀 Deploying metadata and Profile FLS to the org...');
try {
  execSync('sf project deploy start -d force-app/main/default/objects/Account/fields -d force-app/main/default/triggers -d force-app/main/default/profiles', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed custom field, trigger, and profile FLS!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
