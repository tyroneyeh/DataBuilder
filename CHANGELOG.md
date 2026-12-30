# Changelog

[繁體中文](./CHANGELOG-zh-tw.md) | **English**

This file documents the major new features of **TY Data Builder**.

---

## 2026-12

- **Array Column & Taiwan Lottery API Integration**: Added the `Array` column type (defaulting to General Array, with optional **Lotto 6/49, Super Lotto, Daily 539, and Custom Range** presets, auto-sort, deduplication, special-ball styling, and frequency chart stats); integrated `api.taiwanlottery.com` via a cached `/api/lottery` Cloudflare Function with one-click latest/date-matched draw fill, paginated historical draw lookup & batch import, automatic prize tier checking, and live winning-ball highlighting in the table.
- **Table Column Visibility & Multi-Type Sorting (`⋯`)**: Replaced the `Action` header with a `⋯` **Table Display & Sort** settings modal (plus a mobile `⇅` button) to show/hide columns and sort ascending/descending by any column (type-aware for numbers, formulas, dates, checkboxes, arrays, and text, with empty values last), saved per workspace.
- **Whiteboard Brushes, Layers Panel, Shapes, Fill Bucket & Curve Smoothing**: Expanded `WhiteboardModal` with an **8-brush picker** (Pen, Marker, Highlighter, Pencil, Watercolor, Neon, Dashed, Dotted), a **29-shape picker** (including flowchart shapes), **Paint Bucket (`🪣`)** vector & pixel flood fill, a **floating Layers panel (`📚`)** (z-order `⤒`/`↑`/`↓`/`⤓` + `[`/`]` shortcuts, show/hide, lock/unlock), **hold-to-snap shape recognition & hold-to-smooth arcs/curves** (including closed loops like figure-8), and a Copy/Download PNG dropdown.
- **Daily Almanac, Calendar Year View, Weather & Performance**: Added a daily first-visit **Almanac modal** (`tyme4ts` lunar/auspicious/taboo/constellation/eight-characters details, `suncalc` sunrise/sunset/moonrise/moonset, Open-Meteo weather/wind, infinite-scroll auspicious date search, and synced "Don't show again" toggle), **Calendar Year view** with lunar dates, 7-day weather icons, inline holiday/GCal details list, and single-page A4 print layout; deferred & cached almanac calculation with reserved cell heights to eliminate calendar INP and CLS spikes.
- **Countdown Column, Bulk Header Controls & Customizable Time Format**: Added a **Countdown** column with default duration and quiz auto/speak integration, customizable `HH:mm` / `HH:mm:ss` format for **Time** columns, and column-header bulk controls to start/pause/reset all timers/countdowns, toggle all checkboxes, and auto-stop row timers on check.
- **Calculator History Tab, Photo Album Tap, Quiz, TDX & PWA Upgrades**: Added a **History tab** with vertical calculator & score logs (and mobile bottom-sheet layout) to `CalculatorModal`; opened the column photo album modal on mobile label tap for `photo` columns; silenced TTS when selecting a wrong quiz answer; upgraded TDX TRA transfer maps to render real two-leg rail routes with `🔁` hub markers via `/v3/Rail/TRA/StationOfLine` and kept standby reminders ringing with PiP shake; added client-initiated shell-signature PWA version checks in `sw.js` and cleaned default/empty `localStorage` keys with `removeItem`.
- **Per-Workspace Biometric Lock**: Added per-workspace WebAuthn biometric lock (Face ID / Touch ID / Android biometrics) via the workspace `•••` menu, displaying `🔒` badges in the workspace list, hiding table/summary/settings behind a lock screen until verified, syncing lock state on rename/delete, and auto-relocking on app resume.
- **TDX Expanded to 12 Modes (EV, Tourism, Road/CCTV, Amenities, TaiwanTrip & Alerts)**: Added **EV Charging** (City / Freeway / RailStation with connector specs, kW, rates, service hours & live availability), **TaiwanTrip (`台灣好行`)** bus routes, **Tourism** via TDX OData V2 (Attractions, Dining, Events with expired-event filtering & official/search detail links), **Road Traffic & Live CCTV** (Freeway / Highway / City speed levels & live streams with instant teardown on hide/switch), **Public Restrooms & Water Dispensers** (OpenStreetMap Overpass multi-mirror racing + optional Taiwan **MOENV `FAC_P_07`** API Key in Settings with 5-digit county codes & auto-distance sorting), **real-time Service Alert banners** for THSR/TRA/MRT/Bus, **Standby Live Route Map** with real-time train/bus position and mobile PiP support, and **all-routes Bus overview map** with click-to-select / click-again-to-reset & route-clear sync.
- **Random Row Picker, Filter-Preserving Add & Floating Scroll Controls**: Added a **🎲 Random Row Picker** next to clear-filters with deduplicated equal-probability grouping, decelerating roulette animation, and persistent winner highlight; kept newly added/pasted/copied rows visible while filters are active; and added **Page Up / Page Down** buttons to floating scroll controls.
- **Calculator Quick Amounts, Relative Percentage & Modal/Whiteboard UX**: Added quick amount buttons (`5, 10, 50, 100, 500, 1000`) to `CalculatorModal` and updated inline math so additive/subtractive percentages evaluate relative to the left operand (`430+10% = 473`, `430-10% = 387`); merged `WhiteboardModal` toolbar into its header with a responsive overflow menu and fixed `Ctrl+V` image paste; fixed auto-resizing modal textarea border-box scrollbar overflow.
- **Quiz Answer TTS, Shortcuts & Auto-Timer**: Added keyboard shortcuts, automatic row timer start/switch on auto-advance, direct stem + matched-option TTS readout (`True`/`False` spoken naturally), and `<mark>` highlighting of matched correct options when `Auto ↓` is checked.
- **PWA, Sync & Performance Polish**: Precached shell JS/CSS assets during Service Worker `install` and deferred background version checks for faster startup; updated `checkAndAutoSyncAll` to pull upcoming Google Calendar events from today onward; and reduced CLS/INP on initial table load, filters, dark mode, and scrolling.
- **Lookup, Auto Number & Book Columns**: Added cross-workspace **Lookup** columns (auto-fetching values like unit prices from another workspace and feeding directly into calculated columns), **Auto Number** columns (customizable prefix, start number, zero-padding digits, auto-backfill for existing rows, and unique increments on add/copy/paste/recurring rows), and **Book (ISBN)** columns powered by the Google Books API with a book detail modal.
- **Sample Templates Picker**: Added built-in starter templates (Shopping, Expense, Todo, Quiz, Commute, Order/Menu) via a single-select modal on first launch and in the workspace `•••` menu.
- **Date/Time Formula Arithmetic & F2 Calculator / Score Tally**: Extended `Add` and `Minus` calculated columns to support **date and time arithmetic** (`date − date` days, cross-midnight `time − time` hours, `date/time ± number` with invalid operand guards); added an `F2` **Calculator modal** (unified mobile keypad with cell value prefill) and a **🎯 Score Tally tab** (`±1`/`±5`/`±10`, custom step, history, undo).
- **TDX Standby Alerts, Desktop PiP Mini Window & Map Station Picking**: Added **countdown & fixed-time departure reminders** (sound, vibration, screen shake, mobile full-width alert panel), **desktop pop-out mini window** (always-on-top Document Picture-in-Picture with `window.open` fallback), and interactive route-map station picking with bus OD route shapes.
- **Summary Monthly Totals, Privacy Mode, PhotoViewer & UI Polish**: Stacked each month's total directly under its Month filter pill (synced with active years and dual income/expense mode) and hid calendar/month-pill amounts cleanly in privacy mode instead of rendering `***`; added fullscreen, album grid, and hover filmstrip to `PhotoViewer`; added auto-play with start/stop for chunked share QR codes; moved `Add Row` to the top bar, consolidated Merge / Toggle Notes / Clear Data into the workspace `•••` menu, made global notes collapsible, and added a global wait cursor while processing.
- **Sync, PWA Performance & SEO**: Included **Google Calendar pull** in daily `checkAndAutoSyncAll`; upgraded Service Worker navigation to Stale-While-Revalidate for instant first-load startup, isolated Vite helper/shared chunks to prevent cascading rebuilds, suppressed duplicate reload prompts after `vite:preloadError`, and improved INP responsiveness; added `robots.txt`, `sitemap.xml`, `WebApplication` JSON-LD, canonical links, and optimized meta/OG tags.
- **Quiz Answer Column**: Added a dedicated `Quiz Answer` column type linked to any answer-key workspace, supporting **text, multiple-choice (with grouped numeric/text natural sorting), and True/False (`O`/`X`)** modes, **instant & exam grading** (submit/hide answers & score stats), **dashed green correct-option highlight** (zero layout shift), **Web Audio correct/wrong sound effects**, and **question + selected-answer TTS readout** (prioritizing UI language) with `Auto ↓` auto-advance only after answering correctly.
- **TDX Transit Upgrades (Standby Board & TRA Transfers)**: Added **fullscreen Standby Departure Board** (direct standby launch, lock toggle, live refresh, scrollable & selectable departure list, auto-advance past departed trains, and delay + 10-minute grace window filtering), **automatic & manual 1-transfer routing for TRA timetables**, **Taiwan national holiday-aware bus/MRT schedules**, shortest-distance TRA fare calculation, IndexedDB caching, and rate-limit pacing with jittered backoff.
- **Chunked QR Code Transfer & In-PWA Scanner**: Replaced Gist share links with **chunked multi-QR code transfer** and an **in-PWA 1080p full-frame QR import scanner** for reliable offline device-to-device sharing.
- **Monaco Markdown Editor & Interactive Task Lists**: Upgraded note editing with **interactive GFM task-list checkboxes** (clickable directly in preview), **fullscreen expand**, **live split preview**, clipboard/find-replace/undo-redo/date/quote toolbar buttons, `Ctrl+F` isolation inside Monaco, and a 3-second blur grace delay.
- **2-Way Google Calendar Sync & Holiday Workspace**: Added dedicated **Google Calendar workspace sync with Calendar layers overlay**, **2-way sync back to source calendars**, **multi-day spanning bars**, **single vs. series recurring edit scope**, **Calendar day detail modal** with field-value mode & swipe-to-change-month, and an editable **Taiwan National Holiday workspace** with automatic next-year import.
- **Recurring, Charts, Table UX & Architecture**: Added **custom day interval & end date** to Recurring rules; **clickable Month & Weekday filter labels** on Heatmap and Calendar; **collapsible Data Table** for summary-only printing; **desktop right-click ActionMenu** (`Select row` / `Select all` / clipboard); **auto read-down-column & speech-synced typing effect** in CellTextModal with iOS audio unlock; double `Ctrl+F` to fall back to browser native find; **sync snapshot cache toggle**; and **modular lazy-loading** (TDX, Charts, Google Sync, AI/Translate, Import/Export, modals, and `tesseract.js`/`tfjs` via npm) plus a **PWA boot watchdog** with cache-clear recovery.
- **Whiteboard Column**: Added a vector whiteboard column powered by `vue-konva` (bundled as a separate lazy chunk) with pen, highlighter, eraser, line, arrow, text, and an **8-shape picker menu** (rectangle, circle, triangle, diamond, hexagon, star, heart, callout, with fill toggle); supports **photo insertion & clipboard image paste** (auto-compressed), **object select/move/resize/rotate/delete**, white/grid/dark canvas backgrounds, undo/redo, high-res PNG export, full-screen portrait mobile canvas, and cell/print thumbnail previews.
- **TDX Transit Column (BYOK)**: Added an 8-mode Taiwan transit column supporting **THSR**, **TRA** (with live delay status), **MRT / LRT** (TRTC/NTMC/TYMC/TMRT/KRTC/KLRT live arrivals & station timetables), **City & InterCity Bus** (live ETA, outbound/inbound tabs, timetables, full route listing, and **direct bus `From → To` lookup with expandable stops**), **Flight** (11 Taiwan airports live FIDS & OD route lookup), **Ferry** (routes & port-to-port schedules), **YouBike 2.0 / 2.0E** (e-bike count & GPS distance sorting), and **Off-Street / On-Street Parking** (full list & GPS distance sorting); includes **THSR/TRA/MRT OD fare display**, **origin/destination autocomplete dropdowns**, **live departure countdowns (`⏳ HH:MM`) in both modal and table cells**, **fullscreen Leaflet + OpenStreetMap route shape maps with KML export**, **quick booking links for THSR/TRA/Google Flights**, GPS auto-locate, custom timetable sub-table workspaces, Google Maps links, and one-click departure time fill.
- **PWA & Bundle Optimizations**: Lazy-loaded `JSZip`, `Leaflet`, and `vue-konva` as local chunks and split `markdown-it` into a separate chunk (~200 kB smaller main bundle), upgraded the Service Worker to network-first navigation with strict JS MIME validation (`v3`) plus `vite:preloadError` recovery, and fixed duplicate "new version available" update prompts.
- **Timer Column**: Added a stopwatch column with start/pause/reset controls, manual duration editing (`HH:MM:SS`, `1h30m`, etc.), timestamp-based persistence across reloads, and live total/status filtering.
- **Smart Clipboard Paste & URL Quick Add**: Added one-tap "Paste to add a row" (parsing JSON, `key: value`, TSV, and plain text — ideal for iOS Siri Shortcuts + Apple Intelligence), extended `/add?json=...` and `?field=value` URL parameters, and added dynamic PWA Manifest `start_url`.
- **UX, Localization & Core Web Vitals Optimizations**: Made the workspace bar sticky on scroll, unified the Budget accordion animation, matched Markdown editor height to rendered display height with auto-resize, added direct OpenStreetMap / Google Maps links in the location picker, completed all 24 locale translations, and significantly improved INP and CLS performance.
- **Interactive Onboarding Tour**: Added a guided walkthrough for first-time users.
- **Barcode Display Column**: Added a barcode column type supporting multiple formats (including `CODE39`), format tips, and dark mode background adaptation.
- **Attachment Column & ZIP Photo Restore**: Added file attachment uploads and list management, optional photo/attachment toggles when exporting, and ZIP photo import restoration.
- **Biometric & 2FA Security Enhancements**: Integrated WebAuthn biometric unlocking (with grace period) and automatic export masking for password columns; added a real-time countdown progress bar and copy feedback for TOTP codes.
- **Markdown Notes & Expanded Cell Editor**: Added Markdown rendering and editing for row and global notes, expand buttons for long text/notes, text-selection speech readout, previous/next row navigation, and delete/arrow-key navigation in the photo viewer.
- **Numeric & Date Enhancements**: Added customizable decimal places for number columns, multi-level chained recalculation and mobile formula tooltips for calculated columns, relative date display, and an "insert before future dates" option.
- **Keyboard Shortcuts & Mobile Selection Bar**: Added `Shift+Space` to select entire rows, `Ctrl+F` to focus filters, quick row insertion/reordering, a "go to filters" button, and a floating copy/cut/paste selection bar for touch devices.
- **Charts, Sync & Legal Pages**: Added a net balance indicator and rank numbers to the pie chart, budget display in legends, combined income/expense/budget lines in the total trend chart, per-worksheet auto-sync selection for Google Sheets, Privacy Policy (`/privacy`) and Terms of Service (`/terms`) pages, and lazy-loaded npm dependencies.

