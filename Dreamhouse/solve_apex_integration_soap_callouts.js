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

    // 1. ParkService.cls
    fs.writeFileSync(path.join(classesDir, 'ParkService.cls'), `public class ParkService {
    public class byCountry {
        public String arg0;
        private String[] arg0_type_info = new String[]{'arg0','http://parks.services/',null,'0','1','false'};
        private String[] apex_schema_type_info = new String[]{'http://parks.services/','false','false'};
        private String[] field_order_type_info = new String[]{'arg0'};
    }
    public class byCountryResponse {
        public String[] return_x;
        private String[] return_x_type_info = new String[]{'return','http://parks.services/',null,'0','-1','false'};
        private String[] apex_schema_type_info = new String[]{'http://parks.services/','false','false'};
        private String[] field_order_type_info = new String[]{'return_x'};
    }
    public class ParksImplPort {
        public String endpoint_x = 'https://th-apex-soap-service.herokuapp.com/service/parks';
        public Map<String,String> inputHttpHeaders_x;
        public Map<String,String> outputHttpHeaders_x;
        public String clientCertName_x;
        public String clientCert_x;
        public String clientCertPasswd_x;
        public Integer timeout_x;
        private String[] ns_map_type_info = new String[]{'http://parks.services/', 'ParkService'};
        public String[] byCountry(String arg0) {
            ParkService.byCountry request_x = new ParkService.byCountry();
            request_x.arg0 = arg0;
            ParkService.byCountryResponse response_x;
            Map<String, ParkService.byCountryResponse> response_map_x = new Map<String, ParkService.byCountryResponse>();
            response_map_x.put('response_x', response_x);
            WebServiceCallout.invoke(
              this,
              request_x,
              response_map_x,
              new String[]{endpoint_x,
              '',
              'http://parks.services/',
              'byCountry',
              'http://parks.services/',
              'byCountryResponse',
              'ParkService.byCountryResponse'}
            );
            response_x = response_map_x.get('response_x');
            return response_x.return_x;
        }
    }
}`);
    fs.writeFileSync(path.join(classesDir, 'ParkService.cls-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <status>Active</status>
</ApexClass>`);

    // 2. ParkLocator.cls
    fs.writeFileSync(path.join(classesDir, 'ParkLocator.cls'), `public class ParkLocator {
    public static List<String> country(String theCountry) {
        ParkService.ParksImplPort parkService = new ParkService.ParksImplPort();
        return parkService.byCountry(theCountry);
    }
}`);
    fs.writeFileSync(path.join(classesDir, 'ParkLocator.cls-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <status>Active</status>
</ApexClass>`);

    // 3. ParkServiceMock.cls
    fs.writeFileSync(path.join(classesDir, 'ParkServiceMock.cls'), `@isTest
global class ParkServiceMock implements WebServiceMock {
    global void doInvoke(
           Object stub,
           Object request,
           Map<String, Object> response,
           String endpoint,
           String soapAction,
           String requestName,
           String responseNS,
           String responseName,
           String responseType) {
        
        ParkService.byCountryResponse response_x = new ParkService.byCountryResponse();
        response_x.return_x = new List<String>{'Park 1', 'Park 2'};
        response.put('response_x', response_x); 
   }
}`);
    fs.writeFileSync(path.join(classesDir, 'ParkServiceMock.cls-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <status>Active</status>
</ApexClass>`);

    // 4. ParkLocatorTest.cls
    fs.writeFileSync(path.join(classesDir, 'ParkLocatorTest.cls'), `@isTest
private class ParkLocatorTest {
    @isTest
    static void testCountry() {
        Test.setMock(WebServiceMock.class, new ParkServiceMock());
        
        Test.startTest();
        List<String> result = ParkLocator.country('India');
        Test.stopTest();
        
        Assert.areEqual(new List<String>{'Park 1', 'Park 2'}, result);
    }
}`);
    fs.writeFileSync(path.join(classesDir, 'ParkLocatorTest.cls-meta.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <status>Active</status>
</ApexClass>`);

    console.log('Deploying Apex Classes...');
    try {
        execSync('sf project deploy start --metadata ApexClass:ParkService ApexClass:ParkLocator ApexClass:ParkServiceMock ApexClass:ParkLocatorTest --ignore-conflicts', { cwd: path.join(__dirname), stdio: 'inherit' });
        console.log('✅ Success deploying Apex Classes.');
        
        console.log('Running Apex Test...');
        execSync('sf apex run test --tests ParkLocatorTest --synchronous --code-coverage', { cwd: path.join(__dirname), stdio: 'inherit' });
        console.log('✅ Success running Apex Test.');
    } catch (err) {
        console.error('❌ Failed to deploy or test Apex Classes.');
        process.exit(1);
    }
}

execute();
