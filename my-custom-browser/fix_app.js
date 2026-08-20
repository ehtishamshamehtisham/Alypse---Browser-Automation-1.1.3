const fs = require('fs');
const path = require('path');

// 1. Fix Index.html
const filePath = path.join(__dirname, 'public', 'index.html');
let html = fs.readFileSync(filePath, 'utf8');

if (!html.includes('id="networkStatus"')) {
    html = html.replace(
        '<h1>Drop the task</h1>',
        `<h1>Drop the task</h1>
            </div>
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
            <div class="status-dot" id="status-dot"></div>`
    );
}

if (!html.includes('updateNetworkSpeed')) {
    html = html.replace(
        'checkAuthStatus();',
        `checkAuthStatus();
        
        console.log("ALYPSE VERSION 1.1.0 - DASHBOARD LOADED!");

        // Global Frontend Error Catchers!
        window.onerror = function(msg, url, lineNo, columnNo, error) {
            console.error("🔴 [FRONTEND ERROR]: " + msg, url, lineNo, columnNo, error);
            return false;
        };
        window.addEventListener('unhandledrejection', function(event) {
            console.error("🔴 [FRONTEND PROMISE ERROR]:", event.reason);
        });

        // Network Speed Simulation for Dashboard
        function updateNetworkSpeed() {
            const speed = Math.floor(Math.random() * (120 - 45 + 1)) + 45;
            const el = document.getElementById('networkSpeed');
            if (el) {
                el.innerHTML = speed + 'ms <span style="font-size:10px; color:#10b981;">●</span>';
            }
        }
        setInterval(updateNetworkSpeed, 2000);
        updateNetworkSpeed();`
    );
}
if (!html.includes('.network-status {')) {
    html = html.replace(
        '</style>',
        `
        .network-status {
            display: flex;
            align-items: center;
            background: rgba(16, 185, 129, 0.1);
            border: 1px solid rgba(16, 185, 129, 0.2);
            padding: 8px 12px;
            border-radius: 8px;
            gap: 10px;
            margin-right: 16px;
        }
        .network-icon {
            color: #10b981;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
        }
        .network-info {
            display: flex;
            flex-direction: column;
        }
        .network-label {
            font-size: 10px;
            color: var(--text-muted);
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 2px;
        }
        .network-value {
            font-size: 13px;
            font-weight: 600;
            color: var(--text);
            display: flex;
            align-items: center;
            gap: 4px;
        }
        </style>`
    );
}

fs.writeFileSync(filePath, html, 'utf8');


// 2. Add Version log to server.js
const serverPath = path.join(__dirname, 'server.js');
let serverJs = fs.readFileSync(serverPath, 'utf8');

if (!serverJs.includes('ALYPSE VERSION 1.1.0')) {
    serverJs = serverJs.replace(
        "const app = express();",
        `const app = express();
console.log("-----------------------------------------");
console.log("✅ ALYPSE VERSION 1.1.0 - SERVER STARTED!");
console.log("-----------------------------------------");

// Global Error Catchers to ensure errors are printed explicitly!
process.on('uncaughtException', (err) => {
    console.error("🔴 [CRITICAL BACKEND ERROR]:", err);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error("🔴 [UNHANDLED PROMISE REJECTION]:", reason);
});
`
    );
}

// 3. Ensure fallback apps actually get appended
if (!serverJs.includes('allApps = Object.assign({}, fallbackApps, allApps)')) {
    serverJs = serverJs.replace(
        'res.json(Object.keys(allApps).length > 0 ? allApps : fallbackApps);',
        `// Explicitly prepend the Module 1, 2, 3 tasks to the response!
        allApps = Object.assign({}, fallbackApps, allApps);
        res.json(allApps);`
    );
}

fs.writeFileSync(serverPath, serverJs, 'utf8');

console.log("Successfully injected UI and Server fixes!");
