# 宣傳影片：全球風電 3D 地球儀

[English](./README.en.md) ｜ 中文（本頁）

2026 年 10 月製作的約 3 分鐘介紹影片（中文版與英文版，1920×1080、30 fps）的製作程式。
成品約 70 MB（分享版約 27 MB），不放進 git；需要時用這裡的程式重做。

## 內容規則

- 目前不寫「開源」、不放網址（使用者 2026 年 10 月的決定，之後可能另有安排）。
- 展覽用的主題導覽影片（離岸風電從海床到海面、港口與供應鏈、事件與教訓、關鍵風場與里程碑、台灣、地球儀導覽；中英文各一版）可在結尾放網站的 QR code（使用者 2026 年 11 月 16 日同意）；事件片不放製作日前三年內的事件，各國都可，不刻意放台灣。
- 字卡上的數字（國家數、風場數、風機數、事件數、里程碑數等）是製作當時的。重做前先對照網站，
  更新 `capture.py` 的字卡（`SCENES` 與 `CAP_EN`）和 `make_scenes.py`、`make_scenes_en.py` 的內容。
- 背景音樂用 intro-video 技能的預設曲，不放進 repo。

## 需要的工具

- Python 3、Playwright（Chromium）、ffmpeg。
- intro-video 技能：提供場景模板、虛擬時鐘、渲染與合成程式。設環境變數 `INTRO_VIDEO_DIR` 指到技能的資料夾，
  或放在 `~/.claude/skills/` 或 `~/.claude/plugins/` 底下讓 `skill_path.py` 自動找到（`.trash` 裡的舊版不算）。
- 選用的環境變數：`PROMO_BASE`（要錄製的網站，預設 `http://localhost:8765/`）、`CHROMIUM_PATH`（不設就用 Playwright 內建的 Chromium）。

## 檔案

| 檔案 | 用途 |
|---|---|
| `capture.py` | 地球儀實機錄製（12 段）：在網站上用虛擬時鐘逐格擷取畫面、疊上字卡，輸出 `work/`（英文版 `work_en/`）；頁面讀到的日期時間是錄製當下的真實時間，畫面上的「N 分鐘前」才是真的 |
| `hero.py` | 開場與結尾的滿版主視覺 `assets/hero_globe.png` |
| `make_scenes.py`、`make_scenes_en.py` | 6 個設計景（開場、為什麼、核心主張、規模、隨手帶走、結尾）的 HTML |
| `storyboard.json`、`storyboard_en.json` | 整支影片 18 景的順序、長度與轉場 |
| `storyboard_design.json`、`storyboard_design_en.json` | 只含 6 個設計景，給渲染程式用 |
| `skill_path.py` | 尋找 intro-video 技能的位置 |
| `themes.py` | 主題導覽影片（展覽用，見下面「主題導覽影片」）：每個主題的錄製段落、開場與結尾字卡（含 QR code）與合成 |
| `history_film.py` | 風電里程碑動畫的展覽版：每章結尾接 4 秒地球儀實機畫面、片尾接 QR code（見下面「風電里程碑動畫」） |

## 步驟

```bash
# 1. 在 repo 根目錄開本機預覽（capture.py 預設錄這裡）
python3 -m http.server 8765 &

# 2. 主視覺、地球儀實機畫面、設計景
cd tools/promo
S=$(python3 -c "from skill_path import intro_video_dir; print(intro_video_dir())")/scripts
python3 hero.py
python3 capture.py                    # 英文版加 --lang en；只錄一段：--only s05_taiwan；先看幾格：--preview
python3 make_scenes.py && python3 make_scenes_en.py
python3 $S/render_scenes.py storyboard_design.json --workdir work           # 英文版：storyboard_design_en.json --workdir work_en

# 3. 合成（加預設背景音樂）
python3 $S/assemble_video.py storyboard.json --workdir work --out windfarmTaiwan_globe_promo.mp4 --music default
python3 $S/assemble_video.py storyboard_en.json --workdir work_en --out windfarmTaiwan_globe_promo_en.mp4 --music default

# 4. 分享版（約 27 MB：兩階段編碼，影像 1,150 kbps）
ffmpeg -y -i windfarmTaiwan_globe_promo.mp4 -c:v libx264 -preset slow -b:v 1150k -pass 1 -passlogfile zh -an -f null /dev/null
ffmpeg -y -i windfarmTaiwan_globe_promo.mp4 -c:v libx264 -preset slow -b:v 1150k -pass 2 -passlogfile zh \
  -c:a aac -b:a 96k -movflags +faststart windfarmTaiwan_globe_promo_share.mp4
```

