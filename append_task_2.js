const fs = require('fs');

const newTask = {
  id: 'trailhead_isv_plan_isv_plan_editions',
  title: 'Determine the Salesforce Edition for Your App',
  url: 'https://trailhead.salesforce.com/content/learn/modules/isv_plan/isv_plan_editions',
  sequence: [
    {
      phase: 'Phase 1: Navigate',
      action: 'navigate',
      url: 'https://trailhead.salesforce.com/content/learn/modules/isv_plan/isv_plan_editions'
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
    text: "Standalone",
    color: "#d946ef"
  },
  description: "Complete the quiz to determine the appropriate Salesforce Edition for your AppExchange App (ISV Plan)."
};

const tasksPath = 'tasks.json';
let tasksData = JSON.parse(fs.readFileSync(tasksPath, 'utf8'));

// Check if it exists
let existing = tasksData['trailhead.salesforce.com'].find(t => t.id === newTask.id);
if (existing) {
    Object.assign(existing, newTask);
    console.log("Updated existing task.");
} else {
    tasksData['trailhead.salesforce.com'].push(newTask);
    console.log("Added new task.");
}

fs.writeFileSync(tasksPath, JSON.stringify(tasksData, null, 2), 'utf8');

// Note: Not modifying trailhead_tasks.json as per user instruction to use only tasks.json
console.log('Appended to tasks.json successfully (NOT pushed to MongoDB).');