---

## 2026-11

- **Smart & Extended Column Types**: Added **AI columns** (Chrome Built-in AI & Gemini API), **Translate columns** (browser built-in translator with Google Sheets fallback), **live Exchange Rate conversion**, **Taiwan Stock quotes**, **Location / Map picker**, **Weather auto-fetch**, **Password**, `updatedAt` timestamps, and rich column types (URL, Phone, Email, Rating, Progress, Tags, Color, Mood).
- **Heatmap & Calendar Views**: Added annual Heatmap and Calendar view modes with item-count mode, net amount display, income/expense filtering, recorded days counter, summary visibility toggle panel, and privacy mode to mask chart/total amounts.
- **Major Budget System Upgrade**: Added income/expense category types, custom category colors, a budget chart view with a total budget trend line, historical spending auto-estimation, row-level running budget tracking, and single-budget deletion.
- **Workspace & Editing Productivity**: Added full workspace management (add, blank workspace, rename, delete), **Recurring items** auto-creation, **Undo/Redo** history, `Ctrl+A` select all, OR filter conditions, and checkbox progress filtering.
- **Social Sharing & External Integrations**: Added social sharing (Threads, X/Twitter, Facebook, etc., with photo support, custom header/footer, period totals, and recorded days), Quick Add links, **Google Calendar push**, and daily two-way Google Sheets auto-sync with cloud metadata timestamp comparison.
- **Build & Security Modernization**: Migrated from CDN scripts to a **Vite** build pipeline, added CSP, Permissions-Policy, and HSTS security headers, and improved Service Worker update notifications.

