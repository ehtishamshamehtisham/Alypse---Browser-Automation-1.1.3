try {
    List<House__c> lstHouses = [SELECT Id, Name, Address__c, State__c, City__c, Zip__c FROM House__c WITH USER_MODE ORDER BY CreatedDate LIMIT 10];
    System.debug(lstHouses);
} catch(Exception e) {
    System.debug('SOQL Error: ' + e.getMessage());
}
