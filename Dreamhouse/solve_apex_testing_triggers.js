const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const TRIGGERS_DIR = path.join(REPO_DIR, 'force-app/main/default/triggers');
const CLASSES_DIR = path.join(REPO_DIR, 'force-app/main/default/classes');

if (!fs.existsSync(TRIGGERS_DIR)) fs.mkdirSync(TRIGGERS_DIR, { recursive: true });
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


const triggerPath = path.join(TRIGGERS_DIR, 'RestrictContactByName.trigger');
const triggerMetaPath = path.join(TRIGGERS_DIR, 'RestrictContactByName.trigger-meta.xml');
const testClassPath = path.join(CLASSES_DIR, 'TestRestrictContactByName.cls');
const testClassMetaPath = path.join(CLASSES_DIR, 'TestRestrictContactByName.cls-meta.xml');

const triggerContent = `trigger RestrictContactByName on Contact (before insert, before update) {
  for(Contact c : Trigger.New) {
    if(c.LastName == 'INVALIDNAME') {
      c.AddError('The Last Name "'+c.LastName+'" is not allowed for DML');
    }
  }
}`;

const testClassContent = `@isTest
private class TestRestrictContactByName {
    @isTest static void testValidContact() {
        Contact c = new Contact(LastName = 'ValidName');
        insert c;
        System.assert(c.Id != null);
    }

    @isTest static void testInvalidContactInsert() {
        Contact c = new Contact(LastName = 'INVALIDNAME');
        Test.startTest();
        Database.SaveResult result = Database.insert(c, false);
        Test.stopTest();
        System.assert(!result.isSuccess());
        System.assert(result.getErrors().size() > 0);
        System.assertEquals('The Last Name "INVALIDNAME" is not allowed for DML', result.getErrors()[0].getMessage());
    }
    
    @isTest static void testInvalidContactUpdate() {
        Contact c = new Contact(LastName = 'ValidName');
        insert c;
        c.LastName = 'INVALIDNAME';
        Test.startTest();
        Database.SaveResult result = Database.update(c, false);
        Test.stopTest();
        System.assert(!result.isSuccess());
        System.assert(result.getErrors().size() > 0);
        System.assertEquals('The Last Name "INVALIDNAME" is not allowed for DML', result.getErrors()[0].getMessage());
    }
}`;

const triggerMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexTrigger xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <status>Active</status>
</ApexTrigger>`;

const classMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <status>Active</status>
</ApexClass>`;

fs.writeFileSync(triggerPath, triggerContent);
fs.writeFileSync(triggerMetaPath, triggerMetaContent);
fs.writeFileSync(testClassPath, testClassContent);
fs.writeFileSync(testClassMetaPath, classMetaContent);

console.log('📝 Creating RestrictContactByName and TestRestrictContactByName...');

console.log('🚀 Deploying metadata to the org...');
try {
  execSync('sf project deploy start -d force-app/main/default/triggers/RestrictContactByName.trigger -d force-app/main/default/classes/TestRestrictContactByName.cls', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('🚀 Running tests...');
  execSync('sf apex run test -n TestRestrictContactByName -c --synchronous', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed trigger and ran tests with coverage!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
