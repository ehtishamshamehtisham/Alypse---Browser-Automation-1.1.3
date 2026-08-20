const fs = require('fs');

const thPath = 'trailhead_tasks.json';
let thData = JSON.parse(fs.readFileSync(thPath, 'utf8'));
if (Array.isArray(thData)) {
    thData = thData.filter(t => t.id !== 'trailhead_agentexchange_app_strategy_determine_edition');
}
fs.writeFileSync(thPath, JSON.stringify(thData, null, 2), 'utf8');

console.log('Removed from trailhead_tasks.json to strictly use tasks.json');
