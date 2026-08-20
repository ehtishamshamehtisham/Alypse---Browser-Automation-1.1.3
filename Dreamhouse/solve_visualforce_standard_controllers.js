const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const PAGES_DIR = path.join(REPO_DIR, 'force-app/main/default/pages');

if (!fs.existsSync(PAGES_DIR)) fs.mkdirSync(PAGES_DIR, { recursive: true });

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


const pagePath = path.join(PAGES_DIR, 'ContactView.page');
const pageMetaPath = path.join(PAGES_DIR, 'ContactView.page-meta.xml');

const pageContent = `<apex:page standardController="Contact">
    First Name: {!Contact.FirstName} <br/>
    Last Name: {!Contact.LastName} <br/>
    Owner Email: {!Contact.Owner.Email}
</apex:page>`;

const pageMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexPage xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <availableInTouch>false</availableInTouch>
    <confirmationTokenRequired>false</confirmationTokenRequired>
    <label>ContactView</label>
</ApexPage>`;

fs.writeFileSync(pagePath, pageContent);
fs.writeFileSync(pageMetaPath, pageMetaContent);

console.log('📝 Creating ContactView Visualforce Page...');

console.log('🚀 Deploying metadata to the org...');
try {
  execSync('sf project deploy start -d force-app/main/default/pages/ContactView.page', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed the Visualforce page!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
