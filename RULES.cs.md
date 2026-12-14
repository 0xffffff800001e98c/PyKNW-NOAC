# Pravidla designu a programování

**Language / Jazyk:** [ไทย](RULES.md) · [Čeština](RULES.cs.md) · [English](RULES.en.md) · [简体中文](RULES.zh-CN.md) · [日本語](RULES.ja.md)


Tento projekt má požadavky na design a standardy kódu, které je nutné důsledně dodržovat:

---

### 1. Zákaz emoji v kódu a uživatelském rozhraní

- **Znaky emoji jsou zakázány** ve všech částech kódu a uživatelského rozhraní, včetně:
  - Oken UI, názvů a popisků
  - Toast oznámení, upozornění, notifikací a modálních oken
  - Názvů karet a stavového řádku
  - Diagnostiky chyb v konzoli
- **Pokyny:** Vždy používejte **vektorové ikony SVG** nebo běžný thajský text s jasným významem, který odpovídá motivu Modern Dark IDE ve stylu VS Code.
- **Zvláštní výjimka:** Emoji jsou povoleny pouze v souborech **README.md** a **RELEASE_NOTES.md** (nebo v poznámkách k vydání na GitHubu), aby byla dokumentace čitelnější a přívětivější.

---

### 2. Pravidlo plochých textových tlačítek

- Všechna běžná tlačítka aplikace (panel nástrojů, karty, akce konzole a běžná tlačítka dialogů) musí používat styl **Flat Text Button**:
  - **Normální stav:** Průhledné pozadí (`background: transparent`), žádný okraj (`border: none`) a žádný obrys ani samostatný obdélníkový rámeček kolem jednotlivých tlačítek.
  - **Při najetí myší:** Zobrazí se jemné světle šedé pozadí (`background: rgba(255, 255, 255, 0.08)`) s plynulým přechodem.
  - Text a ikony musí být úhledně zarovnány na střed a přirozeně splývat s pozadím okna.
- **Výjimky:** Tlačítka s plnou barvou pozadí jsou povolena pouze pro hlavní potvrzovací akce (Primary CTA) nebo důležité přepínače funkcí, konkrétně:
  - Tlačítka **[Spustit / Zastavit]** (plná zelená / plná červená), která jasně označují stav vykonávání.
  - Tlačítka **[Aktualizovat nyní / Potvrdit]** v oznamovacích modálních oknech.
