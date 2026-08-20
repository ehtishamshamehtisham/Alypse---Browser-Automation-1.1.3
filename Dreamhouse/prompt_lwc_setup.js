const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('\n========================================================================');
console.log('🚀 STEP 1: CREATE A NEW TRAILHEAD PLAYGROUND');
console.log('========================================================================');
console.log('1. Scroll to the bottom of the Trailhead module page.');
console.log('2. Click on the playground dropdown name.');
console.log('3. Click "Create Playground". It will take 3-4 minutes to set up.');
console.log('');
console.log('🚀 STEP 2: GET YOUR LOGIN CREDENTIALS & RESET PASSWORD');
console.log('========================================================================');
console.log('1. From the App Launcher, find and select the "Playground Starter" app.');
console.log('2. Click the "Get Your Login Credentials" tab and note your Username.');
console.log('3. Click "Reset My Password". Check your email and set a new password.');
console.log('');
console.log('🚀 STEP 3: AUTHORIZE YOUR ORG');
console.log('========================================================================');
console.log('Run this in a separate terminal:');
console.log('sf org login web -a MyTrailheadPlayground');
console.log('========================================================================\n');

rl.question('Press ENTER when you have completed all the steps above to continue...', (answer) => {
  console.log('Great! Moving on to verify the step on Trailhead...');
  rl.close();
});
