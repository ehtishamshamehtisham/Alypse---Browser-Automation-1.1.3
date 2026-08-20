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

// 1. Append to tasks.json (Object keyed by domain)
let tasksData = JSON.parse(fs.readFileSync(tasksFile, 'utf8'));
if (!tasksData["trailhead.salesforce.com"]) {
    tasksData["trailhead.salesforce.com"] = [];
}
if (!tasksData["trailhead.salesforce.com"].find(t => t.id === newTask.id)) {
    tasksData["trailhead.salesforce.com"].push(newTask);
    fs.writeFileSync(tasksFile, JSON.stringify(tasksData, null, 2));
    console.log('Added to tasks.json');
}

// 2. Append to trailhead_tasks.json (Flat Array)
let thData = JSON.parse(fs.readFileSync(trailheadTasksFile, 'utf8'));
if (Array.isArray(thData)) {
    if (!thData.find(t => t.id === newTask.id)) {
        thData.push(newTask);
        fs.writeFileSync(trailheadTasksFile, JSON.stringify(thData, null, 2));
        console.log('Added to trailhead_tasks.json');
    }
}