---

## 2026-10

- **Two-Way Google Sheets Sync**: Integrated Google OAuth login with one-click push to Google Sheets (auto-creating worksheet tabs) and pull/restore from spreadsheets.
- **In-Table Budget Tracking**: Added category budget tracking and percentage visualization directly in the table.
- **Date & Paste Improvements**: Added weekday labels to date fields, automatic date/time population on pasted rows, and URL hash synchronization for workspaces.

---

## 2026-09

- **Initial Category Budgets**: Introduced per-category budget settings with progress bars.
- **Note Filtering**: Added filtering support for row notes.

---

## 2026-06 – 2026-08

- **Quick Add Button** (2026-06): Added a dedicated quick-add button and refined responsive button layouts.
- *(2026-07 – 2026-08 focused on scanner closing reliability, scroll positioning, and cache header maintenance.)*

---

## 2026-05

- **Dynamic Workspace & Column Count Improvements**: Refined dynamic workspace handling and column count synchronization (primarily refactoring and stability updates).

---

## 2026-04

- **GitHub Gist Cloud Backup & Restore**: Added PAT and Gist ID settings for one-click compressed JSON cloud backup and restore.
- **Barcode / QR Code Scanner & Sharing**: Integrated camera scanning for 1D retail/logistics barcodes and 2D QR codes (with torch, zoom, image file recognition, and beep feedback), plus share link and QR code generation modals.
- **OCR & Edge AI Auto-Capture**: Integrated Google Vision API and multi-language Tesseract.js OCR, combined with TensorFlow.js (COCO-SSD) object detection for automatic capture.
- **Photo Column & Multi-Image Viewer**: Added multi-photo columns with client-side compression, thumbnail previews, and a multi-image lightbox viewer.
- **Custom Calculator Keyboard & Advanced Formulas**: Added inline math evaluation, a custom popup calculator keyboard, +/- sign toggling, and 3-column multiply (`multiply3`) and subtraction (`minus`) calculated columns.
- **Global Notes & Advanced Filtering**: Added table-wide Global Notes, per-column filter inputs, and date range filtering.
- **Spreadsheet-Style Selection & Clipboard**: Added `Shift`-drag multi-cell selection, batch copy/cut/paste/delete, multi-file batch import, and fullscreen export preview.
- **Chart Upgrades & PWA Polish**: Added bar/line trend chart toggling, day/week/month/quarter/half-year/year grouping, click-to-filter chart dates, PWA manifest/icons, and Workbox update prompts.
- **Voice Feedback**: Added configurable speech rate, pitch, volume, test sound, and click-to-speak readout.

---

## 2026-03

- **Initial Dynamic Data Table Release**: Launched the core table with dynamic column/row creation, renaming, and drag-and-drop reordering; text, number, date, time, checkbox, and category columns; row notes; and multiplication formula columns.
- **Multi-Workspace & Local Persistence**: Added multi-workspace switching and upgraded local storage to IndexedDB (`SimpleDB`) with scroll position persistence.
- **Import / Export & Utilities**: Added CSV/JSON export and file import, merge duplicates, row duplication (including without-date copy), compressed share links, print mode, and scroll-to-top/bottom buttons.
- **Initial Data Visualization**: Integrated Chart.js pie charts (with center totals and percentage labels) and trend line charts with year/month filters.
- **i18n, Dark Mode & Offline Support**: Added dark mode, multi-language translations, and Service Worker offline caching.
