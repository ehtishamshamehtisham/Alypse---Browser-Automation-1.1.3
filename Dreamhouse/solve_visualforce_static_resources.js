const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const PAGES_DIR = path.join(REPO_DIR, 'force-app/main/default/pages');
const STATIC_RESOURCES_DIR = path.join(REPO_DIR, 'force-app/main/default/staticresources');

if (!fs.existsSync(PAGES_DIR)) fs.mkdirSync(PAGES_DIR, { recursive: true });
if (!fs.existsSync(STATIC_RESOURCES_DIR)) fs.mkdirSync(STATIC_RESOURCES_DIR, { recursive: true });

const resourceDir = path.join(STATIC_RESOURCES_DIR, 'vfimagetest');
const catsDir = path.join(resourceDir, 'cats');
if (!fs.existsSync(catsDir)) fs.mkdirSync(catsDir, { recursive: true });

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


// Create dummy image file
fs.writeFileSync(path.join(catsDir, 'kitten1.jpg'), 'dummy content');

// Create static resource meta
const resourceMetaPath = path.join(STATIC_RESOURCES_DIR, 'vfimagetest.resource-meta.xml');
const resourceMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<StaticResource xmlns="http://soap.sforce.com/2006/04/metadata">
    <cacheControl>Public</cacheControl>
    <contentType>application/zip</contentType>
</StaticResource>`;
fs.writeFileSync(resourceMetaPath, resourceMetaContent);

// Create Visualforce Page
const pagePath = path.join(PAGES_DIR, 'ShowImage.page');
const pageMetaPath = path.join(PAGES_DIR, 'ShowImage.page-meta.xml');

const pageContent = `<apex:page>
    <apex:image url="{!URLFOR($Resource.vfimagetest, 'cats/kitten1.jpg')}"/>
</apex:page>`;

const pageMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexPage xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <availableInTouch>false</availableInTouch>
    <confirmationTokenRequired>false</confirmationTokenRequired>
    <label>ShowImage</label>
</ApexPage>`;

fs.writeFileSync(pagePath, pageContent);
fs.writeFileSync(pageMetaPath, pageMetaContent);

console.log('📝 Creating static resource and Visualforce page...');

console.log('🚀 Deploying metadata to the org...');
try {
  execSync('sf project deploy start -d force-app/main/default/staticresources -d force-app/main/default/pages', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed the static resource and Visualforce page!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
