const { ipcRenderer } = require('electron');

const urlInput = document.getElementById('url-input');
const btnBack = document.getElementById('btn-back');
const btnForward = document.getElementById('btn-forward');
const btnRefresh = document.getElementById('btn-refresh');

// --- Autocomplete Logic ---
const autocompleteDropdown = document.getElementById('url-autocomplete');
let currentSuggestions = [];
let currentQuery = '';

function renderSuggestions() {
    autocompleteDropdown.innerHTML = '';
    if (currentSuggestions.length === 0) {
        autocompleteDropdown.classList.add('hidden');
        return;
    }
    
    currentSuggestions.forEach((suggestion, index) => {
        const item = document.createElement('div');
        item.className = `suggestion-item ${index === selectedIndex ? 'active' : ''}`;
        
        const icon = document.createElement('div');
        icon.className = 'suggestion-icon';
        icon.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>`;
        
        const text = document.createElement('div');
        text.className = 'suggestion-text';
        
        if (currentQuery) {
            // Escape RegExp specials
            const escapedQuery = currentQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`(${escapedQuery})`, 'gi');
            text.innerHTML = suggestion.text.replace(regex, '<span style="color: #eab308; font-weight: bold;">$1</span>');
        } else {
            text.innerText = suggestion.text;
        }
        
        item.appendChild(icon);
        item.appendChild(text);
        
        item.addEventListener('mousedown', () => {
            urlInput.value = suggestion.text;
            autocompleteDropdown.classList.add('hidden');
            ipcRenderer.send('navigate', suggestion.text);
        });
        
        autocompleteDropdown.appendChild(item);
    });
    
    autocompleteDropdown.classList.remove('hidden');
}

async function fetchSuggestions(query) {
    currentQuery = query;
    if (!query) {
        currentSuggestions = [];
        renderSuggestions();
        return;
    }
    
    try {
        const history = await ipcRenderer.invoke('get-history');
        const keywords = new Set();
        
        if (history) {
            history.forEach(item => {
                try {
                    if (item.url.includes('google.com/search')) {
                        const urlObj = new URL(item.url);
                        const q = urlObj.searchParams.get('q');
                        if (q && q.toLowerCase().includes(query.toLowerCase())) {
                            keywords.add(q);
                        }
                    } else if (item.url.toLowerCase().includes(query.toLowerCase()) || (item.title && item.title.toLowerCase().includes(query.toLowerCase()))) {
                         keywords.add(item.url);
                    }
                } catch(e) {}
            });
        }
        
        currentSuggestions = Array.from(keywords).slice(0, 8).map(k => ({ text: k }));
        selectedIndex = -1;
        renderSuggestions();
    } catch(e) {
        console.error(e);
    }
}

urlInput.addEventListener('input', (e) => {
    fetchSuggestions(e.target.value.trim());
});

urlInput.addEventListener('focus', () => {
    if (currentSuggestions.length > 0) {
        autocompleteDropdown.classList.remove('hidden');
    }
    ipcRenderer.send('url-focus');
});

urlInput.addEventListener('blur', () => {
    setTimeout(() => {
        autocompleteDropdown.classList.add('hidden');
        ipcRenderer.send('url-blur');
    }, 150);
});

// Navigate when user presses Enter or use arrows
urlInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (currentSuggestions.length > 0) {
            selectedIndex = (selectedIndex + 1) % currentSuggestions.length;
            renderSuggestions();
        }
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (currentSuggestions.length > 0) {
            selectedIndex = (selectedIndex - 1 + currentSuggestions.length) % currentSuggestions.length;
            renderSuggestions();
        }
    } else if (e.key === 'Enter') {
        e.preventDefault();
        if (selectedIndex >= 0 && currentSuggestions.length > 0) {
            urlInput.value = currentSuggestions[selectedIndex].text;
        }
        
        autocompleteDropdown.classList.add('hidden');
        const url = urlInput.value.trim();
        if (url) {
            ipcRenderer.send('navigate', url);
            urlInput.blur();
        }
    }
});

// Button events
btnBack.addEventListener('click', () => ipcRenderer.send('go-back'));
btnForward.addEventListener('click', () => ipcRenderer.send('go-forward'));
btnRefresh.addEventListener('click', () => ipcRenderer.send('refresh'));

// Window Controls
document.getElementById('btn-minimize').addEventListener('click', () => ipcRenderer.send('window-minimize'));
document.getElementById('btn-maximize').addEventListener('click', () => ipcRenderer.send('window-maximize'));
document.getElementById('btn-close').addEventListener('click', () => ipcRenderer.send('window-close'));

// Update URL bar when the website actually navigates
ipcRenderer.on('url-updated', (event, url) => {
    if (url.includes('new-tab.html')) {
        urlInput.value = '';
    } else {
        urlInput.value = url;
    }
    
    // Check security status
    const btnSecurity = document.getElementById('btn-security');
    if (btnSecurity) {
        if (url.startsWith('https://')) {
            btnSecurity.classList.remove('insecure');
            btnSecurity.classList.add('secure');
        } else {
            btnSecurity.classList.remove('secure');
            btnSecurity.classList.add('insecure');
        }
    }
    
    // Broadcast accounts to the new page
    const accounts = JSON.parse(localStorage.getItem('accounts')) || [];
    ipcRenderer.send('broadcast-accounts', accounts);
});

// Tab System Logic
const tabContainer = document.getElementById('tab-container');
const btnNewTab = document.getElementById('btn-new-tab');

// Sidebar buttons
const btnBookmarks = document.getElementById('btn-bookmarks');
const btnHistory = document.getElementById('btn-history');
const btnDownloads = document.getElementById('btn-downloads');
const btnSettings = document.getElementById('btn-settings');
const btnWallpaper = document.getElementById('btn-wallpaper');
const path = require('path');

btnBookmarks.addEventListener('click', () => {
    ipcRenderer.send('new-tab', `file://${path.join(__dirname, 'bookmarks.html')}`);
});
btnHistory.addEventListener('click', () => {
    ipcRenderer.send('new-tab', `file://${path.join(__dirname, 'history.html')}`);
});
btnDownloads.addEventListener('click', () => {
    ipcRenderer.send('new-tab', `file://${path.join(__dirname, 'downloads.html')}`);
});
btnSettings.addEventListener('click', () => {
    ipcRenderer.send('new-tab', `file://${path.join(__dirname, 'settings.html')}`);
});
if (btnWallpaper) {
    btnWallpaper.addEventListener('click', () => {
        ipcRenderer.send('new-tab', `file://${path.join(__dirname, 'wallpapers.html')}`);
    });
}

btnNewTab.addEventListener('click', () => {
    ipcRenderer.send('new-tab');
});

ipcRenderer.on('tab-update', (event, { tabs, activeTabId }) => {
    // Clear current tabs (except new tab button)
    const existingTabs = tabContainer.querySelectorAll('.tab');
    existingTabs.forEach(t => t.remove());

    tabs.forEach(tabData => {
        const tabEl = document.createElement('div');
        tabEl.className = `tab ${tabData.id === activeTabId ? 'active' : ''}`;
        
        const titleEl = document.createElement('span');
        titleEl.className = 'tab-title';
        titleEl.innerText = tabData.title || 'Loading...';
        
        const closeBtn = document.createElement('div');
        closeBtn.className = 'tab-close';
        closeBtn.innerText = '×';
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Don't trigger tab switch
            ipcRenderer.send('close-tab', tabData.id);
        });

        tabEl.appendChild(titleEl);
        tabEl.appendChild(closeBtn);

        tabEl.addEventListener('click', () => {
            if (tabData.id !== activeTabId) {
                ipcRenderer.send('switch-tab', tabData.id);
            }
        });
        
        // Drag and Drop (Tab Tearing)
        tabEl.draggable = true;
        tabEl.addEventListener('dragstart', (e) => {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', tabData.id.toString());
        });
        tabEl.addEventListener('dragend', (e) => {
            // If dropEffect is 'none', it was dropped outside of a valid drop zone (e.g., outside the window)
            if (e.dataTransfer.dropEffect === 'none') {
                ipcRenderer.send('detach-tab', tabData.id, e.screenX, e.screenY);
            }
        });

        tabContainer.insertBefore(tabEl, btnNewTab);
    });
});

