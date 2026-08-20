const fs = require('fs');

const newTask = {
    id: "lex_customization_compact_layouts",
    title: "Customize Record Highlights with Compact Layouts",
    url: "https://trailhead.salesforce.com/content/learn/modules/lex_customization/lex_customization_compact_layouts",
    sequence: [
      {
        "phase": "Phase 1: Navigate",
        "action": "navigate",
        "url": "https://trailhead.salesforce.com/content/learn/modules/lex_customization/lex_customization_compact_layouts"
      },
      {
        "phase": "Phase 2: Implementation",
        "action": "execute_terminal",
        "command": "node solve_compact_layouts.js"
      },
      {
        "phase": "Phase 2: Implementation",
        "action": "wait",
        "timeout": 5000
      },
      {
        "phase": "Phase 3: Verification",
        "action": "retry_click",
        "selector": "button:has-text('Check Challenge'), button.check-challenge",
        "retries": 3
      },
      {
        "phase": "Phase 3: Verification",
        "action": "sleep",
        "timeout": 15000
      }
    ],
    badge: {
      text: "Part 3/7",
      color: "#06b6d4"
    },
    description: "Creates and assigns the Opportunity Compact Layout."
};

function appendToTasksJson() {
    const data = JSON.parse(fs.readFileSync('tasks.json', 'utf8'));
    data["trailhead.salesforce.com"].push(newTask);
    fs.writeFileSync('tasks.json', JSON.stringify(data, null, 2));
    console.log("Appended to tasks.json");
}

function appendToTrailheadTasks() {
    const data = JSON.parse(fs.readFileSync('trailhead_tasks.json', 'utf8'));
    data.push(newTask);
    fs.writeFileSync('trailhead_tasks.json', JSON.stringify(data, null, 2));
    console.log("Appended to trailhead_tasks.json");
}

appendToTasksJson();
appendToTrailheadTasks();
