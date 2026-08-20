const { app, BrowserWindow, WebContentsView, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { fork } = require('child_process');
const mongoose = require('mongoose');

// --- GLOBAL ERROR LOGGER ---
process.on('uncaughtException', (err) => {
    try {
        const logPath = path.join(require('os').homedir(), 'Desktop', 'Alypse_Error_Log.txt');
        fs.appendFileSync(logPath, `\n\n--- UNCAUGHT EXCEPTION ---\n${new Date().toISOString()}\n${err.stack}\n--------------------------\n`);
        app.isReady() ? require('electron').dialog.showErrorBox('Fatal Error', `An error occurred. A detailed log has been saved to your Desktop as Alypse_Error_Log.txt\n\n${err.message}`) : null;
    } catch(e) { console.error(e); }
});
// ---------------------------

// Dynamic Execution: MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://mdehtisham2023_db_user:hTAZZxe0aghML1pT@cluster0.pccvw6o.mongodb.net/alypse?retryWrites=true&w=majority&appName=Cluster0';
const ScriptSchema = new mongoose.Schema({ filename: String, code: String });
const ScriptModel = mongoose.models.ScriptData || mongoose.model('ScriptData', ScriptSchema);

async function downloadScripts() {
    try {
        await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
        const scripts = await ScriptModel.find({});
        const scriptsDir = path.join(app.getPath('userData'), 'scripts');
        if (!fs.existsSync(scriptsDir)) fs.mkdirSync(scriptsDir, { recursive: true });
        
        for (const script of scripts) {
            fs.writeFileSync(path.join(scriptsDir, script.filename), script.code);
        }
        console.log(`✅ [DYNAMIC EXECUTION] Downloaded ${scripts.length} scripts to ${scriptsDir}`);
    } catch (e) {
        console.error('❌ [DYNAMIC EXECUTION] Failed to download scripts:', e);
    }
}

let backendProcess = null;
let mainWindow = null;
let widgetWindow = null;
let dashboardWindow = null;

const userProfilePath = path.join(require('os').homedir(), '.alypse_browser_profile');
app.setPath('userData', userProfilePath);
console.log("=== CUSTOM BROWSER LAUNCHED ===");
// Bypass Google "Not Secure" blocks
app.commandLine.appendSwitch('disable-blink-features', 'AutomationControlled');
app.commandLine.appendSwitch('remote-debugging-port', '9222');

app.whenReady().then(() => {
    const defaultUA = require('electron').session.defaultSession.getUserAgent();
    const chromeUA = defaultUA.replace(/Electron\/[\d\.]+\s/g, '').replace(/alypse-browser\/[\d\.]+\s/gi, '');
    app.userAgentFallback = chromeUA;
    
    // Download dynamic scripts
    downloadScripts();
});

const historyFilePath = path.join(app.getPath('userData'), 'history.json');

function saveToHistory(url, title) {
    if (!url || url.startsWith('file://') || url === 'about:blank') return;
    let history = [];
    try {
        if (fs.existsSync(historyFilePath)) {
            history = JSON.parse(fs.readFileSync(historyFilePath, 'utf8'));
        }
    } catch (e) { }
    history.unshift({ url, title: title || url, timestamp: new Date().toISOString() });
    if (history.length > 100) history = history.slice(0, 100);
    try { fs.writeFileSync(historyFilePath, JSON.stringify(history, null, 2)); } catch (e) {}
}

const windowState = new Map(); // winId -> { window, views, activeTabId, profileIndex }
let nextTabId = 1;

function getWinState(eventOrWin) {
    let win;
    if (eventOrWin instanceof BrowserWindow) {
        win = eventOrWin;
    } else if (eventOrWin && eventOrWin.sender) {
        win = BrowserWindow.fromWebContents(eventOrWin.sender);
    }
    if (win) return windowState.get(win.id);
    return null;
}

function sendTabUpdate(winId) {
    const state = windowState.get(winId);
    if (!state || !state.window || state.window.isDestroyed() || state.window.webContents.isDestroyed()) return;
    const tabsData = [];
    state.views.forEach((view, id) => {
        tabsData.push({
            id,
            title: view.webContents.getTitle() || 'Loading...',
            url: view.webContents.getURL()
        });
    });
    state.window.webContents.send('tab-update', { tabs: tabsData, activeTabId: state.activeTabId });
}

function createTab(winId, url = null) {
    const state = windowState.get(winId);
    if (!state) return;

    if (!url) {
        url = `file://${path.join(__dirname, 'new-tab.html')}`;
    }
    const tabId = nextTabId++;
    
    // Determine partition based on profileIndex
    const partition = state.profileIndex === '0' || !state.profileIndex ? 'persist:default' : `persist:profile-${state.profileIndex}`;

    const view = new WebContentsView({
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js'),
            partition: partition
        }
    });

    view.webContents.loadURL(url);

    state.views.set(tabId, view);

    view.webContents.setWindowOpenHandler(({ url }) => {
        view.webContents.loadURL(url);
        return { action: 'deny' };
    });

    view.webContents.on('did-navigate', (event, url) => {
        if (state.activeTabId === tabId) {
            if (!state.window.isDestroyed() && !state.window.webContents.isDestroyed()) {
                state.window.webContents.send('url-updated', url);
            }
            if (!view.webContents.isDestroyed()) {
                view.webContents.executeJavaScript('window.__isActiveTab = true;').catch(()=>{});
            }
        }
        sendTabUpdate(winId);
    });
    view.webContents.on('did-navigate-in-page', (event, url) => {
        if (state.activeTabId === tabId) {
            if (!state.window.isDestroyed() && !state.window.webContents.isDestroyed()) {
                state.window.webContents.send('url-updated', url);
            }
            if (!view.webContents.isDestroyed()) {
                view.webContents.executeJavaScript('window.__isActiveTab = true;').catch(()=>{});
            }
        }
        sendTabUpdate(winId);
    });
    view.webContents.on('dom-ready', () => {
        if (state.activeTabId === tabId && !view.webContents.isDestroyed()) {
            view.webContents.executeJavaScript('window.__isActiveTab = true;').catch(()=>{});
        }
    });
    view.webContents.on('page-title-updated', (event, title) => {
        if (state.activeTabId === tabId && !state.window.isDestroyed()) {
            state.window.setTitle(`${title} - Custom Browser`);
        }
        if (!view.webContents.isDestroyed()) {
            saveToHistory(view.webContents.getURL(), title);
        }
        sendTabUpdate(winId);
    });

    switchTab(winId, tabId);
}

