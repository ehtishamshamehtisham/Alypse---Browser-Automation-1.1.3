@isTest
public class AccountTriggerTest {
    @isTest
    static void testAccountTrigger() {
        List<Account> accts = new List<Account>();
        for(Integer i=0; i < 200; i++) {
            accts.add(new Account(Name='Test Account ' + i, BillingState='CA'));
        }
        
        Test.startTest();
        insert accts;
        Test.stopTest();
        
        List<Account> verifyAccts = [SELECT ShippingState FROM Account];
        for(Account a : verifyAccts) {
            System.assertEquals('CA', a.ShippingState);
        }
    }
}