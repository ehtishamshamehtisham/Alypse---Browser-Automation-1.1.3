const fs = require('fs');
const path = require('path');
const xml2js = require('xml2js');

async function modifyMetadata() {
    const builder = new xml2js.Builder();
    const parser = new xml2js.Parser();

    // Helper function to modify XML
    async function modifyXmlFile(filePath, modificationFn) {
        if (!fs.existsSync(filePath)) {
            console.error(`File not found: ${filePath}`);
            return;
        }
        const xmlData = fs.readFileSync(filePath, 'utf8');
        const result = await parser.parseStringPromise(xmlData);
        modificationFn(result);
        const newXml = builder.buildObject(result);
        fs.writeFileSync(filePath, newXml);
        console.log(`Successfully updated: ${path.basename(filePath)}`);
    }

    // 1. Enable Account Field History Tracking
    const accountObjPath = path.join(process.cwd(), 'force-app', 'main', 'default', 'objects', 'Account', 'Account.object-meta.xml');
    await modifyXmlFile(accountObjPath, (result) => {
        result.CustomObject.enableHistory = ['true'];
    });

    // 2. Enable History Tracking for Has_Support_Plan__c
    const supportPlanPath = path.join(process.cwd(), 'force-app', 'main', 'default', 'objects', 'Account', 'fields', 'Has_Support_Plan__c.field-meta.xml');
    await modifyXmlFile(supportPlanPath, (result) => {
        result.CustomField.trackHistory = ['true'];
    });

    // 3. Enable History Tracking for Support_Plan_Expiration_Date__c
    const expDatePath = path.join(process.cwd(), 'force-app', 'main', 'default', 'objects', 'Account', 'fields', 'Support_Plan_Expiration_Date__c.field-meta.xml');
    await modifyXmlFile(expDatePath, (result) => {
        result.CustomField.trackHistory = ['true'];
    });

    // 4. Add AccountHistory to Account Layout
    const layoutPath = path.join(process.cwd(), 'force-app', 'main', 'default', 'layouts', 'Account-Account Layout.layout-meta.xml');
    await modifyXmlFile(layoutPath, (result) => {
        const accountHistoryRelatedList = {
            relatedList: 'AccountHistory'
        };

        if (result.Layout.relatedLists) {
            // Remove incorrect previous entries
            result.Layout.relatedLists = result.Layout.relatedLists.filter(list => 
                list.relatedList[0] !== 'RelatedAccountHistoryList' && list.relatedList[0] !== 'AccountHistory'
            );

            const contactsIndex = result.Layout.relatedLists.findIndex(list => list.relatedList[0] === 'RelatedContactList');
            if (contactsIndex !== -1) {
                result.Layout.relatedLists.splice(contactsIndex + 1, 0, accountHistoryRelatedList);
            } else {
                result.Layout.relatedLists.push(accountHistoryRelatedList);
            }
        } else {
            result.Layout.relatedLists = [accountHistoryRelatedList];
        }
    });

    console.log("All metadata modifications completed successfully!");
}

modifyMetadata().catch(console.error);
