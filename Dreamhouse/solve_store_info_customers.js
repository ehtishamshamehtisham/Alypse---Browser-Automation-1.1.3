const { execSync } = require('child_process');

try {
    console.log('📝 Creating Account: Get Cloudy...');
    // Create the Get Cloudy Account
    const accountResult = JSON.parse(execSync(
        `sf data create record -s Account -v "Name='Get Cloudy' Phone='775-555-5309' AccountNumber='117' Site='Single Location' Type='Customer - Direct' Industry='Consulting' BillingCity='Reno' BillingState='NV'" --json`, 
        { encoding: 'utf-8' }
    ));
    
    if (accountResult.status !== 0 || !accountResult.result.id) {
        throw new Error('Failed to create Account.');
    }
    const accountId = accountResult.result.id;
    console.log(`✅ Account created with ID: ${accountId}`);

    console.log('📝 Creating Contact: Alan Johnson...');
    execSync(`sf data create record -s Contact -v "AccountId='${accountId}' FirstName='Alan' LastName='Johnson' Title='Sales Manager' Phone='(720) 444-1229' Email='alan@gogetcloudy.com'" --json`, { encoding: 'utf-8' });

    console.log('📝 Creating Contact: Leung Chan...');
    execSync(`sf data create record -s Contact -v "AccountId='${accountId}' FirstName='Leung' LastName='Chan' Title='Marketing Manager' Email='leung@gogetcloudy.com'" --json`, { encoding: 'utf-8' });

    console.log('📝 Creating Contact: Maria Clifton (Challenge Requirement)...');
    execSync(`sf data create record -s Contact -v "AccountId='${accountId}' FirstName='Maria' LastName='Clifton' Title='Regional Sales Manager'" --json`, { encoding: 'utf-8' });

    console.log('🎉 Store Information About Your Customers setup is completely finished!');
} catch (error) {
    console.error('❌ Error during setup:', error.message);
    if (error.stdout) console.error('Output:', error.stdout.toString());
    process.exit(1);
}
