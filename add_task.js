const fs = require('fs');

const newTask = {
  "id": "event_monitoring_download",
  "title": "Download and Visualize Event Log Files",
  "description": "Event log files are downloaded in which format?",
  "url": "https://trailhead.salesforce.com/content/learn/modules/event_monitoring/event_monitoring_download",
  "sequence": [
    {
      "phase": "Phase 1: Navigate",
      "action": "navigate",
      "url": "https://trailhead.salesforce.com/content/learn/modules/event_monitoring/event_monitoring_download"
    },
    {
      "phase": "Phase 2: Answer Question 1 - A",
      "action": "retry_click",
      "selector": "label.option-label:has-text('.csv')",
      "retries": 3000
    },
    {
      "phase": "Phase 3: Answer Question 2 - B",
      "action": "retry_click",
      "selector": "label.option-label:has-text('Scripts help you automate your downloads.')",
      "retries": 3000
    },
    {
      "phase": "Phase 4: Submit Quiz",
      "action": "retry_click",
      "selector": "th-tds-button:has-text('Check the Quiz to Earn 100 Points'), button:has-text('Check the Quiz to Earn 100 Points'), th-tds-button:has-text('Check the Quiz'), button:has-text('Check the Quiz')",
      "retries": 3000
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

try {
    const tasksContent = fs.readFileSync('tasks.json', 'utf8');
    const tasks = JSON.parse(tasksContent);
    
    if (tasks['trailhead.salesforce.com']) {
        // Remove if it exists
        tasks['trailhead.salesforce.com'] = tasks['trailhead.salesforce.com'].filter(t => t.id !== newTask.id);
        tasks['trailhead.salesforce.com'].push(newTask);
        
        fs.writeFileSync('tasks.json', JSON.stringify(tasks, null, 2), 'utf8');
        console.log(`Successfully added task to tasks.json`);
    } else {
        console.log(`Could not find trailhead.salesforce.com domain in tasks.json`);
    }
} catch(e) {
    console.error(`Error updating tasks.json:`, e.message);
}
