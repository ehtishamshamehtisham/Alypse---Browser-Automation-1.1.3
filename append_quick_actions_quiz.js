const fs = require('fs');

const newTask = {
    id: "lex_customization_actions",
    title: "Empower Your Users with Quick Actions",
    url: "https://trailhead.salesforce.com/content/learn/modules/lex_customization/lex_customization_actions",
    sequence: [
      {
        "phase": "Phase 1: Navigate",
        "action": "navigate",
        "url": "https://trailhead.salesforce.com/content/learn/modules/lex_customization/lex_customization_actions"
      },
      {
        "phase": "Phase 2: Wait for Page",
        "action": "wait_for",
        "selector": "text=How do custom actions help your users",
        "timeout": 30000
      },
      {
        "phase": "Phase 2: Answer Q1",
        "action": "retry_click",
        "selector": "div.option-text:has-text('B and C'), label.option-label:has-text('B and C')",
        "retries": 3
      },
      {
        "phase": "Phase 2: Answer Q2",
        "action": "retry_click",
        "selector": "div.option-text:has-text(\"Object-specific actions have automatic relationships to other records, and global actions don't.\"), label.option-label:has-text(\"Object-specific actions have automatic relationships to other records, and global actions don't.\")",
        "retries": 3
      },
      {
        "phase": "Phase 3: Verification",
        "action": "retry_click",
        "selector": "button:has-text('Check Quiz'), button:has-text('Check Challenge'), button.check-challenge",
        "retries": 3
      },
      {
        "phase": "Phase 3: Verification",
        "action": "sleep",
        "timeout": 15000
      }
    ],
    badge: {
      text: "Part 6/7",
      color: "#06b6d4"
    },
    description: "Completes the quiz for Empower Your Users with Quick Actions."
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
