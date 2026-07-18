import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'path';
import { io, Socket } from 'socket.io-client';
import * as fs from 'fs';

let mainWindow: BrowserWindow | null = null;
let socket: Socket | null = null;
let authorizedFolders: string[] = [];

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();
  setupSocketConnection();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Socket connection to Factory Backend
function setupSocketConnection() {
  socket = io('http://localhost:3001'); // Ensure this matches backend port

  socket.on('connect', () => {
    console.log('Connected to Factory Backend');
    if (mainWindow) {
      mainWindow.webContents.send('backend-status', 'Connected');
    }
  });

  socket.on('disconnect', () => {
    console.log('Disconnected from Factory Backend');
    if (mainWindow) {
      mainWindow.webContents.send('backend-status', 'Disconnected');
    }
  });

  // Listen for commands from the backend
  socket.on('scan_project', (data) => {
     console.log('Received request to scan project:', data);
     // Simulate asking for permission or doing the scan on an authorized folder
     // The actual implementation would scan folder structure and send it back
     socket?.emit('agent:project_scan', { status: 'scanning', path: data.path });
  });
}

// IPC Handlers for UI
ipcMain.handle('select-folder', async () => {
  if (!mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const selectedPath = result.filePaths[0];
    if (selectedPath && !authorizedFolders.includes(selectedPath)) {
       authorizedFolders.push(selectedPath);
    }
    return selectedPath;
  }
  return null;
});

ipcMain.handle('get-authorized-folders', () => {
  return authorizedFolders;
});
