const { app, BrowserWindow, ipcMain, dialog, clipboard, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const os = require('os');
const { packContainer, unpackContainer } = require('./security');
const pkg = require('../../package.json');
const APP_PRODUCT_NAME = pkg.productName || (pkg.build && pkg.build.productName) || pkg.name || 'KNW-Py';

let mainWindow = null;
let currentChildProcess = null;
let fileToOpenOnStartup = null;
let unsavedFiles = [];
let isForceQuit = false;

// 現在のプラットフォームに対応する Python ランタイムを解決します。
function getBundledPythonPath() {
  const executable = process.platform === 'win32'
    ? 'python.exe'
    : process.platform === 'linux'
      ? 'bin/python3'
      : null;

  if (!executable) return null;

  // Linux ディストリビューションでは、システムのパッケージマネージャーから Python を提供します。
  // 誤ってソースツリーに残された Windows 埋め込みランタイムよりも、こちらを優先します。
  // これにより、ディストリビューションの tkinter パッケージも使用できます。
  if (process.platform === 'linux') {
    return 'python3';
  }

  const possiblePaths = [
    path.join(__dirname, '../../resources/python', executable),
    path.join(process.resourcesPath, 'resources/python', executable),
    path.join(app.getAppPath(), '../resources/python', executable)
  ];

  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      return p;
    }
  }

  // Linux ランタイムが配置されていない場合でも、ローカル開発を簡単に行えるようにします。
  if (process.platform === 'linux' && !app.isPackaged) {
    return 'python3';
  }

  return null;
}

function isBundledPythonPath(pyPath) {
  return typeof pyPath === 'string' && pyPath !== 'python3' && fs.existsSync(pyPath);
}

// 行ハイライト追跡用の補助実行スクリプトのパスを決定します。
function getRunnerScriptPath() {
  const possiblePaths = [
    path.join(__dirname, '../../resources/runner.py'),
    path.join(process.resourcesPath, 'resources/runner.py'),
    path.join(process.resourcesPath, 'runner.py'),
    path.join(app.getAppPath(), '../resources/runner.py')
  ];

  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      return p;
    }
  }
  return null;
}

function createWindow() {
  const iconFile = process.platform === 'win32' ? 'PyKNW.ico' : 'PyKNW.png';
  const iconPath = path.join(__dirname, '../image', iconFile);

  mainWindow = new BrowserWindow({
    title: APP_PRODUCT_NAME,
    width: 1280,
    height: 850,
    minWidth: 960,
    minHeight: 620,
    backgroundColor: '#18181b',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    frame: false, // Remove default OS white titlebar (Frameless window like VS Code)
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  mainWindow.on('maximize', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window:maximize-change', true);
    }
  });

  mainWindow.on('unmaximize', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window:maximize-change', false);
    }
  });

  mainWindow.on('close', (e) => {
    if (isForceQuit) return;

    if (unsavedFiles.length > 0) {
      e.preventDefault();
      const fileNames = unsavedFiles.join(', ');
      const detailMsg = unsavedFiles.length === 1
        ? `ไฟล์ "${fileNames}" มีการแก้ไขที่ยังไม่ได้บันทึก\nหากปิดโปรแกรม ข้อมูลที่แก้ไขล่าสุดจะสูญหาย`
        : `มีไฟล์ที่ยังไม่ได้บันทึกจำนวน ${unsavedFiles.length} ไฟล์ (${fileNames})\nหากปิดโปรแกรม ข้อมูลที่แก้ไขล่าสุดจะสูญหาย`;

      const choice = dialog.showMessageBoxSync(mainWindow, {
        type: 'warning',
        buttons: ['ปิดโปรแกรม (ไม่บันทึก)', 'ยกเลิก'],
        defaultId: 1,
        cancelId: 1,
        title: `${APP_PRODUCT_NAME} - ยืนยันการปิดโปรแกรม`,
        message: 'มีไฟล์ที่ยังไม่ได้บันทึก ต้องการปิดโปรแกรมหรือไม่?',
        detail: detailMsg
      });

      if (choice === 0) {
        isForceQuit = true;
        mainWindow.close();
      } else {
        restoreMainWindowFocus();
      }
    }
  });

  mainWindow.webContents.once('did-finish-load', () => {
    if (fileToOpenOnStartup && fs.existsSync(fileToOpenOnStartup)) {
      try {
        const rawContent = fs.readFileSync(fileToOpenOnStartup, 'utf-8');
        const parsed = unpackContainer(rawContent, fileToOpenOnStartup);
        mainWindow.webContents.send('app:open-file', {
          filePath: fileToOpenOnStartup,
          content: parsed.code,
        });
        fileToOpenOnStartup = null;
      } catch (err) {
        console.error('Error opening startup file:', err);
      }
    }
  });

  mainWindow.on('closed', () => {
    if (currentChildProcess) {
      try {
        currentChildProcess.kill();
      } catch (e) {}
    }
    mainWindow = null;
  });
}

