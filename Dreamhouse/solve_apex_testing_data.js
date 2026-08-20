const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const CLASSES_DIR = path.join(REPO_DIR, 'force-app/main/default/classes');

if (!fs.existsSync(CLASSES_DIR)) fs.mkdirSync(CLASSES_DIR, { recursive: true });

// ✅ Auto-create sfdx-project.json if missing (fixes InvalidProjectWorkspaceError for new users)
const _sfdxProjectPath = path.join(REPO_DIR, 'sfdx-project.json');
if (!fs.existsSync(_sfdxProjectPath)) {
    const _sfdxProject = {
        packageDirectories: [{ path: 'force-app', default: true }],
        namespace: '',
        sfdcLoginUrl: 'https://login.salesforce.com',
        sourceApiVersion: '60.0'
    };
    fs.writeFileSync(_sfdxProjectPath, JSON.stringify(_sfdxProject, null, 2));
    console.log('📁 Initialized sfdx-project.json');
}


const factoryPath = path.join(CLASSES_DIR, 'RandomContactFactory.cls');
const factoryMetaPath = path.join(CLASSES_DIR, 'RandomContactFactory.cls-meta.xml');

const factoryContent = `public class RandomContactFactory {
    public static List<Contact> generateRandomContacts(Integer numContacts, String lastName) {
        List<Contact> contacts = new List<Contact>();
        for(Integer i = 0; i < numContacts; i++) {
            Contact c = new Contact(FirstName = 'Test ' + i, LastName = lastName);
            contacts.add(c);
        }
        return contacts;
    }
}`;

const factoryMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <status>Active</status>
</ApexClass>`;

fs.writeFileSync(factoryPath, factoryContent);
fs.writeFileSync(factoryMetaPath, factoryMetaContent);

console.log('📝 Creating RandomContactFactory...');

console.log('🚀 Deploying metadata to the org...');
try {
  execSync('sf project deploy start -d force-app/main/default/classes/RandomContactFactory.cls', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed RandomContactFactory!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
