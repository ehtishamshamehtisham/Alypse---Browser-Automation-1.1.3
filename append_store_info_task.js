const fs = require('fs');

const newTask = {
    id: "accounts_contacts_lightning_experience_accounts-and-contacts-lightning",
    title: "Store Information About Your Customers",
    url: "https://trailhead.salesforce.com/content/learn/modules/accounts_contacts_lightning_experience/accounts-and-contacts-lightning",
    sequence: [
      {
        "phase": "Phase 1: Navigate",
        "action": "navigate",
        "url": "https://trailhead.salesforce.com/content/learn/modules/accounts_contacts_lightning_experience/accounts-and-contacts-lightning"
      },
      {
        "phase": "Phase 2: Implementation",
        "action": "execute_terminal",
        "command": "node solve_store_info_customers.js"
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
      text: "Part 1/2",
      color: "#8b5cf6"
    },
    description: "Creates the Get Cloudy account and adds contacts Alan Johnson, Leung Chan, and Maria Clifton."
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
