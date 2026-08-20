const fs = require('fs');
const path = 'C:\\\\Users\\\\Mohammad Ehtisham\\\\OneDrive\\\\Desktop\\\\browser-agent\\\\tasks.json';
let data = JSON.parse(fs.readFileSync(path, 'utf8'));

let targetTask = null;
for (const domain in data) {
  const t = data[domain].find(t => t.id === 'trailhead_get_started_with_agentforce_dx');
  if (t) {
    targetTask = t;
    break;
  }
}

if (!targetTask) {
  console.error("Task not found!");
  process.exit(1);
}

const navSteps = [
  {
    "action": "navigate",
    "url": "https://trailhead.salesforce.com/content/learn/projects/create-an-agent-using-pro-code-tools/get-started-with-agentforce-dx?trailmix_creator_id=srebello7&trailmix_slug=salesforce-platform-developer"
  },
  {
    "action": "retry_click",
    "selector": "th-tds-button-link:has-text('Launch') a, a[href*='/launch_org/'], button:has-text('Launch')",
    "retries": 3
  },
  {
    "action": "wait_for_new_tab"
  },
  {
    "action": "sleep",
    "duration": 20000
  },
  {
    "action": "wait_for",
    "selector": "div.setupGear, button[title='Setup']",
    "timeout": 30000
  },
  {
    "action": "retry_click",
    "selector": "div.setupGear, button[title='Setup']",
    "retries": 3
  },
  {
    "action": "sleep",
    "duration": 4000
  },
  {
    "action": "retry_click",
    "selector": "a#related_setup_app_home, li#related_setup_app_home a, a[role='menuitem']:has-text('Setup')",
    "retries": 3
  },
  {
    "action": "wait_for_new_tab"
  },
  {
    "action": "sleep",
    "duration": 8000
  }
];

// Helper to inject nav steps at the beginning of a phase
function injectNav(phaseName) {
  let newSequence = [];
  let injected = false;
  for (let i = 0; i < targetTask.sequence.length; i++) {
    const step = targetTask.sequence[i];
    if (step.phase === phaseName && !injected) {
      // Inject nav steps here
      navSteps.forEach(navStep => {
        newSequence.push({ ...navStep, phase: phaseName });
      });
      injected = true;
    }
    newSequence.push(step);
  }
  targetTask.sequence = newSequence;
}

// Inject for Phase 3, 4, 5
injectNav('Phase 3: Turn on Einstein');
injectNav('Phase 4: Turn on Einstein Bots');
injectNav('Phase 5: Turn on Agentforce');

fs.writeFileSync(path, JSON.stringify(data, null, 2));
console.log('Successfully injected common navigation steps into Phase 3, 4, and 5.');
