const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const AGENT_FILE = path.join(REPO_DIR, 'force-app/main/default/aiAuthoringBundles/Local_Info_Agent/Local_Info_Agent.agent');

console.log('🔍 Querying Agent Username...');
let username = '';
try {
  const result = execSync('sf data query -q "SELECT Username FROM User WHERE Profile.Name=\'Einstein Agent User\' LIMIT 1" --json', { cwd: REPO_DIR }).toString();
  const json = JSON.parse(result);
  username = json.result.records[0].Username;
  console.log(`Found username: ${username}`);
} catch (e) {
  console.error('Failed to query username', e.toString());
  process.exit(1);
}

console.log('📝 Updating Local_Info_Agent.agent...');
let content = fs.readFileSync(AGENT_FILE, 'utf8');

// Replace default agent user
content = content.replace(/UPDATE_WITH_YOUR_DEFAULT_AGENT_USER/g, username);

// Replace pirate with clown
const pirateRegex = /Finally,\s*ALWAYS\s*give\s*answers\s*like\s*you're\s*a\s*pirate.*?(?=\n)/gi;
const clownText = "Finally, ALWAYS give answers like you're a clown in a circus, using clown-themed language and expressions to make the interaction more engaging and fun for the user.";

if (pirateRegex.test(content)) {
  content = content.replace(pirateRegex, clownText);
} else {
  // if not found, we append it to the end of the instructions
  if (!content.includes('clown')) {
     const target = 'ALWAYS Provide forecasts that include a temperature range.';
     content = content.replace(target, target + '\n\n              ' + clownText);
  }
}

fs.writeFileSync(AGENT_FILE, content);

console.log('🚀 Publishing Authoring Bundle...');
try {
  execSync('sf agent publish authoring-bundle --api-name Local_Info_Agent', { cwd: REPO_DIR, stdio: 'inherit' });
} catch (e) {
  console.error('⚠️ Failed to publish (ignoring and proceeding to activation in case it is already published)', e.message);
}

console.log('✅ Activating Agent via Metadata Deploy...');
try {
  execSync('sf project retrieve start -m Bot', { cwd: REPO_DIR, stdio: 'inherit' });
  const botDir = path.join(REPO_DIR, 'force-app/main/default/bots/Local_Info_Agent');
  const files = fs.readdirSync(botDir);
  const botVersionFiles = files.filter(f => f.endsWith('.botVersion-meta.xml'));
  if (botVersionFiles.length > 0) {
    // get the one with the highest version number
    botVersionFiles.sort((a, b) => {
      const matchA = a.match(/v(\\d+)/);
      const matchB = b.match(/v(\\d+)/);
      const vA = matchA ? parseInt(matchA[1]) : 0;
      const vB = matchB ? parseInt(matchB[1]) : 0;
      return vB - vA; // sort descending
    });
    console.log('Sorted bot versions:', botVersionFiles);
    const botVersionFile = path.join(botDir, botVersionFiles[0]);
    console.log('Activating bot version: ' + botVersionFile);
    let botContent = fs.readFileSync(botVersionFile, 'utf8');
    if (botContent.includes('<status>')) {
      botContent = botContent.replace(/<status>.*<\/status>/, '<status>Active</status>');
    } else {
      botContent = botContent.replace('<BotVersion xmlns="http://soap.sforce.com/2006/04/metadata">', '<BotVersion xmlns="http://soap.sforce.com/2006/04/metadata">\n    <status>Active</status>');
    }
    fs.writeFileSync(botVersionFile, botContent);
    execSync(`sf project deploy start --source-dir "${botVersionFile}"`, { cwd: REPO_DIR, stdio: 'inherit' });
  } else {
    console.error('Could not find BotVersion file to activate!');
    process.exit(1);
  }
} catch (e) {
  console.error('Failed to activate via metadata', e);
  process.exit(1);
}

console.log('🎉 Done!');
