const { chromium } = require('playwright-extra');
const { _electron: electron, firefox } = require('playwright');
const stealth = require('puppeteer-extra-plugin-stealth')();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { google } = require('googleapis');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');
const sitemapsPath = path.join(__dirname, 'sitemaps.json');
const credentialsPath = path.join(__dirname, 'credentials.json');
const Groq = require('groq-sdk'); // Groq SDK for vision model
const groq = new Groq({ apiKey: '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' }); // ← replace with your free Groq key

const OpenAI = require('openai');
const openrouter = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: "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",
});

// chromium.use(stealth); // DISABLED: Breaks Salesforce Lightning Locker Service (Aura components crash)
//AQ.Ab8RN6ISJ61torhHgB8lLMnGNSCnPjQmj4lhm4Y0XypRg0YHDA
const genAI = new GoogleGenerativeAI('AQ.Ab8RN6ISJ61torhHgB8lLMnGNSCnPjQmj4lhm4Y0XypRg0YHDA');

// Gemini model fallback chain (Legacy)
const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash-lite", "gemini-2.0-flash"];

// Alypse model definitions (powered by Gemini backend)
const ALYPSE_1_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash-lite"];
const ALYPSE_PRO_MODELS = ["gemini-2.0-flash", "gemini-2.5-pro", "gemini-2.0-pro-exp"];

// Mock User Data Vault for the Agent
const userData = {
    email: "testuser@gmail.com",
    password: "SecurePassword123"
};

async function callGemini(base64Image, task, url, socket = null, modelListOverride = null) {
    const modelsToTry = modelListOverride || GEMINI_MODELS;
    for (const modelName of modelsToTry) {
        const model = genAI.getGenerativeModel({ model: modelName });
        try {
            console.log(`Using AI model: ${modelName}`);
            const result = await model.generateContent([
                `
USER GOAL: "${task}"
CURRENT URL: ${url}
USER INFO: Email is ${userData.email}, Password is ${userData.password}.

### YOUR MISSION:
1. Look at the screenshot. 
2. If you see an email field, use 'TYPE: ${userData.email}' then 'PRESS_KEY: Enter'.
3. If you see a password field, use 'TYPE: ${userData.password}' then 'PRESS_KEY: Enter'.
4. If you are on Google/Search results: CLICK the best link to move toward the goal.
3. If you need to search: Use document.querySelector('...').value = '...'; and submit.
4. If you see the video you want: CLICK it.
5. You are only FINISHED when the URL contains "/watch?v=" and the video is playing.

### RULES:
- Never just give a link. 
- If the goal is not visible in the screenshot, use 'SCROLL_DOWN' or 'SCROLL_UP'.
- When searching on Google: DO NOT click the search button. Instead set the value then press Enter.
  Best approach: window.location.href = 'https://www.google.com/search?q=' + encodeURIComponent('your query');
- When clicking links, PREFER simple selectors like 'a h3', 'h3', or 'a[href*="keyword"]'.
- Never use long aria-label selectors — they break easily. Use the shortest possible selector.
- ONLY navigate by outputting JavaScript that clicks elements on the screen. Do NOT try to guess URLs and use window.location.href.
- If you see the target, use 'CLICK' (by outputting a .click() JS command).
- If you are interacting with a common static element (like a login box, search bar, etc.), output a special command on the first line: LEARN: action_name = selector, and output your JS on the second line.
- If you need to type into a field you just clicked, use 'TYPE: [text]'.
- If you need to play a video or submit a form, you can use 'PRESS_KEY: Space' or 'PRESS_KEY: Enter'.
- If you are stuck or need the user to pick a specific song or enter a 2FA code, respond with: ASK_USER: [Your question].
- Otherwise, output ONLY 1 line of JS or the special commands above.
                `,
                { inlineData: { data: base64Image, mimeType: "image/png" } },
            ]);
            let raw = result.response.text();
            console.log(`\n--- ✨ GEMINI RAW RESPONSE ---\n${raw}\n------------------------------\n`);
            return raw;
        } catch (err) {
            if (err.status === 429) {
                console.log(`⚠️ ${modelName} quota exceeded, waiting 30s before next model...`);
                if (socket) socket.emit('agent-status', { type: 'warning', text: `⏳ ${modelName} quota hit. Waiting 30s...` });
                await new Promise(r => setTimeout(r, 30000));
                continue;
            } else if (err.status === 503) {
                console.log(`⚠️ ${modelName} overloaded, waiting 10s...`);
                await new Promise(r => setTimeout(r, 10000));
                continue;
            }
            throw err;
        }
    }
    throw new Error("All Gemini models quota exceeded. Switch to Ollama or get a new API key.");
}

async function callOllama(base64Image, task, url) {
    try {
        const response = await axios.post('http://localhost:11434/api/generate', {
            model: "moondream",
            // 🚨 STRICT PROMPT: Forces code output only
            prompt: `
USER GOAL: "${task}"
CURRENT URL: ${url}
USER INFO: Email is ${userData.email}, Password is ${userData.password}.

### YOUR MISSION:
1. Look at the screenshot. 
2. If you see an email field, use 'TYPE: ${userData.email}' then 'PRESS_KEY: Enter'.
3. If you see a password field, use 'TYPE: ${userData.password}' then 'PRESS_KEY: Enter'.
4. If you are on Google/Search results: CLICK the best link to move toward the goal.
3. If you need to search: Use document.querySelector('...').value = '...'; and submit.
4. If you see the video you want: CLICK it.
5. You are only FINISHED when the URL contains "/watch?v=" and the video is playing.

### RULES:
- Never just give a link. 
- If the goal is not visible in the screenshot, use 'SCROLL_DOWN' or 'SCROLL_UP'.
- When searching on Google: DO NOT click the search button. Instead set the value then press Enter.
  Best approach: window.location.href = 'https://www.google.com/search?q=' + encodeURIComponent('your query');
- When clicking links, PREFER simple selectors like 'a h3', 'h3', or 'a[href*="keyword"]'.
- Never use long aria-label selectors — they break easily. Use the shortest possible selector.
- ONLY navigate by outputting JavaScript that clicks elements on the screen. Do NOT try to guess URLs and use window.location.href.
- If you see the target, use 'CLICK' (by outputting a .click() JS command).
- If you are interacting with a common static element (like a login box, search bar, etc.), output a special command on the first line: LEARN: action_name = selector, and output your JS on the second line.
- If you need to type into a field you just clicked, use 'TYPE: [text]'.
- If you need to play a video or submit a form, you can use 'PRESS_KEY: Space' or 'PRESS_KEY: Enter'.
- If you are stuck or need the user to pick a specific song or enter a 2FA code, respond with: ASK_USER: [Your question].
- Otherwise, output ONLY 1 line of JS or the special commands above.
            `,
            stream: false,
            images: [base64Image]
        });

        let raw = response.data.response.trim();
        console.log(`\n--- 🦙 OLLAMA RAW RESPONSE ---\n${raw}\n------------------------------`);
        // Force-remove any markdown links the model tried to give
        raw = raw.replace(/\[.*\]\(.*\)/g, "");
        console.log(`--- 🦙 OLLAMA FILTERED RESPONSE ---\n${raw}\n------------------------------\n`);
        return raw;
    } catch (err) {
        console.error("❌ Ollama API Error:", err.message);
        return "FINISH: Local AI Error - " + err.message;
    }
}

