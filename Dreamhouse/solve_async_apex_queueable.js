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


const processorPath = path.join(CLASSES_DIR, 'AddPrimaryContact.cls');
const processorMetaPath = path.join(CLASSES_DIR, 'AddPrimaryContact.cls-meta.xml');
const testPath = path.join(CLASSES_DIR, 'AddPrimaryContactTest.cls');
const testMetaPath = path.join(CLASSES_DIR, 'AddPrimaryContactTest.cls-meta.xml');

const processorContent = `public class AddPrimaryContact implements Queueable {
    private Contact contactObj;
    private String stateCode;

    public AddPrimaryContact(Contact c, String state) {
        this.contactObj = c;
        this.stateCode = state;
    }

    public void execute(QueueableContext context) {
        List<Account> accounts = [SELECT Id FROM Account WHERE BillingState = :stateCode LIMIT 200];
        List<Contact> contactsToInsert = new List<Contact>();
        
        for (Account acc : accounts) {
            Contact clonedContact = contactObj.clone(false, false, false, false);
            clonedContact.AccountId = acc.Id;
            contactsToInsert.add(clonedContact);
        }
        
        if (!contactsToInsert.isEmpty()) {
            insert contactsToInsert;
        }
    }
}`;

const testContent = `@isTest
private class AddPrimaryContactTest {
    @testSetup
    static void setup() {
        List<Account> testAccounts = new List<Account>();
        for (Integer i = 0; i < 50; i++) {
            testAccounts.add(new Account(Name = 'Test Account NY ' + i, BillingState = 'NY'));
        }
        for (Integer i = 0; i < 50; i++) {
            testAccounts.add(new Account(Name = 'Test Account CA ' + i, BillingState = 'CA'));
        }
        insert testAccounts;
    }

    @isTest
    static void testQueueable() {
        Contact testContact = new Contact(FirstName = 'John', LastName = 'Doe');
        AddPrimaryContact addContactJob = new AddPrimaryContact(testContact, 'CA');
        
        Test.startTest();
        System.enqueueJob(addContactJob);
        Test.stopTest();
        
        List<Contact> contacts = [SELECT Id FROM Contact WHERE Account.BillingState = 'CA'];
        System.assertEquals(50, contacts.size(), '50 Contacts should be inserted for CA accounts');
    }
}`;

const classMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <status>Active</status>
</ApexClass>`;

fs.writeFileSync(processorPath, processorContent);
fs.writeFileSync(processorMetaPath, classMetaContent);
fs.writeFileSync(testPath, testContent);
fs.writeFileSync(testMetaPath, classMetaContent);

console.log('📝 Creating AddPrimaryContact and AddPrimaryContactTest...');

console.log('🚀 Deploying metadata to the org...');
try {
  execSync('sf project deploy start -d force-app/main/default/classes/AddPrimaryContact.cls -d force-app/main/default/classes/AddPrimaryContactTest.cls', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('🚀 Running tests (to log code coverage in org)...');
  execSync('sf apex run test -n AddPrimaryContactTest -c --synchronous', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed and ran tests!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
