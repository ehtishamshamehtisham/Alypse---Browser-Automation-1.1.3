const { execSync } = require('child_process');

function main() {
    console.log('Creating Account record for Trailhead Challenge...');

    try {
        const createCmd = `sf data create record --sobject Account --values "Name='Blackbeards Coconut Milk Emporium' Description='The finest coconut milk in the seven seas.'"`;
        execSync(createCmd, { stdio: 'inherit' });
        console.log('✅ Success! Account created.');
    } catch (err) {
        console.error('❌ Failed to create Account.', err.message);
        process.exit(1);
    }

    console.log('🎉 Automation script finished!');
}

main();
