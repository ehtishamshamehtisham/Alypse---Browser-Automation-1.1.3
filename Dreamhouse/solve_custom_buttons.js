const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

try {
    console.log('📝 Setting up Contact Custom Button...');
    
    // Ensure sfdx-project.json exists
    if (!fs.existsSync(path.join(__dirname, 'sfdx-project.json'))) {
        const sfdxProjectJson = `{
          "packageDirectories": [
            {
              "path": "force-app",
              "default": true
            }
          ],
          "name": "temp-project",
          "namespace": "",
          "sfdcLoginUrl": "https://login.salesforce.com",
          "sourceApiVersion": "60.0"
        }`;
        fs.writeFileSync(path.join(__dirname, 'sfdx-project.json'), sfdxProjectJson);
    }

    // 1. Create the WebLink metadata
    const webLinksDir = path.join(__dirname, 'force-app', 'main', 'default', 'objects', 'Contact', 'webLinks');
    fs.mkdirSync(webLinksDir, { recursive: true });
    
    const webLinkXml = `<?xml version="1.0" encoding="UTF-8"?>
<WebLink xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Google_Info</fullName>
    <availability>online</availability>
    <displayType>button</displayType>
    <encodingKey>UTF-8</encodingKey>
    <hasMenubar>false</hasMenubar>
    <hasScrollbars>true</hasScrollbars>
    <hasToolbar>false</hasToolbar>
    <height>600</height>
    <isResizable>true</isResizable>
    <linkType>url</linkType>
    <masterLabel>Google Info</masterLabel>
    <openType>newWindow</openType>
    <position>none</position>
    <protected>false</protected>
    <showsLocation>false</showsLocation>
    <showsStatus>false</showsStatus>
    <url>https://www.google.com/search?q={!Contact.Name}</url>
</WebLink>`;
    fs.writeFileSync(path.join(webLinksDir, 'Google_Info.webLink-meta.xml'), webLinkXml);

    // 2. Retrieve the existing Contact Layout
    console.log('⬇️ Retrieving Contact Layout...');
    execSync('sf project retrieve start -m "Layout:Contact-Contact Layout"', { cwd: __dirname, stdio: 'inherit' });

    const layoutPath = path.join(__dirname, 'force-app', 'main', 'default', 'layouts', 'Contact-Contact Layout.layout-meta.xml');
    let layoutXml = fs.readFileSync(layoutPath, 'utf8');

    // 3. Add the custom button to the layout if not already there
    if (!layoutXml.includes('<customButtons>Google_Info</customButtons>')) {
        layoutXml = layoutXml.replace(
            /(<Layout[^>]*>)/,
            '$1\n    <customButtons>Google_Info</customButtons>'
        );
    }

    fs.writeFileSync(layoutPath, layoutXml);

    // 4. Deploy back
    console.log('🚀 Deploying Changes...');
    execSync('sf project deploy start --source-dir force-app/main/default/objects/Contact/webLinks/Google_Info.webLink-meta.xml --source-dir "force-app/main/default/layouts/Contact-Contact Layout.layout-meta.xml" --ignore-conflicts', { cwd: __dirname, stdio: 'inherit' });

    console.log('✅ Configuration complete!');
} catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stdout) console.error(error.stdout.toString());
    process.exit(1);
}