// AI Chat Logic
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatWindow = document.getElementById('chat-window');

function addMessage(text, type) {
    const msg = document.createElement('div');
    msg.className = `message ${type}-message`;
    msg.innerText = text;
    chatWindow.appendChild(msg);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function sendChatMessage() {
    const text = chatInput.value.trim();
    if (!text) return;
    
    addMessage(text, 'user');
    chatInput.value = '';
    
    ipcRenderer.send('ai-request', text);
}

if (chatInput) {
    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') sendChatMessage();
    });
}
if (chatSend) {
    chatSend.addEventListener('click', sendChatMessage);
}

ipcRenderer.on('ai-response', (event, text) => {
    addMessage(text, 'ai');
});

// Setup Auth Modal & Dropdown
const btnSignIn = document.getElementById('btn-sign-in');
const btnProfile = document.getElementById('btn-profile');
const authModal = document.getElementById('auth-modal');
const btnCloseAuth = document.getElementById('btn-close-auth');
const authForm = document.getElementById('auth-form');
const profileDropdown = document.getElementById('profile-dropdown');
const btnSignOut = document.getElementById('btn-sign-out');
const btnAddAccount = document.getElementById('btn-add-account');

// Broadcast initially
ipcRenderer.send('broadcast-accounts', JSON.parse(localStorage.getItem('accounts')) || []);

