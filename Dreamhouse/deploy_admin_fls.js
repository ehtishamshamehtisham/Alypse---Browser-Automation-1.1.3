const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const PROFILE_DIR = path.join(process.cwd(), 'force-app', 'main', 'default', 'profiles');
if (!fs.existsSync(PROFILE_DIR)) fs.mkdirSync(PROFILE_DIR, { recursive: true });

const adminProfileXml = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <fieldPermissions>
        <editable>true</editable>
        <field>Position__c.Related_Position__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Review__c.Core_Competencies__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Review__c.Leadership_Skills__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Review__c.Experience__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Review__c.Core_Competencies_Comments__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Review__c.Leadership_Skills_Comments__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Review__c.Experience_Comments__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Review__c.Recommend_for_Hire__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Review__c.Reason_Recommended__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Review__c.Interviewer__c</field>
        <readable>true</readable>
    </fieldPermissions>
</Profile>`;

fs.writeFileSync(path.join(PROFILE_DIR, 'Admin.profile-meta.xml'), adminProfileXml);

console.log('Deploying Admin profile for FLS...');
try {
    execSync('sf project deploy start -m Profile:Admin', { stdio: 'inherit' });
    console.log('Successfully deployed Admin profile FLS!');
} catch (e) {
    console.error('Error deploying FLS', e.message);
}
