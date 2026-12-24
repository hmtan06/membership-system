const { app, BrowserWindow, shell, dialog } = require('electron');
const path = require('path');
const { startLocalServer } = require('./local-server');

let localServer;
let mainWindow;

function createWindow(url) {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 700,
    title: 'MemberHub',
    backgroundColor: '#f4f6f2',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
    if (target.startsWith('https://')) shell.openExternal(target);
    return { action: 'deny' };
  });
  mainWindow.loadURL(url);
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(async () => {
  try {
    localServer = await startLocalServer();
    const destination = localServer.configured
      ? `${localServer.url}/manager/login.html`
      : `${localServer.url}/desktop/setup.html`;
    createWindow(destination);
  } catch (error) {
    dialog.showErrorBox('MemberHub could not start', error.message);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (localServer?.server) localServer.server.close();
  if (process.platform !== 'darwin') app.quit();
});
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0 && localServer) createWindow(`${localServer.url}/manager/login.html`);
});