async function callGroq(base64Image, task) {
    try {
        console.log("🔧 Using Groq (Llama 3.2 Vision)...");
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: "user",
                    content: [
                        { type: "text", text: `Goal: ${task}. Look at the screenshot. Output 1 line of JS to act, or "FINISH: [result]".` },
                        { type: "image_url", image_url: { url: `data:image/png;base64,${base64Image}` } }
                    ]
                }
            ],
            model: "llama-3.2-11b-vision-preview",
            temperature: 0.1,
        });
        return chatCompletion.choices[0].message.content;
    } catch (err) {
        console.log("❌ Groq Error:", err.message);
        return "FINISH: Groq has decommissioned their Vision models. Please select ✨ Gemini instead!";
    }
}

async function callOpenRouter(base64Image, task) {
    try {
        console.log("Using OpenRouter (openrouter/free)");
        const completion = await openrouter.chat.completions.create({
            model: "openrouter/free",
            messages: [
                {
                    role: "user",
                    content: [
                        {
                            type: "text",
                            text: `
USER GOAL: "${task}"

### YOUR MISSION:
1. Look at the screenshot. 
2. If you are on Google/Search results: CLICK the best link to move toward the goal.
3. If you need to search: Use document.querySelector('...').value = '...'; and submit.
4. If you see the video you want: CLICK it.
5. You are only FINISHED when the goal is achieved.

### RULES:
- Never just give a link. 
- If the goal is not visible in the screenshot, use 'SCROLL_DOWN' or 'SCROLL_UP'.
- When clicking links, PREFER simple selectors like 'a h3', 'h3', or 'a[href*="keyword"]'.
- Never use long aria-label selectors — they break easily. Use the shortest possible selector.
- ONLY navigate by outputting JavaScript that clicks elements on the screen. Do NOT try to guess URLs and use window.location.href.
- If you see the target, use 'CLICK' (by outputting a .click() JS command).
- If you are interacting with a common static element (like a login box, search bar, etc.), output a special command on the first line: LEARN: action_name = selector, and output your JS on the second line.
- If you need to type into a field you just clicked, use 'TYPE: [text]'.
- If you need to play a video or submit a form, you can use 'PRESS_KEY: Space' or 'PRESS_KEY: Enter'.
- If you are stuck or need the user to pick a specific song or enter a 2FA code, respond with: ASK_USER: [Your question].
- Otherwise, output ONLY 1 line of JS or the special commands above.
                            `
                        },
                        {
                            type: "image_url",
                            image_url: {
                                url: `data:image/png;base64,${base64Image}`
                            }
                        }
                    ]
                }
            ]
        });

        let raw = completion.choices[0].message.content.trim();
        console.log(`\n--- 🌐 OPENROUTER RAW RESPONSE ---\n${raw}\n------------------------------\n`);
        return raw;
    } catch (err) {
        console.log("❌ OpenRouter Error:", err.message);
        return "FINISH: OpenRouter API Error - " + err.message;
    }
}

// Shared persistent browser (stays open between tasks)
let sharedContext = null;
let sharedApp = null;
let tabCreationLock = Promise.resolve();

async function getContext() {
    if (!sharedContext) {
        console.log("🚀 Attaching to Custom Browser via CDP...");

        try {
            // Connect to the already-running Electron app on port 9222
            sharedApp = await chromium.connectOverCDP('http://localhost:9222');
        } catch (e) {
            if (e.message.includes('ECONNREFUSED') || e.message.includes('connect')) {
                console.log("⚠️ Custom Browser is not running. Launching it automatically...");
                const isWindows = process.platform === 'win32';
                const electronExecutable = path.join(__dirname, 'node_modules', '.bin', isWindows ? 'electron.cmd' : 'electron');
                const appPath = path.resolve(process.cwd(), '../my-custom-browser');
                const profilePath = path.join(appPath, 'persistent-profile');

                // Launch the custom browser natively
                exec(`"${electronExecutable}" "${appPath}" --user-data-dir="${profilePath}"`);

                // Wait 5 seconds for it to boot and open port 9222
                console.log("⏳ Waiting 5 seconds for browser to initialize...");
                await new Promise(r => setTimeout(r, 5000));

                // Try connecting again
                sharedApp = await chromium.connectOverCDP('http://localhost:9222');
            } else {
                throw e;
            }
        }

        console.log("⚠️ ATTACHING PLAYWRIGHT (AI AGENT IS CONTROLLING THE BROWSER) ⚠️");

        sharedContext = sharedApp.contexts()[0];
        if (!sharedContext) {
            sharedContext = await sharedApp.newContext();
        }

        // Hide webdriver flag to bypass Google's "This browser is not secure" block
        await sharedContext.addInitScript(() => {
            Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
            window.navigator.chrome = { runtime: {} };
        });
    }
    return sharedContext;
}

async function getActiveElectronPage(context, socket, taskLabel = "") {
    let pages = context.pages();
    let retriesForFirstTab = 0;
    while (pages.length < 2 && retriesForFirstTab < 4) {
        await new Promise(r => setTimeout(r, 500));
        pages = context.pages();
        retriesForFirstTab++;
    }

    let indexPage = pages.find(p => p.url().includes('index.html') && !p.url().includes('localhost'));
    let contentPages = pages.filter(p => !p.url().includes('index.html') && !p.url().includes('localhost') && !p.url().includes('about:blank') && !p.url().includes('widget.html'));

    let page = null;
    if (indexPage) {
        if (socket) socket.emit('agent-status', { type: 'info', text: `${taskLabel}➕ Opening a new tab for this task...` });
        const newPagePromise = context.waitForEvent('page', { timeout: 10000 }).catch(e => null);
        await indexPage.evaluate(() => {
            const newTabBtn = document.getElementById('btn-new-tab');
            if (newTabBtn) newTabBtn.click();
        }).catch(() => { });
        page = await newPagePromise;
    }

    if (!page) {
        page = contentPages.length > 0 ? contentPages[contentPages.length - 1] : await context.newPage();
    }
    return page;
}

async function runSmartAction(page, hostname, actionType, task, socket, base64Image) {
    let SITEMAPS = {};
    if (fs.existsSync(sitemapsPath)) {
        SITEMAPS = JSON.parse(fs.readFileSync(sitemapsPath, 'utf8'));
    }

    let selector = SITEMAPS[hostname] ? SITEMAPS[hostname][actionType] : null;

    if (selector) {
        try {
            console.log(`🧠 Memory Hit! Trying saved selector for ${hostname}: ${selector}`);
            await page.fill(selector, task, { timeout: 3000 });
            await page.keyboard.press('Enter');
            await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => { });
            return true;
        } catch (err) {
            console.log("❌ Memory failed. Site layout changed. Calling AI to 'Heal'...");
        }
    }

    socket.emit('agent-status', { type: 'info', text: '🩹 Site layout changed. AI is learning new design...' });

    const prompt = `Look at this screenshot of ${hostname}. 
    Find the CSS selector for the ${actionType}. 
    Output ONLY the exact CSS selector string (e.g. textarea[name='q']). No explanation, no backticks, no other text.`;

    const newSelector = await callGemini(base64Image, prompt, page.url(), socket);
    const cleanSelector = newSelector.trim().replace(/['"`]/g, "");

    if (cleanSelector && cleanSelector.length > 0) {
        if (!SITEMAPS[hostname]) SITEMAPS[hostname] = {};
        SITEMAPS[hostname][actionType] = cleanSelector;

        fs.writeFileSync(sitemapsPath, JSON.stringify(SITEMAPS, null, 2));
        console.log(`✅ Learned new selector for ${hostname}: ${cleanSelector}`);

        try {
            // Need to make sure the single/double quotes are valid for playwright
            // but playwright's .fill handles strings directly if valid css.
            await page.fill(cleanSelector, task, { timeout: 3000 });
            await page.keyboard.press('Enter');
            await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => { });
            return true;
        } catch (e) {
            console.log(`❌ Learned selector failed to click: ${cleanSelector}`);
        }
    }
    return false;
}

