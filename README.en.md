# PyKNW Studio

[ไทย](README.md) · [Čeština](README.cs.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)








A Python code editor desktop application built with **Electron + Monaco Editor**, bundled with an embedded **Python 3.11 runtime**. Users can install the application and run Python code immediately, without installing Python separately.

---

## Main Features

1. **Standalone Python Runtime (No Installation Required)**
   * Python 3.11.9 (Embeddable Package) is included in `resources/python`.
   * Code runs directly through a child process and does not depend on environment variables or the user's system Python installation.
2. **Built-in GUI Support with Tkinter**
   * The `tkinter` module and Tcl/Tk 8.6 runtime are bundled in `resources/python`.
   * Create GUI windows, buttons, input fields, and alert pop-ups without installing additional components.
3. **Interactive `input()` Support (Console Input Bar)**
   * An input bar with a **[Send]** button is provided at the bottom of the Console.
   * When code calls `input()`, the prompt appears immediately and users can type input directly into the Python runtime.
   * Supports both **Enter** and the **Send** button. Clicking the Console area also focuses the input field automatically.
4. **Modern VS Code Frameless Title Bar & Flat Toolbar Buttons**
   * The window frame is integrated into the application, removing the old white border, with built-in window controls.
   * Flat toolbar buttons blend into the background without borders. Hovering displays a subtle highlight inspired by VS Code.
5. **Thai Error Diagnostics**
   * Python errors (`SyntaxError`, `NameError`, `TypeError`, `IndentationError`, `ZeroDivisionError`, `IndexError`, etc.) are explained in easy-to-understand Thai.
   * The error line is reported and highlighted in red in the Editor immediately.
6. **Interactive Visual Line Highlight (Step Execution)**
   * The line currently being executed by Python is highlighted in yellow and followed by automatic scrolling in real time.
   * A Step Delay control lets learners adjust the pause between steps so they can follow execution.
7. **Multi-Tab Code Editor**
   * Open and edit multiple files in independent tabs, with state preservation and tab-closing controls.
   * Code tabs are clearly separated from the Console panel.
8. **Dockable Console Layout**
   * Switch the Console between **Dock Bottom** and **Dock Right** instantly.
   * The resizer adjusts the width or height according to the selected layout.
9. **Vector Icon UI**
    * A Modern Dark IDE design using vector SVG icons throughout (no Emoji).

---


## New Features in the Latest Upstream Update

1. **Offline IntelliSense & Auto-Complete**
   * Automatically suggests Tkinter modules and members when typing `import tk` or `from tkinter import ...`, including `tkinter`, `tkinter as tk`, `ttk`, `messagebox`, `filedialog`, `simpledialog`, `colorchooser`, `font`, `scrolledtext`, and related widgets/constants.
   * Uses widget type inference to suggest relevant methods and members. For example, type `root.` after `root = tk.Tk()` or `entry.` after `entry = tk.Entry(...)`.
   * Suggests widget and layout options such as `text=`, `font=`, `bg=`, `fg=`, `command=`, `side=`, `fill=`, `padx=`, `pady=`, `row=`, and `column=` across single-line and multi-line calls.
2. **Thai Hover Documentation & Parameter Hints**
   * Shows function parameter signatures when typing `(` or `,`, and displays Thai usage explanations when hovering over Tkinter classes and methods.
3. **Tkinter Starter Snippets**
   * Type `tkapp` or `tkclass`, then press Tab/Enter to insert a starter structure for a Tkinter GUI application.


## Linux Support

* A Linux **AppImage** package is available. Linux runs the system-installed Python interpreter through `python3` instead of using the Windows-embedded Python runtime.
* Install Python 3 and your distribution's Tkinter package (for example, `python3-tk` on Debian/Ubuntu) before running Tkinter GUI applications.
* On Windows, the application continues to use the bundled Python 3.11.9 runtime and Tcl/Tk.
* Download the AppImage, mark it as executable, and launch it directly.

## Project Structure

```text
python_editor/
├── resources/
│   └── python/                # Python 3.11 Embeddable (runs without a separate Python installation)
├── src/
│   ├── main/
│   │   └── index.js           # Electron Main Process (IPC, File Dialog, Python Process Runner)
│   ├── preload/
│   │   └── preload.js         # Context Bridge & security API
│   └── renderer/
│       ├── index.html         # Application window structure
│       ├── styles.css         # UI Theme (VS Code Dark Modern)
│       └── app.js             # Monaco Editor Config, Python IntelliSense, Terminal Output
├── demo.pyknw                 # Sample .pyknw test file
└── package.json               # Dependencies and build configuration
```

---

## Supported Hotkeys

| Shortcut | Action |
|---|---|
| `F5` or `Ctrl + Enter` | Run Python code in the current tab |
| `Ctrl + S` | Save the file (clicking **Run** also forces a save first) |
| `Ctrl + Shift + S` | Save As |
| `Ctrl + O` | Open a file (`.pyknw` / `.py`) |
| `Ctrl + N` | Create a new file tab |
| `Ctrl + W` | Close the current tab |
| `Ctrl + =` or `Ctrl + +` | Zoom in on text in the code Editor only |
| `Ctrl + -` | Zoom out on text in the code Editor only |
| `Ctrl + 0` | Reset the Editor text size to 100% |
| `Ctrl + Mouse Wheel (in Editor)` | Zoom in/out in the code Editor only |
| `Ctrl + Mouse Wheel (in Console)` | Zoom in/out in the Console output only |
| `+ / -` buttons in Console | Increase/decrease text size in the Console only |

---

## Running in Development Mode

Open a terminal in the project directory and run:

```bash
npm start
```

---

## Building the Windows Installer (.exe)

To package the application as an installer (`.exe`) for distribution:

1. Install `electron-builder` if it is not already installed:
   ```bash
   npm install electron-builder --save-dev
   ```
2. Build the installer:
   ```bash
   npm run dist
   ```
3. The installer (`.exe`) will be created in the `dist/` directory.
   * When installed, file association is configured so `.pyknw` files open with this application automatically.
