// PyKNW Studio - アプリケーションコントローラー
let editor = null;
let tabs = [];
let activeTabId = null;
let tabCounter = 1;
let isRunning = false;
let isDockRight = false;

// ズーム設定
const DEFAULT_FONT_SIZE = 14;
const DEFAULT_CONSOLE_FONT_SIZE = 12.5;
let currentFontSize = DEFAULT_FONT_SIZE;
let currentConsoleFontSize = DEFAULT_CONSOLE_FONT_SIZE;

// 製品名の同期（package.json を唯一の情報源とします）
let APP_PRODUCT_NAME = 'KNW-Py';

async function syncAppInfo() {
  try {
    if (window.pyknwAPI && window.pyknwAPI.getAppInfo) {
      const info = await window.pyknwAPI.getAppInfo();
      if (info && info.name) {
        APP_PRODUCT_NAME = info.name;
        const brandNameEl = document.getElementById('brandName');
        if (brandNameEl) brandNameEl.textContent = APP_PRODUCT_NAME;
        updateTitleBar();
      }
    }
  } catch (err) {
    console.warn('Could not sync app info:', err);
  }
}

syncAppInfo();

// UI 要素
const workspaceContainer = document.getElementById('workspaceContainer');
const tabsContainer = document.getElementById('tabsContainer');
const btnNewTab = document.getElementById('btnNewTab');
const btnNew = document.getElementById('btnNew');
const btnOpen = document.getElementById('btnOpen');
const btnSave = document.getElementById('btnSave');
const btnSaveAs = document.getElementById('btnSaveAs');
const btnRunStop = document.getElementById('btnRunStop');
const runStopIcon = document.getElementById('runStopIcon');
const runStopText = document.getElementById('runStopText');
const btnTraceSpeed = document.getElementById('btnTraceSpeed');
const traceSpeedLabel = document.getElementById('traceSpeedLabel');
const btnThemeToggle = document.getElementById('btnThemeToggle');
const btnClear = document.getElementById('btnClear');
const btnConsoleZoomIn = document.getElementById('btnConsoleZoomIn');
const btnConsoleZoomOut = document.getElementById('btnConsoleZoomOut');
const btnToggleLayout = document.getElementById('btnToggleLayout');
const dockIcon = document.getElementById('dockIcon');
const dockText = document.getElementById('dockText');
const outputSection = document.getElementById('outputSection');
const outputBody = document.getElementById('outputBody');
const consoleInputForm = document.getElementById('consoleInputForm');
const consoleInput = document.getElementById('consoleInput');
const btnSendInput = document.getElementById('btnSendInput');
const editorCursorEl = document.getElementById('editorCursor');
const editorZoomEl = document.getElementById('editorZoom');
const tabCountStatusEl = document.getElementById('tabCountStatus');
const appVersionStatus = document.getElementById('appVersionStatus');
const panelResizer = document.getElementById('panelResizer');
const tamperBanner = document.getElementById('tamperBanner');

// ウィンドウ操作要素
const winMinBtn = document.getElementById('winMinBtn');
const winMaxBtn = document.getElementById('winMaxBtn');
const winMaxIcon = document.getElementById('winMaxIcon');
const winCloseBtn = document.getElementById('winCloseBtn');

// ==========================================
// テーマ管理（ダーク／ライトテーマの切り替え）
// ==========================================
let currentTheme = localStorage.getItem('pyknw_theme') || 'dark';

function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('pyknw_theme', theme);

  if (editor && typeof monaco !== 'undefined') {
    monaco.editor.setTheme(theme === 'light' ? 'vs' : 'vs-dark');
  }

  const sunIcon = document.getElementById('themeIconSun');
  const moonIcon = document.getElementById('themeIconMoon');
  const toggleText = document.getElementById('themeToggleText');
  const toggleBtn = document.getElementById('btnThemeToggle');

  if (theme === 'light') {
    if (sunIcon) sunIcon.style.display = 'none';
    if (moonIcon) moonIcon.style.display = 'inline-block';
    if (toggleText) toggleText.textContent = 'มืด';
    if (toggleBtn) toggleBtn.title = 'เปลี่ยนเป็นธีมมืด';
  } else {
    if (sunIcon) sunIcon.style.display = 'inline-block';
    if (moonIcon) moonIcon.style.display = 'none';
    if (toggleText) toggleText.textContent = 'สว่าง';
    if (toggleBtn) toggleBtn.title = 'เปลี่ยนเป็นธีมสว่าง';
  }
}

function toggleTheme() {
  applyTheme(currentTheme === 'light' ? 'dark' : 'light');
}

// 読み込みを高速化するため、保存済みのテーマをすぐに適用します。
applyTheme(currentTheme);

// ==========================================
// Monaco エディターとアプリケーションを初期化します。
// ==========================================
require.config({ paths: { vs: '../../node_modules/monaco-editor/min/vs' } });

