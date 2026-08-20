const fs = require('fs');

const newTask = {
    id: 'groundwork_approval_process',
    title: 'Lay the Groundwork for an Approval Process',
    description: 'Create a Folder and Email Templates, and Create Fields for approvers on the Position object.',
    url: 'https://trailhead.salesforce.com/content/learn/projects/automate-business-processes-recruiting-app/groundwork-approval-process',
    sequence: [
        {
            phase: 'Phase 1: Navigate to Challenge',
            action: 'navigate',
            url: 'https://trailhead.salesforce.com/content/learn/projects/automate-business-processes-recruiting-app/groundwork-approval-process'
        },
        {
            phase: 'Phase 2: Execute Automation Script',
            action: 'execute_terminal',
            command: 'node solve_groundwork_approval_process.js'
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
        text: 'part 2/5',
        color: '#f59e0b'
    }
};

['tasks.json', 'trailhead_tasks.json'].forEach(filename => {
    if (fs.existsSync(filename)) {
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
    }
});
