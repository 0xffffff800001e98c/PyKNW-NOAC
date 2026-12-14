// KNW-Py / PyKNW Studio - GitHub Pages コントローラー
const REPO_OWNER = 'nawa-dev';
const REPO_NAME = 'PyKNW';
const FALLBACK_VERSION = 'v1.2.0';
const DEFAULT_PRODUCT_NAME = 'KNW-Py';

let directDownloadUrl = null;
let currentFileName = `${DEFAULT_PRODUCT_NAME}-Setup.exe`;
let currentProductName = DEFAULT_PRODUCT_NAME;
let toastTimeout = null;

// DOM の準備が完了したら初期化します。
document.addEventListener('DOMContentLoaded', () => {
  syncProductNameFromRepo();
  fetchLatestReleaseInfo();
  setupDownloadButton();
});

// リポジトリ内の package.json から productName を動的に同期します。
async function syncProductNameFromRepo() {
  try {
    const response = await fetch(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/main/package.json`);
    if (response.ok) {
      const pkg = await response.json();
      const productName = pkg.productName || (pkg.build && pkg.build.productName);
      if (productName && productName !== currentProductName) {
        currentProductName = productName;
        applyProductName(productName);
      }
    }
  } catch (err) {
    console.warn('Could not sync productName from package.json, using default:', err);
  }
}

// 更新された製品名をランディングページ内のすべての要素に適用します。
function applyProductName(name) {
  // タイトルを更新します。
  document.title = `${name} - โปรแกรมเขียนโค้ดภาษา Python สำหรับการเรียนรู้`;

  // 'app-name' クラスを持つ要素を更新します。
  document.querySelectorAll('.app-name').forEach(el => {
    el.textContent = name;
  });

  // ダウンロードボタンのタイトルを更新します。
  const btnTitle = document.getElementById('btnDownloadTitle');
  if (btnTitle) {
    btnTitle.textContent = `ดาวน์โหลด ${name} สำหรับ Windows`;
  }
}

// GitHub Releases API から最新リリースのアセット（.exe）を取得します。
async function fetchLatestReleaseInfo() {
  const metaEl = document.getElementById('downloadMeta');
  const badgeEl = document.getElementById('versionBadge');
  const btn = document.getElementById('btnDirectDownload');

  try {
    const response = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`);
    if (!response.ok) {
      throw new Error(`GitHub API HTTP ${response.status}`);
    }

    const release = await response.json();
    const assets = release.assets || [];

    // Windows インストーラーのアセット（.exe）を探します。
    const exeAsset = assets.find(asset => asset.name.toLowerCase().endsWith('.exe'));

    if (exeAsset) {
      directDownloadUrl = exeAsset.browser_download_url;
      currentFileName = exeAsset.name;

      const sizeMB = (exeAsset.size / (1024 * 1024)).toFixed(1);
      const tagName = release.tag_name || FALLBACK_VERSION;

      if (badgeEl) badgeEl.textContent = tagName;
      if (metaEl) {
        metaEl.textContent = `${tagName} (.exe) • ${sizeMB} MB • สำหรับ Windows 10/11`;
      }
      if (btn) {
        btn.href = directDownloadUrl;
        btn.setAttribute('download', currentFileName);
      }
      return;
    }
  } catch (err) {
    console.warn('Could not retrieve release asset via GitHub API, using fallback:', err);
  }

  // フォールバック用の直接 URL パターン：
  directDownloadUrl = `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases/latest`;
  if (badgeEl) badgeEl.textContent = FALLBACK_VERSION;
  if (metaEl) {
    metaEl.textContent = `${FALLBACK_VERSION} (.exe) • สำหรับ Windows 10/11`;
  }
  if (btn) {
    btn.href = directDownloadUrl;
  }
}

// ダウンロードボタンのクリックハンドラーを設定します。
function setupDownloadButton() {
  const btn = document.getElementById('btnDirectDownload');
  if (!btn) return;

  btn.addEventListener('click', (e) => {
    // .exe で終わるバイナリの直接 URL がある場合、ページ内から直接ダウンロードを開始します。
    if (directDownloadUrl && directDownloadUrl.endsWith('.exe')) {
      e.preventDefault(); // 通常のナビゲーション／ページ移動を停止します。
      triggerInPageDownload(directDownloadUrl, currentFileName);
    } else {
      // バイナリの直接 URL がまだ分からない場合、ダウンロードリンクを直接実行します。
      showDownloadToast('กำลังเชื่อมต่อการดาวน์โหลด...');
    }
  });
}

// ページを移動せずにブラウザーのダウンロードを開始します。
function triggerInPageDownload(url, filename) {
  // 方法：download 属性を持つ一時的なアンカーを使用します。
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // ユーザー通知トーストを表示します。
  showDownloadToast(`เริ่มดาวน์โหลด ${filename} แล้ว กรุณาตรวจสอบที่แถบดาวน์โหลดของเบราว์เซอร์`);
}

// ページ上にフローティング通知トーストを表示します。
function showDownloadToast(message) {
  const toast = document.getElementById('downloadToast');
  const toastDesc = document.getElementById('toastDesc');
  if (!toast) return;

  if (toastDesc && message) {
    toastDesc.textContent = message;
  }

  toast.classList.add('show');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 4500);
}