require(['vs/editor/editor.main'], function () {
  // 1. Python Language Server に .pyknw を登録します。
  monaco.languages.register({ id: 'python', extensions: ['.py', '.pyknw'], aliases: ['PyKNW', 'pyknw'] });

  // 2. Monaco エディターのインスタンスを作成します。
  editor = monaco.editor.create(document.getElementById('editorContainer'), {
    theme: currentTheme === 'light' ? 'vs' : 'vs-dark',
    automaticLayout: true,
    fontSize: currentFontSize,
    fontFamily: 'Consolas, "Courier New", monospace',
    minimap: { enabled: true },
    scrollBeyondLastLine: false,
    tabSize: 4,
    renderLineHighlight: 'all',
    bracketPairColorization: { enabled: true },
    mouseWheelZoom: false, // 統合ズームコントローラーで直接処理します。
    unicodeHighlight: {
      invisibleCharacters: true,
      ambiguousCharacters: true,
      includeComments: false,
      includeStrings: false
    }
  });

  // カーソル位置を追跡します。
  editor.onDidChangeCursorPosition((e) => {
    editorCursorEl.textContent = `บรรทัด ${e.position.lineNumber}, คอลัมน์ ${e.position.column}`;
  });

  // キーボードショートカットを設定します。
  setupShortcuts();

  // ウィンドウ操作を設定します（フレームレスタイトルバー）。
  setupWindowControls();

  // エディターのコンテキストメニューを設定します：不要なタイ語記号の除去
  editor.addAction({
    id: 'pyknw-clean-thai-marks',
    label: 'ลบสระ/วรรณยุกต์ไทยที่มองไม่เห็น (Clean Stray Thai Marks)',
    contextMenuGroupId: '1_modification',
    contextMenuOrder: 1,
    keybindings: [
      monaco.KeyMod.Alt | monaco.KeyCode.KeyT
    ],
    run: () => cleanCurrentTabThaiMarks()
  });

  // エディターのコンテキストメニューを設定します（右クリック操作：拡大、縮小、リセット）。
  editor.addAction({
    id: 'pyknw-zoom-in',
    label: 'ขยายหน้าโค้ด (Zoom In)',
    contextMenuGroupId: 'z_zoom',
    contextMenuOrder: 1,
    run: () => zoomIn()
  });

  editor.addAction({
    id: 'pyknw-zoom-out',
    label: 'ย่อหน้าโค้ด (Zoom Out)',
    contextMenuGroupId: 'z_zoom',
    contextMenuOrder: 2,
    run: () => zoomOut()
  });

  editor.addAction({
    id: 'pyknw-zoom-reset',
    label: 'รีเซ็ตขนาดโค้ด (100%)',
    contextMenuGroupId: 'z_zoom',
    contextMenuOrder: 3,
    run: () => resetZoom()
  });

  // 最初のデモタブを作成します。
  const sampleCode = `# ${APP_PRODUCT_NAME} - โปรแกรมเขียนโค้ดภาษา Python (.pyknw)
# ทำงานได้ทันทีโดยไม่ต้องติดตั้ง Python ลงในเครื่อง
# ----------------------------------------------------

def main():
    print("ยินดีต้อนรับสู่ ${APP_PRODUCT_NAME}")
    for i in range(1, 4):
        print(f"ขั้นตอนที่ {i}: สำเร็จ")

if __name__ == "__main__":
    main()
`;
  createTab('main.pyknw', sampleCode, null);
});

// ==========================================
// マルチタブ管理
// ==========================================
function createTab(title, content = '', filePath = null) {
  const tabId = `tab_${Date.now()}_${tabCounter++}`;
  const uri = monaco.Uri.parse(`inmemory://pyknw/${tabId}/${title}`);
  const model = monaco.editor.createModel(content, 'python', uri);

  const tab = {
    id: tabId,
    title: title,
    filePath: filePath,
    model: model,
    viewState: null,
    isDirty: false,
    thaiDecorationIds: []
  };

  let thaiCheckTimer = null;
  const scheduleThaiCheck = () => {
    if (thaiCheckTimer) clearTimeout(thaiCheckTimer);
    thaiCheckTimer = setTimeout(() => {
      checkStrayThaiMarksForTab(tab);
    }, 120);
  };

  model.onDidChangeContent(() => {
    clearHighlightLine();
    if (!tab.isDirty) {
      tab.isDirty = true;
      renderTabs();
    }
    scheduleThaiCheck();
  });

  scheduleThaiCheck();

  tabs.push(tab);
  switchTab(tab.id);
  return tab;
}

function switchTab(tabId) {
  const currentTab = getCurrentTab();
  if (currentTab && editor) {
    currentTab.viewState = editor.saveViewState();
  }

  activeTabId = tabId;
  const targetTab = getCurrentTab();
  if (!targetTab) return;

  clearHighlightLine();
  editor.setModel(targetTab.model);
  if (targetTab.viewState) {
    editor.restoreViewState(targetTab.viewState);
  }
  checkStrayThaiMarksForTab(targetTab);
  editor.focus();

  renderTabs();
  updateTitleBar();
  updateTamperStatus();
}

function updateTamperStatus() {
  if (tamperBanner) tamperBanner.style.display = 'none';
  if (btnRunStop && !isRunning) {
    btnRunStop.title = 'รันไฟล์ปัจจุบัน (F5 หรือ Ctrl+Enter)';
  }
  if (editor) editor.layout();
}

let isConfirmingTabClose = false;

async function closeTab(tabId, e) {
  if (e) e.stopPropagation();

  const initialIndex = tabs.findIndex(t => t.id === tabId);
  if (initialIndex === -1) return;

  const tab = tabs[initialIndex];
  if (tab.isDirty) {
    if (isConfirmingTabClose) return;
    isConfirmingTabClose = true;
    let confirmed = true;
    try {
      if (window.pyknwAPI && window.pyknwAPI.confirmCloseTab) {
        confirmed = await window.pyknwAPI.confirmCloseTab(tab.title);
      }
    } finally {
      isConfirmingTabClose = false;
    }

    if (!confirmed) {
      if (editor) editor.focus();
      return;
    }
  }

  const tabIndex = tabs.findIndex(t => t.id === tabId);
  if (tabIndex === -1) return;

  tabs[tabIndex].model.dispose();
  tabs.splice(tabIndex, 1);

  if (tabs.length === 0) {
    createTab('ไฟล์ใหม่-1.pyknw', '');
    return;
  }

  if (activeTabId === tabId) {
    const nextIndex = Math.max(0, tabIndex - 1);
    switchTab(tabs[nextIndex].id);
  } else {
    renderTabs();
    if (editor) editor.focus();
  }
}

// ==========================================
// タブのドラッグ＆ドロップ制御（ポインター／マウスエンジン）
// ==========================================
let tabDragState = null;
let justFinishedTabDrag = false;

function clearTabDropIndicators() {
  document.querySelectorAll('.code-tab').forEach(el => {
    el.classList.remove('drop-indicator-left', 'drop-indicator-right', 'tab-dragging');
  });
}

function handleTabMouseDown(e, tab, tabEl) {
  if (e.button !== 0) return;
  if (e.target.closest('.tab-close-btn')) return;

  tabDragState = {
    tabId: tab.id,
    startX: e.clientX,
    startY: e.clientY,
    isDragging: false,
    targetTabId: null,
    insertPosition: null,
    tabEl: tabEl
  };
}

