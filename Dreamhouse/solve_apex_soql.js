const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const CLASSES_DIR = path.join(REPO_DIR, 'force-app/main/default/classes');

if (!fs.existsSync(CLASSES_DIR)) {
  fs.mkdirSync(CLASSES_DIR, { recursive: true });
}

const clsPath = path.join(CLASSES_DIR, 'ContactSearch.cls');
const clsMetaPath = path.join(CLASSES_DIR, 'ContactSearch.cls-meta.xml');

const clsContent = `public class ContactSearch {
    public static List<Contact> searchForContacts(String lastName, String postalCode) {
        List<Contact> matchingContacts = [SELECT Id, Name FROM Contact WHERE LastName = :lastName AND MailingPostalCode = :postalCode];
        return matchingContacts;
    }
}`;

const clsMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <status>Active</status>
</ApexClass>`;

console.log('📝 Creating ContactSearch.cls...');
fs.writeFileSync(clsPath, clsContent);
fs.writeFileSync(clsMetaPath, clsMetaContent);

console.log('🚀 Deploying ContactSearch to the org...');
try {
  execSync('sf project deploy start -m ApexClass:ContactSearch', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed ContactSearch!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
