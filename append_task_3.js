const fs = require('fs');

const newTask = {
  id: 'trailhead_secure_serverside_development_mitigate_ssrf',
  title: 'Mitigate Server Side Request Forgery',
  url: 'https://trailhead.salesforce.com/content/learn/modules/secure-serverside-development/mitigate-server-side-request-forgery?trailmix_creator_id=srebello7&trailmix_slug=salesforce-platform-developer',
  sequence: [
    {
      phase: 'Phase 1: Navigate',
      action: 'navigate',
      url: 'https://trailhead.salesforce.com/content/learn/modules/secure-serverside-development/mitigate-server-side-request-forgery?trailmix_creator_id=srebello7&trailmix_slug=salesforce-platform-developer'
    },
    {
      phase: 'Phase 2: Quiz',
      action: 'click',
      selector: "label:has-text('A vulnerability in web applications where an attacker can make unauthorized requests to internal resources on behalf of the user’s client'), div.option-text:has-text('A vulnerability in web applications where an attacker can make unauthorized requests to internal resources on behalf of the user’s client')"
    },
    {
      phase: 'Phase 2: Quiz',
      action: 'click',
      selector: "label:has-text('Allowlisting permitted URLs for outgoing requests'), div.option-text:has-text('Allowlisting permitted URLs for outgoing requests')"
    },
    {
      phase: 'Phase 2: Quiz Verification',
      action: 'click',
      selector: "th-tds-button.footer-button, .footer-button, button:has-text('Check the Quiz'), button:has-text('Check Answers'), button:has-text('Check Quiz to Earn 100 Points'), button:has-text('Check Quiz to Earn 50 Points'), button:has-text('Submit')"
    },
    {
      phase: 'Phase 2: Quiz Verification',
      action: 'wait_for',
      selector: "button:has-text('Verify step'), button:has-text('Verify Step'), button:has-text('Verify step to earn 100 points'), button:has-text('Verify'), button:has-text('Complete')",
      timeout: 30000
    },
    {
      phase: 'Phase 2: Quiz Verification',
      action: 'retry_click',
      selector: "button:has-text('Verify step'), button:has-text('Verify Step'), button:has-text('Verify step to earn 100 points'), button:has-text('Verify'), button:has-text('Complete')",
      retries: 3
    },
    {
      phase: 'Phase 2: Quiz Verification',
      action: 'wait_for',
      selector: "text=Challenge Complete, text=100 Points, text=Verified",
      timeout: 30000
    }
  ],
  badge: {
    text: "Standalone",
    color: "#d946ef"
  },
  description: "Complete the quiz to learn how to mitigate Server Side Request Forgery (SSRF)."
};

const tasksPath = 'tasks.json';
let tasksData = JSON.parse(fs.readFileSync(tasksPath, 'utf8'));

// Check if it exists
let existing = tasksData['trailhead.salesforce.com'].find(t => t.id === newTask.id);
if (existing) {
    Object.assign(existing, newTask);
    console.log("Updated existing task in tasks.json.");
} else {
    tasksData['trailhead.salesforce.com'].push(newTask);
    console.log("Added new task to tasks.json.");
}
fs.writeFileSync(tasksPath, JSON.stringify(tasksData, null, 2), 'utf8');

// Also update trailhead_tasks.json so it matches perfectly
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

console.log('Appended to both JSON files successfully (NOT pushed to MongoDB).');