function initTabDragController() {
  window.addEventListener('mousemove', (e) => {
    if (!tabDragState) return;

    const dx = e.clientX - tabDragState.startX;
    const dy = e.clientY - tabDragState.startY;

    if (!tabDragState.isDragging) {
      if (Math.hypot(dx, dy) >= 4) {
        tabDragState.isDragging = true;
        document.body.style.cursor = 'grabbing';
        document.body.style.userSelect = 'none';
        tabDragState.tabEl.classList.add('tab-dragging');
      } else {
        return;
      }
    }

    const tabElements = Array.from(tabsContainer.querySelectorAll('.code-tab'));
    if (tabElements.length === 0) return;

    clearTabDropIndicators();
    tabDragState.tabEl.classList.add('tab-dragging');

    const lastTabEl = tabElements[tabElements.length - 1];
    const lastTabRect = lastTabEl.getBoundingClientRect();

    // マウスが最後のタブより右側（タブバーの空白部分を含む）にある場合
    if (e.clientX >= lastTabRect.right) {
      tabDragState.targetTabId = lastTabEl.dataset.tabId;
      tabDragState.insertPosition = 'after';
      if (lastTabEl.dataset.tabId !== tabDragState.tabId) {
        lastTabEl.classList.add('drop-indicator-right');
      }
      return;
    }

    // マウスが最初のタブより左側にある場合
    const firstTabEl = tabElements[0];
    const firstTabRect = firstTabEl.getBoundingClientRect();
    if (e.clientX <= firstTabRect.left) {
      tabDragState.targetTabId = firstTabEl.dataset.tabId;
      tabDragState.insertPosition = 'before';
      if (firstTabEl.dataset.tabId !== tabDragState.tabId) {
        firstTabEl.classList.add('drop-indicator-left');
      }
      return;
    }

    // それ以外の場合、マウスがどのタブ上にあるかを調べます。
    for (let i = 0; i < tabElements.length; i++) {
      const el = tabElements[i];
      const rect = el.getBoundingClientRect();
      if (e.clientX >= rect.left && e.clientX <= rect.right) {
        const mid = rect.left + rect.width / 2;
        tabDragState.targetTabId = el.dataset.tabId;
        if (e.clientX < mid) {
          tabDragState.insertPosition = 'before';
          if (el.dataset.tabId !== tabDragState.tabId) {
            el.classList.add('drop-indicator-left');
          }
        } else {
          tabDragState.insertPosition = 'after';
          if (el.dataset.tabId !== tabDragState.tabId) {
            el.classList.add('drop-indicator-right');
          }
        }
        break;
      }
    }
  });

  window.addEventListener('mouseup', (e) => {
    if (!tabDragState) return;

    const wasDragging = tabDragState.isDragging;
    const sourceId = tabDragState.tabId;
    const targetId = tabDragState.targetTabId;
    const insertPos = tabDragState.insertPosition;

    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    clearTabDropIndicators();
    tabDragState = null;

    if (wasDragging) {
      justFinishedTabDrag = true;
      setTimeout(() => { justFinishedTabDrag = false; }, 80);

      if (sourceId && targetId && sourceId !== targetId) {
        const fromIndex = tabs.findIndex(t => t.id === sourceId);
        if (fromIndex !== -1) {
          const [movedTab] = tabs.splice(fromIndex, 1);
          let targetIndex = tabs.findIndex(t => t.id === targetId);
          if (targetIndex !== -1) {
            if (insertPos === 'after') {
              targetIndex += 1;
            }
            tabs.splice(targetIndex, 0, movedTab);
            renderTabs();
          } else {
            tabs.splice(fromIndex, 0, movedTab);
          }
        }
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && tabDragState && tabDragState.isDragging) {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      clearTabDropIndicators();
      tabDragState = null;
    }
  });
}

initTabDragController();

function renderTabs() {
  tabsContainer.innerHTML = '';

  tabs.forEach(tab => {
    const tabEl = document.createElement('div');
    tabEl.className = `code-tab ${tab.id === activeTabId ? 'active' : ''} ${tab.isDirty ? 'dirty' : ''}`;
    tabEl.dataset.tabId = tab.id;

    tabEl.addEventListener('mousedown', (e) => handleTabMouseDown(e, tab, tabEl));

    tabEl.onclick = () => {
      if (justFinishedTabDrag) return;
      switchTab(tab.id);
    };

    const iconSpan = document.createElement('span');
    iconSpan.className = 'tab-file-icon';
    iconSpan.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`;

    const titleSpan = document.createElement('span');
    titleSpan.className = 'tab-title';
    titleSpan.textContent = tab.title;

    const dotSpan = document.createElement('span');
    dotSpan.className = 'tab-status-dot';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'tab-close-btn';
    closeBtn.title = 'ปิดแท็บ (Ctrl+W)';
    closeBtn.innerHTML = `<svg width="10" height="10" viewBox="0 0 12 12"><polygon fill="currentColor" points="11 1.41 9.59 0 5.5 4.09 1.41 0 0 1.41 4.09 5.5 0 9.59 1.41 11 5.5 6.91 9.59 11 11 9.59 6.91 5.5"></polygon></svg>`;
    closeBtn.addEventListener('mousedown', (e) => e.stopPropagation());
    closeBtn.onclick = (e) => {
      e.stopPropagation();
      closeTab(tab.id, e);
    };

    tabEl.appendChild(iconSpan);
    tabEl.appendChild(titleSpan);
    tabEl.appendChild(dotSpan);
    tabEl.appendChild(closeBtn);

    tabsContainer.appendChild(tabEl);
  });

  tabCountStatusEl.textContent = `เปิดอยู่ ${tabs.length} แท็บ`;

  // 終了時の保護のため、未保存状態をメインプロセスと同期します。
  if (window.pyknwAPI && window.pyknwAPI.setUnsavedStatus) {
    const dirtyList = tabs.filter(t => t.isDirty).map(t => t.title);
    window.pyknwAPI.setUnsavedStatus(dirtyList);
  }
}

function getCurrentTab() {
  return tabs.find(t => t.id === activeTabId) || null;
}

function updateTitleBar() {
  const current = getCurrentTab();
  if (current) {
    document.title = `${current.title} - ${APP_PRODUCT_NAME}`;
  } else {
    document.title = APP_PRODUCT_NAME;
  }
}

// ==========================================
// ズーム操作（単一の基準で一元管理）
// ==========================================
let zoomToastTimeout = null;
let currentZoomToast = null;

function showZoomToast(message) {
  const container = document.getElementById('toastContainer');
  if (!currentZoomToast || !currentZoomToast.parentNode) {
    currentZoomToast = document.createElement('div');
    currentZoomToast.className = 'toast toast-info';
    container.appendChild(currentZoomToast);
  }
  currentZoomToast.textContent = message;
  currentZoomToast.style.opacity = '1';
  currentZoomToast.style.transform = 'translateY(0)';

  clearTimeout(zoomToastTimeout);
  zoomToastTimeout = setTimeout(() => {
    if (currentZoomToast && currentZoomToast.parentNode) {
      currentZoomToast.style.opacity = '0';
      currentZoomToast.style.transform = 'translateY(10px)';
      currentZoomToast.style.transition = 'all 0.2s ease';
      setTimeout(() => {
        if (currentZoomToast && currentZoomToast.parentNode) {
          currentZoomToast.parentNode.removeChild(currentZoomToast);
          currentZoomToast = null;
        }
      }, 200);
    }
  }, 1200);
}

// エディターのズーム（Ctrl + Plus、Ctrl + Minus、Ctrl + 0、または Ctrl + スクロール）
function zoomIn() {
  currentFontSize = Math.min(36, currentFontSize + 1);
  if (editor) editor.updateOptions({ fontSize: currentFontSize });
  updateZoomUI();
  showZoomToast(`ขยายหน้าโค้ด: ${Math.round((currentFontSize / DEFAULT_FONT_SIZE) * 100)}%`);
}

function zoomOut() {
  currentFontSize = Math.max(9, currentFontSize - 1);
  if (editor) editor.updateOptions({ fontSize: currentFontSize });
  updateZoomUI();
  showZoomToast(`ขยายหน้าโค้ด: ${Math.round((currentFontSize / DEFAULT_FONT_SIZE) * 100)}%`);
}

function resetZoom() {
  currentFontSize = DEFAULT_FONT_SIZE;
  if (editor) editor.updateOptions({ fontSize: currentFontSize });
  updateZoomUI();
  showZoomToast('ขยายหน้าโค้ด: 100%');
}

// コンソールのズーム（独立して制御）
function applyConsoleZoom() {
  if (outputBody) {
    outputBody.style.fontSize = `${currentConsoleFontSize}px`;
  }
}

function zoomConsoleInOnly() {
  currentConsoleFontSize = Math.min(32, currentConsoleFontSize + 1);
  applyConsoleZoom();
  showZoomToast(`ขนาดตัวอักษร Console: ${currentConsoleFontSize}px`);
}

function zoomConsoleOutOnly() {
  currentConsoleFontSize = Math.max(8, currentConsoleFontSize - 1);
  applyConsoleZoom();
  showZoomToast(`ขนาดตัวอักษร Console: ${currentConsoleFontSize}px`);
}

function updateZoomUI() {
  if (editorZoomEl) {
    const percent = Math.round((currentFontSize / DEFAULT_FONT_SIZE) * 100);
    editorZoomEl.textContent = `${percent}%`;
  }
}

// ==========================================
// タイ語の不要な記号／不可視文字の検出と除去
// ==========================================
const THAI_CONSONANTS_REGEX = /[\u0E01-\u0E2E]/;

const THAI_COMBINING_MARKS = {
  '\u0E31': { name: 'ไม้หันอากาศ (ั)', hex: '0E31' },
  '\u0E34': { name: 'สระอิ (ิ)', hex: '0E34' },
  '\u0E35': { name: 'สระอี (ี)', hex: '0E35' },
  '\u0E36': { name: 'สระอึ (ึ)', hex: '0E36' },
  '\u0E37': { name: 'สระอือ (ื)', hex: '0E37' },
  '\u0E38': { name: 'สระอุ (ุ)', hex: '0E38' },
  '\u0E39': { name: 'สระอู (ู)', hex: '0E39' },
  '\u0E3A': { name: 'พินทุ (ฺ)', hex: '0E3A' },
  '\u0E47': { name: 'ไม้ไต่คู้ (็)', hex: '0E47' },
  '\u0E48': { name: 'ไม้เอก (่)', hex: '0E48' },
  '\u0E49': { name: 'ไม้โท (้)', hex: '0E49' },
  '\u0E4A': { name: 'ไม้ตรี (๊)', hex: '0E4A' },
  '\u0E4B': { name: 'ไม้จัตวา (๋)', hex: '0E4B' },
  '\u0E4C': { name: 'ทัณฑฆาต/การันต์ (์)', hex: '0E4C' },
  '\u0E4D': { name: 'นฤคหิต (ํ)', hex: '0E4D' },
  '\u0E4E': { name: 'ยามักการ (๎)', hex: '0E4E' }
};

function scanStrayThaiMarks(code) {
  if (!code || typeof code !== 'string') return [];
  const results = [];
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inTripleSingle = false;
  let inTripleDouble = false;
  let inComment = false;

  let line = 1;
  let col = 1;

  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const prev = i > 0 ? code[i - 1] : '';
    const next1 = i + 1 < code.length ? code[i + 1] : '';
    const next2 = i + 2 < code.length ? code[i + 2] : '';

    if (ch === '\n') {
      line++;
      col = 1;
      inComment = false;
      if (!inTripleSingle && !inTripleDouble) {
        inSingleQuote = false;
        inDoubleQuote = false;
      }
      continue;
    }

    if (inComment) {
      col++;
      continue;
    }

    // 文字列／コメントの追跡
    if (!inSingleQuote && !inDoubleQuote && !inTripleSingle && !inTripleDouble) {
      if (ch === '#') {
        inComment = true;
        col++;
        continue;
      }
      if (ch === "'" && next1 === "'" && next2 === "'") {
        inTripleSingle = true;
        i += 2;
        col += 3;
        continue;
      }
      if (ch === '"' && next1 === '"' && next2 === '"') {
        inTripleDouble = true;
        i += 2;
        col += 3;
        continue;
      }
      if (ch === "'") {
        inSingleQuote = true;
        col++;
        continue;
      }
      if (ch === '"') {
        inDoubleQuote = true;
        col++;
        continue;
      }
    } else if (inSingleQuote && ch === "'" && prev !== '\\') {
      inSingleQuote = false;
      col++;
      continue;
    } else if (inDoubleQuote && ch === '"' && prev !== '\\') {
      inDoubleQuote = false;
      col++;
      continue;
    } else if (inTripleSingle && ch === "'" && next1 === "'" && next2 === "'") {
      inTripleSingle = false;
      i += 2;
      col += 3;
      continue;
    } else if (inTripleDouble && ch === '"' && next1 === '"' && next2 === '"') {
      inTripleDouble = false;
      i += 2;
      col += 3;
      continue;
    }

    // 文字列およびコメントの外側
    if (!inSingleQuote && !inDoubleQuote && !inTripleSingle && !inTripleDouble && !inComment) {
      const markInfo = THAI_COMBINING_MARKS[ch];
      if (markInfo) {
        let valid = false;
        if (THAI_CONSONANTS_REGEX.test(prev)) {
          valid = true;
        } else if (i > 1 && (prev === '\u0E34' || prev === '\u0E35' || prev === '\u0E36' || prev === '\u0E37' || prev === '\u0E31' || prev === '\u0E38' || prev === '\u0E39') && THAI_CONSONANTS_REGEX.test(code[i - 2])) {
          valid = true;
        }

        if (!valid) {
          results.push({
            char: ch,
            name: markInfo.name,
            hex: markInfo.hex,
            line: line,
            col: col,
            index: i
          });
        }
      }
    }
    col++;
  }
  return results;
}

function checkStrayThaiMarksForTab(tab) {
  if (!tab || !tab.model || tab.model.isDisposed()) return;
  const model = tab.model;
  const code = model.getValue();
  const strayMarks = scanStrayThaiMarks(code);

  // 1. Monaco マーカー（赤い波線とホバーツールチップ）
  const markers = strayMarks.map(mark => ({
    severity: monaco.MarkerSeverity.Error,
    message: `พบสระหรือวรรณยุกต์ภาษาไทยตกค้าง: '${mark.name}' (U+${mark.hex}) ซึ่งมองไม่เห็นใน Editor กรุณาลบออก หรือคลิกขวาเลือก 'ลบสระ/วรรณยุกต์ไทยที่มองไม่เห็น'`,
    startLineNumber: mark.line,
    startColumn: mark.col,
    endLineNumber: mark.line,
    endColumn: mark.col + 1
  }));
  monaco.editor.setModelMarkers(model, 'pyknw-thai-checker', markers);

  // 2. Monaco 差分装飾（ゼロ幅文字上の視覚的バッジ [◌่]）
  const newDecorations = strayMarks.map(mark => ({
    range: new monaco.Range(mark.line, mark.col, mark.line, mark.col + 1),
    options: {
      inlineClassName: 'thai-stray-mark',
      hoverMessage: {
        value: `**[ข้อผิดพลาด]** พบสระหรือวรรณยุกต์ภาษาไทยตกค้าง: **${mark.name}** (\`U+${mark.hex}\`)\n\nอักขระนี้มองไม่เห็นใน Editor ทำให้โค้ดเกิดข้อผิดพลาด SyntaxError กรุณากดลบออก หรือคลิกขวาเลือก *"ลบสระ/วรรณยุกต์ไทยที่มองไม่เห็น"*`
      },
      overviewRuler: {
        color: '#ef4444',
        position: monaco.editor.OverviewRulerLane.Right
      },
      minimap: {
        color: '#ef4444',
        position: monaco.editor.MinimapPosition.Inline
      }
    }
  }));

  tab.thaiDecorationIds = model.deltaDecorations(tab.thaiDecorationIds || [], newDecorations);
}

