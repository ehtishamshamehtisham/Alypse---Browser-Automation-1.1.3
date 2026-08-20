const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const cwd = process.cwd(); // Run from ./Dreamhouse

const recordTypesDir = path.join(cwd, 'force-app', 'main', 'default', 'objects', 'Account', 'recordTypes');
const profilesDir = path.join(cwd, 'force-app', 'main', 'default', 'profiles');

[recordTypesDir, profilesDir].forEach(dir => {
    fs.mkdirSync(dir, { recursive: true });
});

console.log("Retrieving Standard Value Sets for Industry and Type...");
try {
    execSync('sf project retrieve start -m StandardValueSet:AccountIndustry,StandardValueSet:AccountType', { stdio: 'inherit' });
} catch (e) {
    console.error("Warning: Failed to retrieve StandardValueSets. Will use fallback list.");
}

// Fallback lists in case retrieval fails or XML parsing is too complex
let industries = ["Agriculture", "Apparel", "Banking", "Biotechnology", "Chemicals", "Communications", "Construction", "Consulting", "Education", "Electronics", "Energy", "Engineering", "Environmental", "Finance", "Food & Beverage", "Government", "Healthcare", "Hospitality", "Insurance", "Machinery", "Manufacturing", "Media", "Not For Profit", "Recreation", "Retail", "Shipping", "Technology", "Telecommunications", "Transportation", "Utilities", "Other"];
let types = ["Prospect", "Customer - Direct", "Customer - Channel", "Channel Partner / Reseller", "Installation Partner", "Technology Partner", "Other"];

// Try to parse the retrieved XML to get actual values
function parseStandardValueSet(fileName, fallback) {
    const filePath = path.join(cwd, 'force-app', 'main', 'default', 'standardValueSets', fileName);
    if (fs.existsSync(filePath)) {
        const xml = fs.readFileSync(filePath, 'utf8');
        const matches = xml.match(/<fullName>(.*?)<\/fullName>/g);
        if (matches && matches.length > 0) {
            return matches.map(m => m.replace('<fullName>', '').replace('</fullName>', '').replace('&amp;', '&'));
        }
    }
    return fallback;
}

industries = parseStandardValueSet('AccountIndustry.standardValueSet-meta.xml', industries);
types = parseStandardValueSet('AccountType.standardValueSet-meta.xml', types);

function escapeXml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function generatePicklistValues(picklistName, values) {
    let xml = `        <picklist>${picklistName}</picklist>\n`;
    values.forEach(v => {
        // Salesforce requires URL encoding for fullNames with spaces/special characters in recordTypes!
        // Actually, it usually just takes the raw string, but some versions encode it. Let's stick to raw escaped XML.
        xml += `        <values>\n            <fullName>${escapeXml(v)}</fullName>\n            <default>false</default>\n        </values>\n`;
    });
    return xml;
}

// 1. Customer Account Record Type
const customerIndustries = industries.filter(i => i !== 'Consulting' && i !== 'Education');
const customerAccountXml = `<?xml version="1.0" encoding="UTF-8"?>
<RecordType xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Customer_Account</fullName>
    <active>true</active>
    <description>For customers and prospects</description>
    <label>Customer Account</label>
    <picklistValues>
${generatePicklistValues('Industry', customerIndustries)}
    </picklistValues>
    <picklistValues>
${generatePicklistValues('Type', types)}
    </picklistValues>
</RecordType>`;
fs.writeFileSync(path.join(recordTypesDir, 'Customer_Account.recordType-meta.xml'), customerAccountXml);

// 2. Partner Account Record Type
const partnerIndustries = industries.filter(i => i === 'Consulting' || i === 'Education');
const partnerTypes = types.filter(t => ["Channel Partner / Reseller", "Installation Partner", "Technology Partner", "Other"].includes(t));
const partnerAccountXml = `<?xml version="1.0" encoding="UTF-8"?>
<RecordType xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Partner_Account</fullName>
    <active>true</active>
    <description>For consulting partners</description>
    <label>Partner Account</label>
    <picklistValues>
${generatePicklistValues('Industry', partnerIndustries)}
    </picklistValues>
    <picklistValues>
${generatePicklistValues('Type', partnerTypes)}
    </picklistValues>
</RecordType>`;
fs.writeFileSync(path.join(recordTypesDir, 'Partner_Account.recordType-meta.xml'), partnerAccountXml);

// 3. Profiles
const customerVisibility = `
    <recordTypeVisibilities>
        <default>true</default>
        <recordType>Account.Customer_Account</recordType>
        <visible>true</visible>
    </recordTypeVisibilities>
    <recordTypeVisibilities>
        <default>false</default>
        <recordType>Account.Partner_Account</recordType>
        <visible>false</visible>
    </recordTypeVisibilities>
`;

const partnerVisibility = `
    <recordTypeVisibilities>
        <default>false</default>
        <recordType>Account.Customer_Account</recordType>
        <visible>false</visible>
    </recordTypeVisibilities>
    <recordTypeVisibilities>
        <default>true</default>
        <recordType>Account.Partner_Account</recordType>
        <visible>true</visible>
    </recordTypeVisibilities>
`;

function createProfile(name, visibilityXml) {
    let content = '<?xml version="1.0" encoding="UTF-8"?><Profile xmlns="http://soap.sforce.com/2006/04/metadata">';
    content += visibilityXml;
    content += '</Profile>';
    fs.writeFileSync(path.join(profilesDir, name), content);
}

// Trailhead states:
// Customer_Account: Sales User, System Administrator
createProfile('Sales User.profile-meta.xml', customerVisibility);
createProfile('Admin.profile-meta.xml', customerVisibility);
createProfile('Custom%3A Sales Profile.profile-meta.xml', customerVisibility);

// Partner_Account: Partner App Subscription User, Partner Community Login User, Partner Community User
createProfile('Partner App Subscription User.profile-meta.xml', partnerVisibility);
createProfile('Partner Community Login User.profile-meta.xml', partnerVisibility);
createProfile('Partner Community User.profile-meta.xml', partnerVisibility);

console.log("Metadata generation complete for Record Types.");
