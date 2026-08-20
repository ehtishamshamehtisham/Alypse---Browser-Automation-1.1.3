const { app, BrowserWindow, session } = require('electron');
const fs = require('fs');
const path = require('path');

// Disable automation flags just in case
app.commandLine.appendSwitch('disable-blink-features', 'AutomationControlled');

let checkInterval;

app.on('ready', () => {
    const win = new BrowserWindow({
        width: 1000,
        height: 800,
        title: 'Secure Google Login',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            partition: 'persist:google-login-temp'
        }
    });

    // Set normal user agent
    win.webContents.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36');
    win.setMenu(null);
    win.loadURL('https://accounts.google.com/signin');

    const ses = session.fromPartition('persist:google-login-temp');

    checkInterval = setInterval(async () => {
        try {
            const cookies = await ses.cookies.get({ url: 'https://google.com' });
            const hasSSID = cookies.some(c => c.name === 'SSID');
            const hasSID = cookies.some(c => c.name === 'SID');
            
            if (hasSSID && hasSID) {
                // User is successfully logged in!
                clearInterval(checkInterval);
                
                // Get ALL cookies for all google domains to be safe
                const allCookies = await ses.cookies.get({});
                const googleCookies = allCookies.filter(c => c.domain.includes('google.com') || c.domain.includes('youtube.com'));
                
                fs.writeFileSync(path.join(__dirname, 'google-cookies.json'), JSON.stringify(googleCookies, null, 2));
                
                // Clear the partition so it's fresh next time
                await ses.clearStorageData();
                app.quit();
            }
        } catch (e) {
            console.error(e);
        }
    }, 2000);
});

app.on('window-all-closed', () => {
    app.quit();
});