function cleanCurrentTabThaiMarks() {
  const currentTab = getCurrentTab();
  if (!currentTab || !currentTab.model) return;
  const model = currentTab.model;
  const code = model.getValue();
  const strayMarks = scanStrayThaiMarks(code);

  if (strayMarks.length === 0) {
    showToast('ไม่พบสระหรือวรรณยุกต์ไทยที่ตกค้างในไฟล์นี้', 'info', 2000);
    return;
  }

  // 文字オフセットと範囲を維持するため、編集を逆順に作成します。
  const edits = strayMarks.map(mark => ({
    range: new monaco.Range(mark.line, mark.col, mark.line, mark.col + 1),
    text: ''
  }));

  editor.pushUndoStop();
  editor.executeEdits('clean-thai-marks', edits);
  editor.pushUndoStop();

  checkStrayThaiMarksForTab(currentTab);
  showToast(`ลบสระ/วรรณยุกต์ไทยที่ตกค้างออกเรียบร้อยแล้ว (${strayMarks.length} จุด)`, 'success', 2500);
}

// ==========================================
// コンソールレイアウトの切り替え（下部／右側）
// ==========================================
function toggleConsoleLayout() {
  isDockRight = !isDockRight;

  if (isDockRight) {
    workspaceContainer.classList.remove('dock-bottom');
    workspaceContainer.classList.add('dock-right');
    outputSection.style.height = '100%';
    outputSection.style.width = '420px';
    dockText.textContent = 'แสดงด้านล่าง';
    dockIcon.innerHTML = `<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="15" x2="21" y2="15"></line>`;
  } else {
    workspaceContainer.classList.remove('dock-right');
    workspaceContainer.classList.add('dock-bottom');
    outputSection.style.width = '100%';
    outputSection.style.height = '230px';
    dockText.textContent = 'แสดงด้านข้าง';
    dockIcon.innerHTML = `<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="15" y1="3" x2="15" y2="21"></line>`;
  }

  if (editor) editor.layout();
}

