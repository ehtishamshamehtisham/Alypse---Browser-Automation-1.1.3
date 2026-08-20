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


const processorPath = path.join(CLASSES_DIR, 'LeadProcessor.cls');
const processorMetaPath = path.join(CLASSES_DIR, 'LeadProcessor.cls-meta.xml');
const testPath = path.join(CLASSES_DIR, 'LeadProcessorTest.cls');
const testMetaPath = path.join(CLASSES_DIR, 'LeadProcessorTest.cls-meta.xml');

const processorContent = `public class LeadProcessor implements Database.Batchable<sObject> {
    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator('SELECT Id, LeadSource FROM Lead');
    }
    public void execute(Database.BatchableContext bc, List<Lead> scope) {
        for (Lead l : scope) {
            l.LeadSource = 'Dreamforce';
        }
        update scope;
    }
    public void finish(Database.BatchableContext bc) {
    }
}`;

const testContent = `@isTest
private class LeadProcessorTest {
    @testSetup
    static void setup() {
        List<Lead> leads = new List<Lead>();
        for (Integer i = 0; i < 200; i++) {
            leads.add(new Lead(LastName = 'Test Lead ' + i, Company = 'Test Company ' + i));
        }
        insert leads;
    }

    @isTest
    static void testBatch() {
        Test.startTest();
        LeadProcessor lp = new LeadProcessor();
        Database.executeBatch(lp);
        Test.stopTest();
        
        List<Lead> updatedLeads = [SELECT Id FROM Lead WHERE LeadSource = 'Dreamforce'];
        System.assertEquals(200, updatedLeads.size(), 'All 200 leads should have LeadSource updated to Dreamforce');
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

console.log('📝 Creating LeadProcessor and LeadProcessorTest...');

console.log('🚀 Deploying metadata to the org...');
try {
  execSync('sf project deploy start -d force-app/main/default/classes/LeadProcessor.cls -d force-app/main/default/classes/LeadProcessorTest.cls', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('🚀 Running tests (to log code coverage in org)...');
  execSync('sf apex run test -n LeadProcessorTest -c --synchronous', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed and ran tests!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
