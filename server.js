const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { exec } = require('child_process');
const axios = require('axios');
const { runAutonomousAgent, runDirectAutomation, runGoogleLogin, readLastEmail } = require('./agent-logic');
const { getAuthUrl, getTokens } = require('./google-auth');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));

// Explicitly serve index.html for the root route (fixes ASAR express.static bug)
app.get('/', (req, res) => {
    try {
        const html = require('fs').readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
        res.send(html);
    } catch (e) {
        res.send("Cannot load index.html from ASAR: " + e.message);
    }
});

// Explicitly serve static script just in case express.static fails
app.get('/script_extract.js', (req, res) => {
    try {
        const js = require('fs').readFileSync(path.join(__dirname, 'public', 'script_extract.js'), 'utf8');
        res.setHeader('Content-Type', 'application/javascript');
        res.send(js);
    } catch (e) {
        res.status(404).send("Not found");
    }
});

// SPA fallback for all other non-API routes (Express 5.x fix)
app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    if (req.url.startsWith('/api') || req.url.startsWith('/socket.io')) return next();
    try {
        const html = require('fs').readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
        res.send(html);
    } catch (e) {
        res.send("Cannot load index.html from ASAR: " + e.message);
    }
});

app.use(express.json());

const fs = require('fs');
const { machineIdSync } = require('node-machine-id');

// --- PERMANENT DNS FIX FOR ESERVFAIL ---
const dns = require('dns');
try {
    // Force Node.js to use Google and Cloudflare DNS to bypass broken ISP SRV lookups
    dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
    console.log("[SYSTEM] Custom DNS servers configured (8.8.8.8, 1.1.1.1) to prevent ESERVFAIL.");
} catch(e) {
    console.error("[SYSTEM] Failed to set custom DNS:", e);
}
// ---------------------------------------

// --- BACKEND LOG INTERCEPTOR ---
global.backendLogs = [];
const origLog = console.log;
const origErr = console.error;
console.log = (...args) => { origLog(...args); global.backendLogs.push({type: 'log', msg: args.join(' ')}); if(global.backendLogs.length > 200) global.backendLogs.shift(); };
console.error = (...args) => { origErr(...args); global.backendLogs.push({type: 'error', msg: args.join(' ')}); if(global.backendLogs.length > 200) global.backendLogs.shift(); };

app.get('/api/logs', (req, res) => {
    res.json(global.backendLogs);
});
// -------------------------------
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

require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://mdehtisham2023_db_user:hTAZZxe0aghML1pT@cluster0.pccvw6o.mongodb.net/alypse?retryWrites=true&w=majority&appName=Cluster0';
console.log(`[MongoDB] Attempting to connect to: ${MONGODB_URI}`);
mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('✅ [MongoDB] Successfully Connected to MongoDB Vault'))
    .catch(err => {
        console.error('❌ [MongoDB] Connection Error!');
        console.error('❌ [MongoDB] Error Details:', err.message || err);
        if (err.message && err.message.includes('ESERVFAIL')) {
            console.error('❌ [MongoDB] Critical DNS Failure: Your internet or ISP is blocking the MongoDB Atlas DNS. It cannot resolve the cluster address.');
        }
    });

const ConfigSchema = new mongoose.Schema({ type: String, data: mongoose.Schema.Types.Mixed });
const UserSchema = new mongoose.Schema({ name: String, email: String, password: String });
const ConfigModel = mongoose.model('Config', ConfigSchema);
const UserModel = mongoose.model('User', UserSchema);

const QUOTA_FILE = './machine-quota.json';
const USERS_FILE = './users.json';
const FREE_TIER_LIMIT = 5;

