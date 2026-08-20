const { app } = require('electron');
const fs = require('fs');
const path = require('path');

app.whenReady().then(() => {
    const userData = app.getPath('userData');
    console.log('---BEGIN_USER_DATA---');
    console.log(userData);
    console.log('---END_USER_DATA---');
    
    // forcefully wipe history
    const historyPath = path.join(userData, 'history.json');
    if (fs.existsSync(historyPath)) {
        fs.unlinkSync(historyPath);
    }
    
    app.quit();
});