// --- Network Latency Monitor ---
async function monitorNetworkLatency() {
    const ns = document.getElementById('network-status');
    const pt = document.getElementById('ping-text');
    if (!ns || !pt) return;
    
    try {
        if (!navigator.onLine) {
            throw new Error('Offline');
        }

        const startTime = performance.now();
        await fetch('https://www.google.com/favicon.ico?t=' + Date.now(), { mode: 'no-cors', cache: 'no-store' });
        const endTime = performance.now();
        const latency = Math.round(endTime - startTime);
        
        pt.innerText = latency + ' ms';
        
        if (latency < 100) {
            ns.className = 'network-status good';
        } else if (latency < 300) {
            ns.className = 'network-status fair';
        } else {
            ns.className = 'network-status poor';
        }
    } catch (e) {
        ns.className = 'network-status poor';
        pt.innerText = 'Offline';
    }
}

// Run immediately, then every 5 seconds
setTimeout(monitorNetworkLatency, 1000);
setInterval(monitorNetworkLatency, 5000);

function updateAuthState() {
    let accounts = JSON.parse(localStorage.getItem('accounts')) || [];
    const urlParams = new URLSearchParams(window.location.search);
    let currentUserIndex = parseInt(urlParams.get('profileIndex')) || 0;
    
    // Fallback for previous single-user data
    const oldUser = JSON.parse(localStorage.getItem('currentUser'));
    if (oldUser && accounts.length === 0) {
        accounts = [oldUser];
        localStorage.setItem('accounts', JSON.stringify(accounts));
        localStorage.removeItem('currentUser');
    }

    if (accounts.length > 0 && currentUserIndex < accounts.length) {
        const user = accounts[currentUserIndex];
        btnSignIn.classList.add('hidden');
        btnProfile.classList.remove('hidden');
        
        // Update profile initials
        const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        document.getElementById('profile-initials').innerText = initials || 'U';
        
        // Update dropdown info
        document.getElementById('dropdown-avatar').innerText = initials || 'U';
        document.getElementById('dropdown-name').innerText = user.name;
        document.getElementById('dropdown-email').innerText = user.email;
        
        // Render other accounts
        const container = document.getElementById('other-accounts-container');
        container.innerHTML = '';
        accounts.forEach((acc, index) => {
            if (index !== currentUserIndex) {
                const accInitials = acc.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
                const item = document.createElement('div');
                item.className = 'dropdown-item';
                item.innerHTML = `
                    <div style="width: 24px; height: 24px; border-radius: 50%; background-color: #5b79ff; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold;">${accInitials}</div>
                    <div style="display: flex; flex-direction: column; overflow: hidden;">
                        <span style="font-size: 13px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${acc.name}</span>
                        <span style="font-size: 11px; color: #888; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${acc.email}</span>
                    </div>
                `;
                item.addEventListener('click', () => {
                    ipcRenderer.send('open-profile-window', index);
                    profileDropdown.classList.add('hidden');
                    ipcRenderer.send('show-web-view');
                });
                container.appendChild(item);
            }
        });
        
        // Setup static dropdown buttons if not already setup
        if (!window.dropdownEventsSetup) {
            window.dropdownEventsSetup = true;
            document.getElementById('btn-dropdown-privacy').addEventListener('click', () => {
                ipcRenderer.send('new-tab', `file://${require('path').join(__dirname, 'privacy.html')}`);
                profileDropdown.classList.add('hidden');
                ipcRenderer.send('show-web-view');
            });
            document.getElementById('btn-dropdown-terms').addEventListener('click', () => {
                ipcRenderer.send('new-tab', `file://${require('path').join(__dirname, 'terms.html')}`);
                profileDropdown.classList.add('hidden');
                ipcRenderer.send('show-web-view');
            });
        }
        
    } else {
        btnSignIn.classList.remove('hidden');
        btnProfile.classList.add('hidden');
        profileDropdown.classList.add('hidden');
    }
    
    // Broadcast the full accounts array to the native WebContentsViews
    ipcRenderer.send('broadcast-accounts', accounts);
}

