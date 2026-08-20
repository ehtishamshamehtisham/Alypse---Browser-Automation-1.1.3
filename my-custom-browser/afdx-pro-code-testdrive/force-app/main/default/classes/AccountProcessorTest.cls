@isTest
private class AccountProcessorTest {
    @isTest
    static void testCountContacts() {
        Account testAcc = new Account(Name = 'Test Account');
        insert testAcc;
        
        Contact testCon1 = new Contact(FirstName = 'John', LastName = 'Doe', AccountId = testAcc.Id);
        Contact testCon2 = new Contact(FirstName = 'Jane', LastName = 'Doe', AccountId = testAcc.Id);
        insert new List<Contact>{testCon1, testCon2};
        
        List<Id> accountIds = new List<Id>{testAcc.Id};
        
        Test.startTest();
        AccountProcessor.countContacts(accountIds);
        Test.stopTest();
        
        Account updatedAcc = [SELECT Id, Number_Of_Contacts__c FROM Account WHERE Id = :testAcc.Id];
        System.assertEquals(2, updatedAcc.Number_Of_Contacts__c);
    }
}