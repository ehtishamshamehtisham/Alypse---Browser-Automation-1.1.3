const fs = require('fs');

const newTask = {
    id: "accounts_contacts_lightning_experience_understand-account-and-contact-relationships-lightning",
    title: "Understand Account and Contact Relationships",
    url: "https://trailhead.salesforce.com/content/learn/modules/accounts_contacts_lightning_experience/understand-account-and-contact-relationships-lightning",
    sequence: [
      {
        "phase": "Phase 1: Navigate",
        "action": "navigate",
        "url": "https://trailhead.salesforce.com/content/learn/modules/accounts_contacts_lightning_experience/understand-account-and-contact-relationships-lightning"
      },
      {
        "phase": "Phase 2: Answer Quiz",
        "action": "click",
        "selector": "div.option-text:has-text('Direct and indirect'), label.option-label:has-text('Direct and indirect')"
      },
      {
        "phase": "Phase 2: Answer Quiz",
        "action": "click",
        "selector": "div.option-text:has-text('Add a Parent Account to the account\\'s record.'), label.option-label:has-text('Add a Parent Account to the account\\'s record.')"
      },
      {
        "phase": "Phase 2: Answer Quiz",
        "action": "click",
        "selector": "div.option-text:has-text('Coworkers you usually work with on your accounts'), label.option-label:has-text('Coworkers you usually work with on your accounts')"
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
      color: "#f59e0b"
    },
    description: "Completes the quiz on Account and Contact relationships."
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
