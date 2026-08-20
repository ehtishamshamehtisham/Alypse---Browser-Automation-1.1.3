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

// 1. Prepare Metadata for Multi-Currency, Custom Field, and StandardValueSet (DX Format)
const dxDir = path.join(__dirname, 'temp_dx_products');
if (!fs.existsSync(dxDir)) fs.mkdirSync(dxDir, { recursive: true });

fs.writeFileSync(path.join(dxDir, 'sfdx-project.json'), JSON.stringify({
    packageDirectories: [{ path: 'force-app', default: true }],
    name: 'temp-project',
    namespace: '',
    sfdcLoginUrl: 'https://login.salesforce.com',
    sourceApiVersion: '58.0'
}, null, 2));

const forceAppDir = path.join(dxDir, 'force-app', 'main', 'default');
if (!fs.existsSync(forceAppDir)) fs.mkdirSync(forceAppDir, { recursive: true });

const settingsDir = path.join(forceAppDir, 'settings');
fs.mkdirSync(settingsDir, { recursive: true });
fs.writeFileSync(path.join(settingsDir, 'Currency.settings-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<CurrencySettings xmlns="http://soap.sforce.com/2006/04/metadata">
    <enableMultiCurrency>true</enableMultiCurrency>
</CurrencySettings>`);

const fieldsDir = path.join(forceAppDir, 'objects', 'Product2', 'fields');
fs.mkdirSync(fieldsDir, { recursive: true });
fs.writeFileSync(path.join(fieldsDir, 'Ground_mount__c.field-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Ground_mount__c</fullName>
    <defaultValue>false</defaultValue>
    <description>Identifies non-roof panels</description>
    <externalId>false</externalId>
    <label>Ground-mount</label>
    <trackHistory>false</trackHistory>
    <type>Checkbox</type>
</CustomField>`);

const profilesDir = path.join(forceAppDir, 'profiles');
fs.mkdirSync(profilesDir, { recursive: true });
fs.writeFileSync(path.join(profilesDir, 'Admin.profile-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<Profile xmlns="http://soap.sforce.com/2006/04/metadata">
    <custom>false</custom>
    <fieldPermissions>
        <editable>true</editable>
        <field>Product2.Ground_mount__c</field>
        <readable>true</readable>
    </fieldPermissions>
</Profile>`);

const svsDir = path.join(forceAppDir, 'standardValueSets');
fs.mkdirSync(svsDir, { recursive: true });
fs.writeFileSync(path.join(svsDir, 'Product2Family.standardValueSet-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<StandardValueSet xmlns="http://soap.sforce.com/2006/04/metadata">
    <sorted>false</sorted>
    <standardValue>
        <fullName>Service Packages</fullName>
        <default>false</default>
        <label>Service Packages</label>
    </standardValue>
    <standardValue>
        <fullName>Panels</fullName>
        <default>false</default>
        <label>Panels</label>
    </standardValue>
</StandardValueSet>`);

console.log('Deploying Metadata (Multi-currency, Custom Field, Picklist)...');
try {
    const deployOutput = execSync(`sf project deploy start --wait 15`, { cwd: dxDir, encoding: 'utf-8', stdio: 'pipe' });
    console.log(deployOutput);
} catch (err) {
    console.error('Error deploying metadata:');
    console.error(err.stdout);
    console.error(err.stderr);
}

console.log('Waiting 15 seconds for Multi-Currency enablement to fully apply...');
execSync('node -e "setTimeout(()=>{}, 15000)"');

// 2. Update Organization
console.log('Updating Organization settings...');
try {
    const orgQuery = JSON.parse(runCmd(`sf data query -q "SELECT Id FROM Organization" --json`));
    const orgId = orgQuery.result.records[0].Id;
    runCmd(`sf data update record -s Organization -i ${orgId} -v "Name='Ursa Major Solar, Inc' DefaultTimeZoneSidKey='America/Phoenix'"`);
} catch (e) {
    console.log('Failed to update organization, might be restricted, continuing...');
}

// 3. Insert Currencies via CLI
const currencies = [
    { IsoCode: 'GBP', ConversionRate: 0.78, DecimalPlaces: 2 },
    { IsoCode: 'EUR', ConversionRate: 0.88, DecimalPlaces: 2 },
    { IsoCode: 'JPY', ConversionRate: 113, DecimalPlaces: 0 },
    { IsoCode: 'SGD', ConversionRate: 1.4, DecimalPlaces: 2 }
];
for (const c of currencies) {
    console.log(`Adding Currency ${c.IsoCode}...`);
    try {
        runCmd(`sf data create record -s CurrencyType -v "IsoCode='${c.IsoCode}' ConversionRate=${c.ConversionRate} DecimalPlaces=${c.DecimalPlaces} IsActive=true"`);
    } catch (e) {
        console.log(`Currency ${c.IsoCode} might already exist or failed. Ignoring.`);
    }
}

// 4. Run Apex for Roles and Users (Setup Objects)
const apexSetupCode = `
// ROLES
List<UserRole> vpRoles = [SELECT Id FROM UserRole WHERE Name = 'VP, International Sales' LIMIT 1];
UserRole vpRole;
if (vpRoles.isEmpty()) {
    List<UserRole> ceoRoles = [SELECT Id FROM UserRole WHERE Name = 'CEO' LIMIT 1];
    Id parentId = ceoRoles.isEmpty() ? null : ceoRoles[0].Id;
    vpRole = new UserRole(Name = 'VP, International Sales', ParentRoleId = parentId);
    insert vpRole;
} else {
    vpRole = vpRoles[0];
}

List<UserRole> intlRoles = [SELECT Id FROM UserRole WHERE Name = 'International Sales Reps' LIMIT 1];
UserRole intlRole;
if (intlRoles.isEmpty()) {
    intlRole = new UserRole(Name = 'International Sales Reps', ParentRoleId = vpRole.Id);
    insert intlRole;
} else {
    intlRole = intlRoles[0];
}

// USERS
User currentUser = [SELECT Id, Alias, CommunityNickname FROM User WHERE Id = :UserInfo.getUserId()];
currentUser.FirstName = 'Ian';
currentUser.LastName = 'Lin';
currentUser.Alias = 'ILIN';
currentUser.CommunityNickname = 'ILIN' + String.valueOf(DateTime.now().getTime()).right(4);
currentUser.Title = 'VP, International Sales';
currentUser.CompanyName = 'Ursa Major Solar, Inc';
currentUser.UserRoleId = vpRole.Id;
currentUser.TimeZoneSidKey = 'America/Phoenix';
update currentUser;

List<Profile> salesProfiles = [SELECT Id FROM Profile WHERE Name = 'Custom: Sales Profile' LIMIT 1];
Id profileId = salesProfiles.isEmpty() ? [SELECT Id FROM Profile WHERE Name = 'Standard User' LIMIT 1].Id : salesProfiles[0].Id;

List<User> existingAlek = [SELECT Id FROM User WHERE Alias = 'AWozniak' LIMIT 1];
if (existingAlek.isEmpty()) {
    User newUser = new User(
        FirstName = 'Alek',
        LastName = 'Wozniak',
        Alias = 'AWozniak',
        CommunityNickname = 'AWozniak' + String.valueOf(DateTime.now().getTime()).right(4),
        Title = 'International Sales Rep',
        CompanyName = 'Ursa Major Solar, Inc',
        UserRoleId = intlRole.Id,
        ProfileId = profileId,
        TimeZoneSidKey = 'America/Phoenix',
        LocaleSidKey = 'en_US',
        EmailEncodingKey = 'UTF-8',
        LanguageLocaleKey = 'en_US',
        Email = 'alek.wozniak@ursamajorsolar.demo',
        Username = 'alek.wozniak' + String.valueOf(DateTime.now().getTime()) + '@ursamajorsolar.demo'
    );
    insert newUser;
}
System.debug('Setup Apex execution completed successfully!');
`;

// 5. Run Apex for Products and Pricebooks (Non-Setup Objects)
const apexNonSetupCode = `
// PRODUCTS
List<Product2> existingProds = [SELECT Id, ProductCode FROM Product2 WHERE ProductCode IN ('SPC-R01', 'SPG-01', 'SPG-02')];
if (existingProds.isEmpty()) {
    Product2 p1 = new Product2(Name = 'UMS Solar Panel Cleaning Residential', ProductCode = 'SPC-R01', Family = 'Service Packages', Description = 'Residential solar panel cleaning service package', IsActive = true);
    Product2 p2 = new Product2(Name = 'SunPower Ground', ProductCode = 'SPG-01', Family = 'Panels', Description = '80-cell ground-mounted solar panel', IsActive = true, Ground_mount__c = true);
    Product2 p3 = new Product2(Name = 'GreenSun Ground', ProductCode = 'SPG-02', Family = 'Panels', Description = '60-cell ground-mounted solar panel', IsActive = true, Ground_mount__c = true);
    insert new List<Product2>{p1, p2, p3};

    Pricebook2 stdPb;
    if (Test.isRunningTest()) {
        stdPb = new Pricebook2(Id = Test.getStandardPricebookId());
    } else {
        stdPb = [SELECT Id FROM Pricebook2 WHERE IsStandard = true LIMIT 1];
    }

    List<PricebookEntry> pbes = new List<PricebookEntry>();
    
    // Helper function equivalent inline
    String[] currencies = new String[]{'USD', 'EUR', 'GBP', 'JPY', 'SGD'};
    Decimal[] p1Prices = new Decimal[]{450, 397, 355, 52744, 637};
    Decimal[] p3Prices = new Decimal[]{900, 1900, 1450, 250000, 3200}; // p3 is GreenSun
    Decimal[] p2Prices = new Decimal[]{1200, 1100, 1000, 140000, 1800}; // p2 is SunPower

    for(Integer i=0; i<5; i++) {
        pbes.add(new PricebookEntry(Pricebook2Id = stdPb.Id, Product2Id = p1.Id, CurrencyIsoCode = currencies[i], UnitPrice = p1Prices[i], IsActive = true));
        pbes.add(new PricebookEntry(Pricebook2Id = stdPb.Id, Product2Id = p3.Id, CurrencyIsoCode = currencies[i], UnitPrice = p3Prices[i], IsActive = true));
        pbes.add(new PricebookEntry(Pricebook2Id = stdPb.Id, Product2Id = p2.Id, CurrencyIsoCode = currencies[i], UnitPrice = p2Prices[i], IsActive = true));
    }
    insert pbes;
}
System.debug('Non-Setup Apex execution completed successfully!');
`;

const apexSetupPath = path.join(__dirname, 'temp_setup_products.apex');
fs.writeFileSync(apexSetupPath, apexSetupCode);

const apexNonSetupPath = path.join(__dirname, 'temp_nonsetup_products.apex');
fs.writeFileSync(apexNonSetupPath, apexNonSetupCode);

console.log('Running Apex script for records...');
try {
    console.log('Running Setup Objects (Roles, Users)...');
    runCmd(`sf apex run --file "${apexSetupPath}"`);
    console.log('Running Non-Setup Objects (Products, Pricebooks)...');
    runCmd(`sf apex run --file "${apexNonSetupPath}"`);
    console.log('✅ Successfully completed all setup steps!');
} catch (err) {
    console.error('❌ Error executing Apex script.');
} finally {
    if (fs.existsSync(apexSetupPath)) fs.unlinkSync(apexSetupPath);
    if (fs.existsSync(apexNonSetupPath)) fs.unlinkSync(apexNonSetupPath);
    if (fs.existsSync(dxDir)) fs.rmSync(dxDir, { recursive: true, force: true });
}
