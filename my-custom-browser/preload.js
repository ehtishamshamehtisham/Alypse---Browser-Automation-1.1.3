const { contextBridge, ipcRenderer } = require('electron');

// --- ULTIMATE STEALTH BYPASS ---
// Inject stealth scripts into the main world to hide Playwright/Puppeteer
process.once('loaded', () => {
    const script = document.createElement('script');
    script.textContent = `
        Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
        window.navigator.chrome = { runtime: {} };
        delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array;
        delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise;
        delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol;
    `;
    document.documentElement.appendChild(script);
    script.remove();
    console.log("Stealth bypass injected!");
});

contextBridge.exposeInMainWorld('electronAPI', {
    send: (channel, data) => {
        let validChannels = ['sync-new-account'];
        if (validChannels.includes(channel)) {
            ipcRenderer.send(channel, data);
        }
    },
    on: (channel, func) => {
        let validChannels = ['sync-accounts-from-native'];
        if (validChannels.includes(channel)) {
            ipcRenderer.on(channel, (event, ...args) => func(...args));
        }
    },
    invoke: (channel, ...args) => {
        let validChannels = ['get-history'];
        if (validChannels.includes(channel)) {
            return ipcRenderer.invoke(channel, ...args);
        }
        return Promise.reject(new Error('Unauthorized IPC channel'));
    }
});
