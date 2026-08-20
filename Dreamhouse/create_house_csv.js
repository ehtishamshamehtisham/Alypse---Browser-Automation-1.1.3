const fs = require('fs');
const path = require('path');

const csvContent = `House Name,Address,Cost,Number of Rooms
Stunning Victorian,123 Maple St.,500000,4`;

// The script might be run from the root folder or the app folder,
// so we'll resolve the path to ensure it drops exactly where the 
// user expects it (usually the current working directory).
const filePath = path.join(process.cwd(), 'House.csv');

fs.writeFileSync(filePath, csvContent, 'utf8');
console.log(`✅ CSV File successfully created at: ${filePath}`);
