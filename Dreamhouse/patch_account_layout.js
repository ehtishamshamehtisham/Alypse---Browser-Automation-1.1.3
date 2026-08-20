const fs = require('fs');
const path = require('path');
const xml2js = require('xml2js');

async function modifyLayout() {
    const layoutPath = path.join(process.cwd(), 'force-app', 'main', 'default', 'layouts', 'Account-Account Layout.layout-meta.xml');
    
    // Read the XML file
    const xmlData = fs.readFileSync(layoutPath, 'utf8');
    
    // Parse XML to JS object
    const parser = new xml2js.Parser();
    const result = await parser.parseStringPromise(xmlData);
    
    // Construct the AccountHistory related list
    const accountHistoryRelatedList = {
        fields: ['NAME', 'ACCOUNT.SITE', 'ACCOUNT.PHONE1', 'CORE.USERS.ALIAS'],
        relatedList: 'RelatedAccountHistoryList' // Correct standard name for Account History
    };
    
    // Check if relatedLists exist and append Account History
    if (result.Layout.relatedLists) {
        // Find Contacts related list index
        const contactsIndex = result.Layout.relatedLists.findIndex(list => list.relatedList[0] === 'RelatedContactList');
        
        if (contactsIndex !== -1) {
            // Insert after Contacts
            result.Layout.relatedLists.splice(contactsIndex + 1, 0, accountHistoryRelatedList);
        } else {
            // Push to end if Contacts not found
            result.Layout.relatedLists.push(accountHistoryRelatedList);
        }
    } else {
        result.Layout.relatedLists = [accountHistoryRelatedList];
    }
    
    // Rebuild XML
    const builder = new xml2js.Builder();
    const newXml = builder.buildObject(result);
    
    // Write back to file
    fs.writeFileSync(layoutPath, newXml);
    console.log("Successfully added Account History related list to Account Layout XML.");
}

modifyLayout().catch(console.error);
