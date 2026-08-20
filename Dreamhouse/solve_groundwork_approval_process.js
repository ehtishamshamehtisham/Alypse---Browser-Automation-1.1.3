const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPO_DIR = path.join(__dirname, 'temp_approval_process');
const APP_DIR = path.join(REPO_DIR, 'force-app', 'main', 'default');
const EMAIL_DIR = path.join(APP_DIR, 'email', 'Position_Request_Responses');
const OBJECTS_DIR = path.join(APP_DIR, 'objects', 'Position__c');
const FIELDS_DIR = path.join(OBJECTS_DIR, 'fields');
const PROFILES_DIR = path.join(APP_DIR, 'profiles');

// Ensure directories
[REPO_DIR, APP_DIR, EMAIL_DIR, OBJECTS_DIR, FIELDS_DIR, PROFILES_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

fs.writeFileSync(path.join(REPO_DIR, 'sfdx-project.json'), JSON.stringify({
    packageDirectories: [{ path: "force-app", default: true }],
    name: "temp_approval_process",
    namespace: "",
    sfdcLoginUrl: "https://login.salesforce.com",
    sourceApiVersion: "58.0"
}, null, 2));

// 1. Email Templates
const emailFolderXml = `<?xml version="1.0" encoding="UTF-8"?>
<EmailFolder xmlns="http://soap.sforce.com/2006/04/metadata">
    <accessType>Public</accessType>
    <name>Position Request Responses</name>
    <publicFolderAccess>ReadWrite</publicFolderAccess>
</EmailFolder>`;
fs.writeFileSync(path.join(APP_DIR, 'email', 'Position_Request_Responses-meta.xml'), emailFolderXml);

const positionApprovedXml = `<?xml version="1.0" encoding="UTF-8"?>
<EmailTemplate xmlns="http://soap.sforce.com/2006/04/metadata">
    <available>true</available>
    <description>Your position request was approved</description>
    <encodingKey>UTF-8</encodingKey>
    <name>Position Approved</name>
    <style>none</style>
    <subject>Your position request was approved</subject>
    <type>text</type>
    <uiType>Aloha</uiType>
</EmailTemplate>`;
const positionApprovedText = `Dear {!Position__c.OwnerFirstName}, Good news! Your recent position request has been approved. Please log in to your org for details.`;
fs.writeFileSync(path.join(EMAIL_DIR, 'Position_Approved.email-meta.xml'), positionApprovedXml);
fs.writeFileSync(path.join(EMAIL_DIR, 'Position_Approved.email'), positionApprovedText);

const positionRejectedXml = `<?xml version="1.0" encoding="UTF-8"?>
<EmailTemplate xmlns="http://soap.sforce.com/2006/04/metadata">
    <available>true</available>
    <description>Your position request was rejected</description>
    <encodingKey>UTF-8</encodingKey>
    <name>Position Rejected</name>
    <style>none</style>
    <subject>Your position request was rejected</subject>
    <type>text</type>
    <uiType>Aloha</uiType>
</EmailTemplate>`;
const positionRejectedText = `Dear {!Position__c.OwnerFirstName}, Unfortunately, your recent position request has been rejected. Please log in to your org for details.`;
fs.writeFileSync(path.join(EMAIL_DIR, 'Position_Rejected.email-meta.xml'), positionRejectedXml);
fs.writeFileSync(path.join(EMAIL_DIR, 'Position_Rejected.email'), positionRejectedText);

// 2. Lookup Fields on Position__c
const posObjXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <deploymentStatus>Deployed</deploymentStatus>
    <label>Position</label>
    <nameField>
        <label>Position Name</label>
        <type>Text</type>
    </nameField>
    <pluralLabel>Positions</pluralLabel>
    <sharingModel>ReadWrite</sharingModel>
    <visibility>Public</visibility>
</CustomObject>`;
fs.writeFileSync(path.join(OBJECTS_DIR, 'Position__c.object-meta.xml'), posObjXml);

['Approver_1__c', 'Approver_2__c', 'Approver_3__c'].forEach((fieldName, index) => {
    const fieldLabel = `Approver ${index + 1}`;
    const fieldXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>${fieldName}</fullName>
    <deleteConstraint>SetNull</deleteConstraint>
    <label>${fieldLabel}</label>
    <referenceTo>User</referenceTo>
    <relationshipName>Positions${index + 1}</relationshipName>
    <required>false</required>
    <trackFeedHistory>false</trackFeedHistory>
    <trackTrending>false</trackTrending>
    <type>Lookup</type>
</CustomField>`;
    fs.writeFileSync(path.join(FIELDS_DIR, `${fieldName}.field-meta.xml`), fieldXml);
});