async function generateTaskPlan(task, modelType) {
    try {
        const prompt = `You are an AI browser automation planner. The user wants to: "${task}".
Break this down into a strict JSON array of objects representing the sequential steps.
Valid 'action' types are: "navigate", "interact" (for clicks), "type", and "scroll".
Use snake_case for element names. 
Output ONLY valid JSON. 

Example:
[
  { "action": "navigate", "value": "https://www.amazon.com", "description": "Go to Amazon homepage" },
  { "action": "interact", "element": "sign_in_button", "description": "Click the sign in button" },
  { "action": "type", "element": "email_input", "value": "myemail@gmail.com", "description": "Type the email address" }
]`;

        let raw = "";

        if (modelType === 'openrouter') {
            const completion = await openrouter.chat.completions.create({
                model: "openrouter/free",
                messages: [{ role: "user", content: prompt }]
            });
            raw = completion.choices[0].message.content.trim();
        } else {
            const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
            const result = await model.generateContent(prompt);
            raw = result.response.text().trim();
        }

        raw = raw.replace(/```json|```javascript|```/g, "").trim();
        const arrayStart = raw.indexOf('[');
        const arrayEnd = raw.lastIndexOf(']');
        if (arrayStart !== -1 && arrayEnd !== -1 && arrayEnd > arrayStart) {
            raw = raw.substring(arrayStart, arrayEnd + 1);
        }
        return JSON.parse(raw);
    } catch (err) {
        console.error("Failed to generate task plan:", err);
        return [{ "action": "navigate", "value": "https://www.google.com", "description": "Fallback to Google" }];
    }
}
async function runAutonomousAgent(data, socket, agentState = { cancelled: false }) {
    const { task, modelType, taskLabel = "" } = data;
    const displayTask = task.length > 80 ? task.substring(0, 80) + '...' : task;
    console.log(`\n======================================================`);
    console.log(`▶️ STARTING WORKFLOW: ${taskLabel}"${displayTask}"`);
    console.log(`1. UI (User types) → Server (Coordinates)`);
    console.log(`======================================================\n`);

    socket.emit('agent-status', { type: 'thinking', text: `${taskLabel}🧠 AI is generating structured plan...` });
    const plan = await generateTaskPlan(task, modelType);
    socket.emit('agent-plan', plan);

    await tabCreationLock;
    let unlock;
    tabCreationLock = new Promise(r => unlock = r);

    let page = null;
    try {
        const context = await getContext();
        page = await getActiveElectronPage(context, socket, taskLabel);
    } finally {
        unlock();
    }

    let modelLabel = '✨ Gemini';
    if (modelType === 'ollama') modelLabel = '🦙 Ollama (moondream)';
    if (modelType === 'openrouter') modelLabel = '🌐 OpenRouter';

    for (let i = 0; i < plan.length; i++) {
        if (agentState.cancelled) {
            socket.emit('agent-status', { type: 'error', text: `${taskLabel}🛑 Agent stopped by user.` });
            socket.emit('agent-response', `${taskLabel}Task was cancelled.`);
            return;
        }

        const stepObj = plan[i];
        console.log(`\n--- EXECUTING STEP ${i + 1}/${plan.length}: ${stepObj.description} ---`);
        socket.emit('agent-status', { type: 'thinking', text: `${taskLabel}🧠 Step ${i + 1}: ${stepObj.description}...` });

        if (stepObj.action === "navigate") {
            console.log(`🌐 Navigating to ${stepObj.value}`);
            await page.goto(stepObj.value);
            await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => { });
            continue;
        }

        if (stepObj.action === "scroll") {
            console.log(`📜 Scrolling page...`);
            await page.mouse.wheel(0, 800);
            await new Promise(r => setTimeout(r, 1000));
            continue;
        }

        if (stepObj.action === "interact" || stepObj.action === "type") {
            const hostname = new URL(page.url()).hostname;
            const elementName = stepObj.element || "unknown_element";

            // 1. Memory Check
            let SITEMAPS = {};
            if (fs.existsSync(sitemapsPath)) {
                SITEMAPS = JSON.parse(fs.readFileSync(sitemapsPath, 'utf8'));
            }

            let sitemapEntry = (SITEMAPS[hostname] && SITEMAPS[hostname][elementName]) ? SITEMAPS[hostname][elementName] : null;

            // Fuzzy Memory Match (e.g., if AI says "sign_in_link" but sitemap has "sign_in_button")
            if (!sitemapEntry && SITEMAPS[hostname]) {
                const cleanName = elementName.replace(/_button|_link|_input|_field/g, '');
                const keys = Object.keys(SITEMAPS[hostname]);
                const match = keys.find(k => k.replace(/_button|_link|_input|_field/g, '') === cleanName);
                if (match) {
                    sitemapEntry = SITEMAPS[hostname][match];
                    console.log(`🧠 Fuzzy Memory Hit! AI asked for '${elementName}', we matched it to '${match}'`);
                }
            }

            let selector = sitemapEntry;
            let isSensitive = false;

            if (sitemapEntry && typeof sitemapEntry === 'object') {
                selector = sitemapEntry.selector;
                isSensitive = sitemapEntry.isSensitive === true;
            }

            const lowerName = elementName.toLowerCase();
            if (lowerName.includes('password') || lowerName.includes('email') || lowerName.includes('username')) {
                isSensitive = true;
            }

            if (stepObj.action === "type" && isSensitive) {
                let CREDENTIALS = {};
                if (fs.existsSync(credentialsPath)) {
                    CREDENTIALS = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
                }

                let useSaved = false;
                if (CREDENTIALS[hostname] && CREDENTIALS[hostname][elementName]) {
                    const savedValue = CREDENTIALS[hostname][elementName];
                    const displayValue = elementName.toLowerCase().includes('password') ? '********' : savedValue;

                    console.log(`⏸️ PAUSING: Found saved credentials for ${elementName}. Asking user...`);
                    socket.emit('agent-ask', `I have saved credentials for this site (${displayValue}). Use them? (Yes/No/Delete)`);

                    const answer = await new Promise((resolve) => socket.once('user-reply', resolve));
                    const ansLower = answer.toLowerCase().trim();
                    if (ansLower === 'yes' || ansLower === 'y') {
                        stepObj.value = savedValue;
                        useSaved = true;
                        console.log(`▶️ RESUMING: Using saved data for ${elementName}`);
                    } else if (ansLower === 'delete' || ansLower === 'del') {
                        delete CREDENTIALS[hostname][elementName];
                        try { fs.writeFileSync(credentialsPath, JSON.stringify(CREDENTIALS, null, 2)); } catch (e) { }
                        console.log(`🗑️ Deleted saved credentials for ${elementName}`);
                    }
                }

                if (!useSaved) {
                    console.log(`⏸️ PAUSING: ${elementName} is a sensitive field. Asking user...`);
                    socket.emit('agent-ask', `Please provide your ${elementName.replace(/_/g, ' ')} for ${hostname}`);

                    const userProvidedData = await new Promise((resolve) => socket.once('user-reply', resolve));
                    stepObj.value = userProvidedData;

                    if (!CREDENTIALS[hostname] || CREDENTIALS[hostname].never_save !== true) {
                        socket.emit('agent-ask', `Would you like to securely save this ${elementName.replace(/_/g, ' ')} for future use? (Yes/No/Never)`);
                        const saveAnswer = await new Promise((resolve) => socket.once('user-reply', resolve));
                        const saveAnsLower = saveAnswer.toLowerCase().trim();

                        if (!CREDENTIALS[hostname]) CREDENTIALS[hostname] = {};

                        if (saveAnsLower === 'yes' || saveAnsLower === 'y') {
                            CREDENTIALS[hostname][elementName] = userProvidedData;
                            try {
                                fs.writeFileSync(credentialsPath, JSON.stringify(CREDENTIALS, null, 2));
                                console.log(`✅ Saved new credentials for ${hostname}: ${elementName}`);
                            } catch (e) { }
                        } else if (saveAnsLower === 'never') {
                            CREDENTIALS[hostname].never_save = true;
                            try {
                                fs.writeFileSync(credentialsPath, JSON.stringify(CREDENTIALS, null, 2));
                                console.log(`🚫 Set never_save for ${hostname}`);
                            } catch (e) { }
                        }
                    }
                    console.log(`▶️ RESUMING: User provided data for ${elementName}`);
                }
            }

            if (selector) {
                console.log(`🧠 Memory Hit for ${elementName}: ${selector}`);
                socket.emit('agent-status', { type: 'success', text: `🧠 Memory Hit! Executing ${elementName}` });
                try {
                    if (stepObj.action === "interact") {
                        await page.click(selector, { timeout: 3000 });
                    } else if (stepObj.action === "type") {
                        await page.fill(selector, stepObj.value, { timeout: 3000 });
                        await page.keyboard.press('Enter');
                    }
                    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => { });
                    continue; // Memory hit worked, move to next step
                } catch (err) {
                    console.log(`❌ Memory execution failed: ${err.message}. Falling back to Vision AI...`);
                }
            }

            // 2. Memory Miss -> Vision AI Fallback
            console.log(`👁️ Memory Miss for ${elementName}. Asking ${modelLabel} to find it...`);

            const MAX_RETRIES = 3;
            let retryCount = 0;
            let failedSelectors = [];
            let success = false;

            while (retryCount < MAX_RETRIES && !success) {
                socket.emit('agent-status', { type: 'info', text: `👁️ Learning element: ${elementName}${retryCount > 0 ? ` (Retry ${retryCount})` : ''}...` });

                const screenshot = await page.screenshot();
                const base64Image = screenshot.toString('base64');

                let visionPrompt = `The user wants to ${stepObj.action} the element "${elementName}". 
Find it in the screenshot and output 1 line of JS to ${stepObj.action === 'type' ? `fill it with '${stepObj.value}'` : 'click it'}.
CRITICAL RULE: You MUST output a special command on the first line exactly like this: LEARN: ${elementName} = selector`;

                if (retryCount > 0) {
                    visionPrompt += `\n\nWARNING: You previously tried these outputs and they FAILED: [${failedSelectors.join(", ")}].
Do NOT output the same code again. Look at the screenshot carefully and find a DIFFERENT way to interact with "${elementName}" (e.g. use a different CSS selector, aria-label, text content, or a parent element).
Output ONLY the raw JS code or LEARN command.`;
                }

                let aiResponse;
                try {
                    if (modelType === 'ollama') aiResponse = await callOllama(base64Image, visionPrompt, page.url());
                    else if (modelType === 'groq') aiResponse = await callGroq(base64Image, visionPrompt);
                    else if (modelType === 'openrouter') aiResponse = await callOpenRouter(base64Image, visionPrompt);
                    else if (modelType === 'alypse-1') aiResponse = await callGemini(base64Image, visionPrompt, page.url(), socket, ALYPSE_1_MODELS);
                    else if (modelType === 'alypse-pro') aiResponse = await callGemini(base64Image, visionPrompt, page.url(), socket, ALYPSE_PRO_MODELS);
                    else {
                        aiResponse = await callGemini(base64Image, visionPrompt, page.url(), socket);
                        if (!aiResponse || aiResponse.trim() === "") {
                            aiResponse = await callOpenRouter(base64Image, visionPrompt);
                        }
                    }

                    let jsCode = aiResponse.trim().replace(/\`\`\`javascript|\`\`\`js|\`\`\`/g, "").trim();

                    let pendingLearnedSelector = null;

                    // Parse LEARN command
                    if (jsCode.includes("LEARN:")) {
                        const codeLines = jsCode.split('\n');
                        const learnLine = codeLines.find(l => l.includes("LEARN:"));
                        if (learnLine) {
                            const indexOfEqual = learnLine.indexOf("=");
                            if (indexOfEqual !== -1) {
                                pendingLearnedSelector = learnLine.substring(indexOfEqual + 1).trim().replace(/^["']|["']$/g, '');
                            }
                        }
                        jsCode = codeLines.filter(l => !l.includes("LEARN:")).join('\n').trim();
                    }

                    console.log(`⚡ Executing Vision Fallback JS: ${jsCode}`);

                    if (jsCode.startsWith("FINISH:") || jsCode.includes("User Safety:")) {
                        throw new Error(`AI returned text instead of code: ${jsCode}`);
                    } else if (jsCode === "SCROLL_DOWN") {
                        await page.mouse.wheel(0, 800);
                    } else if (jsCode === "SCROLL_UP") {
                        await page.mouse.wheel(0, -800);
                    } else if (jsCode.includes("PRESS_KEY:")) {
                        const key = jsCode.split("PRESS_KEY:")[1].trim();
                        await page.keyboard.press(key);
                    } else {
                        await page.evaluate(jsCode);
                    }
                    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => { });
                    await new Promise(r => setTimeout(r, 2000));

                    // If we reach here, the JS executed successfully without errors!
                    success = true;
                    if (pendingLearnedSelector) {
                        if (!SITEMAPS[hostname]) SITEMAPS[hostname] = {};
                        SITEMAPS[hostname][elementName] = pendingLearnedSelector;
                        fs.writeFileSync(sitemapsPath, JSON.stringify(SITEMAPS, null, 2));
                        console.log(`✅ Learned new selector for ${hostname}: ${elementName} = ${pendingLearnedSelector}`);
                    }
                } catch (err) {
                    console.log(`❌ Vision AI Attempt ${retryCount + 1} failed: ${err.message}`);

                    // Blacklist the hallucinated response so AI doesn't repeat it
                    if (aiResponse) {
                        failedSelectors.push(aiResponse.substring(0, 100).replace(/\n/g, ' '));
                    }

                    retryCount++;

                    if (retryCount >= MAX_RETRIES) {
                        socket.emit('agent-status', { type: 'error', text: `${taskLabel}❌ Step failed after ${MAX_RETRIES} attempts: ${stepObj.description}` });
                        socket.emit('agent-response', `${taskLabel}Task stopped at step ${i + 1} due to error.`);
                        return;
                    }
                    socket.emit('agent-status', { type: 'warning', text: `${taskLabel}⚠️ Failed. Retrying... (Attempt ${retryCount + 1})` });
                }
            }
        }
    }

    console.log("🏁 PLAN COMPLETED! Running final validation...");
    socket.emit('agent-status', { type: 'thinking', text: `${taskLabel}🔍 Validating final state...` });

    try {
        const finalScreenshot = await page.screenshot();
        const finalBase64 = finalScreenshot.toString('base64');
        const validationPrompt = `The agent just finished executing steps for the goal: "${task}".
Please look at the current screen and tell me if the goal was successfully accomplished, or if there is an error message visible on the screen.
Respond in exactly this JSON format:
{
  "success": true/false,
  "message": "Detailed explanation of what you see (e.g. 'Successfully logged in' or 'Error: Incorrect password')"
}`;

        let aiResponse;
        if (modelType === 'ollama') aiResponse = await callOllama(finalBase64, validationPrompt, page.url());
        else if (modelType === 'groq') aiResponse = await callGroq(finalBase64, validationPrompt);
        else if (modelType === 'openrouter') aiResponse = await callOpenRouter(finalBase64, validationPrompt);
        else if (modelType === 'alypse-1') aiResponse = await callGemini(finalBase64, validationPrompt, page.url(), socket, ALYPSE_1_MODELS);
        else if (modelType === 'alypse-pro') aiResponse = await callGemini(finalBase64, validationPrompt, page.url(), socket, ALYPSE_PRO_MODELS);
        else {
            aiResponse = await callGemini(finalBase64, validationPrompt, page.url(), socket);
            if (!aiResponse || aiResponse.trim() === "") {
                aiResponse = await callOpenRouter(finalBase64, validationPrompt);
            }
        }

        let raw = aiResponse.replace(/```json|```javascript|```/g, "").trim();
        const jsonStart = raw.indexOf('{');
        const jsonEnd = raw.lastIndexOf('}');
        if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
            raw = raw.substring(jsonStart, jsonEnd + 1);
        }

        const validationResult = JSON.parse(raw);

        if (validationResult.success) {
            socket.emit('agent-response', `${taskLabel}✅ **Task Completed!**\n\nAI Validation: *${validationResult.message}*`);
            socket.emit('agent-status', { type: 'success', text: `${taskLabel}✅ Goal reached successfully!` });
        } else {
            socket.emit('agent-response', `${taskLabel}⚠️ **Task Finished, but there might be an issue:**\n\nAI Validation: *${validationResult.message}*`);
            socket.emit('agent-status', { type: 'warning', text: `${taskLabel}⚠️ Goal might not be complete.` });
        }
    } catch (e) {
        console.error("Validation failed:", e.message);
        socket.emit('agent-response', `${taskLabel}✅ Task completed (Auto-validation skipped due to error).`);
        socket.emit('agent-status', { type: 'success', text: `${taskLabel}✅ Goal reached.` });
    }

    // Prompt for feedback
    socket.emit('agent-feedback-prompt');
}

