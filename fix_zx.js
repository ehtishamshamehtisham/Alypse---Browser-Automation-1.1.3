const fs = require('fs');
const path = require('path');
const dir = 'C:\\\\Users\\\\Mohammad Ehtisham\\\\OneDrive\\\\Desktop\\\\browser-agent\\\\Dreamhouse\\\\afdx-pro-code-testdrive\\\\scripts\\\\js';

const injection = `
import { $ as zx_win } from 'zx';
zx_win.shell = 'cmd.exe';
zx_win.prefix = '';
`;

function processDir(d) {
  const files = fs.readdirSync(d);
  for (const f of files) {
    const fullPath = path.join(d, f);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.mjs')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Revert sf.cmd back to sf
      content = content.replace(/`sf\.cmd /g, '`sf ');
      
      // Inject shell fix if not already there
      if (!content.includes('zx_win.shell')) {
         content = injection + content;
      }
      
      fs.writeFileSync(fullPath, content);
    }
  }
}
processDir(dir);
console.log('Fixed shell to cmd.exe in all mjs files!');