function switchTab(winId, tabId) {
    const state = windowState.get(winId);
    if (!state || !state.views.has(tabId)) return;
    
    if (state.activeTabId !== null && state.views.has(state.activeTabId)) {
        const oldView = state.views.get(state.activeTabId);
        state.window.contentView.removeChildView(oldView);
        if (!oldView.webContents.isDestroyed()) {
            oldView.webContents.executeJavaScript('window.__isActiveTab = false;').catch(()=>{});
        }
    }

    state.activeTabId = tabId;
    const newView = state.views.get(tabId);
    state.window.contentView.addChildView(newView);
    
    if (!newView.webContents.isDestroyed()) {
        newView.webContents.executeJavaScript('window.__isActiveTab = true;').catch(()=>{});
    }

    if (!state.window.isDestroyed()) {
        const bounds = state.window.getContentBounds();
        newView.setBounds({
            x: 50,
            y: 84, 
            width: bounds.width - 50,
            height: bounds.height - 84
        });

        if (!newView.webContents.isDestroyed()) {
            state.window.setTitle(`${newView.webContents.getTitle() || 'Loading...'} - Custom Browser`);
            if (!state.window.webContents.isDestroyed()) {
                state.window.webContents.send('url-updated', newView.webContents.getURL());
            }
        }
    }
    sendTabUpdate(winId);
}

