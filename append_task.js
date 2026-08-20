const fs = require('fs');

const newTask = {
    "id": "trailhead_company_wide_org_settings_org_settings_regional",
    "title": "Learn About Regional Settings",
    "url": "https://trailhead.salesforce.com/content/learn/modules/company_wide_org_settings/org_settings_regional",
    "sequence": [
        {
            "phase": "Phase 1: Implementation",
            "action": "execute_terminal",
            "command": "node solve_regional_settings.js"
        },
        {
            "phase": "Phase 1: Implementation",
            "action": "wait",
            "timeout": 5000
        },
        {
            "phase": "Phase 2: Verification",
            "action": "retry_click",
            "selector": "button:has-text('Check Challenge'), button.check-challenge",
            "retries": 3
        },
        {
            "phase": "Phase 2: Verification",
            "action": "sleep",
            "timeout": 10000
        }
    ],
    "badge": {
        "text": "Part 1/2",
        "color": "#3b82f6"
    },
    "description": "Updates the company address, fiscal year, and time zones according to the Trailhead requirements."
};

function addTaskToTasksJson() {
    const filePath = 'tasks.json';
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const ts = data["trailhead.salesforce.com"];
    if (ts && !ts.some(t => t.id === newTask.id)) {
        ts.push(newTask);
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        console.log(`✅ Appended task to ${filePath}`);
    } else {
        console.log(`⚠️ Task already exists in ${filePath}`);
    }
}

function addTaskToTrailheadTasks() {
    const filePath = 'trailhead_tasks.json';
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!data.some(t => t.id === newTask.id)) {
        data.push(newTask);
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        console.log(`✅ Appended task to ${filePath}`);
    } else {
        console.log(`⚠️ Task already exists in ${filePath}`);
    }
}

addTaskToTasksJson();
addTaskToTrailheadTasks();
