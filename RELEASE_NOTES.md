# PyKNW Studio — Release Notes

## Updates & Improvements

- **Anti-cheat removal:** Anti-cheat enforcement, external-paste restrictions, and file-tampering/signature checks are not part of this build. `.pyknw` files can be edited with external text editors and opened as ordinary source files.
- **Linux support:** Added Linux AppImage packaging. Linux uses the system-installed `python3` runtime; install your distribution's Tkinter package (for example, `python3-tk`) to run Tkinter GUI applications.
- **Offline IntelliSense & Auto-Complete:** Upstream v1.3.3 documents Tkinter import suggestions, widget/member completion using type inference, and widget/layout keyword-argument suggestions.
- **Thai Hover Documentation & Parameter Hints:** Upstream v1.3.3 documents Thai Tkinter hover explanations and parameter signature hints.
- **Tkinter Starter Snippets:** Upstream v1.3.3 documents `tkapp` and `tkclass` starter snippets for basic Tkinter GUI structures.
- **Documentation:** Thai is now the main README language, with Czech, English, Simplified Chinese, and Japanese translations.

## Platform Notes

- **Windows:** Uses the bundled Python 3.11.9 and Tcl/Tk runtime.
- **Linux:** Uses the system Python 3 installation and the Tkinter package supplied by the distribution.

