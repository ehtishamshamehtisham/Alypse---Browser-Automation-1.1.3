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


const processorPath = path.join(CLASSES_DIR, 'DailyLeadProcessor.cls');
const processorMetaPath = path.join(CLASSES_DIR, 'DailyLeadProcessor.cls-meta.xml');
const testPath = path.join(CLASSES_DIR, 'DailyLeadProcessorTest.cls');
const testMetaPath = path.join(CLASSES_DIR, 'DailyLeadProcessorTest.cls-meta.xml');

const processorContent = `public class DailyLeadProcessor implements Schedulable {
    public void execute(SchedulableContext ctx) {
        List<Lead> leads = [SELECT Id, LeadSource FROM Lead WHERE LeadSource = null LIMIT 200];
        for (Lead l : leads) {
            l.LeadSource = 'Dreamforce';
        }
        if (!leads.isEmpty()) {
            update leads;
        }
    }
}`;

const testContent = `@isTest
private class DailyLeadProcessorTest {
    public static String CRON_EXP = '0 0 0 15 3 ? 2042';
    
    @isTest
    static void testScheduledJob() {
        List<Lead> leads = new List<Lead>();
        for (Integer i = 0; i < 200; i++) {
            leads.add(new Lead(LastName = 'Test Lead ' + i, Company = 'Test Company ' + i));
        }
        insert leads;
        
        Test.startTest();
        String jobId = System.schedule('ScheduledApexTest', CRON_EXP, new DailyLeadProcessor());
        Test.stopTest();
        
        List<Lead> updatedLeads = [SELECT Id, LeadSource FROM Lead WHERE LeadSource = 'Dreamforce'];
        System.assertEquals(200, updatedLeads.size(), '200 leads should have LeadSource updated to Dreamforce');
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

console.log('📝 Creating DailyLeadProcessor and DailyLeadProcessorTest...');

console.log('🚀 Deploying metadata to the org...');
try {
  execSync('sf project deploy start -d force-app/main/default/classes/DailyLeadProcessor.cls -d force-app/main/default/classes/DailyLeadProcessorTest.cls', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('🚀 Running tests (to log code coverage in org)...');
  execSync('sf apex run test -n DailyLeadProcessorTest -c --synchronous', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed and ran tests!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
