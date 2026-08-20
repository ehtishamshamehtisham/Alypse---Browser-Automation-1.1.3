const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const CLASSES_DIR = path.join(REPO_DIR, 'force-app/main/default/classes');

if (!fs.existsSync(CLASSES_DIR)) {
  fs.mkdirSync(CLASSES_DIR, { recursive: true });
}

const verifyDatePath = path.join(CLASSES_DIR, 'VerifyDate.cls');
const verifyDateMetaPath = path.join(CLASSES_DIR, 'VerifyDate.cls-meta.xml');
const testVerifyDatePath = path.join(CLASSES_DIR, 'TestVerifyDate.cls');
const testVerifyDateMetaPath = path.join(CLASSES_DIR, 'TestVerifyDate.cls-meta.xml');

const verifyDateContent = `public with sharing class VerifyDate {
  public static Date CheckDates(Date date1, Date date2) {
    if(DateWithin30Days(date1,date2)) {
      return date2;
    } else {
      return SetEndOfMonthDate(date1);
    }
  }
  private static Boolean DateWithin30Days(Date date1, Date date2) {
    if( date2 < date1) { return false; }
    Date date30Days = date1.addDays(30); 
    if( date2 >= date30Days ) { return false; }
    else { return true; }
  }
  private static Date SetEndOfMonthDate(Date date1) {
    Integer totalDays = Date.daysInMonth(date1.year(), date1.month());
    Date lastDay = Date.newInstance(date1.year(), date1.month(), totalDays);
    return lastDay;
  }
}`;

const testVerifyDateContent = `@isTest
public class TestVerifyDate {
    @isTest
    static void testDateWithin30Days() {
        Date d1 = Date.newInstance(2023, 1, 1);
        Date d2 = Date.newInstance(2023, 1, 15);
        Date result = VerifyDate.CheckDates(d1, d2);
        System.assertEquals(d2, result);
    }
    
    @isTest
    static void testDateInPast() {
        Date d1 = Date.newInstance(2023, 1, 15);
        Date d2 = Date.newInstance(2023, 1, 1);
        Date result = VerifyDate.CheckDates(d1, d2);
        System.assertEquals(Date.newInstance(2023, 1, 31), result);
    }
    
    @isTest
    static void testDateMoreThan30Days() {
        Date d1 = Date.newInstance(2023, 1, 1);
        Date d2 = Date.newInstance(2023, 2, 5); 
        Date result = VerifyDate.CheckDates(d1, d2);
        System.assertEquals(Date.newInstance(2023, 1, 31), result);
    }
}`;

const metaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <status>Active</status>
</ApexClass>`;

fs.writeFileSync(verifyDatePath, verifyDateContent);
fs.writeFileSync(verifyDateMetaPath, metaContent);
fs.writeFileSync(testVerifyDatePath, testVerifyDateContent);
fs.writeFileSync(testVerifyDateMetaPath, metaContent);

console.log('📝 Creating VerifyDate and TestVerifyDate classes...');

console.log('🚀 Deploying metadata to the org...');
try {
  execSync('sf project deploy start -d force-app/main/default/classes/VerifyDate.cls -d force-app/main/default/classes/TestVerifyDate.cls', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('🚀 Running tests...');
  execSync('sf apex run test -n TestVerifyDate -c --synchronous', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed classes and ran tests!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
