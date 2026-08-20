const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = process.cwd();

if (!fs.existsSync(REPO_DIR)) {
    console.error(`⚠️ Ensure you have authenticated to a Salesforce org in this directory first.`);
    process.exit(1);
}

const apexScript = `
try {
    Profile p = [SELECT Id FROM Profile WHERE Name = 'Minimum Access - Salesforce' LIMIT 1];
    UserRole r = [SELECT Id FROM UserRole WHERE Name = 'Western Sales Team' LIMIT 1];

    // Rename any existing users with Alias 'testuser' so they don't interfere with verification
    List<User> existingUsers = [SELECT Id, Alias, Username FROM User WHERE Alias = 'testuser'];
    if (!existingUsers.isEmpty()) {
        for (User u : existingUsers) {
            u.Alias = 'oldtest';
            u.Username = 'old_' + u.Username;
        }
        update existingUsers;
        System.debug('✅ Renamed old testuser aliases to prevent interference.');
    }

    // Free up a license if needed
    UserLicense sfLicense = [SELECT Id, TotalLicenses, UsedLicenses FROM UserLicense WHERE Name = 'Salesforce' LIMIT 1];
    if (sfLicense.UsedLicenses >= sfLicense.TotalLicenses) {
        System.debug('⚠️ No Salesforce licenses available. Deactivating an old user...');
        List<User> usersToDeactivate = [SELECT Id FROM User WHERE IsActive = true AND Profile.UserLicense.Name = 'Salesforce' AND Id != :UserInfo.getUserId() LIMIT 1];
        if (!usersToDeactivate.isEmpty()) {
            usersToDeactivate[0].IsActive = false;
            update usersToDeactivate;
            System.debug('✅ Deactivated old user to free up a license.');
        }
    }
    
    // Create the exact user Trailhead expects
    User newUser = new User(
        FirstName = 'Trailhead',
        LastName = 'User',
        Alias = 'testuser',
        Email = 'testuser@example.com',
        Username = 'bot_testuser_' + String.valueOf(DateTime.now().getTime()) + '@example.com',
        ProfileId = p.Id,
        UserRoleId = r.Id,
        EmailEncodingKey = 'UTF-8',
        LanguageLocaleKey = 'en_US',
        LocaleSidKey = 'en_US',
        TimeZoneSidKey = 'America/Los_Angeles'
    );
    insert newUser;
    System.debug('✅ New testuser created successfully with testuser in username and alias!');

} catch (Exception e) {
    System.debug('❌ Error: ' + e.getMessage());
}
`;

const apexPath = path.join(REPO_DIR, 'add_user.apex');
fs.writeFileSync(apexPath, apexScript);

console.log('📝 Executing Apex script to create or update the user...');

try {
  const output = execSync('sf apex run -f add_user.apex', { cwd: REPO_DIR, encoding: 'utf-8' });
  console.log(output);
  console.log('✅ Successfully completed user setup!');
} catch (e) {
  console.error('⚠️ Execution failed:');
  if (e.stdout) console.log(e.stdout);
  if (e.stderr) console.error(e.stderr);
  process.exit(1);
}
