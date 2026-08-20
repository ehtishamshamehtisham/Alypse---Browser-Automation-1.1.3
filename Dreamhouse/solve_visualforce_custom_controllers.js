const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const PAGES_DIR = path.join(REPO_DIR, 'force-app/main/default/pages');
const CLASSES_DIR = path.join(REPO_DIR, 'force-app/main/default/classes');

if (!fs.existsSync(PAGES_DIR)) fs.mkdirSync(PAGES_DIR, { recursive: true });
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


// Create Apex Class
const classPath = path.join(CLASSES_DIR, 'NewCaseListController.cls');
const classMetaPath = path.join(CLASSES_DIR, 'NewCaseListController.cls-meta.xml');

const classContent = `public class NewCaseListController {
    public List<Case> getNewCases() {
        return [SELECT Id, CaseNumber FROM Case WHERE Status = 'New'];
    }
}`;

const classMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <status>Active</status>
</ApexClass>`;

fs.writeFileSync(classPath, classContent);
fs.writeFileSync(classMetaPath, classMetaContent);

// Create Visualforce Page
const pagePath = path.join(PAGES_DIR, 'NewCaseList.page');
const pageMetaPath = path.join(PAGES_DIR, 'NewCaseList.page-meta.xml');

const pageContent = `<apex:page controller="NewCaseListController">
    <apex:repeat value="{!newCases}" var="case">
        <li>
            <apex:outputLink value="/{!case.Id}">
                {!case.Id}
            </apex:outputLink>
        </li>
    </apex:repeat>
</apex:page>`;

const pageMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexPage xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <availableInTouch>false</availableInTouch>
    <confirmationTokenRequired>false</confirmationTokenRequired>
    <label>NewCaseList</label>
</ApexPage>`;

fs.writeFileSync(pagePath, pageContent);
fs.writeFileSync(pageMetaPath, pageMetaContent);

console.log('📝 Creating NewCaseListController Apex Class and NewCaseList Visualforce Page...');

console.log('🚀 Deploying metadata to the org...');
try {
  execSync('sf project deploy start -d force-app/main/default/classes/NewCaseListController.cls -d force-app/main/default/pages/NewCaseList.page', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed the Apex class and Visualforce page!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