let isResizing = false;

if (panelResizer) panelResizer.addEventListener('mousedown', (e) => {
  isResizing = true;
  panelResizer.classList.add('dragging');
  document.body.style.cursor = isDockRight ? 'ew-resize' : 'ns-resize';
});

window.addEventListener('mousemove', (e) => {
  if (!isResizing) return;
  const rect = workspaceContainer.getBoundingClientRect();

  if (isDockRight) {
    const newWidth = rect.right - e.clientX;
    if (newWidth >= 180 && newWidth <= rect.width - 200) {
      outputSection.style.width = `${newWidth}px`;
      if (editor) editor.layout();
    }
  } else {
    const newHeight = rect.bottom - e.clientY;
    if (newHeight >= 70 && newHeight <= rect.height - 120) {
      outputSection.style.height = `${newHeight}px`;
      if (editor) editor.layout();
    }
  }
});

window.addEventListener('mouseup', () => {
  if (isResizing) {
    isResizing = false;
    if (panelResizer) panelResizer.classList.remove('dragging');
    document.body.style.cursor = 'default';
    if (editor) editor.layout();
  }
});

// ==========================================
// カスタムウィンドウ操作（フレームレスタイトルバー）
// ==========================================
function setupWindowControls() {
  winMinBtn.addEventListener('click', () => window.pyknwAPI.minimizeWindow());
  winMaxBtn.addEventListener('click', async () => {
    const isMax = await window.pyknwAPI.maximizeWindow();
    updateMaxIcon(isMax);
  });
  winCloseBtn.addEventListener('click', () => window.pyknwAPI.closeWindow());

  window.pyknwAPI.onMaximizeChange((isMax) => {
    updateMaxIcon(isMax);
  });
}

