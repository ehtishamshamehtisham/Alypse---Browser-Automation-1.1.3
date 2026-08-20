const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: require('path').join(__dirname, '../browser-agent/.env') });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function runNativeAgent(task, view, mainWindow) {
    const sendStatus = (msg) => mainWindow.webContents.send('ai-response', msg);
    
    sendStatus('Thinking...');
    
    try {
        const image = await view.webContents.capturePage();
        const base64Image = image.toPNG().toString('base64');
        const currentUrl = view.webContents.getURL();
        
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent([
            `
USER GOAL: "${task}"
CURRENT URL: ${currentUrl}

### YOUR MISSION:
1. Look at the screenshot of the browser tab. 
2. Determine the single best Javascript command to execute to move towards the goal.
3. If you need to click a button, output ONLY the Javascript to click it. (e.g. document.querySelector('.btn').click();)
4. If you need to search or navigate, output ONLY the Javascript to do it. (e.g. window.location.href = 'https://google.com'; or document.querySelector('input').value='test'; document.querySelector('form').submit();)
5. If the goal is complete, output exactly: "FINISH: [explanation]"
6. DO NOT use markdown blocks. Output raw Javascript code.
            `,
            { inlineData: { data: base64Image, mimeType: "image/png" } }
        ]);
        
        let jsCode = result.response.text().trim();
        jsCode = jsCode.replace(/```javascript|```js|```/g, "").trim();
        
        console.log(`\n--- ✨ AI DECISION ---\n${jsCode}\n------------------------------\n`);
        
        if (jsCode.startsWith('FINISH:')) {
            sendStatus('✅ ' + jsCode.substring(7).trim());
            return;
        }
        
        sendStatus('Executing action...');
        await view.webContents.executeJavaScript(jsCode);
        
        // Wait for potential navigation or rendering
        setTimeout(() => {
            sendStatus('Action completed. Type next instruction!');
        }, 2000);
        
    } catch (err) {
        console.error("AI Error:", err);
        sendStatus('❌ Error: ' + err.message);
    }
}

module.exports = { runNativeAgent };
