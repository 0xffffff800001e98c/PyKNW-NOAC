# PyKNW Studio

[English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [ไทย](README.th.md)




Desktopová aplikace pro editaci kódu v Pythonu vytvořená pomocí **Electron + Monaco Editor**. Obsahuje vestavěné běhové prostředí **Python 3.11**, takže uživatelé mohou aplikaci nainstalovat a ihned spouštět kód Pythonu, aniž by museli Python instalovat samostatně.

---

## Hlavní funkce

1. **Samostatné běhové prostředí Pythonu (bez nutnosti instalace)**
   * Python 3.11.9 (Embeddable Package) je součástí složky `resources/python`.
   * Kód se spouští přímo v podřízeném procesu a není závislý na proměnných prostředí ani na systémové instalaci Pythonu uživatele.
2. **Vestavěná podpora GUI pomocí Tkinteru**
   * Modul `tkinter` a běhové prostředí Tcl/Tk 8.6 jsou přibaleny v `resources/python`.
   * Bez instalace dalších komponent lze vytvářet okna GUI, tlačítka, vstupní pole a vyskakovací upozornění.
3. **Interaktivní podpora `input()` (vstupní řádek konzole)**
   * Ve spodní části konzole je vstupní řádek s tlačítkem **[Odeslat]**.
   * Když kód zavolá `input()`, výzva se zobrazí okamžitě a uživatel může zadat vstup přímo do běhového prostředí Pythonu.
   * Podporována je klávesa **Enter** i tlačítko **Odeslat**. Kliknutí do oblasti konzole také automaticky aktivuje vstupní pole.
4. **Moderní bezrámový titulek ve stylu VS Code a plochá tlačítka panelu nástrojů**
   * Rám okna je začleněn do aplikace, takže odpadá původní bílý okraj; ovládací prvky okna jsou vestavěné.
   * Plochá tlačítka panelu nástrojů nemají ohraničení a přirozeně splývají s pozadím. Při najetí myší se zobrazí jemné zvýraznění ve stylu VS Code.
5. **Diagnostika chyb v thajštině**
   * Chyby Pythonu (`SyntaxError`, `NameError`, `TypeError`, `IndentationError`, `ZeroDivisionError`, `IndexError` atd.) jsou vysvětleny srozumitelnou thajštinou.
   * Aplikace oznámí číslo chybného řádku a ihned jej v editoru zvýrazní červeně.
6. **Interaktivní zvýraznění právě prováděného řádku (krokování)**
   * Řádek, který Python právě vykonává, je v reálném čase zvýrazněn žlutě a editor jej automaticky následuje posouváním.
   * Ovladač Step Delay umožňuje nastavit prodlevu mezi kroky, aby uživatelé mohli průběh vykonávání sledovat.
7. **Editor kódu s více kartami**
   * V samostatných kartách lze současně otevírat a upravovat více souborů; stav karet se zachovává a karty lze zavírat.
   * Karty s kódem jsou jasně odděleny od panelu konzole.
8. **Přemístitelné rozvržení konzole**
   * Polohu konzole lze okamžitě přepínat mezi **spodním ukotvením (Dock Bottom)** a **pravým ukotvením (Dock Right)**.
   * Změna velikosti upravuje šířku nebo výšku podle zvoleného rozvržení.
9. **Blokování externího vkládání a podpis metadat proti podvádění**
   * **Blokování externího vkládání:** Kopírovat a vkládat lze pouze kód zkopírovaný uvnitř aplikace. Přetahování souborů a vkládání z prohlížeče je blokováno.
   * **Detekce neoprávněných úprav v Poznámkovém bloku (zabezpečení kontejneru):** Soubory `.pyknw` se ukládají ve formátu kontejneru s kryptografickým podpisem HMAC-SHA256.
   * Pokud student otevře soubor v Poznámkovém bloku a tajně do něj vloží nebo upraví kód, PyKNW Studio při opětovném otevření změnu rozpozná:
     - V horní části aplikace se zobrazí červený varovný pruh: `Byla zjištěna změna souboru v externím programu (Poznámkový blok)`.
     - Na kartě souboru se zobrazí varovná značka.
     - Tlačítko **[Spustit]** se okamžitě zablokuje. Nelze spustit kód, který nebyl napsán přímo v aplikaci.
     - Přepsáním souboru nelze zfalšovat platný podpis. Student musí otevřít novou kartu a procvičit si vlastní psaní kódu.
10. **Uživatelské rozhraní s vektorovými ikonami**
    * Design Modern Dark IDE používá výhradně vektorové ikony SVG (bez emoji).

---

## Struktura projektu

```text
python_editor/
├── resources/
│   └── python/                # Python 3.11 Embeddable (funguje bez samostatné instalace Pythonu)
├── src/
│   ├── main/
│   │   └── index.js           # Hlavní proces Electronu (IPC, dialog souborů, spouštění procesu Pythonu)
│   ├── preload/
│   │   └── preload.js         # Context Bridge a bezpečnostní API
│   └── renderer/
│       ├── index.html         # Struktura okna aplikace
│       ├── styles.css         # Motiv UI (VS Code Dark Modern)
│       └── app.js             # Konfigurace Monaco Editoru, ochrana proti vkládání, výstup terminálu
├── demo.pyknw                 # Ukázkový testovací soubor .pyknw
└── package.json               # Závislosti a konfigurace sestavení
```

---

## Podporované klávesové zkratky

| Zkratka | Funkce |
|---|---|
| `F5` nebo `Ctrl + Enter` | Spustit kód Pythonu v aktuální kartě |
| `Ctrl + S` | Uložit soubor (po kliknutí na **Spustit** se soubor vždy nejprve uloží) |
| `Ctrl + Shift + S` | Uložit jako |
| `Ctrl + O` | Otevřít soubor (`.pyknw` / `.py`) |
| `Ctrl + N` | Vytvořit novou kartu souboru |
| `Ctrl + W` | Zavřít aktuální kartu |
| `Ctrl + =` nebo `Ctrl + +` | Zvětšit text pouze v editoru kódu |
| `Ctrl + -` | Zmenšit text pouze v editoru kódu |
| `Ctrl + 0` | Obnovit velikost textu editoru na 100 % |
| `Ctrl + kolečko myši (v editoru)` | Přiblížit/oddálit pouze editor kódu |
| `Ctrl + kolečko myši (v konzoli)` | Přiblížit/oddálit pouze výstup konzole |
| Tlačítka `+ / -` v konzoli | Zvětšit/zmenšit text pouze v konzoli |

---

## Spuštění ve vývojovém režimu

Otevřete terminál ve složce projektu a spusťte:

```bash
npm start
```

---

## Vytvoření instalačního programu pro Windows (.exe)

Chcete-li aplikaci zabalit jako instalační program (`.exe`) pro distribuci:

1. Pokud ještě není nainstalován, nainstalujte `electron-builder`:
   ```bash
   npm install electron-builder --save-dev
   ```
2. Vytvořte instalační program:
   ```bash
   npm run dist
   ```
3. Instalační program (`.exe`) bude vytvořen ve složce `dist/`.
   * Po instalaci se nastaví asociace souborů, takže se soubory `.pyknw` budou automaticky otevírat v této aplikaci.
