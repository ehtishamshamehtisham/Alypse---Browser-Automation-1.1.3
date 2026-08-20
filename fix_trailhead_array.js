const fs = require('fs');

const newTask = {
  id: 'trailhead_recruiting_app_create_tab',
  title: 'Create a Tab for the Review Object',
  description: 'Create a custom tab for the Review object and update the Recruiting app navigation items.',
  url: 'https://trailhead.salesforce.com/content/learn/projects/customize-the-ui-for-a-recruiting-app/create-tab-review-object',
  sequence: [
    {
      phase: 'Phase 1: Code Deployment',
      action: 'execute_terminal',
      command: 'node solve_create_tab.js'
    },
    {
      phase: 'Phase 2: Navigate',
      action: 'navigate',
      url: 'https://trailhead.salesforce.com/content/learn/projects/customize-the-ui-for-a-recruiting-app/create-tab-review-object'
    },
    {
      phase: 'Phase 3: Verification',
      action: 'wait_for',
      selector: "button[data-test='assessment-unit-challenge-check'], button:has-text('Verify step to earn 100 points')",
      timeout: 30000
    },
    {
      phase: 'Phase 3: Verification',
      action: 'retry_click',
      selector: "button[data-test='assessment-unit-challenge-check'], button:has-text('Verify step to earn 100 points')",
      retries: 3
    },
    {
      phase: 'Phase 3: Verification',
      action: 'wait_for',
      selector: "text=Challenge Complete, text=100 Points, text=Verified",
      timeout: 30000
    }
  ],
  badge: {
    text: 'Part 1/7',
    color: '#f43f5e'
  }
};

const filePath = 'trailhead_tasks.json';
const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

// Since trailhead_tasks.json is an array:
if (Array.isArray(data)) {
  const exists = data.find(t => t.id === 'trailhead_recruiting_app_create_tab');
  if (!exists) {
    data.push(newTask);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    console.log('✅ Appended task to trailhead_tasks.json');
  } else {
    console.log('✅ Task already in trailhead_tasks.json');
  }
}
