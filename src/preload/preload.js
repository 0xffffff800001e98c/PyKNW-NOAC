const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pyknwAPI', {
  // ウィンドウ操作（VS Code 風のカスタムタイトルバー）
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window:maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
  setUnsavedStatus: (dirtyList) => ipcRenderer.send('app:set-unsaved-status', dirtyList),
  onMaximizeChange: (callback) => {
    const handler = (event, isMax) => callback(isMax);
    ipcRenderer.on('window:maximize-change', handler);
    return () => ipcRenderer.removeListener('window:maximize-change', handler);
  },

  // ファイル操作
  openFile: () => ipcRenderer.invoke('dialog:open-file'),
  saveFile: (filePath, content) => ipcRenderer.invoke('fs:save-file', { filePath, content }),
  saveFileDialog: (defaultName) => ipcRenderer.invoke('dialog:save-file', defaultName),
  confirmCloseTab: (tabTitle) => ipcRenderer.invoke('dialog:confirm-close-tab', tabTitle),
  onFileOpenedByOS: (callback) => {
    ipcRenderer.on('app:open-file', (event, data) => callback(data));
  },

  // Python の実行
  runCode: (code, filePath, stepDelay = 0.3) => ipcRenderer.invoke('python:run', { code, filePath, stepDelay }),
  stopCode: () => ipcRenderer.invoke('python:stop'),
  sendStdin: (text) => ipcRenderer.invoke('python:stdin', text),
  onStep: (callback) => {
    const handler = (event, line) => callback(line);
    ipcRenderer.on('python:step', handler);
    return () => ipcRenderer.removeListener('python:step', handler);
  },
  onStdout: (callback) => {
    const handler = (event, text) => callback(text);
    ipcRenderer.on('python:stdout', handler);
    return () => ipcRenderer.removeListener('python:stdout', handler);
  },
  onStderr: (callback) => {
    const handler = (event, text) => callback(text);
    ipcRenderer.on('python:stderr', handler);
    return () => ipcRenderer.removeListener('python:stderr', handler);
  },
  onExit: (callback) => {
    const handler = (event, info) => callback(info);
    ipcRenderer.on('python:exit', handler);
    return () => ipcRenderer.removeListener('python:exit', handler);
  },

  // アプリの詳細
  getAppName: () => ipcRenderer.invoke('app:get-product-name'),
  getAppInfo: () => ipcRenderer.invoke('app:get-info'),
  getAppVersion: () => ipcRenderer.invoke('app:get-version'),
  getPythonInfo: () => ipcRenderer.invoke('python:get-info'),

  // ネイティブクリップボード操作
  readClipboard: () => ipcRenderer.invoke('clipboard:read-text'),
  writeClipboard: (text) => ipcRenderer.invoke('clipboard:write-text', text),


});
