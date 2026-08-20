const fs = require('fs');
const path = require('path');

const DREAMHOUSE_DIR = path.join(__dirname, 'Dreamhouse');

const FIX_CODE = `
// ✅ Auto-create sfdx-project.json if missing (fixes InvalidProjectWorkspaceError for new users)
const _sfdxProjectPath = path.join(REPO_DIR, 'sfdx-project.json');
if (!fs.existsSync(_sfdxProjectPath)) {
    const _sfdxProject = {
        packageDirectories: [{ path: 'force-app', default: true }],
        namespace: '',
        sfdcLoginUrl: 'https://login.salesforce.com',
        sourceApiVersion: '60.0'
    };
    fs.writeFileSync(_sfdxProjectPath, JSON.stringify(_sfdxProject, null, 2));
    console.log('📁 Initialized sfdx-project.json');
}
`;

const files = fs.readdirSync(DREAMHOUSE_DIR).filter(f => f.endsWith('.js'));
let patched = 0;
let skipped = 0;

for (const file of files) {
    const filePath = path.join(DREAMHOUSE_DIR, file);
    const content = fs.readFileSync(filePath, 'utf8');

    // Only patch scripts that deploy AND don't already have the fix
    if (!content.includes('sf project deploy')) { skipped++; continue; }
    if (content.includes('sfdx-project.json')) { 
        console.log(`⏭️  Already fixed: ${file}`);
        skipped++; 
        continue; 
    }
    if (!content.includes('REPO_DIR')) { 
        console.log(`⚠️  No REPO_DIR found, skipping: ${file}`);
        skipped++; 
        continue; 
    }

    // Insert fix right after the last mkdirSync line
    const insertAfter = /if \(!fs\.existsSync\(.*\)\) fs\.mkdirSync\(.*\);/g;
    let lastMatch = null;
    let match;
    while ((match = insertAfter.exec(content)) !== null) {
        lastMatch = match;
    }

    if (!lastMatch) {
        console.log(`⚠️  No mkdirSync found, skipping: ${file}`);
        skipped++;
        continue;
    }

    const insertPos = lastMatch.index + lastMatch[0].length;
    const newContent = content.slice(0, insertPos) + '\n' + FIX_CODE + content.slice(insertPos);
    fs.writeFileSync(filePath, newContent);
    console.log(`✅ Patched: ${file}`);
    patched++;
}

console.log(`\n🎉 Done! Patched: ${patched}, Skipped: ${skipped}`);
