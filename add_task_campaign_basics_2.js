const fs = require('fs');

const newTask = {
  "id": "campaigns_basics_unit_2",
  "title": "Organize Campaigns",
  "description": "Name two campaign record fields that roll up to a parent campaign.",
  "url": "https://trailhead.salesforce.com/content/learn/modules/campaign_basics/campaigns_basics_unit_2",
  "sequence": [
    {
      "phase": "Phase 1: Navigate",
      "action": "navigate",
      "url": "https://trailhead.salesforce.com/content/learn/modules/campaign_basics/campaigns_basics_unit_2"
    },
    {
      "phase": "Phase 2: Answer Question 1 - D",
      "action": "retry_click",
      "selector": "label.option-label:has-text('Responses and converted leads')",
      "retries": 3000
    },
    {
      "phase": "Phase 3: Answer Question 2 - B",
      "action": "retry_click",
      "selector": "label.option-label:has-text('3')",
      "retries": 3000
    },
    {
      "phase": "Phase 4: Answer Question 3 - B",
      "action": "retry_click",
      "selector": "label.option-label:has-text('Enter a campaign name in the Parent Campaign field on a campaign record.')",
      "retries": 3000
    },
    {
      "phase": "Phase 5: Answer Question 4 - C",
      "action": "retry_click",
      "selector": "label.option-label:has-text('Track different details for different kinds of campaigns.')",
      "retries": 3000
    },
    {
      "phase": "Phase 6: Submit Quiz",
      "action": "retry_click",
      "selector": "th-tds-button:has-text('Check the Quiz to Earn 100 Points'), button:has-text('Check the Quiz to Earn 100 Points'), th-tds-button:has-text('Check the Quiz'), button:has-text('Check the Quiz')",
      "retries": 3000
    },
    {
      "phase": "Phase 7: Verify Success",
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
