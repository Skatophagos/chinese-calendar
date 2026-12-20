# 曆法推演臺 · Chinese Calendar Bench

![The first months of 104 BC, the year of the Taichu calendar reform, laid out as a Chinese almanac with sexagenary days, beside the page title in Chinese and English](chinese-calendar-card.png)

Printed concordances of the Chinese calendar fill shelves, yet a calendar is a set of rules. This page works the years out from the rules: 1401 BC to AD 2200, with some fifty historical calendars whose constants can be changed and run again.

**Page:** <https://koprophagos.neocities.org/chinese-calendar>

The page is in Traditional Chinese (default) and English. 中文說明見本文件末尾。

## What is in it

- **Year** (`#year`): any year laid out like a printed almanac, with the sexagenary name and Western date of every day, the solar terms, the solar eclipses, and the time of the actual new and full moon marked in the cell. Where several states kept calendars in the same year, switch between them.
- **Bench** (`#bench`): pick a calendar and change its year length, month length, epoch, first month, leap rule, mean or true new moon, mean or true solar terms, the advance rule (進朔), the start of the day or the longitude. The year is recomputed at once and compared with the historical one; a chart shows how far the calendar drifts from the sky, and a range of years can be scored.
- **Find a year** (`#find`): give what an undated text says (regnal year, month, lunar phase, sexagenary day) and the page tries every possible first year. The example, the Xī Jiǎ pán with the Guó Jìzǐ Bái pán, leaves seven candidates between 900 and 771 BC, among them 827 BC, the first year of King Xuān.
- **Compare** (`#compare`): the same year in as many calendars as you like, side by side.
- **Checked against the books** (`#book`): how much of Wáng Shuānghuái's *Zhōnghuá tōnglì* 中華通曆 each calendar's formulas reproduce, and 34 places in the book that need a second look.
- **Search**: `貞觀元年三月乙巳`, `前104`, `104 BC`, `1715-5-3`, `儒略日2451545`, `秦始皇二十六年`, `寶應元年建巳月`. Traditional and simplified characters both work.

Views and years can be linked: `#year-bc104`, `#bench-ad619`, `#compare-bc574`, and `#en-year-ad755` for English.

## Using it

- **One file, no server**: open `chinese-calendar.html` in a browser. Everything is inside it (about 0.7 MB). This is the file for Neocities or for sending to someone.
- **As a site**: the repository root is the site, with `index.html` reading `data.json`. A browser will not let a page opened by double-click read that file, so serve the folder, for example with `python3 -m http.server`, and go to `http://localhost:8000/`.

The page asks Google Fonts for its typefaces; if that fails it uses the fonts on the reader's machine and works the same.

## How well it does

Eight volumes of *Zhōnghuá tōnglì* (about 3,800 year tables) were read from scans by program: the sexagenary name of every first day. Computed from each calendar's own constants, 38,678 of 39,263 months (98.5%) begin on the printed day. Every calendar is scored over its whole period of use, the years of changeover included. Calendars with mean new moons mostly score above 99.5%, Dàtǒng 99.7%, Xuānmíng 98.6%. The weak ones are Wǔjì (88.7%), Zhèngyuán (90.2%), Dàyǎn (91.1%), Líndé (93.1%) and Wùyín (86.3%, because it used true new moons before 645 and its tables have not been entered).

`node tools/check.js` runs the engine against the month table in this repository, without the book: 27,971 of 28,477 months (98.2%). That table was itself corrected in 64 months where two or more witnesses agreed, and the engine was one of the witnesses, so the check is not fully independent.

## Data and method

