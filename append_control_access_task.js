const fs = require('fs');

const newTask = {
    id: "lex_implementation_user_setup_mgmt_configure_user_access-hoc",
    title: "Control What Your Users Can Access",
    url: "https://trailhead.salesforce.com/content/learn/modules/lex_implementation_user_setup_mgmt/lex_implementation_user_setup_mgmt_configure_user_access-hoc",
    sequence: [
      {
        "phase": "Phase 1: Navigate",
        "action": "navigate",
        "url": "https://trailhead.salesforce.com/content/learn/modules/lex_implementation_user_setup_mgmt/lex_implementation_user_setup_mgmt_configure_user_access-hoc"
      },
      {
        "phase": "Phase 2: Implementation",
        "action": "execute_terminal",
        "command": "node solve_control_user_access.js"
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
      text: "Standalone",
      color: "#d946ef"
    },
    description: "Configures Object, Field, and Record Access permissions as per the Trailhead challenge."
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
