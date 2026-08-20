// ROLES
List<UserRole> vpRoles = [SELECT Id FROM UserRole WHERE Name = 'VP, International Sales' LIMIT 1];
UserRole vpRole;
if (vpRoles.isEmpty()) {
    List<UserRole> ceoRoles = [SELECT Id FROM UserRole WHERE Name = 'CEO' LIMIT 1];
    Id parentId = ceoRoles.isEmpty() ? null : ceoRoles[0].Id;
    vpRole = new UserRole(Name = 'VP, International Sales', ParentRoleId = parentId);
    insert vpRole;
} else {
    vpRole = vpRoles[0];
}

List<UserRole> intlRoles = [SELECT Id FROM UserRole WHERE Name = 'International Sales Reps' LIMIT 1];
UserRole intlRole;
if (intlRoles.isEmpty()) {
    intlRole = new UserRole(Name = 'International Sales Reps', ParentRoleId = vpRole.Id);
    insert intlRole;
} else {
    intlRole = intlRoles[0];
}

// USERS
User currentUser = [SELECT Id, Alias, CommunityNickname FROM User WHERE Id = :UserInfo.getUserId()];
currentUser.FirstName = 'Ian';
currentUser.LastName = 'Lin';
currentUser.Alias = 'ILIN';
currentUser.CommunityNickname = 'ILIN' + String.valueOf(DateTime.now().getTime()).right(4);
currentUser.Title = 'VP, International Sales';
currentUser.CompanyName = 'Ursa Major Solar, Inc';
currentUser.UserRoleId = vpRole.Id;
currentUser.TimeZoneSidKey = 'America/Phoenix';
update currentUser;

List<Profile> salesProfiles = [SELECT Id FROM Profile WHERE Name = 'Custom: Sales Profile' LIMIT 1];
Id profileId = salesProfiles.isEmpty() ? [SELECT Id FROM Profile WHERE Name = 'Standard User' LIMIT 1].Id : salesProfiles[0].Id;

List<User> existingAlek = [SELECT Id FROM User WHERE Alias = 'AWozniak' LIMIT 1];
if (existingAlek.isEmpty()) {
    User newUser = new User(
        FirstName = 'Alek',
        LastName = 'Wozniak',
        Alias = 'AWozniak',
        CommunityNickname = 'AWozniak' + String.valueOf(DateTime.now().getTime()).right(4),
        Title = 'International Sales Rep',
        CompanyName = 'Ursa Major Solar, Inc',
        UserRoleId = intlRole.Id,
        ProfileId = profileId,
        TimeZoneSidKey = 'America/Phoenix',
        LocaleSidKey = 'en_US',
        EmailEncodingKey = 'UTF-8',
        LanguageLocaleKey = 'en_US',
        Email = 'alek.wozniak@ursamajorsolar.demo',
        Username = 'alek.wozniak' + String.valueOf(DateTime.now().getTime()) + '@ursamajorsolar.demo'
    );
    insert newUser;
}

// PRODUCTS
List<Product2> existingProds = [SELECT Id, ProductCode FROM Product2 WHERE ProductCode IN ('SPC-R01', 'SPG-01', 'SPG-02')];
if (existingProds.isEmpty()) {
    Product2 p1 = new Product2(Name = 'UMS Solar Panel Cleaning Residential', ProductCode = 'SPC-R01', Family = 'Service Packages', Description = 'Residential solar panel cleaning service package', IsActive = true);
    Product2 p2 = new Product2(Name = 'SunPower Ground', ProductCode = 'SPG-01', Family = 'Panels', Description = '80-cell ground-mounted solar panel', IsActive = true, Ground_mount__c = true);
    Product2 p3 = new Product2(Name = 'GreenSun Ground', ProductCode = 'SPG-02', Family = 'Panels', Description = '60-cell ground-mounted solar panel', IsActive = true, Ground_mount__c = true);
    insert new List<Product2>{p1, p2, p3};

    Pricebook2 stdPb;
    if (Test.isRunningTest()) {
        stdPb = new Pricebook2(Id = Test.getStandardPricebookId());
    } else {
        stdPb = [SELECT Id FROM Pricebook2 WHERE IsStandard = true LIMIT 1];
    }

    List<PricebookEntry> pbes = new List<PricebookEntry>();
    
    String[] currencies = new String[]{'USD', 'EUR', 'GBP', 'JPY', 'SGD'};
    Decimal[] p1Prices = new Decimal[]{450, 397, 355, 52744, 637};
    Decimal[] p3Prices = new Decimal[]{900, 1900, 1450, 250000, 3200}; // p3 is GreenSun
    Decimal[] p2Prices = new Decimal[]{1200, 1100, 1000, 140000, 1800}; // p2 is SunPower

    for(Integer i=0; i<5; i++) {
        pbes.add(new PricebookEntry(Pricebook2Id = stdPb.Id, Product2Id = p1.Id, CurrencyIsoCode = currencies[i], UnitPrice = p1Prices[i], IsActive = true));
        pbes.add(new PricebookEntry(Pricebook2Id = stdPb.Id, Product2Id = p3.Id, CurrencyIsoCode = currencies[i], UnitPrice = p3Prices[i], IsActive = true));
        pbes.add(new PricebookEntry(Pricebook2Id = stdPb.Id, Product2Id = p2.Id, CurrencyIsoCode = currencies[i], UnitPrice = p2Prices[i], IsActive = true));
    }
    insert pbes;
}
System.debug('Apex execution completed successfully!');
