const fs = require('fs');

const targetId = "trailhead_company_wide_org_settings_org_settings_regional";
const navStep = {
    "phase": "Phase 1: Navigate",
    "action": "navigate",
    "url": "https://trailhead.salesforce.com/content/learn/modules/company_wide_org_settings/org_settings_regional"
};

function fixTaskInArray(tasksArray, filePath) {
    const task = tasksArray.find(t => t.id === targetId);
    if (task) {
        if (!task.sequence.some(s => s.action === 'navigate')) {
            task.sequence.unshift(navStep);
            console.log(`✅ Added navigate step in ${filePath}`);
            return true;
        } else {
            console.log(`⚠️ Navigate step already exists in ${filePath}`);
        }
    }
    return false;
}

function fixTasksJson() {
    const filePath = 'tasks.json';
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (data["trailhead.salesforce.com"]) {
        if (fixTaskInArray(data["trailhead.salesforce.com"], filePath)) {
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        }
    }
}

function fixTrailheadTasks() {
    const filePath = 'trailhead_tasks.json';
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (fixTaskInArray(data, filePath)) {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    }
}

fixTasksJson();
fixTrailheadTasks();
