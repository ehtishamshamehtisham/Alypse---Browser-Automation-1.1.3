const fs = require('fs');
const path = require('path');

const dreamhouseDir = path.join(process.cwd(), 'Dreamhouse');
const files = fs.readdirSync(dreamhouseDir).filter(file => file.endsWith('.js'));

let updatedCount = 0;

for (const file of files) {
    const filePath = path.join(dreamhouseDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    if (content.includes('process.cwd()')) {
        // Replace all instances of process.cwd() with the absolute path
        content = content.replace(/process\.cwd\(\)/g, '"C:\\\\Users\\\\Mohammad Ehtisham\\\\OneDrive\\\\Desktop\\\\browser-agent\\\\Dreamhouse"');
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${file}`);
        updatedCount++;
    }
}

console.log(`✅ Successfully updated ${updatedCount} scripts to use absolute path instead of process.cwd()!`);
