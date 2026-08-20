const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const REPO_DIR = path.join(process.cwd(), '..', 'my_sf_project', 'dreamhouse-lwc');

console.log('🚀 Creating and Testing Scratch Org...');

if (!fs.existsSync(REPO_DIR)) {
  console.error('❌ Error: The project directory does not exist! Please run the previous setup step first.');
  process.exit(1);
}

try {
  // Optional: Attempt to delete the scratch org if it already exists to free up space and maintain idempotency
  try {
    console.log('🧹 Cleaning up any existing scratch org with alias dreamhouse-org...');
    execSync('sf org delete scratch -o dreamhouse-org -p', { stdio: 'pipe' });
  } catch (e) {
    console.log('ℹ️ No existing scratch org found to delete, which is fine. Continuing...');
  }

  console.log('\n🏗️ Creating new scratch org (this may take a minute)...');
  execSync('sf org create scratch -d -f config/project-scratch-def.json -a dreamhouse-org', { cwd: REPO_DIR, stdio: 'inherit' });

  console.log('\n📤 Deploying source metadata to the scratch org...');
  execSync('sf project deploy start -o dreamhouse-org', { cwd: REPO_DIR, stdio: 'inherit' });

  console.log('\n🔐 Assigning the Dreamhouse permission set...');
  execSync('sf org assign permset -n Dreamhouse -o dreamhouse-org', { cwd: REPO_DIR, stdio: 'inherit' });

  console.log('\n📊 Importing sample data...');
  execSync('sf data import tree -p data/sample-data-plan.json -o dreamhouse-org', { cwd: REPO_DIR, stdio: 'inherit' });

  console.log('\n✅ Scratch org setup, deployment, and data import completed successfully!');
} catch (error) {
  console.error('\n❌ Error setting up scratch org:', error.message);
  process.exit(1);
}
