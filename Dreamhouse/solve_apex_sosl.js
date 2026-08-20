const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const CLASSES_DIR = path.join(REPO_DIR, 'force-app/main/default/classes');

if (!fs.existsSync(CLASSES_DIR)) {
  fs.mkdirSync(CLASSES_DIR, { recursive: true });
}

const clsPath = path.join(CLASSES_DIR, 'ContactAndLeadSearch.cls');
const clsMetaPath = path.join(CLASSES_DIR, 'ContactAndLeadSearch.cls-meta.xml');

const clsContent = `public class ContactAndLeadSearch {
    public static List<List<sObject>> searchContactsAndLeads(String searchString) {
        List<List<sObject>> searchList = [FIND :searchString IN ALL FIELDS RETURNING Contact(FirstName,LastName), Lead(FirstName,LastName)];
        return searchList;
    }
}`;

const clsMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <status>Active</status>
</ApexClass>`;

console.log('📝 Creating ContactAndLeadSearch.cls...');
fs.writeFileSync(clsPath, clsContent);
fs.writeFileSync(clsMetaPath, clsMetaContent);

console.log('🚀 Deploying ContactAndLeadSearch to the org...');
try {
  execSync('sf project deploy start -m ApexClass:ContactAndLeadSearch', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed ContactAndLeadSearch!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}

const apexScriptPath = path.join(REPO_DIR, 'create_smith_records.apex');
const apexScriptContent = `
List<Contact> existingContacts = [SELECT Id FROM Contact WHERE LastName = 'Smith' LIMIT 1];
if (existingContacts.isEmpty()) {
    insert new Contact(FirstName='Test', LastName='Smith');
}
List<Lead> existingLeads = [SELECT Id FROM Lead WHERE LastName = 'Smith' LIMIT 1];
if (existingLeads.isEmpty()) {
    insert new Lead(FirstName='Test', LastName='Smith', Company='Test Company');
}
`;
fs.writeFileSync(apexScriptPath, apexScriptContent);
console.log('📝 Running anonymous apex to ensure Smith records exist...');
try {
  execSync('sf apex run -f create_smith_records.apex', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Ensured Smith records exist.');
} catch (e) {
  console.error('⚠️ Anonymous apex failed (safe to ignore if records already exist):', e.message);
}