function updateMaxIcon(isMax) {
  if (isMax) {
    winMaxIcon.innerHTML = `<path d="M3.5 1.5h7v7h-7z" fill="none" stroke="currentColor"/><path d="M1.5 3.5v7h7" fill="none" stroke="currentColor"/>`;
    winMaxBtn.title = 'ย่อขนาดหน้าต่าง';
  } else {
    winMaxIcon.innerHTML = `<rect fill="none" stroke="currentColor" width="9" height="9" x="1.5" y="1.5"></rect>`;
    winMaxBtn.title = 'ขยายเต็มหน้าจอ';
  }
}

// ==========================================
// ステップ実行と行ハイライトの設定
// ==========================================
const SPEED_OPTIONS = [
  { label: 'หน่วง: 0.3วิ', delay: 0.3 },
  { label: 'หน่วง: 0.6วิ (ช้า)', delay: 0.6 },
  { label: 'หน่วง: 0.1วิ (เร็ว)', delay: 0.1 },
  { label: 'ไม่หน่วงเวลา (เร็วสุด)', delay: 0 }
];
let currentSpeedIndex = 0;
let activeLineDecorationIds = [];
let lastExecutedLine = null;

function highlightLine(lineNum, isError = false) {
  if (!editor) return;
  lastExecutedLine = lineNum;
  activeLineDecorationIds = editor.deltaDecorations(activeLineDecorationIds, [
    {
      range: new monaco.Range(lineNum, 1, lineNum, 1),
      options: {
        isWholeLine: true,
        className: isError ? 'current-exec-line error-line' : 'current-exec-line',
        glyphMarginClassName: isError ? 'current-exec-glyph error-glyph' : 'current-exec-glyph'
      }
    }
  ]);
  editor.revealLineInCenterIfOutsideViewport(lineNum);
}

function clearHighlightLine() {
  if (!editor) return;
  lastExecutedLine = null;
  activeLineDecorationIds = editor.deltaDecorations(activeLineDecorationIds, []);
}

function cycleTraceSpeed() {
  currentSpeedIndex = (currentSpeedIndex + 1) % SPEED_OPTIONS.length;
  const current = SPEED_OPTIONS[currentSpeedIndex];
  traceSpeedLabel.textContent = current.label;
  btnTraceSpeed.classList.toggle('off', current.delay === 0);
  showToast(`ความเร็วไฮไลต์: ${current.label}`, 'info', 1000);
}

// ==========================================
// Python の実行
// ==========================================
async function runCode() {
  if (isRunning) return;
  const currentTab = getCurrentTab();
  if (!currentTab) return;

  // 実行前に必ずファイルを保存します（保存済みの場合は上書きし、未保存の場合は保存先を確認します）。
  const saved = await saveCurrentFile(false);
  if (!saved) {
    showToast('กรุณาบันทึกไฟล์ก่อนสั่งรันโค้ด', 'warning', 2500);
    return;
  }

  const code = currentTab.model.getValue();
  const strayMarks = scanStrayThaiMarks(code);
  if (strayMarks.length > 0) {
    showToast(`ตรวจพบสระหรือวรรณยุกต์ไทยตกค้าง ${strayMarks.length} จุด กรุณาตรวจสอบตำแหน่งกรอบสีแดง [◌่] หรือคลิกขวาเพื่อลบออก`, 'warning', 4500);
  }

  isRunning = true;
  
  // Python の input() 用の対話型入力欄を有効にします。
  setConsoleInputState(true);

  // 統合された実行／停止ボタンを停止モードに切り替えます。
  if (btnRunStop) {
    btnRunStop.className = 'tool-btn btn-stop';
    btnRunStop.title = 'หยุดการทำงาน (Stop)';
    runStopIcon.innerHTML = `<rect x="6" y="6" width="12" height="12"></rect>`;
    runStopText.textContent = 'หยุด';
  }

  clearHighlightLine();

  const currentDelay = SPEED_OPTIONS[currentSpeedIndex].delay;

  appendOutput(`\n--- เริ่มการประมวลผล [ ${currentTab.title} @ ${new Date().toLocaleTimeString()} ] ---\n`, 'system-line');

  try {
    await window.pyknwAPI.runCode(code, currentTab.filePath, currentDelay);
  } catch (err) {
    appendOutput(`\nข้อผิดพลาดในการประมวลผล: ${err.message}\n`, 'stderr');
    onExecutionFinished(-1, 0);
  }
}

