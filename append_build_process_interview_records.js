const fs = require('fs');

const newTask = {
    id: 'build_process_interview_records',
    title: 'Build an Automation for Creating Interviewer Records',
    description: 'Deactivate a validation rule, create a flow to automate Interviewer records, and create a user.',
    url: 'https://trailhead.salesforce.com/content/learn/projects/automate-business-processes-recruiting-app/build-process-interview-records',
    sequence: [
        {
            phase: 'Phase 1: Navigate to Challenge',
            action: 'navigate',
            url: 'https://trailhead.salesforce.com/content/learn/projects/automate-business-processes-recruiting-app/build-process-interview-records'
        },
        {
            phase: 'Phase 2: Execute Automation Script',
            action: 'execute_terminal',
            command: 'node solve_build_process_interview_records.js'
        },
        {
            phase: 'Phase 3: Submit Challenge',
            action: 'retry_click',
            selector: "button:has-text('Verify step to earn 100 points'), button:has-text('Check Challenge')",
            retries: 3
        },
        {
            phase: 'Phase 4: Verify Success',
            action: 'wait_for',
            selector: 'text=Step completed, text=100 Points, text=Verified',
            timeout: 30000
        }
    ],
    badge: {
        text: 'part 1/5',
        color: '#f59e0b' // Random color as requested
    }
};

['tasks.json', 'trailhead_tasks.json'].forEach(filename => {
    let rawData = JSON.parse(fs.readFileSync(filename, 'utf-8'));
    let dataArray = Array.isArray(rawData) ? rawData : rawData['trailhead.salesforce.com'];
    
    // Ensure we don't add duplicates
    dataArray = dataArray.filter(t => t.id !== newTask.id);
    dataArray.push(newTask);
    
    if (Array.isArray(rawData)) {
        rawData = dataArray;
    } else {
        rawData['trailhead.salesforce.com'] = dataArray;
    }
    
    fs.writeFileSync(filename, JSON.stringify(rawData, null, 2));
    console.log(`Updated ${filename}`);
});