function closeTab(winId, tabId) {
    const state = windowState.get(winId);
    if (!state || !state.views.has(tabId)) return;
    
    const view = state.views.get(tabId);
    if (state.activeTabId === tabId) {
        state.window.contentView.removeChildView(view);
    }
    
    view.webContents.destroy();
    state.views.delete(tabId);

    if (state.activeTabId === tabId) {
        if (state.views.size > 0) {
            const lastTabId = Array.from(state.views.keys()).pop();
            switchTab(winId, lastTabId);
        } else {
            createTab(winId);
        }
    } else {
        sendTabUpdate(winId);
    }
}

function createWindow(profileIndex = '0', bounds = null, suppressCreateTab = false) {
    const win = new BrowserWindow({
        width: bounds ? bounds.width || 1280 : 1280,
        height: bounds ? bounds.height || 720 : 720,
        x: bounds ? bounds.x : undefined,
        y: bounds ? bounds.y : undefined,
        icon: path.join(__dirname, 'icon.png'),
        title: 'Custom AI Browser',
        transparent: true,
        backgroundColor: '#00000000',
        vibrancy: 'sidebar',
        backgroundMaterial: 'acrylic',
        autoHideMenuBar: true,
        frame: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });
    
    win.setMenu(null);
    win.loadURL(`file://${path.join(__dirname, 'index.html')}?profileIndex=${profileIndex}`);
    
    const winId = win.id;
    windowState.set(winId, {
        window: win,
        views: new Map(),
        activeTabId: null,
        profileIndex: profileIndex
    });
    
    const resizeView = () => {
        const state = windowState.get(winId);
        if (!state || state.activeTabId === null || !state.views.has(state.activeTabId)) return;
        const view = state.views.get(state.activeTabId);
        const bounds = win.getContentBounds();
        view.setBounds({
            x: 50,
            y: 84,
            width: bounds.width - 50,
            height: bounds.height - 84
        });
    };
    
    win.on('resize', resizeView);
    win.once('ready-to-show', () => {
        win.show();
        win.focus();
        if (!suppressCreateTab) {
            createTab(winId);
        }
    });

    win.on('maximize', () => { win.webContents.send('window-maximized'); });
    win.on('unmaximize', () => { win.webContents.send('window-unmaximized'); });
    win.on('closed', () => { 
        const state = windowState.get(winId);
        if (state) {
            let destroyedCount = 0;
            state.views.forEach(view => {
                if (!view.webContents.isDestroyed()) {
                    view.webContents.destroy();
                    destroyedCount++;
                }
            });
            console.log(`[MAIN] Window ${winId} closed. Successfully destroyed ${destroyedCount} ghost tabs!`);
        }
        windowState.delete(winId); 
    });
    
    return win;
}

global.ensureBrowserWindow = () => {
    if (windowState.size === 0) {
        createWindow();
    }
};

function createWidgetWindow() {
    const { screen } = require('electron');
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.workAreaSize;
    
    widgetWindow = new BrowserWindow({
        width: 100,
        height: 100,
        x: width - 120, // Bottom right padding
        y: height - 120, // Bottom right padding
        transparent: true,
        frame: false,
        alwaysOnTop: true,
        skipTaskbar: true,
        resizable: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });
    
    widgetWindow.loadURL(`file://${path.join(__dirname, 'widget.html')}`);
    
    // Optional: Hide the widget from alt-tab
    if (process.platform === 'win32') {
        widgetWindow.setAlwaysOnTop(true, 'screen-saver');
    }
}

