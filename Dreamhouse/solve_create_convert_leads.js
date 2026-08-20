const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const apexCode = `
// 1. Create a lead
Lead newLead = new Lead(
    FirstName = 'Chantal',
    LastName = 'Smith',
    Company = 'Get Cloudy South',
    Status = 'Working - Contacted'
);
insert newLead;

// 2. Add a task on Chantal Smith's record
Task newTask = new Task(
    Subject = 'Call Ms. Smith',
    ActivityDate = Date.today().addDays(7),
    WhoId = newLead.Id
);
insert newTask;

// 3. Convert the lead to an account and contact
Database.LeadConvert lc = new Database.LeadConvert();
lc.setLeadId(newLead.Id);
lc.setDoNotCreateOpportunity(true);

LeadStatus convertStatus = [SELECT Id, MasterLabel FROM LeadStatus WHERE IsConverted=true LIMIT 1];
lc.setConvertedStatus(convertStatus.MasterLabel);

Database.LeadConvertResult lcr = Database.convertLead(lc);
System.assert(lcr.isSuccess());

// Ensure the created Account name matches exactly what Trailhead wants
Account acc = [SELECT Id, Name FROM Account WHERE Id = :lcr.getAccountId()];
acc.Name = 'Get Cloudy South';
update acc;

// Ensure Contact name matches exactly
Contact con = [SELECT Id, FirstName, LastName FROM Contact WHERE Id = :lcr.getContactId()];
con.FirstName = 'Chantal';
con.LastName = 'Smith';
update con;

System.debug('Lead successfully converted!');
`;

const apexPath = path.join(__dirname, 'temp_create_convert_leads.apex');
fs.writeFileSync(apexPath, apexCode);

console.log('Running Apex script to create and convert lead...');
try {
    execSync(`sf apex run --file "${apexPath}"`, { cwd: __dirname, stdio: 'inherit' });
    console.log('✅ Successfully created and converted lead!');
} catch (err) {
    console.error('❌ Error executing Apex script.');
    process.exit(1);
} finally {
    if (fs.existsSync(apexPath)) {
        fs.unlinkSync(apexPath);
    }
}