// 多重起動の防止
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (event, commandLine) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();

      // 引数内にファイルがあるか確認します。
      const filePath = commandLine.find(arg => arg.endsWith('.pyknw') || arg.endsWith('.py'));
      if (filePath && fs.existsSync(filePath)) {
        const rawContent = fs.readFileSync(filePath, 'utf-8');
        const parsed = unpackContainer(rawContent, filePath);
        mainWindow.webContents.send('app:open-file', {
          filePath,
          content: parsed.code,
        });
      }
    }
  });

  app.whenReady().then(() => {
    if (session && session.defaultSession) {
      session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
        if (permission === 'clipboard-read' || permission === 'clipboard-sanitized-write') {
          return callback(true);
        }
        callback(false);
      });
    }

    // 起動時のコマンドライン引数から開くファイルを確認します。
    const targetArg = process.argv.slice(app.isPackaged ? 1 : 2).find(arg => arg.endsWith('.pyknw') || arg.endsWith('.py'));
    if (targetArg && fs.existsSync(targetArg)) {
      fileToOpenOnStartup = targetArg;
    }

    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

app.on('before-quit', () => {
  isForceQuit = true;
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC ハンドラー：未保存ファイルの状態を同期
ipcMain.on('app:set-unsaved-status', (event, dirtyList) => {
  unsavedFiles = Array.isArray(dirtyList) ? dirtyList : [];
});

// IPC ハンドラー：ウィンドウ操作
ipcMain.handle('window:minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('window:maximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
      return false;
    } else {
      mainWindow.maximize();
      return true;
    }
  }
  return false;
});

ipcMain.handle('window:close', () => {
  if (mainWindow) mainWindow.close();
});

ipcMain.handle('window:is-maximized', () => {
  return mainWindow ? mainWindow.isMaximized() : false;
});

// IPC ハンドラー：アプリ名と情報
ipcMain.handle('app:get-name', () => {
  return APP_PRODUCT_NAME;
});

ipcMain.handle('app:get-info', () => {
  return {
    name: APP_PRODUCT_NAME,
    version: app.getVersion()
  };
});

// IPC ハンドラー：アプリのバージョン
ipcMain.handle('app:get-version', () => {
  return app.getVersion();
});

// IPC ハンドラー：ネイティブクリップボードへのアクセス
ipcMain.handle('clipboard:read-text', () => {
  try {
    return clipboard.readText();
  } catch (err) {
    console.error('Failed to read native clipboard:', err);
    return '';
  }
});

ipcMain.handle('clipboard:write-text', (event, text) => {
  try {
    clipboard.writeText(typeof text === 'string' ? text : '');
    return true;
  } catch (err) {
    console.error('Failed to write native clipboard:', err);
    return false;
  }
});

// IPC ハンドラー：Python 情報
ipcMain.handle('python:get-info', async () => {
  const pyPath = getBundledPythonPath();
  return {
    bundled: isBundledPythonPath(pyPath),
    path: pyPath || 'Not found',
    platform: process.platform
  };
});