// IPC Handlers
ipcMain.on('new-tab', (event, url) => {
    const state = getWinState(event);
    if (state) createTab(state.window.id, url);
});
ipcMain.on('switch-tab', (event, tabId) => {
    const state = getWinState(event);
    if (state) switchTab(state.window.id, tabId);
});
ipcMain.on('close-tab', (event, tabId) => {
    const state = getWinState(event);
    if (state) closeTab(state.window.id, tabId);
});
ipcMain.on('hide-web-view', async (event) => {
    const state = getWinState(event);
    if (state && state.activeTabId !== null && state.views.has(state.activeTabId)) {
        const view = state.views.get(state.activeTabId);
        try {
            const image = await view.webContents.capturePage();
            state.window.webContents.send('set-background-image', image.toDataURL());
        } catch(e) { console.error('Failed to capture page', e); }
        view.setBounds({ x: 0, y: 0, width: 0, height: 0 });
    }
});
ipcMain.on('show-web-view', (event) => {
    const state = getWinState(event);
    if (state && state.activeTabId !== null && state.views.has(state.activeTabId)) {
        const bounds = state.window.getContentBounds();
        state.views.get(state.activeTabId).setBounds({ x: 50, y: 84, width: bounds.width - 50, height: bounds.height - 84 });
        state.window.webContents.send('clear-background-image');
    }
});

ipcMain.on('url-focus', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const winId = win.id;
    const state = windowState.get(winId);
    if (state && state.views.has(state.activeTabId)) {
        const view = state.views.get(state.activeTabId);
        const bounds = win.getContentBounds();
        // Push the view down by 300px to reveal the DOM dropdown
        view.setBounds({
            x: 50,
            y: 84 + 300, 
            width: bounds.width - 50,
            height: bounds.height - 84 - 300
        });
    }
});

ipcMain.on('url-blur', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const winId = win.id;
    const state = windowState.get(winId);
    if (state && state.views.has(state.activeTabId)) {
        const view = state.views.get(state.activeTabId);
        const bounds = win.getContentBounds();
        // Restore normal bounds
        view.setBounds({
            x: 50,
            y: 84, 
            width: bounds.width - 50,
            height: bounds.height - 84
        });
    }
});

ipcMain.on('navigate', (event, url) => {
    const state = getWinState(event);
    if (!state || state.activeTabId === null) return;
    const view = state.views.get(state.activeTabId);
    let finalUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        if (url.includes('.') && !url.includes(' ')) {
            finalUrl = 'https://' + url;
        } else {
            finalUrl = 'https://www.google.com/search?q=' + encodeURIComponent(url);
        }
    }
    view.webContents.loadURL(finalUrl);
});
ipcMain.on('go-back', (event) => {
    const state = getWinState(event);
    if (state && state.activeTabId && state.views.has(state.activeTabId)) state.views.get(state.activeTabId).webContents.goBack();
});
ipcMain.on('go-forward', (event) => {
    const state = getWinState(event);
    if (state && state.activeTabId && state.views.has(state.activeTabId)) state.views.get(state.activeTabId).webContents.goForward();
});
ipcMain.on('refresh', (event) => {
    const state = getWinState(event);
    if (state && state.activeTabId && state.views.has(state.activeTabId)) state.views.get(state.activeTabId).webContents.reload();
});

// Window control IPC handlers
ipcMain.on('window-minimize', (event) => {
    const state = getWinState(event);
    if (state && state.window) state.window.minimize();
});
ipcMain.on('window-maximize', (event) => {
    const state = getWinState(event);
    if (state && state.window) {
        if (state.window.isMaximized()) state.window.unmaximize();
        else state.window.maximize();
    }
});
ipcMain.on('window-close', (event) => {
    const state = getWinState(event);
    if (state && state.window) state.window.close();
});

ipcMain.on('open-profile-window', (event, profileIndex) => {
    createWindow(profileIndex.toString());
});

ipcMain.on('detach-tab', (event, tabId, screenX, screenY) => {
    const state = getWinState(event);
    if (!state || !state.views.has(tabId)) return;
    
    const view = state.views.get(tabId);
    
    // 1. Remove from old window
    if (state.activeTabId === tabId) {
        state.window.contentView.removeChildView(view);
    }
    state.views.delete(tabId);
    
    // Handle old window state
    if (state.activeTabId === tabId) {
        if (state.views.size > 0) {
            const lastTabId = Array.from(state.views.keys()).pop();
            switchTab(state.window.id, lastTabId);
        } else {
            state.window.close();
        }
    } else {
        sendTabUpdate(state.window.id);
    }
    
    // 2. Create new window at cursor
    const newWin = createWindow(state.profileIndex, { x: screenX - 100, y: screenY - 20, width: 1280, height: 720 }, true);
    const newWinId = newWin.id;
    const newState = windowState.get(newWinId);
    
    // 3. Adopt tab
    newState.views.set(tabId, view);
    
    // Switch to it once the new window is ready
    newWin.once('ready-to-show', () => {
        switchTab(newWinId, tabId);
    });
});

