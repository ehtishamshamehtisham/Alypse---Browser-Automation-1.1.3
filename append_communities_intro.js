const fs = require('fs');

const newTask = {
    "id": "communities_intro_to_community_cloud",
    "title": "Get Started with Experience Cloud",
    "description": "Experience Cloud Basics - Get Started with Experience Cloud",
    "url": "https://trailhead.salesforce.com/content/learn/modules/community_cloud_basics/communities_intro_to_community_cloud",
    "sequence": [
        {
            "phase": "Phase 1: Navigate",
            "action": "navigate",
            "url": "https://trailhead.salesforce.com/content/learn/modules/community_cloud_basics/communities_intro_to_community_cloud"
        },
        {
            "phase": "Phase 2: Answer Question 1",
            "action": "retry_click",
            "selector": "label.option-label:has-text('A and C')",
            "retries": 3
        },
        {
            "phase": "Phase 3: Answer Question 2",
            "action": "retry_click",
            "selector": "label.option-label:has-text('Integrated data')",
            "retries": 3
        },
        {
            "phase": "Phase 4: Submit Quiz",
            "action": "retry_click",
            "selector": "th-tds-button:has-text('Check the Quiz to Earn 100 Points'), button:has-text('Check the Quiz to Earn 100 Points'), th-tds-button:has-text('Check the Quiz'), button:has-text('Check the Quiz')",
            "retries": 3
        },
        {
            "phase": "Phase 5: Verify Success",
            "action": "wait_for",
            "selector": "text=100 Points, text=Quiz Complete, text=Points",
            "timeout": 30000
        }
    ],
    "badge": {
        "text": "Standalone",
        "color": "#9ca3af"
    }
};

function addTaskToTasksJson() {
    const filePath = 'tasks.json';
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const ts = data["trailhead.salesforce.com"];
    if (ts && !ts.some(t => t.id === newTask.id)) {
        ts.push(newTask);
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        console.log(`\u2705 Appended task to ${filePath}`);
    } else {
        console.log(`\u26a0\ufe0f Task already exists in ${filePath}`);
    }
}

function addTaskToTrailheadTasks() {
    const filePath = 'trailhead_tasks.json';
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!data.some(t => t.id === newTask.id)) {
        data.push(newTask);
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        console.log(`\u2705 Appended task to ${filePath}`);
    } else {
        console.log(`\u26a0\ufe0f Task already exists in ${filePath}`);
    }
}

addTaskToTasksJson();
addTaskToTrailheadTasks();
