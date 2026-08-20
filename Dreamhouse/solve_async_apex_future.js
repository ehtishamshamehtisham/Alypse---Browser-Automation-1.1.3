const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const CLASSES_DIR = path.join(REPO_DIR, 'force-app/main/default/classes');
const FIELDS_DIR = path.join(REPO_DIR, 'force-app/main/default/objects/Account/fields');
const PROFILES_DIR = path.join(REPO_DIR, 'force-app/main/default/profiles');

if (!fs.existsSync(CLASSES_DIR)) fs.mkdirSync(CLASSES_DIR, { recursive: true });
if (!fs.existsSync(FIELDS_DIR)) fs.mkdirSync(FIELDS_DIR, { recursive: true });
if (!fs.existsSync(PROFILES_DIR)) fs.mkdirSync(PROFILES_DIR, { recursive: true });

// ✅ Auto-create sfdx-project.json if missing (fixes InvalidProjectWorkspaceError)
const sfdxProjectPath = path.join(REPO_DIR, 'sfdx-project.json');
if (!fs.existsSync(sfdxProjectPath)) {
    console.log('📁 Initializing Salesforce DX project structure...');
    const sfdxProject = {
        packageDirectories: [{ path: 'force-app', default: true }],
        namespace: '',
        sfdcLoginUrl: 'https://login.salesforce.com',
        sourceApiVersion: '60.0'
    };
    fs.writeFileSync(sfdxProjectPath, JSON.stringify(sfdxProject, null, 2));
    console.log('✅ sfdx-project.json created.');
}

const processorPath = path.join(CLASSES_DIR, 'AccountProcessor.cls');
const processorMetaPath = path.join(CLASSES_DIR, 'AccountProcessor.cls-meta.xml');
const testPath = path.join(CLASSES_DIR, 'AccountProcessorTest.cls');
const testMetaPath = path.join(CLASSES_DIR, 'AccountProcessorTest.cls-meta.xml');
const fieldPath = path.join(FIELDS_DIR, 'Number_Of_Contacts__c.field-meta.xml');
const profilePath = path.join(PROFILES_DIR, 'Admin.profile-meta.xml');

const processorContent = `public class AccountProcessor {
    @future
    public static void countContacts(List<Id> accountIds) {
        List<Account> accountsToUpdate = new List<Account>();
        List<Account> accounts = [SELECT Id, (SELECT Id FROM Contacts) FROM Account WHERE Id IN :accountIds];
        for (Account acc : accounts) {
            acc.Number_Of_Contacts__c = acc.Contacts.size();
            accountsToUpdate.add(acc);
        }
        if (!accountsToUpdate.isEmpty()) {
            update accountsToUpdate;
        }
    }
}`;

const testContent = `@isTest
private class AccountProcessorTest {
    @isTest
    static void testCountContacts() {
        Account testAcc = new Account(Name = 'Test Account');
        insert testAcc;
        
        Contact testCon1 = new Contact(FirstName = 'John', LastName = 'Doe', AccountId = testAcc.Id);
        Contact testCon2 = new Contact(FirstName = 'Jane', LastName = 'Doe', AccountId = testAcc.Id);
        insert new List<Contact>{testCon1, testCon2};
        
        List<Id> accountIds = new List<Id>{testAcc.Id};
        
        Test.startTest();
        AccountProcessor.countContacts(accountIds);
        Test.stopTest();
        
        Account updatedAcc = [SELECT Id, Number_Of_Contacts__c FROM Account WHERE Id = :testAcc.Id];
        System.assertEquals(2, updatedAcc.Number_Of_Contacts__c);
    }
}`;

const classMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <status>Active</status>
</ApexClass>`;

const fieldMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Number_Of_Contacts__c</fullName>
    <externalId>false</externalId>
    <label>Number Of Contacts</label>
    <precision>18</precision>
    <required>false</required>
    <scale>0</scale>
    <trackFeedHistory>false</trackFeedHistory>
    <type>Number</type>
    <unique>false</unique>
</CustomField>`;

const profileMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <custom>false</custom>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Number_Of_Contacts__c</field>
        <readable>true</readable>
    </fieldPermissions>
</Profile>`;

fs.writeFileSync(processorPath, processorContent);
fs.writeFileSync(processorMetaPath, classMetaContent);
fs.writeFileSync(testPath, testContent);
fs.writeFileSync(testMetaPath, classMetaContent);
fs.writeFileSync(fieldPath, fieldMetaContent);
fs.writeFileSync(profilePath, profileMetaContent);

console.log('📝 Creating Custom Field, Profile, and Apex Classes...');

console.log('🚀 Deploying metadata to the org...');
try {
    execSync('sf project deploy start -d force-app/main/default/objects/Account/fields/Number_Of_Contacts__c.field-meta.xml -d force-app/main/default/profiles/Admin.profile-meta.xml -d force-app/main/default/classes/AccountProcessor.cls -d force-app/main/default/classes/AccountProcessorTest.cls', { cwd: REPO_DIR, stdio: 'inherit' });
    console.log('🚀 Running tests (to log code coverage in org)...');
    execSync('sf apex run test -n AccountProcessorTest -c --synchronous', { cwd: REPO_DIR, stdio: 'inherit' });
    console.log('✅ Successfully deployed and ran tests!');
} catch (e) {
    console.error('⚠️ Deployment failed:', e.message);
    process.exit(1);
}
