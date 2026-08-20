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

function appendTask(filePath) {
  if (fs.existsSync(filePath)) {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    // Find where to append or just push
    const trailblazer = data['www.instagram.com'] || [];
    // Just push it to the end
    trailblazer.push(newTask);
    data['www.instagram.com'] = trailblazer;
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    console.log(`✅ Appended task to ${filePath}`);
  }
}

appendTask('tasks.json');
appendTask('trailhead_tasks.json');
