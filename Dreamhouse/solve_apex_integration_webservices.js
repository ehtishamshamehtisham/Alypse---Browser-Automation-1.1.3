const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function execute() {
    console.log('Generating Metadata for Apex Classes...');
    const dxDir = path.join(__dirname, 'force-app', 'main', 'default');
    const classesDir = path.join(dxDir, 'classes');

    if (!fs.existsSync(classesDir)) {
        fs.mkdirSync(classesDir, { recursive: true });
    }

    // 1. AccountManager.cls
    fs.writeFileSync(path.join(classesDir, 'AccountManager.cls'), `@RestResource(urlMapping='/Accounts/*/contacts')
global with sharing class AccountManager {
    @HttpGet
    global static Account getAccount() {
        RestRequest request = RestContext.request;
        String requestUri = request.requestURI;
        String accountId = requestUri.substringBetween('Accounts/', '/contacts');
        
        Account result = [SELECT Id, Name, (SELECT Id, Name FROM Contacts)
                          FROM Account
                          WHERE Id = :accountId
                          LIMIT 1];
        return result;
    }
}`);
    fs.writeFileSync(path.join(classesDir, 'AccountManager.cls-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <status>Active</status>
</ApexClass>`);

    // 2. AccountManagerTest.cls
    fs.writeFileSync(path.join(classesDir, 'AccountManagerTest.cls'), `@IsTest
private class AccountManagerTest {
    @isTest
    static void testGetAccount() {
        Id recordId = createTestRecord();
        RestRequest request = new RestRequest();
        request.requestUri = 'https://yourInstance.salesforce.com/services/apexrest/Accounts/' + recordId + '/contacts';
        request.httpMethod = 'GET';
        RestContext.request = request;
        
        Account thisAccount = AccountManager.getAccount();
        
        Assert.isTrue(thisAccount != null);
        Assert.areEqual('Test record', thisAccount.Name);
    }
    
    static Id createTestRecord() {
        Account accTest = new Account(Name='Test record');
        insert accTest;
        Contact conTest = new Contact(FirstName='Test', LastName='Contact', AccountId=accTest.Id);
        insert conTest;
        return accTest.Id;
    }
}`);
    fs.writeFileSync(path.join(classesDir, 'AccountManagerTest.cls-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <status>Active</status>
</ApexClass>`);

    console.log('Deploying Apex Classes...');
    try {
        execSync('sf project deploy start --metadata ApexClass:AccountManager ApexClass:AccountManagerTest --ignore-conflicts', { cwd: path.join(__dirname), stdio: 'inherit' });
        console.log('✅ Success deploying Apex Classes.');
        
        console.log('Running Apex Test...');
        execSync('sf apex run test --tests AccountManagerTest --synchronous --code-coverage', { cwd: path.join(__dirname), stdio: 'inherit' });
        console.log('✅ Success running Apex Test.');
    } catch (err) {
        console.error('❌ Failed to deploy or test Apex Classes.');
        process.exit(1);
    }
}

execute();