地球儀實機錄製是用 SwiftShader 軟體繪圖逐格截圖，每段約 5–12 分鐘，12 段約 1.5 小時。
每段錄完會在 `work/check_<段名>.png` 留一張接近結尾的畫面，方便檢查字卡與畫面有沒有重疊。
中間檔（`work*/`、`assets/`、產生的 `s*.html`）與成品都列在 `.gitignore`，不會進 git。

## 主題導覽影片（展覽用）

使用者 2026-11-16 核准 5 支、每支中英文各一版、60–90 秒：①離岸風電：從海床到海面 ②港口與供應鏈 ③事件與教訓 ④關鍵風場與里程碑 ⑤台灣。
每週排程依序做一支；完成的主題寫在 `themes.py` 的 `THEMES`。2026-12-11 使用者另要一支 90 秒的「地球儀導覽」（⑥，一次走過地球儀的主要功能）。

- 不配旁白；字卡比介紹影片大；開場與結尾都從同一個深色背景淡入淡出，可以循環播放。
- 結尾字卡放網站的 QR code（`qrcode` 套件產生 SVG，不需要 Pillow，指向 `https://dofliu.github.io/windfarmTaiwan/`）。
- 字卡不寫會過期的數字；一定要寫時從網站資料當場算，不寫死。船隻畫面一律寫明「示意、不是即時船位、大小不是實際比例」。
- 事件片不放製作日前三年內的事件，各國都可，不刻意放台灣：`themes.py` 的 `EV_Y` 把時間軸固定在那之前的年份（事件以整年篩選），字卡只寫事件摘要裡有的內容。
- 里程碑片只用 `wind_global.json` 的里程碑（名稱完全一致），字卡只寫各筆說明裡有的年份、容量與葉輪直徑。
- 段落可加 `ls`：開頁前寫進瀏覽器的圖層開關（例：港口片用 `QUIET` 關掉事件與船隻），網址參數管不到的圖層用這個。
- 段落可加 `pos` 決定字卡位置：預設在上方置中，`'bl'` 左下，`'b'` 下方置中（留出底部的出處列），`'l'` 左側（世界視角用，不擋地球與播放時間軸時上方的里程碑字幕）；標題與副標在任何位置都可用 `\n` 分行。`pad=[左, 右]` 是置中範圍的左右邊界（`'l'` 時 `pad[0]` 是最大寬度）：右側有卡片或側欄時用它把字卡移到地圖中央。`zoom`（例：`.85`）把整張字卡縮小。
- 鏡頭用 `fly(經度, 緯度, 高度, 秒數)` 移動（網站自己的飛行動畫，比滾輪平順；高度不給就維持目前高度）。卡片的維基百科簡介要連得上維基百科才有：錄製環境連不上或被限流（HTTP 429）時，卡片下方會出現「目前無法連線維基百科」那一行，內容短的卡片（里程碑、Vindeby 這類小風場）整行都看得到，所以不要停在這種卡片上——里程碑改用播放時間軸時自動出現的字幕，故事導覽用 `tour(名稱, 跳過幾站)` 從內容較長的站開始。2026-12-16 起錄製時會把那一行藏起來（`capture.py` 的字卡程式：那是錄製環境造成的，不是訪客平常看到的樣子），連得上時簡介照常顯示；被限流時卡片只是少了簡介，短卡片還是會顯得空。
- 錄製時頁面的日期時間是真實時間（動畫仍用虛擬時鐘），所以「各地此刻的風電出力」的「N 分鐘前」與即時資料的新舊都照實顯示；即時資料太舊時先更新（`git pull`，或依下一點在本機抓一次）再錄。
- 實景視角的段落（`o4_sea`、`p5_sail`、`t4_sea`、`g3_sea`）加 `**SV` 並用 `sv(按「船上」的時間, 開始環顧, 環顧秒數, 度數, 按「機艙頂」的時間)` 排動作：俯瞰開場→船上→在畫面上拖曳環顧（`capture.py` 的 `look()`，用真的滑鼠拖曳，正的度數往右看）→機艙頂。`SV` 的 `ready` 讓錄製等到影像與地形都載完才開始（最多等 120 秒），`info` 在錄完那一行印出地面狀態：`"ground":"ok"` 才算數，`"flat"` 表示高程沒載到、要重錄；`"real":true` 表示風機在實際機位（字卡寫「實際機位」的前提）。字卡放右下（`pos='b', pad=[1090, 90], zoom=.85`，中文標題一行、英文標題最多兩行）：不擋底部中央的移動鍵、左下的小地圖、右下的指北針與出處列，也不擋甲板高度時地平線上的塔底。往哪邊轉、轉幾度是逐場看過的（往風場裡面轉，身旁那部風機留在畫面裡）；換風場或進場站變了，先用 `--preview` 看（`pv=[秒…]` 指定預覽要截的時間點）。
- 段落可加 `route`：錄地球儀以外的頁面（例：台灣片的 `live/dash`）。即時畫面只在台電資料是新的時候錄；排程 `scrape.yml` 停著時，先在本機跑一次 `python3 taipower_wind_scraper.py`，錄完用 `git checkout` 還原 `wind_realtime.json`、`wind_history.json`、`grid_status.json`、`data/archive/`，不要提交。