// IPC ハンドラー：コードの実行
ipcMain.handle('python:run', async (event, { code, filePath, stepDelay = 0.3 }) => {
  const pyPath = getBundledPythonPath();
  if (!pyPath) {
    throw new Error('ไม่พบตัวรัน Python ในโปรแกรม (Bundled Python Not Found)');
  }

  const runnerScript = getRunnerScriptPath();

  // 以前の実行があれば終了します。
  if (currentChildProcess) {
    try {
      currentChildProcess.kill();
    } catch (e) {}
  }

  // 純粋な Python コードを必ず一時実行スクリプトに書き込みます。
  const tempDir = path.join(os.tmpdir(), 'pyknw_runner');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }
  const scriptPath = path.join(tempDir, `exec_${Date.now()}.py`);
  fs.writeFileSync(scriptPath, code, 'utf-8');
  const isTemp = true;

  const scriptDir = (filePath && fs.existsSync(filePath)) ? path.dirname(filePath) : tempDir;

  return new Promise((resolve) => {
    const startTime = Date.now();
    let hasSentExit = false;
    let stdoutBuffer = '';

    const spawnArgs = runnerScript
      ? ['-u', runnerScript, scriptPath]
      : ['-u', scriptPath];

    // 同梱された Python のホームディレクトリと Tcl/Tk 環境を設定します。
    const pythonRoot = isBundledPythonPath(pyPath)
      ? (process.platform === 'linux' ? path.dirname(path.dirname(pyPath)) : path.dirname(pyPath))
      : null;
    const tclLib = pythonRoot
      ? path.join(pythonRoot, 'tcl', 'tcl8.6')
      : null;
    const tkLib = pythonRoot
      ? path.join(pythonRoot, 'tcl', 'tk8.6')
      : null;

    const envVars = {
      ...process.env,
      PYTHONUNBUFFERED: '1',
      PYTHONIOENCODING: 'utf-8',
      PYKNW_STEP_DELAY: String(stepDelay)
    };

    if (pythonRoot && process.platform === 'linux') {
      envVars.PYTHONHOME = pythonRoot;
      const bundledLib = path.join(pythonRoot, 'lib');
      envVars.LD_LIBRARY_PATH = [bundledLib, envVars.LD_LIBRARY_PATH]
        .filter(Boolean).join(path.delimiter);
    }
    if (tclLib && fs.existsSync(tclLib)) {
      envVars.TCL_LIBRARY = tclLib;
    }
    if (tkLib && fs.existsSync(tkLib)) {
      envVars.TK_LIBRARY = tkLib;
    }

    currentChildProcess = spawn(pyPath, spawnArgs, {
      cwd: scriptDir,
      env: envVars
    });

    currentChildProcess.stdout.on('data', (data) => {
      stdoutBuffer += data.toString('utf-8');

      while (true) {
        const lineIdx = stdoutBuffer.indexOf('__PYKNW_LINE__:');
        if (lineIdx === -1) {
          // バッファが '__PYKNW_LINE__:' マーカーの途中で終わっているか確認します。
          const marker = '__PYKNW_LINE__:';
          let safeSendIdx = stdoutBuffer.length;
          for (let i = 1; i < marker.length; i++) {
            if (stdoutBuffer.endsWith(marker.slice(0, i))) {
              safeSendIdx = stdoutBuffer.length - i;
              break;
            }
          }

          const textToSend = stdoutBuffer.slice(0, safeSendIdx);
          if (textToSend.length > 0 && mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('python:stdout', textToSend);
          }
          stdoutBuffer = stdoutBuffer.slice(safeSendIdx);
          break;
        }

        // __PYKNW_LINE__ より前にテキストがあれば、先に出力します。
        if (lineIdx > 0) {
          const prefix = stdoutBuffer.slice(0, lineIdx);
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('python:stdout', prefix);
          }
          stdoutBuffer = stdoutBuffer.slice(lineIdx);
        }

        // stdoutBuffer が '__PYKNW_LINE__:' で始まっている場合
        const newlineIdx = stdoutBuffer.indexOf('\n');
        if (newlineIdx === -1) {
          // __PYKNW_LINE__ の残りの部分を引き続き待ちます。
          break;
        }

        const fullLine = stdoutBuffer.slice(0, newlineIdx).replace('\r', '');
        const lineNum = parseInt(fullLine.replace('__PYKNW_LINE__:', ''), 10);
        if (!isNaN(lineNum) && mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('python:step', lineNum);
        }

        stdoutBuffer = stdoutBuffer.slice(newlineIdx + 1);
      }
    });

    currentChildProcess.stderr.on('data', (data) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('python:stderr', data.toString('utf-8'));
      }
    });

    const finish = (code, signal) => {
      if (hasSentExit) return;
      hasSentExit = true;
      currentChildProcess = null;

      // 残りの stdout バッファをフラッシュします。
      if (stdoutBuffer) {
        const clean = stdoutBuffer.replace('\r', '');
        if (clean.startsWith('__PYKNW_LINE__:')) {
          const lineNum = parseInt(clean.replace('__PYKNW_LINE__:', ''), 10);
          if (!isNaN(lineNum) && mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('python:step', lineNum);
          }
        } else {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('python:stdout', stdoutBuffer);
          }
        }
        stdoutBuffer = '';
      }

      if (isTemp && fs.existsSync(scriptPath)) {
        try { fs.unlinkSync(scriptPath); } catch (e) {}
      }

      const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('python:exit', { code, signal, elapsed });
      }
      resolve({ success: true, elapsed });
    };

    currentChildProcess.on('close', (code, signal) => finish(code, signal));
    currentChildProcess.on('error', (err) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('python:stderr', `ข้อผิดพลาดของกระบวนการ: ${err.message}\n`);
      }
      finish(-1, null);
    });
  });
});