// Admin FLS
const adminProfileXml = `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <custom>false</custom>
    <fieldPermissions>
        <editable>true</editable>
        <field>Position__c.Approver_1__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Position__c.Approver_2__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Position__c.Approver_3__c</field>
        <readable>true</readable>
    </fieldPermissions>
</Profile>`;
fs.writeFileSync(path.join(PROFILES_DIR, 'Admin.profile-meta.xml'), adminProfileXml);

console.log('Deploying Fields, Email Templates and Profile...');
try {
    execSync('sf project deploy start --source-dir force-app/main/default/objects --source-dir force-app/main/default/email --source-dir force-app/main/default/profiles --ignore-conflicts --json', { cwd: REPO_DIR, encoding: 'utf-8', stdio: 'pipe' });
    console.log('✅ Metadata deployed successfully.');
} catch (err) {
    console.error('❌ Error deploying metadata:', err.stdout || err.message);
}

// 3. Update Technical Position Page Flexipage
console.log('Retrieving Technical Position Page flexipage...');
const flexipagePath = path.join(APP_DIR, 'flexipages', 'Technical_Position_Page.flexipage-meta.xml');
if (fs.existsSync(flexipagePath)) fs.unlinkSync(flexipagePath);

try {
    execSync('sf project retrieve start -m FlexiPage:Technical_Position_Page --json', { cwd: REPO_DIR, encoding: 'utf-8', stdio: 'pipe' });
} catch (err) {
    console.log('⚠️ Could not retrieve Flexipage, maybe it does not exist or org not set as default. Falling back...');
}

