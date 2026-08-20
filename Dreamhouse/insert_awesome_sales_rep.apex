Position__c superRep = [SELECT Id FROM Position__c WHERE Name = 'Super Sales Rep' LIMIT 1];
Position__c awesomeRep = new Position__c(
    Name = 'Awesome Sales Rep',
    Department__c = 'Sales',
    Approval_Status__c = 'Approved',
    Location__c = 'US',
    Job_Description__c = 'Sales rep to join the AW Computing team serving the western region of AMER',
    Related_Position__c = superRep.Id
);
insert awesomeRep;
