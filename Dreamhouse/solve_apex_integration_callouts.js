const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function main() {
    const dxDir = path.join(__dirname, 'temp_rss');
    if (fs.existsSync(dxDir)) {
        try {
            fs.rmSync(dxDir, { recursive: true, force: true });
        } catch (e) {}
    }
    fs.mkdirSync(dxDir, { recursive: true });

    // sfdx-project.json
    fs.writeFileSync(path.join(dxDir, 'sfdx-project.json'), JSON.stringify({
        "packageDirectories": [{ "path": "force-app", "default": true }],
        "namespace": "",
        "sfdcLoginUrl": "https://login.salesforce.com",
        "sourceApiVersion": "58.0"
    }, null, 2));

    console.log('Generating Metadata for Remote Site Settings...');
    const forceAppDir = path.join(dxDir, 'force-app', 'main', 'default');
    const rssDir = path.join(forceAppDir, 'remoteSiteSettings');
    fs.mkdirSync(rssDir, { recursive: true });

    // 1. animals_http
    fs.writeFileSync(path.join(rssDir, 'animals_http.remoteSite-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<RemoteSiteSetting xmlns="http://soap.sforce.com/2006/04/metadata">
    <disableProtocolSecurity>false</disableProtocolSecurity>
    <isActive>true</isActive>
    <url>https://th-apex-http-callout.herokuapp.com</url>
    <description>Trailhead animal service: HTTP</description>
</RemoteSiteSetting>`);

    // 2. animals_soap
    fs.writeFileSync(path.join(rssDir, 'animals_soap.remoteSite-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<RemoteSiteSetting xmlns="http://soap.sforce.com/2006/04/metadata">
    <disableProtocolSecurity>false</disableProtocolSecurity>
    <isActive>true</isActive>
    <url>https://th-apex-soap-service.herokuapp.com</url>
    <description>Trailhead animal service: SOAP</description>
</RemoteSiteSetting>`);

    console.log('Deploying Remote Site Settings...');
    try {
        execSync('sf project deploy start --source-dir force-app --ignore-conflicts', { cwd: dxDir, stdio: 'inherit' });
        console.log('✅ Success deploying Remote Site Settings.');
    } catch (err) {
        console.error('❌ Failed to deploy Remote Site Settings.');
        process.exit(1);
    } finally {
        try {
            fs.rmSync(dxDir, { recursive: true, force: true });
        } catch (e) {}
    }

    console.log('🎉 Automation script finished!');
}

main();