// IPC ハンドラー：コードの停止
ipcMain.handle('python:stop', async () => {
  if (currentChildProcess) {
    try {
      currentChildProcess.kill('SIGKILL');
      currentChildProcess = null;
      return true;
    } catch (e) {
      return false;
    }
  }
  return false;
});

// IPC ハンドラー：対話型標準入力の送信
ipcMain.handle('python:stdin', async (event, text) => {
  if (currentChildProcess && currentChildProcess.stdin && !currentChildProcess.stdin.destroyed) {
    try {
      currentChildProcess.stdin.write(text + '\n', 'utf-8');
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
  return { success: false, error: 'ไม่มีโปรแกรมที่กำลังทำงานอยู่' };
});

function restoreMainWindowFocus() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
    mainWindow.webContents.focus();
  }
}

// IPC ハンドラー：ファイルダイアログと確認
ipcMain.handle('dialog:confirm-close-tab', async (event, tabTitle = 'ไฟล์') => {
  if (!mainWindow || mainWindow.isDestroyed()) return true;

  const { response } = await dialog.showMessageBox(mainWindow, {
    type: 'warning',
    buttons: ['ปิดแท็บ (ไม่บันทึก)', 'ยกเลิก'],
    defaultId: 1,
    cancelId: 1,
    title: `${APP_PRODUCT_NAME} - ยืนยันการปิดแท็บ`,
    message: `ไฟล์ "${tabTitle}" ยังไม่ได้บันทึก ต้องการปิดหรือไม่?`,
    detail: 'หากปิดแท็บนี้ การแก้ไขที่ยังไม่ได้บันทึกจะสูญหาย'
  });

  restoreMainWindowFocus();
  return response === 0;
});

ipcMain.handle('dialog:open-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'เปิดไฟล์โค้ด',
    filters: [
      { name: 'ไฟล์ PyKNW (*.pyknw)', extensions: ['pyknw'] },
      { name: 'ไฟล์ Python (*.py)', extensions: ['py'] },
      { name: 'ไฟล์ทั้งหมด (*.*)', extensions: ['*'] }
    ],
    properties: ['openFile', 'multiSelections']
  });

  restoreMainWindowFocus();

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }

  return result.filePaths.map(filePath => {
    const rawContent = fs.readFileSync(filePath, 'utf-8');
    const parsed = unpackContainer(rawContent, filePath);
    return {
      filePath,
      content: parsed.code,
    };
  });
});

ipcMain.handle('dialog:save-file', async (event, defaultName = 'main.pyknw') => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'บันทึกไฟล์เป็น',
    defaultPath: defaultName,
    filters: [
      { name: 'ไฟล์ PyKNW (*.pyknw)', extensions: ['pyknw'] },
      { name: 'ไฟล์ Python (*.py)', extensions: ['py'] },
      { name: 'ไฟล์ทั้งหมด (*.*)', extensions: ['*'] }
    ]
  });

  restoreMainWindowFocus();

  if (result.canceled || !result.filePath) {
    return null;
  }
  return result.filePath;
});

ipcMain.handle('fs:save-file', async (event, { filePath, content }) => {
  try {
    if (filePath && filePath.toLowerCase().endsWith('.pyknw')) {
      fs.writeFileSync(filePath, content, 'utf-8');
    } else {
      fs.writeFileSync(filePath, content, 'utf-8');
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});
