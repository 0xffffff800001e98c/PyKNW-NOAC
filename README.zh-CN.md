# PyKNW Studio

[ไทย](README.md) · [Čeština](README.cs.md) · [English](README.en.md) · [日本語](README.ja.md)








一款基于 **Electron + Monaco Editor** 构建的 Windows 和 Linux Python 桌面代码编辑器。Windows 内置 Python 3.11.9 和 Tcl/Tk；Linux 使用系统安装的 `python3`。

---

## 主要功能

1. **独立运行的 Python 环境（Windows）**
   * Windows 在 `resources/python` 中内置 Python 3.11.9（Embeddable Package），无需单独安装 Python。
   * 通过子进程直接运行代码。Linux 使用发行版提供的系统 Python。
2. **内置 Tkinter GUI 支持**
   * `tkinter` 模块和 Tcl/Tk 8.6 运行时均随程序打包，位于 `resources/python`。
   * 无需额外安装组件，即可创建 GUI 窗口、按钮、输入框和提示弹窗。
3. **交互式 `input()` 支持（控制台输入栏）**
   * 控制台底部提供输入栏和 **[发送]** 按钮。
   * 代码调用 `input()` 时会立即显示提示，用户可直接输入内容并发送给 Python 运行时。
   * 支持按 **Enter** 或点击 **发送**。点击控制台区域也会自动聚焦输入框。
4. **现代 VS Code 风格无边框标题栏与扁平工具栏按钮**
   * 窗口边框与程序界面融为一体，移除传统白色边框，并内置窗口控制按钮。
   * 扁平工具栏按钮没有边框，与背景自然融合；鼠标悬停时显示类似 VS Code 的柔和高亮效果。
5. **泰语错误诊断**
   * 将 Python 错误（`SyntaxError`、`NameError`、`TypeError`、`IndentationError`、`ZeroDivisionError`、`IndexError` 等）解释为易懂的泰语。
   * 立即显示出错行号，并在编辑器中以红色高亮对应代码行。
6. **交互式运行行高亮（逐步执行）**
   * 实时以黄色高亮 Python 当前正在执行的代码行，并自动滚动跟随。
   * 可通过 Step Delay 控制调整步骤间的暂停时间，方便学习者跟上执行过程。
7. **多标签代码编辑器**
   * 可在独立标签页中同时打开和编辑多个文件，并保留各标签页状态，支持关闭标签页。
   * 代码标签页与控制台面板清晰分离。
8. **可停靠的控制台布局**
   * 可立即在 **底部停靠（Dock Bottom）** 和 **右侧停靠（Dock Right）** 之间切换控制台位置。
   * 调整条会根据所选布局改变宽度或高度。
9. **矢量图标界面**
    * 采用 Modern Dark IDE 设计，所有图标均使用 SVG 矢量图标（不使用 Emoji）。

---
## 项目结构

```text
python_editor/
├── resources/
│   └── python/                # Python 3.11 Embeddable（无需单独安装 Python 即可运行）
├── src/
│   ├── main/
│   │   └── index.js           # Electron 主进程（IPC、文件对话框、Python 进程运行器）
│   ├── preload/
│   │   └── preload.js         # Context Bridge 与安全 API
│   └── renderer/
│       ├── index.html         # 程序窗口结构
│       ├── styles.css         # UI 主题（VS Code Dark Modern）
│       └── app.js             # Monaco Editor 配置、Python IntelliSense、终端输出
├── demo.pyknw                 # .pyknw 测试示例文件
└── package.json               # 依赖项与构建配置
```

---

## 支持的快捷键

| 快捷键 | 功能 |
|---|---|
| `F5` 或 `Ctrl + Enter` | 运行当前标签页中的 Python 代码 |
| `Ctrl + S` | 保存文件（点击 **运行** 时也会先强制保存） |
| `Ctrl + Shift + S` | 另存为 |
| `Ctrl + O` | 打开文件（`.pyknw` / `.py`） |
| `Ctrl + N` | 新建文件标签页 |
| `Ctrl + W` | 关闭当前标签页 |
| `Ctrl + =` 或 `Ctrl + +` | 仅放大代码编辑器中的文字 |
| `Ctrl + -` | 仅缩小代码编辑器中的文字 |
| `Ctrl + 0` | 将编辑器文字大小重置为 100% |
| `Ctrl + 鼠标滚轮（编辑器内）` | 仅缩放代码编辑器 |
| `Ctrl + 鼠标滚轮（控制台内）` | 仅缩放控制台输出 |
| 控制台中的 `+ / -` 按钮 | 仅增大/减小控制台文字 |

---

## 开发模式下运行

在项目目录中打开终端并运行：

```bash
npm start
```

---

## 构建 Windows 安装程序（.exe）

如需将程序打包为可分发的安装程序（`.exe`）：

1. 如果尚未安装，请安装 `electron-builder`：
   ```bash
   npm install electron-builder --save-dev
   ```
2. 构建安装程序：
   ```bash
   npm run dist
   ```
3. 安装程序（`.exe`）将生成在 `dist/` 目录中。
   * 安装后会自动设置文件关联，使 `.pyknw` 文件默认由本程序打开。
