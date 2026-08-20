const fs = require('fs');
const file = 'c:\\\\Users\\\\Mohammad Ehtisham\\\\OneDrive\\\\Desktop\\\\browser-agent\\\\tasks.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

let project = null;
for (const domain in data) {
  const found = data[domain].find(p => p.id === 'create_agent_pro_code_tools');
  if (found) { project = found; break; }
}

if (!project) {
  console.log('Project not found!');
  process.exit(1);
}

const newSteps = [
  {
    "phase": "Phase 8: Author Agent",
    "action": "execute_terminal",
    "command": "node author_agent.js",
    "cwd": "./Dreamhouse"
  },
  {
    "phase": "Phase 8: Author Agent",
    "action": "navigate",
    "url": "https://trailhead.salesforce.com/content/learn/projects/create-an-agent-using-pro-code-tools/create-an-agent-from-your-dx-project?trailmix_creator_id=srebello7&trailmix_slug=salesforce-platform-developer"
  },
  {
    "phase": "Phase 8: Author Agent",
    "action": "wait_for",
    "selector": "button.assessment-step-challenge-check, button:has-text('Verify step to earn 100 points'), th-tds-button.footer-button, button:has-text('Verify step')",
    "timeout": 30000
  },
  {
    "phase": "Phase 8: Author Agent",
    "action": "retry_click",
    "selector": "button.assessment-step-challenge-check, button:has-text('Verify step to earn 100 points'), th-tds-button.footer-button, button:has-text('Verify step')",
    "retries": 3
  },
  {
    "phase": "Phase 8: Author Agent",
    "action": "wait_for",
    "selector": "text=Challenge Complete, text=100 Points, text=Verified",
    "timeout": 30000
  }
];

project.steps.push(...newSteps);
fs.writeFileSync(file, JSON.stringify(data, null, 2));
console.log('Success!');
