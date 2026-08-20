const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

async function main() {
    console.log('📝 Setting up Data Security Org Challenge...');

    const apexCode = `
Profile p = [SELECT Id FROM Profile WHERE Name='Minimum Access - Salesforce' LIMIT 1];

String uniqueSuffix = String.valueOf(System.currentTimeMillis());

User u = new User(
    Alias = 'testuser',
    Email = 'testuser' + uniqueSuffix + '@example.com',
    EmailEncodingKey = 'UTF-8',
    LastName = 'Testing',
    LanguageLocaleKey = 'en_US',
    LocaleSidKey = 'en_US',
    ProfileId = p.Id,
    TimeZoneSidKey = 'America/Los_Angeles',
    UserName = 'testuser' + uniqueSuffix + '@example.com',
    IsActive = false
);
insert u;
System.debug('User created successfully: ' + u.UserName);
`;

    const tempApexFile = path.join(__dirname, 'solve_data_security_org.cls');
    fs.writeFileSync(tempApexFile, apexCode);

    console.log('🚀 Executing Anonymous Apex to create the User...');
    try {
        const output = execSync(`sf apex run --file "${tempApexFile}"`, { cwd: __dirname, stdio: 'pipe' }).toString();
        console.log(output);
        console.log('✅ User created and deactivated successfully!');
    } catch (e) {
        console.error('❌ Apex Execution Failed:');
        console.error(e.stdout ? e.stdout.toString() : '');
        console.error(e.stderr ? e.stderr.toString() : '');
        throw e;
    } finally {
        if (fs.existsSync(tempApexFile)) {
            fs.unlinkSync(tempApexFile);
        }
    }
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
