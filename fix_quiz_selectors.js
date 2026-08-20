const fs = require('fs');
const path = require('path');

function fixTasks(tasks) {
  let changed = false;
  for (const task of tasks) {
    if (task.sequence) {
      for (const step of task.sequence) {
        // Fix Check Challenge selector
        if (step.phase && step.phase.includes('Submit Challenge')) {
          if (!step.selector.includes('Check the Quiz')) {
            step.selector = "th-tds-button:has-text('Check the Quiz'), " + step.selector;
            changed = true;
          }
        }
        
        // Fix Option selector (click label instead of div)
        if (step.phase && step.phase.includes('Answer Question')) {
          if (step.selector && step.selector.startsWith('div.option-text:has-text')) {
            step.selector = step.selector.replace('div.option-text:has-text', 'label.option-label:has-text');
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
