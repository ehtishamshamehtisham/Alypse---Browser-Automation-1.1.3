const fs = require('fs');

const newTask = {
  "id": "deliver-omnichannel-service",
  "title": "Deliver Intelligent Omni-Channel Service",
  "description": "How does Enhanced Omni-Channel remove the guesswork from case assignment?",
  "url": "https://trailhead.salesforce.com/content/learn/modules/service-cloud-platform-quick-look/deliver-omnichannel-service",
  "sequence": [
    {
      "phase": "Phase 1: Navigate",
      "action": "navigate",
      "url": "https://trailhead.salesforce.com/content/learn/modules/service-cloud-platform-quick-look/deliver-omnichannel-service"
    },
    {
      "phase": "Phase 2: Answer Question 1 - C",
      "action": "retry_click",
      "selector": "label.option-label:has-text('It assigns work items based on the skills needed to solve the issue.')",
      "retries": 3000
    },
    {
      "phase": "Phase 3: Answer Question 2 - C",
      "action": "retry_click",
      "selector": "label.option-label:has-text('The resolution rate and efficiency of autonomous AI agents')",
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

// Update trailhead_tasks.json (Array)
try {
    const thContent = fs.readFileSync('trailhead_tasks.json', 'utf8');
    const thTasks = JSON.parse(thContent);
    const filteredTh = thTasks.filter(t => t.id !== newTask.id);
    filteredTh.push(newTask);
    fs.writeFileSync('trailhead_tasks.json', JSON.stringify(filteredTh, null, 2), 'utf8');
    console.log(`Successfully added task to trailhead_tasks.json`);
} catch(e) {
    console.error(`Error updating trailhead_tasks.json:`, e.message);
}

// Update tasks.json (Object keyed by domain)
try {
    const tasksContent = fs.readFileSync('tasks.json', 'utf8');
    const tasks = JSON.parse(tasksContent);
    
    if (tasks['trailhead.salesforce.com']) {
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
