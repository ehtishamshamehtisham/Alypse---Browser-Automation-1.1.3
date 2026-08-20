const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function runCmd(cmd) {
    try {
        console.log(`Running: ${cmd}`);
        return execSync(cmd, { cwd: __dirname, encoding: 'utf-8', stdio: 'pipe' });
    } catch (err) {
        console.error(`Error running command: ${cmd}`);
        console.error(err.stdout);
        console.error(err.stderr);
        throw err;
    }
}

async function main() {
    console.log('Retrieving Org Info...');
    const orgInfoJson = runCmd('sf org display --json');
    const orgInfo = JSON.parse(orgInfoJson);
    const username = orgInfo.result.username;
    console.log(`Current Username: ${username}`);

    const dxDir = path.join(__dirname, 'temp_case_management');
    if (!fs.existsSync(dxDir)) fs.mkdirSync(dxDir, { recursive: true });

    fs.writeFileSync(path.join(dxDir, 'sfdx-project.json'), JSON.stringify({
        packageDirectories: [{ path: 'force-app', default: true }],
        name: 'case-management-project',
        namespace: '',
        sfdcLoginUrl: 'https://login.salesforce.com',
        sourceApiVersion: '58.0'
    }, null, 2));

    const forceAppDir = path.join(dxDir, 'force-app', 'main', 'default');
    
    // 1. Queue
    console.log('Generating Queue Metadata...');
    const queuesDir = path.join(forceAppDir, 'queues');
    fs.mkdirSync(queuesDir, { recursive: true });
    
    const queueXml = `<?xml version="1.0" encoding="UTF-8"?>
<Queue xmlns="http://soap.sforce.com/2006/04/metadata">
    <doesSendEmailToMembers>false</doesSendEmailToMembers>
    <name>Panel2</name>
    <queueMembers>
        <users>
            <user>${username}</user>
        </users>
    </queueMembers>
    <queueSobject>
        <sobjectType>Case</sobjectType>
    </queueSobject>
</Queue>`;
    fs.writeFileSync(path.join(queuesDir, 'Panel2.queue-meta.xml'), queueXml);

    // 2. Assignment Rule
    console.log('Generating Assignment Rule Metadata...');
    const assignmentRulesDir = path.join(forceAppDir, 'assignmentRules');
    fs.mkdirSync(assignmentRulesDir, { recursive: true });
    
    const assignmentRulesXml = `<?xml version="1.0" encoding="UTF-8"?>
<AssignmentRules xmlns="http://soap.sforce.com/2006/04/metadata">
    <assignmentRule>
        <fullName>Assign Panel2</fullName>
        <active>true</active>
        <ruleEntry>
            <assignedTo>Panel2</assignedTo>
            <assignedToType>Queue</assignedToType>
            <criteriaItems>
                <field>Case.Description</field>
                <operation>contains</operation>
                <value>Panel2</value>
            </criteriaItems>
        </ruleEntry>
    </assignmentRule>
</AssignmentRules>`;
    fs.writeFileSync(path.join(assignmentRulesDir, 'Case.assignmentRules-meta.xml'), assignmentRulesXml);

    // 3. Escalation Rule
    console.log('Generating Escalation Rule Metadata...');
    const escalationRulesDir = path.join(forceAppDir, 'escalationRules');
    fs.mkdirSync(escalationRulesDir, { recursive: true });
    
    const escalationRulesXml = `<?xml version="1.0" encoding="UTF-8"?>
<EscalationRules xmlns="http://soap.sforce.com/2006/04/metadata">
    <escalationRule>
        <fullName>Panel2</fullName>
        <active>true</active>
        <ruleEntry>
            <criteriaItems>
                <field>Case.Status</field>
                <operation>notEqual</operation>
                <value>Closed</value>
            </criteriaItems>
            <escalationAction>
                <assignedTo>${username}</assignedTo>
                <assignedToType>User</assignedToType>
                <minutesToEscalation>30</minutesToEscalation>
                <notifyToTemplate>unfiled$public/SupportEscalatedCaseReassignment</notifyToTemplate>
            </escalationAction>
        </ruleEntry>
    </escalationRule>
</EscalationRules>`;
    fs.writeFileSync(path.join(escalationRulesDir, 'Case.escalationRules-meta.xml'), escalationRulesXml);

    console.log('Deploying Metadata...');
    try {
        const deployOut = execSync(`sf project deploy start --wait 15`, { cwd: dxDir, encoding: 'utf-8', stdio: 'pipe' });
        console.log(deployOut);
        console.log('✅ Successfully deployed Case Management Metadata!');
    } catch (err) {
        console.error('❌ Error deploying metadata:');
        if (err.stdout) console.error(err.stdout.toString());
        if (err.stderr) console.error(err.stderr.toString());
        process.exitCode = 1;
    } finally {
        try {
            fs.rmSync(dxDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 1000 });
        } catch (rmErr) {
            console.warn('Could not clean up temp directory:', rmErr.message);
        }
    }
}

main().catch(console.error);