| 主題 | `THEMES` 鍵 | 段落 | 狀態 |
|---|---|---|---|
| ① 離岸風電：從海床到海面 | `offshore` | 開場字卡、水下基礎上色（歐洲→Gemini）、按比例剖面（Hywind Scotland）、浮動式故事導覽、實景視角（Hornsea Two：俯瞰→船上拖曳環顧→機艙頂）、船隻示意（Hornsea Two）、QR code 結尾 | 2026-11-16 完成；2026-12-16 全片重錄（實景視角改版） |
| ② 港口與供應鏈 | `ports` | 開場字卡、歐洲港口總覽、組裝出港港口與服務過的風場弧線（埃斯比約）、港邊製造（庫克斯港機艙廠→勒哈佛葉片與機艙廠）、亞洲（福清江陰產業園→台中港）、實景視角（Horns Rev 3：俯瞰→船上拖曳環顧→機艙頂）、QR code 結尾 | 2026-11-17 完成；2026-12-16 全片重錄（實景視角改版） |
| ③ 事件與教訓 | `events` | 開場字卡、歐洲事件清單（篩選「事故／故障」）、颱風（宮古島 2003→和歌山 2018）、機艙火災（Ardrossan 2011→密西根 2019）、海上基礎失效（Robin Rigg 2010→Nysted 2022）、電網擾動（南澳 2016→英國 2019）、QR code 結尾；時間軸固定在 2022 年（`EV_Y`），地圖與清單都看不到之後的事件 | 2026-11-17 完成 |
| ④ 關鍵風場與里程碑 | `milestones` | 開場字卡、播放時間軸看里程碑出現（1980 起）、先驅（克里夫蘭 Brush 1888→Gedser 1957）、陸上風場（Altamont Pass 1981→達坂城 1997）、走向海上（Vindeby 1991→London Array 2013）、巨型風機（Østerild V236 2023→海南明陽 18–20 MW 2024）、QR code 結尾；字卡只寫里程碑說明裡有的內容，東方 26 MW 地點待查證先不用 | 2026-11-18 完成 |
| ⑤ 台灣 | `taiwan` | 開場字卡、台灣離岸之路導覽（`tour=tw`：海洋風電 2017 示範機→2019 二期）、大型風場（大彰化 1&2a→允能）、台中港與服務過的風場弧線、實景視角（海能風電：俯瞰→船上拖曳環顧→機艙頂）、台灣即時（儀表→風場牆）、QR code 結尾；字卡不寫數字（即時數字在畫面上、附資料時間） | 2026-11-19 完成；2026-12-16 全片重錄（實景視角改版） |
| ⑥ 地球儀導覽（90 秒） | `globe` | 開場字卡、播放時間軸（1980 起，鏡頭從美國經歐洲到亞洲，上方是里程碑字幕）、台灣的風場清單與卡片（大彰化 1&2a→下一筆允能）、實景視角（允能：俯瞰→船上拖曳環顧→機艙頂）、水下基礎上色（北海）與按比例剖面（Hywind Scotland）、故事導覽（`tour=eu` 第 2、3 站：Middelgrunden 2000→Horns Rev 1 2002）、港口與服務過的風場弧線（埃斯比約，鏡頭停在德國灣）、風電占比上色＋國家比較（台灣、丹麥、德國）→實測發電表現（台灣）、此刻的風、QR code 結尾；八段加總 81.4 秒，連字卡與轉場剛好 90 秒；字卡不寫數字，事件與船隻圖層全程關閉 | 2026-12-11 完成；2026-12-16 全片重錄（實景視角改版，長度不變） |