// Initial state check
updateAuthState();

// Open Auth Modal
btnSignIn.addEventListener('click', () => {
    authModal.classList.remove('hidden');
    ipcRenderer.send('hide-web-view');
});

let isSignUpMode = true;

const btnToggleAuth = document.getElementById('btn-toggle-auth');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const authNameGroup = document.getElementById('auth-name-group');
const authTermsGroup = document.getElementById('auth-terms-group');
const authSubmitBtn = document.getElementById('auth-submit-btn');
const authFooterText = document.getElementById('auth-footer-text');
const authNameInput = document.getElementById('auth-name');
const authTermsInput = document.getElementById('auth-terms');

function toggleAuthMode() {
    isSignUpMode = !isSignUpMode;
    if (isSignUpMode) {
        authTitle.innerText = "Create Account";
        authSubtitle.innerText = "Sign up to sync your browsing data.";
        authNameGroup.classList.remove('hidden');
        authTermsGroup.classList.remove('hidden');
        authSubmitBtn.innerText = "Sign Up";
        authFooterText.innerHTML = 'Already have an account? <span class="auth-link" id="btn-toggle-auth">Sign In</span>';
        authNameInput.required = true;
        authTermsInput.required = true;
    } else {
        authTitle.innerText = "Sign In";
        authSubtitle.innerText = "Welcome back to your browser.";
        authNameGroup.classList.add('hidden');
        authTermsGroup.classList.add('hidden');
        authSubmitBtn.innerText = "Sign In";
        authFooterText.innerHTML = 'Don\'t have an account? <span class="auth-link" id="btn-toggle-auth">Sign Up</span>';
        authNameInput.required = false;
        authTermsInput.required = false;
    }
    
    // Re-attach the event listener to the newly created span inside innerHTML
    document.getElementById('btn-toggle-auth').addEventListener('click', toggleAuthMode);
}

if (btnToggleAuth) {
    btnToggleAuth.addEventListener('click', toggleAuthMode);
}

// Close Auth Modal
btnCloseAuth.addEventListener('click', () => {
    authModal.classList.add('hidden');
    ipcRenderer.send('show-web-view');
});

// Handle Auth Form Submission
authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value;
    let accounts = JSON.parse(localStorage.getItem('accounts')) || [];
    
    if (isSignUpMode) {
        const name = document.getElementById('auth-name').value;
        accounts.push({ name, email });
        localStorage.setItem('accounts', JSON.stringify(accounts));
        localStorage.setItem('currentUserIndex', (accounts.length - 1).toString());
    } else {
        // Sign In logic
        const index = accounts.findIndex(a => a.email === email);
        if (index !== -1) {
            localStorage.setItem('currentUserIndex', index.toString());
        } else {
            alert("Account not found. Please sign up first.");
            return;
        }
    }
    
    authModal.classList.add('hidden');
    ipcRenderer.send('show-web-view');
    authForm.reset();
    updateAuthState();
    
    // Refresh the current tab to update the greeting if it's the new tab page
    ipcRenderer.send('refresh');
});