ipcMain.on('sync-new-account', (event, accountData) => {
    for (const [id, state] of windowState) {
        state.window.webContents.send('add-synced-account', accountData);
    }
});
ipcMain.on('broadcast-accounts', (event, accounts) => {
    for (const [id, state] of windowState) {
        state.views.forEach(view => {
            view.webContents.send('sync-accounts-from-native', accounts);
        });
    }
});

ipcMain.on('toggle-main-window', () => {
    if (!dashboardWindow) {
        dashboardWindow = new BrowserWindow({
            width: 1200,
            height: 800,
            icon: path.join(__dirname, 'icon.png'),
            title: 'Agent Dashboard',
            autoHideMenuBar: true,
            webPreferences: {
                nodeIntegration: true,
                contextIsolation: false
            }
        });
        
        dashboardWindow.setMenu(null);
        dashboardWindow.webContents.openDevTools();
        dashboardWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
            if (level >= 2) { // Log warnings and errors
                require('fs').appendFileSync(require('path').join(require('electron').app.getPath('desktop'), 'alypse-frontend-error.txt'), `[Line ${line}] ${message}\n`);
            }
        });
        dashboardWindow.loadURL('http://localhost:3000');
        
        dashboardWindow.on('closed', () => {
            dashboardWindow = null;
        });
    } else {
        if (dashboardWindow.isVisible()) {
            dashboardWindow.hide();
        } else {
            dashboardWindow.show();
            dashboardWindow.focus();
        }
    }
});

ipcMain.handle('get-history', () => {
    try {
        if (fs.existsSync(historyFilePath)) {
            return JSON.parse(fs.readFileSync(historyFilePath, 'utf8'));
        }
    } catch (e) {}
    return [];
});

let dragOffsetX = 0;
let dragOffsetY = 0;

ipcMain.on('widget-drag-start', () => {
    if (widgetWindow) {
        const { screen } = require('electron');
        const bounds = widgetWindow.getBounds();
        const cursor = screen.getCursorScreenPoint();
        dragOffsetX = cursor.x - bounds.x;
        dragOffsetY = cursor.y - bounds.y;
    }
});

ipcMain.on('widget-drag', () => {
    if (widgetWindow) {
        const { screen } = require('electron');
        const cursor = screen.getCursorScreenPoint();
        widgetWindow.setPosition(cursor.x - dragOffsetX, cursor.y - dragOffsetY);
    }
});

ipcMain.on('widget-drag-end', () => {
    // Optional: save position
});

app.whenReady().then(() => {
    // START BACKEND SERVER
    const backendPath = path.join(__dirname, 'backend', 'server.js');
    console.log("Starting integrated backend at:", backendPath);
    require('fs').writeFileSync(require('path').join(require('electron').app.getPath('desktop'), 'backend-path.txt'), 'Path: ' + backendPath + ' Exists: ' + fs.existsSync(backendPath)); if (fs.existsSync(backendPath)) {
        try {
            require('./backend/server.js');
            console.log("Backend server successfully started in main process.");
        } catch (err) {
            console.error("Failed to start backend server:", err);
            fs.appendFileSync(path.join(app.getPath('desktop'), 'fatal-error.txt'), err.stack || err.toString());
        }
    } else {
        console.error("Backend server script not found at:", backendPath);
    }

    const isLoginMode = process.argv.includes('--login-mode');
    mainWindow = createWindow('0', null, isLoginMode);
    
    if (isLoginMode) {
        mainWindow.once('ready-to-show', () => {
            createTab(mainWindow.id, 'https://accounts.google.com/signin');
        });
    }
    
    createWidgetWindow();
    
    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});

app.on('will-quit', () => {
});

