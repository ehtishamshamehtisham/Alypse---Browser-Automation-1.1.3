const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(process.cwd(), 'afdx-pro-code-testdrive');
const TRIGGERS_DIR = path.join(REPO_DIR, 'force-app/main/default/triggers');

if (!fs.existsSync(TRIGGERS_DIR)) {
  fs.mkdirSync(TRIGGERS_DIR, { recursive: true });
}

const triggerPath = path.join(TRIGGERS_DIR, 'ClosedOpportunityTrigger.trigger');
const triggerMetaPath = path.join(TRIGGERS_DIR, 'ClosedOpportunityTrigger.trigger-meta.xml');

const triggerContent = `trigger ClosedOpportunityTrigger on Opportunity (after insert, after update) {
    List<Task> tasksToInsert = new List<Task>();
    for(Opportunity opp : Trigger.new) {
        if(opp.StageName == 'Closed Won') {
            tasksToInsert.add(new Task(
                Subject = 'Follow Up Test Task',
                WhatId = opp.Id
            ));
        }
    }
    if(tasksToInsert.size() > 0) {
        insert tasksToInsert;
    }
}`;

const triggerMetaContent = `<?xml version="1.0" encoding="UTF-8"?>
<ApexTrigger xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <status>Active</status>
</ApexTrigger>`;

fs.writeFileSync(triggerPath, triggerContent);
fs.writeFileSync(triggerMetaPath, triggerMetaContent);

console.log('📝 Creating ClosedOpportunityTrigger...');

console.log('🚀 Deploying metadata to the org...');
try {
  execSync('sf project deploy start -m ApexTrigger:ClosedOpportunityTrigger', { cwd: REPO_DIR, stdio: 'inherit' });
  console.log('✅ Successfully deployed ClosedOpportunityTrigger!');
} catch (e) {
  console.error('⚠️ Deployment failed:', e.message);
  process.exit(1);
}
