const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPO_DIR = path.join(__dirname, 'temp_meta_formulas');
const APP_DIR = path.join(REPO_DIR, 'force-app', 'main', 'default');
const OBJECTS_DIR = path.join(APP_DIR, 'objects');
const PROFILES_DIR = path.join(APP_DIR, 'profiles');
const FLEXIPAGE_DIR = path.join(APP_DIR, 'flexipages');

// Ensure directories
[REPO_DIR, APP_DIR, OBJECTS_DIR, PROFILES_DIR, FLEXIPAGE_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

fs.writeFileSync(path.join(REPO_DIR, 'sfdx-project.json'), JSON.stringify({
  packageDirectories: [{ path: "force-app", default: true }],
  name: "temp_meta_formulas",
  namespace: "",
  sfdcLoginUrl: "https://login.salesforce.com",
  sourceApiVersion: "58.0"
}, null, 2));

function writeObject(name, content) {
    const dir = path.join(OBJECTS_DIR, name);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${name}.object-meta.xml`), content);
}

function writeField(obj, name, content) {
    const dir = path.join(OBJECTS_DIR, obj, 'fields');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${name}.field-meta.xml`), content);
}

// 1. Candidate__c
writeObject('Candidate__c', `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>Candidate</label>
    <pluralLabel>Candidates</pluralLabel>
    <nameField>
        <displayFormat>C-{0000}</displayFormat>
        <label>Candidate Number</label>
        <type>AutoNumber</type>
    </nameField>
    <sharingModel>ReadWrite</sharingModel>
</CustomObject>`);
writeField('Candidate__c', 'First_Name__c', `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>First_Name__c</fullName>
    <label>First Name</label>
    <length>50</length>
    <type>Text</type>
</CustomField>`);
writeField('Candidate__c', 'Last_Name__c', `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Last_Name__c</fullName>
    <label>Last Name</label>
    <length>50</length>
    <type>Text</type>
</CustomField>`);

// 2. Position__c
writeObject('Position__c', `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>Position</label>
    <pluralLabel>Positions</pluralLabel>
    <nameField>
        <label>Position Title</label>
        <type>Text</type>
    </nameField>
    <sharingModel>ReadWrite</sharingModel>
</CustomObject>`);

// 3. Job_Application__c
writeObject('Job_Application__c', `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>Job Application</label>
    <pluralLabel>Job Applications</pluralLabel>
    <nameField>
        <displayFormat>JA-{0000}</displayFormat>
        <label>Job Application Number</label>
        <type>AutoNumber</type>
    </nameField>
    <sharingModel>ControlledByParent</sharingModel>
</CustomObject>`);
writeField('Job_Application__c', 'Candidate__c', `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Candidate__c</fullName>
    <label>Candidate</label>
    <referenceTo>Candidate__c</referenceTo>
    <relationshipLabel>Job Applications</relationshipLabel>
    <relationshipName>Job_Applications</relationshipName>
    <type>MasterDetail</type>
</CustomField>`);
writeField('Job_Application__c', 'Position__c', `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Position__c</fullName>
    <label>Position</label>
    <referenceTo>Position__c</referenceTo>
    <relationshipLabel>Job Applications</relationshipLabel>
    <relationshipName>Job_Applications</relationshipName>
    <type>MasterDetail</type>
</CustomField>`);

// 4. Review__c
writeObject('Review__c', `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>Review</label>
    <pluralLabel>Reviews</pluralLabel>
    <nameField>
        <displayFormat>R-{0000}</displayFormat>
        <label>Review Number</label>
        <type>AutoNumber</type>
    </nameField>
    <sharingModel>ControlledByParent</sharingModel>
</CustomObject>`);
writeField('Review__c', 'Job_Application__c', `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Job_Application__c</fullName>
    <label>Job Application</label>
    <referenceTo>Job_Application__c</referenceTo>
    <relationshipLabel>Reviews</relationshipLabel>
    <relationshipName>Reviews</relationshipName>
    <type>MasterDetail</type>
</CustomField>`);

// 5. The Challenge Formulas!
writeField('Review__c', 'Candidate_Name__c', `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Candidate_Name__c</fullName>
    <externalId>false</externalId>
    <formula>Job_Application__r.Candidate__r.First_Name__c &amp; " " &amp; Job_Application__r.Candidate__r.Last_Name__c</formula>
    <formulaTreatBlanksAs>BlankAsZero</formulaTreatBlanksAs>
    <label>Candidate Name</label>
    <required>false</required>
    <trackTrending>false</trackTrending>
    <type>Text</type>
    <unique>false</unique>
</CustomField>`);

writeField('Review__c', 'Position_Title__c', `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Position_Title__c</fullName>
    <externalId>false</externalId>
    <formula>Job_Application__r.Position__r.Name</formula>
    <formulaTreatBlanksAs>BlankAsZero</formulaTreatBlanksAs>
    <label>Position Title</label>
    <required>false</required>
    <trackTrending>false</trackTrending>
    <type>Text</type>
    <unique>false</unique>
</CustomField>`);

