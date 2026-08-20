const fs = require('fs');

const trailheadTasksFile = 'trailhead_tasks.json';
const tasksFile = 'tasks.json';

const newTask = {
    id: "solve_api_basics_rest",
    title: "Use REST API",
    description: "Create a New Account Record with REST API",
    url: "https://trailhead.salesforce.com/content/learn/modules/api_basics/api_basics_rest",
    sequence: [
      {
        phase: "Phase 1: Navigate to Trailhead",
        action: "navigate",
        url: "https://trailhead.salesforce.com/content/learn/modules/api_basics/api_basics_rest"
      },

      {
        phase: "Phase 4: Execute Automation Script",
        action: "execute_terminal",
        command: "node solve_api_basics_rest.js"
      },
      {
        phase: "Phase 5: Submit Challenge",
        action: "click",
        selector: "button:has-text('Verify step to earn 500 points'), button:has-text('Verify step to earn 100 points'), button:has-text('Check Challenge')"
      },
      {
        phase: "Phase 6: Verify Success",
        action: "wait_for",
        selector: "text=Step completed, text=500 Points, text=100 Points, text=Verified",
        timeout: 30000
      }
    ],
    badge: {
      text: "part 1/2",
      color: "#ec4899"
    }
};

function appendTask(filePath, domain) {
    let data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!data[domain]) {
        data[domain] = [];
    }
    const exists = data[domain].find(t => t.id === newTask.id);
    if (!exists) {
        data[domain].push(newTask);
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        console.log(`Added to ${filePath}`);
    } else {
        console.log(`Already exists in ${filePath}`);
    }
}

appendTask(trailheadTasksFile, "trailhead.salesforce.com");
appendTask(tasksFile, "trailhead.salesforce.com");
