const fs = require('fs');

const newTask = {
  id: 'trailhead_agentexchange_app_strategy_determine_edition',
  title: 'Determine the Salesforce Edition for Your App',
  description: 'Complete the quiz to determine the appropriate Salesforce Edition for your AppExchange App.',
  url: 'https://trailhead.salesforce.com/content/learn/modules/appexchange-app-strategy/determine-the-salesforce-edition-for-your-app',
  sequence: [
    {
      phase: 'Phase 1: Navigate',
      action: 'navigate',
      url: 'https://trailhead.salesforce.com/content/learn/modules/appexchange-app-strategy/determine-the-salesforce-edition-for-your-app'
    },
    {
      phase: 'Phase 2: Quiz',
      action: 'click',
      selector: "label:has-text('Professional Edition'), div.option-text:has-text('Professional Edition')"
    },
    {
      phase: 'Phase 2: Quiz',
      action: 'click',
      selector: "label:has-text(\"The customer's edition, user licenses, and feature and permission set licenses\"), div.option-text:has-text(\"The customer's edition, user licenses, and feature and permission set licenses\")"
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
    text: 'Module',
    color: '#3b82f6'
  }
};

// 1. Also fix tasks.json
const tasksPath = 'tasks.json';
let tasksData = JSON.parse(fs.readFileSync(tasksPath, 'utf8'));
let existing = tasksData['trailhead.salesforce.com'].find(t => t.id === newTask.id);
if (existing) {
    existing.description = newTask.description;
} else {
    tasksData['trailhead.salesforce.com'].push(newTask);
}
fs.writeFileSync(tasksPath, JSON.stringify(tasksData, null, 2), 'utf8');


// 2. Add to trailhead_tasks.json so it shows in the big bundle
const thPath = 'trailhead_tasks.json';
let thData = JSON.parse(fs.readFileSync(thPath, 'utf8'));
if (Array.isArray(thData)) {
    if (!thData.find(t => t.id === newTask.id)) {
        thData.push(newTask);
    } else {
        let idx = thData.findIndex(t => t.id === newTask.id);
        thData[idx] = newTask;
    }
}
fs.writeFileSync(thPath, JSON.stringify(thData, null, 2), 'utf8');

console.log('Fixed tasks locally.');