| Part of `data.json` | Source | Licence |
|---|---|---|
| First days of months and era names, 221 BC – AD 1911 (`reg`, `era`) | [DILA Authority Databases](https://github.com/DILA-edu/Authority-Databases), time authority (Dharma Drum Institute of Liberal Arts), checked against the book, Yuk Tung Liu's tables and the engine; 64 months changed where at least two of these disagreed with it | CC BY-SA 3.0 |
| Spring and Autumn period, 722–479 BC (`chunqiu`) | the reconstructed calendar of Lǔ printed in *Zhōnghuá tōnglì*, with eleven months put back on that table's own rule | facts taken from the book; cite it |
| New moons, solar terms, eclipses, 1500 BC – AD 2200 (`nm`, `st`, `ec`) | computed in advance with the Swiss Ephemeris (Moshier) | Swiss Ephemeris itself is AGPL or professional licence (Astrodienst); only its output is here |
| Constants of the calendars (`cals`) | the treatises, checked against the book's appendices; where a superior epoch is given, the solstice and new moon worked out from it must fall near the real ones of the time | |
| Notes on the book (`err`) | this project; 13 of the 34 coincide with, or follow from, the errata Yuk Tung Liu lists for Zhāng Péiyú's *Sānqiān wǔbǎi nián lìrì tiānxiàng* | |

- Líndé, Dàyǎn and Xuānmíng use their own solar and lunar tables; the Xuānmíng ones were checked against Mitsuru Sôma's paper on the Senmyō calendar. Shòushí and Dàtǒng use their third-degree equations. **The other Táng and Sòng calendars borrow the Shòushí equations** with their own mean motions and are approximations.
- [Yuk Tung Liu's site](https://ytliu0.github.io/ChineseCalendar/) gave the epochs of the six ancient calendars and was used for checking. None of its code is here.

## Limits

- Two volumes of the book were not available: the second on the Wèi to the Southern and Northern Dynasties, and the second on Sòng to Yuán. Those periods are scored against the DILA table and left out of the total.
- After 2050 the book is printed very faintly; nine pages could not be read and fourteen only unreliably. They are not counted.
- The book's solar terms, eclipses and footnotes were not checked.
- Shāng and Zhōu (1401–723 BC) are the real sky set out with a 寅 first month and a leap month wherever a month lacks a mid-term, not a calendar of the time. 98.8% of the first days agree with the book, but its leap months in this period follow a rule that could not be recovered, so only 89.7% of the month names agree.
- The Spring and Autumn calendar is a reconstruction. The epoch of Huìtiān (11,356,129 years) was recovered from its constants, not read in a source. Tǒngtiān, Guānxiàng, Tiáoyuán and Jiǎ Jùn's Dàmíng calendar are not included.
- The note on the first day of Tàipíng year 2 rests on a remembered date for the fall of Tiānjīng and has not been checked against documents.
- Before about 1000 BC the uncertainty in the Earth's rotation reaches a quarter of an hour or more; new moons near midnight cannot be fully trusted.

## Files

| Path | What it is |
|---|---|
| `index.html` | the page: layout, styles, meta tags |
| `engine.js` | the calendar engine, `window.Cal`; also runs in Node |
| `app.js` | the six views, the search, the text in both languages |
| `data.json` | the tables above |
| `chinese-calendar.html` | all of it in one file, built by `python3 tools/build_single.py` |
| `chinese-calendar-card.png` | the preview image for links |
| `tools/check.js` | the check described above |

After editing `index.html`, `engine.js`, `app.js` or `data.json`, run `node tools/check.js` and `python3 tools/build_single.py`. The scans of the book, and the scripts that read them, are not included.

## Licence

The code is MIT (see `LICENSE`). The tables adapted from DILA (`reg` and `era` in `data.json`, and the copy inside `chinese-calendar.html`) are under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/): credit the DILA Authority Databases and share changes under the same licence.

---

## 中文

曆書卷帙浩繁，而曆法本身是一套規則。這個頁面直接由規則推出年曆：前1401年至2200年，收約五十部曆法，歲實、朔策、曆元、歲首、置閏法、平朔定朔都可以改動，改了就重推。

- **年曆**：排成印本年曆的樣子，標出實際朔望時刻、節氣和日食。
- **推演臺**：選曆、改法數、重推一年，與史曆比對，看長期誤差。
- **考年**：填王年、月、月相、干支，反查合得上的元年，供銘文、簡牘斷代參考。
- **諸曆對照**：同一年各曆並排。
- **核書**：王雙懷《中華通曆》八冊約3,800張年表由程式從掃描頁識讀，39,263個月推得出38,678個（98.5%）；另列書中34處要留意的地方，其中13處與廖育棟為《三千五百年曆日天象》所作勘誤相同或由它而來。

打開 `chinese-calendar.html` 一個檔案就能用。

要留意：除麟德、大衍、宣明、授時、大統外，唐宋各曆的遲疾盈縮差數借用授時曆，只是近似；戊寅曆645年以前用定朔，這裡只按平朔推；商周部分是實際天象，不是當時的曆；魯國春秋曆取自《通曆》所載的復原表，不是實錄；手上缺《通曆》魏晉南北朝下冊和宋遼金元下冊。

程式碼用 MIT 授權。前221年至1911年的朔閏與年號改編自法鼓文理學院時間規範資料庫，依 CC BY-SA 3.0 授權：使用時請註明出處，改編後以相同方式分享。
