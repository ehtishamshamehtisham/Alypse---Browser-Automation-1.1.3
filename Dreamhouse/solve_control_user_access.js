const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPO_DIR = process.cwd();

try {
    console.log('📝 Setting up Control What Your Users Can Access...');
    
    const forceAppPath = path.join(REPO_DIR, 'force-app', 'main', 'default');
    const permSetsDir = path.join(forceAppPath, 'permissionsets');
    const permSetGroupsDir = path.join(forceAppPath, 'permissionsetgroups');
    const mutingPermSetsDir = path.join(forceAppPath, 'mutingpermissionsets');
    const objectsDir = path.join(forceAppPath, 'objects');
    
    fs.mkdirSync(permSetsDir, { recursive: true });
    fs.mkdirSync(permSetGroupsDir, { recursive: true });
    fs.mkdirSync(mutingPermSetsDir, { recursive: true });
    fs.mkdirSync(path.join(objectsDir, 'Account'), { recursive: true });
    fs.mkdirSync(path.join(objectsDir, 'Opportunity'), { recursive: true });

    // 1. Permission Set: Account Access
    const permSetXml = `<?xml version="1.0" encoding="UTF-8"?>
<PermissionSet xmlns="http://soap.sforce.com/2006/04/metadata">
    <hasActivationRequired>false</hasActivationRequired>
    <label>Account Access</label>
    <objectPermissions>
        <allowCreate>true</allowCreate>
        <allowDelete>true</allowDelete>
        <allowEdit>true</allowEdit>
        <allowRead>true</allowRead>
        <modifyAllRecords>true</modifyAllRecords>
        <object>Account</object>
        <viewAllRecords>true</viewAllRecords>
    </objectPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.AccountNumber</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.AccountSource</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.AnnualRevenue</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.BillingAddress</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.CleanStatus</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.CustomerPriority__c</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.DandbCompanyId</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Description</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.DunsNumber</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Fax</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Industry</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Jigsaw</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.NaicsCode</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.NaicsDesc</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.NumberOfEmployees</field>
        <readable>true</readable>
    </fieldPermissions>

    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Ownership</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.ParentId</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Phone</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Rating</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.ShippingAddress</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Sic</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.SicDesc</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Site</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.TickerSymbol</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Tradestyle</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Type</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.Website</field>
        <readable>true</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.YearStarted</field>
        <readable>true</readable>
    </fieldPermissions>
</PermissionSet>`;
    fs.writeFileSync(path.join(permSetsDir, 'Account_Access.permissionset-meta.xml'), permSetXml);

    // 2. Permission Set Group: Sales User
    const permSetGroupXml = `<?xml version="1.0" encoding="UTF-8"?>
<PermissionSetGroup xmlns="http://soap.sforce.com/2006/04/metadata">
    <hasActivationRequired>false</hasActivationRequired>
    <label>Sales User</label>
    <mutingPermissionSets>Sales_User_Muted</mutingPermissionSets>
    <permissionSets>Account_Access</permissionSets>
    <status>Updated</status>
</PermissionSetGroup>`;
    fs.writeFileSync(path.join(permSetGroupsDir, 'Sales_User.permissionsetgroup-meta.xml'), permSetGroupXml);

    // 3. Muting Permission Set: Sales User Muted
    const mutingPermSetXml = `<?xml version="1.0" encoding="UTF-8"?>
<MutingPermissionSet xmlns="http://soap.sforce.com/2006/04/metadata">
    <hasActivationRequired>false</hasActivationRequired>
    <label>Sales User Muted</label>
    <objectPermissions>
        <allowCreate>false</allowCreate>
        <allowDelete>true</allowDelete>
        <allowEdit>false</allowEdit>
        <allowRead>false</allowRead>
        <modifyAllRecords>true</modifyAllRecords>
        <object>Account</object>
        <viewAllRecords>true</viewAllRecords>
    </objectPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.AnnualRevenue</field>
        <readable>false</readable>
    </fieldPermissions>
    <fieldPermissions>
        <editable>true</editable>
        <field>Account.CustomerPriority__c</field>
        <readable>false</readable>
    </fieldPermissions>
</MutingPermissionSet>`;
    fs.writeFileSync(path.join(mutingPermSetsDir, 'Sales_User_Muted.mutingpermissionset-meta.xml'), mutingPermSetXml);

    // 4. OWD Settings (Standard objects)
    const accountXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <sharingModel>Read</sharingModel>
</CustomObject>`;
    fs.writeFileSync(path.join(objectsDir, 'Account', 'Account.object-meta.xml'), accountXml);

    const contractXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <sharingModel>Read</sharingModel>
</CustomObject>`;
    fs.mkdirSync(path.join(objectsDir, 'Contract'), { recursive: true });
    fs.writeFileSync(path.join(objectsDir, 'Contract', 'Contract.object-meta.xml'), contractXml);

    const oppXml = `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <sharingModel>Private</sharingModel>
</CustomObject>`;
    fs.writeFileSync(path.join(objectsDir, 'Opportunity', 'Opportunity.object-meta.xml'), oppXml);

    // Create sfdx-project.json if it doesn't exist
    if (!fs.existsSync(path.join(REPO_DIR, 'sfdx-project.json'))) {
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
        fs.writeFileSync(path.join(REPO_DIR, 'sfdx-project.json'), sfdxProjectJson);
    }

    console.log('🚀 Deploying Metadata...');
    // Deploy the metadata
    console.log(execSync('sf project deploy start --source-dir force-app --ignore-conflicts', { cwd: REPO_DIR, encoding: 'utf-8' }));

    console.log('🚀 Assigning Permission Set Group to testuser...');
    
    // sf org assign permset -n Sales_User --on-behalf-of testuser
    // But alias 'testuser' is the username alias in Salesforce, not necessarily local. 
    // We can query the username from User object where Alias = 'testuser'
    const userResult = JSON.parse(execSync('sf data query -q "SELECT Id, Username FROM User WHERE Alias = \'testuser\' LIMIT 1" --json', { cwd: REPO_DIR, encoding: 'utf-8' }));
    if (userResult.result.records.length === 0) {
        throw new Error('User testuser not found! Ensure the "Add New Users" challenge was completed.');
    }
    const username = userResult.result.records[0].Username;

    // Use sf org assign permset
    console.log(execSync(`sf org assign permset -n Sales_User --on-behalf-of "${username}"`, { cwd: REPO_DIR, encoding: 'utf-8' }));

    console.log('✅ Configuration complete!');
} catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stdout) console.error('Output:', error.stdout.toString());
    if (error.stderr) console.error('Error Output:', error.stderr.toString());
    process.exit(1);
}
