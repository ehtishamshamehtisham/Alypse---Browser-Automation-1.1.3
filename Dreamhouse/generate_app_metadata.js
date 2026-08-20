const fs = require('fs');
const path = require('path');

// Target directory for apps
const appsDir = path.join(process.cwd(), 'Dreamhouse', 'force-app', 'main', 'default', 'applications');
if (!fs.existsSync(appsDir)) {
    fs.mkdirSync(appsDir, { recursive: true });
}

// 1. Create Dreamhouse Application XML
const appXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomApplication xmlns="http://soap.sforce.com/2006/04/metadata">
    <brand>
        <headerColor>#0070D2</headerColor>
        <shouldOverrideLogo>false</shouldOverrideLogo>
    </brand>
    <description>Dreamhouse application.</description>
    <formFactors>Large</formFactors>
    <isNavAutoTempTabsDisabled>false</isNavAutoTempTabsDisabled>
    <isNavPersonalizationDisabled>false</isNavPersonalizationDisabled>
    <isNavTabPersistenceDisabled>false</isNavTabPersistenceDisabled>
    <label>Dreamhouse</label>
    <navType>Standard</navType>
    <tabs>standard-Home</tabs>
    <tabs>House__c</tabs>
    <uiType>Lightning</uiType>
</CustomApplication>`;

const appPath = path.join(appsDir, 'Dreamhouse.app-meta.xml');
fs.writeFileSync(appPath, appXml, 'utf8');
console.log(`✅ Generated Dreamhouse App Metadata at: ${appPath}`);

// Target directory for profiles
const profilesDir = path.join(process.cwd(), 'Dreamhouse', 'force-app', 'main', 'default', 'profiles');
if (!fs.existsSync(profilesDir)) {
    fs.mkdirSync(profilesDir, { recursive: true });
}

// 2. Create Admin Profile XML to give access to Dreamhouse App
const profileXml = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <applicationVisibilities>
        <application>Dreamhouse</application>
        <default>true</default>
        <visible>true</visible>
    </applicationVisibilities>
</Profile>`;

const profilePath = path.join(profilesDir, 'Admin.profile-meta.xml');
fs.writeFileSync(profilePath, profileXml, 'utf8');
console.log(`✅ Generated Admin Profile Metadata at: ${profilePath}`);

console.log('✅ App metadata generation complete.');