// Helper to reliably find elements across all iframes and handle dynamic rendering
async function getSmartLocator(page, selector, timeoutMs = 30000, targetIndex = 0) {
    const startTime = Date.now();
    while (Date.now() - startTime < timeoutMs) {
        try {
            let visibleIndex = 0;
            // 1. Try main page
            const mainLocs = page.locator(selector);
            const mainCount = await mainLocs.count();
            for (let i = 0; i < mainCount; i++) {
                if (await mainLocs.nth(i).isVisible().catch(() => false)) {
                    if (visibleIndex === targetIndex) return mainLocs.nth(i);
                    visibleIndex++;
                }
            }

            // 2. Try all iframes
            for (const frame of page.frames()) {
                const frameLocs = frame.locator(selector);
                const frameCount = await frameLocs.count();
                for (let i = 0; i < frameCount; i++) {
                    if (await frameLocs.nth(i).isVisible().catch(() => false)) {
                        if (visibleIndex === targetIndex) return frameLocs.nth(i);
                        visibleIndex++;
                    }
                }
            }
        } catch (e) { }
        await page.waitForTimeout(500);
    }
    // Fallback to main page locator so Playwright can throw its native TimeoutError
    const fallback = page.locator(selector).first();
    await fallback.waitFor({ state: 'visible', timeout: 1000 });
    return fallback;
}

