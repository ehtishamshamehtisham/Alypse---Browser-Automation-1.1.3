const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const apexCode = `
List<UserRole> vpRoles = [SELECT Id FROM UserRole WHERE Name LIKE '%VP%Human Resources%' LIMIT 1];
UserRole vpRole;
if (vpRoles.isEmpty()) {
    vpRole = new UserRole(Name='VP Human Resources', DeveloperName='VP_Human_Resources');
    insert vpRole;
} else {
    vpRole = vpRoles[0];
}

List<UserRole> rmRoles = [SELECT Id, ParentRoleId FROM UserRole WHERE DeveloperName = 'Recruiting_Manager' LIMIT 1];
UserRole rmRole;
if (rmRoles.isEmpty()) {
    rmRole = new UserRole(
        Name = 'Recruiting Manager',
        DeveloperName = 'Recruiting_Manager',
        ParentRoleId = vpRole.Id
    );
    insert rmRole;
} else {
    rmRole = rmRoles[0];
    rmRole.ParentRoleId = vpRole.Id;
    update rmRole;
}

List<UserRole> rRoles = [SELECT Id, ParentRoleId FROM UserRole WHERE DeveloperName = 'Recruiter' LIMIT 1];
UserRole rRole;
if (rRoles.isEmpty()) {
    rRole = new UserRole(
        Name = 'Recruiter',
        DeveloperName = 'Recruiter',
        ParentRoleId = rmRole.Id
    );
    insert rRole;
} else {
    rRole = rRoles[0];
    rRole.ParentRoleId = rmRole.Id;
    update rRole;
}
`;

const apexFile = path.join(process.cwd(), 'solve_roles.apex');
fs.writeFileSync(apexFile, apexCode);

console.log('🚀 Executing Apex to create Role Hierarchy...');
try {
    execSync(`sf apex run -f "${apexFile}"`, { stdio: 'inherit' });
    console.log('✅ Successfully created Recruiting Manager and Recruiter roles!');
} catch (e) {
    console.error('⚠️ Apex execution failed:', e.message);
    process.exit(1);
}
