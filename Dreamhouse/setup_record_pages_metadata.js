const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const cwd = process.cwd(); // Run from ./Dreamhouse

const flexipagesDir = path.join(cwd, 'force-app', 'main', 'default', 'flexipages');
const layoutsDir = path.join(cwd, 'force-app', 'main', 'default', 'layouts');
const appsDir = path.join(cwd, 'force-app', 'main', 'default', 'applications');

[flexipagesDir, layoutsDir, appsDir].forEach(dir => {
    fs.mkdirSync(dir, { recursive: true });
});

console.log("Retrieving existing Layout and CustomApplication...");
try {
    execSync('sf project retrieve start -m Layout:Account-Account\\ Layout,CustomApplication:standard__Sales', { stdio: 'inherit' });
} catch (e) {
    console.error("Warning: Failed to retrieve components. The rest of the script might fail if the files don't exist.");
}

// 1. Generate Customer_Account_Page
const customerFlexiPage = `<?xml version="1.0" encoding="UTF-8"?>
<FlexiPage xmlns="http://soap.sforce.com/2006/04/metadata">
    <flexiPageRegions>
        <itemInstances>
            <fieldInstance>
                <fieldInstanceProperties>
                    <name>uiBehavior</name>
                    <value>none</value>
                </fieldInstanceProperties>
                <fieldItem>Record.Region__c</fieldItem>
                <identifier>RecordRegionField</identifier>
            </fieldInstance>
        </itemInstances>
        <name>Facet_Sales_Left</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <fieldInstance>
                <fieldInstanceProperties>
                    <name>uiBehavior</name>
                    <value>none</value>
                </fieldInstanceProperties>
                <fieldItem>Record.Zone__c</fieldItem>
                <identifier>RecordZoneField</identifier>
            </fieldInstance>
        </itemInstances>
        <name>Facet_Sales_Right</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>body</name>
                    <value>Facet_Sales_Left</value>
                </componentInstanceProperties>
                <componentName>flexipage:column</componentName>
                <identifier>flexipage_column_1</identifier>
            </componentInstance>
        </itemInstances>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>body</name>
                    <value>Facet_Sales_Right</value>
                </componentInstanceProperties>
                <componentName>flexipage:column</componentName>
                <identifier>flexipage_column_2</identifier>
            </componentInstance>
        </itemInstances>
        <name>Facet_Sales_Region</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <fieldInstance>
                <fieldInstanceProperties>
                    <name>uiBehavior</name>
                    <value>none</value>
                </fieldInstanceProperties>
                <fieldItem>Record.Has_Support_Plan__c</fieldItem>
                <identifier>RecordHasSupportPlanField</identifier>
            </fieldInstance>
        </itemInstances>
        <name>Facet_Support_Left</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <fieldInstance>
                <fieldInstanceProperties>
                    <name>uiBehavior</name>
                    <value>none</value>
                </fieldInstanceProperties>
                <fieldItem>Record.Support_Plan_Expiration_Date__c</fieldItem>
                <identifier>RecordSupportPlanExpirationDateField</identifier>
            </fieldInstance>
        </itemInstances>
        <name>Facet_Support_Right</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>body</name>
                    <value>Facet_Support_Left</value>
                </componentInstanceProperties>
                <componentName>flexipage:column</componentName>
                <identifier>flexipage_column_3</identifier>
            </componentInstance>
        </itemInstances>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>body</name>
                    <value>Facet_Support_Right</value>
                </componentInstanceProperties>
                <componentName>flexipage:column</componentName>
                <identifier>flexipage_column_4</identifier>
            </componentInstance>
        </itemInstances>
        <name>Facet_Support_Plan</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <fieldInstance>
                <fieldInstanceProperties>
                    <name>uiBehavior</name>
                    <value>required</value>
                </fieldInstanceProperties>
                <fieldItem>Record.Rating</fieldItem>
                <identifier>RecordRatingField</identifier>
            </fieldInstance>
        </itemInstances>
        <name>Facet_Info_Left</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>body</name>
                    <value>Facet_Info_Left</value>
                </componentInstanceProperties>
                <componentName>flexipage:column</componentName>
                <identifier>flexipage_column_5</identifier>
            </componentInstance>
        </itemInstances>
        <name>Facet_Info_Region</name>
        <type>Facet</type>
    </flexiPageRegions>
    
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>columns</name>
                    <value>Facet_Sales_Region</value>
                </componentInstanceProperties>
                <componentInstanceProperties>
                    <name>label</name>
                    <value>Sales Region</value>
                </componentInstanceProperties>
                <componentName>flexipage:fieldSection</componentName>
                <identifier>flexipage_fieldSection_1</identifier>
            </componentInstance>
        </itemInstances>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>columns</name>
                    <value>Facet_Support_Plan</value>
                </componentInstanceProperties>
                <componentInstanceProperties>
                    <name>label</name>
                    <value>Support Plan Information</value>
                </componentInstanceProperties>
                <componentName>flexipage:fieldSection</componentName>
                <identifier>flexipage_fieldSection_2</identifier>
            </componentInstance>
        </itemInstances>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>columns</name>
                    <value>Facet_Info_Region</value>
                </componentInstanceProperties>
                <componentInstanceProperties>
                    <name>label</name>
                    <value>Account Information</value>
                </componentInstanceProperties>
                <componentName>flexipage:fieldSection</componentName>
                <identifier>flexipage_fieldSection_3</identifier>
            </componentInstance>
        </itemInstances>
        <name>main</name>
        <type>Region</type>
    </flexiPageRegions>
    
    <masterLabel>Customer Account Page</masterLabel>
    <sobjectType>Account</sobjectType>
    <template>
        <name>flexipage:recordHomeSimpleViewTemplate</name>
    </template>
    <type>RecordPage</type>
</FlexiPage>`;
fs.writeFileSync(path.join(flexipagesDir, 'Customer_Account_Page.flexipage-meta.xml'), customerFlexiPage);

