const fs = require('fs');

const tasksPath = 'tasks.json';
const data = JSON.parse(fs.readFileSync(tasksPath, 'utf8'));
const sfTasks = data['trailhead.salesforce.com'];

// Define a vibrant color palette for badges
const colors = [
  '#ef4444', // red
  '#f97316', // orange
  '#f59e0b', // amber
  '#84cc16', // lime
  '#22c55e', // green
  '#10b981', // emerald
  '#14b8a6', // teal
  '#06b6d4', // cyan
  '#0ea5e9', // sky
  '#3b82f6', // blue
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#d946ef', // fuchsia
  '#ec4899', // pink
  '#f43f5e'  // rose
];

// Helper to hash string to color
function getColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

// First, group tasks by module based on their URL
const moduleGroups = {};

sfTasks.forEach(task => {
  if (task.id === 'trailhead_login') {
     // Skip login task badge grouping
     task.badge = { text: "Authentication", color: "#64748b" }; // slate
     return;
  }
  
  const navAction = task.sequence.find(s => s.action === 'navigate');
  let url = navAction ? navAction.url : '';
  
  let match = url.match(/(?:modules|projects)\/([^\/]+)/);
  let moduleName = match ? match[1] : 'general';
  
  if (!moduleGroups[moduleName]) {
    moduleGroups[moduleName] = [];
  }
  moduleGroups[moduleName].push(task);
});

// Now assign parts
for (const [moduleName, tasks] of Object.entries(moduleGroups)) {
  const color = getColor(moduleName);
  const total = tasks.length;
  
  tasks.forEach((task, index) => {
    // Overwrite the badge completely
    if (total > 1) {
      task.badge = {
        text: `Part ${index + 1}/${total}`,
        color: color
      };
    } else {
      task.badge = {
        text: "Standalone",
        color: color // using the module color instead of gray!
      };
    }
  });
}

// Save tasks.json
fs.writeFileSync(tasksPath, JSON.stringify(data, null, 2));
console.log('Successfully assigned dynamic badges to tasks.json!');

// Also mirror to trailhead_tasks.json for migration
fs.writeFileSync('trailhead_tasks.json', JSON.stringify(sfTasks, null, 2));
console.log('Successfully mirrored to trailhead_tasks.json');
