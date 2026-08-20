const fs = require('fs');
const path = require('path');
const dir = 'C:\\\\Users\\\\Mohammad Ehtisham\\\\OneDrive\\\\Desktop\\\\browser-agent\\\\Dreamhouse\\\\afdx-pro-code-testdrive\\\\scripts\\\\js';

function processDir(d) {
  const files = fs.readdirSync(d);
  for (const f of files) {
    const fullPath = path.join(d, f);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.mjs')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      content = content.replace(/`sf /g, '`sf.cmd ');
      fs.writeFileSync(fullPath, content);
    }
  }
}
processDir(dir);
console.log('Done replacing sf with sf.cmd');