// 2. Generate Partner_Account_Page
const partnerFlexiPage = `<?xml version="1.0" encoding="UTF-8"?>
<FlexiPage xmlns="http://soap.sforce.com/2006/04/metadata">
    <flexiPageRegions>
        <itemInstances>
            <fieldInstance>
                <fieldInstanceProperties>
                    <name>uiBehavior</name>
                    <value>none</value>
                </fieldInstanceProperties>
                <fieldItem>Record.Name</fieldItem>
                <identifier>RecordNameField</identifier>
            </fieldInstance>
        </itemInstances>
        <name>Facet_Info_Left</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>body</name>
                    <value>Facet_Info_Left</value>
                </componentInstanceProperties>
                <componentName>flexipage:column</componentName>
                <identifier>flexipage_column_1</identifier>
            </componentInstance>
        </itemInstances>
        <name>Facet_Info_Region</name>
        <type>Facet</type>
    </flexiPageRegions>
    <flexiPageRegions>
        <itemInstances>
            <componentInstance>
                <componentInstanceProperties>
                    <name>columns</name>
                    <value>Facet_Info_Region</value>
                </componentInstanceProperties>
                <componentInstanceProperties>
                    <name>label</name>
                    <value>Account Information</value>
                </componentInstanceProperties>
                <componentName>flexipage:fieldSection</componentName>
                <identifier>flexipage_fieldSection_1</identifier>
            </componentInstance>
        </itemInstances>
        <name>main</name>
        <type>Region</type>
    </flexiPageRegions>
    <masterLabel>Partner Account Page</masterLabel>
    <sobjectType>Account</sobjectType>
    <template>
        <name>flexipage:recordHomeSimpleViewTemplate</name>
    </template>
    <type>RecordPage</type>
</FlexiPage>`;
fs.writeFileSync(path.join(flexipagesDir, 'Partner_Account_Page.flexipage-meta.xml'), partnerFlexiPage);


console.log("Metadata generation complete for Record Pages.");
