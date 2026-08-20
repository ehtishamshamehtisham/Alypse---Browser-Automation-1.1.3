const fs = require('fs');
const path = require('path');

const dreamhouseDir = path.join(__dirname, 'Dreamhouse');
const files = fs.readdirSync(dreamhouseDir).filter(f => f.endsWith('.js'));

const hardcodedPath1 = '"C:\\\\Users\\\\Mohammad Ehtisham\\\\OneDrive\\\\Desktop\\\\browser-agent\\\\Dreamhouse"';
const hardcodedPath2 = "'C:\\\\Users\\\\Mohammad Ehtisham\\\\OneDrive\\\\Desktop\\\\browser-agent\\\\Dreamhouse'";

let updatedCount = 0;

for (const file of files) {
    const filePath = path.join(dreamhouseDir, file);
    let code = fs.readFileSync(filePath, 'utf8');
    
    let modified = false;
    
    if (code.includes(hardcodedPath1)) {
        code = code.split(hardcodedPath1).join('process.cwd()');
        modified = true;
    }
    
    if (code.includes(hardcodedPath2)) {
        code = code.split(hardcodedPath2).join('process.cwd()');
        modified = true;
    }
    
    if (modified) {
        fs.writeFileSync(filePath, code, 'utf8');
        console.log(`✅ Fixed hardcoded path in ${file}`);
        updatedCount++;
    }
}

console.log(`\n🎉 Successfully fixed ${updatedCount} scripts!`);
