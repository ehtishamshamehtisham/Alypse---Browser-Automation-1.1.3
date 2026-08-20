const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

// The duplicate block starts right after "// Initialization\n        checkAuthStatus();\n    </script>" 
// which appears at the FIRST occurrence (the real one), followed by the duplicate script block
// We need to find the SECOND </script> that closes the main app script, then remove everything
// between it and where the backend log bridge starts the second time

// Strategy: Find the first "// Initialization\n        checkAuthStatus();\n    </script>"
// then find the next occurrence of the same pattern (from the duplicate)
// and remove everything between them

const marker1 = '        // Initialization\n        checkAuthStatus();\n    </script>';
const firstIdx = html.indexOf(marker1);
const secondIdx = html.indexOf(marker1, firstIdx + 1);

console.log('First marker at:', firstIdx);
console.log('Second marker at:', secondIdx);

if (secondIdx !== -1) {
    // Remove from right after first marker to right before second marker's end
    // i.e., remove the entire duplicate block that comes between the two markers
    const keep_start = html.substring(0, firstIdx + marker1.length);
    const keep_end = html.substring(secondIdx + marker1.length);
    html = keep_start + keep_end;
    console.log('Duplicate removed! New length:', html.length);
    fs.writeFileSync('public/index.html', html);
    console.log('Saved successfully!');
} else {
    console.log('No duplicate found, file may already be clean.');
}