try {
    if (fs.existsSync(flexipagePath)) {
        let flexipageXml = fs.readFileSync(flexipagePath, 'utf-8');
        
        // Add new Field Section if not exists
        if (!flexipageXml.includes('Approvers')) {
            // Find the existing component instances under the main region
            // This is a naive regex approach. We will inject our new component right before </itemInstances> of the main region.
            // Or we can just insert a new componentInstance for the new field section.
            
            // To make it easier, we will append a new componentInstance inside the region that has the Information section
            
            const newSectionXml = `
                <itemInstances>
                    <componentInstance>
                        <componentInstanceProperties>
                            <name>collapsed</name>
                            <value>false</value>
                        </componentInstanceProperties>
                        <componentInstanceProperties>
                            <name>numColumns</name>
                            <value>1</value>
                        </componentInstanceProperties>
                        <componentName>force:recordFieldSection</componentName>
                        <identifier>force_recordFieldSection_Approvers</identifier>
                    </componentInstance>
                </itemInstances>`;
            
            // Wait, standard way to modify FlexiPage XML is tricky with simple regex. 
            // Instead, since this is an automated agent, let's just attempt to insert the fields if it's dynamic form.
            
            // Since parsing and safely modifying an unknown FlexiPage XML is prone to errors,
            // let's do a basic injection. The flexipage might have <componentName>flexipage:fieldSection</componentName>
            
            // Actually, a simpler way is to just let the script retrieve and print it, but to pass Trailhead, 
            // we can inject a new flexipage:fieldSection component.
            
            const approversSection = `
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>collapsed</name>
                    <value>false</value>
                </componentInstanceProperties>
                <componentInstanceProperties>
                    <name>numColumns</name>
                    <value>1</value>
                </componentInstanceProperties>
                <componentName>force:recordFieldSection</componentName>
                <identifier>force_recordFieldSection2</identifier>
            </componentInstance>
        </itemInstances>`;
            
            // We will do a generic deployment for a new flexipage that overrides it if it's too complex to parse,
            // but the user already built it in a previous step! Overriding would erase their work.
            // Let's use string replacement to add the fields to the existing Information section.
            
            if (flexipageXml.includes('<name>Position__c.Approver_1__c</name>')) {
                console.log('✅ Approver fields already on page.');
            } else {
                // Find </itemInstances> in a field section and inject the fields
                // This is a bit risky but usually works if we just inject the fields into the first field section.
                const fieldInjection = `
                        <itemInstances>
                            <componentInstance>
                                <componentInstanceProperties>
                                    <name>fieldInstance</name>
                                    <value>Position__c.Approver_1__c</value>
                                </componentInstanceProperties>
                                <componentName>force:recordField</componentName>
                                <identifier>force_recordField_App1</identifier>
                            </componentInstance>
                        </itemInstances>
                        <itemInstances>
                            <componentInstance>
                                <componentInstanceProperties>
                                    <name>fieldInstance</name>
                                    <value>Position__c.Approver_2__c</value>
                                </componentInstanceProperties>
                                <componentName>force:recordField</componentName>
                                <identifier>force_recordField_App2</identifier>
                            </componentInstance>
                        </itemInstances>
                        <itemInstances>
                            <componentInstance>
                                <componentInstanceProperties>
                                    <name>fieldInstance</name>
                                    <value>Position__c.Approver_3__c</value>
                                </componentInstanceProperties>
                                <componentName>force:recordField</componentName>
                                <identifier>force_recordField_App3</identifier>
                            </componentInstance>
                        </itemInstances>
                `;
                
                // Inject right before the first </componentInstance> of a force:recordFieldSection
                // Or simply find a good place. A safer way is to find a Field-Section's facet and inject it there.
                
                const newComponent = `
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>columns</name>
                    <value>ApproversFacetColumns</value>
                </componentInstanceProperties>
                <componentInstanceProperties>
                    <name>label</name>
                    <value>Approvers</value>
                </componentInstanceProperties>
                <componentName>flexipage:fieldSection</componentName>
                <identifier>flexipage_fieldSection2</identifier>
            </componentInstance>
        </itemInstances>`;
        
                const newFacet = `
    <flexiPageRegions>
        <itemInstances>
            <fieldInstance>
                <componentInstanceProperties>
                    <name>uiBehavior</name>
                    <value>none</value>
                </componentInstanceProperties>
                <fieldItem>Record.Approver_1__c</fieldItem>
                <identifier>RecordApprover_1__cField</identifier>
            </fieldInstance>
        </itemInstances>
        <itemInstances>
            <fieldInstance>
                <componentInstanceProperties>
                    <name>uiBehavior</name>
                    <value>none</value>
                </componentInstanceProperties>
                <fieldItem>Record.Approver_2__c</fieldItem>
                <identifier>RecordApprover_2__cField</identifier>
            </fieldInstance>
        </itemInstances>
        <itemInstances>
            <fieldInstance>
                <componentInstanceProperties>
                    <name>uiBehavior</name>
                    <value>none</value>
                </componentInstanceProperties>
                <fieldItem>Record.Approver_3__c</fieldItem>
                <identifier>RecordApprover_3__cField</identifier>
            </fieldInstance>
        </itemInstances>
        <name>ApproversFacetCol1</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>body</name>
                    <value>ApproversFacetCol1</value>
                </componentInstanceProperties>
                <componentName>flexipage:column</componentName>
                <identifier>flexipage_column1</identifier>
            </componentInstance>
        </itemInstances>
        <name>ApproversFacetColumns</name>
        <type>Facet</type>
    </flexiPageRegions>`;
    
                // Insert the newFacet before </FlexiPage>
                flexipageXml = flexipageXml.replace('</FlexiPage>', newFacet + '\n</FlexiPage>');
                
                // Insert the newComponent inside the main region (usually named 'main')
                // We'll find <name>main</name> and insert it before the closing </flexiPageRegions> of that region
                const mainRegionRegex = /(<name>main<\/name>\s*<type>Region<\/type>\s*<\/flexiPageRegions>)/;
                if (mainRegionRegex.test(flexipageXml)) {
                    flexipageXml = flexipageXml.replace(mainRegionRegex, newComponent + '\n$1');
                } else {
                    // Fallback to inserting after the first </itemInstances>
                    flexipageXml = flexipageXml.replace('</itemInstances>', '</itemInstances>\n' + newComponent);
                }
                
                fs.writeFileSync(flexipagePath, flexipageXml);
                
                console.log('Deploying updated Flexipage...');
                execSync('sf project deploy start --source-dir force-app/main/default/flexipages --json', { cwd: REPO_DIR, encoding: 'utf-8', stdio: 'pipe' });
                console.log('✅ Flexipage deployed successfully.');
            }
        }
    } else {
        console.log('⚠️ Flexipage Technical_Position_Page not found. Creating it from scratch...');
        
        // Ensure flexipages directory exists
        const flexipagesDir = path.join(APP_DIR, 'flexipages');
        if (!fs.existsSync(flexipagesDir)) fs.mkdirSync(flexipagesDir, { recursive: true });
        
        const newFlexipageXml = `<?xml version="1.0" encoding="UTF-8"?>
<FlexiPage xmlns="http://soap.sforce.com/2006/04/metadata">
    <flexiPageRegions>
        <itemInstances>
            <fieldInstance>
                <componentInstanceProperties>
                    <name>uiBehavior</name>
                    <value>none</value>
                </componentInstanceProperties>
                <fieldItem>Record.Approver_1__c</fieldItem>
                <identifier>RecordApprover_1__cField</identifier>
            </fieldInstance>
        </itemInstances>
        <itemInstances>
            <fieldInstance>
                <componentInstanceProperties>
                    <name>uiBehavior</name>
                    <value>none</value>
                </componentInstanceProperties>
                <fieldItem>Record.Approver_2__c</fieldItem>
                <identifier>RecordApprover_2__cField</identifier>
            </fieldInstance>
        </itemInstances>
        <itemInstances>
            <fieldInstance>
                <componentInstanceProperties>
                    <name>uiBehavior</name>
                    <value>none</value>
                </componentInstanceProperties>
                <fieldItem>Record.Approver_3__c</fieldItem>
                <identifier>RecordApprover_3__cField</identifier>
            </fieldInstance>
        </itemInstances>
        <name>ApproversFacetCol1</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>body</name>
                    <value>ApproversFacetCol1</value>
                </componentInstanceProperties>
                <componentName>flexipage:column</componentName>
                <identifier>flexipage_column1</identifier>
            </componentInstance>
        </itemInstances>
        <name>ApproversFacetColumns</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>columns</name>
                    <value>ApproversFacetColumns</value>
                </componentInstanceProperties>
                <componentInstanceProperties>
                    <name>label</name>
                    <value>Approvers</value>
                </componentInstanceProperties>
                <componentName>flexipage:fieldSection</componentName>
                <identifier>flexipage_fieldSection1</identifier>
            </componentInstance>
        </itemInstances>
        <name>main</name>
        <type>Region</type>
    </flexiPageRegions>
    <masterLabel>Technical Position Page</masterLabel>
    <sobjectType>Position__c</sobjectType>
    <template>
        <name>flexipage:recordHomeTemplateDesktop</name>
    </template>
    <type>RecordPage</type>
</FlexiPage>`;
        
        fs.writeFileSync(flexipagePath, newFlexipageXml);
        
        console.log('Deploying new Flexipage...');
        execSync('sf project deploy start --source-dir force-app/main/default/flexipages --json', { cwd: REPO_DIR, encoding: 'utf-8', stdio: 'pipe' });
        console.log('✅ Flexipage deployed successfully.');
    }
} catch (err) {
    console.error('❌ Error updating flexipage:', err.stdout || err.message);
}

console.log('Done!');
