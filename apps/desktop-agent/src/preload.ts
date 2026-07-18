import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  getAuthorizedFolders: () => ipcRenderer.invoke('get-authorized-folders'),
  onBackendStatus: (callback: (status: string) => void) => ipcRenderer.on('backend-status', (_event, value) => callback(value)),
});
