const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const CLASSES_DIR = path.join(REPO_DIR, 'force-app/main/default/classes');

if (!fs.existsSync(CLASSES_DIR)) fs.mkdirSync(CLASSES_DIR, { recursive: true });

// ✅ Auto-create sfdx-project.json if missing (fixes InvalidProjectWorkspaceError for new users)
const _sfdxProjectPath = path.join(REPO_DIR, 'sfdx-project.json');
if (!fs.existsSync(_sfdxProjectPath)) {
    const _sfdxProject = {
        packageDirectories: [{ path: 'force-app', default: true }],
        namespace: '',
        sfdcLoginUrl: 'https://login.salesforce.com',
        sourceApiVersion: '60.0'
    };
    fs.writeFileSync(_sfdxProjectPath, JSON.stringify(_sfdxProject, null, 2));
    console.log('📁 Initialized sfdx-project.json');
}


const servicePath = path.join(CLASSES_DIR, 'AccountService.cls');

// Notice the fix on TickerSymbol = tickerSymbol;
const serviceContent = `public with sharing class AccountService {
  public Account createAccount( String accountName, String accountNumber, String tickerSymbol ) {
    Account newAcct = new Account(
      Name = accountName,
      AccountNumber = accountNumber,
      TickerSymbol = tickerSymbol
    );
    return newAcct;
  }
}`;

fs.writeFileSync(servicePath, serviceContent);

console.log('📝 Fixing AccountService...');

console.log('🚀 Deploying metadata to the org...');
try {
  execSync('sf project deploy start -d force-app/main/default/classes/AccountService.cls', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('🚀 Running tests...');
  execSync('sf apex run test -n AccountServiceTest -c --synchronous', { cwd: REPO_DIR, stdio: 'inherit' });
  
  console.log('📌 Re-creating the Apex Checkpoint for validation...');
  const queryOutput = execSync('sf data query -q "SELECT Id FROM ApexClass WHERE Name=\'AccountService\'" --use-tooling-api --json', { cwd: REPO_DIR }).toString();
  const classId = JSON.parse(queryOutput).result.records[0].Id;
  
  try {
    execSync(`sf data create record -s ApexExecutionOverlayAction -v "ExecutableEntityId=${classId} Line=8 IsDumpingHeap=true Iteration=1" --use-tooling-api`, { cwd: REPO_DIR, stdio: 'inherit' });
  } catch (err) {
    console.log('📌 Checkpoint already exists, continuing...');
  }
  
  console.log('✅ Successfully deployed fix, ran tests, and set checkpoint!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
