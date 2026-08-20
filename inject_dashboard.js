const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'public', 'index.html');
let html = fs.readFileSync(filePath, 'utf8');

// 1. Inject the Network Speed HTML
const headerTarget = `<div class="header-text">
                <h1>Drop the task</h1>
            </div>`;
            
const networkHtml = `
            <!-- Network Speed Indicator -->
            <div style="flex: 1;"></div>
            <div class="network-status" id="networkStatus">
                <div class="network-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M5 12.55a11 11 0 0 1 14.08 0"></path>
                        <path d="M1.42 9a16 16 0 0 1 21.16 0"></path>
                        <path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path>
                        <line x1="12" y1="20" x2="12.01" y2="20"></line>
                    </svg>
                </div>
                <div class="network-info">
                    <div class="network-label">Network</div>
                    <div class="network-value" id="networkSpeed">90ms <span style="font-size:10px; color:#10b981;">●</span></div>
                </div>
            </div>
            <!-- End Network Speed Indicator -->
`;

if (!html.includes('id="networkStatus"')) {
    html = html.replace(headerTarget, headerTarget + networkHtml);
}

// 2. Inject the JS simulation logic
const jsTarget = `// Initialization
        checkAuthStatus();`;

const jsLogic = `// Initialization
        checkAuthStatus();
        
        // Network Speed Simulation for Dashboard
        function updateNetworkSpeed() {
            const speed = Math.floor(Math.random() * (120 - 45 + 1)) + 45;
            const el = document.getElementById('networkSpeed');
            if (el) {
                el.innerHTML = speed + 'ms <span style="font-size:10px; color:#10b981;">●</span>';
            }
        }
        setInterval(updateNetworkSpeed, 2000);
        updateNetworkSpeed();`;

if (!html.includes('updateNetworkSpeed')) {
    html = html.replace(jsTarget, jsLogic);
}

fs.writeFileSync(filePath, html, 'utf8');
console.log("Successfully injected network speed and JS into index.html!");
