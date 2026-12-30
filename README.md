# 📊 TY Data Builder (TY資料表)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-orange.svg)](https://en.wikipedia.org/wiki/Progressive_web_app)
[![No Backend](https://img.shields.io/badge/Backend-None-blue.svg)](https://en.wikipedia.org/wiki/Serverless_computing)

一個強大、極輕量且**完全無需後端資料庫 (Serverless)** 的單頁式動態表格與資料視覺化應用。純靜態網頁部署，打開瀏覽器即可開始使用，也能安裝為 PWA 離線運行！完美解決臨時資料收集、團購分帳、記帳統計與快速報價單生成等需求。

**🔗 立即使用 (Use it now)：[https://ty-db.pages.dev](https://ty-db.pages.dev)**

![TY Data Builder - TY資料表](https://ty-db.pages.dev/images/databuilder-zh-tw.gif)
![TY Data Builder - TY資料表 (Mobile)](https://ty-db.pages.dev/images/databuilder-mobile-zh-tw.gif)

---

## ✨ 核心特色

* **⚡ 極輕量 & 懶載入架構**：採用 Vue 3 (Composition API) + Tailwind CSS v4，由 Vite 打包為 `index.html` 搭配按需載入的 ES Module chunks（`assets/`），首屏載入快速並支援 PWA 離線使用。
* **📶 企業級 PWA 體驗**：支援 Service Worker 離線快取，可安裝至桌面或手機主畫面，並內建流暢的深色模式 (Dark Mode)。
* **📷 強大硬體擴充**：
    * **雙引擎條碼掃描**：支援調用手機原生 `BarcodeDetector API`，秒解 1D 商品條碼與 2D QR Code，並附 JS fallback。
    * **圖片附加 + OCR 辨識**：支援為每一筆資料拍攝或上傳照片，自動壓縮並轉為 Base64 儲存；更可透過 Tesseract OCR 辨識圖片文字並回填欄位。
* **🛠️ 動態自訂欄位（30+ 種型態）**：
    * 基礎：文字、密碼、TOTP 一次性密碼、數字、**自動編號**（自訂前綴／起始值／補零位數）、日期、**時間（支援 `HH:mm` / `HH:mm:ss`）**、計時器（碼錶）、**倒數計時（Countdown）**、網址、電話、Email、**書籍（ISBN）**、確認框（表頭支援全選／取消全選）、分類、評分、心情、進度條、標籤、**陣列（一般陣列／台灣彩券大樂透・威力彩・今彩 539，支援一鍵抓最新開獎、歷史批次匯入與自動對獎高亮）**、顏色、條碼顯示、附件、更新時間。
    * 進階：位置（GPS 定位 + OpenStreetMap / Google Maps 連結）、天氣、翻譯、AI 提示詞、台股股價、匯率換算、**跨工作區查表（Lookup）**、**TDX 台灣交通**、**互動白板**、**測驗作答**。
    * **計算欄位**：支援 `A + B`、`A − B`、`A × B`、`A ÷ B`、`A × B × C`（加法／減法亦支援**日期與時間運算**），且**運算欄位可巢狀引用其他運算欄位**，搭配每欄可設定的小數位數（Auto / 0–4 位）自動即時算出小計與總額。
    * 欄位刪除時會自動檢查相依性，避免弄壞既有公式。
* **✨ 內建範例樣板（Sample Templates）**：提供購物清單、記帳、待辦、測驗、通勤、點菜（菜單查表）等範例，首次使用或從工作區 `•••` 選單即可一鍵載入。
* **📝 測驗作答欄位（Quiz Answer）**：可連結任意答案表工作區，支援**文字、選擇題（數值／文字分組自然排序）、是非題（`O`/`X`）**三種模式與即時／測驗批改；答錯時直接以綠色虛線框標示正解，並內建**鍵盤快捷鍵**、**自動切換列計時器**、**答對／答錯音效**、**正解題目語音播報（是非題唸對／錯）**與 `Auto ↓` 自動標亮正解文字並跳下一題。
* **🚆 TDX 台灣交通與生活查詢欄位（BYOK）**：涵蓋 **高鐵、台鐵（含即時誤點與 1 次轉乘規劃）、捷運／輕軌、公車／公路客運／台灣好行（含起訖直達路線與全路線地圖點擊切換）、航空、渡輪、YouBike 2.0 / 2.0E、路外／路邊停車、⚡ EV 充電樁（規格／費率／即時空位）、🏖️ 觀光（景點／餐飲／活動含詳細連結）、🛣️ 即時路況與 CCTV 影像、🚻 公廁與飲水機（OSM + 選填環境部 `FAC_P_07` API Key）** 12 大模式；提供**即時營運通阻橫幅**、高鐵／台鐵／捷運起訖票價、**全螢幕待機發車看板（含即時列車／公車路線地圖、防誤觸鎖定、倒數／定時發車提醒、桌機與行動子母視窗置頂、可點選班次、誤點與 10 分鐘緩衝）**、班次與儲存格即時剩餘時間倒數（`⏳ HH:MM`）、**Leaflet + OpenStreetMap 全螢幕路線圖（支援地圖選站與 KML 匯出）**、國定假日感知時刻表、📍 GPS 自動定位與距離排序，以及自訂時刻表子表。
* **🎨 互動白板欄位（vue-konva）**：支援 **8 種畫筆選單**（鋼筆、麥克筆、螢光筆、鉛筆、水彩筆、霓虹筆、虛線筆、點線筆）、**油漆桶（`🪣`）**向量與像素填色、橡皮擦、直線、箭頭、文字與 **29 種圖形選單**（含流程圖元件與填色開關）；支援**按住自動辨識正圖形與弧形／曲線平滑**、**浮動圖層面板（`📚` 層級調整／顯隱／鎖定）**、插入／貼上相片、物件選取移動／縮放／旋轉／刪除、白底／格線／黑底切換、復原重做、複製／下載 PNG 與手機直向滿版畫布。
* **⏱️ 計時器 & 📋 智慧貼上 / URL 快速新增**：內建跨頁持續計時的碼錶欄位；支援一鍵剪貼簿智慧貼上新增一筆（JSON、`欄位: 值`、TSV、純文字）與 `/add?json=...` URL 快速新增，方便搭配 iOS Siri 捷徑自動化記帳。
* **🔢 TOTP 一次性密碼欄位**：貼上 `otpauth://` URI 或 Base32 secret 即自動產生 6 碼驗證碼，附 30 秒倒數進度條與點擊複製，登入 2FA 帳號免切換驗證器 App。
* **🔐 密碼欄位 & 工作區生物辨識鎖**：密碼欄位預設遮蔽，點擊時透過 **WebAuthn** 喚起 Face ID / Touch ID / Android 生物辨識解鎖（5 分鐘寬限期，匯出 JSON/CSV 亦會把關）；並支援在工作區 `•••` 選單為個別工作區啟用**生物驗證鎖定**，未驗證前完全隱藏資料並於退回背景時自動重鎖。
* **🔗 革命性的無伺服器分享**：
    * **整表分享 & 分段 QR Code 傳輸**：將整張表格壓縮編碼產生分享連結或**分段多碼 QR Code**，並支援在 PWA 內直接以 1080p 相機掃描匯入。
    * **單筆分享**：支援針對「特定一列資料」產生專屬 QR Code，對方掃描即可將該筆資料匯入他的設備。
* **📈 商業級動態圖表 & 雙向日曆**：
    * 圓餅圖、堆疊長條圖、趨勢折線圖、日期熱力圖、**陣列號碼頻率統計**與月曆／**年檢視**（支援滑動換月、點擊月份／星期標籤篩選、跨日事件長條、**每日農民曆／吉日查詢／日出日落／7 日天氣圖示**與 Google Calendar 雙向同步／國定假日圖層）。
    * 支援日/週/月/季/半年/年多種時間粒度、類別預算 vs 實際進度環、收支結餘顯示、圖例排名/預算迷你環/點擊顯隱、可收合資料表僅列印摘要與 🙈 數值隱私模式。
* **🧮 Excel 風格編輯體驗**：
    * 儲存格範圍框選、**表頭 `⋯` 欄位顯隱與多欄位排序**、桌機右鍵 ActionMenu、`F2` **計算機（含快捷金額、相對百分比與歷史記錄分頁）／🎯 計分器視窗**、`Ctrl+C/X/V` 複製/剪下/貼上、`Ctrl+Z/Y` 復原/重做、`Ctrl+A` 全選、週期重複（支援自訂天數與結束日期）、浮動捲動（頂端／上一頁／下一頁／底端）。
    * 全文篩選 + 各欄位型態篩選（有/無照片、勾選狀態、評分、進度、作答狀態等），支援**🎲 隨機挑選（去重等機率輪盤動畫）**、篩選時保留剛新增／貼上列，篩選列連按兩次 `Ctrl+F` 可呼出瀏覽器原生搜尋。
    * **Monaco Markdown 備註編輯器**（支援可勾選待辦清單、全螢幕展開、即時分欄預覽、搜尋取代）與 ⤢ 展開編輯 Modal（支援 🔊 自動向下語音朗讀與語音同步打字機效果）。
* **💾 完整資料管理**：JSON / CSV 匯入與匯出（含 BOM 相容 Excel）、同名品項一鍵合併、智慧備註串接（支援 Markdown 渲染）。
* **🐙 GitHub Gist 雲端同步 (BYOS)**：
    * Bring Your Own Storage：使用者自備 GitHub Token，將資料加密備份至個人私人 Gist，資料完全自持且隱私安全。
* **📊 Google Sheets 雙向同步 (BYOK / BYOS)**：
    * Bring Your Own Key / Storage：支援自帶 Client ID 與 GIS 靜默授權，各工作區自動對應專屬分頁，實現本地即時操作與雲端無縫備份。
* **🗂️ 多工作區與國際化**：內建 LocalStorage 多工作區切換，並完整支援 **24 種語言**介面（含繁中、簡中）。
* **🖨️ 專業列印模式**：專屬 `@media print` 樣式，一鍵輸出乾淨、無按鈕干擾的 PDF 報表。

---

## 💡 適用情境

* **團購/便當/公費統計**：產生單筆 QR Code 讓同事掃描匯入，最後用「一鍵合併」算出總量與總金額。
* **快速報價單/派工單**：設定品項、單價、數量，拍照附上現場狀況（或 OCR 辨識單據），填寫完畢直接 `Ctrl+P` 輸出報表給客戶。
* **個人記帳/進銷存**：利用多工作區分開不同帳本，搭配類別預算、收支結餘圓餅圖與熱力圖，並透過 GitHub Gist 雲端同步，打造私有、高效的財務追蹤工具。
* **位置/天氣/股市追蹤**：位置欄位可一鍵 GPS 定位，天氣與台股報價自動帶入，即時成為客製化的個人儀表板。

---

## ⌨️ 快捷鍵指南

| 快捷鍵 | 觸發情境 | 執行動作 |
| :--- | :--- | :--- |
| `↑` / `↓` | 非數值、日期框內 | 垂直移動到上一列 / 下一列的相同欄位 |
| `←` / `→` | 任何輸入框內 | 水平移動到上一個 / 下一個欄位 (游標需在最邊緣) |
| `Enter` | 任何輸入框內 | 移動到右邊下一個欄位 |
| `Enter` | 表格的最後一格 | **自動新增一列**，並將游標跳至新列的第一格 |
| `Backspace` | 空白列的第一格 | **自動刪除該列**，並將游標退回上一列 |
| `Ctrl/⌘ + A` | 表格內 | 全選所有儲存格 |
| `Ctrl/⌘ + F` | 表格內 | 聚焦第一個欄位的篩選輸入框 |
| `Ctrl/⌘ + Enter` | 表格內 | 在目前列下方新增一列 |
| `Ctrl/⌘ + Shift + M` | 表格內 | 展開 / 收合目前列的備註 |
| `Alt + ↑` / `↓` | 已選取整列時 | 上移 / 下移選取的列（可按住連發） |
| `Shift + Space` | 輸入框內 / 已選取範圍 | 選取整列（Excel 風格） |
| `Ctrl/⌘ + C` / `X` / `V` | 表格內 | 複製 / 剪下 / 貼上儲存格範圍 |
| `Ctrl/⌘ + Z` / `Y` | 表格內 | 復原 / 重做 |
| `Shift + ↑` / `↓` | 輸入框內 | 以目前儲存格為錨點垂直框選範圍 |
| `Ctrl/⌘ + 方向鍵` | 輸入框內 | 跳到表格邊緣 |
| `Esc` | 輸入框內 | 關閉下拉選單 / 取消選取 |
| `Alt + O` / `Y` | 確認對話框 | 確定 |
| `Alt + C` / `N` | 確認對話框 | 取消 |

---

## 🛠️ 技術架構

* **Framework**: [Vue.js 3](https://vuejs.org/) (Composition API, bundled by Vite)
* **Build**: [Vite](https://vite.dev/)（輸出 `index.html` 搭配按需懶載入 `assets/` ES Module chunks）
* **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
* **Charts**: [Chart.js](https://www.chartjs.org/) + `chartjs-chart-matrix` + `chartjs-adapter-date-fns`（本地 npm 懶載入）
* **Maps & Whiteboard**: [Leaflet](https://leafletjs.com/) + OpenStreetMap（TDX 路線圖與 KML 匯出）、[Konva / vue-konva](https://konvajs.org/)（向量白板，本地懶載入）
* **Scanner**: Native `BarcodeDetector API` with [Html5Qrcode](https://github.com/mebjas/html5-qrcode) fallback
* **Security**: [WebAuthn](https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API)（密碼欄位生物辨識解鎖）
* **OCR**: Tesseract.js（照片文字辨識）
* **Storage**: localStorage / IndexedDB (Local) & GitHub Gist API / Google Sheets API (Cloud)
* **Utilities**: [qrcode.js](https://github.com/soldair/node-qrcode), [JsBarcode](https://github.com/lindell/JsBarcode), [JSZip](https://stuk.github.io/jszip/), [markdown-it](https://github.com/markdown-it/markdown-it), Service Worker / Workbox (PWA)

> 📋 **更新紀錄**：完整版本異動請見 [CHANGELOG-zh-tw.md](./CHANGELOG-zh-tw.md)（[English](./CHANGELOG.md)）。
> ⚠️ **離線說明**：表格本體、圖表、白板與多數工具皆由本站本地分包提供並由 Service Worker 快取；僅外部即時資料（TDX 交通、地圖圖磚、天氣、匯率、台股、雲端同步）與 OCR 語言包首次載入需連線。

---

# 📊 TY Data Builder (TY-DB)

A powerful, ultra-lightweight, and **Serverless** single-page dynamic table and data visualization application. Open it in your browser or install it as an offline-ready PWA! Perfect for temporary data collection, group buying statistics, expense tracking, and rapid invoice generation.

![TY Data Builder](https://ty-db.pages.dev/images/databuilder.gif)
![TY Data Builder (Mobile)](https://ty-db.pages.dev/images/databuilder-mobile.gif)

## ✨ Key Features

* **⚡ Lightweight & Lazy-Loaded**: Built with Vue 3 (Composition API) + Tailwind CSS v4, bundled by Vite into `index.html` with on-demand ES module chunks (`assets/`) for fast startup and offline PWA support.
* **📶 Enterprise PWA Experience**: Offline-ready via Service Workers. Install it as a desktop or mobile app with built-in Dark Mode.
* **📷 Hardware Integration**:
    * **Dual-Engine Barcode Scanner**: Uses native `BarcodeDetector API` for lightning-fast 1D/2D scanning, with a JS fallback.
    * **Photo Attachments + OCR**: Take pictures or upload images per row (auto-compressed to Base64), and optionally recognize text via Tesseract OCR back into fields.
* **🛠️ Dynamic Fields (30+ types)**:
    * Basics: Text, Password, TOTP one-time password, Number, **Auto Number** (prefix, start, zero-padding), Date, **Time (`HH:mm` / `HH:mm:ss`)**, Timer (stopwatch), **Countdown**, URL, Phone, Email, **Book (ISBN)**, Checkbox (with header check/uncheck-all), Category, Rating, Mood, Progress, Tags, **Array (General Array + Taiwan Lottery Lotto 6/49, Super Lotto & Daily 539 with latest draw fetch, batch import & auto prize check)**, Color, Barcode display, Attachment, Updated At.
    * Advanced: Location (GPS + OpenStreetMap / Google Maps), Weather, Translate, AI prompt, TW Stock quotes, Currency Exchange, **Cross-Workspace Lookup**, **TDX Taiwan Transit**, **Interactive Whiteboard**, **Quiz Answer**.
    * **Calculate columns**: `A + B`, `A − B`, `A × B`, `A ÷ B`, `A × B × C` (`Add`/`Minus` also support **date & time arithmetic**) — calc columns can **nest inside other calc columns**, with per-column decimal places (Auto / 0–4).
    * Deleting a column automatically checks dependents to protect existing formulas.
* **✨ Built-in Sample Templates**: Starter templates for Shopping, Expense, Todo, Quiz, Commute, and Order/Menu lookup — accessible on first launch or from the workspace `•••` menu.
* **📝 Quiz Answer Column**: Link to any answer-key workspace with **text, multiple-choice (grouped numeric/text natural sorting), and True/False (`O`/`X`)** modes plus instant/exam grading, **keyboard shortcuts**, **auto-starting row timers**, dashed green correct-option highlights, **Web Audio correct/wrong sound effects**, **correct-option TTS readout**, and `Auto ↓` auto-highlighting + auto-advance on correct answers.
* **🚆 TDX Taiwan Transit & Local Lookup Column (BYOK)**: Covers 12 modes — **THSR, TRA (with live delays & 1-transfer routing), MRT / LRT, City / InterCity / TaiwanTrip Bus (including direct `From → To` route lookup & interactive all-routes map), Flight, Ferry, YouBike 2.0 / 2.0E, Off-Street / On-Street Parking, ⚡ EV Charging (connector specs, rates & live availability), 🏖️ Tourism (Attractions, Dining, Events with detail links), 🛣️ Road Traffic & Live CCTV, and 🚻 Public Restrooms & Water Dispensers (OSM + optional Taiwan MOENV `FAC_P_07` API Key)** — with **real-time Service Alert banners**, OD fare display, **fullscreen Standby Departure Board** (live train/bus route map, lock toggle, countdown/fixed-time reminders, desktop & mobile PiP mini window, selectable departures, delay + 10m grace window), live departure countdowns (`⏳ HH:MM`), **fullscreen Leaflet + OpenStreetMap route maps (with station picking & KML export)**, national holiday-aware schedules, GPS auto-locate & distance sorting, and custom timetable sub-tables.
* **🎨 Interactive Whiteboard Column (vue-konva)**: Vector drawing modal with an **8-brush picker** (Pen, Marker, Highlighter, Pencil, Watercolor, Neon, Dashed, Dotted), **Paint Bucket (`🪣`)** vector & pixel flood fill, eraser, line, arrow, text, and a **29-shape picker** (including flowchart shapes & fill toggle), **hold-to-snap shape recognition & hold-to-smooth arcs/curves**, **floating Layers panel (`📚` z-order / visibility / lock)**, photo insertion & clipboard image paste, object select/move/resize/rotate/delete, white/grid/dark backgrounds, undo/redo, Copy/Download PNG menu, and full-screen portrait mobile canvas.
* **⏱️ Timer & 📋 Smart Clipboard Paste / URL Quick Add**: Persistent stopwatch column plus one-tap clipboard paste to add rows (JSON, `key: value`, TSV, plain text) and `/add?json=...` URL quick-add parameters for iOS Siri Shortcuts automation.
* **🔢 TOTP One-Time Password Column**: Paste an `otpauth://` URI or Base32 secret to auto-generate 6-digit codes with a 30-second countdown progress bar and click-to-copy — 2FA codes without switching authenticator apps.
* **🔐 Password Fields & Per-Workspace Biometric Lock**: Password cells are masked by default; tapping triggers **WebAuthn** (Face ID / Touch ID / Android biometrics) to unlock (5-minute grace window, also gating JSON/CSV exports). Individual workspaces can also be protected with a **Biometric Lock** from the workspace `•••` menu, hiding all workspace data until verified and auto-locking when returning from background.
* **🔗 Revolutionary Serverless Sharing**:
    * **Full Table & Chunked QR Transfer**: Compress and encode tables into sharing links or **chunked multi-QR codes**, with an **in-PWA 1080p QR import scanner** for offline transfer.
    * **Single Row Share**: Generate a QR Code for a single row so others can scan and import it directly.
* **📈 Commercial-Grade Charts & 2-Way Calendar**:
    * Pie, stacked bar, trend line, date heatmap, **array frequency stats**, and calendar Month/**Year views** (swipe-to-change-month, clickable month/weekday filter labels, multi-day spanning bars, **daily Lunar Almanac / auspicious date search / sunrise-sunset / 7-day weather icons**, and 2-way Google Calendar sync + holiday layers).
    * Day/week/month/quarter/half-year/year granularity, category budget-vs-actual rings, income/expense balance, ranked legend with budget mini-donuts, collapsible data table for summary-only printing, and 🙈 privacy mode.
* **🧮 Excel-Style Editing**:
    * Range selection, **table header `⋯` column visibility & sorting**, desktop right-click ActionMenu, `F2` **Calculator (quick amounts, relative percentage math & History tab) / 🎯 Score Tally modal**, `Ctrl+C/X/V` copy/cut/paste, `Ctrl+Z/Y` undo/redo, `Ctrl+A` select all, recurring schedules (with custom day intervals & end dates), and floating Page Up/Down scroll controls.
    * Full-text filter plus per-type filters (has/no photo, checkbox, rating, progress, quiz status, etc.), **🎲 Random Row Picker** (deduplicated equal-probability roulette animation), pinned newly added/pasted rows while filtered, and second `Ctrl+F` opening browser native find.
    * **Monaco Markdown Notes** (interactive task-list checkboxes, fullscreen expand, live split preview, find/replace) and ⤢ expand editor modal with 🔊 auto read-down-column & speech-synced typing effect.
* **💾 Data Management**: JSON/CSV import & export (BOM for Excel), one-click merge of duplicate items with smart note concatenation (with Markdown rendering).
* **🐙 GitHub Gist Cloud Sync (BYOS)**:
    * Bring Your Own Storage: Users provide their own GitHub Token to back up encrypted data directly to a personal private Gist, ensuring total data ownership and end-to-end privacy.
* **📊 Two-way Google Sheets Sync (BYOK / BYOS)**:
    * Bring Your Own Key / Storage: Supports custom Google Client IDs with silent GIS authentication. Each workspace dynamically maps to its own sheet tab, delivering zero-latency local operations alongside seamless cloud backups.
* **🗂️ Workspaces & i18n**: Built-in LocalStorage workspace switching and full support for **24 languages** (including Traditional & Simplified Chinese).
* **🖨️ Print-Ready**: Optimized `@media print` styles. Generate clean PDF reports with a single click.

## 🚀 Quick Start

1. Visit **[https://ty-db.pages.dev](https://ty-db.pages.dev)** directly, or clone this repository and run `npm install && npm run dev` (or serve `index.html` + `assets/` with any static HTTP server).
2. Optionally install it to your home screen / desktop as a PWA for offline use.
3. Start building your table!

## ⌨️ Keyboard Shortcuts

| Shortcut | Context | Action |
| :--- | :--- | :--- |
| `↑` / `↓` | Non-numeric/date inputs | Move to same column, previous/next row |
| `←` / `→` | Any input | Move to previous/next field (cursor at edge) |
| `Enter` | Any input | Move to the next field on the right |
| `Enter` | Last cell of the table | **Append a new row** and focus its first cell |
| `Backspace` | First cell of an empty row | **Delete the row** and focus the previous row |
| `Ctrl/⌘ + A` | Inside table | Select all cells |
| `Ctrl/⌘ + F` | Inside table | Focus the first column's filter input |
| `Ctrl/⌘ + Enter` | Inside table | Insert a new row below the current row |
| `Ctrl/⌘ + Shift + M` | Inside table | Expand / collapse the current row's note |
| `Alt + ↑` / `↓` | Full row(s) selected | Move selected row(s) up / down (hold to repeat) |
| `Shift + Space` | Inside input / existing selection | Select entire row(s) (Excel-style) |
| `Ctrl/⌘ + C` / `X` / `V` | Inside table | Copy / cut / paste cell ranges |
| `Ctrl/⌘ + Z` / `Y` | Inside table | Undo / redo |
| `Shift + ↑` / `↓` | Inside input | Extend selection vertically from anchor cell |
| `Ctrl/⌘ + Arrow` | Inside input | Jump to table edge |
| `Esc` | Inside input | Close dropdown / clear selection |
| `Alt + O` / `Y` | Confirm dialog | OK |
| `Alt + C` / `N` | Confirm dialog | Cancel |

## ⚠️ Important Notes

* **Offline & Lazy Chunks**: Chart.js, Leaflet, vue-konva, JSZip, and markdown-it are bundled locally as lazy chunks cached by the Service Worker; internet is only needed for live external APIs (TDX transit, map tiles, weather, stocks, exchange rates, cloud sync) and first-time OCR language packs.
* **Changelog**: See [CHANGELOG.md](./CHANGELOG.md) ([繁體中文](./CHANGELOG-zh-tw.md)) for full release history.
* **URL Length**: Sharing large datasets (or rows with multiple photos) via URL Hash might exceed limits in older browsers. For large tables, use the **GitHub Gist Sync** or **JSON/CSV Export** features.
* **CSV Encoding**: Exports include a BOM (Byte Order Mark) to ensure compatibility with Microsoft Excel (no messy characters).

---
*Built with ❤️ via Vue 3 & Tailwind.*
