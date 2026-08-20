const fs = require('fs');

const newTask = {
  id: 'trailhead_lex_implementation_user_setup_mgmt_adding_users_hoc',
  title: 'Add New Users',
  url: 'https://trailhead.salesforce.com/content/learn/modules/lex_implementation_user_setup_mgmt/lex_implementation_user_setup_mgmt_adding_users-hoc',
  sequence: [
    {
      phase: 'Phase 1: Configure Playground',
      action: 'execute_terminal',
      command: 'node solve_add_new_users.js',
      cwd: './Dreamhouse'
    },
    {
      phase: 'Phase 2: Verification',
      action: 'navigate',
      url: 'https://trailhead.salesforce.com/content/learn/modules/lex_implementation_user_setup_mgmt/lex_implementation_user_setup_mgmt_adding_users-hoc'
    },
    {
      phase: 'Phase 2: Verification',
      action: 'wait_for',
      selector: "button:has-text('Check Challenge'), button:has-text('Verify step'), button.check-challenge",
      timeout: 30000
    },
    {
      phase: 'Phase 2: Verification',
      action: 'retry_click',
      selector: "button:has-text('Check Challenge'), button:has-text('Verify step'), button.check-challenge",
      retries: 3
    },
    {
      phase: 'Phase 2: Verification',
      action: 'wait_for',
      selector: "text=Challenge Complete, text=500 Points, text=Verified",
      timeout: 30000
    }
  ],
  badge: {
    text: "Standalone",
    color: "#d946ef"
  },
  description: "Create a new user with the Minimum Access - Salesforce profile and Western Sales Team role."
};

const tasksPath = 'tasks.json';
let tasksData = JSON.parse(fs.readFileSync(tasksPath, 'utf8'));

let existing = tasksData['trailhead.salesforce.com'].find(t => t.id === newTask.id);
if (existing) {
    Object.assign(existing, newTask);
    console.log("Updated existing task in tasks.json.");
} else {
    tasksData['trailhead.salesforce.com'].push(newTask);
    console.log("Added new task to tasks.json.");
}
fs.writeFileSync(tasksPath, JSON.stringify(tasksData, null, 2), 'utf8');

const thPath = 'trailhead_tasks.json';
let thData = JSON.parse(fs.readFileSync(thPath, 'utf8'));
let thExisting = thData.find(t => t.id === newTask.id);
if (thExisting) {
    Object.assign(thExisting, newTask);
    console.log("Updated existing task in trailhead_tasks.json.");
} else {
    thData.push(newTask);
    console.log("Added new task to trailhead_tasks.json.");
}
fs.writeFileSync(thPath, JSON.stringify(thData, null, 2), 'utf8');

console.log('Appended to both JSON files successfully.');