// AUTH ENDPOINT
app.post('/api/auth', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
    
    // Fallback to local users.json if MongoDB is not connected
    const fallbackAuth = () => {
        try {
            const path = require('path');
            const os = require('os');
            // Store users.json in the user's home directory so it persists across updates and works in the packaged app
            const userDataDir = path.join(os.homedir(), '.alypse_auth');
            if (!fs.existsSync(userDataDir)) fs.mkdirSync(userDataDir, { recursive: true });
            
            const usersFile = path.join(userDataDir, 'users.json');
            if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, '[]');
            
            const users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
            const existingUser = users.find(u => u.email === email);
            if (existingUser) {
                if (existingUser.password !== password) return res.status(401).json({ error: 'Incorrect password' });
                return res.json({ success: true, message: 'Logged in locally' });
            } else {
                users.push({ name, email, password });
                fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
                return res.json({ success: true, message: 'Local account created' });
            }
        } catch (e) {
            console.error("Local DB Error:", e);
            return res.status(500).json({ error: 'Local database error' });
        }
    };

    if (mongoose.connection.readyState !== 1) {
        return fallbackAuth();
    }
    
    try {
        let existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            if (existingUser.password !== password) {
                return res.status(401).json({ error: 'Incorrect password' });
            }
            return res.json({ success: true, message: 'Logged in' });
        } else {
            await UserModel.create({ name, email, password });
            return res.json({ success: true, message: 'Account created' });
        }
    } catch (e) {
        console.error("MongoDB Error, falling back to local storage:", e);
        return fallbackAuth();
    }
});

let currentMachineId = 'unknown';
try {
    currentMachineId = machineIdSync();
    console.log('🖥️ Machine ID:', currentMachineId);
} catch (e) {
    console.error('Failed to get machine ID:', e);
}

function getMachineQuota(machineId) {
    try {
        if (!fs.existsSync(QUOTA_FILE)) fs.writeFileSync(QUOTA_FILE, '{}');
        return JSON.parse(fs.readFileSync(QUOTA_FILE, 'utf8'))[machineId] || 0;
    } catch { return 0; }
}

function incrementMachineQuota(machineId) {
    try {
        const data = fs.existsSync(QUOTA_FILE) ? JSON.parse(fs.readFileSync(QUOTA_FILE, 'utf8')) : {};
        data[machineId] = (data[machineId] || 0) + 1;
        fs.writeFileSync(QUOTA_FILE, JSON.stringify(data, null, 2));
    } catch {}
}

app.get('/api/apps', async (req, res) => {
    const fallbackApps = {
        "Google Tasks": [
            { title: "Read Last Email", prompt: "Read my last email securely via the Google API" },
            { title: "Send Quick Email", prompt: "Send an email to John saying I will be late" }
        ],
        "General Web Tasks": [
            { title: "Find Latest News", prompt: "Search for the latest AI news" },
            { title: "Check Weather", prompt: "What is the weather in New York today?" },
            { title: "Product Research", prompt: "Find the price of a Tesla Model 3" }
        ],
        "trailhead.salesforce.com": [
            { 
                title: "Module 1: Data Modeling - Object Customization", 
                description: "Create a custom object called 'House' with text and number fields.",
                prompt: "You are a Salesforce Platform Developer. Create a custom object called 'House', add a text field called 'Address', and a number field called 'Price'. Verify the object is saved.",
                badge: { text: "Part 1/3", color: "#3b82f6" } 
            },
            { 
                title: "Module 2: Business Logic - Apex Controller", 
                description: "Write an Apex class called 'HouseService' with a method to fetch all House records.",
                prompt: "You are a Salesforce Platform Developer. Write an Apex class called 'HouseService' with a method to fetch all House records. Save it and verify there are no compilation errors.",
                badge: { text: "Part 2/3", color: "#3b82f6" }
            },
            { 
                title: "Module 3: Testing - Apex Tests", 
                description: "Write an Apex test class for HouseService and verify test coverage is 100%.",
                prompt: "You are a Salesforce Platform Developer. Write an Apex test class for HouseService. Verify test coverage is 100%.",
                badge: { text: "Part 3/3", color: "#3b82f6" }
            }
        ]
    };

    if (mongoose.connection.readyState === 2) {
        console.log("⏳ [/api/apps] MongoDB is still connecting (readyState=2). Waiting for connection...");
        try {
            await mongoose.connection.asPromise();
            console.log("⏳ [/api/apps] MongoDB connection finished successfully.");
        } catch(e) {
            console.error("❌ [/api/apps] MongoDB connection failed while waiting:", e.message || e);
        }
    }
    
    if (mongoose.connection.readyState !== 1) {
        console.error(`⚠️ [/api/apps] MongoDB is not connected! (readyState=${mongoose.connection.readyState}) -> Returning 3 Fallback Apps.`);
        return res.json(fallbackApps);
    }
    
    try {
        console.log("🔍 [/api/apps] MongoDB is connected. Fetching tasks from DB...");
        const config = await ConfigModel.findOne({ type: 'tasks' });
        const trailheadConfig = await ConfigModel.findOne({ type: 'trailhead_tasks' });
        
        let allApps = {};
        
        if (config && config.data) {
            console.log(`✅ [/api/apps] Found 'tasks' in DB with ${Object.keys(config.data).length} apps.`);
            allApps = { ...config.data };
        } else {
            console.log("⚠️ [/api/apps] 'tasks' document not found or empty in DB.");
        }
        
        // Merge trailhead tasks
        if (trailheadConfig && trailheadConfig.data) {
            console.log("✅ [/api/apps] Found 'trailhead_tasks' in DB.");
            // Check if trailhead tasks are nested under a domain key or just an array
            if (Array.isArray(trailheadConfig.data)) {
                allApps['trailhead.salesforce.com'] = [...fallbackApps["trailhead.salesforce.com"], ...trailheadConfig.data];
            } else {
                allApps = { ...allApps, ...trailheadConfig.data };
                if (allApps['trailhead.salesforce.com']) {
                     allApps['trailhead.salesforce.com'] = [...fallbackApps["trailhead.salesforce.com"], ...allApps['trailhead.salesforce.com']];
                }
            }
        } else {
            console.log("⚠️ [/api/apps] 'trailhead_tasks' document not found in DB.");
        }
        
        if (Object.keys(allApps).length === 0) {
            console.error("⚠️ [/api/apps] DB is empty! No apps found in DB -> Returning 3 Fallback Apps.");
        } else {
            console.log(`✅ [/api/apps] Successfully returning ${Object.keys(allApps).length} apps from DB!`);
        }
        
        // Explicitly prepend the Module 1, 2, 3 tasks to the response!
        allApps = Object.assign({}, fallbackApps, allApps);
        res.json(allApps);
    } catch (e) {
        console.error("❌ [/api/apps] Error fetching apps from DB:", e);
        res.json(fallbackApps);
    }
});

