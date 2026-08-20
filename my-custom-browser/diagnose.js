const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');
console.log('Original size:', html.length, 'chars');

// The duplicate starts right after the first "// Initialization\n        checkAuthStatus();\n    </script>\n    <script>"
// which is the first script closing tag before the backend log bridge

// Find the FIRST "// Initialization\n        checkAuthStatus();" (at ~158566)
// The first one at 150661 is inside expandWidget function (part of "checkAuthStatus()")
// The real "// Initialization" marker is different

const initMarker = '        // Initialization\n        checkAuthStatus();\n    </script>\n    <script>\n        // --- BACKEND LOG BRIDGE ---';
const firstInit = html.indexOf(initMarker);
console.log('First init+backend marker:', firstInit);

if (firstInit !== -1) {
    // Everything from after this should be:
    // backend log bridge, then our refresh+speed script, then </body></html>
    // But instead there's a huge duplicate block inserted before the backend log bridge
    // Let's find where the duplicate was inserted

    // The duplicate starts with "\n        function collapseWidget" after the first real Initialization call
    // which is at char position 150661
    // The first "// Initialization" that closes the main script is at 158566
    // But we also have one at 150661 (inside expandWidget).
    // Let's find the actual script closing sequence

    const scriptCloseSeq = '        // Initialization\n        checkAuthStatus();\n    </script>';
    const allOccurrences = [];
    let pos = 0;
    while (true) {
        const idx = html.indexOf(scriptCloseSeq, pos);
        if (idx === -1) break;
        allOccurrences.push(idx);
        pos = idx + 1;
    }
    console.log('Script close sequence occurrences:', allOccurrences);
}

// Alternative approach: find the pattern unique to where duplicate starts
// The duplicate block begins right after the first "// --- BACKEND LOG BRIDGE ---" section ends
// Find the backend log bridge and then the refresh script

const backendBridge = '        // --- BACKEND LOG BRIDGE ---';
const allBridges = [];
let pos2 = 0;
while (true) {
    const idx = html.indexOf(backendBridge, pos2);
    if (idx === -1) break;
    allBridges.push(idx);
    pos2 = idx + 1;
}
console.log('Backend log bridge occurrences:', allBridges);

// Find "// ===== REFRESH BUTTON =====" occurrences
const refreshMarker = '        // ===== REFRESH BUTTON =====';
const allRefresh = [];
let pos3 = 0;
while (true) {
    const idx = html.indexOf(refreshMarker, pos3);
    if (idx === -1) break;
    allRefresh.push(idx);
    pos3 = idx + 1;
}
console.log('Refresh marker occurrences:', allRefresh);
