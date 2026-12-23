# 專案慣例 · Project conventions

給之後在這個 repo 工作的人與 AI（Claude Code 會自動讀這個檔）。
For people and AI agents working in this repo (Claude Code reads this file automatically).

## 1. 文件一律中英對照 · Documentation is always bilingual

- 每份說明文件都有中文版 `X.md`（台灣正體中文）與英文版 `X.en.md`，開頭互相連結：
  `[English](./X.en.md) ｜ 中文（本頁）`／`English (this page) ｜ [中文](./X.md)`。
  Every document has a Traditional Chinese `X.md` and an English `X.en.md`, cross-linked on the first lines.
- 修改文件時兩個版本在同一個 commit 一起更新，數字、步驟、連結要一致；新增文件時兩個版本一起新增。
  Change both versions in the same commit, keeping numbers, steps and links identical; add new documents in both languages.
- 由程式產生的文件（例：`docs/data-coverage*.md`、`docs/data-cleanup*.md`、`docs/data-locations*.md`、`docs/foundations*.md`、`docs/events*.md`）由產生程式同時輸出兩種語言，不要手動改。
  Generated documents (e.g. `docs/data-coverage*.md`, `docs/data-cleanup*.md`, `docs/data-locations*.md`, `docs/foundations*.md`, `docs/events*.md`) are written in both languages by their generator; do not edit them by hand.
- 網站介面文字也一律雙語：HTML 用 `data-l="zh"`／`data-l="en"`，JS 用 `WW.L(zh, en)` 或各模組的 i18n 字典。
  All UI text is bilingual as well: `data-l="zh"` / `data-l="en"` in HTML, `WW.L(zh, en)` or the module's i18n table in JS.
- 目前的文件 · Current documents：README、DEPLOY、ROADMAP、TODO、CHANGELOG、docs/user-guide（使用說明）、docs/data-coverage、docs/data-cleanup、docs/data-locations、docs/foundations、docs/events、docs/live-data-sources、tools/promo/README、tools/report/README。
- 網站新增或改變使用者看得到的功能（頁面、工具列按鈕、圖層、網址參數）時，同一個 PR 更新 `docs/user-guide.md` 與 `.en.md`；README 的「功能」只寫摘要並連到使用說明。
  When a PR adds or changes something users see (pages, toolbar buttons, layers, URL parameters), update `docs/user-guide.md` and `.en.md` in the same PR; the README's feature list stays a summary that links to the guide.
  `CLAUDE.md` 本身以中英並列寫在同一個檔。This file itself keeps both languages side by side.

## 2. 版權與開發者 · Copyright and developer

- 國立勤益科技大學 智慧自動化工程系 劉瑞弘研究室 ·
  National Chin-Yi University of Technology, Dept. Intelligent Automation Engineering, Dof Lab by Juihung Liu
- 出現在：頁尾、風電知識「資料來源與方法」的「關於本站」、地球儀「資料來源」視窗與地圖出處列、`<meta name="author">`、README。
  文字要一致；更改時全部一起改。
  It appears in the footer, the "About this site" block of the Sources chapter, the globe's sources dialog and
  attribution line, `<meta name="author">` and the READMEs; keep the wording identical everywhere.

## 3. 單檔版 HTML · Single-file HTML

- 單檔版 `windfarmTaiwan-standalone.html` 與公開版 `windfarmTaiwan-globe.html` 由 `tools/build_standalone.py`／`tools/build_globe_lite.py` 產生到 `standalone/`（不進 git），不要手動改。
  Both single-file copies are generated into `standalone/` (not in git) by the two build scripts; never edit them by hand.
- push 到 `main` 且改到 `index.html`、`assets/`、`data/global/*.json` 或建置程式時，GitHub Actions
  `build-standalone`（`.github/workflows/standalone.yml`）會自動重建並上傳到 GitHub Release「standalone」（固定標籤，覆蓋同名檔案；下載網址
  `https://github.com/dofliu/windfarmTaiwan/releases/download/standalone/<檔名>`）；本機改完也可以自己跑一次確認。
  The `build-standalone` workflow rebuilds them after such pushes and uploads them to the GitHub Release tagged `standalone` (fixed tag,
  assets overwritten; download URL `https://github.com/dofliu/windfarmTaiwan/releases/download/standalone/<file>`); you can also run the scripts locally.
- 新增執行時載入的檔案（JS、CSS、JSON、圖檔）時，要加進建置程式的清單（`PAGE_SCRIPTS`、`LAZY`、`KIDS`、`DATA`、`LIVE`、`IMAGES`；`KIDS` 是兒童版與國高中探究版「風電實驗室」的程式，只放進完整單檔版）。
  資料一律經 `WW.getJSON`／`WW.getLiveJSON` 讀取，程式經 `WW.loadScript`／`WW.loadCSS` 載入，圖檔經 `WW.asset()` 取得網址，
  單檔版才能改用內嵌內容。
  When adding a runtime resource, add it to the lists in the build script, and load it through
  `WW.getJSON` / `WW.getLiveJSON`, `WW.loadScript` / `WW.loadCSS` or `WW.asset()` so the single-file copy can serve it.

## 4. 資料 · Data

