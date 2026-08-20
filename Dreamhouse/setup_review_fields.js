const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

async function main() {
    const objectDir = path.join(process.cwd(), 'force-app', 'main', 'default', 'objects', 'Review__c');
    const fieldsDir = path.join(objectDir, 'fields');
    if (!fs.existsSync(fieldsDir)) fs.mkdirSync(fieldsDir, { recursive: true });

    const picklistHelpText = 'For this category, rate candidate on a scale of 1 (lowest) to 5 (highest)';
    const picklistValueSet = `
        <valueSet>
            <valueSetDefinition>
                <sorted>false</sorted>
                <value>
                    <fullName>1</fullName>
                    <default>false</default>
                    <label>1</label>
                </value>
                <value>
                    <fullName>2</fullName>
                    <default>false</default>
                    <label>2</label>
                </value>
                <value>
                    <fullName>3</fullName>
                    <default>false</default>
                    <label>3</label>
                </value>
                <value>
                    <fullName>4</fullName>
                    <default>false</default>
                    <label>4</label>
                </value>
                <value>
                    <fullName>5</fullName>
                    <default>false</default>
                    <label>5</label>
                </value>
            </valueSetDefinition>
        </valueSet>`;

    const fields = [
        {
            api: 'Core_Competencies__c',
            xml: `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Core_Competencies__c</fullName>
    <inlineHelpText>${picklistHelpText}</inlineHelpText>
    <label>Core Competencies</label>
    <required>false</required>
    <trackHistory>false</trackHistory>
    <type>Picklist</type>${picklistValueSet}
</CustomField>`
        },
        {
            api: 'Leadership_Skills__c',
            xml: `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Leadership_Skills__c</fullName>
    <inlineHelpText>${picklistHelpText}</inlineHelpText>
    <label>Leadership Skills</label>
    <required>false</required>
    <trackHistory>false</trackHistory>
    <type>Picklist</type>${picklistValueSet}
</CustomField>`
        },
        {
            api: 'Experience__c',
            xml: `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Experience__c</fullName>
    <inlineHelpText>${picklistHelpText}</inlineHelpText>
    <label>Experience</label>
    <required>false</required>
    <trackHistory>false</trackHistory>
    <type>Picklist</type>${picklistValueSet}
</CustomField>`
        },
        {
            api: 'Core_Competencies_Comments__c',
            xml: `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Core_Competencies_Comments__c</fullName>
    <label>Core Competencies Comments</label>
    <required>false</required>
    <trackHistory>false</trackHistory>
    <type>TextArea</type>
</CustomField>`
        },
        {
            api: 'Leadership_Skills_Comments__c',
            xml: `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Leadership_Skills_Comments__c</fullName>
    <label>Leadership Skills Comments</label>
    <required>false</required>
    <trackHistory>false</trackHistory>
    <type>TextArea</type>
</CustomField>`
        },
        {
            api: 'Experience_Comments__c',
            xml: `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Experience_Comments__c</fullName>
    <label>Experience Comments</label>
    <required>false</required>
    <trackHistory>false</trackHistory>
    <type>TextArea</type>
</CustomField>`
        },
        {
            api: 'Recommend_for_Hire__c',
            xml: `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Recommend_for_Hire__c</fullName>
    <defaultValue>false</defaultValue>
    <inlineHelpText>Do you recommend that we hire this candidate?</inlineHelpText>
    <label>Recommend for Hire</label>
    <required>false</required>
    <trackHistory>false</trackHistory>
    <type>Checkbox</type>
</CustomField>`
        },
        {
            api: 'Reason_Recommended__c',
            xml: `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Reason_Recommended__c</fullName>
    <label>Reason Recommended</label>
    <required>false</required>
    <trackHistory>false</trackHistory>
    <type>TextArea</type>
</CustomField>`
        },
        {
            api: 'Interviewer__c',
            xml: `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Interviewer__c</fullName>
    <label>Interviewer</label>
    <referenceTo>Interviewer__c</referenceTo>
    <relationshipLabel>Reviews</relationshipLabel>
    <relationshipName>Reviews</relationshipName>
    <required>false</required>
    <trackHistory>false</trackHistory>
    <type>Lookup</type>
</CustomField>`
        },
        {
            api: 'Job_Application__c',
            xml: `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Job_Application__c</fullName>
    <label>Job Application</label>
    <referenceTo>Job_Application__c</referenceTo>
    <relationshipLabel>Reviews</relationshipLabel>
    <relationshipName>Reviews</relationshipName>
    <relationshipOrder>0</relationshipOrder>
    <reparentableMasterDetail>false</reparentableMasterDetail>
    <trackHistory>false</trackHistory>
    <type>MasterDetail</type>
    <writeRequiresMasterRead>false</writeRequiresMasterRead>
</CustomField>`
        }
    ];

    for (const field of fields) {
        fs.writeFileSync(path.join(fieldsDir, field.api + '.field-meta.xml'), field.xml);
    }

    console.log('Deploying Review fields...');
    const componentList = fields.map(f => `CustomField:Review__c.${f.api}`).join(' ');
    
    try {
        execSync(`sf project deploy start -m ${componentList}`, { stdio: 'inherit', cwd: process.cwd() });
        console.log('Successfully deployed all Review custom fields!');
    } catch (e) {
        console.error('Deployment of fields failed', e.message);
        process.exit(1);
    }

    console.log('Deploying Admin profile FLS...');
    try {
        execSync('node deploy_admin_fls.js', { stdio: 'inherit', cwd: process.cwd() });
        console.log('Successfully deployed Admin profile FLS!');
    } catch (e) {
        console.error('FLS Deployment failed', e.message);
    }
}

main().catch(console.error);
