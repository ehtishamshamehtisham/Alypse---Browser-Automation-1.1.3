const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');
console.log('Original size:', html.length, 'chars');
console.log('Original lines:', html.split('\n').length);

// The duplicate block starts at 158615 (second backend log bridge)
// The real backend log bridge is at 167222
// We need to cut from just before 158615 to just before 167222

// Find the exact start of the duplicate - it begins with a new <script> tag
// Let's find the </script> tag that closes the first (main) script block
// and then the <script> that opens the duplicate backend block

// The first backend bridge at 158615 is INSIDE the duplicate block
// The real backend bridge at 167222 is the correct one

// Strategy: Find the </script> just before the SECOND backend bridge,
// then keep everything up to right before the duplicate <script> starts,
// then join with the real backend bridge's <script> opening

// Find the <script> tag that opens the duplicate block (just before index 158615)
const dupBackendIdx = 158615;
// Go backwards from 158615 to find the opening <script>
const beforeDup = html.substring(0, dupBackendIdx);
const lastScriptOpen = beforeDup.lastIndexOf('\n    <script>\n');
console.log('Last <script> before duplicate:', lastScriptOpen);

// Now find what comes just before this <script> tag
const beforeScript = html.substring(lastScriptOpen - 10, lastScriptOpen + 20);
console.log('Context:', JSON.stringify(beforeScript));

// The clean cut: remove from lastScriptOpen to the real backend bridge's <script> opening
const realBridgeIdx = 167222;
const beforeRealBridge = html.substring(0, realBridgeIdx);
const realScriptOpen = beforeRealBridge.lastIndexOf('\n    <script>\n');
console.log('Real <script> for backend bridge:', realScriptOpen);

// Final assembly: keep up to lastScriptOpen, then append from realScriptOpen onwards
const cleanHtml = html.substring(0, lastScriptOpen) + html.substring(realScriptOpen);
console.log('Clean size:', cleanHtml.length, 'chars');
console.log('Clean lines:', cleanHtml.split('\n').length);

// Verify no more duplicates
const dupes = ['function collapseWidget', 'function showToast', 'function handleAuth'];
dupes.forEach(d => {
    const count = (cleanHtml.match(new RegExp(d, 'g')) || []).length;
    console.log(d, ':', count, 'occurrences (should be 1)');
});

fs.writeFileSync('public/index.html', cleanHtml);
console.log('\n✅ Duplicate removed and file saved!');
