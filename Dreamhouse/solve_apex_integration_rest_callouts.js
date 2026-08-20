const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function main() {
    const dxDir = path.join(__dirname, 'temp_rest_callout');
    if (fs.existsSync(dxDir)) {
        try {
            fs.rmSync(dxDir, { recursive: true, force: true });
        } catch (e) {}
    }
    fs.mkdirSync(dxDir, { recursive: true });

    // sfdx-project.json
    fs.writeFileSync(path.join(dxDir, 'sfdx-project.json'), JSON.stringify({
        "packageDirectories": [{ "path": "force-app", "default": true }],
        "namespace": "",
        "sfdcLoginUrl": "https://login.salesforce.com",
        "sourceApiVersion": "58.0"
    }, null, 2));

    console.log('Generating Metadata for Apex Classes...');
    const forceAppDir = path.join(dxDir, 'force-app', 'main', 'default');
    const classesDir = path.join(forceAppDir, 'classes');
    fs.mkdirSync(classesDir, { recursive: true });

    // 1. AnimalLocator.cls
    fs.writeFileSync(path.join(classesDir, 'AnimalLocator.cls'), `public class AnimalLocator {
    public static String getAnimalNameById(Integer id) {
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint('https://th-apex-http-callout.herokuapp.com/animals/' + id);
        request.setMethod('GET');
        HttpResponse response = http.send(request);
        
        Map<String, Object> results = (Map<String, Object>) JSON.deserializeUntyped(response.getBody());
        Map<String, Object> animal = (Map<String, Object>) results.get('animal');
        return (String) animal.get('name');
    }
}`);
    fs.writeFileSync(path.join(classesDir, 'AnimalLocator.cls-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <status>Active</status>
</ApexClass>`);

    // 2. AnimalLocatorMock.cls
    fs.writeFileSync(path.join(classesDir, 'AnimalLocatorMock.cls'), `@isTest
global class AnimalLocatorMock implements HttpCalloutMock {
    global HTTPResponse respond(HTTPRequest request) {
        HttpResponse response = new HttpResponse();
        response.setHeader('Content-Type', 'application/json');
        response.setBody('{"animal":{"id":1,"name":"chicken","eats":"chicken food","says":"cluck cluck"}}');
        response.setStatusCode(200);
        return response;
    }
}`);
    fs.writeFileSync(path.join(classesDir, 'AnimalLocatorMock.cls-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <status>Active</status>
</ApexClass>`);

    // 3. AnimalLocatorTest.cls
    fs.writeFileSync(path.join(classesDir, 'AnimalLocatorTest.cls'), `@isTest
private class AnimalLocatorTest {
    @isTest static void testGetCallout() {
        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new AnimalLocatorMock());
        String result = AnimalLocator.getAnimalNameById(1);
        Test.stopTest();
        Assert.areEqual('chicken', result, 'The animal name should be chicken.');
    }
}`);
    fs.writeFileSync(path.join(classesDir, 'AnimalLocatorTest.cls-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <status>Active</status>
</ApexClass>`);

    console.log('Deploying Apex Classes...');
    try {
        execSync('sf project deploy start --source-dir force-app --ignore-conflicts', { cwd: dxDir, stdio: 'inherit' });
        console.log('✅ Success deploying Apex Classes.');
        
        console.log('Running Apex Test...');
        execSync('sf apex run test --test-level RunLocalTests --synchronous --code-coverage', { cwd: dxDir, stdio: 'inherit' });
        console.log('✅ Success running Apex Test.');
    } catch (err) {
        console.error('❌ Failed to deploy or test Apex Classes.');
        process.exit(1);
    } finally {
        try {
            fs.rmSync(dxDir, { recursive: true, force: true });
        } catch (e) {}
    }

    console.log('🎉 Automation script finished!');
}

main();
