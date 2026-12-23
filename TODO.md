# 待辦 · TODO

[English](./TODO.en.md) ｜ 中文（本頁）

具體可執行的任務清單。背景、評估理由與分階段規劃見 [ROADMAP.md](./ROADMAP.md)。

## 進行中（2026-12-24 交接：使用者選了上次列的兩件事（洲視角的小點合併、淺色與漫畫配色的山影強度），**v3.38.0 完成**（分支 `claude/peaceful-bardeen-sor9sd` 的 PR，等使用者合併）：① 數字圈（`globe.js` 的 `mergeDots`、`clusEl`、`clusArcs`、`tipClus`，容器 `#g-clus`，樣式 `.cmk`）：鏡頭高於 60，或洲／全世界視角高於 8（`MID_ALT`）時，把時間軸上已出現、在範圍內的港口與事件依地理位置分組——分組距離是畫面中心 40 px（`CLUS_PX`）對應的地面長度、取 √2 的級距，依固定順序（先港口後事件）逐一併進最近的一組，所以結果只跟縮放級距有關，地球轉動或拖曳時不會跳；每一格再把畫面上會相碰的數字圈併給先放的那一顆（`host`，數字相加，不會有記號默默消失）。選取中的港口／事件與播放時剛發生的事件（`evRecent`）不併入；故事導覽進行中與長條檢視不畫；國家視角（鏡頭 8–60）維持原本的小圓點與港口名稱。名稱標籤把數字圈當成「盡量讓開」的障礙，讓不開才蓋上去（被蓋的加 `.cov` 隱藏）；點一下飛到那一組約占畫面四成的高度；PNG 匯出照畫；鍵盤不停在數字圈上（`tabIndex = -1`，鍵盤改用「港口」「事件」分頁的清單）。② 事故色 `--ev-inc` 由 `#ff6b7a` 改成 `#f04271`（與港口的橘色在外圈上分不開；檢查數字在 CHANGELOG），水下基礎圖層的港口那一段用 `#8497ab`，淺色與漫畫的事故圖示改深色字。色盲檢查用的是自己寫的腳本（Machado 2009 矩陣、OKLab 色差、WCAG 對比）：dataviz 技能附的驗證程式這次不在磁碟上。③ 3D 場景的光線依配色（`LIT`）：淺色與漫畫改成接近均勻的光（以前朝光的一側曝成白色），深色不變。④ 山影的顏色與濃淡（`SHADE`）：淺色石板藍 0.62、漫畫 0.36（拿掉了 `drawPatch` 裡漫畫平塗的提早返回）、深色不變。冒煙測試新增 `#/global?r=C:Europe&y=2026&layer=both&flow=0`（同一個分頁走完前面各條後圖層與抽屜會留著，所以網址把水下基礎與「此刻的風」關掉、手機先收起抽屜；數字圈的總數、不重複畫、提示、點一下拉近、國家視角沒有數字圈），並在淺色與漫畫那兩條檢查光線；`WW.globe.api().dots()`／`light()` 給測試用。規則寫進 CLAUDE.md 第 4 節「地球儀配色」。**看到、沒有改的**：漫畫的山影只在拉近到國家大小（載得到 Esri 圖磚）時才有，全球與洲的視角仍是平塗；風機與其他 3D 物件在淺色與漫畫裡也跟著改成均勻的光，截圖看起來正常、沒有逐一細看。**等使用者**：在實際的電腦與手機上看數字圈與三種配色的光線（只在無頭 Chromium 的軟體繪圖看過）；四支重錄的影片與實景視角的實機試用仍等回覆。以下是 2026-12-20 的交接（v3.37.0，PR #216，2026-12-21 已合併）：使用者說「繼續把地球儀的內容美化加強」，v3.37.0 做了四件事：① 拉近到國家大小時的地形細節：細節貼圖（`updatePatch`）改依畫面實際看到的範圍（`footprint`：從 `camera` 打 5 × 5 條射線到地球或平面）決定中心與大小，邊緣用 `featherTex` 淡出；`TILE_SPAN` 60°、第 5 級起就疊 Esri 圖磚，地形底圖的山影圖磚先轉成陰影遮罩（`shadeMask`），不再只是乘上去；放大的全球底圖先模糊（`g.filter`）去掉 JPEG 方塊；深色的陸地提亮改成暖灰。② 桌機的畫面中心（`viewOffTarget`、`stepViewOff`，`camera.setViewOffset`）：右緣貼齊的側欄或卡片寬的一半往左，左上角 `#g-hud` 以上限 380 px 的一半往右抵，`farmView` 扣掉同一段。③ 分割檢視在桌機自動收起側欄（`S.splitFold`；使用者自己按「＋／–」後不再自動展開），出處列的排版（`layAttr`）多了側欄收起時的 `.gfree`，提示與出處列不再疊在一起。④ 國家比較的曲線圖（`cmpLine`）尾端直接標國名、viewBox 跟著容器寬。在手機 390、平板 1024、1280、1440 寬截圖看過，冒煙測試通過。當時列的兩件「還可以接著做的」（洲視角的小圓點合併、淺色與漫畫的山影強度）已在 v3.38.0 做完。以下是 2026-12-16 的交接：地球儀「實景視角」改成街景式的三個 PR 都做完了（v3.34.0 操作與站點、v3.35.0 地形與地面、v3.36.0 風機與天空；v3.34.1、v3.35.0、v3.36.0 在 PR #214，2026-12-16 已合併）；合併後使用者說「開始重錄四支影片」，含實景視角的四支主題導覽影片已用 v3.36.0 重錄、交給使用者（見下面「還沒做、要記得的」①），等使用者看過。經過：使用者看過樣張後說「開始做第一個 PR」——分三個 PR（使用者 2026-12-15 的決定：用本站自己算出來的畫面、不嵌 Google 街景，有實際機位就用實際機位、沒有就用示意排列，從港口出發的飛行拿掉）。**第 1 個 PR 完成：v3.34.0（操作與站點、拿掉港口出發）**——`assets/js/scene.js` 重寫了鏡頭與操作，畫面本身還是原來的（平的衛星影像、Natural Earth 海岸線以外的海面、簡單的天空與風機）：每部風機旁一個站點（取 6 個最近的鄰機；站點放在背對最近鄰機、偏向太陽的那一側，離塔是 `OFF = max(海上 200／陸域 90 m, 1.25 × 葉尖高)` 的 0.55–1 倍（機距小時近一些）；連到方向相差 55° 以上、最多 4 個鄰站，不連通的幾群再用最近的兩站接起來，所以每一站都走得到；進場站是太陽那一側最外面的風機）；拖曳環顧、滾輪或兩指縮放（改視野角 18–88°，人不動）、畫面下方的導航盤（HTML 按鈕，方向相差 28° 內只留較近的一個）、點風機前進、鍵盤（← → ↑、PageDown／PageUp、+ −、Esc；場景開著時地球儀自己的單鍵快捷鍵不會作用在後面的地球儀上）；四種視角 `eye`／`base`／`nac`／`obl`（船上或地面、塔底仰望、機艙頂、俯瞰）、小地圖、羅盤、位置標籤；網址 `svp=站點,視角,朝向,仰角`（站點從 1 起算、0 是進場站），「複製連結」會帶上；陸域風場走到站點後另載入 ±330 m、最高第 19 級的影像（遇到「尚無影像」的灰色圖磚逐級退回）；說明預設收合；`WW.scene.view()`／`go()` 給冒煙測試用。**v3.34.1（2026-12-16，使用者看過第 1 個 PR 後說的兩件事）**：「街景不用留」——陸域風場的「Google 街景 ↗」連結拿掉了（`scene.js`、`globe.css`、冒煙測試、CLAUDE.md、使用說明）；「要捲到卡片最下面才看得到連結，不直觀」——入口按鈕（`.fscene`）從卡片最底的動作列移到名稱正下方、改成實心的醒目按鈕（`globe.css` 的 `.fgo`／`.fscene`），手機抽屜半開時就看得到。**第 2 個 PR 完成：v3.35.0（地形與地面；使用者 2026-12-16 說「開始第2個PR」）**——`scene.js` 的地面改成衛星影像貼在地形高程上：打開時由瀏覽器取 Terrain Tiles 的 terrarium 圖磚（`DEM`；遠景 ±28–60 km、最高第 11 級，風場範圍 `fineSpan = min(站點範圍 + 600 m, 風場半徑 + 1.5 km)`、最高第 13 級，各最多 16 張），`demGrid` 取樣成格網，`rawH` 在細格網外緣 400 m 內混到遠格網；地面是一張以站點為中心、中間密外圍疏的格網（300 × 300，±28 km），走到新站點時重建；陸域以風場中心的地面為 0（`h0`），風機、站點與眼睛都放在地面上，位置標籤寫「地面海拔約 N m」；四層影像（遠景、風場、站點 ±2.6 km、站點 ±330 m）在 shader 裡依世界座標取樣，近處加示意的細紋與起伏感；海面切成 128 × 128 格、海面下的地面下沉 4 m（否則深度精度不夠，不同解析度畫出不同結果）。**海面規則（`waterMask`，與原型不同；改之前先讀 CLAUDE.md 第 4 節那一條）**：原型的「有水深，或整片剛好 0 而且完全平坦」會把海平面以下的陸地畫成海——荷蘭 Westereems 32 部、Krammer 15 部陸域風機落在海裡。抽查 46 處的圖磚後看到：海不是剛好 0 而且平坦（SRTM／GMTED 區：台灣、日本、韓國、美國、中國、法國），就是平滑的水深（歐洲周邊，含整數值的平台）；圩田與裏海沿岸的低地在像素尺度上是粗糙的（二階差分的中位數 ≥ 0.1 m），裏海水面讀起來是平的 −27 m；有些圖磚有接縫的假值（彰化外海 120°E 一線）。現在的規則：`demSmooth` 數每個像素周圍 5 × 5 裡有幾個「像海」（不高於 0.3 m，兩個方向的二階差分都小於 0.03 m），15 個以上或深於 40 m 才是候選；低而粗糙、從陸地走得到的格子留給陸地（圩田、潮間帶），走不到的補成海（接縫假值、階梯狀的水深）；再要求寬 160 m 以上、連到外海（遠格網從 Natural Earth 海岸線外 1 km 以上的格子開始，細格網從遠遮罩判定為海的地方開始）、不在海岸線以內超過 2 km、不在陸域風機**實際機位** 70 m 內（示意排列的位置不算，否則海裡會冒出假島），岸邊 70 m 淡入。陸域風場的示意排列有風機落在畫出的海面上時（台中的大安大甲 44 部裡 14 部，觀音、新出雲、Balaoi & Caunayan 也是），`shiftOffWater` 把整組平移到最近、沒有風機落在海面上的位置（優先往內陸，最多風場半徑的 1.5 倍、至少可到 1.8 km），說明寫出移了多少。載不到高程時地面是平的、海上場景退回 Natural Earth 海岸線（`coastMask`），說明提示（`noteFail`）。出處：出處列寫這一幅實際用到的來源（圖磚的 `x-amz-meta-x-imagery-sources` 標頭 → `demCredit` 的短名；認不得的寫「等」），完整原文在說明、地球儀「資料來源」、風電知識「資料來源與方法」與 README；出處列改成可換行，`fitCredit()` 量出它的高度（`--crh`），說明、小地圖、羅盤與導航盤跟著往上讓。`WW.scene.view().ground` 給冒煙測試用（狀態、海拔、眼睛離地高度、海面面積、落在海面上的風機與站點數、平移距離、來源、格距、建立格網與遮罩的毫秒數）。**驗證過的**：91 座風場（34 離岸、57 陸域）逐一打開——離岸風場的風機幾乎都在海面上（例外都有原因：Vindpark Vänern 在湖裡，依規則不畫水面；秋田港、Tan Thuan、石狩、Beleolico 是示意排列或港內的風機），陸域 54 座沒有風機落在海面上、4 座海邊的示意排列靠平移解決；高程這一步約 3–10 秒（幾乎都是下載，建立格網與遮罩約 0.2 秒）；封鎖高程、封鎖全部外部連線（離線）都打得開、沒有錯誤。**第 2 個 PR 的已知不足**：近處地面是放大的衛星影像加示意紋理，貼近看是糊的；沒有樹木與建物；高程在有些海岸把潮間帶記成海（王功堤外的潮間帶被水面蓋住）；港池、狹窄水道、湖泊與河口不畫水面（顯示影像），港內的離岸風機因此站在影像上；高程格距 10–150 m，堤防與小地形看不出來；沒有算地球曲率；高程圖磚每次打開都重新下載（瀏覽器快取之外沒有另存）。**第 3 個 PR 完成：v3.36.0（風機與天空的細節；使用者 2026-12-16 說「開始第3個PR」）**——`scene.js` 的風機改成實例化：塔架（錐形、兩道法蘭接縫、塔門與平台）、機艙（圓角箱形、平滑法線 `smooth`）、葉輪（三片有扭轉與預彎的葉片＋輪轂罩，轉軸上仰 5°）各一份正規化的幾何（`towerGeo`／`nacelleGeo`／`rotorGeo`，`merge` 併成含頂點色的幾何），用實例矩陣縮放成各風場的尺寸（塔底直徑＝輪轂高的 5%、機艙長＝葉片長的 23%）；分細緻（`HI`，每部約 2,400 個三角形）與簡化（`LO`，約 150 個）兩組，離鏡頭超過「葉片長 × 30 ×（60° ÷ 視角）」的用簡化版（`placeTurbines` 每格檢查、有風機換組或位置變了才重寫矩陣；`spinRotors` 每格寫葉輪矩陣；`setColorAt` 第一次呼叫時依當時的 `count` 配置顏色陣列，所以先配置再把 `count` 設成 0——順序反了風機會全黑）；陸域塔底加一圈示意的基座環（往下埋 1.6 m，坡地不露縫）；相鄰風場用淡一點的實例顏色。天空是著色器（地平線到天頂的漸層、太陽、雜訊雲緩緩飄；減少動態效果時不動），同一片天空經 PMREM（`fromScene`）當環境光與海面倒影；太陽固定在方位 225°（南半球 315°）、仰角 36°（`sunH` 也決定站點偏向哪一側與進場站，所以南半球風場的站點位置和 v3.35.0 不同），`DirectionalLight` 投影（PCF 柔邊；影子貼圖桌機 4096、觸控裝置或最大貼圖小於 8192 的顯示卡 2048；範圍跟著鏡頭 `aimSun`：船上／地面與塔底 ±1 km、機艙頂 ±1.8 km、俯瞰 ±3 km，走動途中以鏡頭為中心），風機與基座投到地面、海面與彼此，地形不投影；霧色與底色改成天空的地平線色。機艙頂的眼睛高度跟著機艙大小（輪轂高＋機艙長 × 0.215＋1.75 m）。`view().draw`（最近一格的繪製呼叫與三角形數〔不含影子那一趟〕、風機數、細緻組幾部、影子貼圖邊長）給冒煙測試；冒煙測試在 Sweetwater 檢查繪製呼叫 24 次以內、有近有遠、影子有開、說明寫出示意。**量過的**（無頭 Chromium、SwiftShader、1280×800）：Sweetwater 392 部一格 10 次繪製呼叫、約 28 萬個三角形（改版前每部風機是 6 個獨立的網格）；王功 53 部 8–11 次；海洋風電二期 72 部含基座零件 33–99 次。軟體繪圖的幀率比 v3.35.0 低（王功塔底 19.7 → 4.8、Sweetwater 1.6 → 1.2、海洋二期 1.2 → 1.0 fps：天空著色器與影子貼圖在沒有顯示卡時很慢），真實顯示卡與手機沒有量過。**第 3 個 PR 的已知不足**：沒有依裝置自動降畫質（要做的話量幾格的時間，依序把影子貼圖減半、再關掉影子）；外形是通用機型、不分廠牌；離岸的基座零件（轉接段等）仍是每部一組網格、沒有實例化；俯瞰時風機全用簡化版；俯瞰的影子範圍 ±3 km、每格約 1.5 m，葉片的影子遠看會斷續；風機仍一律朝西。原型 `tools/research/street-view/` 已刪掉（內容都已搬進 `scene.js`；海面規則是改寫過的，見上）。**還沒做、要記得的**：① （2026-12-16 完成，使用者說「開始重錄四支影片」）6 支主題導覽影片裡含實景段落的 4 支已重錄、中英文各一版交給使用者：四支都是全片重錄（地球儀導覽仍是 90 秒）；實景段落改成「俯瞰→船上拖曳環顧→機艙頂」（`tools/promo/themes.py` 的 `o4_sea`、`p5_sail`、`t4_sea`、`g3_sea`，用 `sv()` 與 `capture.py` 的 `look()`），字卡放右下、不擋移動鍵與塔底；四座風場（Hornsea Two、Horns Rev 3、海能、允能）錄完時都是 `ground: ok`、`real: true`。錄製程式另加 `ready`（等影像與地形載完）、`info`、`zoom`、`pv`，並把錄製環境造成的「目前無法連線維基百科」那一行藏起來；`skill_path.py` 會到 `~/.claude/plugins/` 找 intro-video 技能、略過 `.trash`。做法與每段要多久寫在 `tools/promo/README.md`。事件與里程碑兩支沒有實景段落，仍是 11 月的版本。使用者還沒說看過的結果；要改（換風場、轉的方向、字卡文字）就只重錄那一段再 `--assemble`。② 英文名稱仍是 sea-level view（陸域風場也用這個名字，名實不太相符）；要改名得先問使用者，並一起改字串、使用說明、CLAUDE.md 與冒煙測試。③ 只在無頭 Chromium（SwiftShader）看過：拖曳、兩指縮放、導航盤與走動的流暢度要在實際的電腦與手機上試；392 部風機的 Sweetwater 只確認打得開、能走。④ 看到、還沒處理的：俯瞰時白色風機在明亮的陸地影像上不明顯（有了影子好一些）；細與粗兩層影像的接縫從空中看得到；站點可能落在影像裡的建物或魚塭上（沒有地物資料可以避開）；風機一律朝西（可以考慮依「此刻的風」的風向轉向，但那是此刻的天氣、要先問使用者）；實景視角開著時上方的工具列仍可操作（換國家、搜尋），場景不會跟著關（改版前就是這樣）。**查證過的**：Terrain Tiles 讀取不需帳號或金鑰，沒有單一授權、要依各來源標示（tilezen/joerd 的 `docs/attribution.md`：SRTM、GMTED2010、3DEP 註明 courtesy of the U.S. Geological Survey，ETOPO1 註明 NOAA，另有 CC BY 等授權的國家資料），v3.35.0 的出處列、說明與「資料來源」已照它寫；Google 地圖網址 `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=緯度,經度` 官方文件寫明不需金鑰（第 1 個 PR 用過，v3.34.1 依使用者的決定拿掉，不要再加回來）。之前的交接——2026-12-14 交接：使用者說「那四個小地方一起修掉」——**v3.33.1 完成**（錄製地球儀導覽影片時看到的四個小地方）：① 「當年新增」的數字動畫跟著播放速度（`globe.js` 的 `growAddMs`：每秒 1 年約 0.55 秒、每秒 2 年約 0.28 秒、每秒 4 年直接寫出完整數字），長條的滑動時間同步（`--bw`）；② 畫面上的統計數字一律是所示年份的年底值（`Math.floor(S.year)`：左上角的累計與國家數、風場層那一行、長條、國家標籤與滑過提示、概況、水下基礎圖例），只有地圖上的風機、風場記號與它們的標籤跟著年內的建造進度——規則寫進 CLAUDE.md 第 4 節「地球儀時間軸上的數字」；③ 實景視角的尺寸逐項判斷（`sceneHooks().dims`）：大彰化東南及西南照用已查證的葉輪直徑 167 m，輪轂高度**還是沒查到**（下面「要人工查的」那一條還在），約 112 m 依葉輪直徑推算、標示為估計；④ 風場畫成風機群之後，風場層不再另外寫一次名稱。查證途中一併修掉的：桌機的分割檢視或較窄的視窗裡，地圖底下的出處列被擠成一個字寬的直排（v3.32.0 起；`layAttr()` 量過寬度後決定與操作提示並排或獨占一行，最多兩行）；國家比較表與發電表現覆蓋率的「營運中風場」把隔年商轉的也算進來（`年 + 0.99` 改成 `farmActive(f, 年)`）；實景視角把取自 OpenStreetMap 的尺寸出處寫成 MaStR；概況與規劃中清單的標題由 h4 改 h3（手機抽屜半開時標題層級跳一級）；手機上淺色與漫畫配色的出處列對比只有 3.4:1（字色之外又疊了 80% 透明度），在 `build_globe_themes.py` 的 `EXTRA` 拿掉那層透明度後是 5.1:1。冒煙測試新增 `#/global?r=DNK&y=2010.5&v=split`（年底值、每秒 4 年的「當年新增」、出處列橫排），並在 `#/global?f=Sweetwater`（名稱只寫一次）與實景視角那一條（只查到葉輪直徑的風場照用查證值）加了檢查。**效能預算八頁各調高 0.1 MB**（`tools/perf_budget.json`，另一個 commit）：與這次的修改無關——每一頁都會載入的排程資料檔變大後（`wind_history.json` 的 7 天視窗因為 11-27 到 12-06 抓取中斷而重新累積，12-09 只有 40 kB、現在滿一週約 280 kB；`data/archive/farm_daily.json` 每天約多 1.5 kB），未修改的 main 自己就有八頁超過預算（實測 1.10–1.41 MB），任何 PR 的 `pr-check` 都會失敗。**要使用者決定**：`farm_daily.json` 每一頁都載入、一年約多 0.5 MB，照這個速度約一到兩個月後又會碰到預算（排程狀態頁載入兩次，最快）；可以改成用到的頁面才載入、把較早的日子拆到另一個檔，或把排程資料檔排除在預算之外。**看到、沒有改的**（留給使用者決定）：分割檢視且視窗窄於約 1,240 px 時，左下角的圖例會疊到地圖按鈕上（v3.32.0 面板貼齊右緣後就有）：分割檢視的面板只有 45% 高（`#g-stage.split` 的舊規則），地圖下半部的右側其實空著，但地圖按鈕與出處列仍照整面板往左讓出約 366 px；要決定分割檢視時讓它們回到右下角，還是面板改成浮動或自動收合；同樣很窄時出處列超過兩行的部分以刪節號截掉（完整出處在圖例與「資料來源」）；每秒 4 年播放時年份的亮光每 0.25 秒重新開始一次；離開排名的長條列仍留在 DOM 裡（透明）。之前的交接——2026-12-11 交接之二：使用者要「錄製一個地球儀導覽的 90 秒影片」——**完成**：做成第 6 支主題導覽影片（`tools/promo/themes.py` 的 `globe`：播放時間軸→台灣的風場清單與卡片→實景視角從台中港出海→水下基礎→故事導覽→港口與弧線→國家比較與實測發電表現→此刻的風，八段連字卡與轉場剛好 90 秒；中英文各一版，`python3 tools/promo/themes.py globe` 重錄、英文版加 `--lang en`，成品不進 git）。錄製程式新增字卡位置 `pos='l'`／`'b'`、鏡頭 `fly()`、故事導覽 `tour()`，頁面讀到的是錄製當下的真實時間（畫面上的「N 分鐘前」才是真的），分享版音訊改 48 kHz；說明在 `tools/promo/README.md`。雲端機器查維基百科會被限流（HTTP 429），卡片上會出現「目前無法連線維基百科」，所以影片不停在內容短的卡片上（故事導覽從第 2 站開始）。錄製時看到的四個網站小地方（「當年新增」的數字動畫來不及跑完、左上角與概況的數字不同、大彰化東南及西南的尺寸整組標成估計、飛進風場時名稱出現兩次）已在 v3.33.1 修掉（見上）。之前的交接——2026-12-11 交接：使用者要「讓介面更好用、更有用」——在桌機與手機上實際操作地球儀一輪，**v3.33.0 完成**：關掉任務卡跳到最新年份、國家概況在還沒有風電的年份會說明、港口跟著時間軸出現（`globe.js` 的 `portFrom`）、風場清單先列已建成的風場並分開計數、國家比較表不必左右捲動、卡片的維基百科條目比對改嚴（`wikiPageOk`、`wikiIsOrg`、`wikiScore`；台灣 48 座實測，舊規則 25 筆裡 15 筆是錯的，新規則 10 筆全對；35 個里程碑舊規則 22 筆裡 7 筆不是該里程碑的條目，新規則 23 筆全對）、從清單點開的卡片可以換上一筆／下一筆（`cardNav`，鍵盤 `[` `]`）。**留給使用者決定、沒有改的**：看過任務卡之後，每次不帶參數打開仍從 1980 年自動播放；已宣布、位置只是概略的專案（例：區塊開發 3-3 期）被選到時，會在陸地上畫出一片半透明風機（2026-09 使用者決定「選到的風場畫出全部風機」）。維基百科比對在其他國家只做了抽樣（12 國各 5 座最大的營運中風場共 60 座：舊規則 34 筆裡 13 筆是錯的，新規則 26 筆全對）與離線規則測試（72 例）：雲端機器查維基百科會被限流（HTTP 429），沒有逐國全面實測。之前的交接——2026-12-10 交接之二：使用者要把地球儀畫面做得更精細，四類都要（記號與標籤、面板與卡片排版、3D 場景質感、手機版與動態細節），從三張樣張選「B 極簡資訊圖為底＋A 地圖集色調的地形底圖」；**第 1 段 v3.32.0 完成**（深色配色的面板、按鈕、卡片排版與地形底圖；規則寫在 CLAUDE.md 第 4 節「地球儀配色」，PR #203 已合併）；**第 2 段 v3.32.1 完成**（風機外形、規劃中虛線環、標籤不蓋住港口與事件記號、淺色里程碑記號的修正；PR #205 已合併）；**第 3 段 v3.32.2 完成**（大氣光暈、中性燈光、風場圓面拉近變淡、底圖非等向過濾）。**第 4 段 v3.32.3 完成**（手機抽屜文字原本全是粗體——狀態樣式 `h1`／`h2` 與網站標題樣式撞名，改成 `dh0`–`dh2`；船隻說明列改成小標籤；中距離港口與事件圓點縮小、風場標籤字級略降），四段都完成。近看北海時海面仍是深靛藍，那是使用者選的地圖集色調（淺海較亮），不是錯誤；使用者要求一起處理的西岸 +N：疊在一起的事件改成一顆膠囊、合併距離 34 px、落在港口上會挪開，港口與事件記號不再蓋住年份讀數與圖例。使用者也要求一起處理的手機上風場名稱疊在風機上：名稱改寫在葉尖上方，別座風場的大風機（畫面上 12 px 以上）是名稱的禁區，手機上港口名稱也避開，上方放不下時改寫在自己風機旁邊或塔底下方（一小段短線指向風機；使用者要求允能也要寫出來），仍放不下才等拉近；手機的台灣全景裡，國家視角本來就讓大風場排在港口前面，安平港的名稱因此讓給允能，拉近才出現。樣式要在實際的電腦與手機上看一次（無頭瀏覽器沒有 Inter Display，大數字會退回系統字型；面板殘影只在無頭 Chromium 驗證過）。另有使用者還沒決定的事：上架手機 app 的三個問題（要保護什麼、先上哪個商店、內容放哪裡），沒回答前不動工。同日稍早：使用者選「電力供需趨勢圖」，v3.31.0 完成（PR #202 已合併）——台灣即時「數據 › 電力供需」（`#/live/charts?mode=grid`）、每日存檔 `data/archive/grid_daily.json`（抓取程式每次併入資料集 19995 的每日列）、資料下載多一個資料集；合併後第一次排程抓取會開始自己更新存檔，隔天看一次 Actions 與排程狀態頁；v3.30.1（2.5D 切回 3D 後底圖蓋住風機）已合併、PR #199／#200／#201 都已合併。**等使用者**：在實際的觸控螢幕與電腦上試展覽待機、夜間燈光與三種配色；5 支主題導覽影片看過後告知。下一步可做：資料品質（Betul 重複候選、印度代用座標、中國與越南的水下基礎型式）；1 月初離岸風場核對。更早的交接——2026-12-07：使用者核准地球儀操作與展示改善 11 項，列為下面「排程可推進的功能」第 3 項、分 4 段；第 1 段 v3.27.2 完成（兩個被併進註解的錯誤、國家視角小點、圖例、手機工具列），第 2 段 v3.28.0 完成（地圖按鈕、統一搜尋、? 快捷鍵），第 3 段 v3.29.0 完成（展覽待機模式 `kiosk=1`、存成圖片），第 4 段 v3.30.0 完成（播放時的成長效果、晨昏線與夜間燈光 `night=1`），4 段都在 PR #199（2026-12-07 已合併）；展覽待機與夜間燈光要在實際的觸控螢幕與電腦上試一次（無頭瀏覽器只驗證到行為與截圖）。同日稍早：v3.27.1 年底離岸風場核對完成，細節見下面「現在的狀態」第一段，1 月初再核對一次；台電即時抓取 12-06 起在 GitHub 代管機器上恢復，self-hosted runner 仍是保險。2026-12-06：v3.27.0 英國逐場實測發電量完成。更早的交接——2026-11-16：v3.23.0，使用者核准兩項新功能——地球儀「船隻（示意）」已完成（PR 分支 `claude/lucid-ride-84gpvo`），5 支主題導覽影片（中英文、展覽版放 QR code）列在下面「排程可推進的功能」；5 支影片 2026-11-19 全部完成；電力供需備援 19995 已更新到 10 月底、不必換 25850；`scrape.yml` 仍手動停用（要使用者重新啟用）；Betul 重複候選仍未定案；2026-11-20 起每週排程回到資料品質，v3.24.1 定位 6 座、v3.24.2 再定位 4 座代用點風場；下一個對話從這裡開始）

開新的工作階段先讀這一段（見 CLAUDE.md 第 8 節）；做完後把這一段改寫成下一件進行中的工作，完成的項目移到下面各主題的清單。
2026-09-28 至 10-14 的逐版工作紀錄與查證線索移到本檔最下面的「工作紀錄與查證線索」，查線索時再讀；版本細節見 [CHANGELOG.md](./CHANGELOG.md)。

### 現在的狀態（2026-10-25）

**2026-12-07（v3.27.1，使用者選「年底離岸風場核對」）**：查了 17 座（引文 85 段，`tools/research/yearend_2026-12-07.json`，全部以 `check_quotes.py` 核對）。改成營運中的：三峽陽江青洲五、七（12 月 2 日陽江市發改局宣布全容量併網）、韓國靈光落月（11 月 18 日起 64 部全部商轉）。只更新進度說明的：台電離岸二期（12-03 裝 6／31，經濟部長說天候允許下 2027 年第 1 季大致完工）、沃四風（沃旭 11-05 預計第四季全面完成試運轉，12-07 台電仍標註10）、海龍（11-17 宣布 73 座全數完工併網，2027 年全面商轉）、薄寮三期（10-16 第一期 99／141 MW 商轉）。仍在試運轉、還沒宣布全面商轉的：Baltic Power（76 部全裝、七成以上發電）、Dieppe-Le Tréport（11-27 裝完 62 部）、Sofia、Ecowende（10-30 裝完 52 部）、Windanker（9-06 裝完 21 部）；East Anglia THREE 8 月才過半、到 11 月底 Elexon 計量仍沒有送電；儋州 CZ3 二場址 11-17 還在吊裝基礎（目標 12 月全容量併網）；河北建投祥雲島 11-19 仍在建設中。環洋（蔚藍海彰化）、又德都還沒有官方「解約完成」的說法，不改 `PIPE_DROP`。
- **1 月初再核對**：上面仍在試運轉的歐洲 5 座與 East Anglia THREE、儋州 CZ3 二場址、祥雲島、台電離岸二期、沃四風、薄寮三期其餘 42 MW；第 3.3 期選商結果（年底公布）出爐時看能源署有沒有寫明環洋、又德已解約。
- **2026-12-14 每週排程（v3.33.3，PR 分支 `claude/weekly-20261214`）**：PR #204 已合併，沒有開著的 PR。**Actions（12-07 起）**：`scrape-taipower-wind` 100 次失敗 12 次——都是台電 d006001 逾時＋genary.json 403（台電端），12-13 12:30 那次的推送衝突發生在 v3.33.2 的 `ref` 修正合併（12-14 01:39 UTC）之前，合併後沒有再出現；`wind-now` 22、`build-standalone` 12 次全部成功；`backfill` 12-08 失敗（台電端），下一次 12-15。**愛爾蘭與北愛爾蘭（EirGrid）仍然沒有資料**（12-12 03:45 UTC 起）：端點沒有換（網站的 Next.js 程式仍呼叫 `/api/chart/`），直接查詢回 `{"error":"Upstream unavailable"}`，是 EirGrid 端故障，不改程式；12-21 若仍如此再查是否改版。**到期核對**：台灣表 4-02 仍只到 10 月（11 月約 12 月中下旬出）；`grid_daily.json`（19995）已到 11-29；英國 ET 6.1 12 月最後一個週四；1 月初離岸核對。**資料品質 (b)**：坦米爾納德邦代用點剩下的 16 筆逐一查——只有 Veernam（Powerica 16 MW）找到可用的點：The Wind Power 的 Veeranam（北緯 8°56′09.5″、東經 77°29′38.2″，兩段各 16.5 MW Vestas V82，業主沒寫）→ 移過去、仍標概略位置（`tools/research/locations_2026-12-14.json`，引文 OK）。其餘查不到、不改：Elavanthi、Vaingakullam、Thandayarkulam 在 The Wind Power 也是同一個代用點；Perugundi Newam 被該站定位到清奈市區的 Perungudi（不可信）；Amuthapuram（Techno Electric 101 MW）只知道在「Amuthapuram、Rasta 與 Muthiampatti 一帶」，村子查不到；Eppodhumvendran 只知道郵局在圖特庫迪縣、沒有座標；Leap Green 的 9 筆（Clover、Maple、Tulip、Olive、Lotus、Iris、Citron I/II）CRISIL 評等說明只寫坦米爾納德邦；Wikidata 這些村子只有村議會或郵局項目、沒有座標；CDM 登錄頁從這台機器打開是空的。Phoolwadi 維持上次的待查。**下一步**：這個代用點先停（除非 CDM 文件打得開：Powerica、SWPPL／Techno Electric 的 PDD 通常列出每部風機座標）；下週改做別的代用點群（`docs/data-locations*.md`）或 (c) 離岸尺寸。
- **2026-12-12 每週排程（v3.33.2，加在同一個 PR #204，分支 `claude/weekly-20261210`）**：PR #204 CI 全綠、沒有審查意見，併入 origin/main 後加今天的改動。**Actions（12-05 起）**：`scrape-taipower-wind` 最近 100 次失敗 11 次——9 次是台電 d006001 逾時＋genary.json 403（台電端），**2 次（12-12 02:30、12:30 UTC）是我們的問題**：備援排程延遲到 12:29 與外部觸發 12:30 幾乎同時，後一次的國外工作在 concurrency 排隊，但 checkout 取觸發時的舊 commit，拿舊的 `intl_realtime.json` 重算、推送時衝突 → `scrape.yml` 兩個工作與 `backfill.yml` 的 checkout 改加 `ref: ${{ github.ref_name }}`（取分支最新版）；`wind-now` 20、`build-standalone` 12 次全部成功；`backfill` 12-08 失敗（台電端，下一次 12-15）。**國外來源**：愛爾蘭與北愛爾蘭（EirGrid Smart Grid Dashboard）12-12 03:45 UTC 起「no data points」——API 照常回應但 `Rows` 是空的，連過去日期也是，是 EirGrid 端的問題（網站沿用最後一次的值並標示失敗），不改程式，下週再看；若持續一週以上要查 EirGrid 是否換了資料端點。到期核對：台灣表 4-02 已用到 10 月（11 月約 12 月中出）、英國 ET 6.1 12 月底、1 月初離岸核對。**資料品質**：先查 (c) 台灣離岸的輪轂高度（大彰化 1&2a、2b&4、彰芳暨西島、海龍）：中文維基「大彰化離岸風力發電場」資訊框的「輪轂高度 167 公尺」其實是葉輪直徑、不能用；臺灣離岸風機基礎暨海事工程協會各場頁面、沃旭案例研究、Black Ridge、Power Technology、UKEF 公告都沒有輪轂高度，環評書件只有設計值（依規定不用）→ 仍查不到，不改。中國帆石二、青洲六的基礎型式也沒有新出處（中廣核 2026-09-24 全容量投運新聞稿只有 18 MW 機組葉輪 292 m、最大水深 53 m，沒寫基礎）。改做 (b) 代用座標：坦米爾納德邦代用點（10.326, 77.985）上的 4 座移到蒂魯布爾縣一帶（`tools/research/locations_2026-12-12.json`，8 段引文全部 OK）：Poolavadi (Tata) 99 MW、Poolavadi (Ramco) 20 MW → The Wind Power 的 Poolavadi 點；Gudimangalam 21 MW → 該站「Gujdimangalam」21 MW 點；Muthiyampatti 21 MW → 該站 Muthiyampatti 21 MW 點。重建風場層（只多 4 條 `CLEAN fix`）、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`（Python 3.12）；`qa_farms.py --max 19`、`qa_dups.py --max 3`、`check_version.py` 通過。**下一步**：同一代用點還有 16 筆——Phoolwadi（NSL 50 MW：Power Technology 叫「Poolavadi NSL」，但 The Wind Power 的 Phoolwadi 49.5 MW 寫在蒂魯內爾維利，互相矛盾，待查）、Amuthapuram、Eppodhumvendran（The Wind Power 30.6 MW 沒有座標）、Elavanthi、Vaingakullam、Veernam（Ramco 的獲獎名單也有 Veeranam）、Thandayarkulam、Perugundi Newam，以及 Leap Green 的 9 筆（Clover、Maple 等，沒有年份）。
- **2026-12-11 每週排程（v3.33.1，加在同一個 PR #204，分支 `claude/weekly-20261210`）**：PR #204 CI 全綠、沒有審查意見，先併入 origin/main（v3.33.0）、版本改 v3.33.1。**Actions（12-04 起）**：`scrape-taipower-wind` 100 次失敗 15 次（台電 d006001 逾時＋genary.json 403，台電端、不改程式）；`backfill` 12-08 失敗（37331 逾時／404，台電端）；`wind-now` 16、`build-standalone` 12 次全部成功。沒有到期的核對（表 4-02 的 11 月約 12 月中、英國 ET 6.1 12 月底、1 月初離岸核對）。**資料品質**：The Wind Power 這次從雲端讀得到 → Betul 再查：該站 Betul 四部分 199.5 MW（50＋50＋50＋49.5，其中 49.5 MW 是 33 部）＋Kukru 兩部分 100 MW（25 部 G97＋50 MW），業主都要付費才看得到；一手資料只確認 Betul Wind Farms 49.5 MW（United Telecoms 2009 年 MoU、在 Kukru 村，CARE：2014 年商轉）與 Kukru Wind Power 50 MW（India Ratings：2016 年 4 月在貝圖爾縣商轉；網頁是 JavaScript，`check_quotes.py` 讀不到），仍不足以判定 6 筆（275 MW）裡哪幾筆重複，不改。改做代用座標 3 座（`tools/research/locations_2026-12-11.json`，引文全部 OK）：Ratedi → 德瓦斯市、Vaspet (NSL) → Vaspet（桑格利縣）、Bramanvel → Brahmanvel 風場群（杜勒縣）。**下一步**：Poolavadi (Tata)、Poolavadi (Ramco)（The Wind Power 的 Poolavadi 點 10°44′30.7″N 77°18′20.5″E、合計 137.5 MW；Wikidata 的 Poolavadi 村級項目 Q23739631 沒有座標，Wikidata 這次也被限流）、Guttaseema、Amuthapuram、Mpr Dam (Greenko)／MPR Dam (Axis) 是否重複；Vaspet (NSL) 的容量年份（GEM 38 MW 2015 vs 報導 40 MW 2014）待查。
- **2026-12-10 每週排程（v3.31.1，PR 分支 `claude/weekly-20261210`）**：沒有開著的每週 PR（#203 是對話的分支，不動）。**Actions（12-03 起）**：`scrape-taipower-wind` 最近 300 次裡 130 次失敗，12-08 起大多成功（12-09 失敗 8／50、12-10 5／31），失敗都是台電 d006001 讀取逾時＋genary.json 403，台電端、不改程式；**`backfill` 已連續三週失敗**（11-24、12-01、12-08：37331 的資源 001／002／004 讀取逾時 90 秒、003 回 404，「所有候選資源都無法解析」），每日取樣回補那一步照跑，也是台電端，不改程式——仍可用台灣的 self-hosted runner（`TAIPOWER_RUNS_ON`）解決，等使用者決定；`wind-now`（15 次）、`build-standalone`（8 次）全部成功。19995（`grid_status.json`）已到 11-29。**到期核對**：台灣表 4-02 出了 10 月（陸域 961.4、離岸 4,984.9 MW）→ `latest_wind.py` 改 10 月並重跑 `build_country_stats.py`；印度 MNRE 頁面這次抓不到文字（JS），維持 9 月；美國 EIA-860M 10 月版已用。**資料品質**：Betul 三組重複候選再查一次仍無定論（power-technology 說兩期共 99.5 MW、The Wind Power 列四期 199.5 MW，The Wind Power 與 UNFCCC 從雲端機器都讀不到），不改；改做代用座標——Devrahiparigi（Greenko 100 MW）依 CareEdge「Bijapur District」移到比賈布爾市（`tools/research/locations_2026-12-10.json`，引文 OK）。印度還在代用點的約 54 座；這次查過但沒有可引用的縣名而沒改的：Guttaseema（＝power-technology 的 Palakonda 80 MW、業主 Guttaseema Wind Energy，沒寫縣）、Poolavadi (Tata)、Amuthapuram (Techno Electric)（2011 年報導寫在 Amuthapuram–Rasta–Muthiampatti 一帶，沒寫縣）、Vaspet (NSL)（power-technology 叫 Jath Vaspet，只寫邦）、Bramanvel（Dhule 縣 Sakri 一帶，只有 The Wind Power 有、讀不到）、Ratedi（The Wind Power 寫 Dewas，讀不到；CDM 7133 頁從雲端讀不到）、Mpr Dam (Greenko)（GEM 另有 MPR Dam (Axis) 100 MW，可能重複，待查）。下一次可從這幾座繼續（換其他可讀的來源，例如評等公司 PDF）。
- **江差四筆（2026-12-09 每週排程完成，v3.30.4，加在同一個 PR #201，分支 `claude/weekly-20261207`）**：北海道江差町實際只有兩座營運中風場——日本風力開發的江差北（2011，10 部 JSW 1,950 kW，19.5 MW；NEDO 北海道表與 JWD 官網一覽）與 J-POWER 集團江差グリーンエナジー的江差風力發電所（2023-02 商轉，5 部 GE 4.2 MW，21 MW，汰換 2001 年 28 部 Lagerwey）→ `farm_cleanup.py` 刪掉 Esashi (Eurus)（重複的 2011 年那筆）與無後綴的 Esashi 15 MW（2023，同樣 J-POWER 70%，找不到對應風場）；Esashi (JWD) 從新潟移到江差北部兩組 JSW 機位之間、容量改 19.5 MW；Esashi (J-POWER) 移到 GE 機位（The Wind Power 座標）；9 段引文都 OK（`tools/research/dups_2026-12-09.json`）。重建風場層、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`（Python 3.12）；`qa_farms.py --max 19`、`qa_dups.py --max 3`、`check_version.py` 通過。gem.wiki 從雲端仍 403，15 MW 那筆的 GEM 頁面沒看到（若 GEM 頁面寫的是另一座，要把規則改回）。本週 Actions（12-07 起）：`scrape-taipower-wind` 100 次失敗 11 次（台電 d006001 逾時＋genary.json 403，台電端），`wind-now` 15、`build-standalone` 6 次全部成功，`backfill` 12-08 失敗（台電 d006010 逾時／404，已由 v3.30.3 改成仍回補每日取樣）。19995（`grid_status.json`）已到 11 月 29 日，不必處理。到期核對沒有新的（表 4-02 約 12 月中、英國 ET 6.1 12 月底、1 月初離岸核對）。**下一步**：qa_dups 是否加「同點、同容量、同年份」規則（先看全球 37 組裡誤報多少）；附近的 Kaminokuni 28 MW 也在舊的 41.801, 140.121 點上（可能是 GEM 代用點，待查）；Betul、MSETCL 清單仍卡在連線。
- **肥前／肥前南重複紀錄（2026-12-08 每週排程完成，v3.30.3，加在同一個 PR #201，分支 `claude/weekly-20261207`）**：日本唐津的肥前（12 MW、2005）與肥前南（18 MW、2008）GEM 各有「(JWE)」「(Daigas)」兩筆，NEDO 佐賀縣設置實績表各只有一座（肥前風力發電，8／12 部 1.5 MW GE）→ `farm_cleanup.py` 刪掉兩筆 (JWE)、肥前移到舊肥前町（Wikidata Q11611540，概略）；引文 OK（`tools/research/dups_2026-12-08.json`）。業主沿用 GEM 的 Daigas（gem.wiki 從雲端機器 403，未另查）。`qa_dups.py` 沒抓到這種「名稱只差括號業主、同點同容量同年份」的組合；同樣的掃描在日本另看到**待查**：江差（Esashi）四筆——NEDO 北海道表只有 2001 年 21 MW（28 部 Lagerwey）與 2011 年 19.5 MW（江差風力開發），本站卻有 Eurus 20 MW 2011、JWD 20 MW 2011（座標在新潟 37.88, 139.058，明顯錯置）、J-POWER 21 MW 2023、無名 15 MW 2023；全球同點同容量同年份的其他組（印度 Kutch／Jaisalmer、西班牙 Pinta／Guindalera、挪威 Pohjoinen／Sorfjord 等 37 組）多是代用點上的不同風場，要逐組看。**維運**：`backfill` 11-24、12-01、12-08 連三週失敗（台電 37331 逾時／404，台電端），而且失敗時後面的「每日取樣」回補也被跳過 → `backfill.yml` 改成台電那步失敗時仍回補並 commit（仍標失敗）。本週 Actions：`scrape-taipower-wind` 100 次失敗 17 次（台電 d006001 逾時＋genary.json 403），`wind-now` 13、`build-standalone` 6 次全部成功。沒有到期的核對（19995 與表 4-02 約 12 月中、英國 ET 6.1 12 月底、1 月初離岸核對）。Betul 仍卡（web.archive.org 仍被切斷）、MSETCL 清單（mahatransco.in）仍連不上。**下一步**：江差四筆；qa_dups 是否加「同點、同容量、同年份」的規則（要先看 37 組誤報多少）。
- **青洲五、七的水下基礎型式（2026-12-07 每週排程完成，v3.30.2，PR 分支 `claude/weekly-20261207`）**：兩場都是四樁導管架（廣東院 EPC，2026 年 3 月「全部 162 套風機基礎鋼管樁施工」完成；7 段引文都 OK），青洲七加水深 46–53 m；有已知基礎型式的回到 88.9%。報導的 163 部風機與 162 套基礎差的一部沒有出處說明（三峽領航號本站另列），卡片寫明。**同次查過、仍不能寫的**：青洲六（1,000 MW、74 部）——2021 年用海報告設計四樁導管架、Ⅱ 標段 40 部導管架施工紀錄，但找不到整場完工或其他標段的紀錄；帆石二（58 部）——用海調整報告寫 58 座四樁導管架、施工紀錄只涵蓋 25＋11 部（線索都在 `tools/research/fd_2026-10u_DQ.json`）。下次可找三峽能源 2024 年報或中鐵大橋局／水電四局的完工新聞、中廣核的帆石二投產新聞稿。本週 Actions：`scrape-taipower-wind` 最近 100 次 39 成功、61 失敗（12-06 起成功率回升，失敗都是台電端），`wind-now` 14、`build-standalone` 7 次全部成功，`backfill` 12-01 那次失敗（台電端，下次 12-08）；沒有到期的核對項目（19995 與表 4-02 約 12 月中）。

**2026-12-06（v3.27.0，使用者選「英國逐場實測發電量」）**：地球儀「發電表現」加上英國 99 座風場（Elexon BMRS B1610，免金鑰；`tools/gb_output.py`，規則寫在 CLAUDE.md 第 4 節）。之後可以做的：
- **2027 年初**：2026 全年資料齊了之後，把 `gb_output.py` 的 `YEARS` 加上 2026，`python3 tools/gb_output.py fetch 2022-01 2026-12`（整段重抓）再 `python3 tools/build_generation.py --update`；Dogger Bank A、Moray West、Neart na Gaoithe、Benbrack、Limekiln 等新風場屆時才可能通過「前一年已全數運轉」。
- **沒寫進去的 21 座**（對到機組但峰值檢查沒過）：A'Chruach、Arecleoch、Beinn Tharsuinn、Corriemoillie Forest、Galawhistle、Gordonbush · 2、Griffin、Hadyard Hill、Halsary、Moy、Whitelee 的峰值只有紀錄容量的 75–90%（本站容量偏高、併網容量受限或機組沒涵蓋整場，要逐場查 REPD 與業者資料才能決定改容量或維持不列）；Greengairs East 峰值是紀錄的 147%、Whiteside Hill 105%（本站容量可能偏低，或機組含別的風場）；Clachan Flats 數值不穩。查證後才改 `wind_farms.json` 的容量，不要為了過關調門檻。
- **46 個沒有對照的風力 BM Unit**（`python3 tools/gb_output.py units` 會列出）：多半是本站把風場拆成幾筆或併成一筆（例如 Kilgallioch、Sanquhar、North Kyle、Sofia 還在興建）；逐一確認後才加進 `UNITS`。
- 併在配電網的風場（英國大部分小型陸域風場與幾座早期離岸風場）沒有 BM Unit，沒有公開的逐場計量；Ofgem 的 REGO 憑證量不是計量值，依 CLAUDE.md 不用。

**2026-12-07 更新**：`scrape-taipower-wind` 從 2026-12-06 起在 GitHub 代管的 runner 上又抓得到台電資料（12-06 成功 15 次、失敗 36 次；12-07 到台北 14 時成功 11 次、失敗 3 次），`wind_realtime.json` 已恢復更新；沒有設定 self-hosted runner，是台電端又讓海外連線通過，隨時可能再斷，下面的建議仍然有效。

**2026-12-04（台電即時抓取，等擁有者）**：`scrape-taipower-wind` 從 2026-11-27 09:30 UTC 起每次的台電步驟都失敗，`wind_realtime.json` 停在當天 16:50（台北）。不是 12-02 才開始，中間也沒有成功卻沒寫入的執行。海外雲端連上 `service.taipower.com.tw` 的 TLS 之後收不到資料，`www.taipower.com.tw` 是 CloudFront 403，改標頭與加長逾時都無效；抓取程式已改為失敗就留著舊檔，不把 `updated` 改成現在。**要擁有者**在台灣接一台 Linux self-hosted runner（標籤 `self-hosted`、`linux`、`taipower`），並把 repository variable `TAIPOWER_RUNS_ON` 設成 `["self-hosted","linux","taipower"]`（步驟在 DEPLOY.md）。沒設變數時國外來源照常更新，台電步驟仍失敗、整次執行是紅的。`backfill.yml` 用同一個變數。

- **介面變得更親切（2026-10-22 至 10-25，v3.6.0–v3.9.1）**：使用者問「怎麼讓介面更有趣、更友善」，從六項建議全部做完（每項都先看樣本再選）：
  - **此刻的風改版**（v3.6.0）：白色粒子＋半透明風速底色，圖例可切「風速」與「風機運轉」（`fc=t`）。
  - **今天的風**（v3.7.0，`assets/js/today.js`）：首頁大標＋兩個小標籤，句子只從資料算（GFS 台灣附近最大風速與蒲福風級、此刻與 7 天取樣比、近 2–4 小時增減、可用率、家戶）。
  - **分享圖卡**（v3.7.0，同一檔）：首頁與即時頁按「分享」選方形／橫式／直式，含台灣附近此刻的風地圖、7 天曲線、含年份的資料時間。
  - **淺色模式**（v3.7.0）：頁首 ☀／☾，存在 `ww_theme`；全站顏色改成 token（`--glass-rgb`、`--fg-rgb`、`--pop`、`--prose`），新增寫死的顏色要改用 token；地球儀頁維持深色；即時地圖淺色時用 Esri 淺灰底圖（雲端測試機載不到 Leaflet，**還沒在真的瀏覽器看過**）。
  - **風機有多大**（v3.8.0，`core.js` 的 `WW.scaleHTML`）：地球儀風場卡片與即時離岸詳情，比台北 101（CTBUH）、足球場長度與面積（FIFA 105 × 68 m）。波音 747 翼展找不到可引用的官方原文，不用。
  - **換一種東西比**（v3.8.0）：即時頁「可供家戶」卡片點一下換成冷氣（新竹縣政府 900 W）、手機（EPA 0.019 度）、Gogoro 電池（1.74 度）、台北捷運（年約 7 億度）；出處寫在即時頁頁尾與使用說明。
  - **📍 我附近**（v3.9.0，`assets/js/near.js`）：首頁地圖版＋地球儀工具列按鈕；位置只在瀏覽器裡用，不送出也不存；地圖小於 150 km 不畫海岸線。
  **要使用者在真的裝置上試一次**：分享圖卡傳到 LINE、「📍 我附近」用真實位置、淺色模式的即時地圖底圖。
  **2026-10-25 再做（v3.10.0）**：首頁「本週風電回顧」（`assets/js/week.js`，資料 `farm_daily.json`；兩週長條＋重點＋方形週報圖卡）；「我附近」改讀 `data/global/farm_points.json`（`tools/build_farm_points.py`，重建風場層後要跑，pr-check 會比對）；允能輪轂 87 → 110.5 m、Hywind Tampen 95 → 106.5 m。
  **要人工查的**：大彰化東南第一階段＋西南第二階段（Greater Changhua 1 & 2a）與彰芳暨西島的輪轂高度，網路上找不到可引用的原文（中文維基大彰化的「輪轂高度 167 公尺」其實是葉輪直徑，不能用）；只有環境部環評書件系統（eiadoc.moenv.gov.tw）可能有海平面起算的值，要在瀏覽器手動查雲林、大彰化東南／西南與彰芳／西島的環差報告。允能的 110.5 m 原文沒寫基準面，查環評時一起確認。
  **2026-10-26 再完成（v3.11.0，使用者選 A+B+C+D）**：A 新紀錄提示（`today.js`：昨天是不是取樣以來或本月最有風的一天、此刻是不是取樣以來最高出力；每天最高取樣 `mx` 由抓取程式自 2026-10-26 起記，`build_farm_daily.py --remax` 回補、每週排程已加；累積 14 天後才會出現「最高出力」那一句）；B 風電知識四個「動手試試看」（`lessons.js`：功率曲線、尾流效應、容量因數、成本下降；LCOE 資料 `lcoe_wind.json` 由 `tools/build_lcoe.py` 從 Our World in Data 取得）；C 探險版第 7 站「比一比」、台灣此刻的風加「這一週的風」與「離我最近的風車」；D 嵌入小卡 `#/embed` 與分享視窗的「嵌入到你的網站」。
  **2026-10-26 再完成（v3.12.0，使用者選「排程狀態頁＋無障礙檢查＋效能預算」）**：`#/status` 排程狀態頁（各來源資料時間與預期週期、GitHub Actions 最近一次結果、單檔版上傳時間；DEPLOY「維護」改成看這一頁）；冒煙測試加 axe-core（WCAG 2.1 AA，含淺色模式）、鍵盤焦點、減少動態效果與效能預算（`tools/perf_budget.json`），並修掉掃到的問題（淺色模式 `--live` 改 #0b7a5d、頁尾標題層級、每頁 h1、圖表分頁按鈕的 ARIA、地球儀年份滑桿與範圍選單的名稱、探險版圖示按鈕的名稱、可鍵盤操作的圖表改 `role="group"`、「跳到主要內容」不再觸發路由）；風電知識改讀 `offshore_farms.json`（約 80 kB，原本載 4.3 MB 的完整風場檔，Lighthouse 行動模擬 LCP 9.3 s）；數字格式器快取。
  Lighthouse（本機 gzip 伺服器、行動模擬；分數會隨機器浮動，看趨勢）：2026-10-26 改前 首頁 58、台灣即時 95、風電知識 61、地球儀 58；2026-10-30 當天基準 首頁 52（TBT 820 ms）、風電知識 57（TBT 2.3 s，charts.js 一次畫完 1.9 s）、地球儀 46（TBT 3.2 s）；**v3.16.0 改後 首頁 91（TBT 0）、風電知識 89（TBT 90 ms）、地球儀 63（TBT 510 ms）、台灣即時 95**。
  做了什麼：台灣即時頁沒顯示時不畫 DOM（live.js 原本每一頁都整頁重畫）、知識頁圖表排隊一張一個工作、地球儀文字先畫再建底圖、風場檔拆成 `wind_farms_core.json`（先載）＋`wind_farms_more.json`（之後補）。
  地球儀 LCP 仍約 7 s 是量測假象：Lighthouse 的無頭瀏覽器沒有 WebGL 時會切到長條圖版面，它的註腳才被當成 LCP 元素；真機請用手動 workflow `lighthouse`（Actions 2026-10-30 #1 已對上線網站跑過一次，v3.15.1）量一次記在這裡。
  **2026-10-27 再完成（v3.13.0，使用者選「教師專區＋教案＋資料下載」）**：`#/teach` 教師專區（`assets/js/teach.js`：8 張課堂活動卡附 QR code、投影設定、引用說明；QR 用 `assets/vendor/qrcode-1.4.4.js`）；`#/teach/jh` 國中 45 分鐘與 `#/teach/sh` 高中探究與實作 2 節的教案、學習單、教師版與評量表（可列印；課綱與議題條文以 `check_quotes.py` 核對國教院 PDF 原文後寫進 `CODES`，查證檔已刪）；`#/data` 資料下載（`assets/js/datapage.js`：七個資料集在瀏覽器轉 CSV、出處授權、引用格式）。
  **2026-10-27 再完成（v3.14.0，使用者看過三種樣本後決定做成功能）**：地球儀「實景視角」（`assets/js/scene.js`，卡片按鈕或 `f=名稱&sv=1`）：從港口出發 3–4 秒飛到風場、30° 俯瞰、滑鼠轉動、「海面視角」16 m、「回到地球儀」保留原畫面；機位、尺寸、基座、港口、即時出力都由 `globe.js` 的 `sceneHooks()` 提供。使用者的決定：不要影片式的長航程，只要幾秒的快速導覽；到了風場是俯瞰角、可手動改；海面視角要比樣本高一些。
  **實景視角可再做的**（都還沒做）：遠近兩塊衛星影像在接縫處顏色不同（Esri 低倍率的海面較暗），可在接縫淡出；港區建物（可用 OSM 建築輪廓拉高，ODbL 標示）；陸域地形高程（開放 DEM）；手機實機測試觸控轉動與平移。相鄰風場一起畫已完成（v3.15.0）。
  **2026-10-31 完成（v3.17.0，使用者問「地球儀視覺體驗打幾分」，本站自評 7／10 後要求改善）**：實景視角加海面（天空反射＋細浪，示意，只鋪在 Natural Earth 海岸線外；影像放水面下 6 m 免深度互搶）、大風場的到達鏡頭改站在港口側外緣看向場內；拉近時用 1:50m 陸地多邊形畫清楚海岸；即時綠圈變細；地球邊緣的國家風機淡出；全球視角的事件／港口小點每 22 px 只留一個；業主欄被截在半個括號時改加「…」。
  自評時各畫面的分數（截圖在本機測試機，軟體繪圖、衛星圖磚經代理很慢）：國家視角 8.5、全球 8、風場近看 6.5、手機 6、實景視角 5.5。**v3.17.1 再完成**（使用者選「手機近看畫出整座風場、卡片收合查證說明」）：點風場時鏡頭依整座風場的範圍與沒被抽屜／卡片擋住的區域取景（`farmView`、`flyToFarm`，實際機位載入後重新取景），順手修好飛行最後一步被 zoomFix 當成滾輪縮放的問題；卡片的查證與算法說明（`.gnote.vn`）收在「查證與計算說明」按鈕。**2026-10-31 完成（v3.18.0，使用者選「台灣離岸分期併網」）**：台灣 7 座分批併網的離岸風場依各年底併網容量分期（`tools/farm_cleanup.py` 的「台灣離岸風場分期併網」規則，每條附出處；四組查證小組的引文都以 `check_quotes.py` 核對），海龍與大彰化 2b&4 改列營運中（部分併網），中能改 2024 年計入；各年加總與能源署手冊年底容量相差 80 MW 內。地球儀加「部分併網」標籤（`partlyAt`、`partlyTag`）。
  **查不到、用推算或估計的**（要有更好的出處時更正）：允能 2021 年底 4 部（手冊推算；自由時報寫 2 部但網站擋程式無法核對）、允能 2024 年底約 73 部（手冊推算；EGCO 11 月 14 日 67 部）、海能 2022 年底約 38 部（2023-01-31「超過八成已送電」）、大彰化 2b&4 2025 年底約 252 MW（手冊推算，沃旭沒公布機組數）、彰芳西島 2023 年底仍以一期 10 部計（能源署 2024 年新增 137 部的數字推算）。自由時報（ec.ltn.com.tw）、工商時報舊網址、經濟部新聞頁都擋程式抓取，引文要換別的來源。
  **2026-10-31 再完成（v3.19.0）**：丹麥能源署登記檔機位 `tools/build_turbines_dk.py` → `data/global/turbines_dk.json`（103 座、1,324 部、4,536 MW；10 座容量對不上仍用 OSM：Brande、Brorstrup、Gilbjergvej、Hagesholm、Nørre Økse Sø、Quistrup、Southeast Nees、Tjæreborg Enge、Troldhede、Ulvemose And Bækhede Plantage——可能是本站容量有誤或鄰場混入，有空逐座查）；地球儀 `tbOf` 對丹麥先用它，卡片、實景視角與「資料來源」都標示能源署與取用月份。登記檔約每 2 個月更新，下載新檔後重跑（與 `dk_output.py` 同一份 Vinddata）。
  **2026-10-31 再完成（v3.20.0）**：英國 REPD `tools/build_repd.py` → `data/global/sources/repd_GBR.json`（887 筆對到 793 座；13 座規劃中→營運中、713 筆機組、543 筆業主、3 座點標錯的搬到 REPD 座標、新增 1 座）。**留下的**：REPD 標已除役但沒日期的 Spurness（10 MW）、Ovenden Moor（23 MW）要查除役年再寫進 `farm_cleanup.py`；76 筆對不到的紀錄多是離岸分期（Hornsea 1 Heron & Njord、Race Bank Phase 2、Walney 2 等，本站是合併一筆）與擴建（Whitelee、Clyde、Kype Muir 等已併入本站紀錄），Moor House（12 MW，Banks，2017）因附近有同字「Moor」的風場被保守略過，可人工加；本站英國陸域營運加總 15,434 MW 對官方 17,017 MW（91%）。新一季 REPD（約每季）發布後重跑。**2026-10-31 再完成（v3.21.0，使用者選「風機事故（倒塌、葉片斷裂、火災）」）**：事件 91 → 152 筆（新增 WIND-092…152，61 筆事故、20 國、50 筆接到風場；`tools/build_events.py` 的 ISO／SUB_EN／ORG_EN／FARMS／EN 都已補；研究檔 `tools/research/inc_2026-10_*.json` 已寫進表後刪除）。**沒收或要再查的**：甘肅民勤 2019 年風機倒塌、允能打樁滑移（都只有轉述、抓不到原文）；WIND-099 Loughderryduff 全場容量（NAW 7.7 MW 待核）、WIND-103 Switchgear 86 MW 待核、WIND-113 Cedar Springs 分期；原因未公布的（WIND-093、096、105、111、116、119、149）有官方調查結果時補寫。**下一批可補的類別**：台灣本地事件（施工、海纜、颱風）、近兩年的政策與社會事件（美國離岸停工令、各國競標流標）、里程碑（各國首座浮動式）。
  **2026-11-01 完成（v3.22.0，使用者說「完成一二三」：事件兩批＋查證收尾、月初例行檢查、手機與實景視角＋報告＋效能）**：事件 152 → 199（台灣 16、政策與社會 16、里程碑 15；三組查證小組、222 段引文都核對過，研究檔已刪）；7 筆原因未公布的事故再查（都還沒有正式原因，註記已更新）；丹麥登記檔機位 103 → 110 座（配對加兩種保守備援；Nørre Økse Sø、Brorstrup、Quistrup 依登記檔更正；剩 Brande、Tjæreborg Enge 試驗場與 Southeast Nees 用 OSM）；英國 Spurness、Ovenden Moor（含 Repower）更正、Lambs Hill 重複併掉、Moor House 以 REPD `PARK_OK` 新增；地球儀重疊事件記號疊成一個並標「+n」、閒置時每秒最多約 30 格、手機實景視角說明先收合；台電抓取程式逾時改 45 秒並重試一次。**例行檢查（11-01）**：15 個國外即時來源都正常；`scrape-taipower-wind` 10-31 約一半失敗（台電 d006001 逾時＋備用端點 403，已加重試，合併後看失敗率有沒有下降）；台灣月報表 4-02 仍只到 8 月、印度 MNRE 仍是 9 月 30 日（`latest_wind.py` 不用改）；`build_live_units.py` 重跑沒有新機組（AEMO 106/109、AESO 49/50、IESO 45/45），沒提交。**效能**：本機 Lighthouse 首頁 92、風電知識 87–88（第一次量到 54 是查證小組同時在跑的雜訊，重量兩次與 v3.16.0 相同）；地球儀在無頭瀏覽器用軟體 WebGL，新舊版都量到 TBT 約 78 秒，不能代表真機，要用手動 workflow `lighthouse` 對上線網站量。**觀察報告**：已用新資料重建兩版 PDF（`report/`，不進 git），要發布時手動跑 `build-report`。**留下的**：事件小組列出查不到原文的線索（1965 年澎湖後寮 50 kW、2015 年苗栗／彰化漁民抗議、3.1 期最終名單、又德解約、印度第一座風場、Charles Brush 1888、歐盟風電方案〔沒有國碼〕）；Moor House 附近的 Lambs Hill 已併掉，可順手查其他 GEM 的重複點；英國 OSM 機位沒重跑（需要 OSM 原始下載）。
  **2026-11-01 再完成（v3.22.1，使用者選「全面找重複風場」）**：新的 `tools/qa_dups.py`（同國、同名或幾乎同名、15 km 內、容量 ±10%、年份 ±2；中國、印度、越南的拼音只認完全相同）掃出 47 組，三組查證小組核對後 15 組併成一筆、28 組列進 `farm_cleanup.py` 的 `DUP_OK`，`pr-check` 加 `qa_dups.py --max 4`。**還開著的**（引文在 `tools/research/dups_2026-11_open.json`）：印度 Betul 四筆 50 MW（一組說實際是 99.5 MW 兩期，另一組說 GEM 與 The Wind Power 都是四座、199.5 MW）、希臘 Milia／Milza。**順手發現、還沒改的**：Emlichheim-Nord 刪掉後，MaStR 的北邊機組群仍掛在已刪的名稱上（要重跑 `build_mastr.py`）；「Emlichheim wind farm · 2」已在 2026-09 完工（6 部、25.4 MW），仍列預定；Mangelsdorf (Envia) 的業主可能錯（BOREAS 持有一半機組）；`turbines_de.json` 把 2002 年的 Nordex N62 配給 Mangelsdorf (Envia)、2014 年的 V112 配給 Mangelsdorf (PNE)，疑似配反；Croix de la Merotte 業主待查（JPee 或 Sergies）；Murra Warra 2 商轉年 Squadron 寫 2023；Marshall（明尼蘇達）六筆合計 18.9 MW 可考慮併成一筆；GEM 另有「Inner Mongolia Hangjin Banner Power Export 3」可能與 Hanggin Banner 3 重複；Skarhults 的業主與年份可能是從 Skarhult 抄來的。
  **2026-11-17 對話（續）**：使用者看過風電里程碑動畫試作說「效果不錯，可以做英文版、接上地球儀」→ 新的 `tools/promo/history_film.py`（每章後接 4 秒地球儀片段、片尾 QR code），英文版專案 `tools/promo/work_t_history_en/`（不進 git），說明見 `tools/promo/README*.md`「風電里程碑動畫」。動畫專案的原始檔（使用者同意收進 repo）在 `tools/promo/history/`（英文差異檔在 `history/en/`），`history_film.py setup [--lang en]` 還原成可渲染的專案。**資料問題（待修）**：`wind_farms.json` 有 2 筆名稱是亂碼——「Awel Y M‚àö¬•r offshore wind farm」（應為 Awel y Môr）與「Orkney‚àö√Øs Community Hoy wind farm」——要在 `farm_cleanup.py` 寫更名規則（附出處）並重建風場層。
  **2026-11-17 對話（v3.24.0，PR 分支 `claude/gifted-hypatia-f5vj14`）**：**風電實驗室 `#/lab` 完成**（使用者 2026-11-17：同一套關卡、國中／高中兩種難度、全部完成發證書、在對話裡一次做完）。框架 `assets/js/lab.js`＋`lab.css`，8 關在 `assets/js/lab-levels.js`（開發時的分關檔在 `assets/js/lab/l1.js`–`l8.js`，改完用 `cat` 合併，見 lab-levels.js 開頭；兩者都進 git）；每關由一位代理人撰寫、另一位從原始資料重算全部答案、再修正，16 種組合（8 關 × 兩種難度）以自動作答測試都能過關。入口：首頁「探索」橫幅、探險版首頁、教師專區活動卡（QR code 改 9 個）、頁尾；使用說明 6.3、README、CLAUDE.md、冒煙測試與效能預算都已更新。**順手修正**：台電即時資料 11-13 起多了「龍三風（註10）」，本站沒對應、全台出力少算約 277 MW → 爬蟲與 `live.js` 加上 `longC`（對到地球儀 Hai Long 2 & 3；屬哪一期待查證），爬蟲還沒對應的新機組先用台電原始機組出力補上。**審查時發現、待處理（未改）**：①Hornsea 2 的單機容量本站紀錄互相矛盾（里程碑 8.4 MW、事件 WIND-024 寫 165 × 8 MW、機型欄 SG 8.0-167 DD，風場層 1,386 MW＝165 × 8.4）→ 待查證，第 2 關已改用 London Array；②尾流模型的出處：審查者認為 Ct、k 形式出自 Katić 等 1986（Jensen 1983 用固定 2/3 初始折減），要核對 Risø-M-2411 PDF（需 pypdf）後 `lessons.js` 與第 4 關一起改；③`wind_history.json` 有一筆 2026-11-13 14:50 的異常取樣（8,374.2 MW、沒有逐機組、時間格式不對），要查爬蟲為什麼寫進去；④探險版「台灣此刻的風」寫「每戶 0.5 kW（約一年 3,600 度）」但 0.5 × 8,760 ≈ 4,380 度，用語要和台灣即時頁一致；⑤里程碑「Dongfang 26 MW offshore turbine, Fujian」寫福建，但事件 WIND-166 寫在山東東營測試基地併網 → 待查證後更正里程碑（探險版第 8 站也寫福建外海）。**風電里程碑動畫（方案 A 試作）**：專案在 `tools/promo/work_t_history/`（不進 git），7 個新場景仍在代理人撰寫中，完成後做中文版 MP4 給使用者看效果。
  **2026-11-17 每週排程（PR 分支 `claude/weekly-20261117`；只改 `tools/promo/` 與文件，網站不變、仍是 v3.23.0）**：沒有開著的 PR。**⚠ 台電即時抓取 `scrape.yml` 仍是手動停用**（`disabled_manually`，最後一次 11-15 03:00 UTC，台灣即時資料停了兩天），已再推播提醒使用者：到 Actions → scrape-taipower-wind → Enable workflow 重新啟用（排程不自己改 GitHub 設定）。停用前一週 100 次失敗 24 次，都是台電 d006001 逾時（45 秒 ×2）＋ genary.json 403；`wind-now`（19 次）、`build-standalone`（3 次）全部成功；`backfill` 11-10 失敗（台電 d006010 逾時 90 秒 ×2、另兩個候選 404），本週一次還沒跑。**到期核對**：沒有新到期項目——法國 SDES 第 3 季網址仍 404、德國 WindGuard 第 3 季還沒發布、印度 MNRE 頁面從雲端讀不到（仍用 9 月 30 日）；19995 等使用者決定、12 月初再看；美國 EIA-860M 下一版 11-24。**排程可推進的功能 ② 主題導覽影片「港口與供應鏈」完成**：`themes.py` 加 `ports`，段落：歐洲港口總覽、埃斯比約港與服務過的風場弧線、港邊製造（庫克斯港機艙廠→勒哈佛葉片與機艙廠）、亞洲（福清江陰產業園→台中港）、實景視角從港口出海（Horns Rev 3，起點是 Hvide Sande 港）；`capture.py` 的段落可加 `ls`（開頁前寫進瀏覽器的圖層開關），港口片用它關掉事件與船隻、網址加 `layer=off&pipe=0` 只看離岸風場。中文版 69 秒；中英文 MP4 與分享版已傳給使用者（成品不進 git）。下一支：③ 事件與教訓（不放製作日前三年內的事件）。
  **2026-11-24 對話（續，v3.26.1；PR #188）**：PR #187 合併後 CI 只有手機的漫畫檢查失敗（測試檢查面板框線，但手機面板在抽屜裡），改看天空底色並給手機抽屜加漫畫粗邊。代用座標再查一輪：以 SPARQL（英文標籤完全相同、行政區鏈含 GEM 的省／州、唯一項目）查 skipped 的 103 筆，只定位到羅馬尼亞 Corugea；Rocchetta Sant'Antonio、Tulcea County、Salzlandkreis 雖查到項目，但那三座風場原座標比行政區中心更準，不用（理由寫在 `fetch_gem_locations.py`）；77 筆印度村名 Wikidata 沒有項目。**下一步**：印度村名要找別的 CC0／開放地名資料（例如印度普查村界、GeoNames 需標示 CC BY），先問使用者能否用 GeoNames。
  **2026-12-05 每週排程（加在同一個 PR #195，分支 `claude/weekly-20261203`；v3.26.12）**：PR #195 還開著、CI 全綠、沒有審查意見 → 併入 origin/main 後加今天的改動。**⚠ Actions（11-28 起）**：`scrape-taipower-wind` 100 次全部失敗（台電 d006001 讀取逾時 ×3＋genary.json 403；國外來源照常 commit），`backfill` 12-01 失敗——同一原因，**仍等使用者**接台灣的 self-hosted runner 並設 `TAIPOWER_RUNS_ON`；`wind-now`（11 次）、`build-standalone`（3 次）全部成功。到期核對沒有新的（19995 與台灣表 4-02 約 12 月中、英國 ET 6.1 12 月底、年底的離岸商轉）。**資料品質 (b) 代用座標推進 1 筆**（`farm_cleanup.py`，`approx=True`，4 段引文都 OK，`tools/research/locations_2026-12-05.json`）：卡納塔克邦代用點 Bhimasamudra（NSL）50 MW → 契特拉杜爾加市（Wikidata Q46415；IFC 對 NSL Power 的揭露文件「the 50.4 MW wind power plant in Bhimasamudra」，The Wind Power 列在 Chitradurga；Bheemasamudra 村沒有 CC0 座標）。重建風場層、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`（Python 3.12）；`qa_farms.py --max 19`、`qa_dups.py --max 3`、`check_version.py` 通過。**查過沒改的**：Guttaseema、Mpr Dam（Greenko）——找不到寫縣或村名的原文（EIB 的三份 ESIA 是 Ostro、Mytrah 的專案）；Mpr Dam (Greenko) 104 MW 與 MPR Dam (Axis) 100 MW 是否同一座仍無出處（The Wind Power 的 Greenko 頁面編號已改指法國風場）；Devrahiparigi（Greenko）——GlobalData 只寫卡納塔克邦，Wikidata 的 Devara Hipparagi 只有沒座標的 taluk 項目；Langanahalli–Rangayandruga（NSL）33 MW——IFC 寫 NSL 另有「47.5 MW wind power project in Jagalur」，Rangayyanadurga 在賈加盧爾一帶，但沒有原文把 33 MW 接到 Jagalur，不改；Sogi（Ramgad）50 MW 與 Sogi & Jajikallgudda（MSPL）106 MW 仍無法判斷是否重疊；浦那代用點的 Shri Palwan、Bhendewade、Niwade 找不到縣名——MSETCL 的〈Final Grid Connectivity_Wind Power Projects〉PDF 有縣名欄位，但從雲端機器連 mahatransco.in 一直被重設，下次再試。**下一步**：MSETCL 清單（浦那代用點 6 筆、Vaspet／Jath (NSL) 重複）；其餘同上。
  **2026-12-04 每週排程（加在同一個 PR #195，分支 `claude/weekly-20261203`；v3.26.11）**：PR #195 還開著、CI 全綠、沒有審查意見 → 先併入 origin/main 再加今天的改動。**⚠ Actions（11-27 起）**：`scrape-taipower-wind` 最近 100 次全部失敗（台電步驟；國外來源照常 commit），`backfill` 12-01 失敗（台電端「所有候選資源都無法解析」）——都是同一個原因，**仍等使用者**接台灣的 self-hosted runner 並設 `TAIPOWER_RUNS_ON`（見上面 12-04 那段與 DEPLOY.md）；`wind-now`（12 次）、`build-standalone`（3 次）全部成功。到期核對沒有新的（19995 與台灣表 4-02 約 12 月中、英國 ET 6.1 12 月底、年底的離岸商轉）。**資料品質 (a)**：Betul 仍卡住（web.archive.org 從雲端機器仍被切斷）。**(b) 代用座標推進 5 筆**（`farm_cleanup.py`，`approx=True`，13 段引文都 OK，`tools/research/locations_2026-12-04.json`）：安得拉邦代用點 Sandla 50 MW → Vidapanakal 村（業主公司簡介「Vidapanakallu, Anantapuram District」）；Kandimallayapalli（PTC）49 MW → Brahmamgari Matham（PTI：PTC Energy「at Kandimalayapalli in Kadapa district」；維基百科寫 Brahmamgari Matham 即 Kandimallayapalle）；Burgula (Mytrah) I 37 MW、II 11 MW → Burugula 村（ADB／IIFCL 2019 盡職調查：Burgula、Racherla〔Peapully 區〕與 Kunukuntla〔Owk 區〕，庫爾努爾縣；The Wind Power 列 37.4＋11 MW）；卡納塔克邦代用點 Savalsung（Mytrah）95 MW → 同一份 ADB 報告的 Savalsang 座標（北緯 17°06′、東經 75°44′，比賈布爾縣）。重建風場層、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`（以 Python 3.12，與 CI 相同）；`qa_farms.py --max 19`、`qa_dups.py --max 3`、`check_version.py` 通過。**查過沒改的**：Guttaseema 80 MW（GlobalData 稱「Palakonda Wind Farm – GEH」，Palakonda 山在卡達帕縣，但沒有原文寫縣名）；Devrahiparigi（Greenko）100 MW（應是比賈布爾縣 Devara Hipparagi，The Wind Power 列它與 Basavana Bagewadi 相距 0 km，但沒有原文）；Bhimasamudra（NSL）50 MW 與 Langanahalli–Rangayandruga（NSL）33 MW（The Wind Power 寫契特拉杜爾加縣，Wikidata 沒有村子項目；UNFCCC 的 NSL 27.65 MW CDM 專案 0998 的 PDD 可能有座標，下次查）；Sogi（Ramgad）50 MW 可能與 Sogi & Jajikallgudda（MSPL）106 MW 重疊（Ramgad 屬 MSPL 集團，要先查重複）；Vayaputra、Blyth（Atria）找不到地名出處。**下一步**：上面這幾筆的線索，以及 12-03 留下的 Vaspet／Jath (NSL)、Bramanvel、Mpr Dam／MPR Dam 可能重複。
  **2026-12-03 每週排程（PR 分支 `claude/weekly-20261203`；v3.26.10）**：PR #194 已合併，沒有開著的 PR。**⚠ Actions：`scrape-taipower-wind` 仍然全部失敗**（11-26 起 99 次全敗，最後一次成功 11-27 09:00 UTC，台灣即時資料已停約 6 天半；台電 d006001 讀取逾時 ×5＋genary.json 403，國外來源照常 commit）——**仍等使用者決定**是否改在台灣的執行環境抓台電（部署變更）。`wind-now`（15 次）、`build-standalone`（4 次）全部成功；`backfill` 12-01 失敗（台電端）。到期核對沒有新的（19995 與台灣表 4-02 約 12 月中、英國 ET 6.1 12 月底、年底的離岸商轉）。**資料品質 (a)**：Betul 仍卡住（web.archive.org 與 useipl.com 從雲端機器仍連不上）。**(b) 代用座標推進 4 座**（`farm_cleanup.py`，`approx=True`，16 段引文都 OK，`tools/research/locations_2026-12-03.json`）：馬哈拉施特拉邦（浦那代用點）Jath (CLP) 60 MW → GEM 的 Jath 點（Gamesa 訂單「Jath wind farm in the Sangli district」）；Chilarewadi（NSL）52 MW → Mhaswad 鎮（IFC：Chilarwadi 村、Man 區、薩塔拉縣；村子沒有 CC0 座標，名錄寫最近城鎮 Mhaswad 22 km）；安得拉邦代用點 Belguppa (Greenko) 101 MW → Beluguppa 村（Wikidata；ADB 報告「100.8 MW Wind Project in Beluguppa, Anantapur District」）；Rayala · 2A → 同一 GEM 頁其他各期的點。重建風場層、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`；`qa_farms.py --max 19`、`qa_dups.py --max 3`、`check_version.py` 通過。**查過沒改的**：Vaspet (NSL) 38 MW——power-technology 有「Jath Vaspet Wind Farm – NSL」40 MW、ADB 寫 NSL 的 Vaspet 49.5 MW（33 × 1.5 MW，桑格利縣），可能與本站 Jath (NSL) 40 MW 是同一座，要先查重複再定位；Bramanvel (Tata) 11 MW——位置應是杜勒縣 Brahmanvel，但精選紀錄「Brahmanvel」528 MW 已是整區彙總，搬過去可能重複；Niwade (Tata)、Shri Palwan (NSL) 找不到縣名；Mpr Dam (Greenko) 104 MW 與 MPR Dam (Axis) 100 MW 可能同一座（待查）。**下一步**：安得拉邦代用點剩 Guttaseema、Sandla、Vayaputra、Burgula 兩筆、Kandimallayapalli、Blyth；卡納塔克邦（12.975, 77.726）Devrahiparigi、Savalsung、Sogi、Bhimasamudra、Langanahalli；上面兩組可能的重複。
  **2026-12-02 每週排程（同一個 PR #194，分支 `claude/weekly-20261201`；v3.26.9）**：PR #194 還開著、CI 全綠、沒有審查意見 → 這週的改動加在同一個分支（先合併 origin/main）。**⚠ Actions：`scrape-taipower-wind` 仍然全部失敗**（11-25 起最近 100 次全敗，最後一次成功 11-27 09:00 UTC，台灣即時資料已停約 5 天半；台電 d006001 讀取逾時 ×5＋genary.json 403，國外來源照常 commit）——**仍等使用者決定**是否改在台灣的執行環境抓台電（部署變更）。`wind-now`（16 次）、`build-standalone`（6 次）全部成功；`backfill` 12-01 失敗（台電端，同上）。到期核對沒有新的（19995 約 12 月中、台灣表 4-02 12 月中、英國 ET 6.1 12 月底、年底的離岸商轉）。**資料品質 (b) 代用座標推進 3 座**（拉賈斯坦邦代用點 26.5728, 73.8389 → 傑伊瑟爾梅爾縣中心 26.9133, 70.9139，`approx=True`，引文都 OK，`tools/research/locations_2026-12-02.json`）：Tejuva (CLP) 101 MW（Suzlon 完工消息「located at Tejuva in Jaisalmer」＋The Wind Power Tejuva 第 2 部分 48 × S97）；Jaisalmer (Adani) I、III 各 100 MW（GEM 為 2022 年商轉引用 Adani 在傑伊瑟爾梅爾的 600 MW 風光混合電廠；與本站「Jaisalmer (Adani) hybrid II」105 MW 是否重疊未查，`qa_dups` 沒報）。重建風場層、覆蓋率、core／more、foundations、market_shares；`qa_farms.py --max 19`、`qa_dups.py --max 3`、`check_version.py` 通過。**查過不能用的**：Varshamedi (GSPL) 32 MW／(GACL) 15 MW——GEM 寫「Varshamedi, Rajkot」，但唯一的 Varsamedi 村在卡奇縣 Anjar 區（census2011 村代碼 506728），The Wind Power 的 Varshamedi 點也只是拉傑果德市中心，找不到把 GSPL 32 MW 接到 Anjar 的出處，先不動；Tejuva 的 CDM 文件（UNFCCC 5845，Giriraj）有村子位置但網站擋程式、`check_quotes` 無法核對。**下一步**：拉賈斯坦邦代用點剩 Orchid（跨兩邦，不移）、Jodhpur (CEPCO) 39 MW、Violet 33 MW（GEM 只寫邦名，要找業主文件）；古吉拉特邦代用點剩 Jamanwada、Kotiya、Jamanvada (Orient)、Jamnagar (CEPCO)；拉傑果德市中心 9 筆（Varshamedi 兩筆、Rajpara 等）；Betul 等 archive 可連時再查。
  **2026-12-01 每週排程（PR 分支 `claude/weekly-20261201`；v3.26.8）**：PR #193 已合併，沒有開著的 PR。**⚠ Actions：`scrape-taipower-wind` 自 11-27 09:30 UTC 起仍然全部失敗**（11-24 起最近 100 次全敗，最後一次成功 11-27 09:00 UTC，已約 4 天半；台電 d006001 讀取逾時 ×5＋genary.json 403；從雲端機器連 d006005 也收不到資料 → 台電端或擋海外連線，不改程式；國外即時來源照常 commit），已再推播；**要使用者決定**是否改在台灣的執行環境抓台電（部署變更）。`wind-now`（17 次）、`build-standalone`（9 次）全部成功；`backfill` 12-01 排程那次失敗（台電 d006010 三個候選都逾時 90 秒），11-24 也失敗，都是台電端。**到期核對**：19995（`grid_status.json`）仍到 10 月 31 日（11 月份依上次晚一個月的節奏約 12 月中出現；台電網址從雲端連不上，無法直接看）；德國 WindGuard 仍只有上半年（第 3 季頁面 404）；台灣表 4-02 12 月中；英國 ET 6.1 12 月底。**資料品質 (a)**：Betul 仍卡住（web.archive.org 仍被切斷）。**(b) 代用座標推進 4 座**（`farm_cleanup.py`，`approx=True`，引文都 OK，`tools/research/locations_2026-12-01.json`）：Mahidad (CLP)（拉傑果德市中心）與 Mahidad (Goenka)（GEM_LOC 縣中心）→ Chotila 鎮（The Wind Power 的 Mahidad 四段 61＋25.2＋50.4＋26 MW＝本站四筆，50.4 MW 段 63 部 E53＝GlobalData 的 Mahidad-CLP）；Rojmal (Goenka)（GEM_LOC 阿姆雷利縣中心）→ 與另四筆 Rojmal 同一點（依地名與總量，The Wind Power 的分段沒有 70 MW）；Surajbari (MSPL)（州代用點）→ The Wind Power 的 Surajabari 點（卡奇縣，30 MW 段＝MSPL 50 × 0.6 MW；兩個 Vestas 段是 Continuum 的 Surajbari，GEM 精確點在 Bhachau 區、約 2 km 外）。**建置改動**：`farm_cleanup.apply()` 原本讓 GEM_LOC 規則在逐筆規則之後套用、會把查證過的座標蓋回縣中心 → 現在縣、市層級的 GEM_LOC 不蓋掉逐筆規則改過的座標（鄉鎮層級照舊，所以羅馬尼亞 Corugea 不受影響）。重建風場層、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`；`qa_farms.py --max 19`、`qa_dups.py --max 3`、`check_version.py` 通過。**查過不能用的**：Jamanwada (Mytrah)——The Wind Power 的點是布傑市中心，人口普查的 Jamanvada 在朱納格特縣 Kodinar 區（不是卡奇縣）；Kotiya (Oil India) 27.3 MW——Millennium Post 只寫「Kotiya in Gujarat」，The Wind Power 的點也是同一個州代用點；Jamanvada (Orient)、Jamnagar (CEPCO) 沒查。**下一步**：古吉拉特邦代用點剩 Jamanwada、Kotiya、Jamanvada (Orient)、Jamnagar (CEPCO)；其他邦的代用點（拉賈斯坦 26.91, 70.91、馬哈拉施特拉 18.64, 73.85 等，多數是 GEM_LOC 縣中心）照 The Wind Power 分段＋村莊名錄的方法；Betul 等 archive 可連時再查。
  **2026-11-30 每週排程（PR 分支 `claude/weekly-20261130`；v3.26.7）**：PR #192 已合併，沒有開著的 PR。**⚠ Actions：`scrape-taipower-wind` 自 11-27 09:30 UTC 起仍然全部失敗**（11-23 起 100 次裡 11-27 後全敗，約 3.5 天；台電 d006001 讀取逾時 ×5＋genary.json 403；從雲端機器連 d006001 也 40 秒收不到資料，data.gov.tw 資料集 8931 的資源網址沒變 → 台電端或擋海外連線，不改程式；國外即時來源照常更新），已再推播；若持續，可能要在台灣的執行環境（部署變更，**要使用者決定**）。`wind-now`（17 次）、`build-standalone`（10 次）全部成功；`backfill` 11-24 排程那次失敗（台電 d006010 404／逾時，同日手動成功），下一次今晚。**到期核對**：台灣表 4-02 仍只到 9 月；EIA-860M 已是 10 月版；沒有其他到期項目。**資料品質**：(a) Betul 仍卡住（web.archive.org 從雲端機器仍被切斷、useipl.com 憑證不符）。**(b) 代用座標推進 4 座**（`farm_cleanup.py`，`approx=True`，引文都 OK，`tools/research/locations_2026-11-30.json`）：Vagarai (Mytrah)（The Wind Power 第 1 部分 67×1.5 MW＝GlobalData 的 Mytrah Vagarai；帕拉尼東北約 15 km）、Pushpathur（Ramco 42 MW；Wikidata 村莊座標，villagemaps 帕拉尼區）、Mahidad（61 MW）與 Mahidad (Mytrah)（25 MW）→ Chotila 鎮（全國唯一的 Mahidad 村在蘇倫德拉納加爾縣 Chotila 區）。重建風場層、覆蓋率（3.12）、`farm_points`／core／more、`foundations`、`market_shares`；`qa_farms.py --max 19`、`qa_dups.py --max 3`、`check_version.py` 通過。**查過不能用的**：The Wind Power 對 Shri Palwan、Devrahiparigi、Burgula、Pushpathur、Jamanwada（布傑市）、MPR Dam（阿南塔布爾市）給的都是州或城市中心；Nimbagallu (Greenko) 其實已在正確位置（GEM 座標＝The Wind Power 的點，不在代用點上，`gem_locations` 的 skipped 清單有這類，篩選時要先排除不在代用點上的）。**下一步**：同一座 Mahidad 的另兩筆——Mahidad (CLP)（拉傑果德市中心點）與 Mahidad (Goenka)（GEM_LOC 放在蘇倫德拉納加爾縣中心）——是否一起移到 Chotila；Jamanwada、Surajbari（The Wind Power 寫卡奇縣）找村子所屬的區；其他印度代用點照同法（The Wind Power 分段容量對應＋村莊名錄）。

  **2026-11-29 每週排程（加在同一個 PR #192，分支 `claude/weekly-20261128`；仍是 v3.26.6，加在同一段更新紀錄）**：PR #192 CI 全綠、沒有審查意見，先併入 origin/main 再加今天的改動。**⚠ Actions：`scrape-taipower-wind` 仍然全部失敗**——最後一次成功 11-27 09:01 UTC，之後約 2.5 天每次都失敗（台電 d006001 讀取逾時 ×5＋genary.json 403；從雲端機器連 d006001 也是 30 秒收不到資料，台電端，不改程式），已推播給使用者；PR #192 合併後國外即時來源會照常更新。`wind-now`、`build-standalone` 全部成功；`backfill` 下一次 11-30（上次 11-24 排程失敗是台電逾時）。**到期核對**：沒有新的到期項目（台灣表 4-02 12 月中；19995 12 月初；德國 WindGuard 第 3 季、英國 ET 6.1 12 月）。**資料品質 (b) 代用座標**：印度古吉拉特邦 4 筆「Rojmal」（塔塔 154、NTPC 50、Adani 30、Green Infra 22 MW）原在邦中心代用點（22.541, 73.433，瓦多達拉附近）→ 改到 The Wind Power 的 Rojmal 點（22.0031, 71.4804，該站標「不精確」，`approx=True`）：GEM 6 筆 Rojmal 合計 352 MW 正好等於 The Wind Power 的總量，點位離賈斯丹 22 km、巴布拉 27 km，與塔塔新聞稿「分布在拉傑果德、阿姆雷利、博塔德三縣」相符；引文 OK（`tools/research/locations_2026-11-29.json`）。重建風場層、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`；`qa_farms.py --max 19`、`qa_dups.py --max 3`、`check_version.py` 通過。**沒改的**：塔塔容量 154 MW（塔塔自己寫 100 MW；The Wind Power 分成 100＋54 MW，54 MW 那部分業主待查證）；Goenka（GEM_LOC 放在阿姆雷利縣中心 20.87, 70.75，看起來偏南，Rojmal 村在博塔德縣 Gadhada 區，Wikidata 沒有項目、也查不到 CC0 座標）與 GIPCL（自己的點）不動；Wikidata API 今天仍限流（SPARQL 可用）。**下一步**：塔塔 54 MW 業主；Goenka 是否也該移到同一點；印度其他代用點照環評報告法；看台電恢復沒有。
  **2026-11-28 每週排程（PR 分支 `claude/weekly-20261128`；v3.26.6）**：PR #191 已合併，沒有開著的 PR。**⚠ Actions：`scrape-taipower-wind` 自 11-27 09:30 UTC 起連續約 29 小時、62 次全部失敗**（台電 d006001 讀取逾時 ×5 再加 genary.json 403，台電端；從雲端機器連線也被切斷）；**我們這邊的問題**：台電那一步失敗時整個工作就停了，國外 15 個即時來源也跟著停更、什麼都沒 commit → `scrape.yml` 改成台電那一步 `continue-on-error`，國外來源照跑、照 commit，最後一步再讓整次執行標成失敗（狀態頁仍看得到台電失敗）。`wind-now`、`build-standalone` 全部成功；`backfill` 11-24 排程那次失敗（台電 d006010 逾時，同日手動那次成功；下一次 11-30）。**到期核對**：**法國 SDES 第 3 季已發布** → 「最新可得」改為 2026-09（陸域 24,616.7、離岸 2,316.2 MW，讀各省季度試算表「Total France」；這一期把 2025 年底陸域修正為 23,952.4 MW，本站 2025 仍用 23,992，同一數列所以直接用，說明已寫），重跑 `build_country_stats.py`；台灣表 4-02 仍只到 9 月；德國 WindGuard 第 3 季還沒有（404）。**資料品質 (a) 重複**：「Mokal (Rsmml)」與「Mokla」確認是同一座——RSMML 官網的逐期表（9 期 106.3 MW）在 Mokal 只有第 VIII 期 31.5 MW、15 × 2,100 kW、2010-03-31 → `dup()` 保留有鄉鎮座標的「Mokla」，容量改 31.5 MW（引文 OK，`tools/research/dups_2026-11-28.json`）。重建風場層、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`；`qa_farms.py --max 19`、`qa_dups.py --max 3`、`check_version.py` 通過。**沒做成的**：Betul（useipl.com 轉 https 憑證不符、web.archive.org 仍被切斷）；印度「Rojmal (Tata)」154 MW——Tata Power 2026-05 新聞稿寫 Rojmal 專案 100 MW（兩期各 50 MW、50 部 2 MW、輪轂 80 m、2017-01 商轉）、分布在拉傑果德、阿姆雷利、博塔德三縣，與 GEM 的 54＋100 MW 不符，且 Wikidata 這次限流查不到 Rojmal 村 → 下次先核對容量再定位。**下一步**：Rojmal 容量與位置；印度其他代用點照環評報告法；合併後看一次台電恢復沒有。
  **2026-11-27 每日排程（加在同一個 PR #191，分支 `claude/weekly-20261126`；v3.26.5）**：PR #191 CI 全綠、沒有審查意見，今天的改動加在同一分支（先併入 origin/main）。**Actions（11-26 至 11-27）**：`scrape-taipower-wind` 11-26 全部成功、11-27 31 次失敗 11 次（台電 d006001 讀取逾時 ×5 再加 genary.json 403，台電端，不改程式）；`wind-now`、`build-standalone` 全部成功。**到期核對**：沒有到期項目。**資料品質 (b) 代用座標推進 5 座**（`farm_cleanup.py` 的 `fix(..., approx=True)`，引文都 OK，紀錄在 `tools/research/locations_2026-11-27.json`）：印度 Maniyachi（252 MW，Mytrah）依 2018 年環境與社會影響評估的場址兩角點中點移到圖蒂戈林縣（原本偏北約 150 km）；Kaladongar（75.6 MW）、Mokal（Hindustan Zinc 79.8 MW、Mytrah 42 MW）依 The Wind Power 分期（城市 Jaisalmer，容量逐期對上）與 GlobalData／CleanTechnica 移到傑伊瑟爾梅爾市（原本在科塔附近或古吉拉特邦，偏離 530–550 km）；捷克 Červený kopec – Rejchartice 移到 Bruntál 縣的 Rejchartice 村、容量 13.8 MW——11-20 記下的州別矛盾已解開：Novinky 寫這座山跨兩州、風機在 Norberčany、Dvorce 等四個鄉鎮。重建風場層、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`；`qa_farms.py --max 19`、`qa_dups.py --max 3`、`check_version.py` 通過。**新發現、還沒處理**：「Mokal (Rsmml)」（32 MW、2010、RSMML，在 Jaisalmer 市的代用點）與「Mokla」（32 MW、2010、RSMML，27.12, 70.62）很可能是同一座（名稱不同、相距約 30 km，`qa_dups` 抓不到），要找出處後寫 `dup()`；Kaluneerkulam（NLC 51 MW）只查到「Tirunelveli 縣」，Wikidata 有兩個同名村（Tirunelveli 與 Tenkasi 縣）且都沒座標，不改。Monte Narbone、Parco La Rocca 仍查不到；Serro di Luca 的原座標已在 Rocchetta Sant'Antonio，不必改。**下一步**：Mokal (Rsmml)／Mokla 重複查證；印度其他代用點可照同法找環評報告（EIB、ADB、openlandcontracts 的 Mytrah 報告有場址座標）。
  **2026-11-26 每週排程（PR 分支 `claude/weekly-20261126`；v3.26.4）**：沒有開著的 PR。**⚠ main 有合併殘留**：PR #188（v3.26.1）在 v3.26.3 之後合併，CI 的版本檢查已失敗但仍合併，留下 `core.js` 兩行 `WW.VERSION`（`check_version.py` 讀到第一行 3.26.1）與兩份 CHANGELOG 中 v3.26.1 排在 v3.26.3 上面 → 本 PR 合成一行 3.26.4、調整順序。**Actions（11-19 至 11-26）**：`scrape-taipower-wind` 11-24 起 100 次全部成功；`wind-now`、`build-standalone` 全部成功；`backfill` 11-24 排程那次失敗（台電 d006010 逾時，前次已記，不改程式）；pr-check 在 `claude/weekly-20261125` 與 `claude/fix-comic-smoke` 失敗都是版本號（就是上面的殘留）。**到期核對**：沒有到期項目（台灣表 4-02 12 月中；19995 12 月初；EIA-860M 下一版 12 月底）。**資料品質 (c) 離岸輪轂高度**：法國 EFGL 補 104 m（Banque des Territoires 2025-06 新聞資料袋同一段：葉輪 164 m、葉尖總高 186 m、葉尖距海面最低 22 m，22 + 164 = 186 確認以海平面起算，186 − 82 = 104 與同段機艙高相符；引文 OK，`build_foundations.py` 已重跑）。**查過但不採用**：EolMed（Qair 2025-09 資料袋沒有高度）、Provence Grand Large（葉尖 174 m 與 2017 環評葉輪 154 m 在不同文件）、Vineyard Wind 1（electrek 同句「220 m 葉輪、248 m 高」沒寫基準；248 − 110 = 138 與 USWTDB 137.5 相近，記為線索）、西南海實證（電子新聞「海床到頂端約 100 m」與 157 m 矛盾）、Dogger Bank A、TetraSpar、WindFloat 1、Gunfleet Sands 3、彰芳暨西島、大彰化、五島都沒有新的可用原文；線索寫在 `tools/research/hub_2026-10u_DQ.json`。**下一步**：Vineyard Wind 1 找有寫「海平面以上」的建成高度；EolMed 輪轂；或回到 (b) 代用座標。
  **2026-11-25 每週排程（PR 分支 `claude/weekly-20261125`；v3.26.3）**：PR #189 已合併，沒有開著的每週 PR（#188 是對話的分支，不動）。**Actions（11-24 至 11-25）**：`scrape-taipower-wind` 11-24 合併推送重試後 30 次全部成功；`backfill` 11-24 排程那次失敗（台電 d006010 讀取逾時 90 秒 ×2、另兩個候選 404，台電端，不改程式；同日手動那次成功）；`wind-now`、`build-standalone` 全部成功。**到期核對**：**EIA-860M 10 月版已上線** → 美國「最新可得」改為 2026-10（陸域 166,333.5、離岸 1,687.0 MW；Revolution Wind 715 MW 自 10 月列為運轉中，9 月版重算 165,970／972 與表上相同），重跑 `build_country_stats.py`；台灣表 4-02 仍只到 9 月（12 月中再看）。**資料品質 (c) 日本離岸尺寸**：福島 FORWARD 補水深 120 m、輪轂 66.2–105 m、葉輪 167 m（經產省綜合評價報告 study088＋聯盟簡介）；北九州市沖實證機補輪轂約 80 m、葉輪約 83 m（NEDO 報告；水深 D.L.−14 m 是設計暫定值，沒寫）。引文都 OK（核對要 `pip install pypdf`）。**查過但沒寫的**：酒田港（Vestas 2 MW×5 洋上）找不到輪轂高度；五島市沖戶田只寫「全長 176.1 m、葉輪 80 m」（全長含水下浮體，不是輪轂）；石狩灣新港與神栖第 2 的水深仍查不到。**下一步**：日本剩酒田港、五島市沖的輪轂與石狩、神栖 2 的水深；或回到 (b) 代用座標（Borey）。
  **2026-11-24 每週排程（PR 分支 `claude/weekly-20261124`；v3.26.2，跳過留給 PR #188 的 v3.26.1）**：沒有開著的每週 PR（#188 是對話的分支，不動）。**Actions（11-17 至 11-24）**：`scrape-taipower-wind` 11-23 起由外部排程恢復（每 30 分鐘），52 次失敗 3 次——2 次是台電 d006001 逾時＋ genary.json 403（不改程式），**1 次（11-24 07:30 UTC）是推送與合併 PR 撞在一起被拒，`scrape.yml` 原本沒有重試 → 已改成先拉再重推、最多 4 次**；`backfill` 3 次失敗 1 次（台電 d006010 逾時，同日手動那次成功）；`wind-now` 19 次、`build-standalone` 7 次全部成功。**到期核對**：台灣表 4-02 仍只到 9 月（已用）；EIA-860M 10 月版 11-24 還沒上線（`october_generator2026.xlsx` 轉址）→ 下次排程再看。**資料品質 (c) 離岸輪轂高度**：北九州響灘補 110 m（windfarm.work 風場頁；業主商轉公告同段「葉輪 174 m、葉尖距海面約 200 m」相符；引文 OK）。查過但不採用：五島市沖 windfarm.work 寫 61.1 m，與戶田簡報線索 56 m 不一致；Outer Dowsing 尾流評估表 2-1（規劃審查文件）列 Lynn／Inner Dowsing 80 m、Hornsea 2 116 m（MSL），但同表 Lincs 85、Race Bank 110、Westermost Rough 110 都和本站已查證值（100／100／102）不符，是依風氣候檔高度取整的模型假設；台灣大彰化 1&2a、2b&4、海龍、彰芳暨西島仍找不到建成輪轂高度的公開原文（沃旭案例研究 PDF、NS Energy、Power Technology、英日中文維基都沒有）；The Wind Power 免費頁不顯示輪轂高度。**下一步**：windfarm.work 對其他日本風場也有輪轂高度，可用來核對；越南潮間帶風場（V150-4.2、SG 5.0-145）可試越南文施工新聞；Betul 仍卡住。
  **2026-11-24 對話（續，v3.25.0；分支 `claude/home-7d-gap` 之後的新分支 `claude/globe-themes`）**：使用者要地球儀能換配色，看過樣本後決定深色、淺色白天、漫畫三種都做、都能切換（列為「排程可推進的功能」第 2 項，分 5 段）。第 1 段完成：「檢視 › 配色」、網址 `gt=`、`tools/build_globe_themes.py` 產生 `globe-themes.css`、淺色地形底圖、深色風粒子、標籤白色光暈；axe 深淺兩種都沒有違規。同一天接著完成第 2–5 段（v3.25.1 資料用色與實景視角、v3.26.0 漫畫風格與冒煙測試；分支 `claude/globe-themes-2`）：淺色資料用色每個記號對淺色海面與陸地 ≥ 3:1、三種色盲模擬下兩兩 ΔE ≥ 12；axe 三種配色都沒有違規。**要使用者在真的裝置上看一次**三種配色（尤其手機與投影）。
  **2026-11-24 對話（v3.24.4；分支 `claude/home-7d-gap`）**：使用者手動跑的 `backfill` 成功，11-04、11-13 的 `mx` 已重算（2,320.3／352.4 MW）。首頁「過去 7 天」曲線在桌機與手機都消失、冒煙測試失敗：原因是取樣中斷八天後 `wind_history.json` 重新累積、不到 24 小時就不畫。改成滿 2 小時、3 點就畫並寫明「只有某時以後」，更少時顯示「重新累積中」；冒煙測試接受該說明；`pr-check` 的瀏覽器工作加時間上限（11-23 安裝 Playwright 卡 6 小時才取消）。
  **2026-11-23 每週排程（PR 分支 `claude/weekly-20261123`；v3.24.3）**：沒有開著的 PR。**⚠ `scrape.yml` 已重新啟用（11-23 12:31 台灣時間），但之後 10 小時一次都沒被觸發**（最後一次是 11-23 04:31 UTC 的手動執行，在爬蟲修正合併前、失敗）；排程由 cron-job.org 經 GitHub API 觸發，停用期間 API 一直回錯誤，cron-job.org 可能已自動停用該工作 → 已推播請使用者到 cron-job.org 檢查並重新啟用（權杖一起確認）。`wind-now`（11-16 起全部成功）、`build-standalone`（11-21、11-23）成功；`backfill` 11-17 成功、今天的那次在 19:23 UTC。**到期核對**：沒有到期項目（EIA-860M 明天 11-24 發布；台灣表 4-02 12 月中；19995 12 月初）。**資料品質 (b)：65 座中國營運中風場從地級市中心改到 GEM 寫的縣**——檢查 `gem_locations.json` 時發現自動定位在縣名對不到時會退到地級市，例如新疆木壘（GEM 拼成「Mori」）17 座落在 239 km 外的昌吉市、奇台 5 座（183 km）、內蒙古達茂旗 16 座落在包頭市（126 km）、巴里坤 8 座落在哈密市（95 km）。`fetch_gem_locations.py` 的 `apply_manual` 改成 `MANUAL_PLACES` 也能取代這種退到市的結果（人工項目檢查不過就保留原結果），以 SPARQL 核對 17 個縣級 Wikidata 項目與所在地級市後加進表（43 種地點文字）。重建風場層、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`，`qa_farms.py --max 19`、`qa_dups.py --max 3` 通過。**沒改的**：鐘祥市（GEM 寫襄陽、實屬荊門）、遼陽縣（GEM 寫鞍山）——縣與地級市矛盾；伊州區的座標與哈密市相同；「Shazhubao, Gonghe County, Haixi AP」被放到海西州中心，但共和縣（沙珠玉鄉）屬海南州，GEM 自相矛盾，沒改（可再查）。**下一步**：同樣的方法可以查其他國家「退到市」的結果（印度多是縣，Wikidata 有）；或回到 (c) 離岸輪轂高度。
  **2026-11-23 對話（只改爬蟲，網站不變、仍是 v3.24.2；分支 `claude/fix-genary-columns`）**：使用者問「有幾天出現不合理的容量」→ 查到 **11-04 18:20 與 11-13 14:50** 兩次取樣是主端點失敗、改用備用端點 genary.json 時讀錯：genary.json 新版多一欄分組（「陸域風力台電自有(註13)」等），舊程式把分組當名稱、把**裝置容量當出力**，全台風電記成 8,374 MW（＝ 2 × 4,187.1，含小計），每日存檔那兩天的最高出力 `mx` 也被記成 4,187.1。修正：`genary_cols()` 同時讀新舊兩種欄位並略過任何欄位含小計的列；一座風場都對不到的快照不寫入（執行失敗，保留上一次資料）、也不記進每日取樣；`load_farm_daily()` 載入時刪掉那兩次讀錯的取樣（`BOGUS_KEYS`）與當天的 `mx`，每週回補 `--remax` 會從 git 歷史重算（本機驗證：11-04 → 2,320.3 MW 00:10、11-13 → 352.4 MW 13:50）。**合併後**：每週回補只看最近 21 天，11-04 在 11-25 之後就超出範圍；合併後請手動跑一次 `backfill-taipower-wind-history`，或等下次排程（11-13 仍在範圍內）。
  **2026-11-23 對話（只改爬蟲，網站不變、仍是 v3.24.2）**：使用者重新啟用 `scrape.yml` 後，手動跑的第一次仍失敗（台電 d006001 兩次 45 秒逾時＋ genary.json 403）。從雲端測試機測：失敗時約 8 秒就被切斷、成功時 1–2 秒，所以 `taipower_wind_scraper.py` 改成主端點每次最多等 20 秒、試 5 次、間隔 3／6／10／15 秒（約 2.5 分鐘內），最後才試備用端點（使用者同意）。**下次排程注意**：重新產生 `docs/data-coverage*.md` 等文件時用 `python3.12`（與 `pr-check` 相同），Python 3.11 的浮點加總會差 1 MW 而讓檢查失敗（11-22 遇過）。
  **2026-11-22 每週排程（同一個 PR #181，分支 `claude/weekly-20261121`；仍是 v3.24.2，加在同一段更新紀錄）**：PR #181 還開著（CI 全綠、沒有審查意見），併入 origin/main 後加在同一分支。**⚠ `scrape.yml` 仍是手動停用**（最後一次 11-15 03:00 UTC，台灣即時資料已停一週）→ 已再推播。`wind-now`（11-15 起 20 次）、`build-standalone`（5 次）、`backfill`（1 次）全部成功。**到期核對**：沒有到期項目（EIA-860M 11-24；台灣表 4-02 12 月中；19995 12 月初再看一次）。**資料品質 (a)**：Betul 仍卡住——archive.org 的查詢介面知道有 2025-09-17 的 useipl.com/about_useipl.html 快照，但 web.archive.org 從這台機器仍是連線被切斷（http 403），archive.ph 也連不上。**(b) 代用座標推進 1 座**：義大利 Alcantara（47.6 MW）原本在義大利國土中心（翁布里亞），依當地報導（tempostretto：「Alcantara Nord／Sud」兩標段在 Fondachelli Fantina 與 Francavilla 之間的山脊；gazzettajonica：Antillo 15、Fondachelli 19、Francavilla 29 部）與 Iberdrola 的 Messina-Agrigento 風場群（energias-renovables）改到墨西拿省三鎮的加權中心（概略）；引文都 OK，寫進 `tools/research/locations_2026-11.json`。重建風場層、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`，`qa_farms.py --max 19`、`qa_dups.py --max 3` 通過。**查過但不改的**：Monte Durra（Moncada，26 MW）——環境部 VIA 文件寫 Monte Durrà 山在 Licata 境內（「Portella di Naro」新案），但沒有出處把既有的 Moncada 風場連到那座山，等於用風場名稱當地名（要使用者決定），線索記在 research 檔；Monte Narbonne 只查到「Agrigento」；Rheinland（EFI Wind）仍找不到；(c) 北九州響灘的輪轂高度仍沒有可引原文。**下一步**：若使用者同意「風場名稱＝地名、且有官方文件證明該地名在某市鎮」可以定位，Monte Durra 可改到 Licata；否則轉做 (c) 或等 GEM 新版。
  **2026-11-21 每週排程（PR 分支 `claude/weekly-20261121`；v3.24.2）**：PR #180 已合併，沒有開著的 PR。**⚠ `scrape.yml` 仍是手動停用**（最後一次 11-15 03:00 UTC，台灣即時資料已停六天多）→ 已再推播。`wind-now`、`build-standalone`、`backfill`（11-17）全部成功。**到期核對**：沒有到期項目（EIA-860M 11-24；台灣表 4-02 12 月中）。**資料品質**：(a) Betul 仍卡住（web.archive.org 從雲端機器仍被切斷）；Milia／Milza 早在 11-08 結案（不同風場）。**(b) 代用座標再推進 4 座**（`farm_cleanup.py`，兩個查證小組平行找、引文都 OK）：Tyligulska（烏克蘭，Anatolivka 村，概略）、Nhơn Hòa（越南 Chư Pưh 縣，概略）、Odón de Buen（西班牙，兩座風機的中心，概略）、Lucus Power（義大利 Melfi，風機位置；19.8 MW、6 部 G132）。重建風場層、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`，`qa_farms.py --max 19`、`qa_dups.py --max 3` 通過。**查過但不改的**（線索與核對過的引文在 `tools/research/locations_2026-11.json`）：Dhofar（地名 Harweel 確定，但 Wikidata 沒有這個地點、風場項目的座標沒出處）；哈薩克 Sofievskaya、Jasil Jel 與越南 Dong Hai 1（在薄寮、不是茶榮）、德國 Borne 的現有座標其實已在 1–4 km 內；Alcantara（墨西拿省三個市鎮，但當地報導是 63 部 57.6 MW，與 GEM 的 56 部 47.6 MW 不符）；Parco La Rocca、Rheinland 找不到；Ventus Nord-2 已在 Casimcea，Transelectrica 的 2013-10-01 是試運轉日期、不當商轉年。順手發現：本站「Borey wind farm」座標等於哈薩克 Arshaly 區的中心，可能也是代用點。**要使用者知道**：Lucus Power 的業主 GEM 寫成 EDPR 的希臘公司，實際可能是 ERG（2022 年向 EDPR 買下七座），新聞稿沒列名所以沒改。**下一步**：代用座標剩義大利 5、羅馬尼亞 5 等非印度紀錄多半已在鄉鎮附近或查不到；可改查 Borey 與 Alcantara，或轉做 (c) 離岸基礎型式與輪轂高度。
  **2026-11-20 每週排程（同一個 PR #180，分支 `claude/weekly-20261117`；v3.24.1）**：PR #180 還開著（CI 全綠、沒有審查意見），併入 origin/main 後加在同一分支。**⚠ `scrape.yml` 仍是手動停用**（最後一次 11-15 03:00 UTC，台灣即時資料已停五天多）→ 已再推播。`wind-now`（11-13 起 20 次）、`build-standalone`（4 次）、`backfill`（11-17）全部成功。**到期核對**：沒有到期項目（EIA-860M 11-24；台灣表 4-02 12 月中；19995 已恢復）。**「排程可推進的功能」已清空，改做資料品質**：(a) Betul 仍卡住——web.archive.org 從這台機器仍連不上（tunnel 中斷）、useipl.com 憑證網域不符；陝西志丹（大唐）與規劃中「延安志丹 10 萬千瓦」仍查不到可引原文，維持開著。(c) 輪轂高度：Vineyard Wind 1、海龍、大彰化 2b&4、越南 V150 潮間帶風場都只找到總高或許可範圍（Vestas「162 m 輪轂」是未具名的兩案訂單），不寫。**(b) 代用座標推進 6 座**（`farm_cleanup.py` 的 `fix(..., approx=True)`，座標取所在市町村的 Wikidata 座標，引文都 OK）：二又（51 MW）、吹越台地（20 MW）依 NEDO 日本風力導入實績表（pref_02）從北海道代用點改到青森縣六ヶ所村（二又再被日本風場清單的逐場座標定位，不再是概略）；胎內（20 MW）依 NEDO（pref_15）從青森縣改到新潟縣胎內市；上勇知依 Cosmo Eco Power 2023-04-18 新聞稿（稚內市抜海村國有林內，12×4.3 MW，限 49.4 MW；本站仍寫 GEM 的 52 MW）改到稚內市；捷克 Horní Loděnice – Lipina、Horní Paseky 依 oenergetice.cz 的捷克風機表（州別）改到該村。建置時發現日本清單的「Hitachi Wind Power Tainai」（1 部 1.99 MW，2014-03，NEDO 有列）會被併進新位置的胎內 → 加進 `build_farms.py` 的 `JP_DISTINCT`。重建風場層、覆蓋率、`farm_points`／core／more、`foundations`、`market_shares`，`qa_farms.py --max 19`、`qa_dups.py --max 3` 通過；`turbines_osm.json` 沒重跑（要 2–4 小時下載，下次完整重建 OSM 時對應這幾座）。**沒改的**：捷克 Červený kopec – Rejchartice——CENIA 環評寫摩拉維亞-西里西亞州 Bruntál 縣 Dvorce 的 Rejchartice，oenergetice.cz 卻寫奧洛穆茨州（另有一個 Šumperk 縣的 Rejchartice），州別矛盾，不改（兩段引文 OK，可用來再查）。**要使用者知道**：捷克兩座等於用風場名稱裡的村名定位，但每筆都有獨立出處寫明州別、且是逐筆規則，不是自動規則；若不同意可刪掉這兩條。**下一步**：代用座標剩的非印度紀錄（義大利 6、羅馬尼亞 5、哈薩克 2、越南 2、德國 2、烏克蘭、阿曼、西班牙各 1）可照同樣方法找國家級或業者逐場表；印度 77 筆仍是村名問題。
  **2026-11-19 每週排程（同一個 PR #180，分支 `claude/weekly-20261117`；只改 `tools/promo/` 與文件，網站不變、仍是 v3.24.0）**：PR #180 還開著（CI 全綠、沒有審查意見），本週加在同一分支。**⚠ `scrape.yml` 仍是手動停用**（最後一次 11-15 03:00 UTC，台灣即時資料已停四天多）→ 已再推播，要使用者到 Actions → scrape-taipower-wind → Enable workflow。`wind-now`、`build-standalone`、`backfill`（11-17）全部成功。**到期核對**：**19995 已更新到 10 月 31 日**（本機跑抓取程式時讀到 d006005 已有 9、10 月，10-31 備轉容量率 26.1%）→ 不再停滯，改用 25850 的問題可以不用決定；排程恢復後 `grid_status.json` 會自動帶入。其餘沒有到期（EIA-860M 11-24；台灣表 4-02 12 月中）。**排程可推進的功能 ⑤ 主題導覽影片「台灣」完成，5 支全部完成**：`themes.py` 加 `taiwan`，段落：台灣離岸之路導覽（海洋風電 2017 示範機→2019 二期）、大型風場（大彰化 1&2a→允能）、台中港與服務過的風場弧線、海面視角（海能風電，起點台中港）、台灣即時（儀表→風場牆）；`capture.py` 的段落可加 `route` 錄地球儀以外的頁面。因為 `scrape.yml` 停著，錄製前在雲端測試機跑一次 `taipower_wind_scraper.py` 取得新的即時資料（11-19 22:30，全台 4,568 MW），錄完把資料檔還原、沒有提交。中英文 MP4 與分享版已做好（成品不進 git）。**下一步**：「排程可推進的功能」已清空 → 下週起回到資料品質項目（重複候選 Betul、代用座標、離岸基礎與輪轂高度）。
  **2026-11-18 每週排程（同一個 PR #180，分支 `claude/weekly-20261117`；只改 `tools/promo/` 與文件，網站不變、仍是 v3.24.0）**：PR #180 還開著（CI 全綠、沒有審查意見），本週加在同一分支。**⚠ `scrape.yml` 仍是手動停用**（最後一次 11-15 03:00 UTC，台灣即時資料已停三天半）→ 已再推播，要使用者到 Actions → scrape-taipower-wind → Enable workflow。11-11 起 100 次中失敗 24 次（停用前，台電端逾時＋403）；`wind-now` 17 次、`build-standalone` 4 次、`backfill` 1 次（11-17）全部成功。**到期核對**：沒有新到期項目（昨晚剛查過：台灣表 4-02 到 9 月→12 月中；EIA-860M 11-24；19995 等使用者決定、12 月初再看）。**排程可推進的功能 ④ 主題導覽影片「關鍵風場與里程碑」完成**：`themes.py` 加 `milestones`，段落：時間軸 1980 起播放看里程碑出現、先驅（Brush 1888→Gedser 1957）、陸上風場（Altamont Pass 1981→達坂城 1997）、走向海上（Vindeby 1991→London Array 2013）、巨型風機（Østerild V236 2023→海南明陽 18–20 MW 2024）；全部關掉事件與船隻圖層（`QUIET`，播放到 2023 年以後才不會出現近年事故），字卡只寫里程碑說明裡有的內容；東方 26 MW 的地點待查證，先不用。中英文 MP4 與分享版已做好（成品不進 git）。下一支：⑤ 台灣（台灣離岸之路導覽＋即時儀表；即時儀表要等 `scrape.yml` 恢復、資料是新的再錄）。
  **2026-11-17 晚上每週排程（第二次；PR 分支 `claude/weekly-20261117`，早上的同名 PR #176 已合併，分支從 main 重開；只改 `tools/promo/` 與文件，網站不變、仍是 v3.24.0）**：沒有開著的每週 PR（#179 是別的工作，沒動）。**⚠ `scrape.yml` 仍是手動停用**（最後一次 11-15 03:00 UTC，台灣即時資料已停兩天半）→ 要使用者到 Actions 重新啟用。停用前一週 100 次失敗 24 次（台電 d006001 逾時＋ genary.json 403）；`wind-now` 20 次、`build-standalone` 4 次全部成功；`backfill` 11-10 失敗（台電 d006010 逾時）、11-17 成功。**到期核對**：台灣表 4-02 仍只到 9 月（已採用，陸域 952.8、離岸 4,984.9 MW）→ 12 月中再看；美國 EIA-860M 下一版 11-24；19995 等使用者決定、12 月初再看。**排程可推進的功能 ③ 主題導覽影片「事件與教訓」完成**：`themes.py` 加 `events`，時間軸固定在 2022 年（`EV_Y`；事件以整年篩選，地圖與清單都看不到 2023 年以後的事件，符合「不放製作日前三年內」），段落：歐洲事件清單（篩選事故／故障）、颱風（宮古島 2003→和歌山 2018）、機艙火災（Ardrossan 2011→密西根 Harvest Wind 2019）、海上基礎（Robin Rigg 2010 灌漿接頭→Nysted 2022 重力式基礎翻倒）、電網擾動（南澳 2016→英國 Hornsea One 2019）；沒有台灣事件。字卡只寫事件摘要裡有的內容。中英文 MP4 與分享版已傳給使用者（成品不進 git）。下一支：④ 關鍵風場與里程碑。
  **2026-11-16 每週排程（PR 分支 `claude/weekly-20261116`；只改 `tools/promo/` 與文件，網站不變、仍是 v3.23.0）**：沒有開著的 PR（#173、#174 已合併）。**⚠ 台電即時抓取 `scrape.yml` 被手動停用**（GitHub 狀態 `disabled_manually`，最後一次執行 11-15 03:00 UTC，之後外部排程與備援排程都沒有跑，台灣即時資料停在 11-15 10:32），已推播通知使用者；不是有意停用的話到 Actions → scrape-taipower-wind → Enable workflow。停用前（11-13 至 11-15）100 次失敗 24 次，仍是台電 d006001 逾時＋ genary.json 403；`wind-now`、`build-standalone`（11-16 合併 #174 後）成功；`backfill` 11-10 失敗（台電端），下一次 11-17。**到期核對**：`grid_status.json`（19995）仍到 8 月 31 日（換 25850 等使用者決定，12 月初再看）；其餘沒有到期。**排程可推進的功能 ① 主題導覽影片「離岸風電：從海床到海面」完成**：新的 `tools/promo/themes.py`（主題表 `THEMES`、放大字卡、開場與結尾字卡、結尾 QR code、合成與分享版），段落：水下基礎上色（歐洲→Gemini）、按比例剖面（Hywind Scotland）、浮動式故事導覽、海面視角（Hornsea Two）、船隻示意（Hornsea Two，字卡寫「示意、不是即時船位、大小不是實際比例」）；中英文兩支 MP4 與分享版已傳給使用者（成品不進 git）。說明見 `tools/promo/README*.md`「主題導覽影片」。原本想拍「從港口出海」，但 Hornsea Two 的海面視角起點離 Grimsby 太遠、畫面看不到港口，字卡改成「海面視角：站在風機旁」；之後要拍港口出海可換一座港口近的風場（例：台中港與彰化風場）。下一支：② 港口與供應鏈。
  **2026-11-15 每週排程（v3.22.9，PR 分支 `claude/weekly-20261115`）**：PR #172 已合併、沒有開著的 PR。**到期核對**：沒有到期項目——`grid_status.json`（19995）11-15 仍到 8 月 31 日（12 月初再看）；印度 MNRE 10 月底數字還沒出（仍用 9 月 30 日 59,201.07 MW）；台灣表 4-02 的 10 月要到 12 月初。Actions（11-15 查，11-13 至 11-15）：`scrape-taipower-wind` 100 次失敗 24 次，仍是台電 d006001 讀取逾時（45 秒 ×2）＋ genary.json 403，不改程式；`wind-now` 全部成功；`build-standalone` 11-15 合併 PR #172 後成功；`backfill` 11-10 失敗（台電端），下一次 11-16/17。**資料品質（重複候選）**：北愛 **Shantavy／Shantavny Scotch 結案**——Mid Ulster 議會 2022 年 1 月的決定清單寫明 LA09/2020/0880/F 是依《2011 年規劃法》第 54 條變更 M/2007/1407/F 第 19 項條件、把運轉年限從 25 年延長到 30 年（2022-01-11 核准），2018 年的清單也顯示 Brookfield 在辦這座營運中風場的許可條件；所以 REPD／GEM 的規劃中「Shantavy Scotch」14 MW 是同一座，寫成 `dup()` 刪掉（引文都 OK），重建風場層、覆蓋率報告、`farm_points`／core／more、`market_shares`、`foundations`，`qa_farms.py --max 19`、`qa_dups.py --max 3` 通過；查證檔裡的這一條移除。**試過沒有結果的**：Betul 仍不定案——power-technology（GlobalData）寫 Atria 貝圖爾 99.5 MW 兩期，但 GE 2014 年新聞稿說 Atria 在貝圖爾另有兩座各 50 MW（2015 年商轉），The Wind Power 也列 199.5 MW，無法排除另有專案；代用座標剩下的非印度紀錄（Serro di Luca、Corugea、Borne 等）原本的點其實已在該鎮附近，Monte Durra／Narbonne、Alcantara、Dhofar 等 GEM 只寫到省或寫的地名在 Wikidata 沒有項目，依規則不改；印度 77 筆仍多是沒有 Wikidata 項目的村名。
  **2026-11-14 每週排程（同一個 PR #172，分支 `claude/weekly-20261109`，仍是 v3.22.8，CHANGELOG 日期改 11-14）**：PR #172 仍開著（CI 全綠、沒有審查意見），併入 origin/main 後加在同一分支。**到期核對**：19995（`grid_status.json`）11-14 仍到 8 月 31 日（換不換成 25850 等使用者決定，12 月初再看）；印度 MNRE 10 月底數字還沒出（最新仍是 9 月 30 日 59,201.07 MW，已用）。Actions（11-14 查，11-12 至 11-14）：`scrape-taipower-wind` 100 次失敗 20 次，仍是台電 d006001 讀取逾時（45 秒 ×2）＋ genary.json 403，不改程式；`wind-now` 全部成功；`build-standalone` 11-08 後沒有觸發（沒有合併）；`backfill` 11-10 失敗（台電端），下一次 11-16/17。**資料品質（離岸基礎與尺寸）**：「Jiangsu Dafeng (Huaneng) Offshore wind farm · capacity expansion」（華能大豐擴建 100 MW，23 部遠景 EN148-4.5）寫進 `farm_foundations.py`（單樁：潤邦實績表「華能大豐擴建 100MW 項目 8 套」單樁＋2018 年環評報告書的單樁設計，說明寫明只有 8 座有施工紀錄）與 `farm_dimensions.py`（輪轂 95.97 m、葉輪 148 m，鹽城海事局建成通告），引文都 OK；已知型式 292 → 293 座。`check_quotes.py`／`grab_page.py` 改為先用 cryptography 讀加密 PDF（中國環評報告書多是 AES 加密），`build_foundations.py` 拿掉如東 H6、H10「列在 TODO」的過時句子。**試過沒有結果的**：北愛 Shantavy／Shantavny Scotch 仍查不到 LA09/2020/0880/F 的申請內容（規劃入口沒被收錄）；越南薄寮一、二期的基礎樁型沒有新出處；WindFloat 1 的輪轂高度查不到；江蘇省生態環境廳的大豐擴建竣工驗收函（2021-11-10）網址回 404。
  **2026-11-13 每週排程（同一個 PR #172，分支 `claude/weekly-20261109`；只改查證檔與本檔，網站不變、仍是 v3.22.8）**：PR #172 仍開著（CI 全綠、沒有審查意見），併入 origin/main 後加在同一分支。**到期核對**：Northland 第三季報告（2026-11-12）對海龍只重複 10-15 的「73 部全裝完並發電」與「最終許可預計 2027 年上半年」，`live.js` 不用改；Baltic Power「76 部全裝完、七成以上發電、第四季調試中」，仍沒有商轉公告，維持規劃中（引文 OK，寫進 `tools/research/farms_2026-10_status.json`）。**19995 到 11 月中仍停在 8 月 31 日**：台電檔案 d006005 仍是 10-05 版，data.gov.tw 的資源網址沒換；另找到台電的「本年度每日尖峰備轉容量率」（資料集 25850，d006002/001.csv）每天更新到前一天，但只有備轉容量（萬瓩）與備轉容量率，沒有尖峰負載與供電能力（可由兩者反推，但要不要換備援來源、怎麼標示，**請使用者決定**）。Actions（11-13 查，11-11 至 11-13）：`scrape-taipower-wind` 100 次失敗 23 次（另 1 次 startup_failure），仍是台電 d006001 讀取逾時（45 秒 ×2）＋ genary.json 403，不改程式；`wind-now`、`build-standalone` 全部成功；`backfill` 11-10 失敗（台電端）、下一次 11-16/17。**資料品質（Betul，仍開著）**：新增可核對的引文——Atria 官網目前在中央邦只列「Kukru, Madhya Pradesh 50 MW」；CECL 實績表寫 Kukru Wind Power（Atria）50 MW＝25 部 Gamesa 2 MW、在貝圖爾縣 Kukru；CARE 2024 寫 Betul Wind Farms 49.5 MW、2024 年 3 月由 USEIPL 全數買下。可引用的仍只有這兩座共 99.5 MW；USEIPL 網站據搜尋摘要寫「營運中風電 100 MW」，若讀得到原文即可把 6 筆 275 MW 縮成兩座，但 useipl.com 憑證網域不符、web.archive.org 仍連不上。「Kukru」25 MW 在代用點（波帕爾附近），Wikidata 沒有中央邦 Kukru 項目、GEM 沒寫縣名，依規則不再定位。**試過沒有結果的**：大彰化 1&2a、彰芳暨西島的輪轂高度仍查不到可引原文；丹麥 Frederikshavn 登記檔有輪轂 80 m，但該場在水下基礎的 `EXCLUDED`，不能加尺寸；MPERC 的風電電價命令沒有逐場清單。
  **2026-11-12 每週排程（同一個 PR #172，分支 `claude/weekly-20261109`，仍是 v3.22.8，CHANGELOG 日期改 11-12）**：PR #172 仍開著（CI 全綠、沒有審查意見），併入 origin/main 後加在同一分支。**到期核對**：Northland 第三季報告要到 11-12 美東收盤後才發布（11-13 法說會），本輪還看不到；但 Northland 2026-10-15 已宣布海龍 73 部全部裝完並發電、最終許可預計 2027 年上半年取得，寫進 `live.js` 的 `id:"longB"` 時間軸與說明（引文 OK），商轉仍寫 2027 → **下週再看第三季報告**。19995（`grid_status.json`）11-12 仍到 8 月 31 日 → 11-17 前後仍沒有時查是否換檔。Actions（11-12 查，11-10 至 11-12）：`scrape-taipower-wind` 100 次失敗 30 次（另 11-11 有 1 次 startup_failure，GitHub 端），仍是台電 d006001 讀取逾時（45 秒 ×2）＋ genary.json 403，不改程式；`wind-now`、`build-standalone` 全部成功；`backfill` 下一次 11-16/17。**資料品質**：如東 H6、H10 的水下基礎原本只以三峽網頁為出處（核對環境連不上），H6 改用南通海事局 2024-12 通告（「風電機組採用單樁基礎」）、H10 改用三峽 2022-04 招標公告（世紀新能源網轉載，77 單樁＋23 全鋼單柱筒），引文都 OK，型式不變，「第 5 步還核不到的兩列」結案。**試過沒有結果的**：貝圖爾重複候選仍卡在 USEIPL 專案清單（web.archive.org 從本機與 WebFetch 都連不上）；北九州響灘的業主頁（hibikiwindenergy.co.jp/news/2026/0301.html）寫葉輪 174 m、葉尖「海水面より約200m」，推得輪轂約 113 m，但葉尖是約值，依前例不寫；EFGL（葉尖 186 m、葉片 80 m，沒寫葉輪直徑）與 Provence Grand Large（葉尖 174 m）也推不出；五島的輪轂高度沒有可引原文；Wikidata API 仍回 429。
  **2026-11-11 每週排程（同一個 PR #172，分支 `claude/weekly-20261109`，仍是 v3.22.8）**：PR #172 仍開著（CI 全綠、沒有審查意見），併入 origin/main 後加在同一分支。**到期核對**：沒有到期項目（Northland 第三季報告 11-12、19995 與台灣表 4-02 都是 11 月中）；`grid_status.json` 11-11 仍到 8 月 31 日。Actions（11-11 查，11-10 至 11-11）：`scrape-taipower-wind` 60 次失敗 18 次，仍是台電 d006001 讀取逾時（45 秒 ×2）＋ genary.json 403，不改程式；`wind-now`、`build-standalone` 全部成功；`backfill` 11-10 失敗（台電端，見上一輪），下一次 11-16/17 要確認。
  資料品質：**德國離岸輪轂高度與 MaStR 的差異**（上一輪發現的 7 座）。31 座中 24 座本站值與 MaStR 相差 2 m 內（Borkum Riffgrund 3、Gode Wind 1/2、Trianel Borkum II 早就引用 MaStR 的 wetterchen.de 逐機清單），所以 MaStR 的高度與一般公布的海面以上輪轂高度同基準；只有原出處明顯不是建成值的才改：**Borkum Riffgrund 2** 105 → 110.8–114.6 m（MaStR 36 部 110.8、20 部 114.6，正好是 36 座單樁＋20 座吸力桶套管；Power Technology 的 105 m 是施工前「planned」的文字）、**Nordsee Ost** 92 → 95.3–97.2 m（英文維基的 92 m 引 4C Offshore）。**還沒解決的**：Nordergründe（Senvion 兩處都寫 97–100 m，MaStR 18 部都是 84 m）、Deutsche Bucht（Power Technology 與 Marinelink 100 m，MaStR 108.3 m）兩座差很多，已在說明寫出 MaStR 數字、待找開發商（wpd、Northland）的建成資料；Borkum Riffgrund 1（德文維基「約 83 m」vs 87）、EnBW He Dreiht（EnBW 142 vs 144.6）、Gode Wind 3（核准文件 125 vs 126.5）、Arkona（100 vs 102）差 1.5–4 m，沒改。BNetzA 對離岸 Nabenhöhe 的基準仍查不到明文。
  **2026-11-10 每週排程（同一個 PR #172，分支 `claude/weekly-20261109`，仍是 v3.22.8）**：昨天的 PR #172 還開著（CI 全綠、沒有審查意見），併入 origin/main 後加在同一分支。**到期核對**：能源署月報表 4-02 已出 9 月（陸域 952.8 MW、離岸 4,984.9 MW），`latest_wind.py` 改為 2026-09 並重跑 `build_country_stats.py`；印度 MNRE 頁面從雲端測試機讀不到（回空白），仍用 9 月 30 日；19995（`grid_status.json`）11-10 仍到 8 月 31 日（排程每次都重抓，台電端還沒放 9 月）→ 11-17 前後仍沒有時查是否換檔。Actions（11-10 查，11-08 至 11-10）：`scrape-taipower-wind` 100 次失敗 20 次，仍是台電 d006001 讀取逾時（45 秒 ×2）＋ genary.json 403；`backfill` 11-10 失敗（台電 d006010 讀取逾時 90 秒 ×2，另兩個候選 404，沒寫入資料），也是台電端，不改程式，下週一再看；`wind-now`（18 次）、`build-standalone`（4 次）全部成功。
  資料品質（都沒有可寫進表的結果）：**Betul** 的下一步（GEM 引用的 USEIPL 專案清單）仍讀不到：web.archive.org 連線被切斷、useipl.com 憑證網域不符（不關掉 TLS 驗證）。**代用座標**：Wikidata API 恢復 200，但剩下的非印度紀錄中，羅馬尼亞 Corugea、Alpha Wind Nord、Casimcea 與義大利 Serro Di Luca、Monte Durra、Monte Narbonne 其實已在鄉鎮附近（GEM 頁或先前規則的座標），再定位沒有實益；其餘只寫國名或省名。**離岸輪轂高度**：Lynn and Inner Dowsing、Borssele III & IV、Borssele V、Gunfleet Sands 3、Dogger Bank A 都只找到機型或葉尖高（Dogger Bank 260 m 葉尖、220 m 葉輪不在同一段原文，依規則不推算）。**越南水下基礎**：Bạc Liêu 二期只有「52 座打樁、灌混凝土」與設計單位 TEDI WECCO，沒寫每座幾根樁或承台，不歸成高樁承台（線索與核對過的引文在 `tools/research/fd_2026-11_baclieu.json`；下一步 HTL、Descon 施工紀錄）；Tân An 1、Duyên Hai 1、V1-3 Bến Tre 查不到基礎型式。
  **2026-11-09 每週排程（v3.22.8，PR 分支 `claude/weekly-20261109`）**：上週 PR #171 已合併、沒有開著的 PR。「近期要做」沒有到期項目（台灣表 4-02 與 19995 都是 11 月中再看、Northland 11-12）；`grid_status.json` 11-09 仍到 8 月 31 日。Actions（11-09 查，11-07 至 11-09）：`scrape-taipower-wind` 100 次失敗 27 次，仍是台電 d006001 讀取逾時（45 秒 ×2）＋ genary.json 403，不改程式；`wind-now`、`build-standalone` 全部成功；`backfill` 最近一次 11-03 成功，本週排程還沒跑。
  資料品質：**美國離岸輪轂高度改用 USWTDB**（屬性信心等級 3「多個來源一致」，引文以公開 API 核對）：CVOW 示範場補 108 m、South Fork 由許可範圍改為 140 m、Block Island 100 → 106 m；Vineyard Wind 1 的 137.5 m 信心等級低、只有部分機組，不用。**Betul 仍開著**，但多了可引用線索：GE EFS 2014 年說 Atria 在貝圖爾縣另有兩個各 50 MW 的專案，加上 2014 年 1 月就運轉的 Betul Wind Farms 49.5 MW（原屬 United Telecoms），至少三個不同專案約 149.5 MW；本站 6 筆 275 MW 仍多約 125 MW，要讀 GEM 的出處 USEIPL 專案清單（web.archive.org 2021-07-03 版）才能逐筆對，這台機器連不上 web.archive.org、useipl.com 憑證網域不符（線索在 `tools/research/dups_2026-11_open.json`）。
  **新發現、要決定怎麼處理**：德國離岸 31 座同時有 MaStR 每部風機的 Nabenhöhe（`turbines_de.json` 的 `hh`）與本站尺寸表，多數相差 0–2 m，但幾座差很多：Nordergründe 表 97–100 m（wattenrat 引 Senvion）vs MaStR 84 m、Deutsche Bucht 100 vs 108.3、Borkum Riffgrund 2 105 vs 110.8–114.6、Nordsee Ost 92 vs 95.3–97.2、Borkum Riffgrund 1 83 vs 87、EnBW He Dreiht 142 vs 144.6、Gode Wind 3 125（核准文件）vs 126.5。MaStR 沒寫高度的基準（海平面、LAT 或基礎頂），所以這次沒改；下一步先找 BNetzA 對離岸 Nabenhöhe 基準的說明，或逐場找第二個建成值來源。另外韓國西南海示範場的論文寫葉片最低 23 m、最高 157 m（輪轂約 90 m），但 20 部中有 3 部是 100 m 葉輪的舊型，屬部分機組，沒寫。
  **2026-11-08 每週排程（同一個 PR #171，分支 `claude/weekly-20261107`；只改工具與查證檔，網站不變、不改版號）**：上週 PR #171 仍開著（CI 全綠、沒有審查意見），本週併入 origin/main 後加在同一分支。重複候選希臘 Milia／Milza 結案：希臘發電執照彙整站 energyregister.gr（收 RAE 執照與 diavgeia 公告）列出「Μίλζα」18 MW（執照 ΑΔ-02482，2015 年卡里斯托斯 11 座風場環評之一，現屬 ΤΕΡΝΑ ΕΝΕΡΓΕΙΑΚΗ ΟΜΑΛΙΕΣ）與「Μηλιά」18 MW（執照 ΑΔ-01265，Terna 的 ΕΝΕΡΓΕΙΑΚΗ ΚΑΦΗΡΕΩΣ ΕΥΒΟΙΑΣ）是兩張執照，列進 `farm_cleanup.py` 的 `DUP_OK`，`pr-check` 改 `qa_dups.py --max 3`（引文都 OK，在 `tools/research/dups_2026-11_open.json`）。另有 Enel 的 Μηλιά 18.4 MW（ΑΔ-01261）在 Kafireas 風場群的 181.7 MW 環評裡，與這兩筆無關。**Betul 仍開著**：India Ratings 2024-11 新聞稿（網頁以程式載入，無法核對引文）寫 Kukru Wind Power 約 50 MW、Gamesa、2016 年 4 月商轉，與 Betul Wind Farms 49.5 MW 合計正好 99.5 MW，所以「Kukru (United Sustainable)」大概是二期；其餘 4 筆是否實際存在仍查不到（下一步：CARE／ICRA 的 Kukru Wind Power PDF、MPPMCL 購電名單；CARE 網站 11-08 回 502）。Actions（11-08 查，11-06 至 11-08）：`scrape-taipower-wind` 100 次失敗 27 次，仍是台電 d006001 讀取逾時（45 秒 ×2）＋ genary.json 403，不改程式；`wind-now`、`build-standalone` 全部成功；`backfill` 下一次 11-09。「近期要做」沒有到期項目（台灣表 4-02 與 19995 都是 11 月中再看，Northland 11-12）。
  **2026-11-07 每週排程（v3.22.7，PR 分支 `claude/weekly-20261107`）**：前一週的 PR #170 已合併、沒有開著的 PR。「年底」追蹤項目有兩座到期：Vineyard Wind 1 開發商說 2026-10-29 全場商轉（WBUR），Revolution Wind 由 Ørsted 2026-11-05 宣布全場運轉（WorkBoat），兩筆在 `farm_cleanup.py` 改為 2026 年營運中，並在 `farm_dimensions.py` 補水深與葉輪（Revolution Wind 另有輪轂 133 m；Vineyard Wind 的 109–144 m 是許可範圍，不用）；Baltic Power、Sofia 仍沒有商轉公告。資料品質另查越南潮間帶風場（和平 1、2、新富東 1、2、協成、新順、V1-1、V1-2、VPL 檳椥）的塔高與水深：越文報導只有容量、部數與機型，沒有可引的高度或水深，沒寫；檳椥 V1-3（7 部、塔高 104 m，工貿部）不在水下基礎對照表，要先查到基礎型式才能加尺寸。Wikidata API 仍回 429。
  **2026-11-06 每週排程（v3.22.6，PR 分支 `claude/weekly-20261106`）**：前一週的 PR #169 已合併、沒有開著的 PR。資料品質這次做離岸尺寸：大彰化西南第二階段及西北（23.8–44.1 m、葉輪 236 m）與海龍二號及三號（35–60 m、葉輪 222 m）原本在 `farm_dimensions.py` 沒有列，補上（引文都 OK）；兩座與大彰化 1&2a、彰芳暨西島的輪轂高度仍查不到可引原文。**試過沒有結果的**：中國的輪轂高度要靠海事局 2026 年的建成通告，但 msa.gov.cn 的列表頁擋程式（403），搜尋引擎也不收錄這些通告，只能在瀏覽器手動翻鹽城、南通海事局 2026 年的航行通告；Shantavy／Shantavny Scotch 找不到 LA09/2020/0880/F 的申請內容；代用座標剩下的非印度紀錄中，Borne (WPD) 其實已在 GEM 的精確座標（skipped 清單裡是舊的共用點紀錄），其餘只寫國名或省名（要用風場名稱當地名，等使用者決定），Wikidata API 仍回 429。
  **2026-11-05 每週排程（v3.22.5，PR 分支 `claude/weekly-20261105`）**：代用座標再定位 16 座（120 → 104）：這台機器 Wikidata API 仍回 429，但 SPARQL 與 EntityData 正常，改用 SPARQL 一次查完所有候選地名再逐筆看項目；印度村名 77 種拼法只對到 3 個項目（都沒座標或在別的縣），所以只把 GEM 同時寫了縣名的 6 座退到縣中心；`PROV_ALIAS` 加 Prignitz-Oberhavel（布蘭登堡的區域規劃區）。**沒用的**：羅馬尼亞 Corugea、Casimcea 與義大利 Serro di Luca 的代用點本來就在該村 5 km 內，不改；Monte Durra、Monte Narbonne、Harweel、Caseta del Melonero 在 Wikidata 沒有項目；只寫國名或省名的 30 多座要用風場名稱當地名，不在現行規則內（要不要做由使用者決定）。重複候選 Betul 有新線索（Gamesa 2016 年給 Atria 的 25 部 G97 在 Kukru 風場，本站貝圖爾／Kukru 一帶 6 筆共 275 MW），仍無法定案，引文已核對並寫進 `tools/research/dups_2026-11_open.json`。
  **2026-11-04 每週排程（v3.22.4，PR 分支 `claude/weekly-20261104`）**：重複候選再查一次——北愛 Shantavy／Shantavny Scotch、希臘 Milza 都沒有新的可引原文，維持保留；歐洲 7 座離岸風場（Lynn & Inner Dowsing、Gunfleet Sands 3、Borssele III & IV／V、Kentish Flats 擴建、Irene Vorrink、Lely）的輪轂高度只找到核准上限或互相矛盾的二手數字（Lynn 80 m vs 85 m），不寫。改做代用座標：`tools/fetch_gem_locations.py` 加人工核對的 `MANUAL_PLACES`（第五階段，`--manual-only` 只套用這張表），19 座改到鄉鎮或縣中心，沒定位到的 139 → 120 座。**這台雲端機的 Wikidata API 一直回 429、查詢服務限每分鐘 1 次**，印度剩下的 83 座（多是村名，Wikidata 村子項目常沒座標）要在連線正常時逐村查；六所村（GEM 寫北海道）、胎內市（GEM 寫青森縣）地名與縣矛盾，沒用。
  **2026-11-02 每週排程再查（沒有改資料）**：Milia／Milza——GEM（兩頁座標各為精確值 38.0584, 24.5183 與 38.0835, 24.5539）與 The Wind Power（相距 4 km、各 18 MW）都列為兩座，網路上找不到希臘登記（RAAEY）或 Terna 文件能證明是同一座，維持「查不清、保留」；Betul 的 199.5 MW 與 99.5 MW 說法仍互相衝突，沒有新的可引原文。下一步：RAAEY 登記檔（需手動）、Terna 年報的 Kafireas 逐場清單。
  **2026-11-01 再完成（v3.22.2，使用者選「規劃中已建成＋小更正」）**：`build_farms.py` 以 MaStR 為準刪掉德國 35 筆已運轉的 GEM 規劃中紀錄（846 MW，log `MASTR-BUILT`）；其他國家 26 組查證後 3 組改（海城併入、青松面峰山與 la Besse 改興建中）、21 組是不同專案；Emlichheim 二期、Mangelsdorf、Croix de la Merotte、Murra Warra 2、Skarhults、Marshall 更正。**還開著**：陝西志丹、北愛 Shantavy Scotch（引文在 `tools/research/dups_2026-11_open.json`）；Croix-De-Chalais 商轉日可能是 2023-01-02（查證小組看到的檢查報告，還沒取得引文）；GEM 另有「Hebei Qinhuangdao Changli (Lankai)」可能與「Hebei Changli」規劃中重複、陝西橫山兩筆國家能源投資規劃中紀錄可能互相重複；Mangelsdorf 的 MaStR 機位是在 `turbines_de.json` 直接對調，重跑 `build_mastr.py` 前要確認點位改正後會配對正確（或加進它的 `MANUAL`）；Skarhults 業主待查；Marshall 合併後若要算實測發電，需把 EIA 六個電廠代碼加總。
  **v3.17.2 再完成**：國名標籤加淡底、標籤底下的遠景小點隱藏（`dotsUnderLabels`）；實景視角近處影像外緣淡出（`edgeFade`，雲端測試機看不到真的接縫，要真機確認）。**還沒做、可再加分的**：實景視角的港區與陸地沒有高程與建物（依規定不臆造）。**要真機看一次**：海面效果與到達鏡頭（手機與電腦），雲端測試機的衛星圖磚載不完整。
  **2026-10-31 完成（v3.16.1，使用者說「港口第三批照 TODO 做」）**：17 條對應、6 個港口（查證小組 J／K／L／M／N）；如東小洋口母港 7 座、射陽港 H1 運維、北九州響灘浮體、鹿島銚子沉箱、五島福江浮體場、光陽律村套管廠、Horsens（Samsø 換機）、富美 Ba Son（薄遼三期卸船）、平潭金井、青島中油海（半島南 U1 升壓站）。營運中離岸風場有對應的 152 → 166 座。
  第三批查不到或太弱的（下一批要換工具：這輪 WebSearch 共用額度在每組約 30 次後用完，中文要靠搜狗／百度，但 WebFetch 會被反爬擋）：日本神栖一二期、秋田港、入善（只有 2018 年計畫書）；韓國翰林（只有「在翰林港附近」與現代鋼鐵律村廠的間接證據）、耽羅、靈光、月汀；瑞典 Vänern；越南湄公河三角洲 18 座（線索：亨通海纜 2021-06-29「亨通蓝1号」出港、金風→Duyên Hải V1-4 與 V1-2 的中文發運新聞、TGP 2021-02 57 套 3 MW 運到「胡志明港」沒寫風場）；浙江 12 座與福建南日島、平海灣三期、海壇海峽、大練；山東半島南 U2／V／3、半島北 BW（龍船風電網 403）、渤中 B／B2、萊州、昌邑；廣東青洲 1&2／3／4（明陽天成號自黃埔文沖出廠的句子沒抓到）／6、沙扒 1–3、南鵬島、勒門二、金灣、桂山、徐聞、惠州港口；江蘇大豐（H3、H7、H8-1、華能、三峽 300）、啟東、滨海北 H2、射陽 H2、灌雲、如東 2017 與潮間帶擴建（都早於母港 2019 年啟用）。news.bjx.com.cn、rudong.gov.cn、ctgne.com 抓不到（LEN 553／403／SSL），那裡的頁面都不能引用。
  **2026-10-31 完成（v3.16.0，使用者 2026-10-30 說「照建議做」：時效核對 → 效能 → 港口第二批）**：效能見下面 Lighthouse 段；港口第二批 26 條對應、16 個港口（福建、浙江、山東、越南、小型歐洲風場、CVOW 試驗場；查證小組 G／H／I，引文全部 OK），營運中離岸風場有對應的 131 → 152 座。
  第二批查不到的（下一批換別的頁面）：福建 長樂外海 C、南日島、平海灣三期、海壇海峽、平潭大練、長江澳；浙江 象山 1 號、苍南 1／4 號、嵊泗 2／5／6 號、嘉興 1／2 號、台州 1 號、岱山 4 號、玉環 1 號（線索：舟山「岱山海上風電施工基地」見於嵊泗 3／4 海域使用論證報告，但沒有頁面把它接到岱山 4 或嵊泗 5／6）；山東 半島南 U1／U2／V／3 號、半島北 BW、渤中 B／B2、萊州、昌邑；越南 Tra Vinh Dong Hai 1、Tan Phu Dong 1、Tân An 1、Bac Lieu 2、Hiep Thanh、Tan Thuan、Hoa Binh 1／2；韓國 西南海實證（記者船由高敞九時浦港出發，沒有來源說它是運維基地）、耽羅、靈光；瑞典 Vänern、丹麥 Samsø（都沒有任何頁面寫出港口）；CVOW 試驗場的運維港。
  **2026-10-28 完成（v3.15.1，使用者 2026-10-27 決定「先做相鄰風場、再補港口對應」）**：港口對應第一批——歐洲 100 MW 以上的營運中離岸風場（英、德、荷、丹、比、法、瑞典 37 座）全部有了安裝港或運維港的出處（五個查證小組平行找，引文以 `check_quotes.py` 核對），新增 17 個港口；營運中離岸風場有對應的 94 → 131 座。
  **還查不到的（下一批再試，不要用同樣的頁面）**：中國江蘇（如東 H3／H4／H6／H7／H8／H10、大豐 H8-1、啟東 H1+H2、濱海北 H2、射陽 H1／H2、灌雲、華能大豐、三峽大豐）與廣東（惠州港口一二、陽江青洲 1&2／3／4／6、沙扒 1–3、南鵬島、揭陽神泉 I／II、汕頭勒門 II、珠海金灣、桂山、廉江外海、湛江徐聞）共 30 座：新聞只寫「海上風電項目」不寫出運碼頭，或只寫港口不寫風場；濟州翰林（只說風場「在翰林港附近」）；Borssele III & IV 的運維港（MHI Vestas 服務基地沒有新聞）。
  只有徵才頁佐證、沒寫進去的：Windpark Fryslân 與 Westermeerwind 的 Siemens Energy 服務點（Breezanddijk、Lemmer）；Windplanblauw 的人員運輸船基地 Flevo Marina（只是人員基地）。BARD Offshore 1 的機艙與葉片廠在埃姆登（BARD 2013–14 年破產後關閉）沒寫進港口角色，因為同一筆港口的角色無法分別標「已停止」。
  Nysted 的運維基地：2023 年的報導與 lex.dk 說在 Gedser 港，Ørsted 2022 年的除役計畫寫 Nysted 港，採 Gedser 並在說明寫出矛盾。Rødsand II 由 Nyborg 出貨的 maritimedanmark 報導寫 111 部（風場 90 部），未解釋。
  **下一步（可選）**：港口對應暫告一段落（營運中離岸風場 166／311 有對應，歐洲、台灣、美國、日本主要風場都有）；再補要靠能讀中文搜尋引擎的環境或人工找頁面，上面「查不到」的清單與線索留著。
  **要使用者在真的裝置上試一次**：地球儀卡片按「到風場裡看看」／「走進風場看看」（v3.34.0 起是街景式；海洋風電二期、Anholt、Sweetwater），手機與電腦各一次；兩份教案印成 A4（Chrome 的「列印」）看分頁是否合理；QR code 用手機掃；CSV 用 Excel 開（中文不亂碼）。**要找老師看過**：教案的時間分配與學習單難度（國中與高中各一位），回饋後再調；議題融入條文只取能源教育，若要加環境教育或海洋教育條文，先用 `grab_page.py`＋`check_quotes.py` 核對手冊原文。
  **可選的後續**：把 `mx` 回補到 2026-06-15 起（在完整 git 歷史的機器上跑 `python3 tools/build_farm_daily.py --remax`，淺複本先 `git fetch --unshallow`；每週排程只補最近 21 天）；嵌入小卡在真實網頁的 `<iframe>` 裡試一次（高度 280 夠不夠）。
- **全球風電發展觀察報告（2026-10-21 開始）**：使用者要一份說明幾十年來全球風電發展、分析與未來的觀察報告，看過三種樣稿後選 B「年報雜誌」風格、A4 直式，先寫中文版、之後要英文版。
  中文版已完成（`tools/report/`，`python3 tools/report/build_report.py zh` 輸出 `report/observation-report.zh.pdf`；成品不進 git）。
  2026-10-21 依使用者意見改第二版（約 37 頁、10 章）：封面改用平面地圖傾斜（各國風機高度依容量）；截圖一律關掉事件與港口圖層，每張拉近到該段落要講的地方（1981 年 Altamont、1990 北美／2000 歐洲／2025 亞洲、北海與中國沿海的離岸）；
  加深分析（年新增的地區來源、各年代成長、集中度與每人容量、比功率、離岸占年新增與風場規模、容量因數與葉輪、丹麥陸域／離岸、廠牌世代變化、亞洲離岸比較、台電自有風場的季節性、開發管線的陸域／離岸、GWEC 推估線），新增第 7 章港口與供應鏈、第 8 章事故與風險。
  英文版 2026-10-21 完成（`text_en.py`，`build_report.py en`，37 頁，版面與中文版相同）。
  使用者 2026-10-21 決定兩份 PDF 放 GitHub Release「report」，由手動執行的 Actions `build-report` 重建上傳。
  **下一步**：使用者看過兩版的意見。資料更新後重跑並重讀各章文字。
- **探險版「跟著風去旅行」第一版（v3.4.0）**：使用者 2026-10-19 提出給小學高年級與國中生、可自己玩也可課堂用的 3D 地球儀，看過設計畫布（https://claude.ai/artifact/Bg23pinEdbLptTpd5BoZa1 ）後定案「角色用小風，站點照這樣」。
  `#/kids`（歡迎、地球＋時光機、8 站＋小問題蓋章、台灣此刻的風、風車護照）；程式在 `assets/js/kids.js`、`assets/css/kids.css`，`core.js` 只在打開時載入，進度記在 `localStorage` 的 `wf_kids`。
  站點的數字一律取自本站資料（里程碑、國家容量、`foundations.json`、台灣即時），改站點內容時照樣先對原始資料；照片沿用 `photos.json` 已核對的 Commons 照片，第 4、8 站目前沒有可用的照片、用插畫。
  **第二版（v3.5.0，使用者 2026-10-19 要求開始做）已做**：「唸給我聽」（`speechSynthesis`，要唸的文字標成 `data-say`）、列印護照與完成證書（`#/kids/cert`，`@media print` 只印護照或證書，證書一張 A4；完成日期記在 `wf_kids` 的 `done`）、
  「全班一起玩」（`#/kids/class?n=`，每站三步、倒數 10 秒、→／←／F 鍵、全螢幕只放大 `#page-kids`；不讀寫 `wf_kids`）。
  **還可以做的（使用者沒有要求，不主動做）**：再加站點或每站第二題；語音在沒有中文語音的裝置上只能提示，不另外附錄音檔。
- **介面健檢分三批改**（2026-10-18 使用者同意；畫布：https://claude.ai/artifact/4ZoaNBVQ4FAVhv9a46JiDe ）：第 1 批 v3.0.1（首頁數字更正、全球卡片的 2026 說明、排行長條收合、地球儀數值換行與手機避讓）；第 2 批 v3.1.0 台灣即時在風小時也好讀（「此刻在發電」優先、手機風場卡單欄、地圖載不到時的台灣簡圖）已做；第 3 批 v3.2.0 首頁 7 天曲線與手機 2×2、風電知識窄螢幕的目前章節列、線條圖示取代 emoji、頁尾來源分組已做。
  **使用者 2026-10-18 看過前後對照（畫布看板 7、8）後決定**：儀表與風場牆不分工，改用折衷做法（v3.2.1：儀表保留排序與篩選，「此刻在發電」超過 8 座時先列前 8 座，其餘按一下看全部卡片）；首頁「探索」維持四張卡片。
  首頁地球儀卡片的風場與規劃中數字是寫死的：重建風場層後要一起改（`index.html` 中英兩處）。
- **操作性改善**（2026-10-18 使用者從六項建議選前三項，v3.3.0 已做）：返回鍵先關掉詳情、地球儀卡片與視窗（`core.js` 的 `WW.layerOpen`／`layerClosed`：打開時 `pushState` 同一個網址，返回鍵只關掉它）；儀表的排序與篩選記在瀏覽器（`wf_live_view`）並寫進網址；風場詳情的上一座／下一座。
  之後新增會蓋住畫面的卡片或視窗時，比照登記成返回鍵的一層；改寫網址一律用 `history.replaceState(history.state, …)`，不能把記號清掉。
  **其餘三項不做**（使用者 2026-10-19 表示不需要）：`?` 鍵叫出各頁的快捷鍵說明、加 Web App Manifest 讓手機能「加到主畫面」；課堂／投影模式（地球儀大字、全螢幕、自動輪播台灣即時）使用者沒有提出就不做。不要再當成下一步提出。
- **地球儀配置改版已完成（v2.40.0–v3.0.0）**（使用者 2026-10-17 依設計畫布選「方向 A・指揮台」，畫布：https://claude.ai/artifact/E5nujS99rh93GQeoXf3YBY ）：第 1、2 步已做（v2.40.0：工具列分成範圍、搜尋＋檢視／圖層／分析三個選單；讀數列與圖例面板合併）；第 3 步已做（v2.41.0：側欄成為情境面板——麵包屑、概況／清單▾，桌機卡片放在側欄的位置）；第 4 步已做（v2.42.0：三個分析在側欄的「分析」分頁，可放大成視窗）；第 5 步已做（v2.43.0：手機 640px 以下地圖全螢幕＋底部抽屜，三段高度，工具列只留範圍、搜尋、圖層與 ⋯）；第 6 步已做（v2.44.0：第一次沒帶參數進入先給四張任務卡，導覽選單可再打開）；第 7 步已做（v3.0.0：地球上只畫形狀，事件標題與里程碑名滑過、選到或播放到那一年才顯示）。七步做完算一次全面改版，主版號進到 3。畫布裡「方向 B 左側工具軌」留作日後全螢幕模式的選項，「方向 C」的模式切換（`mode=` 參數）沒有做。
- 網站 v3.9.1，維護期。2026-10-14 完成國家比較與指標（v2.38.0）、時效核對第一輪（v2.38.1）、風機廠牌與業主（v2.39.0–v2.39.1）；2026-10-15 整理文件（README、ROADMAP、TODO、DEPLOY、使用說明的數字與狀態，兩種語言一起改）。
- 自動更新都正常：台電即時與國外即時（約每 30 分鐘，cron-job.org 經 GitHub API 觸發，2026-10-22 起；權杖到期前換新，API 版本 2022-11-28 於 2028-03-10 停用前要更新，見 DEPLOY.md「外部排程」）、回溯存檔（每週）、此刻的風（每 6 小時）、單檔版重建（push 到 `main` 時）、keepalive（每月）。合併後手動跑一次 `scrape-taipower-wind`、確認各來源都成功，是目前的慣例（最近一次：2026-10-20 00:16（台灣時間），run 1370，台電與 15 個國外來源都成功；當時 GitHub Actions 有故障公告，資料照常寫入，但執行狀態約 15 分鐘後才顯示完成。2026-10-19 的 run 1366、1368、1369 也都成功）。
- 進行中：上面「介面變得更親切」三項要在真的裝置上試；探險版第二版等使用者試用回饋（見上面）；「唸給我聽」要在實際的電腦或平板上聽一次（測試用的無頭瀏覽器沒有語音引擎，只驗證到「沒辦法唸」的提示）；其他下一件工作由使用者從下面「下一步選項」挑。

### 每週排程（2026-11-01 起）

使用者 2026-11-01 設了 Claude 的每週排程「windfarmTaiwan weekly upkeep」：每週一台北時間 19:33 開一個新的工作階段，讀 CLAUDE.md 與本段，依序做：
先處理還開著的每週 PR（分支 `claude/weekly-*`）；再做下面「近期要做」已到日期的核對與 Actions 檢查；有時間再推進一件「排程可推進的功能」，沒有就推進一件資料品質項目。
有改動就開草稿 PR（分支 `claude/weekly-YYYYMMDD`），由使用者合併；不自己合併、不開始沒列在下面的功能、不擴大範疇。完成時推播到使用者手機。
要停用或改時間：在 claude.ai 的排程任務頁面，或在對話裡請 Claude 改。

### 排程可推進的功能（使用者核准後才列進來）

新功能先在對話裡和使用者討論、定好範圍與做法，寫成一條（目標、範圍、完成條件），再列在這裡；每週排程一次推進一條，做完移到各主題清單。沒有核准的想法寫在「待評估／待使用者決定方向」。

**1. 主題導覽影片 5 支（使用者 2026-11-16 核准）**
- 目標：展覽與對外展示用的短片，每支強調一類功能：①離岸風電：從海床到海面（水下基礎上色、按比例剖面、浮動式導覽、實景視角、船隻示意）；②港口與供應鏈（港口角色、港口與服務過的風場弧線）；③事件與教訓；④關鍵風場與里程碑；⑤台灣（台灣離岸之路導覽＋即時儀表）。
- 範圍：沿用 `tools/promo/` 的錄製與合成程式；每支 60–90 秒，中英文各一版；不配旁白、字卡放大、頭尾接得上可循環；展覽版結尾放網站的 QR code（使用者同意）；事件片**不放製作日前三年內的事件**，各國都可，不刻意放台灣；字卡上的數字製作當天對照網站；照片只用網站已有、授權寫明的。
- 完成條件：每支的分鏡與場景程式放進 `tools/promo/`（README 中英文一起改），10 支 MP4（加分享版）做好交給使用者（放哪裡由使用者決定，成品不進 git）；每週排程一次做一支（兩種語言），依 ①→⑤ 的順序。

- 進度：① 離岸風電 2026-11-16 完成（`tools/promo/themes.py` 的 `offshore`）；② 港口與供應鏈 2026-11-17 完成（`ports`）；③ 事件與教訓 2026-11-17 晚上完成（`events`）；④ 關鍵風場與里程碑 2026-11-18 完成（`milestones`）；⑤ 台灣 2026-11-19 完成（`taiwan`）。**5 支全部完成**，等使用者看過後把這一條移到「已完成」。2026-12-16：實景視角改成街景式之後，①②⑤ 與 12 月 11 日另做的「地球儀導覽」用 v3.36.0 重錄（實景段落：俯瞰→船上拖曳環顧→機艙頂），中英文各一版已交給使用者。

**2. 地球儀三種配色：深色、淺色（白天）、漫畫（使用者 2026-11-24 核准）**
- 目標：地球儀可以在深色（現在的樣子）、淺色白天、漫畫風格（照探險版的粗框、亮色）之間切換。
- 範圍（使用者指定）：①淺色時球體背後的太空改成天空色；②原本的白字黑影重新配色；③淺色的風粒子改成深色線條；④另做一份淺色地形底圖；⑤其他圖層重跑色盲檢查；⑥實景視角也跟著換；⑦三種都能切換。
- 分段：**第 1 段（2026-11-24 完成，v3.25.0）**：「檢視 › 配色」（跟著網站／深色／淺色）、網址 `gt=`、`GTP` 場景配色、`tools/build_globe_themes.py` 產生 `globe-themes.css`、淺色地形底圖 `relief_light_*.jpg`、深色風粒子、標籤白色光暈（①②③④）。**第 2 段（2026-11-24 完成，v3.25.1）**：資料用色在淺色底上的版本（陸域／離岸／浮動、規劃中虛線環、港口與弧線、水下基礎四色、事件、即時綠圈、海域線、指標上色、船隻），跑色盲與 4.5:1 檢查（⑤）。**第 3 段（2026-11-24 完成，v3.25.1）**：實景視角跟著主題（⑥；場景本身原本就是白天的天空與海面，換的是上方列、說明面板與出處）。**第 4 段（2026-11-24 完成，v3.26.0）**：漫畫風格 B（亮藍海、奶油色陸地、深藍粗國界、粗框圓角面板與錯位陰影、黃色重點色；`gt=comic`、選單加一項）。**第 5 段（2026-11-24 完成，v3.26.0）**：冒煙測試加淺色與漫畫、使用說明與單檔版。**三種配色全部完成**，等使用者在真的裝置上看過後把這一條移到「已完成」。
- 完成條件：三種配色都能從選單與網址切換；淺色與漫畫各畫面（全球、國家、風場近看、此刻的風、各圖層、實景視角、手機）沒有看不見的元素，axe 對比通過，資料用色過色盲檢查；使用說明中英文更新。

**3. 地球儀操作與展示改善（使用者 2026-12-07 核准；同日 4 段全部完成，v3.27.2–v3.30.0）**
- 目標：地球儀更好操作、也更吸睛。使用者看過本機截圖與 11 項建議後全部核准。
- 範圍與分段（一段一個 PR）：
  - **第 1 段（2026-12-07 完成，v3.27.2）**：修正近看時的青綠直線（外圈立著）與知識頁水下基礎各年新增圖是空的（兩處都是一行程式被併進註解）；國家視角的港口與事件改成共用格子的小點、港口名稱只寫範圍內的；左下圖例縮小（船隻說明一行、點開看規則）；手機工具列一行、圖例跟著工具列高度。
  - **第 2 段（2026-12-07 完成，v3.28.0）**：地圖上的縮放（＋ −）、回正與回到全球按鈕；工具列直接打字的統一搜尋（國家、風場、港口、事件、導覽一起列）；按 `?` 顯示快捷鍵（加 `+` `-` `Home`）。
  - **第 3 段（2026-12-07 完成，v3.29.0）**：展覽待機模式（網址 `kiosk=1`：閒置一段時間隱藏介面、輪播故事導覽與 1980 年起的成長動畫，一碰就回來）；把目前畫面存成 PNG（標題、年份、容量數字與出處標示一起放進圖裡，底圖與 OpenStreetMap 的標示不能少）。
  - **第 4 段（2026-12-07 完成，v3.30.0）**：播放時的成長效果（新風場落下時的亮光漣漪、數字滾動、當年里程碑字幕；「減少動態效果」時不播）；晨昏線與夜間燈光（依現在時間的日夜光照、夜側城市燈光用公有領域影像；預設關閉的底圖選項，不是風電資料，不能搶風機主視覺）。
- 完成條件：每段都有使用說明（中英文）、冒煙測試、桌機與手機截圖檢查，新元件有焦點框與可讀名稱，淺色與漫畫配色都看得見；資料用色不變。

已完成：~~地球儀「船隻（示意）」~~（v3.23.0，2026-11-16：使用者選「先做示意、只放地球儀」；真實船隻對照與即時 AIS 暫不做）。

### 近期要做（有日期）

- **10 月底第二輪（2026-10-30 已做）**：美國 EIA-860M 9 月版已用（下一版 11 月 24 日）；**中國改用國家能源局前三季度發布會（10 月 30 日，v3.16.0）**：前三季新增陸上 5,821 萬千瓦、海上 245 萬千瓦，9 月底陸上 6.5 億千瓦、海上 4,984 萬千瓦。台灣月報表 4-02 到 10-30 仍只到 8 月 → **11 月初再看**；印度 MNRE 仍是 9 月 30 日（已用）；巴西 ANEEL 9 月沒有新文字稿；德國 WindGuard、法國 SDES（T3 網址 404）、英國 ET 6.1 都還是上半年，Q3 要到 11–12 月（英國 12 月最後一個週四）；日本 JWPA 只有 2025 年底。改完跑 `python3 tools/build_country_stats.py`。
  Actions（10-30 查）：`scrape-taipower-wind` 10-25 起有 14 次失敗（台電 d006001 逾時 20 秒＋ genary.json 403，每半小時與成功交錯；台電端的問題，資料有缺口但仍在累積）；`backfill` 10-26 推送時 GitHub 回 Internal Server Error（下一次 11-02）；其餘正常。11 月初再看一次狀態頁。
  電力供需備援（政府開放資料 19995）**沒有停止更新**：資料集的更新頻率是「每 1 月」、內容「今年度至上月份為止」，檔案 2026-10-05 更新到 8 月底 → 9 月的資料應在 11 月 5 日前後出現；網站與文件已改寫成「每日資料、每月更新一次」。11 月中仍沒有 9 月時再查是否換了檔案。
- **11 月初（2026-11-01 已做，v3.22.3）**：台灣表 4-02 仍只到 8 月 → **11 月中再看**；印度 MNRE 仍是 9 月 30 日；巴西 SIGA 逐廠清單 2026-11-01 版 2026 年仍只有 3 座（184.5 MW），「最新可得」改寫成 1–10 月；法國 SDES 第 3 季還沒發布（404）。
  Actions（11-01 查）：`scrape-taipower-wind` 近兩天仍約一半失敗，都是台電 d006001 讀取逾時（45 秒 ×2）再加 genary.json 403，重試只救回一部分；從雲端測試機連同一個網址 3 次有 1 次被切斷，是台電端不穩，不改程式。`wind-now`、`build-standalone` 正常。`backfill` 的推送改成失敗時重試 4 次（下一次 2026-11-02 19:23 UTC，要確認成功）。
  Actions（11-04 查，11-02 至 11-04）：`scrape-taipower-wind` 約 25% 失敗（25／100），仍是台電 d006001 逾時＋ genary.json 403，不改程式；`backfill` 11-03 推送成功（重試有效）；`wind-now`、`build-standalone` 全部成功。11-04 的 `grid_status.json` 仍是 8 月 31 日。
  Actions（11-05 查，11-04 至 11-05）：`scrape-taipower-wind` 75 次失敗 10 次（約 13%），仍是台電 d006001 逾時＋ genary.json 403，不改程式；`wind-now`、`build-standalone` 全部成功；`backfill` 下一次 11-09。19995 的檔案 11-05 仍是 10-05 版（到 8 月 31 日），依原計畫 11 月中再看。
  Actions（11-06 查，11-04 至 11-06）：`scrape-taipower-wind` 100 次失敗 28 次（11-06 當天約一半），仍是台電 d006001 讀取逾時（45 秒 ×2）＋ genary.json 403，不改程式；`wind-now`（23 次）、`build-standalone`（12 次）、`backfill`（1 次）全部成功。`grid_status.json` 11-06 仍到 8 月 31 日，依原計畫 11 月中再看。
  Actions（11-07 查，11-05 至 11-07）：`scrape-taipower-wind` 100 次失敗 34 次，仍是台電 d006001 讀取逾時（45 秒 ×2）＋ genary.json 403，不改程式；`wind-now`、`build-standalone` 全部成功；`backfill` 11-03 成功、下一次 11-09。19995 的檔案（d006005）11-07 仍到 8 月 31 日，依原計畫 11 月中再看。Northland 第三季報告 11-12 發布。
  電力供需備援（19995）11-01 的 `grid_status.json` 仍是 8 月 31 日；9 月份約 11 月 5 日後出現，11 月中仍沒有時查是否換了檔案。
- **11 月中（2026-11-13 已做）**：Northland 第三季報告（11-12）對海龍沒有新消息（最終許可 2027 上半年，`id:"longB"` 不改）→ 下一次看 Northland 年報（約 2027-02）或海龍商轉公告。19995 仍停在 8 月 31 日：是否改用每日更新的資料集 25850（只有備轉容量與備轉容量率）等使用者決定；12 月初再看 19995 一次。**2026-11-19 更新**：19995（d006005）已出 9、10 月（到 10 月 31 日），只是晚了一個月，不必換來源。
- **年底（2026-12-07 已做，v3.27.1）**：青洲五、七與靈光落月改為營運中，其餘見上面「現在的狀態」2026-12-07 段；**1 月初再核對**台電離岸二期、沃四風、Baltic Power、Dieppe-Le Tréport、Sofia、Ecowende、Windanker、East Anglia THREE、儋州 CZ3 二場址、祥雲島、薄寮三期；又德、環洋正式解約後改列 `PIPE_DROP`。
  查證紀錄在 `tools/research/yearend_2026-12-07.json`（以及更早的 `twn_offshore_2026-10.json`、`farms_2026-10_status.json`，引文已核對）；要改哪裡見下面「需要定期回頭核對」。
- **例行**：Our World in Data 的 LCOE 約每年 7 月更新（下次約 2027-07）→ `python3 tools/build_lcoe.py --fetch`；每月檢查資料時間與 Actions（[DEPLOY.md](./DEPLOY.md)「維護」）；每季重跑 `tools/build_live_units.py`（上次 2026-10-14；Elaine、Yawong、Forty Mile Bow Island 仍對不到）；USWTDB 每季出新版時重跑 `build_turbines.py`、`build_generation.py`、`build_market_shares.py`。
- **2027 年初**（第 2 類）：IRENA（約 3 月）、能源署《能源統計手冊》、JWPA（約 2 月）→ 2026 年度統計併進 `wind_global.json`、「最新可得」改成 2027；Ember 約 4–5 月發布 2026 年 → `python3 tools/build_country_indicators.py --fetch`；
  丹麥（2027 年初的檔案）、澳洲（AEMO 抓到 2026-12）、美國 EIA-923 補 2026 全年實測發電量；GEM 出新版時重建風場層、逐條核對清理規則並重跑 `fetch_gem_locations.py`。

### 上一輪留下的（未完成；細節見最下面的工作紀錄）

- **風機廠牌與業主（v2.39.x）**：廠牌覆蓋率全球約 26%、離岸約 72%、德國 93%、美國 81%；中國（約 4%）、印度（7%）、西班牙、法國、巴西很低，要有可引用的逐場機型來源才能補（不用 OSM 標籤、不猜）。
  v2.39.1 只把 2026-10-13 MaStR 匯出檔算出的各廠牌容量 `mk` 併進既有的 `turbines_de.json`（1,695 座；8 座機組有變動的仍算不詳），風場配對與 `mastr_parks_DEU.json` 沒有重跑，下次完整重建 MaStR 與風場層時一併更新。
  業主集團歸併只看名稱（`OWNER_GROUPS`）；龍源／國家能源集團、Avangrid／Iberdrola 等要合併需逐筆附出處。
- **國家比較與指標（v2.38.0）**：容量因數用 Ember 的容量計算，與本站容量相差大的國家會偏高或偏低（台灣、丹麥、德國 2023–2025 年一致，其他國家沒逐一核對；介面已寫明只適合粗略比較）；
  指標級距 `IND_BREAKS`（`globe.js`）依 2025 年分布手動定，數字上升時要調整並重跑單色系對比檢查；OWID 人口序列到 2023 年。
- **即時資料（v2.31.0–v2.36.0）**：新增或拿掉來源時同步改 `CVG_PART`、`CVG_BOX`（`globe.js`）與 `tools/build_live_regions.py` 的 `REGIONS`；巴西與 ERCOT 的 48 小時趨勢要跑一兩天才補齊；波蘭的地圖端點沒有公開文件（失效時改 `his-wlk-cal` 或拿掉並更新文件）；愛爾蘭與北愛爾蘭（EirGrid）2026-10-17 18:15 UTC 起沒有新資料，2026-10-18 11:16 UTC 的排程已恢復（2026-10-19 手動排程時近 48 小時都有資料），沒有改程式（再中斷時先等幾天，仍失敗才找新端點）；
  英國數字不含大部分配電網風機。**要先問使用者**：日本各電力區域（要事前同意）、英國逐場估計值與 NESO「embedded wind」估計、荷蘭 NED 與 ENTSO-E（需免費金鑰）、美國其他調度區（EIA-930 需金鑰、晚 31 小時）。
- **資料品質（v2.37.0 之後）**：代用座標沒定位到的 89 座（2026-11-04、11-05 從 139 座以 `MANUAL_PLACES` 再定位 19＋16 座；2026-11-20 以 `farm_cleanup.py` 逐筆定位日本 4、捷克 2 座，11-21 再定位烏克蘭、越南、西班牙、義大利各 1 座；11-27 再定位印度 4、捷克 1 座；11-29 再定位印度 4 座（Rojmal）、11-30 再 4 座（Vagarai、Pushpathur、Mahidad 兩筆）、12-01 再 4 座（Mahidad 另兩筆、Rojmal (Goenka)、Surajbari (MSPL)）、12-03 再 4 座（Jath (CLP)、Chilarewadi、Belguppa、Rayala · 2A）、12-04 再 5 筆（Sandla、Kandimallayapalli、Burgula I／II、Savalsung）；剩印度約 56…；印度多是村名，Wikidata 沒有村子項目，GEM 沒寫縣名的無法退到縣；中國剩的都已處理完）；水下基礎中國 35 座、越南 5 座型式不詳（42 條線索在 `tools/research/fd_2026-10u_DQ.json`，都差「每種幾座」的建成紀錄）；
  缺輪轂高度的線索在 `tools/research/hub_2026-10u_DQ.json`；查不到的港口（湛江徐聞、啟東海力、大連莊河／太平灣、釜山、浦項、仁川）；WIND-088 對不到風場，WIND-053、058 等官方調查；大彰化、Hornsea 等重要風場查過沒有可用照片（清單見工作紀錄）。
  情況改變時（例如照片補齊）一併改風電知識第 13 章與 README 的文字；數字由 `globe.js` 的 `dataLimits` 即時計算，不用手改。
- ~~**第 5 步還核不到的兩列**~~：2026-11-12 已結案（H6 改用南通海事局通告、H10 改用世紀新能源網轉載的三峽招標公告，引文都 OK）；興化灣二期「2021 年 3 月全容量併網」與六鰲二期 20 MW 樣機仍只在三峽網頁上（說明裡沒寫）。

### 下一步選項（2026-10-09 整理，2026-10-15 更新；等使用者挑選）

細節見本檔各主題清單與 [ROADMAP.md](./ROADMAP.md) 第 2、3 階段。開新對話時先請使用者挑一項：

1. **有時效的核對**：見上面「近期要做」（10 月底第二輪、11 月中海龍、年底離岸風場商轉）。
2. **每年一次的資料更新（2027 年初）**：見上面「近期要做」最後一項。
3. **資料品質**：使用者 2026-10-10 決定有空就持續推進；v2.37.0 推進過一輪，剩下的見上面「上一輪留下的」的資料品質一項。
4. **還沒做的功能（ROADMAP 第 2、3 階段）**：~~國家比較、更多指標、每年新增量~~（v2.38.0）、~~風機廠牌與業主~~（v2.39.0）已完成；剩教學互動（功率曲線、容量因數、尾流效應、發電成本下降，中）、
   風場詳情 v2（英國 REPD、丹麥風機登錄補機位、常見機型規格表；英國逐場發電量已於 v3.27.0 完成）、台灣離岸分期併網（`ph` 欄位）、台灣小型陸域風場（GEM 不收 10 MW 以下）、中國與印度的廠牌覆蓋率（要先有來源）。
   **要先問使用者的**：英國估計值、荷蘭 NED 與 ENTSO-E 的即時資料（需要免費金鑰）、~~電力供需的長期存檔與趨勢圖~~（v3.31.0 完成）、電力供需即時來源的 WAF 403（要換執行環境，不是改程式能解）。多能源別使用者已決定暫緩。


## 重大事件與事故（data/global/sources/events_2026-09.csv → tools/build_events.py，2026-09-28）

- [ ] 新增事件：在 CSV 加一列（欄位同現有）→ 在 `tools/build_events.py` 的 `EN` 補英文標題、摘要、地點與各項附註，`FARMS` 補對得到的風場
      （名稱與 `wind_farms.json` 完全一致）→ `python3 tools/build_events.py` → 版本號與兩份 CHANGELOG。建置會檢查每筆都有英文、風場名稱對得到。
- [x] 第二批（WIND-060 至 088）出處原文已於 2026-09-29 逐筆以 `check_quotes.py` 核對（54 個出處全部 OK，更正見 CHANGELOG v2.12.3）。
      原本只寫在註記裡的四個細節（Lemnhult 倒塌日、Delta 6 日期、Maverick 風場名、Screggagh 根因）已於 v2.12.4 找到可開啟的出處核對通過；
      仍未核對的只剩 Maverick 的機組廠牌（GE，KFOR 403）與 Screggagh 事發風速 9–10 m/s（E&T 403），只寫在註記。
- [x] 還沒對到風場的 7 筆（2026-10-11 第二十四輪再查，出處原文以 `check_quotes.py` 核對）：WIND-010 南澳大停電依 AEMO 最終報告表 8 對到 5 筆（Clements Gap、Hallett 四場合一筆、Mount Millar、Hornsdale、Snowtown）；
      WIND-008 国見岳（2002 年的 2 部 900 kW 已廢止，風場層只有 2027 年的新案）、WIND-034 Ocean Wind 1／2（已取消）、WIND-063 宮古島（沖繩電力狩俣、七又 6 部實證機）、WIND-064 淡路市公園風車（單一市有風車）、
      WIND-065 Hornslet（Hyacintvej 5 部 600 kW）確認都不在風場層，維持不對應。
- [ ] WIND-088（2020-12-30 Desert Hot Springs 墜落）報導只寫「62 號公路與 Painted Hills Road 以西的風力發電設施」；osha.gov 的 IMIS 查詢從本環境回 403，Cal/OSHA 裁罰紀錄找得到風場名再補 `FARMS`，不要猜。
- [ ] 沒有座標的事件：對得到風場的用風場位置標示（卡片有註明），其餘只列在「事件」分頁、點選時飛到該國；有一手出處的座標再補進 CSV
      （宮古島、Hornslet 目前是概略位置，座標說明有寫）。
- [ ] 照片一律只記錄頁面網址與權利狀態（CSV 明列各張需另洽權利人）；要在網站顯示任何一張之前先取得授權。
- [ ] 傷亡與根因只寫官方確認的。2026-10-11 已補：国見岳火災（WIND-008，北陸電力 2014 年最終報告：落雷經油壓缸起火）、能代港漏油（WIND-031，業主 2023-09-28 原因說明：維護誤操作與遠端系統誤操作）、
      麥寮火災（WIND-057，監察院 2026-07-23 調查報告引經濟部：機艙內電氣設備短路；報告的分期 15＋8 部已用來更正風場紀錄）。仍待官方結果：盈德 2 月塔架折彎（WIND-053，3 月報導的暫定結論是葉片轉速警報感測器異常，未定案）、
      大彰化 4 火災（WIND-058，沃旭 9/1 仍在調查）；出爐後更新 CSV。
- [ ] 時間軸只到 2025：2026 年的事件在最新年份顯示；`wind_global.json` 的年份延伸到 2026 之後可移除 `globe.js` 的 `evShown` 特例。

## 需要定期回頭核對（時效敏感，非程式問題）

- [x] 三峽陽江青洲五、七（各 1,000 MW，共 163 部）：2026-09-27 首批 5 部併網，12 月 2 日陽江市發改局宣布全容量併網（陽江日報），v3.27.1 改為 2026 年營運中。
- [ ] 台電離岸二期：2026-07-30 台電依契約接管風機安裝並與 Vestas 議約，30 座待裝、目標年底併網（中央社）；規劃完工仍寫「2027」。2026-09-28 出海、10-07 再完成 1 部（中央社），台電仍說力拚年底；富崴 9-29 決議聲請破產。2026-12-03 裝 6／31，經濟部長說天候允許下 2027 年第 1 季大致完工（中央社，v3.27.1 已寫進時間軸）。
      核對是否併網，需要時更新 `assets/js/live.js` 的 `FARMS` 陣列（`id:"offshore2"`）
- [ ] 沃四風／沃南風（大彰化 2b&4，920 MW）：2026-09-01 完工典禮、邁入運維；沃南風（2b）2026-09-18 起列入台電裝置容量（v2.27.0 已更新），沃四風仍在試運轉（沃旭 2026-11-05 預計第四季全面完成試運轉，12-07 台電仍標註10）；
      等沃旭公告全面商轉後把 `id:"wo4"` / `id:"wonan"` 的最後一列改成 done、`cod` 改成商轉年月，並把地球儀「Greater Changhua 2b & 4」改為營運中（事件清單 WIND-059：2026-09-01 工程完成典禮，英文公告寫仍待最後試運轉；
      WIND-050：2b 輸出海纜 2025-08 受損；WIND-058：4 期一部 14 MW 機組 2026-08-08 起火）
- [ ] 海龍（龍B風）：Northland 2026-08-12 第二季報告：73 部裝 71 部、59 部發電，商轉 2027 年；2026-10-15 宣布 73 部全部裝完並發電、最終許可預計 2027 年上半年；第三季報告（11-12）不變，11-17 宣布 73 座全數完工併網、2027 年全面商轉（已寫進時間軸）；追蹤第四季報告與商轉公告，更新 `id:"longB"`
- [ ] 水下基礎第 4 步留下的待查證（2026-09）：濟州月汀試驗場現況（2016 年後查不到發電紀錄，2026-10-08 再查仍無）；韓國電力研究院群山港吸力桶基礎的斗山 3 MW 試驗機（2016 年 10 月在海上安裝、離岸約 200 m，RVO 寫陸上不對）
      沒有紀錄：OSM 在群山港外有兩部業者為電力研究院、附航標燈的風機（node 9166584284、11773837241），但各標 1.5 MW、2017 年，對不上一部 3 MW、2016 年的機組，不採用。
      （瀨棚停機年已依町議會會議紀錄改為 2024，v2.30.7；海洋風電一期確認是 SWT-4.0-120、銚子沖仍運轉並已改用東電 RP 公布的座標，v2.30.6）
- [ ] 仍為概略位置的座標（2026-09）：全南海上風電 1 號（自恩島西北約 9 km；2026-10-08 再查，OSM、航行警告與環評都找不到座標）、神栖一、二期（OSM 的風機名稱與官方部數對不上）、Eurus 秋田港（查不到哪一部在水中）、
      Sunrise Wind（BOEM 租約區中心；OSM 的 84 點是「暫定機位」、沒有風場名稱）。靈光風電潮間帶 15 部已改用 OSM 風場關係（v2.30.6）
- [x] 時間軸的「2026（最新可得）」逐場核對（v2.18.0）：北九州響灘、五島、EFGL、EolMed 改為 2026 年營運中；海龍、台電二期、Dogger Bank B/C 年份改 2027；
      Baltic Power 容量更正為 1,140 MW、Windanker 為 315 MW（規則在 `tools/farm_cleanup.py`）
- [ ] 還在興建、要追蹤全面商轉的（查證紀錄在 `tools/research/farms_2026_status.json`，已核對原文）：Vineyard Wind 1（2026-04-24 宣布商轉、但 6 月仍有 36 部未運轉，
      依「全場完工才列入」先維持興建中）、大彰化 2b&4（最後試轉中）、Revolution Wind（9 月最後一部裝完、預計年內商轉）、靈光落月、Sofia（直流海纜測試中）、
      Dieppe-Le Tréport、青洲五、七、Baltic Power、薄寮三期（2026 年第二季的目標已過）；Windanker 預計年底完工、2027 年全面運轉（v2.30.6 年份改 2027）。
      2026-10-07 再核對（v2.30.6）：Vineyard Wind 1 九月「全部風機都能發電」但沒有全場商轉公告；Revolution Wind 預計年內商轉；Baltic Power 76 部全裝完、三分之一以上在發電；
      Dieppe-Le Tréport 九月 62 部裝了 31 部；Sofia 預計年底；薄寮三期、朔莊 1 號（公理）業主說 8–9 月商轉，10 月仍未公告。都維持興建中。CVOW 商業案、Sunrise Wind、Empire Wind 預定 2027 年。
      2026-10-14 再核對（v2.38.1，`tools/research/farms_2026-10_status.json`）：Baltic Power 10-07 全部 76 部裝完、預計 2026 年商轉；Dieppe-Le Tréport 10-02 裝 41／62；其餘沒有新公告，都維持興建中。
      2026-11-07 再核對（v3.22.7）：Vineyard Wind 1（2026-10-29 全場商轉，WBUR）與 Revolution Wind（2026-11-05 全場運轉，WorkBoat）改為營運中；Baltic Power、Sofia、Dieppe-Le Tréport 仍沒有商轉公告。
      2026-10-04 再核對一輪（v2.19.2）：以上都還沒全面商轉；三峽領航號 16 MW 已安裝、併網待查證；海南 CZ7 一期、CZ9 一期、徐聞東二的完工年份改為不詳，有公告再補
- [ ] 每季手動觸發一次 `backfill-taipower-wind-history` workflow 的 dry-run，確認 37331 資料集是否已
      更新到更近期的季度（若官方改善時效，回填 7 天窗的邏輯已就緒會自動生效，值得定期檢查）

## 全球資料（每年一次，見 README「全球資料更新」）

- [ ] 每年 IRENA《Renewable Capacity Statistics》（約 3 月）與 GWEC／WFO 年報（約春季）發布後，更新國家逐年容量（`data/global/wind_global.json`），
      並抽查前十大國家的官方統計（中國國家能源局、美國 EIA、德國 BNetzA 等）
- [ ] 能源署《能源統計手冊》新版（表 3-6 再生能源發電裝置容量）發布後，更新 `tools/extract_global_data.py` 的
      `TWN_OFFICIAL`；JWPA 年末累積導入量（每年約 2 月公布）發布後更新 `JPN_JWPA`，並重跑擷取程式
- [ ] 規劃中重點專案（`data/global/sources/pipeline_curated.json`，2026-09 整理）狀態變動快：
      台灣第三階段區塊開發（渢妙、福爾摩沙 4／6 號、海鼎一、德帥、佑德、大彰化東北）每季核對一次
- [ ] GEM 釋出新版 Global Wind Power Tracker 公開檔時重跑 `tools/build_farms.py`，再跑 `tools/qa_farms.py`
      檢查座標；確認 `COORD_FIX` 的修正是否仍需要（上游已修正者可移除）。`tools/farm_cleanup.py` 的清理規則若對不到資料，
      建置會中止並列出是哪幾條：逐條重新查證，上游已修正者刪除、改名者更新名稱
- [x] 查證芬蘭 Pohjoinen wind farm：就是挪威的 Sørfjord（同為 99 MW、2020、Fortum、座標相同），已刪除（2026-09）
- [ ] 台灣分批併網的離岸風場（海龍 2&3、大彰化 2b&4、台電離岸二期）若取得逐期併網容量，填進 `ph` 欄位
- [ ] 每次重建風場資料後跑 `tools/coverage_report.py`，更新 `docs/data-coverage.md`／`.en.md`
- [ ] 澳洲、加拿大即時資料的機組對照（`data/live/units.json`）每季重跑 `tools/build_live_units.py`：新風場併網、機組改名時
      檢查「未對應」清單；目前資料中缺 Elaine、Yawong（澳洲維多利亞）與 Forty Mile Bow Island（亞伯達）三座風場

## 資料品質（來自 [docs/data-coverage.md](./docs/data-coverage.md)，2026-09 產生）

第一階段資料清理已於 2026-09 完成：逐筆查證後刪除 77 筆、修正 52 筆，每筆的理由與出處見
[docs/data-cleanup.md](./docs/data-cleanup.md)，規則在 `tools/farm_cleanup.py`。

- [x] 9 組「疑似重複 A」：已處理（日本遠州掛川／掛川確認是相鄰的兩座，v2.30.7）
- [x] 12 個「逐場加總高於國家統計 110%」的國家：GEM 2026-02 升級後為 5 國——智利、摩洛哥、衣索比亞（2025 年新併網的風場，IRENA 2025 年統計尚未計入）、菲律賓（Pagudpud）與伊朗
- [x] 接入即時資料時發現的重複：亞伯達 Whitla、澳洲 Snowtown、塔斯馬尼亞 Bluff Point、維多利亞 Yambuk
- [x] 共用座標點：地圖上以該點為中心示意排開、卡片註明「位置示意」（`flags` 4）
- [x] 共用座標點（v2.36.0 時 130 個點、1,310 座營運中風場）：v2.37.0 以 `tools/fetch_gem_locations.py` 把 1,204 座改到鄉鎮、縣的中心（見「工作紀錄與查證線索」）；剩 138 個點、722 座，其中 139 座 GEM 頁面找不到可定位的鄉鎮，其餘是同一縣的風場共用縣中心
- [ ] 清理時查不到或未能證實的項目：越南 Song An（46.2 MW）已運轉，但 COD 在 2023-11 到 2024-05 之間、確切日期未公布（年份留空）（2026-10-08 再查仍無）；薄寮東海 1 號第 1–2 期的 GEM 點離 OSM 的和平 2 號風機不到 1 km，實際在 Long Điền Đông 社，沒有可引用的座標（第 3、4 期暫用同一點）
      （CGN Taizhou 1、Guoxin Sheyang H1 已由 2026-10-04 的規則處理；Kemi Ajos 沿革與多明尼加的差額已在 v2.30.6、Erbes-Büdesheim 與 Dong Hai V1-4 已在 v2.30.7 查清）
- [ ] 資料中缺的風場（查證時發現；沒有可引用的座標，先不加）：越南 TDC 的 Lạc Hòa 1（朔莊 5 號，30 MW 中 25 MW 於 2021 年 COD、其餘 5 MW 到 2025-04 仍未送件）、韓國群山港 3 MW 試驗機、中國「扶搖號」6.2 MW 浮動式（見下）。
      （Lạc Hòa 2、Chơ Long、Pantelimon、Carreto 已在 v2.30.6 處理；泰國 Hanuman 10 其實在 GEM 資料裡、是被誤刪，v2.30.7 補回）
- [x] 「疑似重複 B」（名稱不同、容量相同、位置相近）：v2.30.7 全部查完（0 組）：德國 7 組依業主與鄉鎮資料改配機組或確認是不同風場，中國 4 組都是不同風場。
      GEM 的 Lichtenau（11 MW、1997、RWE）是 Windpark Asseln（GEM 的 Paderborn）的一部分，v2.30.8 已刪除重複；這一帶 MaStR 的對應已在 v2.30.10 整理（見「工作紀錄與查證線索」第十五輪第 3 點）
- [x] 587 個預計商轉年已過卻仍列規劃中的專案（101 GW）：GEM 2026-02 升級後只剩 2 案（寮國 Monsoon 600 MW、越南 BPP Vĩnh Châu 30 MW，皆興建中、預計 2025）
- [ ] 640 座、31.1 GW 營運中風場沒有商轉年（v2.30.18；多在印度、中國、西班牙、義大利），地圖只能從 2025 年顯示：找得到年份的補上（第十八至二十三輪已查約 1,060 座，線索見「工作紀錄與查證線索」）
- [x] 德國以 MaStR 補齊（v2.22.0）：逐場覆蓋率 68%→96%；v2.22.1 查清疑似重複（Flomborn-Stetten 錯置已更正，其餘 7 組確認是不同風場，列在 `farm_cleanup.py` 的 `NOT_DUP`）
- [ ] 覆蓋率較低的大國（GEM 2026-02 後：中國差 98 GW、印度 16 GW）：評估以各國官方登錄資料補齊（見 ROADMAP 第 1 階段）
- [x] 重複的風場紀錄：美國 Sunrise Wind 同時有 GEM 的「Sunrise wind farm (United States)」與 2026 年整理清單的「Sunrise Wind」（同為 924 MW、興建中）：已在水下基礎第 4 步合併為一筆，座標改到 BOEM 租約區 OCS-A 0487 的中心（2026-09，v2.10.0）
- [x] 荷蘭的兩組重複（比對水下基礎時發現）：Borssele V 與 GEM 的「Borssele Site V」、Irene Vorrink 與 GEM 的「Dronten」已查證合併（2026-09，v2.8.0）
- [x] Dogger Bank 規劃中專案：GEM 2026-02 把 B、C 兩期合成一筆興建中（2026）的紀錄，清單的 B、C 已列入 `PIPE_DROP`；比對程式改為同一筆 GEM 紀錄只讓第一個對到的清單專案更新（v2.13.0）
- [x] 法國 2025 年陸域與離岸改用 SDES 的 2025 年底併網容量 23,992／2,008 MW（v2.19.0，2026-10-04 使用者決定一起調；`tools/extract_global_data.py` 的 `FRA_SDES`）
- [x] 離岸逐場加總高於國家數列（v2.30.6 時中國 141 筆、47.2 GW，越南 20 筆、1.26 GW）：v2.30.5 刪除重複與彙總、未完工的改為興建中後，中國營運中離岸 140 筆加總 46.6 GW（年份 ≤2025 的 44.1 GW），低於國家數列 2025 年 48.4 GW；越南 19 筆 1.2 GW，國家數列約 1.0 GW，差額沒有逐場出處可歸因（IRENA 對潮間帶的分類沒有逐場公布）。

## 港口資料（data/global/ports.json，2026-09 人工整理）

- [x] 全球風場搜尋與篩選、港口圖層（2026-09 55 個港口、15 國，v2.37.0 增為 103 個、20 國，每港附出處；`tools/qa_ports.py` 檢查）
- [x] 2026-09 待補的港口：v2.37.0 補入 48 個（中國 16、韓國 4、菲律賓 4、歐洲 19、美國 5；每港附已核對原文的出處，座標多為港區概略位置、`coordNote` 寫明）
- [ ] 仍查不到可引用出處的港口（沒有猜）：中國湛江徐聞、啟東海力出口基地（2023 年動工，未見運轉）、大連莊河／太平灣；韓國釜山、浦項、仁川；
      美國紐澤西風電港只到 2025-02 的策略檢討（之後的用途未見出處）、Nexans 古斯克里克 2025–26 年的訂單未查證
- [ ] 港口狀態變動快（美國多個計畫 2025–26 年喊停、補助取消）：每半年核對一次；角色已結束的港口改標 `former`（地圖為灰色），改完跑 `tools/qa_ports.py`
- [x] 整理港口資料時發現的重複風場紀錄（GEM 2026-02 已自行合併，「EW Baltica 2」不再出現；v2.30.7 確認，並把清單的 Baltica 1 對到 GEM 的 Baltica I）：波蘭 Baltica 2（GEM「Baltica II Offshore wind farm」
      1,500 MW 前期開發與「EW Baltica 2 Offshore wind farm」210 MW 興建中，位置幾乎相同，實際為 1.5 GW、興建中）。
      英國 Sofia 的兩筆已在水下基礎第 2 步合併（2026-09）

## 風場詳情

- [x] 風場詳情 v1（2026-09）：國內地位、分期時間軸、附近與同開發商風場、OpenStreetMap／Wikidata／Global Wind Atlas 連結、
      回報資料錯誤、複製連結（細節見 ROADMAP「風場詳情可以加什麼」A 類）
- [ ] 同開發商靠業主名稱正規化比對（`assets/js/globe.js` 的 `OWN_LEGAL`／`OWN_WEAK`／`OWN_PLACE`／`OWN_PREFIX`）：
      GEM 的業主欄位只保留前兩個、截在 60 字，集團子公司寫法不一；有人回報漏配或配錯時，補進 `OWN_PREFIX` 別名表
- [x] 台灣即時頁的風場時間軸補上英文（2026-09，v2.10.1）：`assets/js/live.js` 的 `tl` 每條是［日期, 中文, 狀態, English］，新增或修改時中英文一起寫
- [x] 台灣即時頁風場的說明與規格欄（開發商、場址、機型、水深、離岸距離、年發電量、供電戶數）補上英文（2026-09，v2.10.1）：`assets/js/live.js` 的 `ZH_EN` 以中文原字串對照，新增或修改中文值時一起補英文
- [x] 台灣即時頁的風場名稱在英文介面改用英文（2026-09，v2.10.2）：`assets/js/live.js` 的 `NAME_EN`［完整名稱, 短名稱］，新增風場時一起補
- [x] 風場詳情 v2 第一步（v2.18.0）：估計年發電量（Ember 各國容量因數）、離岸距離（海岸線計算）、美國風場的機組數、機型與尺寸（USWTDB），近景改畫實際機位
- [x] 其他國家的實際機位（v2.19.1）：OpenStreetMap（ODbL）對到 6,886 座風場、147,012 部風機
- [x] 實際年發電量（v2.20.0）：美國 EIA-923、台灣台電自有風場（台電開放資料 17140）
- [x] 台電自有風場對照台電發電站清單（v2.22.1）：蘆竹 7.2 MW／2015、台中電廠剩 1 部、台中港區 35 MW、王功 23 MW、永興與台西 9.2 MW、龍門 9 MW 已更正，中屯 2025 年拆除；實際發電量增為 18 站
- [x] 台電資料核對（v2.24.3，出處是台電簡明月報）：大潭 #3 於 2025 年 6 月除役，剩 7 部 13.6 MW（發電站清單的 15.1 MW 是除役前的數字）；永興 2020 年 12 月 28 日商轉；
      龍門 2022 年 6 月 1 日併聯；台電離岸一期改用 OpenStreetMap 標出的 21 部風機中心（23.986 N、120.242 E）
- [ ] 台電資料待補：民營風場沒有逐場官方數字（T-REC 憑證量不是總發電量，不能用）。（台中電廠 2006、台中港區 2007 的商轉年已依監察院 2010 年調查報告更正，v2.27.0）
- [ ] 還沒有核對照片的重要風場（2026-10 在 Commons 找不到可用的，`tools/farm_photos.py`）：大彰化東南／西南、大彰化西北／東北、彰芳暨西島、中能、允能、海龍、台電離岸二期；
      Vindeby、Hornsea One／Two、Dogger Bank、Seagreen、Hollandse Kust Zuid、Gemini、Borssele（Moray West 已於 v2.37.0 補上）；陽江沙扒、引領號、福島實證、Hywind Tampen、Kincardine、
      Provence Grand Large、五島；里程碑 V66 原型機、V236、Vineyard Wind 1、明陽 20 MW、東方電氣 26 MW。Commons 有新照片，或業主願意以自由授權提供時再補（每張都要看過）。
      2026-10-06 再找過、沒有可用照片的：Greater Gabbard、Triton Knoll、Kriegers Flak、Horns Rev 2／3、Lincs（分不出是哪座風場）、Lake Turkana（照片是人像）、
      Northwind、Macarthur（Commons 沒有該風場的分類）；Hornsea 分類裡的照片拍於 2017 年，當時還沒有風機，不要用。
      事件照片：薔蜜、蘇迪勒、梅姬颱風等在 Commons 沒有拍到風機受損的自由授權照片。
- [ ] 風場詳情 v2 其餘：其他國家的官方登錄（丹麥風機登錄、英國 REPD；德國 MaStR 已於 v2.22.0 完成）可補 OSM 沒標的機位（OSM 在中國很少標風機）；
      常見機型規格表（只有約 14% 容量的風場有機型字串，效益有限）；其他國家的逐場實際發電量（澳洲 AEMO 已於 v2.28.0、英國 Elexon B1610 已於 v3.27.0 完成）

## 離岸水下基礎型式（2026-09-27 使用者決定逐步收集，見 ROADMAP「使用者 2026-09 提出的新規劃」第 2 項）

- [x] 第 1 步：歐洲 OSPAR 涵蓋範圍（北海、東北大西洋）：99 座，逐場對照表 `tools/farm_foundations.py`、檢查與產生程式
      `tools/build_foundations.py`、地球儀「離岸：水下基礎」圖層（2026-09，v2.7.0；逐場清單見 [docs/foundations.md](./docs/foundations.md)）
- [x] 第 2 步：歐洲其他風場（波羅的海、地中海、艾瑟爾湖），以及 OSPAR 2024 之後才完工的風場：41 座，每座附出處、引用原文逐筆核對；
      第 1 步留下的 Hohe See 與 Belwind 的 Haliade 示範機也補上出處；另以 26 條規則更正風場紀錄（2026-09，v2.8.0）
- [x] 丹麥 Frederikshavn 試驗場：海上只剩 Nordex N90/2300 一部，容量改 2.3 MW、座標改到這部（v2.30.6）；基礎只寫「以板樁與樁固定的重型基礎」，仍列 `EXCLUDED`
- [x] 第 3 步：浮動式風場：19 座補上細分型式，營運中 15 座；另以 20 條規則更正（BiMEP 測試場容量已刪除）（2026-09，v2.9.0）
- [ ] 中國的浮動式機組：中船海裝「扶搖號」6.2 MW 已在 v2.30.8 收錄（位置依海事局通告與環評批復的海纜推定，見「工作紀錄與查證線索」第十四輪第 2 點；以下是收錄前的紀錄）：「扶搖號」（2022，湛江羅斗沙，
      [國家能源局](http://www.nea.gov.cn/2022-06/24/c_1310631921.htm)；微電網運轉，是否併入公用電網待查證；海事局 2026 年第 795 號航海圖書改正通告在羅斗沙鋪海纜到單一風機 20°18′50.4″N 110°34′48.7″E，很可能就是它，但通告沒寫機組名稱，暫不收錄）、
      龍源「國能共享號」4 MW 三立柱半潛式（v2.17.2 已收錄，座標為概略位置；2024 年 6 月併網，福建莆田南日島，[中國日報](https://fj.chinadaily.com.cn/a/202406/28/WS667e79dba3107cd55d269125.html)、
      [國資委](http://www.sasac.gov.cn/n2588025/n2588124/c33362365/content.html)）；三峽「領航號」16 MW 半潛式 2026-05-02 安裝完成，
      到 2026 年 10 月仍查不到併網報導，維持興建中（位置已改到離岸 70 km 以上的青洲五、七附近，概略）；中國海油「海油安瀾號」16 MW 張力腿已於 v2.24.3 收錄
- [x] 明陽 OceanX 沒有重複計算（v2.24.3 查證）：青洲四的 500 MW 是 44 部固定式機組，OceanX 另外在 2024-12-11 投運
- [ ] 三峽沙扒：五期已依陽江發改局、廣東省環評批覆、明陽中標公告與三峽上市公告書改為 300 MW（v2.27.0），六筆加總正好等於三峽的 1,705.5 MW、269 部。
      少的一部在三期（換成浮動式「三峽引領號」）；二期 62 部是明陽 MySE6.45-180 與金風 GW171/6450 兩種（v2.30.6），各幾部仍待查。
- [x] 韓國蔚山 750 kW 浮動式試驗機：從未下海（蔚州郡四度退回設計、KISTEP 2025 年說韓國沒有浮動式運送安裝實例），v2.30.6 刪除
- [x] 英國 Pentland：GEM 的兩筆是同一案（現在的資料只有「Pentland wind farm」一筆），v2.24.3 改為預計 2030 年、位置移到 Dounreay 外海；若 GEM 新版又出現另一筆，用 dup 規則併掉
- [x] 第 4 步：台灣、日本、韓國、美國：36 座（2026-09，v2.10.0）
- [ ] 第 5 步：中國、越南（2026-09-27 使用者決定繼續逐步收集）：到 v2.37.0 中國已查明 106 座、越南 15 座；中國 35 座、越南 5 座仍型式不詳，線索在 `tools/research/fd_2026-10u_DQ.json`（見「工作紀錄與查證線索」）

## 待評估／待使用者決定方向（不要自作主張動工）

- [x] 時間軸延伸到「2026（最新可得）」（v2.18.0）：8 國官方數字（`tools/latest_wind.py`），其他國家沿用 2025 年底並以斜線標示。
      之後每季更新一次表內數字（台灣能源署月報、美國 EIA-860M 每月；中國季度記者會；德國 WindGuard 半年報；法國 SDES 與英國 DESNZ 每季）；
      2027 年初改成把 2026 年度統計併進 `wind_global.json`，表格換成 2027
- [x] 幫 `grid_status`（電力供需）做長期存檔＋前端趨勢圖：2026-12-09 使用者決定要做，v3.31.0 完成（`data/archive/grid_daily.json`、「數據 › 電力供需」；資料是 19995 每天一筆的官方數字，不是即時）。風力發電欄＝當天尖峰那一小時的平均出力：出自台電 2025-11-14 在 data.gov.tw 資料集頁面「回應」的答覆（回應由 JavaScript 載入，`check_quotes.py` 讀不到，要從 `POST https://data.gov.tw/api/front/comment/detail`、`{"nid":19995}` 核對）；供電燈號的 10%／6% 分界目前只核對到立法院預算中心 2020、2021 年引用台電網頁的報告，台電網站從雲端讀不到（CloudFront 403），現行用字待查證
- [x] 是否要擴展成多能源別：2026-10-04 討論並做了三份樣張，使用者決定先回歸風電、之後再討論（結論與可沿用的決定見 ROADMAP「已評估過、暫緩的方向」）
- [ ] 是否要嘗試解決電力供需即時來源的 WAF 403（需要換執行環境，例如自架 runner 或非雲端 CI 的主機，
      不是單純改程式碼能解決）
- [ ] 其他國家的即時風電資料（評估見 [docs/live-data-sources.md](./docs/live-data-sources.md)）：澳洲 NEM、加拿大亞伯達與安大略
      已於 2026-09 接入；英國（估計值）、荷蘭 NED 與 ENTSO-E（需免費金鑰，存成 GitHub Secrets）待決定
- [x] 「海域」圖層是否收錄英格蘭、威爾斯與北愛爾蘭的 The Crown Estate 離岸風電租約區：2026-10-07 使用者決定不收錄（Wind Site Agreements，免帳號可下載；授權是自訂的 The Crown Estate Open Data Licence，
      可撤回、不得用於提供與其入口網站「相同或類似服務」的網站，標示「Contains data provided by The Crown Estate…」）
- [x] 水下基礎「低樁高台柱」（中水電如東潮間帶 20 部；承台埋在泥面下、高立柱撐起塔筒）要怎麼歸類：2026-10-09 使用者決定新增型式「低樁承台」（`lp`，v2.30.12），
      歸在「其他固定式」色組（重跑色盲檢查，地圖顏色不變）
- [ ] ROADMAP「下一步規劃」各階段的優先順序

## 維運

- [x] 月排程 keepalive workflow（`.github/workflows/keepalive.yml`，2026-09）：每月 1 日以 GitHub API 重新啟用各排程，避免 60 天無活動被停用
- [ ] 每月檢查資料時間與 Actions 是否正常、必要時手動跑一次（步驟見 DEPLOY.md「維護」）
- [x] PR 自動檢查（`.github/workflows/pr-check.yml`，v2.28.0）：冒煙測試、語法、座標健檢、產生的文件、版本號與 CHANGELOG
- [ ] 澳洲實測發電量的待查證：Gullen Range 本站 165.5 MW（73 部金風），AEMO 兩個機組共登記 275 MW；GULLRWF2（110 MW，2020 年）是經 Gullen Range 變電站併網的 Biala 風場（AEMO 登記名「Gullen Range 2」；v2.30.7 已寫進 `build_live_units.py` 的 `MANUAL`，Gullen Range 本身只對 GULLRWF1）；
      Moorabool 南北兩區共用一個機組，發電量分不開，不列入；Crookwell II 紀錄含 Crookwell 3（2024 年），要到 2026 年才有兩區都整年發電的年份
- [x] 長期存檔已於 2026-09-30 改為依月分檔（`data/archive/wind_history_archive_YYYY-MM.json`），每週回填只改寫當月檔；單檔版改上傳 Release、不進 git

## 暫緩，不需要再研究（已有明確理由，見 ROADMAP.md「已評估過、暫緩的方向」）

- 能源署月/年統計 API（粒度太粗，與現有資料重疊）
- 中央氣象署浮標資料（數量少、多數離風場遠，效益不高）
- 環境部離岸風場生態監測資料（多為非結構化 PDF，暫無機器可讀格式）
- 工作船動態：AIS 即時船位與臺灣港務公司進出港資料（2026-09-27 使用者決定不做）
- 其他能源（光電、核能、火力、水力等）與能源轉型比較（2026-10-04 做過樣張，使用者決定先暫緩、之後再討論）

## 工作紀錄與查證線索（2026-09-28 至 10-14；已完成的工作，只在查線索時讀）

2026-10-15 從「進行中」移過來的逐版紀錄，內容未改、不再更新；還沒做完的事都已整理到最上面的「上一輪留下的」與各主題清單。版本細節見 [CHANGELOG.md](./CHANGELOG.md)。

### 風機廠牌與業主（2026-10-14，v2.39.0；「下一步選項」第 4 項）

使用者 2026-10-14 選做。地球儀「🏭 廠牌與業主」已上線（細節見 [CHANGELOG.md](./CHANGELOG.md) v2.39.0、使用說明 4.8b）。留下的：

- 廠牌覆蓋率：全世界約 26%、離岸約 72%、德國 93%（v2.39.1 起用 MaStR 各廠牌容量）；中國（約 4%）、印度（7%）、西班牙（4%）、法國（10%）、巴西（8%）很低，因為這些國家的風場紀錄多半沒有機型、又沒有像 USWTDB／MaStR 的公開逐機登錄。要補需要可引用的逐場機型來源（例：各國能源主管機關的風場清單），不要用 OSM 標籤（ODbL）或猜。
- 德國 MaStR：`build_mastr.py` 現在為混合機型的風場寫 `mk`（各廠牌淨額定容量）。v2.39.1 只把 2026-10-13 匯出檔算出的 `mk` 併進既有的 `turbines_de.json`（只限機組數與容量都沒變的 1,695 座；8 座機組有變動的仍算不詳），風場配對與 `mastr_parks_DEU.json` 沒有重跑；下次完整重建 MaStR 與風場層時一併更新。MaStR 填「Sonstige」（其他）的機組算不詳。
- 業主的集團歸併只看名稱（`OWNER_GROUPS`）；龍源電力（國家能源集團）、Avangrid（Iberdrola）等名稱看不出母公司的沒有合併。要合併需逐筆附出處。

### 時效核對第一輪（2026-10-14，v2.38.1；「下一步選項」第 1 類）

使用者 2026-10-14 選「先做第 1 類」。這天能做的已做，其餘要等來源發布：

- **已更新**：印度 MNRE 2026-09-30 累計 59,201.07 MW；巴西改為 1–9 月（SIGA 逐廠清單 2026-10-12 版仍只有 3 座、184.5 MW）；`build_live_units.py` 重跑（只有 IESO 的 Wolfe Island 登記容量 171 → 140 MW；Elaine、Yawong、Forty Mile Bow Island 仍對不到）。
- **還要等**（到了再改 `tools/latest_wind.py`、跑 `build_country_stats.py`）：台灣能源署月報表 4-02 的 9 月（10-14 只到 8 月，約月底）；美國 EIA-860M 9 月版（EIA 寫 10 月 23 日發布）；中國國家能源局前三季新聞發布會（10 月下旬，要有陸上／海上分開的數字才能用）；德、法、英的第三季要到 11–12 月。
- **台灣離岸（查證紀錄 `tools/research/twn_offshore_2026-10.json`，引文已核對）**：台電二期 10-07 再裝 1 部（連先前 1 部共 2／31，「2」是推算，沒有來源直接寫），台電仍說力拚年底併網，富崴 9-29 董事會決議聲請破產、30 部風機設定抵押；沃四風仍在台電即時資料標「註10」、沃旭 9-01 後沒有全面商轉公告；海龍 Northland 第三季報告約 11 月中（上季電話會議說 11 月）；又德、環洋 9-23 能源署仍說「解約程序中」、沒有正式解約公告，維持 `PIPE_FIX`。都不改資料。
- **國外（`tools/research/farms_2026-10_status.json`）**：Baltic Power 10-07 全部 76 部裝完、三分之一以上發電、預計 2026 年商轉；Revolution Wind 預計年內商轉；Dieppe-Le Tréport 10-02 裝 41／62；Sofia、Vineyard Wind 1、青洲五、七、Windanker 沒有新的全面商轉公告。都維持興建中。
- **下次**：10 月底再跑一次本段「還要等」的三項；11 月中看 Northland 第三季報告；年底看台電二期、沃四風、Baltic Power、Revolution Wind、Dieppe-Le Tréport、Sofia。

### 國家比較、Ember 指標與每年新增量（2026-10-14，v2.38.0；「下一步選項」第 4 項的前三件）

使用者 2026-10-14 挑選「先做國家比較、Ember 指標和每年新增量」，已做完（細節見 [CHANGELOG.md](./CHANGELOG.md) v2.38.0、使用說明 4.8a）。留下的：

- 資料更新：Ember 年度資料每年約 4–5 月發布上一年的完整數字（之後每月滾動更新）；Our World in Data 的人口序列目前到 2023 年。發布後跑 `python3 tools/build_country_indicators.py --fetch`（Ember 原始檔約 50 MB），再重建單檔版。
- 容量因數用 Ember 的容量（與本站各國統計不同口徑）計算，與本站容量相差大的國家會偏高或偏低（台灣、丹麥、德國 2023–2025 年兩者一致，其他國家沒有逐一核對）；介面已寫明只適合粗略比較。如果要改成本站容量做分母，`build_country_indicators.py` 的 `cf` 段落改讀 `wind_global.json` 即可，但要先確認 Ember 的發電量與本站容量的年份口徑一致。
- 指標的固定級距（`globe.js` 的 `IND_BREAKS`）是依 2025 年分布手動定的；之後各國數字上升時可能需要調整，調整前重跑單色系的對比檢查。
- 「下一步選項」第 4 項剩下：~~風機廠牌與開發商市占~~（v2.39.0 已完成）、教學互動、風場詳情 v2、台灣離岸分期併網、台灣小型陸域風場；要先問使用者的項目不變。

### 資料品質一次推進（2026-10-11，v2.37.0；「下一步選項」第 3 項）

使用者 2026-10-11 要求把下面「下一步選項」第 3 項一次完成。做了的、還留著的如下（細節見 [CHANGELOG.md](./CHANGELOG.md) v2.37.0）：

- **代用座標**：`tools/fetch_gem_locations.py`（GEM 專案頁地點文字 → Nominatim 當索引 → Wikidata 座標，CC0；Nominatim 找不到時直接搜尋 Wikidata，所在行政區鏈要含 GEM 寫的縣與省）定位 1,204 座，建置時 `farm_cleanup.py` 的 `GEM_LOC_RULES` 套用，清單 [docs/data-locations.md](./docs/data-locations.md)。
  營運中共用代用點 1,349 座／172 點 → 722 座／138 點。沒定位到的 139 座（印度 87、中國 9、日本 7、義大利 6…）：114 座 Nominatim 與 Wikidata 搜尋都找不到可接受的結果（多為 GEM 只寫到邦或村名，村子在 Wikidata 沒有項目）、16 座鄉鎮、縣、市的 Wikidata 項目都沒有座標、8 座地點文字太短、1 座 GEM 頁面不存在；
  可再試：用 GEM 頁的中文名找鄉鎮、或接 ROADMAP 第 1 階段「省級名單→旗縣」的做法。升級 GEM 版本後要重跑（第一次約 40 分鐘，之後有快取約 10 分鐘，快取在 `/tmp/gem_loc_cache`；Wikidata 偶爾 429，程式會重試，再跑一次就會補上「Wikidata fetch failed」的；每次重跑都會再試沒定位到的）。
- **覆蓋缺口（中國、印度）**：已評估，結論寫在 [ROADMAP.md](./ROADMAP.md) 第 1 階段：先升級 GEM、不接登錄資料。印度 SECI 進度表（2026-06-30）已解析並比對：完全商轉的 30 案幾乎都已在 GEM 列為營運中，沒有可安全套用的更正（Powerica 德瓦卡兩筆分不出是哪個批次），紀錄在 `tools/research/seci_2026-06_DQ.json`。出處引文在 `tools/research/coverage_2026-10_DQ.json`。
- **水下基礎**：補 3 座（萊州單樁、平海灣二期混合、華電玉環 1 號混合）；中國仍 35 座、越南 5 座型式不詳。42 條線索（莊河 III 68／73 座已知、桂山 49 座的組成、興化灣二期 58# 高樁承台、平海灣三期兩種都有、大豐複合桶等）在 `tools/research/fd_2026-10u_DQ.json`，都差「每種幾座」的建成紀錄。
- **輪轂高度**：補 4 座；38 條線索（繁昌 I 151.2／155.7 m 來自後期海域使用報告、青洲四 140 m 等，多為核准值或只屬部分機組）在 `tools/research/hub_2026-10u_DQ.json`。
- **港口**：補中國 16、韓國 4、菲律賓 4、歐洲 19、美國 5（港口 55→103 個、15→20 國）；`qa_ports.py` 新增 `FAR_OK`（離島港口可到 25 km）。還查不到的：湛江徐聞（只有風場本身的報導）、啟東海力出口基地（2023 年動工，未見運轉）、大連莊河／太平灣、釜山、浦項、仁川。
  機組「製造」類的港口依查到的產品分成 nacelle／blade／foundation／tower／cable，座標多為港區概略位置（`coordNote` 寫明）。
- **事件**：7 筆未對到風場的事件已處理（WIND-010 對到 5 座；WIND-088 仍無法對到）；WIND-008、031、057 補上原因；WIND-053、058 等官方調查。
- **照片**：新增 Moray West（2026-07-08 海上拍攝，CC0）。Commons 的 API 對本執行環境限流（429，網頁與縮圖不受限）：`build_photos.py` 遇到 429 改讀檔案頁 HTML；`find_photos.py` 用的是 API，限流時改手動看分類頁。
  查過沒有可用照片的：Vindeby（分類只有 OSM 位置圖）、大彰化（檔案搜尋 0 筆）、Hornsea Two（分類裡唯一的空拍照日期 2017-09，早於風機安裝）、Dogger Bank（只有陸上變電站）、Hollandse Kust Zuid（只有雷達影像）、Gemini、Hywind Tampen、Kincardine、Provence Grand Large（分類是空的）、五島、福島實證、沙扒、彰芳暨西島、中能、允能、海龍、台電離岸二期（彰化縣政府的運維基地落成典禮照不算）、
  Vineyard Wind 1（分類只有新貝德福港）、V236 原型機（Østerild 測試場分類沒有指名 V236 的照片）、明陽 20 MW、東方電氣 26 MW；Borssele（Windpark Borssele 分類，海平線上一排）與 Seagreen（從 Inverbervie 海灘望去）只有遠景，依規則不用。

### 即時資料（2026-10-10，v2.31.0–v2.36.0）

使用者 2026-10-10 選了「國家層級此刻出力」：`intl_wind_scraper.py` 多抓大不列顛（Elexon FUELINST）、德國（SMARD 陸域 4067＋離岸 1225）、法國（ODRÉ éCO2mix）、
丹麥（Energinet PowerSystemRightNow）、美國德州（ERCOT fuel-mix）與加州（CAISO fuelsource），寫進 `intl_realtime.json` 的 `nat`（最新一筆＋48 小時每小時平均）；
國家概況的「此刻」方塊與全球／各洲概況的「各地此刻的風電出力」清單（`globe.js` 的 `natRow`、`liveWorldBox`）。來源、範圍與授權見 [docs/live-data-sources.md](./docs/live-data-sources.md)。
v2.31.0 已合併，2026-10-10 06:02 UTC 手動跑一次排程，六個來源都成功。使用者接著要查比利時、波蘭的授權，查明後同意加入（v2.32.0）：
比利時用 Elia 開放資料 ods086＋ods031（Elia Open Data Licence＝CC BY 4.0，附監測容量）；波蘭的此刻值用 www.pse.pl 首頁地圖的 `transmissionMapService`（沒有公開文件），
趨勢的較早時段用 `api.raporty.pse.pl` 的 `his-wlk-cal`（次日公布），依 PSE 公共資訊再利用條件標示來源、取用日期與「przetworzona w części」。
v2.32.0 合併後手動跑一次排程，八個來源都成功。使用者接著要查愛爾蘭、日本、韓國的授權（三個子代理平行查，原文都以 `check_quotes.py` 核對），同意加愛爾蘭與韓國（v2.33.0）：
愛爾蘭共和國與北愛爾蘭用 EirGrid Smart Grid Dashboard（Open Data Licence，標示「Supported by EirGrid Group Data」；北愛爾蘭放在英國的概況），
韓國用 KPX 實時電力供需的圖表頁（網頁沒有附授權，依公共資料入口網站同一數列標示的「使用不受限制」與《公共資料法》）。日本各電力公司都要求事前同意，沒有收錄。
v2.33.0 合併後手動跑一次排程，十一個來源都成功（GitHub Actions 連得上 KPX）。使用者接著要查巴西，同意比照韓國加入（v2.34.0）：此刻值用 ONS「Energia Agora」頁背後的
`tr.ons.org.br/Content/Get/Geracao_SIN_Eolica`（全國互聯電網每分鐘，沒有公開文件與授權），依同一數列在 ONS 開放資料入口網站以 CC BY 4.0 公布而使用；端點只有當天，趨勢由每次執行累積。
v2.34.0 合併後手動跑一次排程，十二個來源都成功（GitHub Actions 連得上 ONS）。使用者接著要「用顏色區分該國家有全部或部分即時發電數據」（v2.35.0）：地球儀工具列「即時資料」圖層，
`globe.js` 的 `cvgOf`／`cvgPaint`／`renderCvgLegend`：有來源的國家依 `CVG_PART`（部分地區的國家與原因）塗實心青綠或紫色斜線，法國依 `CVG_BOX` 只塗本土；顏色經 dataviz 色盲檢查。
v2.35.0 合併後手動跑一次排程，十五個來源都成功。使用者接著要「部分地區改成只塗有資料的州或省」（v2.36.0）：`tools/build_live_regions.py` 從 Natural Earth 1:50m Admin-1（公有領域）
取德州、加州、亞伯達、安大略與澳洲東部電網 6 個州與領地，寫成 `data/global/live_regions.json`（每州附來源代碼，網站只塗來源此刻存在的州）；英國兩區都有資料，仍整國塗斜線。

- 新增或拿掉即時來源時，同步檢查 `CVG_PART`（只涵蓋部分地區的國家要列進去，附中英文原因）、`CVG_BOX`（有海外屬地、不在該國電網的國家）與 `tools/build_live_regions.py` 的 `REGIONS`（部分地區的國家有哪些州或省；改完重跑，Natural Earth 1:50m 只有美、加、澳、巴西、中、印、印尼、俄、南非的州界）。
- 巴西的 48 小時趨勢要兩天才累積齊，午夜前最後約 1 小時可能缺，之後可考慮用 ONS 開放資料 `balanco-energia-subsistema` 補（Actions 紀錄裡每個來源一行；ERCOT 偶爾回 403，程式會重試一次）；ERCOT 的 48 小時趨勢要跑滿一天才補齊（來源只有昨天與今天），
  波蘭今天的趨勢只有每次排程的快照。波蘭的地圖端點沒有公開文件，失效時改用 `his-wlk-cal`（晚一天，不能當此刻值）或拿掉，並更新文件。
- 還可以再加的：日本各電力區域（要先向北海道、東北、九州等申請同意，由使用者決定）；
  美國其他調度區只有 EIA-930（需要金鑰、約晚 31 小時，不算即時）。英國的逐場估計值與荷蘭 NED／ENTSO-E 仍要先問使用者。
- 英國的數字不含大部分配電網的風機（NESO 另有「embedded wind」估計值，若要補進來屬於估計，要先問使用者並標示估計）。

### 現況（截至 2026-10-09 的逐版紀錄）

- 專案在維護期（2026-09-27 起）；自動更新照常運作，`keepalive` workflow 每月重新啟用各排程。仍建議**每月檢查一次**資料時間與 Actions 是否正常
  （步驟見 [DEPLOY.md](./DEPLOY.md)「維護」）：抓取失敗時網站不會報錯、只會一直顯示最後一次的資料。
- 2026-09-28 至 10-04 依使用者要求完成的工作（每項一個 PR，細節見 [CHANGELOG.md](./CHANGELOG.md)）：
  - v2.12.x：事件圖層（目前 199 筆）、「全球風電地圖」單檔公開版、手機精簡版介面。
  - v2.13.x：風場層升級到 GEM 2026-02（約 2.6 萬筆），清理規則逐條對照新版；水下基礎第 5 步（中國、越南）分批補查。
  - v2.14.0–v2.17.0 視覺升級：近景風機依基礎型式畫基座、風場卡片剖面示意圖、各年新增離岸容量依基礎型式的堆疊圖、
    風電知識第 7 章水下基礎、港口→服務風場的弧線、水深／輪轂高度／葉輪直徑欄位與按比例的剖面與近景。
  - v2.16.1–v2.17.7 資料查證：異常核對一輪、機型欄更正、被誤併而消失的風場補回並加建置檢查（`ORPHAN_OK`）、尺寸資料五輪補查、
    外羅一期／中能／Provence Grand Large 機型查清、GEM 2026-02 差異逐項查證（台灣 3.2 期、左沙里、掛川、Sørmarkfjellet）。
- 2026-10-04（v2.18.0）：地球儀時間軸多一個「2026（最新可得）」（8 國官方數字，`tools/latest_wind.py`，每季更新）；美國 967 座風場改畫 USWTDB 的實際機位；
  風場卡片加上離岸距離與估計年發電量；2026 年商轉的 4 座離岸風場改為營運中。同日討論的多能源樣張先暫緩（ROADMAP「已評估過、暫緩的方向」）。
- 2026-10-04（v2.20.0）：風場卡片的「實際年發電量」：美國 876 座（EIA-923）、台灣 13 座台電風場（台電開放資料）。
- 2026-10-05（v2.21.0）：地球儀「平均風速」底圖（Global Wind Atlas，`tools/build_wind_resource.py`）。
- 2026-10-05（v2.22.1）：收尾核對：德國疑似重複查清、台電自有風場依台電發電站清單更正（中屯已拆除）；剩大潭與離岸一期座標待查證（見「風場詳情」）。
- 2026-10-05（v2.24.1–v2.24.3）：台灣可用率修正、風場牆標出所屬風場、待查證資料核對一輪（大潭、永興、龍門、台電離岸一期座標、Pentland、蔚山、領航號、新增海油安瀾號）。
- 2026-10-05（v2.26.0）：地球儀「📊 發電表現」：台灣（台電自有 19 座）與美國（EIA-923）逐場實測的總發電量排名、容量因數排名、同機型比較（`generation.json` 加上機型欄 `m`）；v2.26.1 美國容量因數改以 EIA-860M 登記容量為分母（原本 USWTDB 少收機組時會算高）。
  民營風場沒有官方逐場年發電量，不列入官方排名。
- 2026-10-06（v2.27.0）：使用者同意後加入「台灣・即時取樣」：`data/archive/farm_daily.json`（抓取程式每次累加；`tools/build_farm_daily.py` 從 git 歷史回補，2026-06 起），
  發電表現可比較含民營在內各併網點的平均出力、容量因數與同機型；風場卡片與台灣即時頁「數據」分頁都有入口。以 2026-07 比對台電自有 7 座，與官方月發電量相差 0–2 個百分點。
  之後每月可用新的 17140 月資料再比對一次；累積滿一年後可考慮加「近 365 天」或依年份的選項。
- 2026-10-06（v2.27.0，同一版）：使用者同意後加入丹麥實測發電量：`tools/dk_output.py`（由 `build_generation.py` 呼叫）讀丹麥能源署風機登記檔「Vinddata」「Parkproduktion」，
  54 座風場寫進 `generation.json`、1,848 部單獨計量的風機寫進 `data/global/turbine_output.json`；發電表現多「丹麥・風場」「丹麥・單部風機」，單部風機有自己的卡片。
  配對時排除比風場商轉年早一年以上併網的附近舊風機（原本 11 座陸域風場是靠舊風機湊到容量門檻）。能源署約每 2 個月更新（目前檔案資料至 2026-08），
  2026 全年的數字要等 2027 年初的檔案；重跑時下載新檔、接在 `build_generation.py` 參數最後，取用月份會自動更新。
- 2026-10-06（v2.27.0，同一版）：資料查證一輪（出處原文都以 `check_quotes.py` 核對）：中國三筆營運中離岸風場——儋州 CZ3 拆成一、二場址（二場址興建中）、
  長樂外海 B 從未建成（改由 GEM 的規劃中紀錄代表）、半島北 BW 座標更正；摩洛哥三筆 GEM 重複（逐場加總 120% → 94%）；卡片照片再補 24 座（共 64 座）。
- 2026-10-06（v2.28.0）：使用者同意後做了兩項：
  1. PR 自動檢查 `.github/workflows/pr-check.yml`：`tools/smoke_test.js`（Playwright 全站各頁桌機與手機、兩個單檔版連網與離線）、語法、`qa_farms.py --max 19`、
     由程式產生的文件是否已更新、`tools/check_version.py`（改到網站要升版號並寫兩份 CHANGELOG）。新增合理的座標例外時把 `--max` 一起調高。
  2. 「發電表現」加澳洲：`tools/au_output.py fetch` 下載 AEMO MMSDM 月檔（2022-01～2025-12，約 1.4 GB、20 分鐘）彙整成 `data/global/sources/aemo_wind_monthly.json`（109 kB，進 git），
     `build_generation.py` 自動讀取；62 座風場（2025 年 60 座、約本站澳洲運轉中容量的 66%）。各國容量因數改以當年時數計（2024 年 8,784 小時）。
     2027 年初把迄月改成 2026-12 重抓、重建 `generation.json`。順便更正 Rye Park、Cullerin Range 容量與 Lal Lal 機型，並重建 `data/live/units.json`（Lal Lal、Crookwell 的對照）。
- 2026-10-07（v2.29.0）：使用者要求的三項：
  1. 地球儀「海域」圖層（`tools/build_offshore_zones.py` → `data/global/offshore_zones.json`）：Marine Regions 第 12 版專屬經濟區界線（協議／中線與外界／未定三種線）
     與能源署 36681 台灣離岸風電潛力場址（v2.30.0 起 36 處全畫）。
  2. 宣傳影片製作程式放進 `tools/promo/`（README 中英文）；影片不寫「開源」、不放網址。重做前先更新字卡上的數字。
  3. 水下基礎與輪轂高度補查（三個子代理平行查，出處原文都以 `check_quotes.py` 核對）：中國不詳的 64 座、越南 9 座全部再查一輪，只寫進 3 座
     （國家電投半島南 U1 全單樁、上海臨港二期全高樁承台、越南協成全單樁）；其餘只有單一標段、招標設計或座數不明的線索，連同資料疑點存在
     `tools/research/cn_vn_dims_2026-10c.json`（127 個出處、全部核對 OK）。尺寸補了 7 座（輪轂：半島南 V 117–130 m、海油安瀾號約 150 m）。
     搜尋額度用完，缺輪轂高度的中國風場約 36 座這輪沒查（從 `docs/foundations.md` 輪轂欄空白者挑），下一輪優先搜「風場名 竣工環境保護驗收調查報告」。
- 2026-10-09（v2.30.18）：第二十三輪查證（四個子代理：FA、FB 印度其餘 116 座沒有商轉年、之前沒查過的風場，FC 第二十一、二十二輪留下的歐洲、美洲、非洲與以色列疑點，FD 中國與印度的疑點；
  出處原文都以 `check_quotes.py` 核對，結果在 `tools/research/years_2026-10t_FA.json`、`years_2026-10t_FB.json`、`doubts_2026-10t_FC.json`、`doubts_2026-10t_FD.json`，已寫入的條目已刪掉、只留線索）。
  清理規則 849 → 885 條（`farm_cleanup.py` 2026-10-09「第十六批」；Tournevents du COS 原本的規則改為 2017）：
  1. 商轉年：營運中沒有年份的風場 666 座（32.1 GW）→ 640 座（31.1 GW）；印度 218 → 204。好用的來源：ICRA 信評報告的 PDF（`icra.in/Rating/ShowRationalReportFilePdf?Id=`，
     網頁版要 JavaScript）、BSE 年報 PDF、Orient Green 2010 年上市公開說明書（SEBI，逐批列出機組與商轉月份）、Cbonds 的公司頁、RIVM 的荷蘭全國風機快照。
  2. 我沒採用或改過的提案：Nipaniya (PTC) 的 2016 年是推算的（沒有出處直接寫）；PTC India 2016–17 年報只說五座都在 2017-03-31 前商轉，年份仍是 2016 或 2017；
     Anabaru 的機型只出自 The Wind Power，不寫；La Prévoterie 的年份依「整座容量運轉的年份」寫 2021（提案寫 2010），分期照提案；波蘭 Klukowo/Samborsko 的刪除提案擱著（URE 表也漏了別的風場）。
  3. 仍是線索：
     - 印度：Nipaniya、PTC 其餘四座；Bhendewade、Bengaluru (CleanMax)、Vaingakullam、Kita (Kohinoor)、Nani Sindhodi、Chakala 與 Muthiyampatti（Hindustan Zinc 2011 年擴建）、Putluru、Niwade、
       Arasingundi（2007 或 2008；GEM 可能把它與 Anabaru 的位置對調）、Bramanvel 與 Sadawaghapur（ADB）、Theni (IEnergy)、Tenkasi、Udumalpet I、Nettur、CEPCO 三座、Gadag (Goyal)、Tirunelvelli (Cape)；
       可能重複：Satara (Bhilwara) 與 Kukudwad（同為 50 MW、2012）、Hero 與 PTC 的 Bableshwar（同村、同為 50 MW Gamesa）、Sogi 與 Harapanahalli、Kukru 與 Betul。
       查不到的原因：mprenewable.nic.in、MP SLDC、cea.nic.in（改為要登入）、CDM 與 web.archive.org、Greenko、TPREL、Ramco、Ecoren。
     - 中國：廣寧廣北與吉安青原富灘的中文名與分期（GEM 的出處都連不上）、萊州華能分散式兩期日期、中益 B 只有首台併網、巴彥（國能）200 MW 是另一案、巨石漣水、特變若羌。
     - 其他：荷蘭 Noordertocht 已拆（RIVM 快照 2024→2026），拆除年份待查；Zeewolde 一帶舊機 2026 年才拆；義大利 Piano del Cornale／Campagna、Genzano／Banzi - Tre Titoli；突尼西亞 Bizerte（2012、2013 或 2014–15）。
- 2026-10-09（v2.30.17）：第二十二輪查證（四個子代理：EA、EB 印度最大的 120 座、EC 義大利 68 座、ED 其他國家 106 座沒有商轉年的風場，都是之前沒查過的；出處原文都以 `check_quotes.py` 核對，
  結果在 `tools/research/years_2026-10s_EA.json`、`years_2026-10s_EB.json`、`years_2026-10s_EC.json`、`years_2026-10s_ED.json`，已寫入的條目已刪掉、只留線索）。清理規則 782 → 849 條（`farm_cleanup.py` 2026-10-09「第十五批」）：
  1. 商轉年：營運中沒有年份的風場 725 座（34.9 GW）→ 666 座（32.1 GW）；印度 250 → 218、義大利 72 → 58 座。好用的來源：GlobalData 的電廠簡介（power-technology.com／energymonitor 的 marketdata 頁，
     查太多次會回 403）、印度信評報告（CARE、CRISIL、Brickwork）、Alerion 2022 年債券公開說明書（逐場列出開始發電的月份）、NEDO 各縣風場清單（日本）。
  2. 我沒採用的提案：PTC Energy 五座（Bableshwar、Devenkonda、Molagavalli、Kandimallayapalli、Payalakuntla）的 2017 年只是 2017-04-03 公告的日期，公告說屬 2016–17 財年新增，
     確切年份可能是 2016，所以只寫位置與容量、年份留空。
  3. 仍是線索：
     - 印度：Animala 只有預定日期；Bhesada (Mytrah) 的 2016 年在 Mytrah 期中報告（lse.co.uk 擋）；Ratlam 2、Bhesada (ReNew)、Zaheerabad、Satara (Hero)（32 MW、2014 年 3 月？）；Sangli (REMC) 2020 年 5 月仍在試運轉；
       可能重複：Sogi 與 MSPL 的「Sogi & Jajikallgudda」、Kukru 與 Betul（同業主、同點、同出處）、Agar (Greenko) 與 Maliya（CDM 登記名「Orange Agar Wind Power」，只在搜尋結果看到）；
       Betul (Atria) 是 99.5 MW 兩期中的哪一期；Kita (Orix) 可能是 Wind Urja India（38.4 MW，2010）；Leap Green 的 Clover、Maple、Tulip、Olive、Vanila Jodhpur、Lotus、Iris、Violet、Citron I／II 是專案公司的組合；
       Mahuva（KP Energy 列 67.8 MW）。查不到的原因：Greenko 網站 TLS 失敗、web.archive.org 斷線、ICRA 頁面要 JavaScript、CDM 網站擋機器人。
     - 義大利：Rotello（40 或 42 MW）、Isola I（45.9 MW 分期）、Alia/Sclafani 只有一期；可能重複：Cocullo 與 Pietrafitta、Marsica 2 At 與 Marsica II、Ponte Rotto 與 Ordona、Piano del Cornale 與 Campagna、
       Genzano di Lucania 與 Banzi - Tre Titoli；Alcamo 一期 GlobalData 寫 2012 年 2 月（紀錄 2011）。
     - 其他：突尼西亞 Bizerte Métline／Kchabta 擴建年份；阿根廷 Energetica I 可能就是 Vientos Bonaerenses，Santa Teresita 2022 年 10 月仍未建成（GEM 寫營運中）；波蘭 Klukowo/Samborsko、Reńska Wieś 可能沒建，
       Tyszowce（Kresy I 30 MW，紀錄 34）；喀麥隆 100 MW「營運中」與 IRENA 不符，可能是 GEM 的錯；以色列 Afcon 與 WRI 的 Mount Gilboa 可能重複；立陶宛 Strepeikiu 與 Pagėgiai 13 可能重疊；
       荷蘭其餘 20 座多是 Zeewolde 一帶 2026 年要拆的舊機，可能應改為除役；哥斯大黎加 5 座、中國 10 座分散式沒有年份。
- 2026-10-09（v2.30.16）：第二十一輪查證（五個子代理：DA 中國再 45 座、DB 西班牙 97 座、DC 土耳其 44 座與德國 31 座沒有商轉年的風場，DD 法國第十九、二十輪留下的重複與年份線索，
  DE 西班牙、德國、荷蘭、土耳其的線索；出處原文都以 `check_quotes.py` 核對，結果在 `tools/research/years_2026-10r_DA.json`、`years_2026-10r_DB.json`、`years_2026-10r_DC.json`、
  `doubts_2026-10r_DD.json`、`doubts_2026-10r_DE.json`，已寫入的條目已刪掉、只留線索）。清理規則 675 → 782 條（`farm_cleanup.py` 2026-10-09「第十四批」；Tripleville 原本的 fix 改為 dup）：
  1. 商轉年：營運中沒有年份的風場 815 座（37.3 GW）→ 725 座（34.9 GW）；西班牙 110 → 80、土耳其 48 → 28、法國 62 → 40、德國 32 → 21、中國 138 → 133、荷蘭 24 → 22 座。
     好用的新來源：卡斯提亞—雷昂自治區開放資料 `analisis.datosabiertos.jcyl.es` 的 parques-eolicos（`fecha_puesta_en_marcha`，早期列的日欄位挪作他用，只取年份）、
     亞拉岡自治區的環境監測報告（aragon.es「plan-de-vigilancia-ambiental」）、TÜREB 2015–2022 年統計報告 PDF（server.tureb.tr；2023 年起的完整版限會員）、
     MaStR 的公開 JSON 清單與機組頁（不需登入，查詢式在 `years_2026-10r_DC.json`）。
  2. 德國 MaStR：重跑 `build_mastr.py`（輸入是 MaStR 匯出的 EinheitenWind.xml、Katalogwerte.xml），被刪除紀錄原本預扣的 11 群改列新風場。Niedere Börde 寫進 `MANUAL`；
     其中 Biegen、A1 兩群的登錄座標在約 16 km 外、超過 MANUAL 的 10 km，卡片只畫 3 部。Nessa 的提案（移位、2012 年、13.8 MW）會讓建置不再加入含其他業者機組的「UW Nessa」（49.8 MW），
     所以改為刪除 GEM 那筆（它的 6 部已在 UW Nessa 裡）。
  3. 我沒採用的提案：Tayakadin（2022 年 7 月從 41 增為 50 MW 可能是資料更正）、高郵三垛（2025 年只是轉入固定資產，不是併網日期）、Buchhain（GEM 的座標在 2018 年的 G114 風場旁）；
     Kores 依「全部完成的年份」寫 2015（TÜREB 寫 2009／2012／2015，各期容量不詳）。
  4. 仍是線索：
     - 中國：農安（三峽）、前郭、鄧州（中廣核）、商水譚莊、樅陽麻埠山只有首批併網日期；白沽屯、新沂桂子、夏津華晟、吳川只有完工上限；扶餘（華電）、鎮平老莊、建平三家、洮南永茂保安只有開工；
       廣寧廣北的中文名是江西吉安青原富灘的；青原富灘營運與規劃兩筆中文名相同；滎陽飛龍頂容量存疑（核准 48.6 MW、鄭州 2022 年只計 32.4 MW）；萊州華能分散式一、二期的狀態可能顛倒；
       天津小王莊（龍源）與小王莊三期同座標；洮南鄉村振興 31.7 MW 與改名後的 22.1 MW 是否同一案未查。
     - 西班牙：亞拉岡 13 座只有「運轉第 N 年」（Picador、Las Azubías 約 2021；El Cabezo、Venta del Ginestar、La Rinconada、La Sarda、Tinajeros、Cañacoloma、Sierra de Luna、La Nava、Los Cierzos 約 2020；
       El Saso、San Isidro）；Hoya de Lucas 是否已運轉；Tirapun 的年份（預定 2019 年 7 月首次併網）；Munilla 擴建段的年份；Greenalia 7.3 MW 的 Alto da Croa 沒有收錄（查無座標）。
     - 土耳其：Atares-1、Hacı Bey、Gazi-9、Şapdağı、İpektepe、Alares 2、Hamzabeyli 在 2022 年 7 月還沒全部完成（之後的 TÜREB 報告限會員）；Metafor、Karaman、Aydos、Fener、Çandarlı、Karamürsel
       的容量與 GEM 不符；Kalyon 的 R3 四座（Bilecik-6、Ankara-2-1、Elazığ-1、Bayburt-5）GEM 寫營運中，查無完工紀錄。
     - 德國：Wulfen（GEM 座標是代用點）、Buchhain、Wölkisch、Görike-Schönhagen、Schoenermark、Gollmitz-Schönermark、Remlingen、Clauen 等的年份只有推測。
     - 法國：Tournevents du COS 的年份（WKN 與 DREAL 說 2017 年 11–12 月全場運轉，現行規則依登錄寫 2019）；L'Huître et Granville（24 MW 已確認，登錄 2009-12-19、Valorem 說 2010 年 2 月）；
       Naives-Rosières；Entre Seine Et Aube 與 La Prévoterie 重疊（都含 2010 年那期）；Mauléon（座標在錯的省）；Roman Road、Gourgançon；Roye 的 Bois Guillaume、Chemin Blanc 沒有收錄；
       Les Chandelles 可能與 Breteuil-Esquennoy 重複；Fortel en Artois 可能就是 InnoVent 的 Longue Rive；Crouy et Cuffies 的許可結果未查到（若被駁回應刪除）；La Chapelle Bâton 有商轉日後改為營運中。
- 2026-10-09（v2.30.15）：第二十輪查證（三個子代理：CA 中國再 45 座、CB 法國剩下的 119 座沒有商轉年的風場、CC 第十九輪的資料疑點與荷蘭 32 座；出處原文都以 `check_quotes.py` 核對，
  結果在 `tools/research/years_2026-10q_CA.json`、`years_2026-10q_CB.json`、`doubts_2026-10q_CC.json`，已寫入的條目已刪掉、只留線索）。清理規則 568 → 675 條（`farm_cleanup.py` 2026-10-09「第十三批」）：
  1. 商轉年：營運中沒有年份的風場 917 座（40.1 GW）→ 815 座（37.3 GW）；這輪補了法國 64 座、中國 13 座、荷蘭 8 座。法國用 ODRÉ 全國登錄的整份風電資料逐筆比對名稱、鎮與容量，
     登錄寫「Confidentiel」的列以 OpenStreetMap 的風場關係（名稱、容量、啟用日期）對上；沒有年份的法國風場 155 → 62 座。
  2. 重複與彙總：法國 13 組重複併掉，Fère-Champenoise、Melle、Haut de Mergey 是整鎮合計（刪除，第十九輪 Fère-Champenoise-Euvy-Corroy 的 dup 改為 drop）；義大利 Sant'Agata、中廣核赤峰重複併掉。
  3. 我沒採用的提案：Gourgançon（剩下 12 MW 屬哪一座只是推定）、Neeltje Jans – Vluchtheuvel（RVO 寫 2021、維基百科寫 Vluchthaven 2022，名稱對應也是推定）、
     渦陽包河與武家河的業主（沒有出處原文；年份已補）、後龍山的中文名改用出處原文的「盐源后龙山风电项目」。
  4. 仍是線索：法國 L'Huître et Granville（2009 或 2010）、Grande Combe（2019 或 2021）、La Chapelle Bâton（已併網、沒有商轉日，可能應列興建中）、Sommette-Eaucourt 與 Tournevents du COS、
     Kergrist Moelou 與 Rescotiou、Mont d'Ergny 與 Tripleville、Chapelle Vallon 與 Haut de Mergey 可能重複；Vaux-Andigny、Bois Madame、Naives-Rosières、Les Trois Fermes、兩筆 Droupt、Leury／Crouy et Cuffies、
     Sorbon 2、Esnouveaux、Fortel en Artois 可能重複但沒有確證；Achery-Mayot 登錄為 2015 年 11–12 月（紀錄 2016）；Roman Road 可能＝Voie Romaine；Gourgançon 仍是 48 MW 的整鎮合計。
     荷蘭 Epz（RVO 2022 年 16.8 MW、紀錄 24 MW）、Kubbeweg（74 MW 是 Kubbetocht／Zijdenettentocht 汰換）；Ritthem、Roompotsluis 座標不在澤蘭。中國：井陘（中廣核）送出線路 2024-11 才核准；
     六萬山一期 42 MW 2020-12 併網、二期未定；忠義 B 區、大青河鹽場只有首併；固始祖師廟、富拉爾基只有電力業務許可；欽北五寧與忠義的中文名對到另一期；沙洋、和照凱、六萬山把兩期合成一筆；
     「Heilongjiang Bayan wind farm」（200 MW、準備興建）可能與華電巴彥一、二期重複；漣水巨石三筆可能重複；特變電工若羌（2024 年報有出售在建的若羌縣同陽新能源）仍待查。
- 2026-10-09（v2.30.14）：第十九輪查證（三個子代理：BA 中國下一批 40 座、BB 法國／西班牙／義大利 55 座沒有商轉年的風場，BC 第十八輪找到的資料疑點；出處原文都以 `check_quotes.py` 核對，
  結果在 `tools/research/years_2026-10p_BA.json`、`years_2026-10p_BB.json`、`doubts_2026-10p_BC.json`，已寫入的條目已刪掉、只留線索）。清理規則 533 → 568 條（`farm_cleanup.py` 2026-10-09「第十二批」）：
  1. 商轉年：營運中沒有年份的風場 948 座（42.6 GW）→ 917 座（40.1 GW）。法國的國家發電設施登錄（ODRÉ，開放資料、可直接引用 CSV；查詢方式見 `years_2026-10p_BB.json`）與地方督察（DREAL）檢查報告最好用；
     中國以上市業主的年報公告（巨潮資訊 cninfo 的公告查詢 API）最好用。
  2. 重複與刪除：法國 5 組、義大利 1 組、印度 Atria II 與 GEM 的 Vankusawade；Saint-Georges-sur-Arnon（同鎮四座 2009 年風場的加總）與印度 Yermala（2017 年停建）刪除。
  3. 第十八輪疑點已處理：Drentse Monden（175.5 MW、2021）、Atria（全場 120 MW、54 部 V110，移到 Basavana Bagewadi 鎮；兩期 2018-04-18 商轉、第三期日期未查到，全場年份待查證）、
     良井子與吉木乃（國家電投）的座標、Evergreen 250 MW（註明是開發商合計）。
  4. 仍是線索：若羌祁曼（特變電工）GEM 的別名與出處其實是特變電工的若羌河 100 萬瓩（羅布莊風區、150 部，2024-12-31 首台併網），750 MW「營運中」與祁曼 1,000 MW 都沒有施工紀錄，待查證；
     豐寧風光製氫 2024-01 仍在建、是否重複未能證明；伊金霍洛旗遠景 200 MW 在 2021 年併網清單是單獨一項，是否屬於零碳產業園 440 MW 未證明；Delta Maranhão 查到的機型都是 GE（機組欄的 Vestas/Nordex 沒有出處）；
     Amistad 年份仍缺（二至四期 2022 年因許可停擺，不在圖層）；TEECL、Dangri（Leap）仍是代用點。法國 Herbissonne（2014）、Joyeux Developers、Plateau-de-Grès（2017）、Plaine d'Osne（2020）只靠沒寫名稱的登錄列；
     Melle、Miraumont 的容量等於整個鎮的加總、與其他紀錄重疊；Gourgançon 可能是 Mont de Bézard 與 Le Mont Grignon 的加總；Roman Road 可能＝Voie Romaine／La Guenelle；Corroy 與 Fère-Champenoise 同點；
     Voie Romaine 應為 2014、Les Tilleuls 應為 2009（登錄）；義大利 Sant'Agata 三筆在 0.5 km 內、可能重複。中國：赤峰扶貧（中廣核）兩筆同名同容量、一筆標遼寧，可能重複；杭錦旗（華潤）座標偏約 600 km；
     後龍山的中文名是二期；漣水巨石三筆共用代用點；泰來 2024-11 已簽約賣給中核匯能（是否完成待查）。
- 2026-10-09（v2.30.13）：第十八輪查證（三個子代理：AA 中國、AB 中國以外沒有商轉年的最大風場，AC 還沒對到風場的事件與兩個中國疑點；出處原文都以 `check_quotes.py` 核對，
  結果在 `tools/research/years_2026-10o_AA.json`、`years_2026-10o_AB.json`、`doubts_2026-10o_AC.json`，已寫入的條目已刪掉、只留線索）。清理規則 508 → 533 條（`farm_cleanup.py` 2026-10-09「第十一批」）：
  1. 商轉年：營運中沒有年份的風場 966 座（48.2 GW）→ 948 座（42.6 GW），寫進 14 座的年份（中國 11 座、巴西 2 座、印度 1 座）。新的好用出處：巴西電力監理署 ANEEL 的開放資料
     （`dadosabertos.aneel.gov.br/datastore/dump/75419902-c692-498b-a6ef-85f6d4beb5b2?q=…&format=csv`，逐部機組的商轉許可日期，可直接引用）。
  2. 重複與狀態：上都多倫場區併入精選的華能上都（1,600 MW，2023-06-30 全容量併網）；通榆 200 萬瓩一期＝什花道（什花道移到通榆縣，概略）；智利 La Cabana、巴西 WRI 的 Rei dos Ventos 1；
     正鑲白旗風光製氫 1,350 MW 改準備興建；巴西 Ventos de São Rafael 08、10、11 已商轉。
  3. 事件：7 筆對到風場（共 84／91）；Crotched Mountain（1980，常稱世界第一座風場）新增為已除役精選紀錄，除役年 1982 為約略值、座標為山頂（概略），都待查證。
  4. 龍源如東潮間帶試驗風場機組列為運維招標的 15 部；容量維持 32 MW（招標寫 27.5 MW、機組加總 29.5 MW，第 16 部何時移除待查證）。沙扒二期明陽、金風各 31 部（GlobalData＋三峽招股書標段金額）。
  5. 仍是線索（年份）：中國——茫崖（魯能）、九洲集團、吉電濰坊、鐵嶺縣可能都還沒全部商轉；朝陽（2023-05 首併）、杭錦旗（2023-01-01 首併）、大石橋（2024-06 首併）、阿右旗只有首次併網；
     高台北部灘、長嶺龍鳳湖、陽原只有計畫日期；若羌祁曼（特變電工）GEM 的 750 MW「營運中」可能是羅布莊的另一案（祁曼宣布為 1,000 MW 分兩期）。中國以外——Amistad（計畫 2018-10，一期 188.1 MW）、
     San Carlos（2021 年第一季仍在加 53 MW）、Santa Cruz（2020 或 2021）、Monlora、Uygar（2025-05 一期）、Evrencik、Dangri（Tata）；印度多座查不到。
  6. 資料疑點（待查證）：荷蘭 Drentse Monden 應為 45 部 3.9 MW＝175.5 MW（紀錄 156.8）；印度 Atria I＋II 超過整座 120 MW；印度 Atria I、Yermala、Vankusawade、Evergreen、TEECL、Dangri（Leap）是城市或共用的佔位點；
     Evergreen 250 MW 像是開發商的總量；吉木乃與達坂城 Area 3 共用新疆佔位點；良井子與什花道原本同點（良井子仍在錯的位置）；豐寧兩個 150 MW 分期可能重複；伊金霍洛旗兩筆遠景風場可能重疊；
     Delta Maranhão 機組欄寫 Vestas/Nordex，但 Delta 6 是 GE。
- 2026-10-09（v2.30.12）：使用者決定新增水下基礎型式「低樁承台」（`lp`；中國潮間帶的「低樁高台柱」，承台埋在泥面下、高立柱撐起塔筒），歸在「其他固定式」色組，
  地圖顏色不變（重跑色盲檢查）。同日第十七輪查證（一個子代理，結果在 `tools/research/fd_2026-10n_Z.json`，出處原文都以 `check_quotes.py` 核對）找可以用上這一型的風場，**沒有可以寫進的**：
  1. 中水電如東潮間帶：另外 10 部是 A 集電線路 1#–10#，即一期 10 部 2 MW（2014-05 併網），型式仍沒有出處。設計單位中南院 2023 年的回顧寫採用「低樁高台柱」與「五樁導管架」兩種；
     若接受據此推定這 10 部也是低樁承台，可寫成 30 低樁承台＋12 導管架。目前不採用（海事局通告沒寫這 10 部的型式），待查證。
  2. 天津南港一期：唯一寫明承台高低的是 2017-09 施工中的概況報導「採用低樁承台基礎」（南防波堤外、河口治導線內的「海陸結合」風場，位置相符），GlobalData 則寫高樁承台；
     沒有建成後的出處（天津各政府網站 403、驗收公示要驗證碼），維持線索。
  3. 龍源如東潮間帶試驗風電場：早期試驗機在鋼板樁圍堰內做混凝土基礎（低樁承台的工法），另有至少 7 部導管架與多樁基礎，各型式部數不明；
     2019 年招標列 15 部試驗機、合計 27.5 MW，與紀錄的 32 MW 不同（待查證）。
  4. 其餘型式不詳的中國風場沒有查到低樁承台；樂亭菩提島的承台是高樁（「15 台高樁混凝土基礎」）；現有的高樁承台列沒有發現其實是低樁的。
- 2026-10-09（v2.30.11）：第十六輪查證（兩個子代理：X 中國水下基礎、Y 剩下的疑點與狀態核對；出處原文都以 `check_quotes.py` 核對，結果在
  `tools/research/fd_2026-10m_X.json`、`doubts_2026-10m_Y.json`，已寫入的條目已刪掉、只留線索）。清理規則 506 → 508 條（`farm_cleanup.py` 2026-10-09「第十批」）：
  1. 水下基礎：中廣核象山塗茨 38 部全為單樁（中廣核電子採購平台 2025-08 對已建成風場的基礎防腐與結構檢測招標）。平台的公告頁由程式載入，引用同一公告的 JSON 網址
     （`https://ecp.cgnpc.com.cn/detail/<store>/<id>.json`；列表 API 是 POST `/portalApi/connect/query`，參數記在 `fd_2026-10m_X.json` 的 X9）。
  2. 龍源莆田南日島（完工後稱「三墩風電場」，A 區 55 部、B 區 45 部）：機組改為 100 部西門子 SWT-4.0-130、全部投產年改 2021（國家能源集團招標）。
     理論水深 5–30 m 已備好；型式只查到第八標段（12 部，嵌岩、承台）與第九標段（18 部，套籠），其餘標段早於招標網收錄，等型式查到再寫。
  3. 珠海桂山：廣州海事局 2025-07 建成通告「200 MW、49 部」。一期 34 部 3 MW；2021 年 6 月核准把其餘設計改為 7 部 6.45 MW＋8 部 7 MW，2021 年 12 月全容量併網時
     其中 13 部已併網（GlobalData：明陽 MySE6.45-180 5 部、東方電氣 DEW-D7000-186 8 部），另 2 部筒型基礎 2024 年加建（機型與容量未公布，待查證）。容量改 200 MW、年份維持 2021。
     水下基礎：一期 34 座四樁導管架，後加的 15 座型式與座數仍不詳。
  4. 狀態核對（10-09）：大彰化 2b＆4、Revolution Wind、Vineyard Wind 1、Baltic Power（76 部已全部吊裝）、Sofia、青洲五／七（9-27 首批併網）、儋州 CZ3 二場址都還沒全面商轉，不改。
  5. **待使用者決定**：中水電如東潮間帶 20 部「低樁高台柱」是把承台埋在泥面下、再用高立柱把塔筒法蘭撐到最高潮位以上（業主與水電四局的專利），
     與露出海床、樁有自由段的高樁承台不同。可選 (a) 新增型式「低樁承台」、(b) 歸入高樁承台並在說明寫明承台埋在泥面下、(c) 維持不收錄；不論哪一種，另外 10 部的型式仍待查。
     → 使用者 2026-10-09 選 (a)，v2.30.12 已新增（見上一點）。
  6. 仍是線索：萊州（2024 年運維招標把「單樁及套籠」統稱為風機基礎，但沒寫 38 部全部）；甲子一確切機型（海事局葉輪 168 m、GlobalData 寫 MySE6.45-180，
     2024-07 至 2026-12 逐台更換主機）；甲子一、二（2019 年設計：導管架標 17 座、單樁兩標各 30 機位；甲子二 2022 年改 50×8 MW 重新招標，一、二標未寫型式）；
     帆石二（二標 11 部 18 MW 導管架，一、三標座數不明）；半島南 U2（還沒有完工後的基礎招標）；龍源如東潮間帶示範（環港風電場 155 部分五期，30 MW 試驗風場至少 7 座導管架）；
     越南薄寮一、二期（只有 2019 年綜述說是承台）、新安 1 號、Duyên Hải V1-4、檳椥 V1-3 查不到（有一家越南營造商列出的型式抄自 4C Offshore，不用）。
     新出處：國家能源集團招標網只能用 http（https 會擋 IP），全文檢索 API 見 `fd_2026-10m_X.json` 的 X9；華能、華電、大唐、三峽的採購平台都擋掉。
  離岸合計：營運中離岸 331 座中 285 座已知型式（87.3%），中國 141 座中 103 座（約 76%）、越南 20 座中 15 座；尺寸 278 座至少一項、183 座三項齊全。
- 2026-10-08（v2.30.10）：第十五輪查證（三個子代理：U 中國北部、V 中國南部與越南、W 德國 Asseln 與六鰲；出處原文都以 `check_quotes.py` 核對，結果在
  `tools/research/fd_2026-10l_U.json`、`fd_2026-10l_V.json`、`doubts_2026-10l_W.json`，已寫入的條目已刪掉、只留線索）。清理規則 502 → 506 條（`farm_cleanup.py` 2026-10-08「第九批」）：
  1. 水下基礎（江蘇海事局施工通告，手機版網址）：如東 H5（75）、協鑫如東 H15（40）、國信如東 H2（70，另補水深 6–21 m，由海底高程換算）、華能如東 H3（80）、蔣家沙 H1 二期（15）全為單樁；
     華能蒼南 4 號 42 單樁＋35 高樁承台（2025 年沖刷防護招標，dlztb.com）。各省海事局手機版頻道代碼記在 `fd_2026-10l_U.json`；北部的竣工通告多半不寫型式，列表只到 2019–2020 年。
  2. 甲子一機組改為只寫「78 部明陽 6.45 MW」：海事局備案的葉輪 168 m、輪轂 100 m 與原寫的 MySE6.45-180 不合，型號尾碼沒有出處（確切型號待查證）。
  3. 德國 Lichtenau-Asseln：GEM 的 Paderborn（36 MW）是 1993–98 年的 Windpark Asseln 原址（asseln.de 的 62 部清單含 Hakenberg 1993–95 年的機組），`build_mastr.py` 的 `MANUAL`
     把 8 個含原機的 MaStR 群（38.37 MW）配給它；Asselner（GEM 19.5 MW）＝MaStR「Asselner Windpark」，補上 2018 年擴建改為 24.75 MW；MaStR 補進的「Windpark Asseln」「AWP」
     原本重複計算舊機組、併回 Paderborn，原本被 Paderborn 擋下的 WP Lichtenau、WP LA（2015–17）與 Paderborn-Benhausen、Paderborn-Sande 改為新增；Paderborn 點位改用德文維基座標。
     這一帶合計 130 MW 對 MaStR 的 133.8 MW，沒有重複；WP LA 與 Dahl 確認是不同風場（`NOT_DUP`）。
  4. 六鰲 D 區的點位改到漳州海事局通告的「D 區 4 號測風塔」（概略）；E 區把福建海事局 2020 年以來的 3,695 則通告與 921 則警告全部掃過仍沒有提到，維持待查證。
  5. 仍是線索：中水電如東潮間帶（20 部「低樁高台柱」、12 部五樁導管架、10 部未寫型式；「低樁高台柱」是否算高樁承台待判斷）、~~華能大豐擴建~~（2026-11-14 已寫入：單樁、輪轂 95.97 m）、
     三峽大豐 300 MW＝H11（型式混合、數量不明）、莊河二期（單樁與吸力桶導管架都有、數量不明）、半島南 U2（2026-08 已驗收 71 部，型式不明）；甲子一（標段一、二合計 71 根單樁，
     設計 70 單樁＋8 導管架，海事局的建成布置是掃描檔）、甲子二（只有施工前設計全為單樁）、玉環 1 號南區、青洲六（水深 37–46 m 已備好）、儋州 CZ3 一場址（單樁與吸力桶導管架都有）、
     南日島（只有第八標）。珠海桂山：2021 年後又加了 2 座複合筒基礎（2022 年首座、2024 年再加 2 部），所以紀錄的 198 MW／2021 年是加裝前的數字（v2.30.11 已改為 200 MW 並寫出機組組合）。
     新出處：dlztb.com 各頻道的 `search.php`（只收錄約 2025 年中以後）、國家能源集團招標全文檢索 API（POST /bidfulltextsearch/rest/inteligentSearch/getFullTextData）。
  離岸合計：營運中離岸 331 座中 284 座已知型式（87.0%），中國 141 座中 102 座（約 75%）、越南 20 座中 15 座；尺寸 278 座至少一項、183 座三項齊全。
- 2026-10-08（v2.30.8、v2.30.9）：第十四輪查證（三個子代理：R 中國北部水下基礎、S 中國南部與越南水下基礎、T 第十三輪的新線索；出處原文都以 `check_quotes.py` 核對，
  結果在 `tools/research/fd_2026-10k_R.json`、`fd_2026-10k_S.json`、`doubts_2026-10k_T.json`，已寫入的條目已刪掉、只留線索）。前幾輪試過兩三次、出處網站都擋掉的
  （Lạc Hòa 1、全南 1 號與又德的座標、Song An 的 COD、長樂 118 m 輪轂）這輪沒有重查。清理規則 498 → 502 條（`farm_cleanup.py` 2026-10-08「第八批」）：
  1. 漳浦六鰲：福建省工信廳 2023-02 報導「已核准 800 MW，由漳浦 D 區項目、漳浦二期項目組成」，GEM 也把兩者分成不同專案，所以「D 區＝二期」的舊判斷是錯的：
     精選的「Zhangpu Liu'ao Phase 1」改為 `drop`（理由更正），GEM 的六鰲專案從 `ORPHAN_OK` 移到 `GEM_KEEP`，D 區（402 MW）改前期開發；三峽六鰲二期依
     2023-12 用海變更批復的界址點移到風機區中心（原點位偏約 30 km）。E 區的點（北緯 22.733°）可能是 23.733° 的筆誤，但無法證明，仍待查證。
  2. 新增中船海裝「扶搖號」6.2 MW 浮式示範機（`data/global/sources/farms_attachment.json`）：位置取自海事局 2026 年第 795 號通告（羅斗沙單獨一部風機、約 25.9 km 海纜），
     與廣東省環評批復寫的 25.77 km 海纜（接外羅二期 27 號機）相符，通告沒寫機組名稱，卡片註明是推定；2023 年以離網微電網模式運轉，是否併入公用電網待查證。
  3. 德國：GEM 的 Lichtenau（11 MW）是 Windpark Asseln（62 部、36 MW，GEM 的 Paderborn）的一部分，`dup`。這一帶 GEM 的 Paderborn、Asselner 與 MaStR 的
     「Windpark Asseln」「WP Asseln」對到的機組都不太對，已在 v2.30.10 依 asseln.de 的介紹整理（見第十五輪第 3 點）。
  4. 水下基礎（中國北部）：啟東 H3 全為單樁、華能如東八仙角 50 單樁＋20 高樁承台（2018 年運維船招標）、蔣家沙 H2 61 單樁＋6 多樁導管架（2024 年運維招標）；
     新的好用出處是中國電力招標採購網（dlztb.com）轉載的運維招標。仍是線索：濱海（大唐）96 部只有部分單樁出處、半島南 U2 只有環評、樂亭菩提島承台與單樁的數量互相矛盾。
  5. 水下基礎（中國南部與越南）：浙能台州 1 號 39 單樁＋1 樁桶複合（列為單樁）、越南新富東 2 號 PHC 群樁承台；平海灣 F 區機組 3×6 MW＋26×7 MW。
     新的好用出處：海事局通告的手機版網址（`https://www.msa.gov.cn/msacncms_wap/pages/content.jhtml?articleId=…`，桌面版 403；列表 API 是 POST
     `/msacncms_wap/cmsarticle/selectPageByChannelId.jhtml`），竣工後的通航要素通告常寫水深、部數，有時有輪轂與葉輪。已備好、等型式查到才能寫的尺寸：
     甲子一（水深 33–39 m、輪轂 100 m、葉輪 168 m，與紀錄的 MySE6.45-180 不符，要先核對機型）、甲子二（32–37 m、輪轂 127 m）、蒼南 4 號（26–34 m）、玉環 1 號（7–15 m）、
     平海灣 F 區（10–25 m）。珠海桂山：海事局寫建成 200 MW、49 部，紀錄依股東資料是 198 MW，待確認；象山塗茨 2024 年已建成 38×8 MW。
  離岸合計：營運中離岸 331 座中 278 座已知型式（85.2%），中國 141 座中 96 座（約 71%）、越南 20 座中 15 座；尺寸 276 座至少一項、183 座三項齊全。
- 2026-10-08（v2.30.7）：第十三輪查證：TODO 剩下的疑點（四個子代理分中國、越南與泰國、台日韓、歐美澳平行查，出處原文都以 `check_quotes.py` 核對，
  結果在 `tools/research/doubts_2026-10j_N/O/P/Q.json`，已寫入的條目已刪掉、只留線索）。清理規則 478 → 498 條（`farm_cleanup.py` 2026-10-08「第七批」）：
  1. 泰國：GEM 的 Hanuman 10（80 MW）被舊建置當成精選 Subyai 的重複刪掉，列入 `GEM_KEEP` 補回；Hanuman 1、5、8、9、10 改用亞洲開發銀行 2020 年度環境社會監測報告表 2 的逐部風機座標
     （原本 1、5、9、10 共用 GEM 的同一點，在 Hanuman 10 範圍內）；Subyai（EGCO Chaiyaphum）改用 OpenStreetMap 風場範圍。
  2. 越南：GEM 的「Dong Hai V1-4」與「Dong Hai 1 · 3」是金甌（原薄遼）東海 1 號的第 4、3 期（2026-08 啟動，預計 2028、2029），改名、補業主、改規劃中，
     點位暫用東海 1 號第 1–2 期的概略點（後者原本在南海中）；茶榮東海 1 號移到 OSM 風場關係的 25 部風機中心。
  3. 德國：`build_mastr.py` 的 `MANUAL` 新增 Erbes-Büdesheim（＝MaStR「Windpark Offenheim」，2013）、Lütjenholm（＝「WPL」）、Süderauerdorf（＝「BWP Süderauerdorf」，
     2023 年再加 2 部、20.6 MW）、Schülp（wpd 的 5 部 E-70，2014）；Zettingen 補年份 2009、Bornstedt-Holdenstedt 改 2006；9 組確認是不同風場（`NOT_DUP`）。
     德國的「疑似重複 B」已全部查完（Lichtenau 對到的機組仍待查，見下）。
  4. 中國：四組「疑似重複 B」都是不同風場（大豐 H4／H8-2、嘉興 1／2 號、大豐 H12／H7、莆田石塘／平海灣一期）；三峽大豐 H8-2、嘉興 1、2 號改到海事局通告或
     OpenStreetMap 標名的風場範圍；奉賢海灣擴建改為陸域（原風場是上海的陸上風電場，同業主的汰換案在發改委清單都列陸上；擴容機組的確切位置仍沒有出處，卡片註明）；
     GEM 的「奉賢海灣改造升級」48 MW 與「奉賢海灣一期擴容」62.5 MW 是同一個汰換案；長樂外海 C 補水深 31–45 m、葉輪 185 m。
  5. 日本：瀨棚港半離岸風機停機年改 2024（町議會 2025 年 9 月決算審查：2024 年度起停止發電；`end=2024`）；遠州掛川（8 部 Enercon E-82、15.97 MW）與掛川（6 部 E-82）
     是兩座，各自更正機組並移到 OSM 標名的機位。遠州掛川來自日本清單，直接改 `data/global/sources/farms_jp_compiled.json`，並在 `build_farms.py` 加 `JP_DISTINCT`
     （它與御前崎二期相距 7 km、容量年份相同，會被當成同址）。
  6. 波蘭：清單的 Baltica 1 對到 GEM 的 Baltica I（`build_farms.py` 的 `PIPE_SAME` 與 `PIPE_FIX`；2025-12 差價合約競標落選，預計年未定）。澳洲：GULLRWF2 是 Biala（`build_live_units.py`）。
  7. 仍是線索：六鰲 E 區位置（另有未能引用的摘要說核准的 800 MW＝D 區＋二期，與 `GEM_KEEP` 對 D 區的說明可能衝突，待查）、長樂 118 m 輪轂屬 A 或 C 區、
     「扶搖號」（海事局 795/2026 號通告在羅斗沙鋪電纜到單一風機 20°18′50.4″N 110°34′48.7″E，但通告沒寫機組名稱）、群山 KEPRI 試驗機（OSM 兩點各標 1.5 MW、2017 年，
     與 3 MW、2016 年對不上）、Lạc Hòa 1 座標、Song An 的 COD、全南 1 號與又德的座標、薄寮東海 1 號第 1–2 期的點（疑在和平 2 號場址）、Lichtenau（GEM 11 MW 對不到任何一批機組）。
  離岸合計：中國營運中離岸 140 座（奉賢擴建改陸域），已知基礎型式 91 座（約占容量 69%）；全球 272／330 座（83.8%）。
- 2026-10-07（v2.30.6）：第十二輪查證：TODO 剩下的疑點（四個子代理分中國、越南與泰國、台日韓、歐美澳平行查，出處原文都以 `check_quotes.py` 核對，
  結果在 `tools/research/doubts_2026-10i_J/K/L/M.json`，已寫入的條目已刪掉、只留線索）。清理規則 446 → 478 條（`farm_cleanup.py` 2026-10-07「第六批」）：
  1. 德國 MaStR 對應（`tools/build_mastr.py`）：加上年份檢查（配到的機組大多不在風場商轉年 ±1 年、配對又不牢靠時，改配 3 km 內名稱或鄉鎮相符、年份與容量相符的群）
     與人工核對表 `MANUAL`（附出處）。Gremersdorf、Borchen-Etteln、Dobberkau、Gägelow、Großenwiehe、Ruhlsdorf、Oederquart、Streumen 改配到自己的機組，原本配錯的機組改為新增風場；
     「疑似重複 B」逐組核對，確認是不同風場的 18 筆列進 `NOT_DUP`，剩下的多為中國相鄰的姊妹風場。
  2. 補回或修正被誤併的：美國 Shiloh 改為四期 505 MW（III、IV 期原本不見）、羅馬尼亞 Pantelimon（123 MW，`GEM_KEEP`）、多明尼加 Esperanza（49.5 MW，2025）；
     重複刪除：德國 Dreiberg＝Druiberg、美國 Dempsey Ridge＝Big Smile、多明尼加 Esperanza 兩筆。
  3. 狀態：半島南 U2 改營運中 2024（威海市與山東報導：U 場址含 U2 共 177 台 2024-10-26 全容量併網）；越南 Duyên Hải（V1-4）改營運中 2026、離岸；
     Chơ Long 其餘 105.5 MW 改為已建成未商轉（興建中）；哥倫比亞 Carreto 改營運中 2025；Windanker 預計 2027；韓國蔚山 750 kW 浮動式試驗機從未下海，刪除。
  4. 位置：象山塗茨（寧波海事局 38 台座標，300 MW）、平海灣 F 區與莆田石城（福建省用海批覆的風機圓心）、銚子沖（東電 RP 公布的風機座標）、
     靈光風電潮間帶 15 部（OpenStreetMap 風場關係）、Revolution Wind（OSM 的 65 部）、Druiberg、Frederikshavn、Rønland。
  5. 丹麥：Rønland 現在只剩南側 4 部 9.2 MW 在海上、基礎改為打樁混凝土承台（pc，業主合作社）；Frederikshavn 只剩 Nordex N90 一部在海上（2.3 MW）。
  6. 機型、容量：長樂外海 C、沙扒二期、越南平大（二、三期金風）、朔莊 7 號（29.4 MW）、Gullen Range（165.5 MW）、Ajos／Kemi、Larimar、Gohlocher Wald（6 MW）、
     Oederquart（22.4 MW）、Streumen（13.2 MW）、Sørmarkfjellet；海洋風電一期確認是 SWT-4.0-120（沃旭與西門子歌美颯的資料）。
  7. 覆蓋率：多明尼加 89%→100%、羅馬尼亞 84%→88%；哥倫比亞 122%（IRENA 還沒計入 Carreto，報告已註明）。重建了美國機位與實測發電量（Shiloh、Big Smile 改對到 USWTDB／EIA）。
  8. 仍是線索（見各主題清單）：奉賢海灣擴建（上海發改委把同業主的汰換案列陸上，但擴建本身沒寫）、六鰲 E 區位置、長樂外海 118 m 輪轂（搜尋摘要指向 A 區、未能引用）、
     瀨棚停機年（町公所 2024 年度表寫發電 3 MWh，xlsx 無法核對）、又德與環洋解約、Hanuman 10（泰國 80 MW）與 TDC Lạc Hòa 1（越南 30 MW）沒有紀錄、
     群山港吸力桶 3 MW 試驗機（2016 年下海）沒有紀錄、GULLRWF2 很可能是 Biala、Erbes-Büdesheim 與 MaStR 的 Offenheim 可能同一座。
  逐場加總：中國營運中離岸 141 筆、47.2 GW（年份 ≤2025 的 44.7 GW），國家數列 2025 年 48.4 GW；越南 20 筆、1.26 GW。
- 2026-10-07（v2.30.5）：第十一輪查證：TODO 裡的風場資料疑點（三個子代理分福建／浙江／上海、江蘇／廣東／山東、越南與其他國家平行查，出處原文都以 `check_quotes.py` 核對，
  結果在 `tools/research/doubts_2026-10h_G/H/I.json`）。清理規則 414 → 446 條（`farm_cleanup.py` 2026-10-07「第五批」兩段）：
  1. 被誤併而消失的風場補回（`GEM_KEEP`）：大唐濱海 302 MW（原被併進濱海南 H3）、平海灣 F 區 200 MW（原被併進平海灣三期；座標是 GEM 概略點、機型待查證）；
     GEM 的長樂外海 I 區是 2023 年後才配置的另一案（興建中與規劃中），不再併進三峽長樂外海 A。
  2. 重複刪除：GEM 的國信大豐 H1／H2／H10／H16 四筆（精選「Guoxin Dafeng 850 MW」已是整案）、「舟山六橫／浙江其他」600 MW 彙總（與普陀 6 號 2 區、嘉興 2 號重複）、
     越南 GEM 的「Bình Đại」25.8 MW（平大一期的一部分）與「Công Lý Sóc Trăng」（公理朔莊一期）；台灣 GEM 的海鼎三（Formosa 3 開發權 2025 年取消、Corio 2026-04 解散）。
  3. 狀態與年份：華能玉環 2 號改興建中（2025-04 才陸上倒送電，查無全容量併網；508 MW、25×16＋6×18 MW 計畫值）；GEM 渤中 B1 改為 100 MW 續建案（原 500 MW 重算已建的 400 MW）；
     越南金甌 1 號 350 MW 與成海 5 號 120 MW 改興建中（EVN 轉型期 COD 表到 2025-04 仍未送件或只部分 COD）、公理朔莊一期改陸域興建中（10 部中 9 部在陸上，2025-12 才 27 MW 商轉）；
     年份：徐聞原場 2022→2021、濱海南 H3 2019→2020、桂山 2018→2021、防城港 A 2024→2025、象山塗茨（改名 CGN Xiangshan Tuci）2023（券商研報與 GEM，業主公告待查證）、
     越南平大、VPL 檳椥、協成 →2023（2021 年只部分 COD）；新安 1 號改 99.4 MW（三部分都已商轉）；Akhfennir 一期 2013（GEM 的 2014 不對）。
  4. 座標：蔣家沙 H1・1 與 H2 改到海事局航行通告的風機位置（原在長江口）；長樂外海 A、C 改到 OpenStreetMap 標名的風場範圍中心（C 原點在 A 區範圍裡）。
  5. 機型欄：平海灣二、三期、如東 H2、國信大豐、惠州港口一二期、濱海南 H3、渤中 B1、防城港 A、平潭大橋分散式、蔣家沙 H1、桂山、和平 2 號、平大、公理朔莊、Akhfennir；和平 1 號二期與和平 2 號業主。
  6. 水下基礎：Nissum Bredning Vind 改為套管（安裝商 Aarsleff：三腳鋼套管＋打入斜樁＋混凝土轉接段）；Yttre Stengrund 維持單樁並加註 Vattenfall「混凝土基礎」的措辭。
  7. 仍是線索：奉賢海灣擴建是海上還是海堤（只剩 CDM 文件，網站擋機器人）；六鰲 E 區位置；長樂外海 118 m 輪轂是 A 還是 C 區；半島南 U2 是否全容量併網（U 場址整體 2024-10 併網的說法與 U2 自己的在建紀錄矛盾）；
     越南 Duyên Hải（V1-4）48 MW 2026-03 全部運轉，可能就是 GEM「Duyên Hai wind farm · 1」但沒有出處相連；Rønland 的基礎（業主 2024 年申請寫南側 4 部是打樁到約 50 m 的混凝土基礎，北側 4 部未寫，維持 OSPAR 的重力式）；
     平海灣二期中閩能源寫 2022 年 2 月全部投產（規則維持 2021）；儋州 CZ3 二場址 2026-10 仍在海上施工；半島北 BW 2024 年可結案。
  逐場加總：中國營運中離岸 140 筆、46.6 GW（年份 ≤2025 的 44.1 GW），已低於國家數列 2025 年 48.4 GW；越南 19 筆、1.2 GW（國家數列約 1.0 GW）。越南的逐場覆蓋率因此由 86% 降到 78%。
- 2026-10-07（v2.30.4）：第十輪查證（使用者決定不申請自願減排登記系統的帳號，改查其他風場；四個子代理平行查，出處原文以 `check_quotes.py` 核對）：
  1. 中國以外缺輪轂高度的 30 座：寫入 13 座（Vindeby、Blyth、Utgrunden I、Yttre Stengrund、Arklow 一期、Hooksiel、Beatrice 示範機、瀨棚的輪轂，北九州響灘、Lely、Irene Vorrink、TetraSpar、WindFloat 1 的水深或葉輪）。
     Hooksiel 與 Arklow 的輪轂取自施工期間的報導與廠商專案說明，Yttre Stengrund 與 Irene Vorrink 取自歐盟 CA-OWEE 資料庫，卡片說明有寫；使用者若覺得太寬可拿掉。
     大型風場（Hornsea Two、Dogger Bank A、East Anglia ONE、Borssele、台灣大彰化與彰芳西島等）仍查不到建成輪轂高度（`tools/research/dims_2026-10g_D.json`）。
  2. 越南：V1-1 水下基礎（群樁＋承台）與葉輪、V1-3 水深、協成葉輪、新富東 2 號機型更正（`tools/research/vn_2026-10g_E.json` 是其餘線索；金甌、朔莊 1 號狀態與檳椥平大機型待查證）。
  3. 中國北部：國家能源集團招標網（chnenergybidding.com.cn）的營運維護招標寫出各場的基礎型式：射陽 H2、H2-1、大豐 H4、H6、H7 全為單樁，大豐 H12 為 40 單樁＋40 導管架；另補 5 座水深與 4 座機型欄。
     其餘線索在 `tools/research/cn_fd_2026-10g_F1.json`（莊河 I／II／III、萊州、昌邑、渤中 B 的 130 m 輪轂等）；半島北 BW 2024 年 8 月才開工、2025 年 6 月前全容量併網，商轉年待查證。
  4. 中國南部：沙扒一期（39 單樁＋13 導管架＋3 複合筒）、三期（22 單樁＋27 導管架＋12 高樁承台）與尺寸、莆田石城全為高樁承台；沙扒三期的紀錄不再重複算「三峽引領號」漂浮式那台。
     很接近的線索：甲子二（設計全為單樁）、帆石二（設計全為四樁導管架，一標段無施工紀錄）、啟東 H3（由樁數推算為單樁，未採用）；資料疑點：平海灣 F 區沒有自己的紀錄、平海灣三期機型、
     珠海桂山漏算機組、「舟山六橫／浙江其他」彙總與嘉興 2 號重複（`tools/research/cn_fd_2026-10g_F2.json`）。
  5. OpenStreetMap 計數修正延續上一版；`ne21.com` 新網頁開始回 403（已核對的引文在核對快取裡）。
- 2026-10-07（v2.30.3）：輪轂高度第九輪：已有水下基礎型式、但缺輪轂高度的中國營運中離岸風場 51 座全部再查（三個子代理分江蘇、廣東與海南與山東、其他地區平行查，出處原文都以 `check_quotes.py` 核對）：
  1. 寫入：華能半島南 4 號（煙台市生態環境局公開的竣工環保驗收意見：輪轂 102 m、水深約 30 m）、國家電投半島南 3 號（同上：輪轂 99 m）、青洲三（補充論證報告：水深 41–46 m、葉輪 178 m）、
     國家電投如東 H4／H7（平均水深 16／19 m）。最好用的出處：環評與驗收對照表（「環評階段 105 m、驗收階段 102 m」）。
  2. 資料更正：國華東台四期改為 73 座單樁＋2 座高樁承台（國家能源集團 2026-04 招標公告）；帆石一機型（22 台金風 GWH252-13.6MW＋51 台明陽 MySE14-260）；竹根沙 H1、H2 與徐聞補上機型欄；
     舊規則把徐聞「北區 47 台 2021-11-19 全容量併網」寫成全場 11-26 併網，已依原文更正（全場併網日期待查證）。
  3. OpenStreetMap 對應：混合機型的部數改為加總（原本只取第一個「N x」，例如「22x … + 51x …」算成 22 部），多對到響水、平潭長江澳、珠海桂山；如東 H8、岱山 4 號原本只對到部分機組的群，改為不畫。
  4. 還是線索（`tools/research/cn_hub_2026-10f_A/B/C.json`）：青洲三的「預裝輪轂高度」110／115 m 在招標選型段落；帆石一 2025-04 用海調整報告的輪轂 151.2／155.7 m、葉輪 252／258 m（施工中的值）；
     青洲四（施工中報告 140 m）；南鵬島（參數表未公開）；半島南 U1（一期約 130 m，其餘機組未明）；申能 CZ2（首台 131 m）；長樂外海 A／C（東方 10 MW 首台 118 m，未寫哪一區）；嘉興 2 號（單一標段）；
     惠州港口一、二期（建成後的補充論證報告在 land.huizhou.gov.cn，這裡一直 503）；勒門二（報告只放百度網盤）。
     **需要帳號的線索**：全國溫室氣體自願減排註冊登記系統（ccer.cets.org.cn）登記了如東 H6、H10、H7、H8、H14、大豐 H5、H3 與東台四期，專案設計文件 A.3 節列風機技術參數，但下載要登入（依專案慣例，用需帳號的資料源前先問使用者）。
     江蘇的驗收文件主要卡在南通生態環境局 403；鹽城生態環境局 2025-10 以前的文章已下架。
- 2026-10-07（v2.30.2）：使用者要求整理專案文件：
  1. README 中英兩版重寫：最上面加文件導覽表（每份文件的中文、英文連結）、數字更新到 v2.30.x（約 3.1 萬筆風場、規劃中約 9,600 案、單檔版約 13／12 MB、六個 workflow）、
     功能改成摘要並連到使用說明、修正「本站對資料的修正」裡法國段落重複並把克里米亞那句拆開的錯誤、資料來源補上 2026 最新可得、Ember、USWTDB、OpenStreetMap、OSPAR、事件與港口。
  2. 新增使用說明 `docs/user-guide.md`／`.en.md`：每一頁、工具列、側欄、風場卡片、圖層、發電表現、導覽、網址參數、單檔版、手機、資料新舊與常見問題；網站頁尾與「關於本站」加上連結。
     CLAUDE.md 第 1 節加了規則：新增或改變使用者看得到的功能時，同一個 PR 更新使用說明。
  3. ROADMAP「目前狀態」更新到 v2.30.x、第 5 步與風場詳情 B 類的完成狀態、台灣離岸風場的時效核對；DEPLOY 的 docs／archive 說明與「維護」段；CLAUDE.md 的文件清單（加上 events 為程式產生）。
  4. 順手修正：風電知識開頭寫「12 個章節」改為 13；地球儀規劃中說明的英文寫成 GEM Feb 2025，改為 2026-02；水下基礎文件與地球儀圖例說明原本寫「中國 78 座出自使用者的逐案覆核、原文待核對」，
     改為實際情況（中國 78、越南 14 筆，原文都已核對，只剩如東 H6、H10）。
- 2026-10-07（v2.30.1）：接著 v2.30.0 的三項後續（三個子代理平行查，出處原文都以 `check_quotes.py` 核對）：
  1. 水下基礎：勒門 I（單樁）、龍源如東潮間帶示範（37 單樁＋21 多樁導管架）、沙扒四期（7 單樁＋36 導管架）、沙扒五期（承台 11＋導管架 23＋複合筒 13）。
     最好用的出處是陽江市自然資源局 2023 年公示的「海域使用補充論證報告書」（建成後的報告，寫實際機型、基礎與輪轂）。
     還是線索的（`tools/research/cn_fd_2026-10e.json`）：甲子二（單樁只有調整後設計）、昌邑（只知 25 座單樁）、帆石二（只知二標套管）、玉環 1 號（只知北區）、
     響水（出處互相矛盾）、渤中 B、萊州（查不到）。
  2. 輪轂高度第八輪：75 座中查了 34 座，寫入勒門 I、沙扒四期、粵電沙扒的輪轂；沙扒一（110 m）、三期（106–112.5 m）已核對但還沒有基礎型式（`tools/research/cn_dims_2026-10d.json`）。
     沙扒二期報告的輪轂 111／109 m 欄名是「推薦」，不採用。沒查到的 41 座幾乎都在江蘇（南通生態環境局的驗收文件被擋）。
     明陽 MySE6.45-180 的葉輪實為 178 m：惠州港口一期、甲子一的「180 m」取自型號，待依各場報告核對。
  3. 資料疑點：象山塗茨已併網（年份待查證，卡片註明）；8 座的機型欄更正；大豐 H8-1／H9／H15／H17 四筆重複刪除；莊河 IV2 營運中；六鰲 E 區改前期。
     其中蔣家沙位置、平海灣 F 區、各機型欄、徐聞年份與玉環 2 號已在 v2.30.5 查清；仍待查證：奉賢海灣擴建是海堤還是海上、六鰲 E 區的正確位置。
- 2026-10-07（v2.30.0）：接著上一版做的三項：
  1. 「海域」圖層加上各國離岸風電規劃區：日本促進區域 13 處（`data/global/sources/jpn_promotion_zones.json`，點位抄自各區指定的公告；以陸岸為界的只畫公告連線）、
     北海周邊 6 國官方開放圖層（荷蘭、德國 FEP 2025、比利時、丹麥海洋空間計畫、蘇格蘭 Crown Estate Scotland、挪威 NVE，`AREA_SOURCES`，建置時下載）。
     英格蘭、威爾斯與北愛爾蘭的 The Crown Estate 圖層（Wind Site Agreements）授權是自訂、可撤回，且不得用於「提供相同或類似服務」的網站，使用者 2026-10-07 決定不收錄。
     日本 EEZ 的「募集區域」（2026-04 起施行）到 2026-10 還沒有公告座標；有望區域 9 處只有名稱。德國 FEP 每年改版，有 2026 版的 WFS 時換新；丹麥能源署自己的離岸風電圖層（含名稱）下載頁擋自動下載。
  2. 新竹縣場址依檔案順序是外框加挖空，36 處全畫；台中市 1 號改依檔案順序畫成兩塊（原本重排的形狀有誤）。
  3. 風場資料更正（`farm_cleanup.py` 2026-10-07 段）：刪除兩筆重複（海衛半島南 U＝U1 二期；漳浦六鰲一期＝三峽六鰲二期，GEM 的 D 區列 `ORPHAN_OK`），
     更正莊河 I、莊河 IV1、奉賢海灣擴建、越南 V1-1 與協成。重建風場層後 OpenStreetMap 對應少了莊河 IV1、莊河 V 兩群（部數不符，寧可少配）。
     輪轂高度第七輪：100 座缺輪轂的中國風場查了 38 座，寫入嵊泗 2 號、華能灌雲、汕尾後湖（葉輪更正 158 m）與半島南 U1 水深；另有 9 座（勒門 I 輪轂 105 m、帆石二、渤中 B、
     昌邑、萊州、如東潮間帶示範、響水、甲子二、玉環 1 號）的水深或葉輪已核對，但這些風場還沒有水下基礎型式（建置只接受已在基礎對照表的風場），存在 `tools/research/cn_dims_2026-10d.json`，
     查到型式後直接寫進去。這輪查到的資料疑點（待查證）：象山塗茨可能尚未建成（2022–23 年變更報告寫「2019 年核准、尚未建設」）；莆田石城實為 26×7＋3×6 MW（平海灣 F 區）；
     機型欄與出處不符：華能蒼南 4 號（遠景 5.2 MW）、甲子二（50×8 MW）、華能灌雲（46×6.45＋2×3 MW）、三峽昌邑（50×6 MW）、渤中 G（35×10＋4×12.6 MW）、帆石二（33×18＋25×16.2 MW）；
     天津南港用 Gamesa G132-5.0（陸域機型，確認是否離岸）；三峽大豐 H8-1（800 MW）含 H8-1、H9、H15、H17 四個場址；蔣家沙 H1・1 與 H2 的座標在長江口（GEM 概略點），正確位置待查；
     六鰲 E 區（GEM，404 MW）的點在六鰲南方約 130 km，興建中狀態沒有出處；莊河 IV2 可能已建成（莊河市 1,500 MW 已建的差額）但沒有直接出處；奉賢海灣擴建是海堤上還是海上待查證。
- 2026-10-05（v2.25.0）：使用者看過樣本後同意加入「此刻的風」（預設關閉）：`tools/fetch_gfs_wind.py`＋`wind-now` 排程（每 6 小時，約 50 KB 一次）。合併後到 Actions 手動跑一次 `wind-now` 確認排程正常。
- 2026-10-05（v2.24.0）：故事導覽再加「歐洲離岸」「中國崛起」「浮動式風電」三章（風電知識對應章節有按鈕）；卡片照片改用人工核對的 Commons 照片（`tools/farm_photos.py`，40 座風場、18 個里程碑），
  維基百科條目圖片要屬於風電分類才顯示。還沒有照片的重要風場列在「風場詳情」。
- 2026-10-05（v2.23.0）：故事導覽第一章「台灣離岸之路」（`globe.js` 的 `STORIES`，11 站中英文旁白）；台中電廠／台中港區卡片補上機組變動經過。其他章節（中國崛起、北海離岸、浮動式）見 ROADMAP 第 3 階段。
- 2026-10-05（v2.22.0）：德國 MaStR：6,489 座風場改畫實際機位、新增 4,780 座陸域風場（23.7 GW），德國逐場覆蓋率 68%→95%。三項（實際發電量、風速底圖、MaStR）都已完成。
- 2026-10-04（v2.19.2）：「預計 2026 年完工」的興建中離岸風場再核對一輪（East Anglia TWO／THREE 與 Ecowende 的清單比對改為明確對應、海南 CZ2 年份與位置更正等，見 CHANGELOG）。
- 2026-10-04（v2.19.0–v2.19.1）：使用者同意用 OpenStreetMap（ODbL 相同方式分享）→ 美國以外 6,886 座風場、147,012 部風機改畫實際機位
  （`tools/fetch_osm_turbines.py` 下載約 2–4 小時、`tools/build_turbines_osm.py` 對應；重建風場層後要重跑對應）；法國 2025 年陸域、離岸一起改用 SDES。
- 目前數字（v2.30.18）：營運中離岸風場 331 座中 285 座已知水下基礎型式（占容量 87.3%）；尺寸 278 座至少一項、183 座三項齊全；清理規則 885 條；卡片照片 64 座風場；事件 84／91 筆對到風場。
- 查證的工作方式：每個數字附出處原文（`tools/grab_page.py` 找片段、`tools/check_quotes.py` 核對），較大批的查證分給幾個子代理平行查，
  結果先寫成 JSON 核對，再由主對話判斷採用與否、寫進對照表（規則見 CLAUDE.md 第 4 節）。
- v2.34.0（巴西即時出力）的 PR 開著，等使用者說可以合併；沒有做到一半的程式修改，也沒有進行中的子代理。下一個對話先確認那個 PR 已合併，再請使用者從上面「下一步選項」挑一項，或由使用者指定新工作；要繼續查疑點時，從各輪記下的線索挑。

### 重啟時先做（2026-10-09 版；留下的線索見各段）

1. **第 5 步還核不到的兩列**（2026-11-12 已改用可核對的出處結案，見「進行中」）：如東 H6（100 部全單樁）與 H10（77 單樁＋23 全鋼單柱筒）的出處只有三峽集團網頁與海事局航行通告，
   核對環境對 eps／www.ctg.com.cn 的 TLS 連線都被切斷、海事局回 403（2026-09-30）。在能連線的環境用 `tools/check_quotes.py` 補核；
   同樣只在三峽網頁上的還有興化灣二期「280 MW、2021 年 3 月全容量併網」與六鰲二期後來的 20 MW 樣機（說明裡已先拿掉）。
2. **GEM 2026-02 升級後的差異**：2026-10-03（v2.17.7）已逐項查證並寫進 `farm_cleanup.py`，剩下要追蹤的：
   - 台灣：又德（森崴能源，700 MW）2026 年 8 月能源署表示正在簽報解約、環洋（蔚藍海彰化）也在解約程序中，正式解約後改列 `PIPE_DROP`；
     又德的位置沿用 GEM 的點（彰化海岸附近，實際場址離岸約 38 km），找到場址座標再改。海鼎三（GEM 的 Formosa 3 · 3）已刪除（v2.30.5：Formosa 3 開發權 2025 年取消、Corio 2026-04 解散）。2026-10 時又德、環洋都還沒有正式解約完成的公告（9 月 26 日中央社：3.3 期擴充容量只納入已解約的海峽一、二與海鼎二）；經濟部長 2026-04-23 曾表示環洋 440 MW 確定不做、場址併入 3-4 期招標（聯合報），但 7 月能源署仍說在解約程序中，維持 `PIPE_FIX`（10-08 再查）。
   - 中國：儋州 CZ3 二場址（60 部明陽 10 MW）大唐目標 2026 年底全容量併網，2026-10 仍在海上施工，有併網報導時改為營運中（`farm_cleanup.py` 的「Datang Danzhou CZ3 (site 2)」）。
     射陽南區 H5（400 MW）海上升壓站 2026-06 才吊裝；徐聞東二 2026-09 才打第一根樁；青洲五、七 2026-09 只有首批 5 部併網（陽江描述為 12–16 MW 級，機型欄待核對）。
   - 韓國：左沙里仍無開工或競標得標紀錄（2026 年上半年固定價格競標 5 案得標，沒有左沙里），等開工證據；座標已改到統營左沙里島（概略位置），找到場址座標再改。
   - 挪威 Sørmarkfjellet：2025 年 3 月葉片斷落的原因業主還沒公布；2025-12-19 又因嚴重結冰損壞葉片而封閉，到 2026-10 沒有重開的公告（暫時停機不改狀態）。
   - 下次 GEM 釋出新版：先 `CLEANUP_LENIENT=1` 建置看新名稱，再逐條改寫規則；2026-02 版沒有除役年，`sources/gem_retired_years_2025-02.json` 只涵蓋 2025-02 已除役的分期。
3. **時效核對（2026-10-06 再核一輪）**：大彰化 2b（沃南風 337.1 MW）2026-09-18 起列入台電裝置容量，4（沃四風）仍標示註10、全案尚未全面商轉；
   海龍依 Northland 第二季報告維持 2027 年；台電二期 9 月 28 日出海裝機，31 部已裝 1 部、台電力拚年底完工；又德、環洋仍在解約程序中（未正式解約，維持 `PIPE_FIX`）；
   8 國「最新可得」數字都沒有新的一期，`tools/latest_wind.py` 不必改（下一期：台灣 9 月資料 10 月底、中國第三季 10 月底、美國 EIA-860M 10 月 23 日、印度與巴西 10 月中）。
   即時頁的裝置容量與「試運轉中」改由台電即時資料決定（`live.js` 的 `syncCaps`），沃四風、海龍結束試運轉時會自動列入。下次核對見下面「需要定期回頭核對」。
   第二輪（v2.13.3）：三峽青洲五、七 2026-09-27 才首批併網，改回興建中（預計 2026-12）；中廣核帆石一、二 2026-09-24 全容量投運。
4. **水下基礎第 5 步其餘部分**：
   - 2026-09-30 第二批補了 6 座（v2.13.1）；中國營運中離岸風場 174 座還有 160 座型式不詳。查到但還不能寫的線索：神泉二 50 座單樁
     （網易的「單樁施工收官」報導打不開，國資委、發改委頁面只寫「最重單樁沉樁」）；象山 1 號二期 36 座單樁＋160 根群樁（中國線纜網），一期 41 部、206 根樁的型式未查到，
     且 GEM 的「Zhejiang Xiangshan 1」一筆含一、二期，與精選的「Guodian Xiangshan 1 Phase 2」重複；大唐儋州 CZ3 25 座吸力桶套管（其餘 95 座型式不詳）；
     中廣核甲子一規劃 70 單樁＋8 四樁套管（只有二手技術分析）；國信大豐 850 MW 單樁（只有岩土顧問公司的專案介紹）；半島南 U、渤中 A／B 未找到基礎型式；
     徐聞 600 MW 只寫「單樁沉樁 20 根」的紀錄。
   - 2026-09-30 第三批補了 5 座（v2.13.2）；中國營運中離岸風場 171 座還有 152 座型式不詳。查到但還不能寫的線索（出處原文在 `tools/research/cn_step5c_2026-09.json`，已核對）：
     中廣核南鵬島 73 部以四樁套管為主，但也打了一座 8.7 m 單樁（南方＋），各型式座數不詳；華能蒼南 4 號 77 部、466 根鋼樁、首機位 6 根樁（杭州網），
     又有 2,400 t 單樁（蒼南新聞網），是高樁承台與單樁混合，「48 承台＋29 單樁」只出現在搜尋摘要、找不到頁面；長樂外海 C 57 部用 41 座三筒吸力筒套管＋四樁套管（惠生海工），
     四樁套管座數不詳（中交一航局頁面是動態載入）；華電玉環 1 號南區 10 座單樁（招標公告），北區 22 部不詳；如東 H4／H7（各 100 根鋼管樁）、濱海南 H3（75 根）、
     渤中 G（單樁直徑 7.5 m）、玉環 2 號（海事局公告寫單樁沉樁）的單樁報導都在北極星、國際風力發電網、海洋能源網或海事局等連不上的網站；惠州港口二期是深水四樁套管，一期 40 部不詳。
   - 2026-10-01 第四批補了 5 座（v2.13.4）；中國營運中離岸風場 167 座還有 143 座型式不詳。第二批的象山 1 號線索已解決（一期 23 承台＋18 單樁、二期 36 單樁＋20 承台）。
     查到但還不能寫的線索（出處原文在 `tools/research/cn_step5d_2026-10.json`，已核對）：徐聞 300 MW 增容的 25 部全部單樁（CPEM 轉載廣東院），但 GEM 的徐聞一筆（906 MW）
     含原 600 MW，原場仍只有「單樁沉樁 20 根」的紀錄；明陽青洲四 18 部由廣州打撈局做四樁套管（人民網），龍源振華的 25 部型式不詳；華能半島北 BW 招標時
     「預留 9 個機位做套管、其餘單樁」（CPEM），沒有施工紀錄；國能半島南 U2 二期的環評寫單樁，但仍在興建中。
   - 2026-10-01 全量查證（v2.13.5）：剩下的風場全部查過一輪，寫入 51 座；中國營運中離岸 160 座還有 102 座型式不詳，越南 24 座還有 11 座。
     未寫入的線索（出處原文已核對，在 `tools/research/cn_vn_step5e_2026-10.json`，每筆附 note 與 anomalies）分三類：
     (a) 只有招標／環評或單一標段：半島南 U1／U2（環評寫單樁）、半島北 BW（招標 9 套管＋其餘單樁）、神泉一與神泉二（各一標段單樁）、
         甲子一（30 機位單樁標＋套管標）、長樂外海 C（計畫 49 吸力筒套管）、青洲三（套管報導在連不上的龍船風電網）、青洲四（18 套管）、
         昌邑（25 單樁）、台州 1 號（B 標 19 單樁＋1 樁桶）、嘉興 2 號（I 標 11 單樁＋14 承台）、大豐 H8-2、如東 H5、珠海桂山（一期 34 套管，二期不詳）、
         玉環 1 號（南區 10 單樁）、金甌 1 號（只證實 A 區承台）、VPL；
     (b) 混合型但各型式座數不明：蒼南 4 號（6 樁承台與單樁並用，「48＋29」未證實）、嵊泗 2 號、平海灣二、三期、平潭大練（7 種型式）、響水（2 吸力筒）、
         沙扒一期與四期、莊河 II（單樁＋吸力桶套管）、樂亭菩提島（15 承台＋單樁）、三峽大豐 300 MW（單樁＋複合筒）、南日島、龍源如東兩座示範場、
         中國電建如東潮間帶、儋州 CZ3（25 吸力桶套管）；
     (c) 完全查不到：青洲六、帆石二、玉環 2 號、渤中 G、渤中 B1、半島南 V、半島南 3／4 號、如東 H4／H7、如東八仙角、如東 H3、啟東 H3、
         射陽 H2、國信如東 H2、大豐 H4／H6／H7／H12、萊州風漁融合、蔣家沙 H2、竹根沙 H2、興化灣二期、平潭長江澳、岱山 4 號以外的舟山場址、
         奉賢、東台五期、如東 H15／H14、南澳勒門、沙扒三／五期、長樂 B、六鰲一期、甲子二、南港、臨港二期、平海灣一期，以及越南的薄寮一至三期、
         協成、新富東 2 號、V1-1、朔莊 1 號、檳椥 V1-3、新安 1。
   - 資料異常核對（2026-10-03，v2.16.1）：72 筆異常全部重查，寫成 70 條清理規則（刪 4、合併 14、更正 52，見 `docs/data-cleanup.md`
     2026-10-03 段）。精選「CGN Jiaxing 2 (Zhoushan Daishan 4)」與「Guohua Rudong H14」已由 2026-10-04 的規則併進 GEM 的岱山 4 號與如東 H14；
     象山塗茨、渤中 B1、大豐 H10、舟山六橫彙總、濱海南 H3、新安 1 號、和平 1／2 號已在 v2.30.5、半島南 U2 已在 v2.30.6 查清。
   - 還沒有各型式座數的混合型：響水、陽江沙扒一至五期；只寫「固定式」的：福清興化灣、青洲六。查到的線索記在
     `tools/research/cn_mixed_2026-09.json`（沙扒一期 39 單樁／10 套管／3＋3 吸力桶只見於轉載文章、未核對；二至五期只有招標暫定數），
     等有一手出處（例：使用者手邊的三峽竣工資料）再補。
   - 2026-10-06 第五批（v2.27.0）補了 15 座（施工、完工或竣工環保驗收紀錄，出處原文已核對）：勒門二、神泉一與二、青洲三、青洲四、半島南 3／4／V、
     如東 H4／H7、嵊泗 2 號、竹根沙 H2、嘉興 2 號、奉賢、長樂外海 C；長樂外海 A 的說明更正為四樁與吸力式兩種套管。未寫入的線索在
     `tools/research/cn_leads_2026-10b.json`（華電玉環 1 號南區只有自媒體與招標、莊河 III 只知 55 部、半島南 U1 二期、華能玉環 2 號、如東 H2／H3、射陽 H2、
     大豐 H7、蒼南 4 號、儋州 CZ3——已拆成一、二場址，一場址 60 部中 25 座吸力桶套管）。最有希望的：華能莊河 II 據莊河市政府頁面（dlzh.gov.cn，從這裡連不上）是 40 單樁＋20 吸力桶套管，要在能連線的環境核對。
     好用的出處：搜「風場名 竣工環境保護驗收調查報告」（地方政府公開的驗收報告直接寫建成的基礎型式）。
   - 2026-10-07 第六輪（v2.29.0）：64＋9 座全部再查，寫入 3 座（半島南 U1、臨港二期、協成）。線索在 `tools/research/cn_vn_dims_2026-10c.json`：
     最接近可寫的是華電玉環 1 號（北區 22 承台有施工紀錄，南區 10 單樁只有招標與自媒體）、龍源如東 150 MW 示範一期（38 部：17 單樁＋21 多樁套管，二期 20 部不詳）、
     莆田石城（29 部中二標 19 座承台）、台州 1 號（B 標 19 單樁＋1 樁桶）、昌邑（25 單樁）、儋州 CZ3 一場址（25 吸力桶套管）、莊河 III（55／73 部）。
     這輪記下的資料疑點已於 v2.30.0 查證並更正（見上面「進行中」的 v2.30.0 段）。
   - 其他中國離岸風場（v2.30.11 時營運中 141 座裡還有 38 座）與越南（20 座裡還有 5 座，多為潮間帶，使用者的工作簿只寫潮間帶／近岸、未細分）仍為「型式不詳」。
   - 流程同前四步：查證紀錄放 `tools/research/`（每個出處附原文，`python3 tools/check_quotes.py 檔案.json` 只採用 OK 的）→
     `tools/farm_foundations.py` 以 `F5(...)` 加列（文件裡的中國座數由程式計算）→ 查證時發現的資料問題寫進 `tools/farm_cleanup.py` →
     重建與檢查 → 網站文字（`assets/js/globe.js` 的 `fdStep` 與「資料來源」視窗、`assets/js/learn.js`）→ 版本號與兩份 CHANGELOG →
     Playwright 桌機與手機寬度、單檔版連網與離線 → 寫進對照表後刪掉 `tools/research/` 的紀錄。
5. **丹麥兩座的基礎型式**：已查清（Nissum Bredning Vind 套管，v2.30.5；Rønland 每部 48 支打入混凝土樁的承台，v2.30.6）。

6. **尺寸資料缺口**（第五輪補查後，v2.17.6；查到但不採用的值與理由也在這裡，避免重查）：
   營運中離岸風場有 272 座至少一值（水深 247、輪轂高度 193、葉輪直徑 245、三項齊全 182；第十輪 v2.30.4 後）。
   已有水下基礎紀錄的營運中風場 284 座裡，三項皆無的 12 座（中國 11 座）、缺輪轂高度的 91 座（中國 56、越南 13、英國 7）。
   第六輪查到但不採用的：Kentish Flats 擴建 83.6 m（2014 年投資決定時「將」採用的配置，不是建成紀錄）、西南海實證（產業通商部 2015 計畫值 80／90 m）、
   神泉二（11 MW 機組約 128 m，只屬 50 部中的 34 部）、普羅旺斯大離岸（只有葉尖高 174 m 與葉片長 75 m，葉片長不是半徑）；
   連不上的：East Anglia ONE 的 Iberdrola PDF（403）、如東 H6／H10／H4 竣工驗收文件（南通市生態環境局，403）。
   五輪都查不到可逐字引用的：越南潮間帶各案（水深全缺）、中國多數 2019–2021 年的風場、英國 Lynn and Inner Dowsing、Kentish Flats Extension、
   East Anglia ONE、Hornsea Two、Dogger Bank A、荷蘭 Borssele III–V、台灣大彰化東南西南與彰芳西島的輪轂高度、如東 H8 主要機型 H171-5.0 的輪轂高度。
   查到但刻意不採用的：核准上限或設計範圍（Kentish Flats Extension 85 m、East Anglia ONE ≤ 120 m、CVOW 試驗機 104–111 m）、浮體上的塔柱高（海油觀瀾號 83 m／105 m 兩說）、
   說法不明的高度（沙扒二期 112 m、珠海金灣 100.63 m 是機艙吊高、Dogger Bank A 與 Hornsea Two 只有總高或葉尖高、Blyth 105 m 是核准時的約略值）、
   只屬部分機組的數值（惠州港口二期 8.5 MW 機組 135.9 m、如東 H8 的上海電氣 4 MW 機組 93 m、華潤蒼南 1 號 10 MW 機組 127 m（ccshj6.com 連不上）、
   帆石一的 MySE14-260 出處沒寫風場名）、寫錯欄位的（Hornsea Two Tethys「Hub Height 200 m」是葉尖高、大彰化中文維基「輪轂高度 167 公尺」是葉輪直徑）。
   可再試的線索：朔莊 7 號輪轂離基礎頂 96.5 m（sigma.net.vn，與現有 105 m 塔高可互相印證）；青洲二環評 PDF（gdee.gd.gov.cn，伺服器沒有回應）、
   南鵬島（eworldship，SSL 錯誤）、Walney Extension 規劃範疇報告（502）。
   資料疑點已更正：第三輪的四個（國華如東 H14、嘉興 2／岱山 4 號、如東 H8、大豐 H5，v2.17.4）；第四輪的新富東 1 號機型（v2.17.5）；
   第五輪的福清海壇海峽機型與容量（v2.17.6）。建置時被誤併而消失的陸域風場已於 v2.17.3 補回，建置也加了同類情形的檢查（`ORPHAN_OK`）。
   機型待查的三座已於 v2.17.6 查清：外羅一期 MySE5.5-155 的葉輪實為 158 m（型號名稱不等於直徑）；中能是 V174-9.5（協會頁的 V164 有誤）；
   Provence Grand Large 是 SWT-8.0-154（以 8.4 MW 運轉，葉片 75 m；出處是 2020 年的 RTE 專案文件，施工期報導只寫 8.4 MW）。
