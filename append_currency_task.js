const fs = require('fs');

const newTask = {
    id: "trailhead_company_wide_org_settings_org_settings_currency",
    title: "Discover Multiple Currency Settings",
    url: "https://trailhead.salesforce.com/content/learn/modules/company_wide_org_settings/org_settings_currency",
    sequence: [
      {
        "phase": "Phase 1: Navigate",
        "action": "navigate",
        "url": "https://trailhead.salesforce.com/content/learn/modules/company_wide_org_settings/org_settings_currency"
      },
      {
        "phase": "Phase 2: Answer Quiz",
        "action": "click",
        "selector": "div.option-text:has-text('Activate the multicurrency option for your org.'), label.option-label:has-text('Activate the multicurrency option for your org.')"
      },
      {
        "phase": "Phase 2: Answer Quiz",
        "action": "click",
        "selector": "div.option-text:has-text('Manage dated exchange rates.'), label.option-label:has-text('Manage dated exchange rates.')"
      },
      {
        "phase": "Phase 3: Submit",
        "action": "click",
        "selector": "th-tds-button.footer-button, button:has-text('Check the Quiz to Earn 100 Points'), button:has-text('Check Quiz')"
      },
      {
        "phase": "Phase 4: Verify",
        "action": "wait_for",
        "selector": "text=Quiz Complete, text=100 Points, text=Challenge Complete",
        "timeout": 30000
      }
    ],
    badge: {
      text: "Part 2/2",
      color: "#3b82f6"
    },
    description: "Completes the quiz for Discover Multiple Currency Settings."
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
