const fs = require('fs');
const path = require('path');
const tasksFile = path.join(__dirname, '../tasks.json');
const data = JSON.parse(fs.readFileSync(tasksFile, 'utf8'));

if (!data['trailhead.salesforce.com']) {
  data['trailhead.salesforce.com'] = [];
}

const tasks = data['trailhead.salesforce.com'];

const newTask = {
  "id": "trailhead_get_started_with_agentforce_dx",
  "title": "Get Started with Agentforce DX",
  "url": "https://trailhead.salesforce.com/content/learn/projects/create-an-agent-using-pro-code-tools/get-started-with-agentforce-dx?trailmix_creator_id=srebello7&trailmix_slug=salesforce-platform-developer",
  "sequence": [
    {
      "phase": "Phase 1: CLI Auth",
      "action": "execute_terminal",
      "command": "sf org login web -a agentforce"
    },
    {
      "phase": "Phase 2: Navigate to Trailhead",
      "action": "navigate",
      "url": "https://trailhead.salesforce.com/content/learn/projects/create-an-agent-using-pro-code-tools/get-started-with-agentforce-dx?trailmix_creator_id=srebello7&trailmix_slug=salesforce-platform-developer"
    },
    {
      "phase": "Phase 3: Launch Org",
      "action": "click",
      "selector": "button:has-text('Launch')"
    },
    {
      "phase": "Phase 4: Wait for Org to Load",
      "action": "wait_for",
      "selector": "body",
      "timeout": 15000
    },
    {
      "phase": "Phase 5: Einstein Setup Navigation",
      "action": "click",
      "selector": "a[title='Setup']"
    },
    {
      "phase": "Phase 6: Turn on Einstein",
      "action": "click",
      "selector": "span:has-text('Turn on Einstein')"
    },
    {
      "phase": "Phase 7: Setup Agentforce (Terminal Setup)",
      "action": "execute_terminal",
      "command": "node setup_agentforce_dx.js",
      "cwd": "./Dreamhouse"
    },
    {
      "phase": "Phase 8: Verification Navigate",
      "action": "navigate",
      "url": "https://trailhead.salesforce.com/content/learn/projects/create-an-agent-using-pro-code-tools/get-started-with-agentforce-dx?trailmix_creator_id=srebello7&trailmix_slug=salesforce-platform-developer"
    },
    {
      "phase": "Phase 9: Submit",
      "action": "click",
      "selector": "button.assessment-step-challenge-check, button:has-text('Verify step to earn 100 points'), th-tds-button.footer-button, button:has-text('Verify step')"
    },
    {
      "phase": "Phase 10: Wait For Verification",
      "action": "wait_for",
      "selector": "text=Step Complete, text=100 Points, text=Verified",
      "timeout": 30000
    }
  ]
};

// Check if it already exists, if so, replace it, else push it
const existingIndex = tasks.findIndex(t => t.id === 'trailhead_get_started_with_agentforce_dx');
if (existingIndex >= 0) {
  tasks[existingIndex] = newTask;
} else {
  tasks.push(newTask);
}

fs.writeFileSync(tasksFile, JSON.stringify(data, null, 2));
console.log('tasks.json successfully updated with trailhead_get_started_with_agentforce_dx');
