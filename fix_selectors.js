const fs = require('fs');
const path = require('path');

function fixTasks(tasks) {
  let changed = false;
  for (const task of tasks) {
    if (task.sequence) {
      for (const step of task.sequence) {
        if (step.phase && step.phase.includes('Answer Question')) {
          if (step.action === 'click' && step.selector.startsWith('text=')) {
            const answerText = step.selector.substring(5);
            step.action = 'retry_click';
            step.selector = `div.option-text:has-text("${answerText}")`;
            changed = true;
          }
        }
      }
    }
  }
  return changed;
}

function fixFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  let data = JSON.parse(content);
  let changed = false;

  if (Array.isArray(data)) {
    changed = fixTasks(data);
  } else {
    // Assuming object with domains as keys
    for (const key of Object.keys(data)) {
      if (Array.isArray(data[key])) {
        if (fixTasks(data[key])) {
          changed = true;
        }
      }
    }
  }

  if (changed) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    console.log(`Updated ${filePath}`);
  } else {
    console.log(`No changes needed in ${filePath}`);
  }
}

fixFile(path.join(__dirname, 'tasks.json'));
fixFile(path.join(__dirname, 'trailhead_tasks.json'));
