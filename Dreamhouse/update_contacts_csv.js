const fs = require('fs');
const path = require('path');

const csvPath = path.join(process.cwd(), 'temp', 'contacts.csv');
if (!fs.existsSync(csvPath)) {
    console.error('❌ contacts.csv not found');
    process.exit(1);
}

let data = fs.readFileSync(csvPath, 'utf8');
data = data.replace('FNAME,LNAME,CELL,EMAIL,SALUTATION,TITLE', 'FirstName,LastName,MobilePhone,Email,Salutation,Title');
fs.writeFileSync(csvPath, data);
console.log('✅ contacts.csv updated headers successfully.');
