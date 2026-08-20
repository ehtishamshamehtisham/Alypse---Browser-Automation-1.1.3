
// Avoid duplicates
List<House__c> existing = [SELECT Id FROM House__c WHERE Name = 'Stunning Victorian'];
if (existing.isEmpty()) {
    House__c h = new House__c(
        Name = 'Stunning Victorian',
        Address__c = '123 Maple St.',
        Cost__c = 500000,
        Number_of_Rooms__c = 4
    );
    insert h;
    System.debug('Inserted house data.');
} else {
    System.debug('House data already exists.');
}
