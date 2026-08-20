const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const apexCode = `
// 1. Get or Create Account
Account acc;
List<Account> accs = [SELECT Id FROM Account WHERE Name = 'Get Cloudy South' LIMIT 1];
if (accs.isEmpty()) {
    acc = new Account(Name = 'Get Cloudy South');
    insert acc;
} else {
    acc = accs[0];
}

// 2. Get or Create Contact
Contact con;
List<Contact> cons = [SELECT Id FROM Contact WHERE FirstName = 'Chantal' AND LastName = 'Smith' LIMIT 1];
if (cons.isEmpty()) {
    con = new Contact(FirstName = 'Chantal', LastName = 'Smith', AccountId = acc.Id);
    insert con;
} else {
    con = cons[0];
}

// 3. Get or Create Opportunity
Opportunity opp;
List<Opportunity> opps = [SELECT Id FROM Opportunity WHERE Name = 'Get Cloudy South - 24 Holiday Sneakers' LIMIT 1];
if (opps.isEmpty()) {
    opp = new Opportunity(
        Name = 'Get Cloudy South - 24 Holiday Sneakers',
        AccountId = acc.Id,
        CloseDate = Date.today().addDays(30),
        StageName = 'Value Proposition'
    );
    insert opp;
} else {
    opp = opps[0];
    opp.StageName = 'Value Proposition';
    update opp;
}

// 4. Add Contact Role
List<OpportunityContactRole> ocr = [SELECT Id FROM OpportunityContactRole WHERE OpportunityId = :opp.Id AND ContactId = :con.Id LIMIT 1];
if (ocr.isEmpty()) {
    OpportunityContactRole newOcr = new OpportunityContactRole(
        OpportunityId = opp.Id,
        ContactId = con.Id,
        Role = 'Decision Maker',
        IsPrimary = true
    );
    insert newOcr;
} else {
    ocr[0].Role = 'Decision Maker';
    update ocr[0];
}

System.debug('Opportunity and Contact Role successfully configured!');
`;

const apexPath = path.join(__dirname, 'temp_work_opportunities.apex');
fs.writeFileSync(apexPath, apexCode);

console.log('Running Apex script to configure opportunity and contact role...');
try {
    execSync(`sf apex run --file "${apexPath}"`, { cwd: __dirname, stdio: 'inherit' });
    console.log('✅ Successfully configured opportunity!');
} catch (err) {
    console.error('❌ Error executing Apex script.');
    process.exit(1);
} finally {
    if (fs.existsSync(apexPath)) {
        fs.unlinkSync(apexPath);
    }
}