**2026-12-16 重錄**：實景視角在 v3.34.0–v3.36.0 改成街景式（不再從港口出發；地面是衛星影像貼在地形上，風機、天空與影子重畫）之後，含實景視角的四支（①②⑤⑥）用 v3.36.0 的網站重錄：四支都是全片重錄（其他段落也換成現在的畫面，例如卡片上名稱正下方的實景視角入口按鈕）；開場與結尾字卡的設計沒變，⑥ 沿用 12 月 11 日做的字卡。實景視角的四段錄完時 `info` 都是 `"ground":"ok"`、`"real":true`（Hornsea Two、Horns Rev 3、海能、允能都畫在實際機位）。片長：① 71.4 秒、② 69.4 秒、⑤ 75.4 秒、⑥ 90.0 秒。③④ 沒有實景視角，仍是 11 月的版本。

```bash
python3 -m http.server 8765 &                            # repo 根目錄
cd tools/promo
python3 themes.py offshore --preview                     # 先看每段 5 格（work_t_offshore/pv_*.png）
python3 themes.py offshore                               # 錄製＋字卡＋合成 → theme_offshore.mp4、theme_offshore_share.mp4
python3 themes.py offshore --lang en                     # 英文版 → theme_offshore_en.mp4
python3 themes.py offshore --only o4_sea                 # 只重錄一段；再用 --cards、--assemble 只做字卡或合成
```

錄製用 SwiftShader 軟體繪圖：一般段落每段約 3–7 分鐘；實景視角每格約 4 秒，一段 11–14 秒的約 25–30 分鐘。一部 Chromium 只用一個核心，可以同時錄好幾段（`--only` 分開跑）：2026-12-16 在四核心的機器上同時錄四段，四支全片、中英文共 46 段，約 1 小時 50 分。`--preview` 每三格只畫一格，先看動作與字卡位置用。

## 風電里程碑動畫（展覽用，試作）

使用者 2026-11-17 看過試作後要「英文版、接上地球儀」。動畫本身用 history-timeline-film 技能做：10 章（1887 布萊斯布帆風車 → 2025 年 26 MW 級風機），每章一種該時代的畫風，配樂由瀏覽器合成；章節的事實取自本站查證過的事件與里程碑（新增的引文以 `check_quotes.py` 核對）。

- 原始檔收在 `history/`（中文專案，含技能的動畫引擎、10 個場景、`research/fact-sheet.md` 事實表）與 `history/en/`（英文版只有 12 個檔不同：章節文字、設定、事實表、字形表與 8 個場景）；`history/README.md` 與 `SCENE_GUIDE.md` 是引擎範本自帶的英文說明。`python3 history_film.py setup [--lang en]` 還原出可渲染的專案（並裝 esbuild）。
- 專案：`work_t_history/`（中文）與 `work_t_history_en/`（英文），都不進 git；改場景時改 `history/`（英文改 `history/en/`）再重新 setup，或在專案裡改完複製回來；在專案裡用技能的 `check_film.mjs` 檢查，`tools/render-audio.mjs`＋`tools/render.mjs --audio out/soundtrack.wav --jpeg --out out/film_zh.mp4`（英文 `film_en.mp4`）渲染。
- 展覽版：`history_film.py globe [--lang en]` 錄 10 段地球儀片段（開該章的里程碑或事件卡片），`history_film.py assemble [--lang en]` 把片段插在每章之後（配樂重複該章最後 2 小節，節拍不亂），片尾接 6 秒 QR code（用片頭的風鈴聲淡出，可循環），輸出 `history_milestones_globe_zh.mp4`／`_en.mp4` 與分享版。
- 1887 年與 26 MW 級風機兩章開事件卡片：事件沒有座標，且 26 MW 里程碑的點位（福建）與事件（山東東營）不一致，待查證。
