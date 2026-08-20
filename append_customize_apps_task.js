const fs = require('fs');

const newTask = {
    id: "lex_customization_apps",
    title: "Create and Customize Agentforce 360 Platform Apps",
    url: "https://trailhead.salesforce.com/content/learn/modules/lex_customization/lex_customization_apps",
    sequence: [
      {
        "phase": "Phase 1: Navigate",
        "action": "navigate",
        "url": "https://trailhead.salesforce.com/content/learn/modules/lex_customization/lex_customization_apps"
      },
      {
        "phase": "Phase 2: Answer Quiz",
        "action": "click",
        "selector": "div.option-text:has-text('All of the above'), label.option-label:has-text('All of the above')"
      },
      {
        "phase": "Phase 2: Answer Quiz",
        "action": "click",
        "selector": "div.option-text:has-text('Web tabs, standard and custom objects, and utility features like Lightning Voice'), label.option-label:has-text('Web tabs, standard and custom objects, and utility features like Lightning Voice')"
      },
      {
        "phase": "Phase 2: Answer Quiz",
        "action": "click",
        "selector": "div.option-text:has-text('Put the highest priority objects and tabs first in the navigation menu.'), label.option-label:has-text('Put the highest priority objects and tabs first in the navigation menu.')"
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
      text: "Standalone",
      color: "#d946ef"
    },
    description: "Completes the quiz on Lightning apps."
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
