# PyKNW Studio

[ไทย](README.md) · [Čeština](README.cs.md) · [English](README.en.md) · [简体中文](README.zh-CN.md)








**Electron + Monaco Editor** で構築された Python 用デスクトップコードエディターです。**Python 3.11 ランタイム**を内蔵しているため、ユーザーは Python を別途インストールせずに、アプリケーションをインストールしてすぐにコードを実行できます。

---

## 主な機能

1. **スタンドアロン Python ランタイム（インストール不要）**
   * Python 3.11.9（Embeddable Package）を `resources/python` に同梱しています。
   * 子プロセスから直接コードを実行するため、環境変数やユーザーのシステムにインストールされた Python に依存しません。
2. **Tkinter による GUI サポートを内蔵**
   * `tkinter` モジュールと Tcl/Tk 8.6 ランタイムを `resources/python` に同梱しています。
   * 追加コンポーネントをインストールせずに、GUI ウィンドウ、ボタン、入力欄、通知ポップアップを作成できます。
3. **対話型 `input()` に対応（コンソール入力バー）**
   * コンソール下部に入力バーと **[送信]** ボタンを用意しています。
   * コードで `input()` を呼び出すと、プロンプトがすぐに表示され、Python ランタイムへ直接入力を送信できます。
   * **Enter** キーと **送信** ボタンの両方に対応しています。コンソール領域をクリックすると入力欄に自動的にフォーカスします。
4. **VS Code 風のモダンなフレームレスタイトルバーとフラットなツールバーボタン**
   * ウィンドウの枠をアプリケーションに統合し、従来の白い境界線をなくしました。ウィンドウ操作ボタンも内蔵しています。
   * フラットなツールバーボタンは枠線がなく、背景になじみます。ホバー時には VS Code 風の控えめなハイライトを表示します。
5. **タイ語によるエラー診断**
   * Python のエラー（`SyntaxError`、`NameError`、`TypeError`、`IndentationError`、`ZeroDivisionError`、`IndexError` など）を、分かりやすいタイ語で説明します。
   * エラーが発生した行番号を示し、エディター内の該当行をすぐに赤色で強調表示します。
6. **実行行のインタラクティブなハイライト（ステップ実行）**
   * Python が現在実行している行をリアルタイムで黄色く強調表示し、自動スクロールで追従します。
   * Step Delay コントロールでステップ間の待ち時間を調整でき、学習者が実行の流れを追いやすくなります。
7. **マルチタブコードエディター**
   * 複数のファイルを独立したタブで同時に開いて編集でき、各タブの状態を保持し、タブを閉じることもできます。
   * コードタブとコンソールパネルは明確に分離されています。
8. **ドッキング可能なコンソールレイアウト**
   * コンソールの位置を **下部（Dock Bottom）** と **右側（Dock Right）** の間で即座に切り替えられます。
   * リサイズバーは選択したレイアウトに応じて幅または高さを調整します。
9. **ベクターアイコン UI**
    * すべてのアイコンに SVG ベクターアイコンを使用した Modern Dark IDE デザインです（絵文字は使用しません）。

---


## 最新の upstream 更新で追加された機能

1. **オフライン IntelliSense・自動補完**
   * `import tk` または `from tkinter import ...` と入力すると、`tkinter`、`tkinter as tk`、`ttk`、`messagebox`、`filedialog`、`simpledialog`、`colorchooser`、`font`、`scrolledtext` などの Tkinter モジュール、関連ウィジェット、定数を自動で候補表示します。
   * ウィジェットの型を推測して、関連するメソッドやメンバーを提案します。たとえば `root = tk.Tk()` の後に `root.`、`entry = tk.Entry(...)` の後に `entry.` と入力すると候補が表示されます。
   * `text=`、`font=`、`bg=`、`fg=`、`command=`、`side=`、`fill=`、`padx=`、`pady=`、`row=`、`column=` など、ウィジェットやレイアウトのオプションを単一行・複数行の呼び出しで補完します。
2. **タイ語のホバードキュメントとパラメータヒント**
   * `(` または `,` を入力するとパラメータのシグネチャを表示し、Tkinter のクラスやメソッドにマウスを合わせるとタイ語の使用説明を表示します。
3. **Tkinter スタータースニペット**
   * `tkapp` または `tkclass` と入力して Tab/Enter を押すと、Tkinter GUI アプリの基本構造を挿入できます。


## Linux 対応

* Linux 向けに **AppImage** パッケージを提供します。Linux では Windows 向けの同梱 Python ランタイムではなく、`python3` からシステムにインストールされた Python を使用します。
* Tkinter GUI を実行するには、Python 3 とディストリビューションの Tkinter パッケージ（Debian/Ubuntu の場合は `python3-tk` など）をインストールしてください。
* Windows では、引き続き同梱の Python 3.11.9 と Tcl/Tk を使用します。
* AppImage をダウンロードし、実行権限を付与してから直接起動してください。

## プロジェクト構成

```text
python_editor/
├── resources/
│   └── python/                # Python 3.11 Embeddable（Python の別途インストール不要）
├── src/
│   ├── main/
│   │   └── index.js           # Electron メインプロセス（IPC、ファイルダイアログ、Python 実行処理）
│   ├── preload/
│   │   └── preload.js         # Context Bridge とセキュリティ API
│   └── renderer/
│       ├── index.html         # アプリケーションウィンドウの構造
│       ├── styles.css         # UI テーマ（VS Code Dark Modern）
│       └── app.js             # Monaco Editor 設定、Python IntelliSense、ターミナル出力
├── demo.pyknw                 # .pyknw のテスト用サンプルファイル
└── package.json               # 依存関係とビルド設定
```

---

## 対応しているショートカットキー

| ショートカット | 動作 |
|---|---|
| `F5` または `Ctrl + Enter` | 現在のタブの Python コードを実行 |
| `Ctrl + S` | ファイルを保存（**実行** ボタンを押した場合も、先に必ず保存） |
| `Ctrl + Shift + S` | 名前を付けて保存 |
| `Ctrl + O` | ファイルを開く（`.pyknw` / `.py`） |
| `Ctrl + N` | 新しいファイルタブを作成 |
| `Ctrl + W` | 現在のタブを閉じる |
| `Ctrl + =` または `Ctrl + +` | コードエディター内の文字だけを拡大 |
| `Ctrl + -` | コードエディター内の文字だけを縮小 |
| `Ctrl + 0` | エディターの文字サイズを 100% に戻す |
| `Ctrl + マウスホイール（エディター内）` | コードエディター内だけを拡大・縮小 |
| `Ctrl + マウスホイール（コンソール内）` | コンソール出力だけを拡大・縮小 |
| コンソール内の `+ / -` ボタン | コンソール内の文字サイズだけを変更 |

---

## 開発モードでの起動

プロジェクトフォルダーでターミナルを開き、次のコマンドを実行します。

```bash
npm start
```

---

## Windows インストーラー（.exe）のビルド

アプリケーションを配布用インストーラー（`.exe`）としてパッケージ化する場合：

1. `electron-builder` が未インストールの場合はインストールします。
   ```bash
   npm install electron-builder --save-dev
   ```
2. インストーラーをビルドします。
   ```bash
   npm run dist
   ```
3. インストーラー（`.exe`）は `dist/` フォルダーに生成されます。
   * インストール時にファイル関連付けが設定され、`.pyknw` ファイルは自動的にこのアプリケーションで開かれます。