async function runDirectAutomation(data, socket, agentState) {
    const { domain, task, taskLabel = "" } = data;

    await tabCreationLock;
    let unlock;
    tabCreationLock = new Promise(r => unlock = r);

    let context;
    let page = null;
    try {
        try {
            context = await getContext();
            page = await getActiveElectronPage(context, socket, taskLabel);
        } finally {
            unlock();
        }

        // Stealth script to bypass Google bot detection
        await page.addInitScript(() => {
            Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
        });

        socket.emit('agent-status', { type: 'success', text: `${taskLabel}✅ Navigating to ${domain}...` });

        let startIndex = 0;
        let TASK_STATES = {};
        try {
            const mongoose = require('mongoose');
            const stateConfig = await mongoose.model('Config').findOne({ type: 'task_states' });
            if (stateConfig) TASK_STATES = stateConfig.data;
        } catch (e) { }

        if (TASK_STATES[task.id] && TASK_STATES[task.id].step > 0) {
            const savedStep = TASK_STATES[task.id].step;
            socket.emit('agent-status', { type: 'warning', text: `⏸️ Interruption detected at Step ${savedStep + 1}. Asking user...` });
            socket.emit('agent-ask', `An interruption occurred previously. Resume at Step ${savedStep + 1} or Restart? (1 for Restart / 3 for Resume)`);
            const answer = await new Promise((resolve) => socket.once('user-reply', resolve));
            const ansLower = answer.toLowerCase().trim();
            if (ansLower === '3' || ansLower.startsWith('resum')) {
                startIndex = savedStep;
                socket.emit('agent-status', { type: 'success', text: `▶️ RESUMING from Step ${startIndex + 1}...` });
            } else {
                socket.emit('agent-status', { type: 'info', text: `🔄 RESTARTING from Step 1...` });
            }
        }

        let failedPhase = task.sequence[startIndex] ? (task.sequence[startIndex].phase || '') : '';
        let lastAnnouncedPhase = '';
        let lastSkippedPhase = '';

        for (let i = 0; i < task.sequence.length; i++) {
            const step = task.sequence[i];

            // Phase announcement
            if (step.phase && step.phase !== lastAnnouncedPhase) {
                lastAnnouncedPhase = step.phase;
                if (i >= startIndex || step.phase.includes('Phase 1') || step.phase === failedPhase) {
                    socket.emit('agent-status', { type: 'success', text: `\n🟩 === ${step.phase} ===` });
                }
            }

            // Phase-based skip logic
            if (i < startIndex && step.phase !== failedPhase && (!step.phase || !step.phase.includes('Phase 1'))) {
                if (step.phase && step.phase !== lastSkippedPhase) {
                    lastSkippedPhase = step.phase;
                    socket.emit('agent-status', { type: 'info', text: `⏭️ ${step.phase} (Skipped - Already Complete)` });
                }
                continue;
            }

            const stepPrefix = `Step ${i + 1}/${task.sequence.length}:`;
            console.log(`[AGENT] Executing ${stepPrefix} ${step.action}`, step);
            if (agentState.cancelled) {
                console.log(`[AGENT] Task cancelled by user.`);
                break;
            }

            // Save state
            if (!TASK_STATES[task.id]) TASK_STATES[task.id] = {};
            TASK_STATES[task.id].step = i;
            try {
                const mongoose = require('mongoose');
                await mongoose.model('Config').updateOne({ type: 'task_states' }, { data: TASK_STATES }, { upsert: true });
            } catch (e) { }

            socket.emit('agent-status', { type: 'warning', text: `${taskLabel}⏳ ${stepPrefix} ${step.title || step.action}...` });

            if (step.action === 'navigate') {
                await page.goto(step.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
            } else if (step.action === 'click') {
                const target = await getSmartLocator(page, step.selector, 30000, step.index || 0);
                await target.click();
                await page.waitForTimeout(1000);
            } else if (step.action === 'type') {
                const target = await getSmartLocator(page, step.selector, 30000, step.index || 0);
                let val = step.value;
                if (val === '{USER_EMAIL}' || val === '{USER_PASSWORD}') {
                    let CREDENTIALS = {};
                    if (fs.existsSync(credentialsPath)) {
                        CREDENTIALS = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
                    }
                    const elementName = val === '{USER_EMAIL}' ? 'email' : 'password';
                    let useSaved = false;

                    if (CREDENTIALS[domain] && CREDENTIALS[domain][elementName]) {
                        const savedValue = CREDENTIALS[domain][elementName];
                        const displayValue = elementName === 'password' ? '********' : savedValue;

                        socket.emit('agent-status', { type: 'warning', text: `⏸️ PAUSING: Found saved credentials. Asking user...` });
                        socket.emit('agent-ask', `I have saved credentials for this site (${displayValue}). Use them? (Yes/No/Delete)`);
                        const answer = await new Promise((resolve) => socket.once('user-reply', resolve));
                        const ansLower = answer.toLowerCase().trim();
                        if (ansLower === 'yes' || ansLower === 'y') {
                            val = savedValue;
                            useSaved = true;
                            socket.emit('agent-status', { type: 'success', text: `▶️ RESUMING: Using saved data for ${elementName}` });
                        } else if (ansLower === 'delete' || ansLower === 'del') {
                            delete CREDENTIALS[domain][elementName];
                            try { fs.writeFileSync(credentialsPath, JSON.stringify(CREDENTIALS, null, 2)); } catch (e) { }
                        }
                    }

                    if (!useSaved) {
                        socket.emit('agent-status', { type: 'warning', text: `⏸️ PAUSING: ${elementName} is required. Asking user...` });
                        socket.emit('agent-ask', `Please provide your ${elementName} for ${domain}`);
                        val = await new Promise((resolve) => socket.once('user-reply', resolve));

                        if (!CREDENTIALS[domain] || CREDENTIALS[domain].never_save !== true) {
                            socket.emit('agent-ask', `Would you like to securely save this ${elementName} for future use? (Yes/No/Never)`);
                            const saveAnswer = await new Promise((resolve) => socket.once('user-reply', resolve));
                            const saveAnsLower = saveAnswer.toLowerCase().trim();
                            if (!CREDENTIALS[domain]) CREDENTIALS[domain] = {};
                            if (saveAnsLower === 'yes' || saveAnsLower === 'y') {
                                CREDENTIALS[domain][elementName] = val;
                                try { fs.writeFileSync(credentialsPath, JSON.stringify(CREDENTIALS, null, 2)); } catch (e) { }
                            } else if (saveAnsLower === 'never') {
                                CREDENTIALS[domain].never_save = true;
                                try { fs.writeFileSync(credentialsPath, JSON.stringify(CREDENTIALS, null, 2)); } catch (e) { }
                            }
                        }
                        socket.emit('agent-status', { type: 'success', text: `▶️ RESUMING task...` });
                    }
                }

                await target.fill(val);
                await page.waitForTimeout(500);
            } else if (step.action === 'navigate') {
                socket.emit('agent-status', { type: 'info', text: `🔗 Navigating to ${step.url}...` });
                await page.goto(step.url, { waitUntil: 'domcontentloaded' });
                await page.waitForTimeout(2000);
            } else if (step.action === 'advanced_type') {
                try {
                    const target = await getSmartLocator(page, step.selector, step.optional ? 2000 : 30000, step.index || 0);
                    await target.click({ force: true });
                    await page.waitForTimeout(200);
                    await page.keyboard.press('Control+A');
                    await page.keyboard.press('Backspace');
                    await page.keyboard.type(step.value, { delay: 5 });
                    await page.waitForTimeout(500);
                } catch (e) {
                    if (step.optional) {
                        console.log(`Optional advanced_type step failed for selector ${step.selector}. Ignoring error: ${e.message}`);
                    } else {
                        throw e;
                    }
                }
            } else if (step.action === 'press') {
                const target = await getSmartLocator(page, step.selector, 30000);
                await target.press(step.key);
                await page.waitForTimeout(1000);
            } else if (step.action === 'ask_input') {
                await page.waitForTimeout(1000);

                socket.emit('agent-status', { type: 'warning', text: '⏸️ Waiting for user input...' });
                socket.emit('agent-ask', step.message || 'Please provide input:');

                const userInput = await new Promise((resolve) => {
                    socket.once('user-reply', (data) => resolve(data));
                });

                socket.emit('agent-status', { type: 'success', text: '▶️ Resuming task...' });

                // Advanced physical typing to bypass React state ignoring .fill()
                const target = await getSmartLocator(page, step.selector, 30000);
                await target.click();
                await page.waitForTimeout(200);

                // Clear field using keyboard so we can safely click <label> elements
                await page.keyboard.press('Control+A');
                await page.keyboard.press('Backspace');
                await page.keyboard.type(userInput, { delay: 50 });
                await page.waitForTimeout(500);

                if (step.submit_selector) {
                    const submitTarget = await getSmartLocator(page, step.submit_selector, 10000);
                    await submitTarget.click();
                    await page.waitForTimeout(2000);
                }
            } else if (step.action === 'upload') {

                socket.emit('agent-status', { type: 'warning', text: '⏸️ Waiting for file upload...' });
                socket.emit('agent-ask-file', step.message || 'Please select a file to upload:');

                const fileReply = await new Promise((resolve) => {
                    socket.once('user-file-reply', (data) => resolve(data));
                });

                socket.emit('agent-status', { type: 'success', text: '▶️ Saving and injecting file...' });

                // Ensure temp dir exists and save the uploaded file
                const tempDir = path.join(process.cwd(), 'temp');
                if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

                const cleanFilePath = path.join(tempDir, fileReply.name);
                fs.writeFileSync(cleanFilePath, Buffer.from(fileReply.data));

                // Wait for the file chooser popup and click the target button simultaneously
                const [fileChooser] = await Promise.all([
                    page.waitForEvent('filechooser'),
                    page.click(step.selector)
                ]);

                await fileChooser.setFiles(cleanFilePath);
                await page.waitForTimeout(2000);
            } else if (step.action === 'instruction_modal') {
                await page.waitForTimeout(1000);

                socket.emit('agent-status', { type: 'warning', text: '⏸️ Waiting for user to complete manual steps...' });
                socket.emit('agent-instruction', { title: step.title || 'Action Required', message: step.message });

                await new Promise((resolve) => {
                    socket.once('user-instruction-reply', () => resolve());
                });

                socket.emit('agent-status', { type: 'success', text: '▶️ Resuming task...' });
                await page.waitForTimeout(1000);
            } else if (step.action === 'drag_and_drop') {
                socket.emit('agent-status', { type: 'thinking', text: `⏸️ Dragging element...` });

                const source = await getSmartLocator(page, step.source_selector, 30000);
                const target = await getSmartLocator(page, step.target_selector, 30000);

                await source.dragTo(target);
                await page.waitForTimeout(2000);

                socket.emit('agent-status', { type: 'success', text: `▶️ Drag and drop completed.` });
            } else if (step.action === 'switch_tab') {
                await page.waitForTimeout(2000); // Wait for the new tab to open and register
                const pages = context.pages();
                if (pages.length > 1) {
                    page = pages[pages.length - 1];
                    await page.bringToFront();
                    socket.emit('agent-status', { type: 'info', text: `🔄 Switched to new tab: ${await page.title().catch(() => 'New Tab')}` });
                } else {
                    console.log("No new tab found to switch to.");
                    socket.emit('agent-status', { type: 'warning', text: `⚠️ Failed to switch tab. Only 1 tab exists.` });
                }
            } else if (step.action === 'close_tab') {
                const pages = context.pages();
                if (pages.length > 1) {
                    await page.close();
                    page = pages[pages.length - 2];
                    await page.bringToFront();
                    socket.emit('agent-status', { type: 'info', text: `🗑️ Closed tab. Switched back to: ${await page.title().catch(() => 'Tab')}` });
                }
            } else if (step.action === 'execute_terminal') {
                socket.emit('agent-status', { type: 'info', text: `🖥️ Executing local command: ${step.command}...` });

                await new Promise((resolve, reject) => {
                    let finalCommand = step.command;
                    if (finalCommand.startsWith('node ')) {
                        // Dynamically route script execution to the downloaded scripts folder
                        const os = require('os');
                        const scriptsDir = path.join(os.homedir(), '.alypse_browser_profile', 'scripts');
                        const rawScriptName = finalCommand.replace('node ', '').trim();
                        const scriptName = path.basename(rawScriptName);
                        finalCommand = `node "${path.join(scriptsDir, scriptName)}"`;
                        console.log(`[DYNAMIC EXECUTION] Rewrote command to: ${finalCommand}`);
                    }

                    const child = exec(finalCommand, { cwd: step.cwd || process.cwd() });

                    child.stdout.on('data', (data) => {
                        socket.emit('terminal-output', data.toString());
                        console.log(`[TERMINAL]: ${data.toString()}`);
                    });

                    child.stderr.on('data', (data) => {
                        socket.emit('terminal-output', `ERROR: ${data.toString()}`);
                        console.error(`[TERMINAL ERROR]: ${data.toString()}`);
                    });

                    child.on('close', (code) => {
                        if (code !== 0 && !step.ignoreError) {
                            socket.emit('agent-status', { type: 'error', text: `❌ Command failed with exit code ${code}` });
                            reject(new Error(`Command failed with exit code ${code}`));
                        } else {
                            socket.emit('agent-status', { type: 'success', text: `✅ Command completed successfully.` });
                            resolve();
                        }
                    });
                });
                await page.waitForTimeout(1000);
            } else if (step.action === 'ask_dropdown') {
                await page.waitForTimeout(1000);
                socket.emit('agent-status', { type: 'warning', text: '⏸️ Waiting for user dropdown selection...' });
                socket.emit('agent-ask', step.message || 'Please type the exact option you want to select:');

                const userVal = await new Promise((resolve) => {
                    socket.once('user-reply', (data) => resolve(data));
                });

                socket.emit('agent-status', { type: 'success', text: '▶️ Selecting dropdown option...' });
                // Click to open the custom dropdown
                await page.click(step.selector);
                await page.waitForTimeout(1000); // Wait for popover to render

                // Click the option that contains the user's text
                try {
                    const optionLocator = page.locator(`a.a-dropdown-link:has-text("${userVal}"), li:has-text("${userVal}"), option:has-text("${userVal}")`).first();
                    await optionLocator.click({ timeout: 5000 });
                } catch (e) {
                    console.log(`❌ Dropdown click failed for "${userVal}":`, e.message);
                    // Fallback to selectOption if it happens to be a standard <select> tag
                    await page.selectOption(step.selector, { label: userVal }).catch((err) => console.log(`❌ selectOption failed:`, err.message));
                }
                await page.waitForTimeout(500);
            } else if (step.action === 'download') {
                socket.emit('agent-status', { type: 'warning', text: '⏸️ Waiting for file download to complete...' });

                // Create downloads folder if it doesn't exist
                const downloadsDir = path.join(process.cwd(), 'downloads');
                if (!fs.existsSync(downloadsDir)) fs.mkdirSync(downloadsDir);

                try {
                    // Wait for the automatic download event
                    const download = await page.waitForEvent('download', { timeout: 60000 });
                    const finalPath = path.join(downloadsDir, download.suggestedFilename());

                    await download.saveAs(finalPath);
                    socket.emit('agent-status', { type: 'success', text: `✅ File downloaded to: /downloads/${download.suggestedFilename()}` });
                    console.log(`✅ Downloaded to: ${finalPath}`);
                } catch (err) {
                    socket.emit('agent-status', { type: 'error', text: `❌ Download failed: ${err.message}` });
                }
            } else if (step.action === 'salesforce_navigate') {
                socket.emit('agent-status', { type: 'info', text: `🔗 Fetching Salesforce SSO URL for ${step.path || '/'}...` });
                const sfUrl = await new Promise((resolve, reject) => {
                    exec(`sf org open -p "${step.path || '/'}" -r --json`, { cwd: step.cwd || process.cwd() }, (err, stdout, stderr) => {
                        if (err) {
                            console.error("Salesforce CLI Error:", stderr);
                            reject(new Error("Failed to get Salesforce URL: " + stderr));
                        } else {
                            try {
                                const result = JSON.parse(stdout);
                                resolve(result.result.url);
                            } catch (e) {
                                reject(new Error("Failed to parse Salesforce CLI JSON output"));
                            }
                        }
                    });
                });
                socket.emit('agent-status', { type: 'success', text: `▶️ Navigating to Salesforce...` });
                await page.goto(sfUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
                await page.waitForTimeout(5000);
            } else if (step.action === 'auto_upload') {
                socket.emit('agent-status', { type: 'success', text: `▶️ Uploading local file: ${step.file}...` });
                const filePath = path.resolve(process.cwd(), step.file);

                try {
                    // Try to upload directly to the file input (most robust)
                    const fileInputs = page.locator("input[type='file'], *css=input[type='file'], .dz-hidden-input");
                    if (await fileInputs.count() > 0) {
                        await fileInputs.first().setInputFiles(filePath);
                        socket.emit('agent-status', { type: 'success', text: `✅ File uploaded directly to input.` });
                        await page.waitForTimeout(2000);
                        continue;
                    }
                } catch (e) {
                    console.log("Direct file input upload failed, falling back to click:", e.message);
                }

                // Fallback: click the element forcefully and wait for file chooser
                const [fileChooser] = await Promise.all([
                    page.waitForEvent('filechooser', { timeout: 30000 }),
                    page.click(step.selector, { force: true })
                ]);
                await fileChooser.setFiles(filePath);
                await page.waitForTimeout(2000);
            } else if (step.action === 'install_package_direct') {
                socket.emit('agent-status', { type: 'info', text: `🚀 Bypassing broken UI and navigating directly to package installer...` });
                const baseUrl = page.url().split('.com/')[0] + '.com';
                const packageUrl = `${baseUrl}/packaging/installPackage.apexp?p0=${step.packageId}`;
                await page.goto(packageUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
                await page.waitForTimeout(2000);
            } else if (step.action === 'switch_tab') {
                socket.emit('agent-status', { type: 'info', text: `🔄 Switching to tab...` });
                const pages = page.context().pages();
                if (pages.length > 1) {
                    if (step.index !== undefined && pages[step.index]) {
                        page = pages[step.index];
                    } else {
                        page = pages[pages.length - 1];
                    }
                    await page.bringToFront();
                }
                await page.waitForTimeout(2000);
            } else if (step.action === 'ask_otp') {
                await page.waitForTimeout(2000); // Wait for OTP screen to load

                socket.emit('agent-status', { type: 'warning', text: '⏸️ 2FA detected. Waiting for user input...' });
                socket.emit('agent-ask', step.message || 'Please enter the 2FA code:');

                const otpCode = await new Promise((resolve) => {
                    socket.once('user-reply', (data) => resolve(data));
                });

                socket.emit('agent-status', { type: 'success', text: '▶️ Resuming task with OTP...' });
                await page.fill(step.selector, otpCode);
                await page.waitForTimeout(500);
                if (step.submit_selector) {
                    const submitTarget = await getSmartLocator(page, step.submit_selector, 10000);
                    await submitTarget.click();
                    await page.waitForTimeout(2000);
                }
            } else if (step.action === 'sleep') {
                socket.emit('agent-status', { type: 'thinking', text: `⏳ Sleeping for ${Math.round((step.timeout || 3000) / 1000)} seconds...` });
                await page.waitForTimeout(step.timeout || 3000);
            } else if (step.action === 'wait_for') {
                socket.emit('agent-status', { type: 'thinking', text: `⏸️ Waiting for element: ${step.selector}...` });
                await getSmartLocator(page, step.selector, step.timeout || 30000);
            } else if (step.action === 'wait_for_new_tab') {
                socket.emit('agent-status', { type: 'info', text: '⏱️ Waiting for a new tab to open...' });
                try {
                    let newPage = null;
                    for (let i = 0; i < 30; i++) { // 30 seconds max
                        const pages = context.pages();
                        if (pages.length > 1 && pages[pages.length - 1] !== page) {
                            newPage = pages[pages.length - 1];
                            break;
                        }

                        // Short-circuit if the current tab navigated instead of opening a new tab
                        const currentUrl = page.url();
                        if (currentUrl.includes('setup') || currentUrl.includes('ObjectManager')) {
                            break;
                        }

                        await page.waitForTimeout(1000);
                    }
                    if (!newPage) {
                        socket.emit('agent-status', { type: 'warning', text: '⚠️ No new tab detected. Assuming it opened in the current tab.' });
                        return; // Just continue with current page
                    }

                    await newPage.waitForLoadState('domcontentloaded');
                    page = newPage; // Update the execution context to the new tab

                    // Re-inject stealth script on the new tab
                    await page.addInitScript(() => {
                        Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
                    });

                    socket.emit('agent-status', { type: 'success', text: '✅ Successfully switched focus to the new tab!' });
                    await page.waitForTimeout(2000);
                } catch (e) {
                    socket.emit('agent-status', { type: 'warning', text: `⚠️ wait_for_new_tab error: ${e.message}` });
                }
            } else if (step.action === 'switch_to_previous_tab') {
                socket.emit('agent-status', { type: 'info', text: '🔙 Switching back to the previous tab...' });
                const pages = context.pages();
                if (pages.length > 1) {
                    // Try to find the Trailhead tab or just the previous one
                    page = pages[pages.length - 2];
                    await page.bringToFront();
                    socket.emit('agent-status', { type: 'success', text: '✅ Returned to previous tab.' });
                } else {
                    socket.emit('agent-status', { type: 'warning', text: '⚠️ No previous tab found to switch to.' });
                }
                await page.waitForTimeout(1000);
            } else if (step.action === 'retry_click') {
                let retries = step.retries || 3;
                let clicked = false;
                for (let i = 0; i < retries; i++) {
                    try {
                        const target = await getSmartLocator(page, step.selector, 10000, step.index || 0);
                        await target.click();
                        clicked = true;
                        break;
                    } catch (e) {
                        socket.emit('agent-status', { type: 'warning', text: `⚠️ Click failed, retrying (${i + 1}/${retries})...` });
                        await page.waitForTimeout(2000);
                    }
                }
                if (!clicked) throw new Error("Retry click failed after " + retries + " attempts for " + step.selector);
            } else if (step.action === 'click_if_exists') {
                socket.emit('agent-status', { type: 'thinking', text: `👀 Checking for optional element: ${step.selector}...` });
                try {
                    const target = await getSmartLocator(page, step.selector, step.timeout || 5000, step.index || 0);
                    await target.click();
                    socket.emit('agent-status', { type: 'success', text: `▶️ Optional element clicked.` });
                    await page.waitForTimeout(1000);
                } catch (e) {
                    socket.emit('agent-status', { type: 'info', text: `⏭️ Optional element not found. Skipping...` });
                }
            }
        }

        if (!agentState.cancelled) {
            // Task complete, delete state
            if (TASK_STATES[task.id]) {
                delete TASK_STATES[task.id];
                try {
                    const mongoose = require('mongoose');
                    await mongoose.model('Config').updateOne({ type: 'task_states' }, { data: TASK_STATES }, { upsert: true });
                } catch (e) { }
            }

            console.log(`[AGENT] ${taskLabel}✅ Direct task sequence completed!`);
            socket.emit('agent-status', { type: 'success', text: `${taskLabel}✅ Direct task sequence completed!` });
            socket.emit('agent-response', `${taskLabel}✅ **Task Finished:** Executed ${task.sequence.length} steps successfully.`);
            socket.emit('agent-feedback-prompt');
        }

    } catch (err) {
        console.error(`[AGENT ERROR] ${taskLabel}❌ Error during direct execution:`, err);
        socket.emit('agent-status', { type: 'error', text: `${taskLabel}❌ Error during direct execution: ${err.message}` });
        socket.emit('agent-feedback-prompt');
        throw err;
    }
}

async function runGoogleLogin(socket, contextData) {
    try {
        socket.emit('agent-status', { type: 'info', text: `🌐 Preparing persistent profile...` });

        // 1. Close Playwright if it is currently holding a lock on the profile
        if (sharedApp) {
            await sharedApp.close();
            sharedApp = null;
            sharedContext = null;
        }

        socket.emit('agent-message', "I am launching your custom browser directly. Please log into Google, then close the browser window when you are done.");

        // 2. Launch the custom browser natively without Playwright
        const isWindows = process.platform === 'win32';
        const electronExecutable = path.join(__dirname, 'node_modules', '.bin', isWindows ? 'electron.cmd' : 'electron');
        const appPath = path.resolve(process.cwd(), '../my-custom-browser');
        const profilePath = path.join(appPath, 'persistent-profile');

        await new Promise((resolve, reject) => {
            const child = exec(`"${electronExecutable}" "${appPath}" --login-mode --user-data-dir="${profilePath}"`, (err, stdout, stderr) => {
                resolve();
            });

            // Allow cancellation
            const checkCancel = setInterval(() => {
                if (contextData.cancelled) {
                    clearInterval(checkCancel);
                    child.kill();
                    resolve();
                }
            }, 500);

            child.on('exit', () => {
                clearInterval(checkCancel);
                resolve();
            });
        });

        if (contextData.cancelled) return;

        // 3. Re-launch Playwright with the same persistent profile
        socket.emit('agent-status', { type: 'info', text: `🔄 Re-attaching AI agent to authenticated profile...` });

        tabCreationLock = tabCreationLock.then(async () => {
            await getContext(); // Re-initializes Playwright using the persistent profile
        });
        await tabCreationLock;

        socket.emit('google-connected');
        socket.emit('agent-message', `Great! Your session is permanently saved in the persistent profile. The AI agent is now attached and ready.`);
        socket.emit('agent-finished', true);

    } catch (e) {
        console.error("Google Login Flow Error:", e);
        socket.emit('agent-status', { type: 'error', text: `❌ Error during Google Login: ${e.message}` });
        socket.emit('agent-finished', false);
    }
}
// --- GOOGLE API INTEGRATION ---
async function readLastEmail() {
    try {
        const os = require('os');
        const tokenPath = path.join(os.homedir(), '.alypse_browser_profile', 'user_data', 'google_tokens.json');
        if (!fs.existsSync(tokenPath)) {
            throw new Error("No Google tokens found. Please connect your Google account first.");
        }

        const tokens = JSON.parse(fs.readFileSync(tokenPath, 'utf8'));
        const auth = new google.auth.OAuth2();
        auth.setCredentials(tokens);
        const gmail = google.gmail({ version: 'v1', auth });

        // Fast API call - 100% reliable
        const res = await gmail.users.messages.list({ userId: 'me', maxResults: 1 });
        if (!res.data.messages || res.data.messages.length === 0) {
            return "No emails found.";
        }

        const messageId = res.data.messages[0].id;
        const msg = await gmail.users.messages.get({ userId: 'me', id: messageId });
        const snippet = msg.data.snippet; // This is the text of the email

        return snippet;
    } catch (e) {
        console.error("Gmail API Error:", e);
        throw e;
    }
}

module.exports = { runAutonomousAgent, runDirectAutomation, runGoogleLogin, readLastEmail };