- 重建 `data/global/wind_farms.json` 後跑 `python3 tools/qa_farms.py`（座標健檢）、
  `python3 tools/coverage_report.py`（更新 `docs/data-coverage*.md`）與 `python3 tools/build_farm_points.py`（首頁「我附近」用的點位小檔 `farm_points.json`，以及地球儀分段載入的 `wind_farms_core.json`／`wind_farms_more.json`；單檔版不內嵌，直接用 `wind_farms.json`）。
  After rebuilding the farm layer, run the coordinate check, regenerate the coverage report and rebuild `farm_points.json` (the slim points for "Near me") together with `wind_farms_core.json` / `wind_farms_more.json` (the globe's two-part farm file; the single-file copy uses `wind_farms.json` instead).
- 國家統計：台灣＝能源署《能源統計手冊》表 3-6（`TWN_OFFICIAL`），日本＝JWPA 年末累積導入量（`JPN_JWPA`），其他國家＝IRENA（經 Our World in Data）。
  National figures: Taiwan from the Energy Administration handbook, Japan from JWPA, other countries from IRENA via Our World in Data.
- 時間軸在 2025 年之後的「最新可得」年份寫在 `tools/latest_wind.py`：每國一列，附出處、資料月份與中英文說明；與本站 2025 年口徑不同的來源用「本站 2025 年＋該來源今年的增量」（標示估計），
  只有本站 2025 年已知有誤或與來源同一數列時才直接用來源的數字。改完跑 `python3 tools/build_country_stats.py`。新的一年有完整年度統計後，把年度數字併進 `wind_global.json`，再把這張表換成下一年。
  The "latest available" year after 2025 lives in `tools/latest_wind.py` (one row per country with source, data month and bilingual note);
  sources with a different scope from the site's 2025 figure add their growth to it (shown as an estimate), and a source's own figure is
  used only when the site's 2025 value is known to be wrong or comes from the same series. Run `python3 tools/build_country_stats.py` after editing.
- 風機廠牌與業主（`data/global/market_shares.json`，地球儀「廠牌與業主」用）由 `tools/build_market_shares.py` 產生（參數是 GEM 的 GeoJSON）：廠牌依序取美國 USWTDB（`turbines.json` 的 `m`／`mk`）、德國 MaStR（`turbines_de.json` 的 `m`／`mk`）、風場紀錄的機型欄；寫了兩家以上廠牌又沒有各自容量的算「不詳」，不用 OpenStreetMap（ODbL）。品牌歸併寫在 `MAKERS`，業主的集團歸併寫在 `OWNER_GROUPS`，只歸併名稱看得出所屬集團的子公司，不憑印象加母子公司關係。
  介面一律寫出覆蓋率，已知部分不到一半時要標示不能當市占；不要把它說成年度市占（那是付費報告）。重建風場層、USWTDB 或 MaStR 之後重跑。
  Turbine makers and owners (`data/global/market_shares.json`, the globe's "Makers & owners") are built by `tools/build_market_shares.py` (argument: GEM's GeoJSON): makers come from USWTDB (`m`/`mk` in `turbines.json`), MaStR (`m`/`mk` in `turbines_de.json`) and then the farm record's turbine field; records naming several makers without their capacities count as unknown, and OpenStreetMap (ODbL) is not used. Brand folding lives in `MAKERS` and owner grouping in `OWNER_GROUPS`, which merges only subsidiaries whose names carry the group's name — never add parent links from memory.
  The UI always shows the coverage and warns that shares are not market shares when under half is known; never present them as annual market shares (those are paid reports). Re-run after rebuilding the farm layer, USWTDB or MaStR.
- 各國指標（`data/global/country_indicators.json`，地球儀「指標」上色、國家比較與概況用）由 `tools/build_country_indicators.py` 產生：風電占發電比例、發電量與全國平均容量因數取自 Ember 年度電力資料，人口取自 Our World in Data（都是 CC BY 4.0，兩者的摘錄檔在 `data/global/sources/`，加 `--fetch` 重新下載）；
  人均容量由網站以本站年底容量 ÷ 人口計算，Ember 與人口只到各自最新的年份、之後沿用並標示；容量因數是全國平均（含限電與部分年份），介面要寫明只適合粗略比較，不與逐場實測混排。新的一年 Ember 發布後重跑 `--fetch`。
  Country indicators (`data/global/country_indicators.json`, for the globe's indicator colouring, country comparison and profiles) are built by `tools/build_country_indicators.py`: wind share of generation, generation and the national average capacity factor from Ember's yearly electricity data, population from Our World in Data (both CC BY 4.0; the extracts live in `data/global/sources/`, `--fetch` re-downloads them);
  the site computes per-capita capacity as its own year-end capacity ÷ population, Ember and the population series stop at their latest years and are carried forward with a label; the capacity factor is a national average (curtailment and partial years included), so the UI must say it is for rough comparison only and never mix it with measured per-farm output. Re-run with `--fetch` when Ember publishes a new year.
- 風電均化發電成本（`data/global/lcoe_wind.json`，知識頁「成本下降」教具用）由 `tools/build_lcoe.py` 產生：IRENA 歷年成本報告的全球加權平均 LCOE，經 Our World in Data 取得（CC BY 4.0，固定 2025 年美元；IRENA 網站擋程式下載），摘錄檔在 `data/global/sources/`，`--fetch` 重新下載；網站從檔案的 meta 讀出處、單位與取用日期，不要寫死，也不要與台灣躉購費率混成一張圖。OWID 約每年 7 月更新後重跑。
  知識頁的四個「動手試試看」（`assets/js/lessons.js`）：功率曲線與尾流是簡化模型，面板要寫明假設與出處（ISA 空氣密度、Betz 極限、Jensen 1983）；容量因數只用 `generation.json` 的實測值。
  Wind LCOE (`data/global/lcoe_wind.json`, for the "falling costs" panel in Learn) is built by `tools/build_lcoe.py`: IRENA's global weighted-average LCOE from its yearly cost reports, taken through Our World in Data (CC BY 4.0, constant 2025 US$; IRENA's own site blocks scripted downloads), with the extract in `data/global/sources/` and `--fetch` to re-download; the site reads the source, unit and retrieval date from the file's meta (never hard-code them) and never mixes the series into the chart of Taiwan's feed-in tariffs. Re-run after OWID's yearly update (about July).
  The four hands-on panels in Learn (`assets/js/lessons.js`): the power curve and the wake are simplified models and the panel must state the assumptions and sources (ISA air density, the Betz limit, Jensen 1983); the capacity factor uses only the measured values in `generation.json`.
- 美國每部風機的位置（`data/global/turbines.json`）由 `tools/build_turbines.py` 從 USWTDB 產生；對應規則寧可少配（名稱、30 km、容量 ±15%），重建風場層後要重跑。
  US turbine positions (`data/global/turbines.json`) are built from USWTDB by `tools/build_turbines.py` (conservative matching by name, 30 km and
  capacity ±15%); re-run it after rebuilding the farm layer.
- 實際年發電量（`data/global/generation.json`）由 `tools/build_generation.py` 產生：美國用 EIA-923，經 USWTDB 每部風機的 EIA 電廠代碼接到風場（電廠跨好幾座風場的不用、只列全年運轉的年份），容量因數的分母用 EIA-860M 登記的裝置容量（不用 USWTDB 加總：USWTDB 常少收機組，會把容量因數算高），USWTDB 與 EIA 容量相差 10% 以上的不用；
  台灣只有台電自有風場（台電開放資料 17140／17141，發電站對應寫在 `TW_STATIONS`，容量差 15% 以上不用）。民營風場沒有逐場官方數字，不要用憑證量或推估值充當實測。
  地球儀「發電表現」（排名與同機型比較）只用這個檔的實測值，不排名國家平均推估的值；同機型比較用的機型欄（`m`）寧可不寫：整座風場只有一種型號才寫（台灣另要求發電站容量與紀錄相差 3% 以內）。
  台灣另有「即時取樣」：`data/archive/farm_daily.json` 由 `taipower_wind_scraper.py` 每次執行時累加（台電即時資料各併網點的瞬間出力，含民營；同一資料時間只算一次），
  `tools/build_farm_daily.py` 可從 git 歷史回補（每天最高的一次全台出力 `mx` 自 2026-10-26 起才記，`--remax` 用已有的取樣回補；每週排程的回補已加這個參數）。它是取樣估計：介面一律寫「取樣」並註明期間與季節性，不與官方年發電量混排，也不要換算成年發電量當成實測。
  Actual yearly output (`data/global/generation.json`) is built by `tools/build_generation.py`: US farms from EIA-923 through the EIA plant code USWTDB gives
  each turbine (plants spread over several farms and partial years are left out), with the capacity factor on the EIA-860M nameplate capacity (not the USWTDB sum: USWTDB often lacks turbines, inflating the factor), dropping farms whose USWTDB and EIA capacities differ by 10% or more; in Taiwan only Taipower-owned farms (open data 17140/17141, stations
  mapped in `TW_STATIONS`, skipped when capacities differ by more than 15%). Private farms have no official per-farm figures; never pass certificates or estimates off as measured output.
  The globe's Output dialog (rankings and same-model comparison) uses only these measured values, never the country-average estimates; the model field (`m`)
  is written only when a whole farm has one model (in Taiwan also only when the station capacity is within 3% of the record).
  Taiwan also has "live samples": `data/archive/farm_daily.json` is added to by `taipower_wind_scraper.py` on every run (instantaneous output of every grid unit
  in Taipower's live data, private farms included; a data time counts once), and `tools/build_farm_daily.py` backfills it from the git history (each day's highest sampled total `mx` is recorded from 26 Oct 2026; `--remax` fills it from samples already there, and the weekly backfill schedule passes it). These are
  estimates from samples: always label them as samples with the period and the seasonality, never mix them into the official ranking, and never turn them into yearly generation presented as measured.
- 丹麥實測發電量（`tools/dk_output.py`，由 `build_generation.py` 呼叫；丹麥能源署風機登記檔「Vinddata」＋「Parkproduktion」，約每 2 個月更新）：整場計量的風場與單獨計量的風機依位置歸到本站丹麥風場
  （陸域 3 km、離岸 12 km 內，併網年不早於風場商轉年的前一年），容量與本站紀錄相差 15% 以內才寫進 `generation.json`；單獨計量的風機另寫 `data/global/turbine_output.json`。
  能源署只公布公司持有風機的發電量（個人、獨資與合夥持有的沒有），不要把部分機組的數字當成整座風場，也不要放寬配對門檻湊數。
  依能源署資料使用條款，網站與 README 要標示「Energistyrelsen」、資料集名稱（Stamdataregister for vindkraftanlæg）與取用時間；取用月份由建置程式依下載檔的時間寫進資料檔，網站從那裡讀，不要寫死。
  Danish measured output (`tools/dk_output.py`, called by `build_generation.py`; the agency's "Vinddata" + "Parkproduktion" workbooks, updated about every two months): farms metered
  as a whole and individually metered turbines are matched to the site's Danish farms by location (within 3 km onshore or 12 km offshore, connected no earlier than the year before
  the farm's start) and written to `generation.json` only when the capacity is within 15% of the record; individually metered turbines also go to `data/global/turbine_output.json`.
  Production is published for company-owned turbines only (none for private persons, sole proprietors or partnerships): never present part of a farm as the whole farm or loosen the
  matching to fill gaps. The agency's terms require crediting "Energistyrelsen", the dataset name (Stamdataregister for vindkraftanlæg) and the retrieval date on the site and in the
  README; the build writes the retrieval month from the downloaded file's time into the data files and the site reads it from there, so never hard-code it.
- 丹麥每部風機的實際位置（`data/global/turbines_dk.json`）由 `tools/build_turbines_dk.py` 從同一份「Vinddata」產生（只用還在運轉的風機，依位置海域 12 km、陸域 3 km 與容量 ±15% 對到本站營運中的丹麥風場，規則同 `dk_output.py`；對不上時只試兩種保守的備援：陸域 5 km 內同型號同併網年的補進來，或只留單獨一組「型號＋併網年」就對得上的那組）；
  地球儀近看與實景視角對丹麥先用它、對不到才用 OpenStreetMap。標示方式與取用月份同上（寫在 meta）；下載新的登記檔或重建風場層後重跑。
  Danish turbine positions (`data/global/turbines_dk.json`) are built from the same "Vinddata" workbook by `tools/build_turbines_dk.py` (operating turbines only, matched to the site's operating Danish farms within 12 km at sea / 3 km on land and ±15% of capacity, the same rules as `dk_output.py`; when that fails only two conservative fallbacks are tried: add same-model, same-year turbines within 5 km on land, or keep a single model + year group that matches on its own);
  the close-up and the sea-level view use it first for Denmark and OpenStreetMap only where it has no match. Credit and retrieval month as above (in the meta); re-run after downloading a newer register or rebuilding the farm layer.
- 澳洲實測發電量（`tools/au_output.py`）：`python3 tools/au_output.py fetch 起月 迄月` 下載 AEMO MMSDM 月檔（每個機組每 5 分鐘的 SCADA 出力、登記容量），彙整成
  `data/global/sources/aemo_wind_monthly.json`（進 git），`build_generation.py` 自動讀取。機組經 `data/live/units.json`（與即時出力同一份對照）接到本站風場；一個機組分給好幾座風場的不用，
  前一年 1 月時還沒發電、當年登記容量有變動、5 分鐘資料不到 98% 的年份不用，容量因數以 AEMO 登記容量計、與本站紀錄相差 15% 以上的不用。實測值含限電，介面要寫明；
  依 AEMO 版權許可，資料旁要標示 AEMO 與資料集（MMS Data Model）。重建風場層或 `units.json` 後重跑 `build_generation.py`；新的一年加抓 12 個月再重建。
  所有國家的容量因數分母都用當年時數（閏年 8,784）。
  Australian measured output (`tools/au_output.py`): `python3 tools/au_output.py fetch FIRST LAST` downloads AEMO's MMSDM monthly files (each unit's 5-minute SCADA output and
  registered capacity) into `data/global/sources/aemo_wind_monthly.json` (committed), which `build_generation.py` reads. Units reach site farms through `data/live/units.json` (the
  live mapping); units shared between farms are left out, as are years before which the farm was not generating by January of the previous year, years with a registered-capacity change
  or under 98% of the 5-minute data, and farms whose AEMO registered capacity is 15% or more off the record. Measured output includes curtailment, and the UI must say so; AEMO's
  copyright permissions require crediting AEMO and the dataset (MMS Data Model) next to the data. Capacity factors in every country use the hours in the year (8,784 in leap years).
- 英國（大不列顛）實測發電量（`tools/gb_output.py`）：`python3 tools/gb_output.py fetch 起月 迄月` 從 Elexon Insights（免金鑰）下載 B1610「Actual Generation Output Per Generation Unit」（每個 BM Unit 每半小時的計量電量），彙整成
  `data/global/sources/elexon_wind_monthly.json`（進 git），`build_generation.py` 自動讀取。BM Unit 與本站風場的對照寫在它的 `UNITS`：只列 Elexon 登記的機組名稱或登記者名稱寫得出是哪一座風場的，名稱只是代碼的要另註明依據，對不到的不要猜（`gb_output.py units` 列出還沒對到的）；
  本站把風場拆成幾筆或併成一筆而與 BM Unit 對不齊的不列，併在配電網、沒有自己 BM Unit 的風場沒有逐場計量。容量因數的分母是本站紀錄的容量：Elexon 登記的「發電容量」是業者申報的結算參數，不是裝置容量，不能當分母也不能拿來檢查；
  改用計量資料檢查「峰值出力」（每月半小時出力的第 99 百分位，一年裡最高的月份要在本站容量的 90%–105%，前一年也要達 90%），另要求商轉年早於當年、`ph` 沒有當年以後的批次、半小時資料至少 98%、容量因數在 5–65%；不要放寬門檻湊數。
  機型（`m`）只寫離岸風場且只有一種型號的。實測值含限電（蘇格蘭尤其多），介面要寫明；依 BMRS Data Licence，資料旁要標示「Contains BMRS data © Elexon Limited copyright and database right [年]」，年份由建置程式依下載時間寫進 `meta.credit.GBR`，網站從那裡讀，不要寫死。
  改 `UNITS` 或新的一年有資料後重跑 `fetch`（整段重抓）再跑 `python3 tools/build_generation.py --update`（只重算澳洲與英國、其他國家沿用現有檔，不必重新下載美國、台灣、丹麥的原始檔）；重建風場層後也要重跑。
  Great Britain's measured output (`tools/gb_output.py`): `python3 tools/gb_output.py fetch FIRST LAST` downloads B1610 "Actual Generation Output Per Generation Unit" (each BM Unit's metered half-hourly volume) from Elexon Insights (no key) into
  `data/global/sources/elexon_wind_monthly.json` (committed), which `build_generation.py` reads. The BM Unit → farm table is its `UNITS`: only units whose registered unit or party name identifies the farm, with the basis noted where the name is a bare code, and never a guess (`gb_output.py units` lists the unmapped ones);
  farms the site splits or merges differently from the BM Units are left out, and farms embedded in distribution networks have no BM Unit. The capacity factor uses the site's capacity: Elexon's registered "generation capacity" is a declared settlement parameter, not an installed capacity, so it is neither the denominator nor a check;
  the metered data must agree instead on the peak output (each month's 99th percentile of half-hourly output; the year's best month within 90–105% of the site capacity, and the year before at 90% too), with the start year before the year, no `ph` phase in or after it, at least 98% of the half-hours and a factor of 5–65%; never loosen the thresholds to fill gaps.
  The model (`m`) is written for offshore farms with a single model only. Output includes curtailment (above all in Scotland) and the UI must say so; the BMRS Data Licence requires "Contains BMRS data © Elexon Limited copyright and database right [year]" next to the data, with the year written by the build into `meta.credit.GBR` from the download time and read from there by the site, never hard-coded.
  After changing `UNITS` or when a new year is available, re-run `fetch` (the whole span) and then `python3 tools/build_generation.py --update` (recomputes Australia and Great Britain only and keeps the other countries from the existing file, so the US, Taiwanese and Danish raw files need not be downloaded again); re-run it after rebuilding the farm layer too.
- 德國（`tools/build_mastr.py`，MaStR，Datenlizenz Deutschland – Namensnennung 2.0，標示「© Bundesnetzagentur | Marktstammdatenregister」）：每部風機依風場名稱與位置分群，
  對到本站德國風場（名稱、距離、容量 ±20%，配到的機組年份與風場商轉年不符時依年份改配；名稱比對會配錯、已人工核對的寫在 `MANUAL`，附出處）就寫進 `turbines_de.json`；其餘 1 MW 以上的陸域群在附近沒有可能相同的本站紀錄時，才列進 `sources/mastr_parks_DEU.json`
  由 `build_farms.py` 加進風場層（來源代碼 4）。建置會檢查「本站陸域＋新增」不超過 MaStR 陸域容量的 102%，超過表示重複，要找出原因，不要放寬門檻了事。GEM 還列規劃中、但 3 km 內有同名、容量 ±25%、2025 年起運轉的 MaStR 風場的，建置時以 MaStR 為準刪掉規劃中那筆（log 記 `MASTR-BUILT`）。
  Germany (`tools/build_mastr.py`, MaStR, Data licence Germany – attribution 2.0, credit "© Bundesnetzagentur | Marktstammdatenregister"): turbines are grouped
  by farm name and location; groups matched to a site farm (name, distance, capacity ±20%; re-matched by start year when the units' years do not fit the farm, and hand-checked matches with sources in `MANUAL`) go to `turbines_de.json`; other onshore groups of 1 MW+ with no
  possibly identical site record nearby go to `sources/mastr_parks_DEU.json`, added by `build_farms.py` as source code 4. The build stops if site onshore +
  added exceeds 102% of the MaStR onshore total (duplicates): find the cause rather than loosening the thresholds. A GEM pipeline record with a same-name MaStR park within 3 km, ±25% capacity and operating from 2025 is dropped in favour of the register (logged as `MASTR-BUILT`).
- 英國（`tools/build_repd.py`，REPD，Open Government Licence v3.0）：每季的 REPD CSV（gov.uk）對到本站英國風場（名稱互相包含、陸域 8 km／離岸 40 km、一筆配一座），輸出 `data/global/sources/repd_GBR.json`，
  `build_farms.py` 只做保守補充：本站規劃中而 REPD 已營運（容量 ±25%、商轉年不比預計年早 2 年以上）的改營運中，沒寫的機組與業主補上，概略座標與同名但離 20 km 以上的點改用 REPD 格網座標，還沒收錄的營運中陸域風場以來源代碼 5 加入；
  本站已營運的不改年份，REPD 標已除役但沒日期的只記 log。配錯的用 `SKIP_UP` 排除並寫理由；建置會檢查英國陸域加總不超過官方的 102%。新一季 REPD 發布後重跑：先 `SKIP_REPD=1` 建置一次、跑 `build_repd.py`、再正常建置（它要對還沒套用 REPD 的風場層比對）。
  UK (`tools/build_repd.py`, REPD, Open Government Licence v3.0): the quarterly REPD CSV (gov.uk) is matched to the site's UK farms (names containing each other, within 8 km onshore / 40 km offshore, one record per farm) into `data/global/sources/repd_GBR.json`;
  `build_farms.py` makes only conservative fills: pipeline farms that REPD shows operational (capacity ±25%, start year not more than 2 years before the expected year) become operating, empty turbine and owner fields are filled, approximate points and same-name farms 20 km+ off take REPD's grid reference, and operating onshore farms the site lacks are added as source code 5;
  farms already operating keep their year, and decommissioned records without a date are only logged. Wrong matches go in `SKIP_UP` with a reason; the build checks the UK onshore sum against 102% of the official total. After each quarterly release: build once with `SKIP_REPD=1`, run `build_repd.py`, then build normally (it must match against the layer without the REPD changes).
- 其他國家的風機位置（`data/global/turbines_osm.json`）來自 OpenStreetMap，以 ODbL 分享：檔案的 meta、README、卡片與「資料來源」都要標示「© OpenStreetMap 貢獻者」，
  不要把它併進其他授權的資料檔。對應規則在 `tools/build_turbines_osm.py`（風場範圍的名稱與容量，或空間群聚加單機容量檢查），寧可少配。
  Turbine positions elsewhere (`data/global/turbines_osm.json`) come from OpenStreetMap and are shared under the ODbL: keep "© OpenStreetMap
  contributors" in the file's meta, the README, the card and the sources dialog, and never merge it into a file under another licence.
  Matching rules live in `tools/build_turbines_osm.py` (plant name and capacity, or spatial groups with a unit-size check), conservative.
- 地球儀「實景視角」（`assets/js/scene.js`，卡片按鈕或網址 `f=名稱&sv=1`，`svp=站點,視角,朝向,仰角` 指定站在哪裡看；使用者 2026-12-15 決定改成街景式、拿掉從港口出發）：風機位置只用本站已有的實際機位（USWTDB、MaStR、丹麥能源署登記檔、OSM），沒有的用與近看相同的示意排列並寫明；尺寸逐項取查證值或登記檔的值（`sceneHooks().dims`；輪轂高度與葉輪直徑各自判斷，只查到一項時那一項照用、另一項才估計），估計的那一項在說明裡標示為估計；
  站點（每部風機旁一個）與站點之間的連線是本站依機位排出的觀看位置，不是實際的道路、步道或航道，說明要寫出，不要畫成路；地面是衛星影像貼在地形高程上（Terrain Tiles，AWS 開放資料、不需金鑰，瀏覽器即時取用；使用者 2026-12-16 要求開始做「地形與地面」這一步），不畫任何建物與樹木（不臆造），近處地面的細紋與起伏感、風機的外形（通用的三葉片風機，不分廠牌；陸域塔底的基座環）與朝向、天空、雲、陽光與影子是示意（說明要寫；太陽固定在西南方、南半球西北方、仰角 36°，不是此刻的位置，地形不投影；使用者 2026-12-16 要求做「風機與天空的細節」這一步）；衛星影像常早於風場完工、沒有算地球曲率，說明要寫出；
  海面的波紋與天空倒影是示意（說明要寫），只鋪在高程讀起來是海的地方（`waterMask`：不高於海平面而且平滑或深於 40 m、寬 160 m 以上、連到外海、不在 Natural Earth 海岸線以內超過 2 km、不在陸域風機實際機位旁）——只看「低於海平面」會把圩田與低地畫成海，改規則前先用荷蘭圩田（Westereems、Krammer）、裏海沿岸與幾座離岸風場檢查；陸域風場的示意排列有風機落在畫出的海面上時整組平移到最近的陸地（`shiftOffWater`，說明寫出移了多少），實際機位一律不動；高程載不到時地面是平的、海上場景退回 Natural Earth 海岸線，說明要提示。
  高程各來源的標示依 Terrain Tiles 的要求：畫面出處列寫這一幅實際用到的來源（圖磚的 `x-amz-meta-x-imagery-sources` 標頭），完整原文在說明、地球儀「資料來源」與 README；認不得的來源不要猜，寫「等」並指向完整清單。
  風機用實例化畫（`placeTurbines`：塔架、機艙、葉輪各一份幾何，離鏡頭遠的換簡化版），不要改回每部風機一組網格——幾百部風機的風場會變成上千個獨立的網格；改外形或光影後看 `WW.scene.view().draw`（繪製呼叫、三角形數）並跑冒煙測試的 `#/global?f=Sweetwater&sv=1`。
  不放 Google 街景的連結，也不嵌入它的影像（使用者 2026-12-16 決定不需要）。入口按鈕放在卡片的名稱正下方（`.fscene`；使用者 2026-12-16：放在卡片最底下不直觀）。新增資料來源時出處列（`.scn-cr`）與說明一起改。
  The globe's sea-level view (`assets/js/scene.js`, card button or `f=name&sv=1`, with `svp=stop,view,heading,pitch` for where you stand; the owner decided on 15 Dec 2026 to make it street-view-like and drop the departure from the port): turbine positions only from the site's real positions (USWTDB, MaStR, the Danish Energy Agency's register, OSM), otherwise the close-up's schematic layout, labelled; dimensions taken value by value from the checked or register values (`sceneHooks().dims`: hub height and rotor diameter are decided separately, so one value on file is used as it is and only the other is estimated), with each estimated value labelled as an estimate in the notes;
  the stops (one beside every turbine) and the links between them are viewing positions set by the site from the turbine positions, not real roads, paths or shipping routes: the notes must say so and they are never drawn as roads; the ground is imagery draped on terrain elevation (Terrain Tiles on AWS Open Data, no key, fetched by the browser; the owner asked to start the terrain-and-ground step on 16 Dec 2026) — never invented buildings or trees — and the close-range grain and relief, the turbines' shape (a generic three-blade turbine, no maker's models; the base ring under onshore towers) and heading, the sky, the clouds, the sunlight and the shadows are illustrative (the notes say so; the sun is fixed in the south-west, north-west in the southern hemisphere, at 36°, not where it is now, and the terrain casts no shadow; the owner asked for the turbine-and-sky step on 16 Dec 2026); the notes must say the imagery is often older than the farm and that Earth's curvature is not modelled;
  the ripples and sky reflection on the water are illustrative (the notes say so) and laid only where the elevation reads as sea (`waterMask`: not above sea level and smooth or deeper than 40 m, at least 160 m wide, connected to the open sea, not more than 2 km inside the Natural Earth coastline, not beside an onshore turbine's real position) — "below sea level" alone floods polders and lowlands, so check Dutch polders (Westereems, Krammer), the Caspian shore and a few offshore farms before changing the rule; an onshore farm's schematic layout with turbines in the drawn water is moved as a whole to the nearest land (`shiftOffWater`, the notes say how far), and real positions are never moved; without elevation the ground is flat and sea scenes fall back to the Natural Earth coastline, with a notice in the notes.
  Elevation sources are credited as Terrain Tiles requires: the on-image credit names the sources actually used in the scene (the tiles' `x-amz-meta-x-imagery-sources` header) and the full wording is in the notes, the globe's Sources dialog and the READMEs; never guess an unknown source — write "and others" and point to the full list.
  Turbines are instanced (`placeTurbines`: one geometry each for tower, nacelle and rotor, with a simplified copy far from the camera): never go back to one mesh group per turbine, which turns a farm of several hundred turbines into thousands of separate meshes; after changing the shapes or the lighting look at `WW.scene.view().draw` (draw calls, triangles) and run the smoke route `#/global?f=Sweetwater&sv=1`.
  No link to Google Street View and no embedded Google imagery (the owner decided on 16 Dec 2026 that it is not needed). The entry button sits right under the name on the card (`.fscene`; the owner, 16 Dec 2026: at the bottom of the card it was not intuitive). Update the credit line (`.scn-cr`) with the notes when a source is added.
- 地球儀「船隻（示意）」（`globe.js` 的 `shipNeeds`、`shipState`；使用者 2026-11-16 決定）：拉近時在離岸風場畫示意的船，只用本站已有的資料決定畫什麼——興建中（時間軸在建造期內、分期還沒全部併網或 `st=1`）畫施工船，`ports.json` 有出處列該場的組裝出港港口才畫往返的運輸駁船；營運中畫 CTV 往返列該場的運維港（沒有或直線航線中段穿過陸地就在場內），400 MW 以上、運維港遠於 40 km 或不詳的加一艘 SOV。不寫船名、不臆造哪艘船在哪裡作業；圖例、「資料來源」與使用說明都要寫明是示意、不是即時船位、大小不是實際比例。即時 AIS 船位需要金鑰，要先問使用者。改規則時三處說明一起改。
  The globe's "Vessels (illustrative)" layer (`shipNeeds`, `shipState` in `globe.js`; the owner's decision of 16 Nov 2026) draws vessels only from data the site has: construction vessels at farms being built, a feeder barge only to a marshalling port that `ports.json` ties to the farm by a source, CTVs to the farm's listed O&M port (inside the farm when none is listed or the straight route crosses land) and an SOV at farms of 400 MW+ whose O&M port is over 40 km away or unknown. Never name vessels or invent which ship works where; the legend, the sources dialog and the user guide must say the vessels are illustrative, not live positions and not to scale. Live AIS positions need keys: ask the owner first. Update all three texts when the rules change.
- 教師專區（`assets/js/teach.js`）的課綱與議題條文只寫以 `check_quotes.py` 核對過的國教院原文（`CODES`，附文件名稱與年份；英文為本站翻譯），教案裡的數字由資料當場算出或留白讓學生從網站抄，不寫死；新增課綱代碼時先核對原文。
  國高中探究版「風電實驗室」（`assets/js/lab.js` 框架、`assets/js/lab-levels.js` 8 關；使用者 2026-11-17 決定：同一套關卡、國中／高中兩種難度、全部完成發證書）：題目與答案的數字一律由資料當場算出，物理模型標明「簡化模型」與假設、出處；事件關只問事件摘要寫到的內容；新增或改關卡後跑冒煙測試。
  資料下載頁（`assets/js/datapage.js`）在瀏覽器把網站已在用的 JSON 轉成 CSV，不另存 CSV 進 repo；出處與授權從各檔的 meta 讀，沒有 meta 的寫在 `SETS` 並與「資料來源」一致；OpenStreetMap（ODbL）的資料不放進去。新增資料集時使用說明 6.2 的表一起改。
  The teacher hub (`assets/js/teach.js`) quotes curriculum and issue passages only in the academy's original wording checked with `check_quotes.py` (`CODES`, with document and year; English translations are the site's own); figures in the plans are computed from the data at render time or left blank for students, never hard-coded; check the passage before adding a code.
  The secondary-school Wind Lab (`assets/js/lab.js` shell, `assets/js/lab-levels.js` with the eight levels; the owner's decision of 17 Nov 2026: one set of levels, junior/senior difficulty, a certificate when all are done): every figure in questions and answers is computed from the data at render time, physics models are labelled simplified with their assumptions and sources, and the incidents level asks only what the event summaries say; run the smoke test after changing a level.
  The data page (`assets/js/datapage.js`) converts the JSON the site already serves into CSV in the browser (no CSV is stored in the repo); source and licence come from each file's meta, or from `SETS` where a file has none, matching the sources chapter; OpenStreetMap (ODbL) data is never included. Update the table in user-guide 6.2 when adding a dataset.
- 數字寫進網站或文件前先對照原始資料；查不到的不要臆測，寫明「待查證」。
  Check numbers against the original source before publishing them; if something cannot be verified, say so instead of guessing.
- 風場的逐筆修正（重複、從未建成、錯置、數字錯誤）寫在 `tools/farm_cleanup.py`：每條規則用（國別, 名稱, 來源）指定剛好一筆，
  附中英文理由與出處連結，建置時輸出 `docs/data-cleanup*.md`。規則對不到資料時建置會中止，要逐條重新查證，不要直接刪掉規則了事。
  確認是不同風場、但名稱相近會被當成重複的 GEM 專案，列在同一檔的 `GEM_KEEP`；2026 年整理的規劃中專案清單裡、之後已停止的專案列在 `PIPE_DROP`。
  重建風場層後跑 `python3 tools/qa_dups.py`：列出同國、同名或幾乎同名、15 km 內、容量相差 10% 內的營運中紀錄（中國、印度、越南的拼音只認完全相同）；每組查證後，同一座就寫 `dup()`，確認是不同風場就列進同一檔的 `DUP_OK`（附理由），查不清的留著並寫進 TODO；`pr-check` 用 `--max` 擋住新出現的候選。
  GEM 專案被併進某筆精選紀錄、而那筆精選紀錄之後被 dup／drop 刪掉時，建置會中止（否則整座風場會消失）：是另一座就列 `GEM_KEEP`，確認已由別的紀錄涵蓋才列 `ORPHAN_OK`。
  Record-level farm fixes (duplicates, never built, misplaced, wrong figures) live in `tools/farm_cleanup.py`: each rule names
  exactly one record by (country, name, source) with bilingual reasons and a source link, and the build writes `docs/data-cleanup*.md`.
  If a rule stops matching, the build stops: re-check it rather than just deleting it. GEM projects that are confirmed to be
  different farms but have look-alike names go in `GEM_KEEP` in the same file, and projects in the 2026 pipeline compilation that have
  since stopped go in `PIPE_DROP`.
  After rebuilding the farm layer, run `python3 tools/qa_dups.py`: it lists operating records in the same country with the same or nearly the same name, within 15 km and 10% of capacity (identical stems only for romanised Chinese, Indian and Vietnamese names); verify each pair, then write a `dup()` rule for one farm entered twice or list the pair in `DUP_OK` in the same file (with the reason) when they are different farms, and leave unclear ones open in TODO; `pr-check` uses `--max` to stop new candidates.
  If a GEM project was merged into a curated record that a dup/drop rule later removes, the build stops (otherwise the farm would
  vanish): list it in `GEM_KEEP` if it is a separate farm, or in `ORPHAN_OK` only when another record is confirmed to cover it.
  GEM 放在省或國家中心代用點的營運中風場，由 `tools/fetch_gem_locations.py` 依 GEM 專案頁的鄉鎮／縣文字找到 Wikidata 項目、取其座標（CC0；OSM Nominatim 只當查詢索引，不寫出 OSM 資料；Nominatim 找不到時直接搜尋 Wikidata，所在行政區鏈要含 GEM 寫的縣與省），
  輸出 `data/global/sources/gem_locations.json`，建置時以 `GEM_LOC_RULES` 套用成「概略位置」（仍標 flags 1），清單寫成 `docs/data-locations*.md`；升級 GEM 版本後重跑。
  Operating farms that GEM puts on province- or country-centre placeholders are moved by `tools/fetch_gem_locations.py`: the township/county text of the GEM project
  page is resolved to a Wikidata item and its coordinate (CC0; OSM Nominatim is only the lookup index and no OSM data is written; where Nominatim finds nothing, Wikidata is searched directly and the chain of containing areas must carry the county and province GEM names) into `data/global/sources/gem_locations.json`,
  applied at build time as approximate positions (`GEM_LOC_RULES`, flag 1 kept) and listed in `docs/data-locations*.md`; rerun it after a GEM upgrade.

- 卡片照片寫在 `tools/farm_photos.py`：每張都要人工看過（看得到該風場或里程碑風機的風機，不是地圖、標誌、典禮或遠景），出自該風場自己的 Wikimedia Commons 分類（沒有分類時，檔名或說明要寫明是這座風場），
  授權是 CC0／公有領域／CC BY／CC BY-SA／Attribution；改完跑 `python3 tools/build_photos.py`（檢查名稱、分類與授權，輸出 `data/global/photos.json`；Commons API 限流回 429 時改讀檔案頁），卡片會寫出作者與授權。
  事件只放拍到該事件本身的照片。找候選用 `python3 tools/find_photos.py 名稱 --save 目錄`。照片不存進 repo，網頁直接載入 Commons 縮圖。
  Card photos live in `tools/farm_photos.py`: each one looked at by hand (it shows the farm's or milestone machine's turbines, not a map,
  logo, ceremony or distant view), taken from the farm's own Wikimedia Commons category (or named as that farm in its title or description), under CC0 / public domain / CC BY / CC BY-SA / Attribution.
  Run `python3 tools/build_photos.py` after editing (it checks names, categories and licences and writes `data/global/photos.json`, reading the file pages when the Commons API answers 429); the card
  credits author and licence. Event photos must show the event itself. Photos are not stored in the repo; the page loads Commons thumbnails.

- 卡片的維基百科簡介（`globe.js` 的 `wikiPageOk`、`wikiIsOrg`、`wikiScore`）寧可不放也不放錯：條目的標題或第一句要寫明是風電（只在後面的句子提到的不算）、標題的每個詞都要整個出現在風場或里程碑的名稱裡、編號要一致、陸域與離岸不能相反，事故條目、消歧義頁與公司或製造商的條目不算，幾個條目都通過時取最具體的。改規則時在冒煙測試（`#/global?r=TWN&y=1990` 那一條）加上新的例子，不要為了多配幾筆而放寬。
  The Wikipedia summary on cards (`wikiPageOk`, `wikiIsOrg`, `wikiScore` in `globe.js`) prefers no article to a wrong one: the article's title or first sentence must say it is about wind power (a later mention does not count), every word of its title must appear as a whole word in the farm's or milestone's name, numbers must agree and onshore and offshore must not be opposite; incident articles, disambiguation pages and articles about a company or manufacturer do not count, and of several passing articles the most specific wins. When changing the rules, add cases to the smoke test (the `#/global?r=TWN&y=1990` route) and never loosen them to match more.

- 港口資料 `data/global/ports.json` 是人工整理、每港附出處：座標標在碼頭或港池（`coordNote` 說明是哪裡），「服務過的風場」只列有出處佐證的，
  名稱要與 `wind_farms.json` 完全一致；角色已結束的港口標 `former`；製造基地依查到的產品寫成 `nacelle`／`blade`／`foundation`／`tower`／`cable`（沒有籠統的「製造」角色）。改完跑 `python3 tools/qa_ports.py`（座標要在國界內或離岸 15 km 內；1:50m 國界畫不出的離島港口列在它的 `FAR_OK`）。查不到的港口不要猜，列在 TODO。
  地圖上的港口跟著時間軸出現（`globe.js` 的 `portFrom`：`since` 與它服務過的風場最早在地圖上出現的時間，取較早的；開發中與兩者都查不到的只在最新年份）；改規則時港口清單上方的說明（`portNote`）、「資料來源」與使用說明一起改。
  Ports (`data/global/ports.json`) are curated by hand with sources for every port: coordinates mark the quay or harbour basin
  (`coordNote` says which), "farms" lists only farms a source ties to the port, using exact names from `wind_farms.json`, and ports
  whose role has ended are marked `former`; manufacturing sites are coded by product as `nacelle` / `blade` / `foundation` / `tower` / `cable` (there is no generic "manufacturing" role). Run `python3 tools/qa_ports.py` after editing (coordinates must be inside the country or within 15 km of its coast; island ports the 1:50m borders miss go in its `FAR_OK`). Never guess a port — list missing ones in TODO.
  Ports follow the timeline on the map (`portFrom` in `globe.js`: the earlier of `since` and the first time a farm they served is on the map; ports in development or with neither only at the latest year); update the note above the port list (`portNote`), the sources dialog and the user guide together when the rule changes.

- 離岸風場水下基礎型式：逐場對照表在 `tools/farm_foundations.py`（每列用國別與風場名稱指定一座，名稱與 `wind_farms.json` 完全一致），
  改完跑 `python3 tools/build_foundations.py`，輸出 `data/global/foundations.json` 與 `docs/foundations*.md`。OSPAR 的值不一定是建成的樣子
  （德國的紀錄尤其不可靠）：與 OSPAR 不符或 OSPAR 沒寫明的，一定要附第二來源與中英文說明；OSPAR 只有核准階段設計（authorised 等）的，一定要附施工紀錄；沒有 OSPAR 紀錄的每列都要附出處。浮動式的列一定要有細分型式（單柱式、半潛式、駁船式、張力腳），同一筆含不同型式的機組時改寫中英文說明。以上建置都會檢查；查不到的列在 `EXCLUDED`（卡片會寫出理由）或 TODO，不臆測。
  地圖依結構歸成四組上色（三個色相＋兩個中性色，dataviz 色盲檢查）；新增型式或改色前先重跑色盲檢查。重建風場層後也要重跑一次。
  Offshore foundation types: the per-farm table is `tools/farm_foundations.py` (each row names one farm by country and exact name);
  run `python3 tools/build_foundations.py` after editing to write `data/global/foundations.json` and `docs/foundations*.md`. OSPAR does
  not always describe what was built (German records especially): any row that differs from OSPAR, or where OSPAR gives no specific
  type, needs a second source and a bilingual note; where OSPAR only has a consent-stage design (authorised and so on), a construction
  source is required; rows without an OSPAR record need a source of their own; a floating row needs a floating sub-type (spar, semi-submersible, barge, tension-leg), or a bilingual note when one record holds units of different types. The build checks all of this. Leave unverifiable farms
  in `EXCLUDED` (the farm card shows the reason) or TODO; never guess. The map folds types into four colour groups (three hues plus two neutrals, checked for colour-blind readers); re-run that
  check before adding a type or changing a colour. Re-run the build after rebuilding the farm layer.
- 查證（水下基礎、風場更正）時每個出處都附一段原文，寫成 `[{"farm": ..., "sources": [{"url": ..., "quote": ...}]}]` 的 JSON，
  用 `python3 tools/check_quotes.py 檔案.json` 逐筆核對原文真的在網頁上（中日韓文網頁依編碼比對，PDF 需要 pypdf），只採用 OK 的結果；
  不引用 4C Offshore（付費、禁止轉載）。還沒寫進對照表的查證紀錄放在 `tools/research/`，寫進去之後刪掉。
  找可引用的原文時用 `python3 tools/grab_page.py URL 關鍵字…` 印出含關鍵字的片段（與核對用同一套下載與轉文字），只引用它印出的連續文字；
  搜尋結果的摘要不能當引文。
- 離岸風場尺寸（水深、輪轂高度、葉輪直徑）寫在 `tools/farm_dimensions.py`（每列附出處與中英文說明），由 `tools/build_foundations.py` 一起輸出。
  只採用建成值：核准上限、環評設計值、吊裝或機艙高度、只屬一期或部分機組的值都不用（寫進說明或 TODO）；葉尖高減葉輪半徑推算時兩個數字要在同一段原文、
  基準是海平面。同場不同機型時輪轂高度可寫範圍，葉輪直徑取最大機型。
  When researching (foundation types, farm fixes), give every source a quoted passage in a JSON list of
  `{"farm": ..., "sources": [{"url": ..., "quote": ...}]}` and run `python3 tools/check_quotes.py file.json` to confirm each quote is on
  its page (CJK pages are decoded by their charset; PDFs need pypdf); use only OK results. Never cite 4C Offshore (paid, no
  redistribution). Research notes not yet written into the tables live in `tools/research/`; delete them once they are.
  To find a quotable passage, `python3 tools/grab_page.py URL keyword…` prints the passages around the keywords (same fetching and
  text extraction as the check); quote only a continuous passage it prints. Search-result snippets are never quotes.
- Offshore dimensions (water depth, hub height, rotor diameter) live in `tools/farm_dimensions.py` (each row with sources and bilingual
  notes) and are written out by `tools/build_foundations.py`. Use only as-built values: no consent limits, EIA design values, lifting or
  nacelle heights, or values for only one phase or some units (put them in the note or TODO); a hub height derived as tip height minus
  rotor radius needs both numbers in the same quoted passage, measured from sea level. With mixed turbines, give the hub height as a
  range and the rotor diameter of the largest model.

- 地球儀時間軸上的數字：時間軸的 Y.0 代表 Y 年底，播放、拖滑桿、導覽與選風場都會讓 `S.year` 停在年中。畫面上的統計數字（左上角的累計與國家數、風場層那一行、長條的數字／長度／名次、國家標籤與滑過提示、概況、水下基礎圖例）一律用所示年份 `Math.floor(S.year)` 的年底值，同一年不能出現兩個數字；只有地圖上的風機、風場記號與它們的標籤跟著年內的建造進度（`fAge`、`farmMwAt`）。
  新增讀數時不要把 `S.year` 直接傳給 `valAt`／`capOf`；「營運中風場」用 `farmActive(f, 年)`（不要用 `年 + 0.99`，會多算隔年商轉的風場）。「當年新增」的數字動畫與長條的滑動時間跟著播放速度（`growAddMs`、`--bw`）。改動後跑冒煙測試的 `#/global?r=DNK&y=2010.5&v=split`。
  Figures on the globe's timeline: position Y.0 is the end of year Y, and playing, dragging the slider, the tour and selecting a farm all leave `S.year` mid-year. Statistics on screen (the corner's total and country count, the farm-layer line, the bars' figures, lengths and ranks, country labels and hover tips, the profile, the foundation legend) always use the year-end value of the year shown, `Math.floor(S.year)`, so one year never shows two figures; only the turbines, farm symbols and their labels on the map follow the build-up within the year (`fAge`, `farmMwAt`).
  Never pass `S.year` straight into `valAt` / `capOf` for a new readout; count operating farms with `farmActive(f, year)` (not `year + 0.99`, which adds farms commissioned the year after). The "Added this year" count-up and the bars' glide follow the playback speed (`growAddMs`, `--bw`). Run the smoke route `#/global?r=DNK&y=2010.5&v=split` after changes.

- 地球儀配色（使用者 2026-11-24 決定：深色、淺色白天、漫畫三種都要、可切換）：`globe.js` 的 `GTP` 是 3D 場景的各主題顏色（向量底圖、國界、大氣、風粒子），面板與按鈕的顏色由 `tools/build_globe_themes.py` 從 `globe.css` 換色產生 `assets/css/globe-themes.css`（改了 `globe.css` 就重跑，不要手改輸出；`pr-check` 會檢查）。淺色地形底圖 `relief_light_*.jpg` 由 `tools/build_basemaps.py` 產生。資料用色（陸域／離岸、水下基礎、港口、事件）各主題要另外過色盲與 4.5:1 對比檢查，不交給自動換色。
  深色主題的樣式（使用者 2026-12-10 從三張樣張選「極簡資訊圖為底＋地圖集色調的地形底圖」）：中性墨色面板、不畫邊框、重點色 `--acc` 是白色（不是金色；金色只留給里程碑圖釘與「新／你在這裡」），大數字用 `--gnum` 的細字重，桌機上側欄與卡片貼齊右緣；光暈、記號外環、圖例與角落襯底一律寫成 `rgba(var(--gsurf),a)`（`--gsurf` 是各主題的底色 RGB，淺色與漫畫在 `build_globe_themes.py` 的 `EXTRA` 設成白色），不要寫死深色。蓋在 WebGL 畫布上、可捲動的面板背景要留一點透明（`--gpanel` 的 .97）並加 `isolation:isolate`：完全不透明又沒有 `backdrop-filter` 時，無頭 Chromium 會在別處畫出一塊殘影。深色地形底圖 `relief_*.jpg` 的色調（暖灰陸地、深靛藍海洋）寫在 `tools/build_basemaps.py`。
  3D 場景的光線依配色（`LIT`）：深色是方向光為主；淺色與漫畫的底圖本來就亮，環境光＋太陽光合計不要超過 1.1，否則朝光的一側會曝成白色（3.37 以前就是這樣）。拉近時疊的山影顏色與濃淡在 `SHADE`（深色黑 0.92、淺色石板藍 0.62、漫畫深藍 0.36）。
  洲與全世界視角的「數字圈」（`mergeDots`，3.38 起）把鄰近的港口與事件合成一顆：分組只看地理位置（不看畫面座標，地球轉動時才不會跳），併進去的記號不再另外畫，數字一定等於各種類相加；外圈的四個顏色（港口 `--port`、事故 `--ev-inc`、里程碑 `--ev-ms`、政策 `--ev-pol`，水下基礎圖層的港口 `#8497ab`）改任何一個之前，四色要兩兩過色盲檢查（一般視覺色差 15、色盲 8）。改規則時港口與事件清單上方的說明（`clusNote`）與使用說明一起改。
  Globe colour themes (the owner's decision of 24 Nov 2026: dark, light daytime and comic, all switchable): `GTP` in `globe.js` holds each theme's scene colours (vector basemap, borders, atmosphere, wind particles); panel and button colours are generated from `globe.css` by `tools/build_globe_themes.py` into `assets/css/globe-themes.css` (re-run after editing `globe.css`, never edit the output; `pr-check` checks it). The light relief `relief_light_*.jpg` is built by `tools/build_basemaps.py`. Data colours (onshore/offshore, foundations, ports, events) need their own colour-blind and 4.5:1 contrast check per theme and are not left to the automatic mapping.
  The dark theme's look (chosen by the owner on 10 Dec 2026 from three samples: the minimal infographic with an atlas-tinted relief): neutral ink panels without borders, a white accent `--acc` (not gold; gold stays only on milestone pins and "new / you are here"), light-weight numerals through `--gnum`, and the side panel and card docked to the right edge on desktop; halos, marker rings, legends and the corner scrim are written as `rgba(var(--gsurf),a)` (`--gsurf` is each theme's surface RGB, set to white for light and comic in `EXTRA` in `build_globe_themes.py`), never a hard-coded dark colour. A scrollable panel over the WebGL canvas keeps a slightly translucent background (`--gpanel` at .97) and `isolation:isolate`: fully opaque and without `backdrop-filter`, headless Chromium paints a ghost box elsewhere. The dark relief `relief_*.jpg` tints (warm grey land, deep indigo sea) live in `tools/build_basemaps.py`.
  The scene's lighting follows the theme (`LIT`): mostly directional on dark; the light and comic basemaps are bright already, so ambient + sun must stay at or under 1.1 or the lit side blows out to white (as it did up to 3.37). The colour and strength of the hill shading added at country zoom live in `SHADE` (black 0.92 on dark, slate blue 0.62 on light, navy 0.36 on comic).
  The count bubbles in continent and world views (`mergeDots`, since 3.38) merge nearby ports and events: grouping is by location only (never by screen position, or it would jump while the globe turns), merged markers are not drawn again and the number always equals the sum of the kinds; before changing any of the ring's four colours (ports `--port`, incidents `--ev-inc`, milestones `--ev-ms`, policy `--ev-pol`, and `#8497ab` for ports in the foundation layer), check all pairs for colour blindness (difference of 15 for normal vision, 8 for colour-blind readers). Update the note above the port and event lists (`clusNote`) and the user guide together when the rule changes.

- 地球儀「晨昏線與夜間燈光」（`globe.js` 的 `NIGHT`、`nightPatch`；使用者 2026-12-07 同意）：預設關閉的背景選項，依瀏覽器的現在時間算太陽位置、壓暗夜側底圖並疊上城市燈光 `assets/img/globe/night_2k.jpg`（`tools/build_night_lights.py` 從 NASA Black Marble 2016 產生，公有領域），不隨時間軸變動、不是風電資料；只改底圖材質，風機、記號與標籤不能被壓暗，燈光不能搶過風機。出處列、「資料來源」與使用說明一起改。
  The globe's "Day/night and city lights" (`NIGHT`, `nightPatch` in `globe.js`; approved by the owner on 7 Dec 2026) is an off-by-default background: the sun position comes from the browser's current time, the night side of the basemap is dimmed and city lights from `assets/img/globe/night_2k.jpg` (built by `tools/build_night_lights.py` from NASA's Black Marble 2016, public domain) shine through; it is not tied to the timeline and is not wind data. Only the basemap materials are patched, so turbines, markers and labels are never dimmed and the lights never outshine the turbines. Update the attribution line, the sources dialog and the user guide together.

- 電力供需每日趨勢（`data/archive/grid_daily.json`，台灣即時「數據 › 電力供需」；使用者 2026-12-09 決定要做）：`taipower_wind_scraper.py` 把資料集 19995 每天一筆的淨尖峰供電能力、尖峰負載、備轉容量、備轉容量率與風力發電欄（萬瓩換成 MW）併進存檔——來源有的日子以來源為準、來源拿掉的較早日子留著、內容沒變不寫檔；不要手動改這個檔（要補資料跑 `python3 taipower_wind_scraper.py --grid-daily`）。
  它是每天一筆的官方數字，介面一律寫「不是即時」與資料到哪一天；出處與授權從檔案的 meta 讀，不要寫死。只畫全系統的供需與風力發電欄，不加其他能源別的欄位（多能源別要先問使用者）；風力發電欄是當天尖峰那一小時的平均出力（台電 2025-11-14 在資料集頁面的回覆），介面要寫明，不與本站的即時取樣或 37331 的長期趨勢混排。
  The daily supply-and-demand trend (`data/archive/grid_daily.json`, Taiwan live "Charts › Supply & demand"; the owner asked for it on 9 Dec 2026): `taipower_wind_scraper.py` merges dataset 19995's daily rows (net peak supply capacity, peak load, operating reserve, reserve percentage and the wind column, converted from 萬瓩 to MW) into the archive — the source wins for days it lists, earlier days it has dropped stay, and nothing is written when nothing changed; never edit the file by hand (`python3 taipower_wind_scraper.py --grid-daily` fills it).
  These are official figures, one per day: the UI always says "not live" and shows the last day covered, and reads source and licence from the file's meta. Only system totals and the wind column are drawn — no columns for other energy sources (ask the owner first) — and the wind column is the average output in the hour of the day's peak (Taipower's reply of 14 Nov 2025 on the dataset page): the UI must say so and never mix it with the site's live samples or the 37331 long-term trend.

- 「此刻的風」：`tools/fetch_gfs_wind.py`（排程 `wind-now`，每 6 小時）從 NOAA NOMADS 取 GFS 離地 10 m 的 U、V，寫成 `data/live/wind_now.webp`＋`wind_now.json`；
  檔案要維持小（約 50 KB，每次都會 commit），不要提高解析度或加欄位前先估算 repo 一年的增量。它是此刻的天氣，不隨時間軸變動，圖例要寫出資料時間。
  "Wind now": `tools/fetch_gfs_wind.py` (the 6-hourly `wind-now` schedule) takes GFS 10 m U and V from NOAA NOMADS and writes
  `data/live/wind_now.webp` + `wind_now.json`; keep the file small (about 50 KB, committed every time) and estimate the yearly repo growth
  before raising the resolution or adding fields. It is today's weather, not tied to the timeline, and the legend must show the data time.

- 「海域」圖層（`data/global/offshore_zones.json`）由 `tools/build_offshore_zones.py` 產生：專屬經濟區界線取自 Marine Regions Maritime Boundaries 第 12 版
  （CC BY 4.0，標示 Flanders Marine Institute），只留簡化過的顯示用線、不存原始檔（Marine Regions 請使用者不要在別處提供原始資料下載），介面要寫明界線不具法律效力、
  不代表本站對爭議海域的立場；台灣離岸風電潛力場址取自能源署開放資料 36681（政府資料開放授權條款第 1 版，原始檔在 `data/global/sources/`）。
  潛力場址檔只列頂點、順序不一定沿邊界，每處都要用公告面積核對（先照檔案順序，再試依檔案順序分成兩塊或外框加挖空，最後才試重排），順序無法唯一確定的不畫、理由寫進輸出檔，不要猜。
  各國離岸風電規劃區（同一個圖層）：日本促進區域的點位抄自各區指定的公告，存在 `data/global/sources/jpn_promotion_zones.json`（每點附原文的度分秒，引文以 `check_quotes.py` 核對），
  以「點位連線與陸岸」為界的只畫公告的連線、不自行補海岸線；北海周邊國家（荷蘭、德國、比利時、丹麥、蘇格蘭、挪威）由建置程式從各國官方開放圖層下載（不需帳號），
  授權與標示寫在 `AREA_SOURCES`，網站的圖例與「資料來源」都要列出。英格蘭、威爾斯與北愛爾蘭的 The Crown Estate 授權另有限制（可撤回、不得用於提供類似服務的網站），使用者 2026-10-07 決定不收錄。
  The "Sea zones" layer (`data/global/offshore_zones.json`) is built by `tools/build_offshore_zones.py`: EEZ boundaries from Marine Regions' Maritime Boundaries v12
  (CC BY 4.0, credit Flanders Marine Institute), kept only as simplified display lines with no raw copy (Marine Regions asks users not to offer its data for download
  elsewhere), and the page must say the lines have no legal value and imply no position on disputed areas; Taiwan's offshore wind potential sites from Energy
  Administration open data 36681 (Open Government Data License v1, raw file in `data/global/sources/`). The site file lists vertices in no guaranteed order, so each
  site is checked against its published area (file order first, then two rings in file order — two parts or an outer ring with a hole — and only then a
  reordering); a site whose order cannot be determined uniquely is left out with the reason in the output. Never guess.
  National offshore wind areas share the layer: Japan's promotion zones are transcribed from each designation notice into
  `data/global/sources/jpn_promotion_zones.json` (with the original DMS text, quotes checked with `check_quotes.py`), and zones bounded by "the lines through the
  points and the shore" are drawn as the published lines only, without a self-made coastline; the North Sea countries (Netherlands, Germany, Belgium, Denmark,
  Scotland, Norway) are downloaded by the build from official open layers (no account needed), with licence and credit in `AREA_SOURCES`, all of which the legend
  and the sources dialog must show. England, Wales and Northern Ireland (The Crown Estate, whose licence is revocable and bars sites offering similar services) stay out: the owner decided so on 7 Oct 2026.

- 澳洲、加拿大即時資料：`intl_wind_scraper.py`（排程，只用標準函式庫）讀 `data/live/units.json`；機組對照由
  `tools/build_live_units.py` 產生，人工核對的對照寫在它的 `MANUAL`，並附來源說明。對不到的機組不要猜，留在電網總量。
  各來源的授權標示（AEMO 來源、AESO 與 IESO 的版權聲明）顯示在資料旁，不要刪。
  Australian/Canadian live data: the scheduled `intl_wind_scraper.py` (standard library only) reads `data/live/units.json`,
  built by `tools/build_live_units.py`; hand-checked matches live in its `MANUAL` with their source. Never guess a match —
  leave unmatched units in the grid total. Keep each source's attribution (AEMO source, AESO and IESO copyright notices) next to the data.
- 地球儀「即時資料」圖層依 `intl_realtime.json` 實際有的來源上色（`globe.js` 的 `CVG_PART`、`CVG_BOX`）；只涵蓋部分地區的國家只塗有資料的州或省，
  對照寫在 `tools/build_live_regions.py` 的 `REGIONS`（Natural Earth 1:50m 州省界線，公有領域），改完重跑。新增或拿掉即時來源時三處一起檢查；州省界線是近似範圍，介面要寫明。
  The globe's "Live data" layer colours countries by the sources present in `intl_realtime.json` (`CVG_PART`, `CVG_BOX` in `globe.js`); partly covered countries are
  coloured only in the covered states or provinces listed in `REGIONS` in `tools/build_live_regions.py` (Natural Earth 1:50m, public domain; re-run after editing).
  Check all three when adding or removing a live source; the borders are approximate and the UI must say so.

## 5. 測試 · Testing

- 本機預覽：`python3 -m http.server 8000`，開 `http://localhost:8000/`。
  Local preview: `python3 -m http.server 8000`.
- 用 Playwright（Chromium，參數 `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist`）走過首頁、台灣即時
  （儀表／風場牆／數據／地圖）、全球地球儀、風電知識，桌機與手機寬度都要沒有錯誤。
  Walk through every page with Playwright on desktop and phone widths and check for errors.
- 冒煙測試寫成 `tools/smoke_test.js`（`node tools/smoke_test.js http://localhost:8000/ --standalone`，先開本機預覽並建好兩個單檔版）；GitHub Actions `pr-check`
  （`.github/workflows/pr-check.yml`）在每個 PR 跑它，另外檢查語法、`qa_farms.py --max`（不在國界內的風場不能比已知例外多）、`qa_dups.py --max`（可能重複的風場不能比待查的多）、由程式產生的文件是否已更新，
  以及改到網站時的版本號與兩份 CHANGELOG（`tools/check_version.py`）。新增合理的座標例外時把 workflow 裡的 `--max` 一起調高。
  The smoke test is `tools/smoke_test.js`; the `pr-check` workflow runs it on every PR together with syntax checks, `qa_farms.py --max` (no more farms outside their
  country than the known exceptions), `qa_dups.py --max` (no more possibly duplicated farms than the open ones), a check that generated documents are up to date, and the version/changelog check (`tools/check_version.py`) when the site changes.
- 冒煙測試另含：axe-core 無障礙檢查（WCAG 2.1 A／AA 與最佳做法，每一頁；首頁、台灣即時、風電知識、排程狀態與風電實驗室第 1 關再以淺色模式查對比；本機先 `npm install axe-core`，沒裝會略過並提示）、
  鍵盤檢查（首頁前 14 個 Tab 停點要看得到、有焦點框，第一個是「跳到主要內容」）、減少動態效果（`prefers-reduced-motion` 下不能有 CSS 動畫在跑）與效能預算
  （`tools/perf_budget.json`：各頁以全新分頁打開時的同源傳輸量上限，未壓縮、桌機；要提高時在 PR 說明原因，不要為了過關直接調高）。
  新的互動元件要有可見的焦點樣式與可讀出的名稱（圖示按鈕加 `aria-label`）；淺色模式的新顏色要過 4.5:1；頁面用圖表的 SVG 若含可聚焦元素用 `role="group"`。
  Lighthouse 不在每個 PR 跑（分數會浮動）：手動執行 `.github/workflows/lighthouse.yml`（對上線網站，報告在 Artifacts、分數在工作摘要）。
  The smoke test also runs axe-core (WCAG 2.1 A/AA and best-practice rules on every page; Home, Taiwan live, Learn, the status page and Wind Lab level 1 again in light mode for contrast;
  `npm install axe-core` locally, skipped with a notice when missing), a keyboard check (the first 14 Tab stops on Home visible with a focus ring, the first being "Skip to content"),
  a reduced-motion check (no CSS animation running under `prefers-reduced-motion`) and the performance budget (`tools/perf_budget.json`: the same-origin bytes each page may load in a
  fresh tab, uncompressed, desktop; raise a figure only on purpose, with the reason in the PR). New controls need a visible focus style and a readable name (`aria-label` on icon buttons),
  new light-mode colours must pass 4.5:1, and a chart SVG that holds a focusable element uses `role="group"`. Lighthouse is not run on every PR (scores drift): run `.github/workflows/lighthouse.yml`
  by hand against the deployed site (reports in the artifacts, scores in the job summary).
- 排程狀態頁 `#/status`（`assets/js/status.js`）從網站自己的即時檔讀各來源的資料時間、從 GitHub 公開 API 讀各排程最近一次的結果；新增或拿掉排程、即時來源時，把它的預期週期（`JOBS`、`dataRows`）一起改，DEPLOY 的「維護」以這一頁為主。
  The status page `#/status` (`assets/js/status.js`) reads each source's data time from the site's own live files and the latest run of every schedule from GitHub's public API; when a schedule
  or live source is added or removed, update its expected cadence there too (`JOBS`, `dataRows`); "Maintenance" in DEPLOY points to this page.
- 單檔版以 `file://` 開啟，連網與離線（封鎖所有 http/https 請求）各測一次：離線時即時資料應標示「離線快照」。
  Open the single-file copy over `file://` both online and offline; offline, the live data must be labelled as an offline snapshot.

## 6. 範疇 · Scope

- 網站聚焦風電。擴展成多能源別、改變部署方式或加入需要帳號／金鑰的資料源等決定，動工前先問使用者。
  The site is about wind power. Ask the owner before widening the scope (other energy sources, a different
  deployment, data sources that need accounts or API keys).
- 觀察報告的產生程式在 `tools/report/`（說明見其 README）：數字一律由 `analysis.py` 從資料計算、外部機構的數字只用 `outlook_quotes.json` 核對過的原文；中英兩版（`text_zh.py`／`text_en.py`，鍵相同，改文字時兩檔一起改；使用者 2026-10-21 選定年報雜誌風格、A4 直式）；成品在 `report/`，不進 git，由手動執行的 `build-report`（`.github/workflows/report.yml`）重建後上傳到 GitHub Release「report」。
  The observation report builder is `tools/report/` (see its README): figures come from `analysis.py`, outside figures only from the checked quotes in `outlook_quotes.json`; Chinese and English editions (`text_zh.py` / `text_en.py`, same keys, change both together; the owner chose the magazine style, A4 portrait, on 21 Oct 2026); the output in `report/` stays out of git and is published by the manual `build-report` workflow to the GitHub Release tagged `report`.
- 宣傳影片的製作程式在 `tools/promo/`（說明見其 README）：目前影片不寫「開源」、不放網址（使用者 2026-10 的決定）；展覽用的主題導覽影片可在結尾放網站的 QR code（使用者 2026-11-16 同意），事件片不放製作日前三年內的事件、各國都可、不刻意放台灣；成品與中間檔不進 git。
  The promo video tooling lives in `tools/promo/` (see its README): for now the video does not say "open source" and shows no URL (the owner's
  decision, Oct 2026); the themed exhibition videos may end with a QR code to the site (approved 16 Nov 2026), and the events video leaves out events from the three years before production, covering all countries without singling out Taiwan; the videos and intermediate files stay out of git.

## 7. 版本 · Versioning

- 版本號只寫在 `assets/js/core.js` 的 `WW.VERSION`（語意化版本 主版.次版.修訂）；頁尾、「關於本站」、地球儀出處列與「資料來源」視窗
  都從這裡讀（HTML 用 `data-ver`），不要在別處寫死版本號。
  The version lives only in `WW.VERSION` in `assets/js/core.js` (semantic versioning); the footer, "About this site", the
  globe's attribution line and sources dialog read it (`data-ver` in HTML). Never hard-code it anywhere else.
- 每個改到網站的 PR 都要更新版本號，並在 `CHANGELOG.md` 與 `CHANGELOG.en.md` 最上面各加一段（同一個 commit，日期用台灣時間）。
  全面改版加主版號；新功能、新頁面、新圖層或新資料來源加次版號；修正、文字、小幅顯示調整與資料更正加修訂號。
  Every PR that changes the site bumps the version and adds an entry at the top of both changelogs in the same commit
  (dates in Taiwan time): MAJOR for a redesign, MINOR for new features, pages, layers or data sources, PATCH for fixes,
  wording, small display changes and data corrections.
- 排程更新的即時資料與機器人重建的單檔版不改版號。`tools/build_standalone.py` 會檢查兩份 CHANGELOG 都有目前版本，沒有就中止。
  Scheduled live-data commits and the bot's single-file rebuilds do not change the version. The single-file build stops if
  either changelog lacks the current version.

## 8. 接續工作 · Picking up work

- 進行中的工作、交接事項與下一步寫在 `TODO.md` 最上面的「進行中」段落（英文版 `TODO.en.md`）；開新的工作階段時先讀那裡。
  工作告一段落時更新那一段，完成的項目移到各主題的清單。
  Work in progress, hand-off notes and next steps are in the "In progress" section at the top of `TODO.en.md` (Chinese: `TODO.md`);
  read it first in a new session, and update it when you stop, moving finished items to their topic lists.