async function stopCode() {
  if (!isRunning) return;
  setConsoleInputState(false);
  clearHighlightLine();
  const stopped = await window.pyknwAPI.stopCode();
  if (stopped) {
    appendOutput('\n[ การทำงานถูกหยุดโดยผู้ใช้ ]\n', 'stderr');
  }
}

function onExecutionFinished(code, elapsed) {
  isRunning = false;
  setConsoleInputState(false);

  // 統合された実行／停止ボタンを実行モードに戻します。
  if (btnRunStop) {
    btnRunStop.className = 'tool-btn btn-run';
    btnRunStop.title = 'รันไฟล์ปัจจุบัน (F5 หรือ Ctrl+Enter)';
    runStopIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"></polygon>`;
    runStopText.textContent = 'รัน';
  }

  if (code === 0) {
    clearHighlightLine();
    appendOutput(`\nการทำงานเสร็จสิ้นสมบูรณ์ (รหัส: ${code}) ใช้เวลา ${elapsed} วินาที\n`, 'exit-success');
  } else {
    // エラーで実行が終了した場合、該当行を赤くハイライトします。
    if (lastExecutedLine) {
      highlightLine(lastExecutedLine, true);
    }
    appendOutput(`\nการทำงานสิ้นสุดด้วยข้อผิดพลาด (รหัส: ${code}) ใช้เวลา ${elapsed} วินาที\n`, 'exit-error');
  }
}

// IPC リスナー
window.pyknwAPI.onStep(line => highlightLine(line));
window.pyknwAPI.onStdout(text => appendOutput(text, 'stdout'));
window.pyknwAPI.onStderr(text => appendOutput(text, 'stderr'));
window.pyknwAPI.onExit(({ code, elapsed }) => onExecutionFinished(code, elapsed));

// OS からファイルを指定してアプリが起動された場合
window.pyknwAPI.onFileOpenedByOS((data) => {
  if (data && data.filePath) {
    createTab(getFileName(data.filePath), data.content, data.filePath);
  }
});

// ==========================================
// ファイル管理
// ==========================================
function newFileTab() {
  createTab(`ไฟล์ใหม่-${tabCounter}.pyknw`, '# โค้ดภาษา Python (.pyknw)\n\n');
  showToast('สร้างแท็บใหม่แล้ว', 'info');
}

async function openFiles() {
  const fileList = await window.pyknwAPI.openFile();
  if (fileList && fileList.length > 0) {
    fileList.forEach(item => {
      const existing = tabs.find(t => t.filePath === item.filePath);
      if (existing) {
        switchTab(existing.id);
      } else {
        createTab(getFileName(item.filePath), item.content, item.filePath);
      }
    });
  }
}

async function saveCurrentFile(forceSaveAs = false) {
  const currentTab = getCurrentTab();
  if (!currentTab) return false;

  const content = currentTab.model.getValue();

  if (!currentTab.filePath || forceSaveAs) {
    const defaultName = currentTab.filePath ? getFileName(currentTab.filePath) : currentTab.title;
    const selectedPath = await window.pyknwAPI.saveFileDialog(defaultName);
    if (!selectedPath) return false; // ユーザーがキャンセルしました。
    currentTab.filePath = selectedPath;
    currentTab.title = getFileName(selectedPath);
  }

  await window.pyknwAPI.saveFile(currentTab.filePath, content);
  currentTab.isDirty = false;
  renderTabs();
  updateTitleBar();
  updateTamperStatus();
  showToast(`บันทึกไฟล์ ${currentTab.title} เรียบร้อย`, 'success');
  return true;
}

function getFileName(pathStr) {
  return pathStr.replace(/^.*[\\\/]/, '');
}

// ==========================================
// 出力と対話型コンソール入力の補助機能
// ==========================================
function appendOutput(text, type = 'stdout') {
  const lastElem = outputBody.lastElementChild;
  const isInline = !['system-line', 'prompt-line', 'exit-success', 'exit-error'].includes(type);

  if (lastElem && lastElem.dataset.type === type && isInline && !lastElem.dataset.ended) {
    lastElem.textContent += text;
    if (text.endsWith('\n')) {
      lastElem.dataset.ended = 'true';
    }
  } else {
    const chunk = document.createElement('span');
    chunk.className = `console-chunk ${type}`;
    chunk.dataset.type = type;
    chunk.textContent = text;
    if (text.endsWith('\n')) {
      chunk.dataset.ended = 'true';
    }
    outputBody.appendChild(chunk);
  }
  outputBody.scrollTop = outputBody.scrollHeight;
}

function clearOutput() {
  outputBody.innerHTML = '';
}

function setConsoleInputState(enabled) {
  if (!consoleInput || !btnSendInput) return;
  consoleInput.disabled = !enabled;
  btnSendInput.disabled = !enabled;

  if (enabled) {
    consoleInput.placeholder = 'พิมพ์ข้อมูลที่นี่ แล้วกด Enter หรือคลิก [ส่ง] เพื่อส่งให้คำสั่ง input()...';
    // ユーザーがすぐに入力できるよう、入力欄に自動でフォーカスします。
    setTimeout(() => consoleInput.focus(), 50);
  } else {
    consoleInput.placeholder = 'โปรแกรมไม่ได้กำลังทำงาน (กด [รัน] เพื่อเริ่มโปรแกรม)...';
    consoleInput.value = '';
  }
}

async function sendConsoleInput(e) {
  if (e) e.preventDefault();
  if (!isRunning || !consoleInput || consoleInput.disabled) return;

  const value = consoleInput.value;
  consoleInput.value = '';

  // 入力内容が分かりやすいよう、コンソールに別の色で表示します。
  appendOutput(`${value}\n`, 'stdin-echo');

  try {
    await window.pyknwAPI.sendStdin(value);
  } catch (err) {
    appendOutput(`\nข้อผิดพลาดในการส่งข้อมูล: ${err.message}\n`, 'stderr');
  }

  if (isRunning && consoleInput && !consoleInput.disabled) {
    consoleInput.focus();
  }
}

