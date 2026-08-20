const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

const flowDir = path.join(process.cwd(), 'force-app', 'main', 'default', 'flows');
if (!fs.existsSync(flowDir)) {
    fs.mkdirSync(flowDir, { recursive: true });
}

const flowXml = `<?xml version="1.0" encoding="UTF-8"?>
<Flow xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <environments>Default</environments>
    <formulas>
        <name>numberFormula</name>
        <dataType>Number</dataType>
        <expression>{!number} - 100</expression>
        <scale>0</scale>
    </formulas>
    <interviewLabel>Variables {!$Flow.CurrentDateTime}</interviewLabel>
    <label>Variables</label>
    <processMetadataValues>
        <name>BuilderType</name>
        <value>
            <stringValue>LightningFlowBuilder</stringValue>
        </value>
    </processMetadataValues>
    <processMetadataValues>
        <name>CanvasMode</name>
        <value>
            <stringValue>AUTO_LAYOUT_CANVAS</stringValue>
        </value>
    </processMetadataValues>
    <processMetadataValues>
        <name>OriginBuilderType</name>
        <value>
            <stringValue>LightningFlowBuilder</stringValue>
        </value>
    </processMetadataValues>
    <processType>Flow</processType>
    <start>
        <locationX>50</locationX>
        <locationY>0</locationY>
    </start>
    <status>Draft</status>
    <variables>
        <name>boolean</name>
        <dataType>Boolean</dataType>
        <isCollection>false</isCollection>
        <isInput>false</isInput>
        <isOutput>false</isOutput>
        <value>
            <booleanValue>false</booleanValue>
        </value>
    </variables>
    <variables>
        <name>number</name>
        <dataType>Number</dataType>
        <isCollection>false</isCollection>
        <isInput>false</isInput>
        <isOutput>false</isOutput>
        <scale>0</scale>
    </variables>
</Flow>`;

fs.writeFileSync(path.join(flowDir, 'Variables.flow-meta.xml'), flowXml);

console.log('Deploying Flow Variables...');
try {
    const result = execSync('sf project deploy start -m Flow:Variables --json', { encoding: 'utf-8', cwd: process.cwd() });
    const deployResult = JSON.parse(result);
    if (deployResult.status === 0) {
        console.log('Flow deployed successfully!');
    } else {
        console.error('Deployment failed:', JSON.stringify(deployResult, null, 2));
    }
} catch (error) {
    console.error('Error deploying Flow:', error.stdout || error.message);
}
