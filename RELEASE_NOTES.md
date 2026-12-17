# PyKNW Studio — Release Notes v1.3.3

## Upstream changes

- **Offline Tkinter IntelliSense:** Added offline completion for Tkinter imports, widgets, members, and widget/layout keyword arguments.
- **Thai Hover Documentation:** Added Thai documentation on hover for supported Tkinter classes and methods.
- **Parameter Hints:** Added signature help while entering function arguments.
- **Tkinter Starter Snippets:** Added `tkapp` and `tkclass` starter snippets.
- **Upstream editor updates:** Merged the upstream v1.3.3 renderer, editor, and runtime changes.

## Custom build changes retained

- **Anti-cheat removal:** Removed file-signature/tamper enforcement, external-paste blocking, drag-and-drop restrictions, and hidden teacher-mode unlocks. Files can be edited in external text editors and opened normally.
- **Automatic updater removal:** Removed the in-app updater, updater IPC handlers, update UI, and updater implementation. Releases are installed manually.
- **Linux support:** Added Linux AppImage packaging. Linux uses system `python3`; install the distribution's Tkinter package (for example, `python3-tk`) to run Tkinter GUI applications.
- **Windows support:** Retained the bundled Python 3.11.9 and Tcl/Tk runtime.
- **Documentation:** Thai remains the main README language, with Czech, English, Simplified Chinese, and Japanese translations.

## Platform notes

- **Windows:** Uses the bundled Python 3.11.9 and Tcl/Tk runtime.
- **Linux:** Uses system Python 3. Install your distribution's Tkinter package if you need Tkinter GUI support.
