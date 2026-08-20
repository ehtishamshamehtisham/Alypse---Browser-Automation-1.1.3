const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function main() {
    const dxDir = path.join(__dirname, 'temp_live_agent');
    if (fs.existsSync(dxDir)) {
        try {
            fs.rmSync(dxDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 1000 });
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

    console.log('Retrieving Org Info...');
    let username = '';
    try {
        const orgInfo = JSON.parse(execSync('sf org display --json', { encoding: 'utf-8' }));
        username = orgInfo.result.username;
        console.log(`Current Username: ${username}`);
    } catch (err) {
        console.error('❌ Failed to retrieve org info. Are you authenticated?');
        process.exit(1);
    }

    console.log('Enabling Digital Experiences (Creating Community)...');
    try {
        execSync(`sf community create --name "Category 1 Biking" --template-name "Customer Service" --url-path-prefix "category1biking"`, { stdio: 'inherit' });
        console.log('✅ Created Category 1 Biking Community.');
    } catch (err) {
        console.warn('⚠️ Community creation returned an error or already exists.');
    }

    console.log('Generating Metadata...');
    const forceAppDir = path.join(dxDir, 'force-app', 'main', 'default');

    // 1. OmniChannelSettings
    const settingsDir = path.join(forceAppDir, 'settings');
    fs.mkdirSync(settingsDir, { recursive: true });
    fs.writeFileSync(path.join(settingsDir, 'OmniChannel.settings-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<OmniChannelSettings xmlns="http://soap.sforce.com/2006/04/metadata">
    <enableOmniChannel>true</enableOmniChannel>
    <enableOmniSkillsRouting>true</enableOmniSkillsRouting>
</OmniChannelSettings>`);

    // 2. QueueRoutingConfig
    const routingConfigDir = path.join(forceAppDir, 'queueRoutingConfigs');
    fs.mkdirSync(routingConfigDir, { recursive: true });
    fs.writeFileSync(path.join(routingConfigDir, 'Category_1_Biking.queueRoutingConfig-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<QueueRoutingConfig xmlns="http://soap.sforce.com/2006/04/metadata">
    <capacityWeight>5</capacityWeight>
    <isAttributeBased>false</isAttributeBased>
    <label>Category 1 Biking</label>
    <routingModel>MOST_AVAILABLE</routingModel>
    <routingPriority>1</routingPriority>
</QueueRoutingConfig>`);

    // 3. Queue
    const queueDir = path.join(forceAppDir, 'queues');
    fs.mkdirSync(queueDir, { recursive: true });
    fs.writeFileSync(path.join(queueDir, 'Category_1_Biking_Queue.queue-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<Queue xmlns="http://soap.sforce.com/2006/04/metadata">
    <doesSendEmailToMembers>false</doesSendEmailToMembers>
    <name>Category 1 Biking Queue</name>
    <queueMembers>
        <users>
            <user>${username}</user>
        </users>
    </queueMembers>
    <queueRoutingConfig>Category_1_Biking</queueRoutingConfig>
    <queueSobject>
        <sobjectType>MessagingSession</sobjectType>
    </queueSobject>
</Queue>`);

    // 4. PermissionSet
    const permSetDir = path.join(forceAppDir, 'permissionsets');
    fs.mkdirSync(permSetDir, { recursive: true });
    fs.writeFileSync(path.join(permSetDir, 'MIAW.permissionset-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<PermissionSet xmlns="http://soap.sforce.com/2006/04/metadata">
    <hasActivationRequired>false</hasActivationRequired>
    <label>MIAW</label>
    <userPermissions>
        <enabled>true</enabled>
        <name>CanInitiateMessagingSessions</name>
    </userPermissions>
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>true</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>true</modifyAllRecords>
        <object>MessagingSession</object>
        <viewAllRecords>true</viewAllRecords>
    </objectPermissions>
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>true</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>true</modifyAllRecords>
        <object>MessagingEndUser</object>
        <viewAllRecords>true</viewAllRecords>
    </objectPermissions>
</PermissionSet>`);

    // Initial deployment
    console.log('Deploying Initial Metadata (Omni, Queue, PermSet)...');
    try {
        execSync('sf project deploy start --wait 15 --source-dir force-app', { cwd: dxDir, stdio: 'inherit' });
        console.log('✅ Success deploying initial metadata.');
    } catch (err) {
        console.error('❌ Failed to deploy initial metadata.');
    }

    // Assign Permission Set
    console.log('Assigning Permission Set...');
    try {
        execSync(`sf org assign permset --name MIAW`, { stdio: 'inherit' });
    } catch (err) {
        console.warn('⚠️ Failed to assign permission set, perhaps it is already assigned.');
    }

    // Retrieve Domain for Messaging Channel
    console.log('Querying Domain...');
    let domainName = '';
    try {
        const domainQuery = JSON.parse(execSync(`sf data query --query "SELECT Domain FROM Domain WHERE DomainType = 'Site' LIMIT 1" --json`, { encoding: 'utf-8' }));
        if (domainQuery.result.records.length > 0) {
            domainName = domainQuery.result.records[0].Domain;
            console.log(`Found Domain: ${domainName}`);
        }
    } catch (err) {
        console.error('❌ Failed to query Domain.');
    }

    if (domainName) {
        // Deploy MessagingChannel using the domain
        const channelDir = path.join(forceAppDir, 'messagingChannels');
        fs.mkdirSync(channelDir, { recursive: true });
        fs.writeFileSync(path.join(channelDir, 'Category_1_Biking_Support_Channel.messagingChannel-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<MessagingChannel xmlns="http://soap.sforce.com/2006/04/metadata">
    <developerName>Category_1_Biking_Support_Channel</developerName>
    <masterLabel>Category 1 Biking Support Channel</masterLabel>
    <messageType>EmbeddedMessaging</messageType>
    <sessionHandlerQueue>Category_1_Biking_Queue</sessionHandlerQueue>
    <sessionHandlerType>Queue</sessionHandlerType>
    <description>Category 1 Biking Support Channel</description>
</MessagingChannel>`);

        console.log('Deploying MessagingChannel...');
        try {
            execSync('sf project deploy start --wait 15 --source-dir force-app', { cwd: dxDir, stdio: 'inherit' });
        } catch (err) {
            console.warn('⚠️ Failed to deploy MessagingChannel. This might require manual setup or a different metadata format.');
        }
    }

    console.log('Cleaning up...');
    try {
        fs.rmSync(dxDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 1000 });
    } catch (e) {}

    console.log('🎉 Automation script finished!');
}

main();