// --- GOOGLE OAUTH 2.0 ENDPOINTS ---
app.get('/auth/google', (req, res) => {
  res.redirect(getAuthUrl());
});

app.get('/oauth2callback', async (req, res) => {
  const { code } = req.query;
  if (!code) return res.send('<h1>Authentication failed: No code provided</h1>');
  try {
      await getTokens(code);
      res.send(`
        <html>
            <body style="font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; background: #1a1a1a; color: white; text-align: center;">
                <div>
                    <h1 style="color: #4CAF50;">✅ Google Connected!</h1>
                    <p>Your OAuth token has been saved successfully. You can close this tab and return to the AI Agent.</p>
                    <script>
                        // Try to close automatically
                        setTimeout(() => window.close(), 3000);
                    </script>
                </div>
            </body>
        </html>
      `);
      io.emit('google-connected');
  } catch (err) {
      console.error(err);
      res.send('<h1>Authentication failed</h1><p>' + err.message + '</p>');
  }
});


const activeAgents = new Map();

io.on('connection', (socket) => {
    console.log('✅ User connected');

    let lastTask = null;

    socket.on('user-message', async (data) => {
        // Support both old string format and new object format
        let task = typeof data === 'string' ? data : data.task;
        const modelType = typeof data === 'object' ? data.modelType : 'gemini';

        const displayTask = task.length > 80 ? task.substring(0, 80) + '...' : task;
        console.log(`📩 Task: "${displayTask}" | Model: ${modelType}`);

        // Smart router — handle casual messages without wasting API calls
        const casual = task.trim().toLowerCase();
        const casualReplies = {
            'hi': 'Hi there! 👋 I\'m your Browser Agent. Give me a web task and I\'ll handle it!',
            'hello': 'Hello! 👋 I\'m ready to browse the web for you. What would you like me to find?',
            'hey': 'Hey! 🤖 Tell me what to search or do on the web.',
            'thanks': 'You\'re welcome! 😊 Give me another task anytime.',
            'thank you': 'You\'re welcome! 😊 What else can I do for you?',
            'ok': '👍 Ready for your next task!',
            'bye': 'Goodbye! 👋 Close this tab when you\'re done.',
            'help': 'I can browse the web for you! Try: "Find the price of iPhone 16" or "Search for latest AI news".',
        };

        if (casualReplies[casual]) {
            socket.emit('agent-response', casualReplies[casual]);
            return;
        }

        // --- NEW GOOGLE API FEATURE ---
        if (casual.includes('read') && casual.includes('email')) {
            try {
                socket.emit('agent-status', { type: 'info', text: '📬 Fetching last email securely via Official Google API...' });
                const snippet = await readLastEmail();
                socket.emit('agent-response', `**Your Last Email:**\n\n"${snippet}"\n\n*(Fetched instantly without opening a browser!)*`);
            } catch (err) {
                socket.emit('agent-status', { type: 'error', text: `❌ Failed to read email: ${err.message}` });
                socket.emit('agent-response', `I couldn't read your email. Make sure you clicked "Sign In to Google API" first! Error: ${err.message}`);
            }
            return;
        }

        // Retry logic
        if (casual === 'retry' || casual === 'try again') {
            if (lastTask) {
                task = lastTask;
                socket.emit('agent-status', { type: 'info', text: `🔄 Retrying last task: "${task}"` });
            } else {
                socket.emit('agent-response', 'There is no previous task to retry! Please enter a new task.');
                return;
            }
        } else {
            lastTask = task; // Save for next time
        }

        // Check Quota
        const currentQuota = getMachineQuota(currentMachineId);
        if (currentQuota >= FREE_TIER_LIMIT && modelType !== 'ollama') {
            socket.emit('agent-status', { type: 'error', text: `❌ Free tier limit reached (${FREE_TIER_LIMIT} tasks) for this device. Please upgrade to continue using premium AI models.` });
            socket.emit('agent-response', `You have reached your hardware-bound free tier limit of ${FREE_TIER_LIMIT} tasks on this computer. You can continue using local open-source models (Ollama) for free.`);
            return;
        }

        // Run the full browser agent
        socket.emit('agent-status', { type: 'info', text: `🚀 Starting with ${modelType === 'ollama' ? '🦙 Ollama' : '✨ Gemini'}...` });
        try {
            activeAgents.set(socket.id, { cancelled: false });
            if (modelType !== 'ollama') incrementMachineQuota(currentMachineId);
            await runAutonomousAgent({ task, modelType }, socket, activeAgents.get(socket.id));
        } catch (err) {
            socket.emit('agent-status', { type: 'error', text: `❌ Fatal error: ${err.message}` });
        } finally {
            activeAgents.delete(socket.id);
        }
    });

    socket.on('start-google-login', async () => {
        console.log(`📩 Special Task: Connect Google Account`);
        socket.emit('agent-status', { type: 'info', text: `🚀 Opening Google Login...` });
        try {
            activeAgents.set(socket.id, { cancelled: false });
            await runGoogleLogin(socket, activeAgents.get(socket.id));
        } catch (err) {
            socket.emit('agent-status', { type: 'error', text: `❌ Fatal error: ${err.message}` });
            socket.emit('agent-finished', false);
        } finally {
            activeAgents.delete(socket.id);
        }
    });

    socket.on('direct-task', async ({ domain, task }) => {
        console.log(`📩 Direct Task: "${task.title}" on ${domain}`);
        
        // Check Quota
        const currentQuota = getMachineQuota(currentMachineId);
        if (currentQuota >= FREE_TIER_LIMIT) {
            socket.emit('agent-status', { type: 'error', text: `❌ Free tier limit reached (${FREE_TIER_LIMIT} tasks) for this device. Please upgrade.` });
            return;
        }
        
        socket.emit('agent-status', { type: 'info', text: `🚀 Starting direct execution sequence for ${task.title}...` });
        try {
            activeAgents.set(socket.id, { cancelled: false });
            incrementMachineQuota(currentMachineId);
            await runDirectAutomation({ domain, task }, socket, activeAgents.get(socket.id));
        } catch (err) {
            socket.emit('agent-status', { type: 'error', text: `❌ Fatal error: ${err.message}` });
        } finally {
            activeAgents.delete(socket.id);
        }
    });

    socket.on('multi-task', async (tasks) => {
        console.log(`📩 Multi-Task Queue Received: ${tasks.length} tasks`);
        activeAgents.set(socket.id, { cancelled: false });
        const agentState = activeAgents.get(socket.id);
        
        try {
            // Stagger task starts by 2 seconds to prevent Playwright tab creation race conditions
            const taskPromises = tasks.map(async (t, i) => {
                await new Promise(r => setTimeout(r, i * 2000));
                
                if (agentState.cancelled) {
                    socket.emit('agent-status', { type: 'warning', text: `🛑 Task ${i + 1} cancelled.` });
                    return;
                }
                
                const taskName = t.type === 'direct' ? (t.task.title || 'Direct Task') : t.text;
                const shortTask = taskName.length > 25 ? taskName.substring(0, 25) + '...' : taskName;
                const dynamicLabel = `[${shortTask}] `;
                
                socket.emit('agent-status', { type: 'info', text: `🔄 ${dynamicLabel}Starting...` });
                
                if (t.type === 'direct') {
                    return runDirectAutomation({ domain: t.domain, task: t.task, taskLabel: dynamicLabel }, socket, agentState);
                } else {
                    return runAutonomousAgent({ task: t.text, modelType: t.modelType || 'gemini', taskLabel: dynamicLabel }, socket, agentState);
                }
            });
            
            await Promise.all(taskPromises);
            
            if (!agentState.cancelled) {
                socket.emit('agent-status', { type: 'success', text: `✅ Entire workflow (${tasks.length} tasks) completed!` });
            }
        } catch (err) {
            socket.emit('agent-status', { type: 'error', text: `❌ Workflow failed on step: ${err.message}` });
        } finally {
            activeAgents.delete(socket.id);
        }
    });

    socket.on('stop-agent', () => {
        console.log(`🛑 User (${socket.id}) requested to stop the agent.`);
        socket.emit('agent-status', { type: 'warning', text: '🛑 Stopping agent...' });
        if (activeAgents.has(socket.id)) {
            activeAgents.get(socket.id).cancelled = true;
        }
    });

    socket.on('user-reply', (data) => {
        console.log(`💬 User replied: ${data}`);
        if (activeAgents.has(socket.id)) {
            activeAgents.get(socket.id).userReply = data;
        }
    });

    socket.on('submit-feedback', (data) => {
        let feedbackText = '';
        let userEmail = '';
        if (typeof data === 'string') {
            feedbackText = data;
        } else {
            feedbackText = data.text;
            userEmail = data.email;
        }
        console.log(`💬 Received feedback: "${feedbackText}" from ${userEmail || 'anonymous'}`);
        
        let feedbackDB = [];
        const dbPath = './feedback.json';
        
        if (fs.existsSync(dbPath)) {
            try {
                feedbackDB = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
            } catch (e) {
                console.error("Error reading feedback DB:", e);
            }
        }
        
        feedbackDB.push({
            timestamp: new Date().toISOString(),
            task: lastTask || "direct-task",
            email: userEmail || "Anonymous",
            feedback: feedbackText
        });
        
        fs.writeFileSync(dbPath, JSON.stringify(feedbackDB, null, 2));
        socket.emit('agent-status', { type: 'success', text: '✅ Feedback saved successfully!' });
    });

    // Web Terminal Backend
    socket.on('terminal-command', (cmd) => {
        console.log(`💻 Terminal command received: ${cmd}`);
        
        // Execute on the host OS
        const process = exec(cmd, (error, stdout, stderr) => {
            if (error) {
                // If it's a command not found, or generic failure, output it
                if (stderr) {
                    socket.emit('terminal-output', stderr);
                } else {
                    socket.emit('terminal-output', error.message);
                }
                return;
            }
            if (stderr && stderr.trim().length > 0) {
                socket.emit('terminal-output', stderr);
            }
            if (stdout) {
                socket.emit('terminal-output', stdout);
            }
        });
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`\n🚀 Browser Agent Studio running at http://localhost:${PORT}\n`);
});
