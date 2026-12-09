const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

// Set a clean, writable userData path (avoids %APPDATA% permissions issues)
const userDataPath = path.join(app.getPath('appData'), 'MyNotepadApp');
app.setPath('userData', userDataPath);

// Make sure the folder exists
if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
}

// Optional: also redirect the session data path
app.setPath('sessionData', path.join(userDataPath, 'Session Data'));

app.whenReady().then(() => {
    const win = new BrowserWindow({
        width: 1200,
        height: 900,
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            // DO NOT set partition: 'temp' or anything ephemeral
        }
    });

    win.loadFile('notepad.html'); // or whatever your path is
});