// Toggle Profile Dropdown
btnProfile.addEventListener('click', (e) => {
    e.stopPropagation(); // prevent clicking document to close immediately
    profileDropdown.classList.toggle('hidden');
    if (profileDropdown.classList.contains('hidden')) {
        ipcRenderer.send('show-web-view');
    } else {
        ipcRenderer.send('hide-web-view');
    }
});

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (!profileDropdown.classList.contains('hidden')) {
        if (!profileDropdown.contains(e.target) && e.target !== btnProfile && !btnProfile.contains(e.target)) {
            profileDropdown.classList.add('hidden');
            ipcRenderer.send('show-web-view');
        }
    }
});

// Fake Background for overlay UI
ipcRenderer.on('set-background-image', (event, dataUrl) => {
    let bg = document.getElementById('fake-bg');
    if (!bg) {
        bg = document.createElement('div');
        bg.id = 'fake-bg';
        bg.style.position = 'absolute';
        bg.style.left = '50px';
        bg.style.top = '84px';
        bg.style.right = '0';
        bg.style.bottom = '0';
        bg.style.backgroundSize = '100% 100%';
        bg.style.backgroundRepeat = 'no-repeat';
        bg.style.backgroundPosition = 'top left';
        bg.style.zIndex = '1'; // Ensure it is above the body background, but below the dropdown (z-index 1000)
        document.body.appendChild(bg);
    }
    bg.style.backgroundImage = `url(${dataUrl})`;
    bg.style.display = 'block';
});

ipcRenderer.on('clear-background-image', () => {
    const bg = document.getElementById('fake-bg');
    if (bg) bg.style.display = 'none';
});

// Sign Out (Logs out current user, closes window if not main, or clears if none)
btnSignOut.addEventListener('click', () => {
    let accounts = JSON.parse(localStorage.getItem('accounts')) || [];
    const urlParams = new URLSearchParams(window.location.search);
    let currentUserIndex = parseInt(urlParams.get('profileIndex')) || 0;
    
    if (accounts.length > 0) {
        accounts.splice(currentUserIndex, 1); // Remove current user
        localStorage.setItem('accounts', JSON.stringify(accounts));
    }
    
    profileDropdown.classList.add('hidden');
    ipcRenderer.send('show-web-view');
    
    if (accounts.length > 0 && window.location.search.includes('profileIndex')) {
        // If there are other accounts and this isn't the only window (simplistic check), close it
        ipcRenderer.send('window-close');
    } else {
        updateAuthState();
        ipcRenderer.send('refresh');
    }
});

// Add Account
btnAddAccount.addEventListener('click', () => {
    profileDropdown.classList.add('hidden');
    authModal.classList.remove('hidden');
    ipcRenderer.send('hide-web-view');
});

// Receive synced account from WebContentsView (browser-agent)
ipcRenderer.on('add-synced-account', (event, accountData) => {
    let accounts = JSON.parse(localStorage.getItem('accounts')) || [];
    // Check if it already exists to prevent duplicates
    const exists = accounts.find(a => a.email === accountData.email);
    if (!exists) {
        accounts.push(accountData);
        localStorage.setItem('accounts', JSON.stringify(accounts));
        updateAuthState();
    }
});

// --- Network Latency Monitor ---
async function monitorNetworkLatency() {
    const ns = document.getElementById('network-status');
    const pt = document.getElementById('ping-text');
    if (!ns || !pt) return;
    
    try {
        if (!navigator.onLine) {
            throw new Error('Offline');
        }

        const startTime = performance.now();
        await fetch('https://www.google.com/favicon.ico?t=' + Date.now(), { mode: 'no-cors', cache: 'no-store' });
        const endTime = performance.now();
        const latency = Math.round(endTime - startTime);
        
        pt.innerText = latency + ' ms';
        
        if (latency < 100) {
            ns.className = 'network-status good';
        } else if (latency < 300) {
            ns.className = 'network-status fair';
        } else {
            ns.className = 'network-status poor';
        }
    } catch (e) {
        ns.className = 'network-status poor';
        pt.innerText = 'Offline';
    }
}

// Run immediately, then every 5 seconds
setTimeout(monitorNetworkLatency, 1000);
setInterval(monitorNetworkLatency, 5000);
