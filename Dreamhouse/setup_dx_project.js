const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const PROJECT_DIR = path.join(process.cwd(), '..', 'my_sf_project');
const REPO_DIR = path.join(PROJECT_DIR, 'dreamhouse-lwc');
const REPO_URL = 'https://github.com/trailheadapps/dreamhouse-lwc.git';
const BRANCH_NAME = 'my_branch';

console.log('🚀 Setting up Salesforce DX Project...');

try {
  // 1. Create the base project directory if it doesn't exist
  if (!fs.existsSync(PROJECT_DIR)) {
    console.log(`📁 Creating directory: ${PROJECT_DIR}`);
    fs.mkdirSync(PROJECT_DIR);
  }

  // 2. Clean up existing repo directory if it exists to ensure a fresh clone
  if (fs.existsSync(REPO_DIR)) {
    console.log(`🧹 Cleaning up existing repo directory: ${REPO_DIR}`);
    fs.rmSync(REPO_DIR, { recursive: true, force: true });
  }

  // 3. Clone the repository
  console.log(`📥 Cloning repository into my_sf_project...`);
  execSync(`git clone ${REPO_URL}`, { cwd: PROJECT_DIR, stdio: 'inherit' });

  // 4. Checkout the branch
  console.log(`🌿 Checking out branch: ${BRANCH_NAME}`);
  execSync(`git checkout -b ${BRANCH_NAME}`, { cwd: REPO_DIR, stdio: 'inherit' });

  console.log('✅ Project setup completed successfully!');
} catch (error) {
  console.error('❌ Error setting up project:', error.message);
  process.exit(1);
}
