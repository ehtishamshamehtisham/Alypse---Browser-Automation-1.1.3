const fs = require('fs');
let c = fs.readFileSync('trailhead_tasks.json', 'utf8');

// The issue is a missing comma or duplicated retries without a comma.
// e.g. "timeout": 30000\n        "retries": 3000
// Also "retries": 3000\n        "retries": 3000
c = c.replace(/"retries": 3000\s*"retries": 3000/g, '"retries": 3000');
c = c.replace(/"timeout": 30000\s*"retries": 3000/g, '"timeout": 30000');

// Now let's find the last valid module "sales_admin_duplicate_management_unit_1"
// and truncate the file there, to remove all the duplicated junk
const searchStr = '"id": "sales_admin_duplicate_management_unit_1"';
const idx = c.indexOf(searchStr);
if (idx !== -1) {
    const endStr = '    }\n  }';
    let endIdx = c.indexOf(endStr, idx);
    
    if (endIdx !== -1) {
        c = c.substring(0, endIdx + endStr.length) + '\n]';
    }
}

try {
    const parsed = JSON.parse(c);
    console.log("Successfully parsed JSON. Count:", parsed.length);
    
    // Add event_monitoring_intro
    parsed.push({
        "id": "event_monitoring_intro",
        "title": "Get Started with Event Monitoring",
        "description": "Event Monitoring can be used for which of the following scenarios?",
        "url": "https://trailhead.salesforce.com/content/learn/modules/event_monitoring/event_monitoring_intro",
        "sequence": [
            {
            "phase": "Phase 1: Navigate",
            "action": "navigate",
            "url": "https://trailhead.salesforce.com/content/learn/modules/event_monitoring/event_monitoring_intro"
            },
            {
            "phase": "Phase 2: Answer Question 1 - B",
            "action": "retry_click",
            "selector": "label.option-label:has-text('Monitoring which IP addresses users are logging in from')",
            "retries": 3000
            },
            {
            "phase": "Phase 3: Answer Question 2 - A",
            "action": "retry_click",
            "selector": "label.option-label:has-text('Developer Edition')",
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
    });

    // Add event_monitoring_query
    parsed.push({
        "id": "event_monitoring_query",
        "title": "Query Event Log Files",
        "description": "Which step executes the EventLogFile query when using Developer Console?",
        "url": "https://trailhead.salesforce.com/content/learn/modules/event_monitoring/event_monitoring_query",
        "sequence": [
            {
            "phase": "Phase 1: Navigate",
            "action": "navigate",
            "url": "https://trailhead.salesforce.com/content/learn/modules/event_monitoring/event_monitoring_query"
            },
            {
            "phase": "Phase 2: Answer Question 1 - D",
            "action": "retry_click",
            "selector": "label.option-label:has-text('Execute')",
            "retries": 3000
            },
            {
            "phase": "Phase 3: Answer Question 2 - B",
            "action": "retry_click",
            "selector": "label.option-label:has-text('Access and download event log files.')",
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
    });

    fs.writeFileSync('trailhead_tasks.json', JSON.stringify(parsed, null, 2), 'utf8');
    console.log('Fixed and wrote trailhead_tasks.json');
} catch (e) {
    console.error("Still invalid JSON:", e.message);
    // Find where the error is roughly
    if (e.message.includes('position')) {
        const pos = parseInt(e.message.match(/position (\d+)/)[1]);
        console.log(c.substring(pos - 50, pos + 50));
    }
}
