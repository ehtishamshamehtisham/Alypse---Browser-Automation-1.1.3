const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');

try {
  if (!fs.existsSync(REPO_DIR)) {
    console.log('🚀 Cloning Agentforce DX sample repository...');
    execSync('git clone https://github.com/forcedotcom/afdx-pro-code-testdrive', { cwd: process.cwd(), stdio: 'inherit' });
  } else {
    console.log('ℹ️ Repository already exists. Skipping clone.');
  }

  console.log('\n🔧 Setting agentforce as default org...');
  try {
      execSync('sf config set target-org agentforce', { cwd: REPO_DIR, stdio: 'inherit' });
  } catch (e) {
      console.log('Could not set target org (maybe alias does not exist yet). Proceeding anyway.');
  }

  console.log('\n🏗️ Running setup script...');
  const setupCmd = process.platform === 'win32' ? 'setup.cmd' : './setup';
  const env = Object.assign({}, process.env);
  if (process.platform === 'win32') {
    env.PATH = env.PATH.split(path.delimiter).filter(p => !p.toLowerCase().includes('wsl') && !p.toLowerCase().includes('git')).join(path.delimiter);
    env.SHELL = 'cmd.exe';
  }
  execSync(setupCmd, { cwd: REPO_DIR, stdio: 'inherit', env });
  
  console.log('\n✅ Setup completed successfully!');
} catch (error) {
  console.error('\n❌ Error during setup:', error.message);
  process.exit(1);
}
