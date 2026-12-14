# Design & Coding Rules

**Language / Jazyk:** [ไทย](RULES.md) · [Čeština](RULES.cs.md) · [English](RULES.en.md) · [简体中文](RULES.zh-CN.md) · [日本語](RULES.ja.md)


This project has design requirements and coding standards that must be followed strictly:

---

### 1. No Emojis in Code & UI

- **Emoji characters are prohibited** in all code and UI elements, including:
  - UI windows, titles, and labels
  - Toasts, alerts, notifications, and modals
  - Tab titles and the status bar
  - Console error diagnostics
- **Guideline:** Always use **Vector SVG Icons** or clear, ordinary Thai text that fits the Modern Dark IDE theme inspired by VS Code.
- **Special exception:** Emojis are allowed only in **README.md** and **RELEASE_NOTES.md** (or GitHub Release Notes) to make documentation more readable and friendly.

---

### 2. Flat Text Button Rule

- All ordinary buttons in the application (Toolbar, Tabs, Console Actions, and general Dialog Buttons) must use the **Flat Text Button** style:
  - **Normal state:** Transparent background (`background: transparent`), no border (`border: none`), and no outline or separate rectangular frame around each button.
  - **Hover state:** Show a subtle light-gray background (`background: rgba(255, 255, 255, 0.08)`) with a smooth transition.
  - Text and icons must be neatly centered and blend with the window background.
- **Exceptions:** Solid-background buttons are allowed only for primary confirmation actions (Primary CTA) or important operation toggles, specifically:
  - **[Run / Stop]** buttons (Solid Green / Solid Red) to make the execution state clear.
  - **[Update Now / Confirm]** buttons in notification modals.
