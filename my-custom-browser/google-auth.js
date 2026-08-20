require('dotenv').config();
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Ensure we have a place to save user tokens
const userDataDir = path.join(os.homedir(), '.alypse_browser_profile', 'user_data');
if (!fs.existsSync(userDataDir)) {
    fs.mkdirSync(userDataDir, { recursive: true });
}
const tokenPath = path.join(userDataDir, 'google_tokens.json');

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID || 'YOUR_CLIENT_ID',
  process.env.GOOGLE_CLIENT_SECRET || 'YOUR_CLIENT_SECRET',
  'http://localhost:3000/oauth2callback'
);

// Load existing tokens if they exist
if (fs.existsSync(tokenPath)) {
    try {
        const tokens = JSON.parse(fs.readFileSync(tokenPath, 'utf8'));
        oauth2Client.setCredentials(tokens);
    } catch (e) {
        console.error("Failed to load existing Google tokens:", e);
    }
}

// 1. Generate the URL the user clicks to sign in
function getAuthUrl() {
  const scopes = [
    'https://www.googleapis.com/auth/gmail.readonly',
    'https://www.googleapis.com/auth/gmail.send'
    // Add more scopes here as needed (e.g. Drive, Calendar)
  ];

  return oauth2Client.generateAuthUrl({
    access_type: 'offline', // Gets a refresh token so the agent stays logged in
    prompt: 'consent', // Force consent screen to ensure we get a refresh token
    scope: scopes,
  });
}

// 2. Exchange the "code" from the URL for "Tokens"
async function getTokens(code) {
  const { tokens } = await oauth2Client.getToken(code);
  oauth2Client.setCredentials(tokens);
  
  // Save tokens to file for persistence across restarts
  fs.writeFileSync(tokenPath, JSON.stringify(tokens, null, 2));
  return tokens;
}

// 3. Helper to check if we are authenticated
function isAuthenticated() {
    return fs.existsSync(tokenPath);
}

module.exports = { getAuthUrl, getTokens, isAuthenticated, oauth2Client, tokenPath };
