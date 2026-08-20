const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require('path');

chromium.use(stealth);

const genAI = new GoogleGenerativeAI('AQ.Ab8RN6ISJ61torhHgB8lLMnGNSCnPjQmj4lhm4Y0XypRg0YHDA');
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// Retry helper: if the AI is overloaded, wait and try again
async function generateWithRetry(contents, retries = 3, delayMs = 5000) {
    for (let i = 0; i < retries; i++) {
        try {
            const result = await model.generateContent(contents);
            return result;
        } catch (err) {
            if (i < retries - 1 && (err.status === 503 || err.status === 429)) {
                console.log(`⏳ AI overloaded, retrying in ${delayMs / 1000}s... (attempt ${i + 1}/${retries})`);
                await new Promise(r => setTimeout(r, delayMs));
            } else {
                throw err;
            }
        }
    }
}

async function runAutonomousAgent(userTask) {
    const os = require('os');
    const userDataDir = path.join(os.homedir(), '.alypse_browser_profile', 'user_data');
    const context = await chromium.launchPersistentContext(userDataDir, {
        headless: false,
        args: ['--disable-blink-features=AutomationControlled'],
    });
    const page = await context.newPage();

    await page.goto('https://www.google.com');

    let isTaskDone = false;
    let step = 1;

    while (!isTaskDone && step <= 5) { // Limit to 5 steps to save tokens
        console.log(`\n--- Step ${step}: AI is thinking... ---`);

        const screenshot = await page.screenshot();
        const base64Image = screenshot.toString('base64');

        const prompt = `
        The user goal is: "${userTask}"
        Current Page URL: ${page.url()}
        
        Look at this screenshot and decide the next move.
        If you found the answer to the user's goal, start your response with "FINISH: [the answer]".
        If you need to click or type to make progress, output ONLY a JavaScript one-liner that can be run with page.evaluate().
        Do NOT use markdown code blocks. Output raw JavaScript only.
        Example outputs:
        - document.querySelector('[name="q"]').value = 'Tesla Model 3 price'; document.querySelector('[name="q"]').closest('form').submit();
        - document.querySelector('h3').closest('a').click();
        `;

        const result = await generateWithRetry([
            prompt,
            { inlineData: { data: base64Image, mimeType: "image/png" } },
        ]);

        const aiResponse = result.response.text().trim().replace(/```javascript|```js|```/g, "").trim();

        if (aiResponse.startsWith("FINISH:")) {
            console.log("\n🏁 GOAL REACHED!");
            console.log("📋 Result:", aiResponse.replace("FINISH:", "").trim());
            isTaskDone = true;
        } else {
            console.log(`🤖 AI Action: ${aiResponse}`);
            try {
                await page.evaluate(aiResponse);
                // Give the page time to load after an action
                await new Promise(r => setTimeout(r, 3000));
            } catch (err) {
                console.log("❌ Action failed, trying again next step...", err.message);
            }
        }
        step++;
    }

    if (!isTaskDone) {
        console.log("\n⏱️ Reached max steps. Task may need more steps to complete.");
    }

    console.log("\n✅ Session complete. Browser will stay open.");
    // Browser stays open — close it manually when you're done!
}

// TRY A MULTI-STEP TASK
runAutonomousAgent("Find the price of a Tesla Model 3 and tell me");