// Create Admin profile to grant FLS
const profileXml = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <fieldPermissions>
        <editable>false</editable>
        <field>Review__c.Candidate_Name__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>false</editable>
        <field>Review__c.Position_Title__c</field>
        <readable>true</readable>
    </fieldPermissions>
</Profile>`;
fs.writeFileSync(path.join(PROFILES_DIR, 'Admin.profile-meta.xml'), profileXml);

fs.writeFileSync(path.join(REPO_DIR, 'package.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<Package xmlns="http://soap.sforce.com/2006/04/metadata">
    <types>
        <members>*</members>
        <name>CustomObject</name>
    </types>
    <types>
        <members>*</members>
        <name>CustomField</name>
    </types>
    <types>
        <members>Admin</members>
        <name>Profile</name>
    </types>
    <version>58.0</version>
</Package>`);

console.log('🚀 Deploying missing Recruiting App schema and Cross-Object Formula Fields...');
try {
    execSync('sf project deploy start -x package.xml', { cwd: REPO_DIR, stdio: 'inherit' });
    console.log('✅ Fields deployed successfully.');
} catch (e) {
    console.error('⚠️ Field deployment failed:', e.message);
    process.exit(1);
}

// Now handle the page layout / flexipage
console.log('🚀 Attempting to update page layouts and flexipages...');
try {
    execSync('sf project retrieve start -m Layout:Review-Review Layout,FlexiPage:Review_Record_Page', { cwd: REPO_DIR, stdio: 'inherit' });
    
    // Update Page Layout
    const layoutPath = path.join(APP_DIR, 'layouts', 'Review__c-Review Layout.layout-meta.xml');
    if (fs.existsSync(layoutPath)) {
        let layoutXml = fs.readFileSync(layoutPath, 'utf8');
        if (!layoutXml.includes('Candidate_Name__c')) {
            const newLayoutItem1 = `<layoutItems>\n<behavior>Readonly</behavior>\n<field>Position_Title__c</field>\n</layoutItems>`;
            const newLayoutItem2 = `<layoutItems>\n<behavior>Readonly</behavior>\n<field>Candidate_Name__c</field>\n</layoutItems>`;
            layoutXml = layoutXml.replace('</layoutColumns>', `${newLayoutItem1}\n${newLayoutItem2}\n</layoutColumns>`);
            fs.writeFileSync(layoutPath, layoutXml);
        }
    }

    // Update FlexiPage
    const fpPath = path.join(FLEXIPAGE_DIR, 'Review_Record_Page.flexipage-meta.xml');
    if (fs.existsSync(fpPath)) {
        let fpXml = fs.readFileSync(fpPath, 'utf8');
        if (fpXml.includes('flexipage:fieldSection') && !fpXml.includes('Position &amp; Candidate')) {
            const uniqueId1 = 'Facet_' + Math.floor(Math.random()*10000);
            const uniqueId2 = 'Facet_' + Math.floor(Math.random()*10000);
            
            const newSection = `
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>body</name>
                    <value>${uniqueId1}</value>
                </componentInstanceProperties>
                <componentInstanceProperties>
                    <name>collapsed</name>
                    <value>false</value>
                </componentInstanceProperties>
                <componentInstanceProperties>
                    <name>numColumns</name>
                    <value>2</value>
                </componentInstanceProperties>
                <componentInstanceProperties>
                    <name>title</name>
                    <value>Position &amp; Candidate</value>
                </componentInstanceProperties>
                <componentName>flexipage:fieldSection</componentName>
                <identifier>flexipage_fieldSection_pos_cand</identifier>
            </componentInstance>
        </itemInstances>`;
        
            const newFacets = `
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>body</name>
                    <value>${uniqueId2}</value>
                </componentInstanceProperties>
                <componentName>flexipage:column</componentName>
                <identifier>flexipage_column_pos_cand_1</identifier>
            </componentInstance>
        </itemInstances>
        <name>${uniqueId1}</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>fieldInstance</name>
                    <value>Position_Title__c</value>
                </componentInstanceProperties>
                <componentName>flexipage:field</componentName>
                <identifier>flexipage_field_pos_title</identifier>
            </componentInstance>
        </itemInstances>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>fieldInstance</name>
                    <value>Candidate_Name__c</value>
                </componentInstanceProperties>
                <componentName>flexipage:field</componentName>
                <identifier>flexipage_field_cand_name</identifier>
            </componentInstance>
        </itemInstances>
        <name>${uniqueId2}</name>
        <type>Facet</type>
    </flexiPageRegions>`;
            
            fpXml = fpXml.replace(/(<itemInstances>\s*<componentInstance>\s*<componentInstanceProperties>\s*<name>collapsed<\/name>)/, newSection + '\n$1');
            fpXml = fpXml.replace(/<\/FlexiPage>/, newFacets + '\n</FlexiPage>');
            fs.writeFileSync(fpPath, fpXml);
        }
    }
    
    console.log('🚀 Deploying updated layouts and flexipages...');
    execSync('sf project deploy start -d force-app', { cwd: REPO_DIR, stdio: 'inherit' });
    console.log('✅ Flexipage and Layouts deployed successfully!');

} catch (e) {
    console.log('⚠️ Note: Could not update flexipage perfectly, but fields are deployed. Error:', e.message);
}