function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.2s ease';
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 200);
  }, duration);
}

// ==========================================
// ショートカットキーの詳細設定
// ==========================================
function setupShortcuts() {
  window.addEventListener('keydown', (e) => {
    const isCtrlOrCmd = e.ctrlKey || e.metaKey;
    const isShift = e.shiftKey;

    // 1. 実行：F5 または Ctrl + Enter
    if (e.key === 'F5' || (isCtrlOrCmd && e.key === 'Enter')) {
      e.preventDefault();
      runCode();
      return;
    }

    if (isCtrlOrCmd) {
      // 2. 名前を付けて保存：Ctrl + Shift + S
      if (isShift && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        saveCurrentFile(true);
        return;
      }

      // 3. 保存：Ctrl + S
      if (!isShift && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        saveCurrentFile(false);
        return;
      }

      // 4. 開く：Ctrl + O
      if (e.key === 'o' || e.key === 'O') {
        e.preventDefault();
        openFiles();
        return;
      }

      // 5. 新しいファイルタブ：Ctrl + N
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        newFileTab();
        return;
      }

      // 6. 現在のタブを閉じる：Ctrl + W
      if (e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        if (activeTabId) closeTab(activeTabId);
        return;
      }

      // 7. 拡大：Ctrl + Plus／Ctrl + Equal／Ctrl + NumpadAdd
      if (e.key === '=' || e.key === '+' || e.code === 'NumpadAdd') {
        e.preventDefault();
        zoomIn();
        return;
      }

      // 8. 縮小：Ctrl + Minus／Ctrl + NumpadSubtract
      if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        zoomOut();
        return;
      }

      // 9. ズームをリセット：Ctrl + 0／Ctrl + Numpad0
      if (e.key === '0' || e.code === 'Numpad0') {
        e.preventDefault();
        resetZoom();
        return;
      }
    }
  });
}

// イベントリスナー
btnNewTab.addEventListener('click', newFileTab);
btnNew.addEventListener('click', newFileTab);
btnOpen.addEventListener('click', openFiles);
btnSave.addEventListener('click', () => saveCurrentFile(false));
if (btnSaveAs) btnSaveAs.addEventListener('click', () => saveCurrentFile(true));
if (btnRunStop) btnRunStop.addEventListener('click', () => { if (isRunning) stopCode(); else runCode(); });
if (btnTraceSpeed) btnTraceSpeed.addEventListener('click', cycleTraceSpeed);
if (btnThemeToggle) btnThemeToggle.addEventListener('click', toggleTheme);
if (btnClear) btnClear.addEventListener('click', clearOutput);
if (btnToggleLayout) btnToggleLayout.addEventListener('click', toggleConsoleLayout);

if (btnConsoleZoomIn) btnConsoleZoomIn.addEventListener('click', zoomConsoleInOnly);
if (btnConsoleZoomOut) btnConsoleZoomOut.addEventListener('click', zoomConsoleOutOnly);

// エディターのマウスホイールズーム（Ctrl + ホイール）：ショートカットと同じ zoomIn／zoomOut を使用します。
const editorContainer = document.getElementById('editorContainer');
let editorWheelDelta = 0;
const WHEEL_SENSITIVITY = 40;

// エディター領域をクリックすると、常に Monaco にキーボードフォーカスを戻します。
if (editorContainer) editorContainer.addEventListener('mousedown', () => {
  if (editor && !editor.hasTextFocus()) {
    setTimeout(() => {
      if (editor && !editor.hasWidgetFocus()) {
        editor.focus();
      }
    }, 0);
  }
});

// ウィンドウが OS のフォーカスを取り戻したとき、モーダルやコンソール入力がアクティブでなければエディターのフォーカスを復元します。
window.addEventListener('focus', () => {
  const isConsoleFocused = consoleInput && document.activeElement === consoleInput;
  if (!isConsoleFocused && editor && (!document.activeElement || document.activeElement === document.body)) {
    editor.focus();
  }
});

if (editorContainer) editorContainer.addEventListener('wheel', (e) => {
  if (e.ctrlKey) {
    e.preventDefault();
    e.stopPropagation();

    editorWheelDelta += e.deltaY;
    if (editorWheelDelta <= -WHEEL_SENSITIVITY) {
      zoomIn();
      editorWheelDelta = 0;
    } else if (editorWheelDelta >= WHEEL_SENSITIVITY) {
      zoomOut();
      editorWheelDelta = 0;
    }
  }
}, { passive: false });

// コンソールのマウスホイールズーム（Ctrl + ホイール）
let consoleWheelDelta = 0;
if (outputBody) outputBody.addEventListener('wheel', (e) => {
  if (e.ctrlKey) {
    e.preventDefault();
    e.stopPropagation();

    consoleWheelDelta += e.deltaY;
    if (consoleWheelDelta <= -WHEEL_SENSITIVITY) {
      zoomConsoleInOnly();
      consoleWheelDelta = 0;
    } else if (consoleWheelDelta >= WHEEL_SENSITIVITY) {
      zoomConsoleOutOnly();
      consoleWheelDelta = 0;
    }
  }
}, { passive: false });

// 対話型コンソール入力リスナー
if (consoleInputForm) {
  consoleInputForm.addEventListener('submit', sendConsoleInput);
}

// コード実行中に出力領域のどこかをクリックすると、入力欄に自動でフォーカスします。
if (outputBody) {
  outputBody.addEventListener('click', () => {
    if (isRunning && consoleInput && !consoleInput.disabled) {
      consoleInput.focus();
    }
  });
}

// ステータスバーにアプリのバージョンを表示します。
if (window.pyknwAPI && window.pyknwAPI.getAppVersion) {
  window.pyknwAPI.getAppVersion().then(ver => {
    if (appVersionStatus && ver) {
      appVersionStatus.textContent = `v${ver}`;
    }
  }).catch(() => {});
}
