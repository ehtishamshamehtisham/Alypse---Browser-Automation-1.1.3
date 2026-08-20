const fs = require('fs');
const data = fs.readFileSync('tasks.json', 'utf8');
const lines = data.split('\n');
console.log('tasks.json lines: ' + lines.length);
const data2 = fs.readFileSync('trailhead_tasks.json', 'utf8');
const lines2 = data2.split('\n');
console.log('trailhead_tasks.json lines: ' + lines2.length);
