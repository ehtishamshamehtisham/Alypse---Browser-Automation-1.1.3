const fs = require('fs');
const path = require('path');
const tasksFile = path.join(__dirname, '../tasks.json');
const data = JSON.parse(fs.readFileSync(tasksFile, 'utf8'));

if (!data['trailhead.salesforce.com']) {
  data['trailhead.salesforce.com'] = [];
}

const tasks = data['trailhead.salesforce.com'];

const newTask = {
  "id": "trailhead_quick_start_dx_create_scratch_org",
  "title": "Create and Test Our Scratch Org",
  "description": "Create a scratch org, deploy metadata, assign permission sets, and import data.",
  "sequence": [
    {
      "action": "execute_terminal",
      "command": "node create_scratch_org.js",
      "cwd": "./Dreamhouse"
    },
    {
      "action": "navigate",
      "url": "https://trailhead.salesforce.com/content/learn/projects/quick-start-salesforce-dx/create-and-test-our-scratch-org?trailmix_creator_id=srebello7&trailmix_slug=salesforce-platform-developer"
    },
    {
      "action": "wait_for",
      "selector": "button.assessment-step-challenge-check, button:has-text('Verify step to earn 100 points'), th-tds-button.footer-button, button:has-text('Verify step')",
      "timeout": 30000
    },
    {
      "action": "retry_click",
      "selector": "button.assessment-step-challenge-check, button:has-text('Verify step to earn 100 points'), th-tds-button.footer-button, button:has-text('Verify step')",
      "retries": 3
    },
    {
      "action": "wait_for",
      "selector": "text=Challenge Complete, text=100 Points, text=Verified",
      "timeout": 30000
    }
  ]
};

// Check if it already exists, if so, replace it, else push it
const existingIndex = tasks.findIndex(t => t.id === 'trailhead_quick_start_dx_create_scratch_org');
if (existingIndex >= 0) {
  tasks[existingIndex] = newTask;
} else {
  tasks.push(newTask);
}

fs.writeFileSync(tasksFile, JSON.stringify(data, null, 2));
console.log('tasks.json successfully updated with trailhead_quick_start_dx_create_scratch_org');
