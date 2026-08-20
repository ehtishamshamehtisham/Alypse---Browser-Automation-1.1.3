const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

try {
    console.log('📝 Setting up Contact Record Page...');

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

    // 1. Retrieve the existing Contact Layout
    console.log('⬇️ Retrieving Contact Layout...');
    execSync('sf project retrieve start -m "Layout:Contact-Contact Layout"', { cwd: __dirname, stdio: 'inherit' });

    const layoutPath = path.join(__dirname, 'force-app', 'main', 'default', 'layouts', 'Contact-Contact Layout.layout-meta.xml');
    let layoutXml = fs.readFileSync(layoutPath, 'utf8');

    // 2. Remove Fax, HomePhone, OtherPhone from Layout
    const fieldsToRemove = ['Fax', 'HomePhone', 'OtherPhone'];
    fieldsToRemove.forEach(field => {
        // Regex to safely remove the layout item block for the field
        const regex = new RegExp(`<layoutItems>\\s*<behavior>.*?</behavior>\\s*<field>${field}</field>\\s*</layoutItems>`, 'g');
        layoutXml = layoutXml.replace(regex, '');
    });

    // 3. Replace NotesAndAttachments with RelatedFileList in Layout
    layoutXml = layoutXml.replace(/<relatedList>RelatedNoteList<\/relatedList>/g, '<relatedList>RelatedFileList</relatedList>');
    fs.writeFileSync(layoutPath, layoutXml);

    // 4. Extract fields for Dynamic Forms
    const fieldRegex = /<field>(.*?)<\/field>/g;
    let match;
    const fields = new Set();
    while ((match = fieldRegex.exec(layoutXml)) !== null) {
        // Exclude system fields or empty ones that might break flexipage
        const fieldName = match[1];
        if (!fieldsToRemove.includes(fieldName) && !fieldName.includes('__c') && fieldName !== '') {
            fields.add(fieldName);
        }
    }

    let flexiFieldsXml = '';
    fields.forEach(field => {
        flexiFieldsXml += `
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>fieldApiName</name>
                    <value>${field}</value>
                </componentInstanceProperties>
                <componentName>flexipage:field</componentName>
            </componentInstance>
        </itemInstances>`;
    });

    // 5. Create the FlexiPage
    const flexipageDir = path.join(__dirname, 'force-app', 'main', 'default', 'flexipages');
    fs.mkdirSync(flexipageDir, { recursive: true });

    const flexipageXml = `<?xml version="1.0" encoding="UTF-8"?>
<FlexiPage xmlns="http://soap.sforce.com/2006/04/metadata">
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>actionNames</name>
                    <valueList>
                        <valueListItems><value>Edit</value></valueListItems>
                    </valueList>
                </componentInstanceProperties>
                <componentName>force:highlightsPanel</componentName>
            </componentInstance>
        </itemInstances>
        <name>header</name>
        <type>Region</type>
    </flexiPageRegions>
    <flexiPageRegions>
        ${flexiFieldsXml}
        <name>Facet-1</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>columns</name>
                    <value>2</value>
                </componentInstanceProperties>
                <componentInstanceProperties>
                    <name>label</name>
                    <value>Contact Information</value>
                </componentInstanceProperties>
                <componentName>flexipage:fieldSection</componentName>
            </componentInstance>
            <componentInstanceProperties>
                 <name>regions</name>
                 <valueList>
                     <valueListItems><value>Facet-1</value></valueListItems>
                 </valueList>
            </componentInstanceProperties>
        </itemInstances>
        <name>main</name>
        <type>Region</type>
    </flexiPageRegions>
    <masterLabel>Contact Record Page</masterLabel>
    <sobjectType>Contact</sobjectType>
    <template>
        <name>flexipage:recordHomeTemplateDesktop</name>
    </template>
    <type>RecordPage</type>
</FlexiPage>`;
    fs.writeFileSync(path.join(flexipageDir, 'Contact_Record_Page.flexipage-meta.xml'), flexipageXml);

    // 6. Create ProfileOverride to make it Org Default for Desktop and Phone
    const objectDir = path.join(__dirname, 'force-app', 'main', 'default', 'objects', 'Contact');
    fs.mkdirSync(objectDir, { recursive: true });
    const objectXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <actionOverrides>
        <actionName>View</actionName>
        <comment>Action override created by Lightning App Builder during activation.</comment>
        <content>Contact_Record_Page</content>
        <formFactor>Large</formFactor>
        <skipRecordTypeSelect>false</skipRecordTypeSelect>
        <type>Flexipage</type>
    </actionOverrides>
    <actionOverrides>
        <actionName>View</actionName>
        <comment>Action override created by Lightning App Builder during activation.</comment>
        <content>Contact_Record_Page</content>
        <formFactor>Small</formFactor>
        <skipRecordTypeSelect>false</skipRecordTypeSelect>
        <type>Flexipage</type>
    </actionOverrides>
</CustomObject>`;
    fs.writeFileSync(path.join(objectDir, 'Contact.object-meta.xml'), objectXml);

    // 7. Deploy back
    console.log('🚀 Deploying Changes...');
    execSync('sf project deploy start --source-dir "force-app/main/default/layouts/Contact-Contact Layout.layout-meta.xml" --source-dir force-app/main/default/flexipages/Contact_Record_Page.flexipage-meta.xml --source-dir force-app/main/default/objects/Contact/Contact.object-meta.xml --ignore-conflicts', { cwd: __dirname, stdio: 'inherit' });

    console.log('✅ Configuration complete!');
} catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stdout) console.error(error.stdout.toString());
    process.exit(1);
}
