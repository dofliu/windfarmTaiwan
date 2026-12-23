#!/usr/bin/env node
/* 冒煙測試 · Smoke test (Playwright + Chromium)

  python3 -m http.server 8000 &                       # 先開本機預覽 · serve the repo first
  node tools/smoke_test.js [http://localhost:8000/] [--standalone] [--shots 目錄]

1. 網站各頁（首頁、台灣即時的儀表／風場牆／數據／地圖、全球地球儀、風場卡片、發電表現、風電知識）以桌機與手機寬度各走一次：
   不能有頁面錯誤、console 錯誤（外部網站連不上的除外）或橫向捲動；地球儀要畫出來、風場卡片與發電表現要有內容；
   儀表精簡檢視最多 8 張「此刻在發電」卡片、切到全部卡片要等於全部風場；儀表篩選要寫進網址與瀏覽器、「恢復預設」要清掉；
   詳情的下一座要換風場，返回鍵（地球儀資訊卡也一樣）只關掉詳情、不離開頁面；地圖要有衛星地圖或離線簡圖；首頁要有 7 天出力曲線、頁尾四組來源連結；
   風電知識的四個「動手試試看」要畫出來、拉滑桿要有反應；教師專區要畫出 9 個 QR code、兩份教案的表格、學習單與教師版，資料下載頁七個資料集都要算出列數與出處；地球儀的實景視角（f=…&sv=1）要有畫面、說明與出處，按「回到地球儀」後卡片要還在；嵌入小卡（#/embed）不能有頁首頁尾；手機的風電知識捲到某章時要有「目前章節」列；探險版要畫出地球與 8 個站點，答錯不蓋章、答對蓋章並出現下一站，護照要記得，
   有「唸給我聽」；全班一起玩要走得完三步（→ 鍵）且不動個人進度；集滿 8 個章要能列印護照、打開寫著名字的完成證書。
   國高中探究版「風電實驗室」（#/lab）要有 8 關卡片；第 1 關答錯不能過關、全部答對才過關並出現解說與下一關；第 6 關（即時資料）要出題；8 關都完成時證書要寫出名字並可列印。
   地球儀在還沒有風電的年份（#/global?r=TWN&y=1990）：概況要有說明與「看最新年份」、不給排名、港口不出現；沒選任務卡就關掉要跳到最新年份；風場清單已建成的排前面、
   規劃中接在分隔線後；從清單開的卡片可以用 ‹ › 與 [ ] 換上一筆／下一筆，關卡片或從別處開卡就收起；維基百科條目比對要擋掉同名的別種條目。
   時間軸停在年中（#/global?r=DNK&y=2010.5&v=split）時左上角、概況與長條都要是資料檔的年底值；每秒 4 年播放時「當年新增」要直接寫出完整數字；
   分割檢視裡地圖底下的出處列要是橫排、不壓到操作提示；畫成風機群的風場只寫一次名稱（#/global?f=Sweetwater）；實景視角對只查到葉輪直徑的風場要照用查證值、只把輪轂高度標示為估計；
   實景視角的街景式操作：連結帶著站點、視角與視線（svp=），每一站都走得到，導航盤的箭頭、視角切換與羅盤都要能用（#/global?f=Wanggong&sv=1&svp=…、#/global?f=Sweetwater&sv=1）；
   幾百部風機要用實例化畫出（一格的繪製呼叫在 24 次以內）、遠處用簡化幾何、影子貼圖有開，說明要寫出風機外形、太陽與影子是示意（#/global?f=Sweetwater&sv=1）；
   地形高程載得到時（載不到就只檢查退回平地的說明）：Sweetwater 的風場中心海拔要在 300 m 以上、眼睛離地約 1.7 m、走到下一站也一樣，出處列要有 Terrain Tiles；
   海洋風電二期要畫出海面、風機都在海面上；王功（陸域、海邊）不能有風機落在海面裡。
   洲視角（#/global?r=C:Europe&y=2026&layer=both&flow=0）鄰近的港口與事件要合成數字圈：數字等於各種類相加、併進去的記號不再另外畫、提示列出各種類、點一下會拉近，換到國家視角回到一顆顆小點；
   淺色與漫畫配色的光要接近均勻（環境光＋太陽光不超過 1.1）。
2. --standalone：standalone/ 的兩個單檔版（先跑 tools/build_standalone.py、tools/build_globe_lite.py）以 file:// 開啟，
   連網與離線（擋掉所有 http/https 請求）各一次：不能有頁面錯誤，離線時完整版的即時資料要標示「離線快照」、地圖改畫離線簡圖，完整版的探險版地球要有 8 個站點。
3. 無障礙：裝了 axe-core（npm install axe-core，或環境變數 AXE_CORE 指到 axe.min.js；沒裝就略過並提示）時，每一頁以 WCAG 2.1 A／AA 與最佳做法規則檢查，
   首頁、台灣即時、風電知識、排程狀態與風電實驗室第 1 關另以淺色模式再查一次（對比）；首頁用 Tab 走過前 14 個焦點，每個都要看得到、有焦點框，第一個是「跳到主要內容」且 Enter 後焦點到 #main；
   減少動態效果（prefers-reduced-motion）下首頁、台灣即時與探險版不能有任何 CSS 動畫在跑。
4. 效能預算：tools/perf_budget.json 列出的每一頁各以全新的分頁打開（桌機寬度），同源傳輸量（未壓縮）不能超過預算。
有錯誤時結束碼為 1。GitHub Actions 的 pr-check 在每個 PR 跑這支（.github/workflows/pr-check.yml）。

1. Walks every page (home, the four Taiwan live tabs, the globe, a farm card, the Output dialog, Learn) at desktop and phone widths:
   no page errors, no console errors (except unreachable external sites), no horizontal scrolling; the globe must draw, the farm
   card and Output dialog must have content, the dashboard's compact view must show at most 8 generating cards and its all-cards view every farm,
   dashboard filters must reach the URL and storage and Reset must clear them, the drawer's next button must change farm and Back must close
   only the drawer (likewise the globe's info card), the map tab must show the map
   or the offline sketch, the home page must have the 7-day curve and the four footer source groups, and on phones Learn must
   show the current-chapter bar inside a chapter; Learn's four hands-on lessons must render and respond to a slider; the teacher hub must draw 9 QR codes and both plans their tables, worksheet and key, the data page must count and source all seven datasets, and the globe's sea-level view (f=…&sv=1) must render with notes and credits and keep the card after Back; the embeddable card (#/embed) must hide the header and footer; the kids page must draw its globe with 8 stops, stamp only a right answer, offer the next stop, keep
   the stamp in the passport and offer read-aloud; its class mode must step through with the → key without touching personal progress, and with
   all 8 stamps the passport must offer printing and a certificate carrying the name.
   The secondary-school Wind Lab (#/lab) must list 8 level cards; on level 1 a wrong answer must not pass while all right answers pass and show the take-away and the next level;
   level 6 (live data) must build its questions; with all 8 levels done the certificate must carry the name and offer printing.
   On the globe in a year before the country had wind power (#/global?r=TWN&y=1990) the profile must explain and offer the latest year, give no rank, and show no
   ports; closing the start cards without a choice must jump to the latest year; the farm list must put built farms first and pipeline projects after a divider; a card
   opened from the list must step with ‹ › and [ ], and lose the stepper when closed or opened from elsewhere; Wikipedia matching must reject look-alike articles.
   With the timeline paused mid-year (#/global?r=DNK&y=2010.5&v=split) the corner, the profile and the bars must show the data's year-end values; playing at 4 years a
   second, "Added this year" must show the full figure at once, and in the split view the attribution under the map must run horizontally, clear of the hint; a farm drawn
   as a turbine cluster must be named once (#/global?f=Sweetwater); for a farm with only a rotor diameter on file the sea-level view must keep the checked rotor and label
   only the hub height as an estimate; its street-level controls must work: the link carries stop, viewpoint and heading (svp=), every stop is reachable, and the arrows on
   the pad, the viewpoint switch and the compass respond (#/global?f=Wanggong&sv=1&svp=…, #/global?f=Sweetwater&sv=1); hundreds of turbines must be instanced (at most
   24 draw calls a frame) with simplified geometry far away and the shadow map on, and the notes must say the turbine shape, the sun and the shadows are illustrative;
   when the terrain elevation loads (otherwise only the
   flat-ground notice is checked) Sweetwater's centre must be above 300 m with the eye about 1.7 m above the ground, also after walking to the next stop, and the credit must
   name Terrain Tiles; Formosa 1 Phase 2 must draw water with its turbines in it; Wanggong (onshore, by the sea) must have no turbine in the water.
   In a continent view (#/global?r=C:Europe&y=2026&layer=both&flow=0) nearby ports and events must merge into count bubbles: the number is the sum of the kinds, merged markers are not
   drawn again, the tooltip lists the kinds, a click zooms in, and a country view goes back to single dots; the light and comic themes must be lit almost evenly
   (ambient + sun at most 1.1).
2. --standalone: opens both single-file copies in standalone/ over file:// online and offline (all http/https blocked): no page errors,
   and offline the full copy must label its live data as an offline snapshot and draw the sketch map; the full copy's kids globe must show 8 stops.
3. Accessibility: with axe-core installed (npm install axe-core, or AXE_CORE pointing at axe.min.js; skipped with a notice otherwise) every page is checked
   against the WCAG 2.1 A/AA and best-practice rules, and Home, Taiwan live, Learn, the status page and Wind Lab level 1 again in light mode (contrast); on Home, Tab
   through the first 14 focus stops, each visible with a focus ring, the first being "Skip to content" which moves focus to #main on Enter;
   under prefers-reduced-motion Home, Taiwan live and the kids page must have no CSS animation running.
4. Performance budget: each page in tools/perf_budget.json is opened in a fresh tab (desktop width) and its same-origin bytes (uncompressed) must stay under budget.
Exits with 1 on any error. The pr-check workflow runs it on every pull request.
*/
const path = require('path');
const fs = require('fs');

function playwright() {
  try { return require('playwright'); } catch (e) {          // 本機：全域安裝的 Playwright · fall back to a global install
    const root = require('child_process').execSync('npm root -g').toString().trim();
    return require(path.join(root, 'playwright'));
  }
}
const { chromium } = playwright();
const args = process.argv.slice(2);
const base = (args.find(a => /^https?:/.test(a)) || 'http://localhost:8000/').replace(/\/?$/, '/');
const shotsAt = args.indexOf('--shots'), shots = shotsAt >= 0 ? args[shotsAt + 1] : null;
const ROOT = path.resolve(__dirname, '..');
const LAUNCH = { args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] };
// 外部網站（地圖圖磚、Commons 照片、即時資料備援）連不上不算網站錯誤 · unreachable external resources are not site errors
const NET = /ERR_CERT|ERR_NAME|ERR_CONNECTION|ERR_INTERNET|ERR_TIMED_OUT|net::ERR|ERR_FAILED|429|403|Failed to load resource|CORS policy/;

// axe-core：repo 的 node_modules、全域安裝或環境變數 AXE_CORE；沒有就略過 · axe-core from node_modules, a global install or AXE_CORE; optional
function axeSource() {
  const cands = [process.env.AXE_CORE, path.join(ROOT, 'node_modules/axe-core/axe.min.js')];
  try { cands.push(path.join(require('child_process').execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(), 'axe-core/axe.min.js')); } catch (e) {}
  for (const c of cands) if (c && fs.existsSync(c)) return fs.readFileSync(c, 'utf8');
  return null;
}
const AXE = axeSource();
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'];
const LIGHT = ['#/', '#/live', '#/learn', '#/status', '#/lab/level?n=1&lv=jh'];                      // 淺色模式也查（對比）· checked in light mode too
async function axeCheck(page, label) {
  if (!AXE) return [];
  if (!await page.evaluate(() => !!window.axe)) await page.addScriptTag({ content: AXE });
  const v = await page.evaluate(async tags => {
    const r = await axe.run(document, { runOnly: { type: 'tag', values: tags } });
    return r.violations.map(x => `${x.impact} ${x.id} ×${x.nodes.length}: ${x.help} (${x.nodes[0].target.join(' ')})`);
  }, AXE_TAGS);
  return v.map(x => 'axe' + (label ? ' ' + label : '') + ': ' + x);
}
const BUDGET = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/perf_budget.json'), 'utf8'));

// [路由, 等待毫秒, 檢查（在頁面裡執行，回傳錯誤字串或空字串）]
const ROUTES = [
  ['#/', 3500, async () => {
    // 首頁：過去 7 天的出力曲線、頁尾四組來源連結 · home: 7-day curve and the four footer source groups
    // 曲線，或排程中斷後「重新累積中」的說明（資料不足不算網站錯誤） · the curve, or the rebuilding note after a sampling gap
    if (!document.querySelector('#hh-7d svg .ln') && !document.querySelector('#hh-7d:not([hidden]) .c7wait')) return 'home: no 7-day output curve';
    // 今天的風（由資料算出的大標）、三種分享圖卡、淺色模式切換 · today's headline, the three share-card formats, the light-mode toggle
    if (!document.querySelector('#hh-today .tmain')) return 'home: no today headline';
    if (!document.getElementById('nearbtn') || !document.getElementById('nearbox').hidden) return 'home: wind-near-me button missing or opened without a press';
    // 本週風電回顧：兩週長條、重點與方形週報圖卡 · the weekly recap: bars, highlights and the square weekly card
    if (document.getElementById('hweek').hidden || document.querySelectorAll('#hweek .wkbars .wkc').length !== 7 || !document.querySelector('#hweek .wkchips li')) return 'home: weekly recap missing';
    const wk = await WW.weekCard(); if (wk.width !== 1080 || wk.height !== 1080) return 'weekly card size ' + wk.width;
    for (const [f, w, h] of [['square', 1080, 1080], ['wide', 1200, 630], ['story', 1080, 1920]]) {
      const cv = WW.drawTodayCard(f, null, []); if (cv.width !== w || cv.height !== h) return 'share card ' + f + ': ' + cv.width + '×' + cv.height;
    }
    const tb = document.getElementById('themebtn'); tb.click();
    const lt = document.documentElement.dataset.theme === 'light' && getComputedStyle(document.body).color === 'rgb(13, 27, 46)'; tb.click();
    if (!lt || document.documentElement.dataset.theme) return 'light mode toggle';
    const g = [...document.querySelectorAll('.sitefoot .fsrc dt a')].map(a => a.getAttribute('href'));
    return g.length === 4 && g.every(h => /^#\/learn\/sources\?s=/.test(h)) ? '' : 'footer: source groups ' + g.join(' ');
  }],
  ['#/live', 4000, async () => {
    // 儀表精簡檢視：此刻在發電最多 8 張卡、沒出力的收成名稱；切到全部卡片要等於全部風場 · compact view vs the all-cards view
    const q = s => document.querySelectorAll('#groups ' + s).length, tg = document.querySelector('#groups .fulltoggle');
    if (!q('.fcard') && !q('.fchip')) return 'dashboard: no farms';
    // 「可供家戶」卡片點一下換一種東西比，五種輪一圈回到家戶 · the conversion card cycles through five comparisons
    const cv = () => document.querySelector('#lv-conv .ik') && document.querySelector('#lv-conv .ik').textContent, seen = new Set([cv()]);
    for (let i = 0; i < 5; i++) { document.getElementById('lv-conv').click(); seen.add(cv()); }
    if (seen.size !== 5) return 'conversion card: ' + seen.size + ' distinct comparisons';
    if (tg) {                                             // 風場不多時直接列全部卡片 · few farms: all cards already
      if (q('.genhead:not(.off) + .fgrid .fcard') > 8) return 'dashboard: more than 8 cards in the compact view';
      const mb = document.querySelector('#groups .genmore .fulltoggle'), more = mb ? parseInt(mb.textContent.match(/\d+/)[0], 10) : 0;
      const shown = q('.fcard') + q('.fchip');
      tg.click(); const n = q('.fcard'); document.querySelector('#groups .fulltoggle').click();
      if (n !== shown + more) return `dashboard: all-cards view has ${n} cards, expected ${shown + more}`;
    }
    // 篩選寫進網址並記住，「恢復預設」清掉 · filters go into the URL and storage; Reset clears them
    const wait = ms => new Promise(r => setTimeout(r, ms));
    document.querySelector('#filt .chip[data-f=offshore]').click();
    if (!/[?&]type=offshore/.test(location.hash) || !/"offshore"/.test(localStorage.getItem('wf_live_view') || '')) return 'dashboard: filter not in the URL or storage: ' + location.hash;
    document.getElementById('tbreset').click();
    if (location.hash !== '#/live') return 'dashboard: Reset left ' + location.hash;
    // 詳情：下一座、返回鍵只關掉詳情 · drawer: next farm, and Back closes only the drawer
    document.querySelector('#groups [data-id]').click(); await wait(500);
    const n0 = document.getElementById('dname').textContent;
    if (!(history.state && history.state.wwLayer === 'ldrawer')) return 'drawer: no history entry for Back';
    document.getElementById('dnext').click();
    if (document.getElementById('dname').textContent === n0 || !/[?&]farm=/.test(location.hash)) return 'drawer: next farm did not open';
    history.back(); await wait(700);
    if (document.getElementById('drawer').classList.contains('is-on') || document.body.dataset.page !== 'live' || location.hash !== '#/live') return 'drawer: Back did not close it on the page: ' + location.hash;
    return '';
  }],
  ['#/live/wall', 3500],
  ['#/live/charts', 4000],
  ['#/live/charts?mode=grid', 5000, async () => {
    // 電力供需每日趨勢：三張圖都畫出來、卡片的數字與資料檔一致、切換期間後列數跟著變 · the supply-and-demand trend: three charts, cards agree with the file, the period chips work
    const pause = ms => new Promise(r => setTimeout(r, ms));
    const J = await WW.getLiveJSON('./' + WW.DATA.gridDaily), ks = Object.keys(J.days).sort(), last = ks[ks.length - 1];
    for (let i = 0; i < 20 && document.querySelectorAll('#chartwrap .fig svg').length < 3; i++) await pause(250);
    const figs = document.querySelectorAll('#chartwrap .fig svg').length;
    if (figs !== 3) return 'grid: expected 3 charts, got ' + figs;
    if (!document.querySelector('#chartmode button[data-c="grid"].is-on')) return 'grid: the mode button is not on';
    const cards = [...document.querySelectorAll('#chartwrap .histcard')].map(c => c.textContent);
    if (cards.length !== 4) return 'grid: expected 4 cards, got ' + cards.length;
    if (!cards[0].includes(J.days[last][3].toFixed(1))) return 'grid: the latest card does not show ' + J.days[last][3] + ': ' + cards[0];
    const note = document.getElementById('chartnote').textContent;
    if (!note.includes(J.meta.last) || !note.includes('19995')) return 'grid: the source line lacks the dataset or the last day: ' + note;
    const rowsOf = () => document.querySelectorAll('#gridpct tbody tr').length;
    const n90 = rowsOf();
    document.querySelector('#chartwrap .histchips button[data-n="0"]').click(); await pause(400);
    if (rowsOf() !== ks.length || n90 >= ks.length || n90 > 90) return 'grid: period chips: 90 days ' + n90 + ', all ' + rowsOf() + ' of ' + ks.length;
    if (!document.querySelector('#chartwrap .gridnote') || !/最低|Tightest/.test(cards[1])) return 'grid: the reading note or the cards are missing';
    return '';
  }],
  ['#/live/map', 4000, () => {
    // 衛星地圖，或地圖元件載不到時的離線簡圖 · Leaflet map, or the offline sketch when it cannot load
    return document.querySelector('#map.leaflet-container') || document.querySelectorAll('#map .fbdot').length ? '' : 'map: neither the map nor the offline sketch';
  }],
  ['#/global', 15000, async () => {
    if (!document.querySelector('canvas')) return 'globe: no canvas';
    // 第一次沒帶參數：四張任務卡，點「探索」關掉並開始播放 · first-visit task cards
    const w = document.querySelector('#g-welcome');
    if (!w || w.hidden || w.querySelectorAll('.wcard').length !== 4) return 'welcome: task cards missing';
    w.querySelector('.wcard[data-k=explore]').click();
    if (!w.hidden || !WW.globe.api().S.playing) return 'welcome: explore card did not close the cards and start playing';
    // 返回鍵先關掉自己打開的資訊卡 · Back closes a card the user opened
    const A = WW.globe.api(), card = document.querySelector('#g-infoCard');
    A.selectFarm(A.D.farms.find(f => f.iso === 'DNK' && !f.pipe)); await new Promise(r => setTimeout(r, 400));
    if (!card.classList.contains('show') || !(history.state && history.state.wwLayer === 'g-infoCard')) return 'card: no history entry for Back';
    history.back(); await new Promise(r => setTimeout(r, 800));
    if (card.classList.contains('show') || document.body.dataset.page !== 'global') return 'card: Back did not close it on the page';
    // 地圖按鈕、統一搜尋與 ? 快捷鍵說明 · map buttons, unified search and the ? list
    const nav = document.getElementById('g-nav'), pause = ms => new Promise(r => setTimeout(r, ms));
    if (!nav || !nav.offsetWidth || nav.querySelectorAll('button[aria-label]').length !== 4) return 'globe: map buttons missing or unnamed';
    const a0 = A.curAlt(); document.getElementById('g-zIn').click(); await pause(900);
    if (!(A.curAlt() < a0 * 0.8)) return 'globe: the zoom-in button did not zoom: ' + a0.toFixed(1) + ' -> ' + A.curAlt().toFixed(1);
    document.getElementById('g-btnSearch').click(); await pause(200);
    const qs = document.getElementById('g-qs');
    if (document.getElementById('g-pSearch').hidden || document.activeElement !== qs) return 'search: the panel did not open with the box focused';
    qs.value = 'Horns Rev'; qs.dispatchEvent(new Event('input')); await pause(300);
    if (!/Horns Rev/.test([...document.querySelectorAll('#g-qsList .qso')].map(o => o.textContent).join('|'))) return 'search: Horns Rev is not among the results';
    qs.value = 'Denmark'; qs.dispatchEvent(new Event('input'));
    qs.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await pause(600);
    if (A.S.region !== 'DNK' || !document.getElementById('g-pSearch').hidden) return 'search: Enter on a country did not focus it: ' + A.S.region;
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true }));
    const keys = document.getElementById('g-keys');
    if (keys.hidden || keys.querySelectorAll('kbd').length < 6) return 'globe: ? did not show the shortcut list';
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    if (!keys.hidden) return 'globe: Esc did not close the shortcut list';
    if (innerWidth > 640) return '';
    // 手機：底部抽屜三段高度（把手列／半開／全開），半開時側欄看得到 · phone drawer heights
    const d = document.querySelector('#g-drawer'); if (!d) return 'phone: no drawer';
    const H = document.querySelector('#g-stage').clientHeight, hs = [];
    for (const h of [0, 1, 2]) { WW.globe.api().drawerSet(h); await new Promise(r => setTimeout(r, 400)); hs.push(d.clientHeight / H); }
    if (!(hs[0] < 0.25 && hs[1] > 0.4 && hs[1] < 0.65 && hs[2] > 0.8)) return 'phone drawer heights: ' + hs.map(x => x.toFixed(2)).join(' / ');
    const pn = document.querySelector('#g-msPanel'); if (!pn || !pn.offsetHeight) return 'phone drawer: panel not visible when open';
    WW.globe.api().drawerSet(0);
    return '';
  }],
  ['#/global?r=TWN&y=1990', 15000, async () => {
    // 還沒有風電的年份：概況要說明並給「看最新年份」，排名寫「—」，港口不該出現（港口跟著時間軸）· a year before the country had wind power
    const A = WW.globe.api(), pause = ms => new Promise(r => setTimeout(r, ms)), card = document.querySelector('#g-infoCard');
    const Y0 = A.D.years[0], Y1 = A.D.years[A.D.years.length - 1];          // 時間軸的頭尾年份由資料決定 · first and latest year come from the data
    const ports = () => [...document.querySelectorAll('#g-ports .pmk')].filter(e => e.style.display !== 'none').length;
    const hint = document.querySelector('#g-profBody .yrhint');
    if (!hint || !hint.querySelector('button')) return 'profile: no hint for a year before the country had wind power';
    if (/#\d/.test(document.querySelector('#g-profBody').innerText.split('\n').slice(0, 14).join(' '))) return 'profile: a rank is shown at 0 MW';
    if (ports()) return 'ports: ' + ports() + ' port markers shown in 1990';
    hint.querySelector('button').click(); await pause(1500);
    if (A.S.year < Y1 || document.querySelector('#g-profBody .yrhint')) return 'profile: the hint button did not go to the latest year';
    if (!ports()) return 'ports: none shown at the latest year';
    // 沒選任務卡就關掉：1980 年停著時跳到最新年份 · closing the start cards without a choice leaves a paused 1980 for the latest year
    A.S.year = Y0; A.welcomeShow(); await pause(200);
    const w = document.querySelector('#g-welcome'); if (!w || w.hidden) return 'welcome: the cards did not reopen';
    w.querySelector('.wskip').click(); await pause(300);
    if (!w.hidden || A.S.year < Y1) return 'welcome: skipping the cards left the timeline on ' + A.S.year;
    // 風場清單：已建成的排前面、規劃中接在分隔線後，標題分開計數 · built farms first, pipeline after a divider, separate counts
    document.getElementById('g-tabFarms').click(); await pause(900);
    const rows = [...document.querySelectorAll('#g-farmList .fres .msItem')], div = document.querySelector('#g-farmList .fres .fsdiv');
    if (rows.length < 10 || rows[0].classList.contains('pipe')) return 'farm list: the first row is a pipeline project';
    if (!div || !document.querySelector('#g-farmList .fshead .fstopipe')) return 'farm list: no pipeline divider or "pipeline only" link';
    if (rows.some(r => r.classList.contains('pipe') && (r.compareDocumentPosition(div) & Node.DOCUMENT_POSITION_FOLLOWING))) return 'farm list: a pipeline row sits above the divider';
    // 從清單開卡：上一筆／下一筆（按鈕與 [ ] 鍵），關卡片後收起 · the list stepper on the card
    const nav = card.querySelector('.cnav'), pos = () => (nav.hidden ? 'hidden' : (nav.querySelector('.cnl').textContent.match(/(\d+) \/ \d+/) || [])[1]);
    const key = k => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
    rows[1].click(); await pause(500); const p1 = pos();
    nav.querySelector('.cnn').click(); await pause(500); const p2 = pos();
    key(']'); await pause(500); const p3 = pos(); key('['); await pause(500); const p4 = pos();
    if ([p1, p2, p3, p4].join() !== '2,3,4,3') return 'card stepper: positions ' + [p1, p2, p3, p4].join();
    card.querySelector('.gx').click(); await pause(300);
    if (!nav.hidden) return 'card stepper: still shown after the card closed';
    A.selectFarm(A.D.farms.find(f => f.iso === 'TWN' && !f.pipe)); await pause(400);
    if (!nav.hidden) return 'card stepper: shown for a card that was not opened from a list';
    card.querySelector('.gx').click();
    // 維基百科條目比對寧可少配 · conservative Wikipedia matching
    const W = { extract: 'is an offshore wind farm' }, off = { kind: 'farm', f: { type: 'offshore' } }, on = { kind: 'farm', f: { type: 'onshore' } };
    const bad = [['福爾摩沙4號', { title: '福爾摩沙高速公路', extract: '' }, off, false], ['海龍離岸風場', { title: '海龍離岸風電二氧化碳外洩事故', extract: '離岸風電' }, off, false],
      ['Formosa 2', { title: 'Formosa 1 Offshore Wind Farm', ...W }, off, false], ['Formosa 1 Phase 2', { title: 'Formosa 1 Offshore Wind Farm', ...W }, off, true],
      ['Hornsea 2', { title: 'Hornsea Wind Farm', ...W }, off, true], ["Taichung (Da'an/Dajia)", { title: 'Taichung Power Plant', extract: 'is a coal-fired power plant' }, on, false],
      ['中能離岸風場', { title: '中能離岸風力發電場', extract: '離岸風力發電' }, off, true], ['Thanet', { title: 'Thanet Offshore Wind Farm', ...W }, on, false],
      // 字要整個相同（wind 不配 Goldwind）；公司或製造商的條目不算 · whole words only, and no company articles
      ['Dabancheng wind farm, Xinjiang', { title: 'Goldwind', extract: 'Goldwind wind turbines' }, on, false], ['Horns Rev 1', { title: 'Hornsea Wind Farm', ...W }, off, false],
      ['Enercon E-126, Emden', { title: 'Enercon', extract: 'Enercon GmbH is a wind turbine manufacturer based in Aurich.' }, on, false],
      ['Enercon E-126, Emden', { title: 'Enercon E-126', extract: 'The Enercon E-126 is an onshore wind turbine model manufactured by the German company Enercon.' }, on, true],
      // 風電要寫在標題或第一句：沙洲的條目後面才提到風場，不算 · wind power must be in the title or the first sentence
      ['Horns Rev 1', { title: 'Horns Rev', extract: 'Horns Rev is a shallow sandy reef in the North Sea. It was marked by a lightship. The Horns Rev Offshore Wind Farm stands on it.' }, off, false],
      ['Horns Rev 1', { title: 'Horns Rev Offshore Wind Farm', extract: 'Horns Rev is an offshore wind farm in Danish waters.' }, off, true]]
      .filter(([q, pg, it, want]) => A.wikiPageOk(q, pg, it) !== want).map(c => c[0] + ' → ' + c[1].title);
    if (bad.length) return 'wikipedia matching: wrong verdict for ' + bad.join(', ');
    // 幾個條目都通過時取最具體的 · the most specific passing article wins
    if (!(A.wikiScore('Enercon E-126, Emden', 'Enercon E-126') > A.wikiScore('Enercon E-126, Emden', 'Enercon') && A.wikiScore('Muppandal wind farm', 'Muppandal Wind Farm') > A.wikiScore('Muppandal wind farm', 'Muppandal'))) return 'wikipedia matching: the more specific article does not score higher';
    return '';
  }],
  ['#/global?f=Sweetwater', 15000, async () => {
    const c = document.querySelector('#g-infoCard');
    if (!(c && c.classList.contains('show') && c.innerText.trim().length > 50)) return 'farm card did not open';
    // 風機有多大：USWTDB 有輪轂高度與葉輪直徑，卡片要有三張比較卡與足球場圖 · the scale panel from USWTDB hub height and rotor
    if (document.getElementById('g-btnNear').hidden) return 'globe: Near me button hidden';
    if (c.querySelectorAll('details.fscale .sctile').length !== 3 || !c.querySelector('details.fscale svg.scfig .scr')) return 'farm card: no turbine scale panel';
    if (innerWidth <= 640) { const d = document.querySelector('#g-drawer'); if (!d || !d.classList.contains('dh1')) return 'phone: the card did not open the drawer half way'; }
    // 實景視角的入口在名稱正下方：卡片不必捲動就看得到（原本在最底下的動作列）· the way into the sea-level view sits right under the name, visible without scrolling the card
    { const b = c.querySelector('.fscene'), h = c.querySelector('h3'); if (!b || !h) return 'farm card: no sea-level view button';
      const r = b.getBoundingClientRect(), cr = c.getBoundingClientRect();
      if (c.scrollTop !== 0 || r.top < h.getBoundingClientRect().bottom - 1 || r.bottom > Math.min(cr.bottom, innerHeight) || r.width < 80 || c.querySelector('.factions .fscene')) return 'farm card: the sea-level view button is not under the name (' + Math.round(r.top) + '–' + Math.round(r.bottom) + ' in a card ending at ' + Math.round(cr.bottom) + ')'; }
    // 手機工具列一行放得下（範圍、🔍、📍、圖層、⋯）· the phone toolbar fits on one row
    if (innerWidth <= 640 && document.getElementById('g-top').offsetHeight > 50) return 'phone: the globe toolbar wraps to a second row';
    // 近看的風場外圈要平躺在地面上（2026-12 曾因一行程式被併進註解而立起來，畫面多出兩條直線）· the close-up ring must lie flat
    for (const g of WW.globe.api().clusters.values()) {
      const r = g.userData.ring; if (!r) continue; r.geometry.computeBoundingBox(); const b = r.geometry.boundingBox;
      if (b.max.y - b.min.y > 1e-6) return 'farm close-up: the outer ring stands upright';
    }
    // 存成圖片：地圖下方加出處，近景用 USWTDB 的機位時要標示 · save as image: footer credits, USWTDB named for its turbine positions
    const shot = await WW.globe.api().shot();
    if (!shot || shot.width < 300 || shot.height <= document.getElementById('g-gl').height) return 'save as image: no image or no footer';
    if (!/Natural Earth/.test(WW.globe.api().shotCredits()) || !/USWTDB/.test(WW.globe.api().shotCredits())) return 'save as image: credits incomplete: ' + WW.globe.api().shotCredits();
    // 暫停時地球上只畫形狀：事件標題與里程碑名不出現 · shapes only while paused
    const shown = [...document.querySelectorAll('#g-labels .lbl.ev, #g-labels .lbl.ms')].filter(l => l.style.display !== 'none');
    if (shown.length) return 'labels: ' + shown.length + ' event/milestone labels shown while paused';
    // 一座風場只寫一次名稱：畫成風機群之後，風場層那支代表風機（還在縮小的時候）不能再寫一次——飛進風場時曾有約 1 秒同時出現兩個。
    // 把代表風機撐住幾格重現縮小中的狀態；標籤的 _key 是「f／k＋名稱＋緯度」，去掉第一個字就是同一座風場
    // one name per farm: once a farm is drawn as a turbine cluster, its shrinking farm-layer symbol must not name it again (the name used to show twice for about
    // a second during the fly-in). The symbol is held up for a few frames to recreate that state; label keys are f/k + name + latitude
    const G = WW.globe.api(), ff = [...G.clusters.keys()].find(x => x.name === 'Sweetwater'), gi = ff ? G.FL.op.idx.get(ff) : null;
    if (ff && gi != null && G.clusters.get(ff).userData.count > 0) {
      const twice = () => { const seen = new Set(); for (const l of document.querySelectorAll('#g-labels .lbl')) { if (l.style.display === 'none' || !/^[fk]/.test(l._key || '')) continue; const id = l._key.slice(1); if (seen.has(id)) return id; seen.add(id); } return ''; };
      const f0 = G.cam().frames; let dup = '', n = 0;
      await new Promise(res => { const tick = () => { dup = dup || twice(); G.FL.op.h[gi] = 0.02; if (G.cam().frames - f0 < 6 && ++n < 240) requestAnimationFrame(tick); else res(); }; G.FL.op.h[gi] = 0.02; requestAnimationFrame(tick); });
      if (dup) return 'labels: a farm drawn as a turbine cluster is named twice (' + dup + ')';
    }
    return '';
  }],
  ['#/global?f=Wanggong&sv=1&svp=2,base,200,40', 20000, async () => {
    // 實景視角的連結帶著站點、視角與視線：打開就在第 2 站的塔底、朝向 200°、仰角 40°；塔底沒有導航盤；
    // PageDown 走到下一站（視角不變），「複製連結」用的 svp 跟著變。場景留著不關，讓接下來的 axe 檢查看得到這一層
    // the link carries stop, viewpoint and heading: it opens at the base of stop 2 facing 200° and 40° up; no pad at a tower base;
    // PageDown walks to the next stop with the same viewpoint and the svp of "Copy link" follows. The scene stays open for the axe pass that follows
    const pause = ms => new Promise(r => setTimeout(r, ms)), sc = document.getElementById('g-scene'), S = WW.scene;
    if (!sc || !S || !S.isOpen()) return 'scene link: not open';
    const v = S.view(); if (v.stop !== 2 || v.mode !== 'base' || v.heading !== 200 || v.pitch !== 40) return 'scene link: opened at ' + JSON.stringify(v);
    // 等高程載完（ok）或確定載不到（flat）；載不到時說明要寫出來 · wait until the elevation is in (ok) or known to be missing (flat), which the notes must then say
    const ground = async () => { for (let i = 0; i < 160 && S.view().ground.state === 'loading'; i++) await pause(250); const g = S.view().ground;
      if (g.state === 'loading') return 'scene terrain: still loading after 40 s';
      if (g.state === 'flat' && ![...sc.querySelectorAll('.scn-hud li')].some(l => /地形高程載不到|No terrain elevation/.test(l.textContent))) return 'scene terrain: flat ground without the notice';
      return g; };
    // 王功在海邊：高程到了要畫出海面，但陸域風機不能落在海面裡；連結指定的視線不能被地形重新對準改掉
    // Wanggong is on the coast: with elevation there is water, but no onshore turbine may stand in it; and re-aiming for the terrain must not override the heading the link set
    const g = await ground(); if (typeof g === 'string') return g;
    if (g.state === 'ok' && (!g.water || g.wetUnits !== 0 || Math.abs(g.above - 1.7) > .3)) return 'scene terrain: Wanggong should have water, no turbine in it and the eye 1.7 m up: ' + JSON.stringify(g);
    if (S.view().heading !== 200 || S.view().pitch !== 40) return 'scene terrain: the elevation changed the heading set by the link: ' + JSON.stringify(S.view());
    if (sc.querySelector('[data-v="base"]').getAttribute('aria-pressed') !== 'true' || !sc.querySelector('.sv-nav').hidden) return 'scene link: the viewpoint switch or the pad does not match the tower-base view';
    // 焦點不在任何控制項上時按 ← 與 +：場景轉頭、拉近，後面看不到的地球儀不能跟著換年份（它自己的快捷鍵是 ← → 換年份、+ − 縮放）
    // ← and + with no control focused turn and zoom the scene; the hidden globe behind must not step its year (its own shortcuts are ← → for the year and + − to zoom)
    const G = WW.globe.api(), y0 = G.S.year; if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    ['ArrowLeft', '+'].forEach(k => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })));
    await pause(200); const u = S.view();
    if (u.heading !== 188 || u.fov >= v.fov) return 'scene keys: ← and + should turn 12° and zoom in, got ' + JSON.stringify(u);
    if (G.S.year !== y0) return 'scene keys: ← reached the globe behind the scene (year ' + y0 + ' → ' + G.S.year + ')';
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true, cancelable: true }));
    for (let i = 0; i < 40 && (S.view().moving || S.view().stop !== 3); i++) await pause(150);
    const w = S.view(); if (w.stop !== 3 || w.mode !== 'base' || !/^3,base,\d+,-?\d+$/.test(w.svp)) return 'scene: PageDown should walk to stop 3 at the tower base, got ' + JSON.stringify(w);
    if (!/3／|3 of/.test(sc.querySelector('.sv-chip').textContent)) return 'scene: the position chip reads "' + sc.querySelector('.sv-chip').textContent + '"';
    return '';
  }],
  ['#/global?f=Sweetwater&sv=1', 20000, async () => {
    // 實景視角：深連結直接打開，畫面、說明、出處與街景式的操作（視角切換、小地圖、羅盤、導航盤的箭頭）都在；按箭頭走到相連的站點、切到機艙頂、按羅盤轉向正北；
    // 按「回到地球儀」後覆蓋層消失、卡片還在 · the sea-level view opens from the link with its notes, credit and street-level controls (viewpoint switch, mini-map, compass,
    // arrows on the pad); an arrow walks to a linked stop, the switch goes to the nacelle top and the compass faces north; Back removes the overlay and keeps the card
    const pause = ms => new Promise(r => setTimeout(r, ms)), sc = document.getElementById('g-scene'), S = WW.scene;
    if (!sc || !sc.querySelector('canvas')) return 'scene: overlay or canvas missing';
    if (sc.querySelectorAll('.scn-hud li').length < 3 || !/Esri/.test(sc.querySelector('.scn-cr').textContent)) return 'scene: notes or imagery credit missing';
    if (!sc.querySelector('.scn-back') || ['eye', 'base', 'nac', 'obl', 'link'].some(k => !sc.querySelector('[data-v="' + k + '"]'))) return 'scene: buttons missing';
    if (!sc.querySelector('.sv-map canvas') || !sc.querySelector('.sv-compass') || !sc.querySelector('.sv-chip').textContent) return 'scene: mini-map, compass or position chip missing';
    const st = S.stats(), v0 = S.view(); if (st.stops !== st.turbines || st.links < st.stops - 1) return 'scene: ' + st.stops + ' stops and ' + st.links + ' links for ' + st.turbines + ' turbines (every stop must be reachable)';
    const go = [...sc.querySelectorAll('.sv-nav .sv-go')]; if (!go.length || sc.querySelector('.sv-nav').hidden || go.some(b => !b.getAttribute('aria-label'))) return 'scene: no arrows on the pad at the first stop, or an arrow without a name';
    if (v0.mode !== 'eye' || !v0.links.length) return 'scene: first view is ' + JSON.stringify(v0);
    // 等高程載完（ok）或確定載不到（flat）；載不到時說明要寫出來 · wait until the elevation is in (ok) or known to be missing (flat), which the notes must then say
    const ground = async () => { for (let i = 0; i < 160 && S.view().ground.state === 'loading'; i++) await pause(250); const g = S.view().ground;
      if (g.state === 'loading') return 'scene terrain: still loading after 40 s';
      if (g.state === 'flat' && ![...sc.querySelectorAll('.scn-hud li')].some(l => /地形高程載不到|No terrain elevation/.test(l.textContent))) return 'scene terrain: flat ground without the notice';
      return g; };
    // 地形：Sweetwater 在德州高地（約 700 m），沒有海；眼睛離地 1.7 m，出處列與位置標籤都要寫出高程
    // terrain: Sweetwater sits on the Texas uplands (about 700 m) with no sea; the eye is 1.7 m above the ground, and the credit and the position chip carry the elevation
    const g0 = await ground(); if (typeof g0 === 'string') return g0;
    if (g0.state === 'ok') {
      if (g0.h0 < 300 || g0.water || Math.abs(g0.above - 1.7) > .3) return 'scene terrain: Sweetwater reads ' + JSON.stringify(g0);
      if (!/Terrain Tiles/.test(sc.querySelector('.scn-cr').textContent) || !/USGS/.test(sc.querySelector('.scn-cr').textContent)) return 'scene terrain: elevation credit missing: ' + sc.querySelector('.scn-cr').textContent;
      if (!/海拔|above sea level/.test(sc.querySelector('.sv-chip').textContent)) return 'scene terrain: the chip has no ground elevation: ' + sc.querySelector('.sv-chip').textContent;
      if (![...sc.querySelectorAll('.scn-hud li')].some(l => /U\.S\. Geological Survey/.test(l.textContent))) return 'scene terrain: the full elevation credit is not in the notes';
    }
    const cr = sc.querySelector('.scn-cr').getBoundingClientRect(), hd = sc.querySelector('.scn-hud').getBoundingClientRect();
    if (cr.width < 1 || hd.bottom > cr.top + 1 || sc.querySelector('.scn-cr').scrollWidth > sc.querySelector('.scn-cr').clientWidth + 1) return 'scene: the credit line is cut off or under the notes (credit top ' + Math.round(cr.top) + ', notes bottom ' + Math.round(hd.bottom) + ')';
    go[0].click(); for (let i = 0; i < 40 && (S.view().moving || S.view().stop === v0.stop); i++) await pause(150);
    const v1 = S.view(); if (v1.stop === v0.stop || !v0.links.includes(v1.stop) || v1.heading !== v0.heading) return 'scene: an arrow should walk to a linked stop and keep the heading: ' + JSON.stringify(v0) + ' → ' + JSON.stringify(v1);
    if (Math.abs(v1.ground.above - 1.7) > .3) return 'scene terrain: after walking the eye is ' + v1.ground.above + ' m above the ground';
    sc.querySelector('[data-v="nac"]').click(); for (let i = 0; i < 40 && (S.view().moving || S.view().mode !== 'nac'); i++) await pause(150);
    if (S.view().mode !== 'nac' || !/機艙頂|nacelle/i.test(sc.querySelector('.sv-chip').textContent) || !sc.querySelector('.sv-nav').hidden) return 'scene: nacelle-top view not reached (' + JSON.stringify(S.view()) + ')';
    // 風機與天空：幾百部風機用實例化畫出（一格只有十來次繪製呼叫），離鏡頭遠的用簡化幾何、近的用細緻幾何；影子貼圖有開；
    // 機艙頂的眼睛在輪轂高上方幾公尺（跟著機艙的大小）；說明要寫出外形、影子與太陽的位置是示意
    // turbines and sky: hundreds of turbines are instanced (a dozen draw calls a frame), simplified far from the camera and detailed near it; the shadow map is on;
    // the eye on the nacelle is a few metres above hub height (it follows the nacelle's size); the notes say the shape, the shadows and the sun's position are illustrative
    { for (let i = 0; i < 40 && !(S.view().draw.calls > 0 && S.view().draw.near > 0); i++) await pause(150);
      const d = S.view().draw, hub = WW.globe.api().sceneDims(S.farm()).hub, up = S.view().ground.above;
      if (d.units !== st.turbines + st.neighbourTurbines || d.calls > 24 || d.near < 1 || d.near >= d.units || !(d.shadow >= 1024)) return 'scene turbines: instancing, level of detail or shadows are off: ' + JSON.stringify(d) + ' for ' + st.turbines + ' turbines';
      if (g0.state === 'ok' && !(up > hub + 1.5 && up < hub + 8)) return 'scene turbines: the eye on the nacelle is ' + up + ' m above the ground for a hub height of ' + hub + ' m';
      if (![...sc.querySelectorAll('.scn-hud li')].some(l => /影子.*示意|shadows are illustrative/.test(l.textContent))) return 'scene: the notes do not say that the shape, the sun and the shadows are illustrative'; }
    sc.querySelector('.sv-compass').click(); for (let i = 0; i < 20 && (S.view().moving || S.view().heading !== 0); i++) await pause(100);
    if (S.view().heading !== 0) return 'scene: the compass should face north, heading is ' + S.view().heading;
    sc.querySelector('.scn-back').click();
    if (document.getElementById('g-scene')) return 'scene: overlay still present after Back';
    if (!document.querySelector('#g-infoCard').classList.contains('show')) return 'scene: the farm card was lost on Back';
    return '';
  }],
  ['#/global?f=Formosa%201%20Phase%202&sv=1', 20000, async () => {
    // 相鄰風場一起畫：海洋二期 10 km 內有海能與竹南，淡色風機與說明都要有 · neighbours within 10 km drawn in a paler colour and named in the notes
    const st = WW.scene && WW.scene.stats(); if (!st) return 'scene: not open';
    if (st.neighbours < 1 || st.neighbourTurbines < 1) return 'scene: no neighbouring farms drawn (' + JSON.stringify(st) + ')';
    if (![...document.querySelectorAll('#g-scene .scn-hud li')].some(l => /淡色|Pale/.test(l.textContent))) return 'scene: neighbour note missing';
    // 海面：高程到了，離岸風機都要在畫出的海面上、甲板離水面 5 m；載不到時退回 Natural Earth 海岸線，海面還是要有
    // water: with elevation every offshore turbine stands in drawn water and the deck is 5 m up; without it the Natural Earth fallback must still show water
    { const S = WW.scene, sc = document.getElementById('g-scene'), pause = ms => new Promise(r => setTimeout(r, ms));
    // 等高程載完（ok）或確定載不到（flat）；載不到時說明要寫出來 · wait until the elevation is in (ok) or known to be missing (flat), which the notes must then say
      const ground = async () => { for (let i = 0; i < 160 && S.view().ground.state === 'loading'; i++) await pause(250); const g = S.view().ground;
        if (g.state === 'loading') return 'scene terrain: still loading after 40 s';
        if (g.state === 'flat' && ![...sc.querySelectorAll('.scn-hud li')].some(l => /地形高程載不到|No terrain elevation/.test(l.textContent))) return 'scene terrain: flat ground without the notice';
        return g; };
      const g = await ground(); if (typeof g === 'string') return g;
      if (!g.water || Math.abs(g.above - 5) > .3 || (g.state === 'ok' && (g.h0 !== 0 || g.wetUnits < st.turbines))) return 'scene water: Formosa 1 Phase 2 reads ' + JSON.stringify(g) + ' for ' + st.turbines + ' turbines'; }
    document.querySelector('#g-scene .scn-back').click(); if (document.getElementById('g-scene')) return 'scene: still open after Back';
    // 只查到葉輪直徑的風場：查證過的葉輪直徑照用，只有輪轂高度是估計，說明各自標示（以前缺一項就兩項都換成估計）。風場從資料挑，沒有這種風場就略過
    // a farm with only a rotor diameter on file keeps the checked rotor; only the hub is an estimate and the note says so for each (a missing value used to turn
    // both into estimates). The farm is picked from the data; skipped when no such farm is left
    const A = WW.globe.api(), pause = ms => new Promise(r => setTimeout(r, ms));
    const part = A.D.farms.find(f => f.iso === 'TWN' && !f.pipe && !f.end && f.fd && f.fd.r && (f.fd.h == null || f.fd.hk === 'tower') && (d => d.estHub && !d.estRotor)(A.sceneDims(f)));
    if (!part) return '';
    const dm = A.sceneDims(part);
    if (dm.est || dm.rotor !== part.fd.r || !dm.srcRotor) return 'scene dims: ' + part.name + ' has rotor ' + part.fd.r + ' m on file but the scene uses ' + JSON.stringify(dm);
    location.hash = '#/global?f=' + encodeURIComponent(part.name) + '&sv=1';
    for (let i = 0; i < 80 && !document.querySelector('#g-scene .scn-hud li'); i++) await pause(250);
    const li = [...document.querySelectorAll('#g-scene .scn-hud li')].map(l => l.textContent).find(t => t.includes(Math.round(dm.rotor) + ' m')) || '';
    const bk = document.querySelector('#g-scene .scn-back'); if (bk) bk.click();
    return /估計|estimate/.test(li) && li.includes(Math.round(dm.hub) + ' m') && li.includes(dm.srcRotor) && !/尺寸為估計|Dimensions estimated/.test(li) ? '' : 'scene dims: the note for ' + part.name + ' (rotor on file, no hub) reads "' + li + '"';
  }],
  ['#/global?out=USA.cf', 15000, () => {
    const n = document.querySelectorAll('.gana .oout .orow').length;
    return n > 10 ? '' : 'Output dialog: ' + n + ' rows';
  }],
  ['#/global?out=AUS.cf', 15000, () => {
    const n = document.querySelectorAll('.gana .oout .orow').length;
    return n > 10 ? '' : 'Output dialog (Australia): ' + n + ' rows';
  }],
  ['#/global?out=GBR.cf', 15000, () => {
    // 英國（Elexon）：要有排名，授權標示要從資料檔讀出來 · Great Britain: rows, and the BMRS credit read from the data file
    const n = document.querySelectorAll('.gana .oout .orow').length;
    if (n <= 10) return 'Output dialog (Great Britain): ' + n + ' rows';
    return /Contains BMRS data © Elexon Limited/.test(document.querySelector('.gana .oout').textContent) ? '' : 'Output dialog (Great Britain): BMRS credit missing';
  }],
  ['#/global?r=TWN&zones=1', 15000, () => {
    const l = document.querySelector('#g-zoneLegend');
    return l && !l.hidden ? '' : 'sea zones: legend missing';
  }],
  ['#/global?live=1', 15000, () => {
    const l = document.querySelector('#g-cvgLegend');
    return l && !l.hidden && l.querySelector('.cvsw.full') ? '' : 'live data coverage: legend missing';
  }],
  ['#/global?cmp=TWN,DNK,DEU&y=2024', 15000, () => {
    const n = document.querySelectorAll('.gana .ocmp .cmptab tbody tr').length;
    return n >= 10 ? '' : 'country comparison: ' + n + ' rows';
  }],
  ['#/global?mk=WORLD&mkt=off', 15000, () => {
    const n = document.querySelectorAll('.gana .omk .mkrow').length;
    return n >= 5 ? '' : 'makers & owners: ' + n + ' rows';
  }],
  ['#/global?r=TWN&flow=1&fc=t', 15000, () => {
    const l = document.querySelector('#g-flowLegend');
    return l && !l.hidden && l.querySelector('.wbands') && l.querySelector('[data-fc="t"].on') ? '' : 'wind now (turbine wash): legend missing';
  }],
  // 地球儀配色：淺色（白天）與漫畫（v3.25–3.26）· globe colour themes: light and comic
  ['#/global?r=TWN&gt=light', 15000, () => {
    const g = document.getElementById('globe'), s = document.getElementById('g-themeSel');
    if (!(g.dataset.gt === 'light' && s && s.value === 'light')) return 'globe: light colours not applied';
    // 淺色與漫畫用幾乎均勻的光：環境光＋太陽光不超過 1.1，朝光的一側才不會曝成白色 · light and comic use almost even light: ambient + sun at most 1.1, or the lit side blows out to white
    const L = WW.globe.api().light();
    return L.amb >= 0.9 && L.amb + L.sun <= 1.1 && L.shade > 0.4 && L.shade < 0.8 ? '' : 'globe: light theme lighting ' + JSON.stringify(L);
  }],
  ['#/global?r=TWN&layer=fd&gt=comic', 15000, () => {
    const g = document.getElementById('globe');
    // 漫畫的天空底色（桌機與手機相同；手機的面板是底部抽屜，框線規則不同）· the comic sky background, the same at every width
    if (!(g.dataset.gt === 'comic' && getComputedStyle(g).backgroundColor === 'rgb(238, 247, 252)')) return 'globe: comic colours not applied';
    const L = WW.globe.api().light();          // 漫畫的山影比淺色淡 · comic shading is fainter than light
    return L.amb + L.sun <= 1.1 && L.shade > 0.2 && L.shade < 0.5 ? '' : 'globe: comic lighting ' + JSON.stringify(L);
  }],
  ['#/global?r=C:Europe&y=2026&layer=both&flow=0', 15000, async () => {
    // 洲視角：鄰近的港口與事件合成數字圈；圈上的數字＝各種類相加，併進去的記號不再另外畫；換到國家視角就回到一顆顆小點
    // continent view: nearby ports and events merge into count bubbles; the number is the sum of the kinds, merged markers are not drawn again, and a country view goes back to single dots
    // 同一個分頁走完前面各條，圖層與抽屜會留著：網址把水下基礎與「此刻的風」關掉（海域、即時資料沒寫就是關），手機再把抽屜收起來，否則圖例與抽屜蓋住大半張地圖、底下的數字圈依規則不畫
    // the tab is shared with the earlier routes, so layers and the drawer linger: the URL turns the foundation and Wind now layers off (zones and live are off when absent) and on phones the drawer is
    // folded, otherwise legends and the drawer cover most of the map and bubbles under them are, by design, not drawn
    const A = WW.globe.api(), pause = ms => new Promise(r => setTimeout(r, ms));
    const vis = sel => [...document.querySelectorAll(sel)].filter(e => e.style.display !== 'none');
    A.drawerSet(0); await pause(1500);
    let d = A.dots();
    if (!d.on || d.bubbles.length < 3) return 'count bubbles: ' + d.bubbles.length + ' in the Europe view (on=' + d.on + ')';
    const bad = d.bubbles.find(b => b.n < 2 || b.k.reduce((a, x) => a + x, 0) !== b.n || b.text !== String(b.n > 99 ? '99+' : b.n));
    if (bad) return 'count bubbles: wrong total ' + JSON.stringify(bad);
    if (d.stray) return 'count bubbles: ' + d.stray + ' merged markers are still drawn on their own';
    if (vis('#g-clus .cmk').length !== d.bubbles.length) return 'count bubbles: ' + vis('#g-clus .cmk').length + ' elements for ' + d.bubbles.length + ' bubbles';
    const el = vis('#g-clus .cmk:not(.cov)')[0] || vis('#g-clus .cmk')[0], st = getComputedStyle(el);
    if (!/conic-gradient/.test(st.backgroundImage) || parseFloat(st.borderTopWidth)) return 'count bubbles: ring not drawn (' + st.backgroundImage.slice(0, 60) + ', border ' + st.borderTopWidth + ')';
    el.dispatchEvent(new MouseEvent('mouseenter', { clientX: 300, clientY: 300 }));
    const tip = document.getElementById('g-tip').innerText; el.dispatchEvent(new MouseEvent('mouseleave'));
    if (!/\d/.test(tip) || !/港口|事故|里程碑|政策|Port|Incident|Milestone|Policy/.test(tip)) return 'count bubbles: tooltip without a breakdown: ' + tip.slice(0, 80);
    const a0 = A.curAlt(); el.click(); await pause(2500);
    if (!(A.curAlt() < a0 * 0.75)) return 'count bubbles: a click did not zoom in (' + a0.toFixed(1) + ' → ' + A.curAlt().toFixed(1) + ')';
    A.setRegion('TWN'); await pause(3000); d = A.dots();
    if (d.on || vis('#g-clus .cmk').length) return 'count bubbles: still shown in a country view';
    if (!vis('#g-ports .pmk').length) return 'count bubbles: no single port markers in the country view';
    return '';
  }],
  ['#/global?ind=share', 15000, () => {
    const l = document.querySelector('#g-indLegend');
    return l && !l.hidden && l.querySelector('.ilr') ? '' : 'indicator: legend missing';
  }],
  ['#/global?kiosk=30', 9000, async () => {
    // 展覽待機模式：隱藏站內導覽與「我附近」，約 4 秒後開始輪播並顯示提示，一碰就停；最後關掉 · exhibition idle mode
    const A = WW.globe.api(), pause = ms => new Promise(r => setTimeout(r, ms)), hint = document.getElementById('g-kiosk');
    if (!document.documentElement.classList.contains('ww-kiosk') || getComputedStyle(document.querySelector('.mainnav')).display !== 'none') return 'kiosk: site navigation not hidden';
    if (!A.kiosk().attract) A.kioskBegin();
    if (!A.kiosk().attract || hint.hidden || !A.S.playing || getComputedStyle(document.getElementById('g-top')).visibility !== 'hidden') return 'kiosk: the loop did not start: ' + JSON.stringify(A.kiosk());
    window.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    if (A.kiosk().attract || !hint.hidden || getComputedStyle(document.getElementById('g-top')).visibility === 'hidden') return 'kiosk: input did not stop the loop';
    A.kioskSet('0'); await pause(100);
    if (document.documentElement.classList.contains('ww-kiosk') || A.kiosk().on) return 'kiosk: kiosk=0 did not turn it off';
    A.S.lastInput = performance.now(); return '';
  }],
  ['#/global?night=1', 6000, async () => {
    // 晨昏線與夜間燈光：網址打開、圖例與出處寫明 Black Marble、燈光圖載入、夜側漸亮；網址不改瀏覽器記住的選擇 · day/night and city lights
    const A = WW.globe.api(), pause = ms => new Promise(r => setTimeout(r, ms)), lg = document.getElementById('g-nightLegend');
    if (!A.night) return 'night: no api';
    for (let i = 0; i < 30 && !A.night().lights; i++) await pause(200);
    const n = A.night();
    if (!n.on || !n.lights || !(n.k > 0.5) || !n.sun || Math.abs(n.sun.lat) > 23.5) return 'night: not on or lights missing: ' + JSON.stringify(n);
    if (lg.hidden || !/Black Marble/.test(lg.textContent) || !/Black Marble/.test(document.getElementById('g-attr').textContent)) return 'night: legend or credit missing';
    if (WW.store.get('ww_globe_night', '0') === '1') return 'night: the URL parameter was stored';
    A.setNight(false, true); await pause(1500);
    if (A.night().on || !lg.hidden || A.night().k !== 0) return 'night: did not turn off';
    // 播放時的成長效果：1991 年要有漣漪與 Vindeby 字幕 · growth effects: ripples and the Vindeby caption in 1991
    if (A.S.region !== 'WORLD') A.setRegion('WORLD');
    A.S.year = 1990.97; A.S.speed = 0.25; if (!A.S.playing) document.getElementById('g-play').click();
    await pause(700);
    const g = A.grow(); if (A.S.playing) document.getElementById('g-play').click();
    if (!/Vindeby/.test(g.cap) || (!matchMedia('(prefers-reduced-motion: reduce)').matches && !(g.ripples > 0))) return 'growth: ' + JSON.stringify(g);
    return '';
  }],
  ['#/global?r=DNK&y=2010.5&v=split', 12000, async () => {
    // 畫面上的數字一律是所示年份的年底值：時間軸停在年中（2010.5）時，左上角、概況與長條上丹麥的數字都要等於資料檔的 2010 年底累計，
    // 不是 2010 與 2011 之間的內插值（以前左上角與長條是內插值、概況是年底值，同一個年份寫出兩個數字）
    // every figure on screen is the year-end value of the year shown: with the timeline paused in mid-2010 the corner, the profile and Denmark's bar must all
    // equal the data's 2010 year-end total, not a value interpolated towards 2011 (the corner and the bars used to interpolate while the profile did not)
    const A = WW.globe.api(), D = A.D, pause = ms => new Promise(r => setTimeout(r, ms)), num = s => { const m = String(s || '').replace(/,/g, '').match(/\d+(\.\d+)?/); return m ? +m[0] : NaN; };
    const c = D.countries.find(x => x.iso === 'DNK'), yi = 2010 - D.years[0], want = c.on[yi] + c.off[yi];
    if (Math.abs(c.on[yi + 1] + c.off[yi + 1] - want) < 2) return 'year-end figures: Denmark no longer changes between 2010 and 2011 in the data, so this check proves nothing — pick another year';
    if (A.S.year !== 2010.5) return 'year-end figures: the timeline is at ' + A.S.year + ', not 2010.5';
    // 同一個分頁走完所有路由，網址沒寫的選項會沿用前一條的：前面的 layer=fd 把「顯示」留在水下基礎（長條只算離岸、左上角不寫「當年新增」），先用選單換回「陸域＋離岸」
    // every route runs in the same tab and options a URL leaves out carry over: the earlier layer=fd route leaves "Show" on foundations (bars count offshore only and the
    // corner drops "Added this year"), so switch back to onshore + offshore through the menu first
    const frames = async n => { const f0 = A.cam().frames; for (let t = 0; t < 60 && A.cam().frames < f0 + n; t++) await pause(50); };      // 等地球儀畫過 n 格（左上角每一格更新；最多等 3 秒）· wait for n rendered frames (the corner updates every frame; 3 s at most)
    const ls = document.getElementById('g-layerSel'); if (ls.value !== 'both') { ls.value = 'both'; ls.dispatchEvent(new Event('change')); await frames(2); }
    const tp = document.getElementById('g-tabProf'); if (!tp.classList.contains('active')) { tp.click(); await pause(400); }      // 前面的路由可能停在「清單」分頁 · an earlier route may have left the list tab open
    const hud = num(document.querySelector('#g-worldStat b').textContent), big = document.querySelector('#g-profBody:not([hidden]) .big'), bar = document.querySelector('#g-bars .brow.sel .val');
    if (!(Math.abs(hud - want) <= 0.5)) return 'year-end figures: the corner shows ' + hud + ' MW in mid-2010; the 2010 year-end in the data is ' + want;
    if (!big || !(Math.abs(num(big.childNodes[0].nodeValue) - want) <= 0.5)) return 'year-end figures: the profile shows ' + (big && big.textContent) + ', the data ' + want;
    if (!bar || !(Math.abs(num(bar.textContent) - want) <= 0.5)) return 'year-end figures: Denmark\'s bar shows ' + (bar && bar.textContent) + ', the data ' + want;
    // 風場層那一行與概況的「營運中風場」是同一個口徑（2010 年底前已商轉、還沒除役）· the farm-layer line and the profile row share one basis
    const op = D.farms.filter(f => f.iso === 'DNK' && !f.pipe && f.year <= 2010 && !(f.end && f.end <= 2010)).length, line = [...document.querySelectorAll('#g-worldStat > div')].map(d => d.textContent).find(t => /\d+ \/ \d+|\d+ of \d+/.test(t)) || '';
    if (num(line.replace(/^[^\d]*/, '')) !== op) return 'year-end figures: the farm-layer line says "' + line + '"; ' + op + ' Danish farms were operating at the end of 2010';
    // 分割檢視、面板貼齊右緣時，地圖底下的出處列要是橫排（最多兩行）、不壓到操作提示——3.32.0 把寬度寫死成「地圖寬 − 880 px」，分割檢視裡變成一個字寬的直排
    // in the split view with the panel docked, the attribution under the map must run horizontally (two lines at most) and clear of the hint; 3.32.0 hard-coded its
    // width as "map width − 880 px", which made it a one-character-wide column there
    const at = document.getElementById('g-attr'), hint = document.getElementById('g-hint');
    if (innerWidth > 900 && at.parentNode.id === 'g-mapPane') {
      const ab = at.getBoundingClientRect(), hb = hint.getBoundingClientRect(), hv = getComputedStyle(hint).visibility !== 'hidden' && hb.width > 0;
      if (ab.width < 200 || ab.height > 40) return 'attribution: squeezed into ' + Math.round(ab.width) + '×' + Math.round(ab.height) + ' px in the split view';
      if (hv && ab.left < hb.right - 1 && hb.left < ab.right - 1 && ab.top < hb.bottom - 1 && hb.top < ab.bottom - 1) return 'attribution: overlaps the hint line';
    }
    // 「當年新增」跟著播放速度：每秒 4 年（一年只有 0.25 秒）不數，直接寫出完整數字——以前固定數 0.7 秒，還沒數完就換年
    // "Added this year" follows the speed: at 4 years a second it shows the full figure at once (it used to count for a fixed 0.7 s and never got there)
    A.setRegion('WORLD'); A.S.speed = 4; A.S.year = 1995; if (!A.S.playing) document.getElementById('g-play').click();
    await frames(2);                                  // 左上角先換成全世界、播放中的數字再取樣（慢的機器 170 ms 內不一定畫得到一格）· let the corner switch to the world while playing before sampling (a slow machine may not draw a frame in 170 ms)
    let bad = '', seen = 0;
    for (let i = 0; i < 6 && !bad; i++) {
      await pause(170);
      const yr = +document.getElementById('g-yearBig').childNodes[0].nodeValue, hadd = document.querySelector('#g-worldStat .hadd'), k = yr - D.years[0];
      if (!A.S.playing || !hadd || k < 1 || k >= D.years.length) continue;
      const add = D.countries.reduce((t, x) => t + x.on[k] + x.off[k] - x.on[k - 1] - x.off[k - 1], 0); seen++;
      if (!(Math.abs(num(hadd.textContent) - Math.abs(add)) <= 0.5)) bad = 'added this year at 4 yr/s: ' + yr + ' shows ' + hadd.textContent + ', the data ' + Math.round(add) + ' MW';
    }
    if (A.S.playing) document.getElementById('g-play').click();
    A.S.speed = 1;
    await pause(900);                                 // 讓剛掉出排行的長條淡出完，再交給 axe（淡到一半會被算成對比不足）· let rows that left the ranking finish fading before axe looks
    return bad || (seen ? '' : 'added this year: no sample taken while playing');
  }],
  ['#/global?mode=flat', 8000, async () => {
    // 2.5D 平面拉近再切回 3D：高解析圖磚的抬高要歸零（2026-12 曾因沒歸零，圖磚蓋住風機下半截與國界）· back from 2.5D the close-up patch must not keep its lift
    const A = WW.globe.api(), pause = ms => new Promise(r => setTimeout(r, ms));
    if (A.S.mode !== 'flat') return 'mode: the URL did not switch to 2.5D';
    A.flyToLonLat(120.3, 24.6, 40, 0.05); await pause(1200);
    const s0 = A.patchState(); if (!s0.visible || !(s0.shift > 0)) return 'flat: no lifted close-up patch: ' + JSON.stringify({ visible: s0.visible, shift: s0.shift });
    A.setMode('globe'); await pause(1800);
    const s1 = A.patchState().shift; if (A.S.mode !== 'globe' || s1 > 1e-9) return 'globe: the close-up patch kept its 2.5D lift: ' + s1;
    return '';
  }],
  ['#/learn', 3500, () => {
    // 動手試試看：四個教具都要畫出來，拉滑桿要改變讀數 · the four hands-on lessons must render and respond to a slider
    const ls = document.querySelectorAll('#page-learn .lesson'); if (ls.length !== 4) return 'learn: ' + ls.length + ' lessons (expected 4)';
    if (![...ls].every(l => l.querySelector('.lplot svg') && l.querySelector('.lout .lchip'))) return 'learn: a lesson has no plot or readout';
    const r = document.querySelector('#cv-v'), before = document.querySelector('[data-k="curve"] .lout').textContent; r.value = 12; r.dispatchEvent(new Event('input'));
    if (document.querySelector('[data-k="curve"] .lout').textContent === before) return 'learn: the power-curve slider changes nothing';
    // 各年新增離岸容量（依水下基礎）不能是空圖（2026-12 曾因年份迴圈被併進註解而整張是 0）· the offshore-additions chart must not be empty
    const fy = document.querySelector('[data-chart="fdyears"]');
    if (!fy || !/\d,\d{3}/.test(fy.textContent)) return 'learn: the offshore additions by foundation chart is empty';
    return '';
  }],
  ['#/learn/asia', 3500, () => {
    // 窄螢幕：目錄捲出畫面後出現「目前章節」列 · narrow screens: the current-chapter bar once the contents scroll away
    if (innerWidth > 1100) return '';
    const b = document.getElementById('lnbar');
    return b && b.classList.contains('is-on') && /05/.test(document.getElementById('lnc').textContent) ? '' : 'learn: current-chapter bar missing';
  }],
  ['#/learn/sources', 3500],
  ['#/embed', 3500, () => {
    // 嵌入小卡：沒有頁首頁尾、有出力數字與嵌入程式碼 · the embeddable card: no header or footer, an output figure, a snippet
    if (getComputedStyle(document.querySelector('.topbar')).display !== 'none' || getComputedStyle(document.querySelector('.sitefoot')).display !== 'none') return 'embed: header or footer shown';
    if (!/\d/.test((document.querySelector('#page-embed .emb-main b') || {}).textContent || '')) return 'embed: no output figure';
    if (!/<iframe .*#\/embed/.test(WW.embedSnippet())) return 'embed: bad snippet';
    return '';
  }],
  ['#/status', 5000, () => document.querySelectorAll('#page-status .sttbl tr').length > 8 && document.querySelector('#page-status .stsum') ? '' : 'status: tables or summary missing'],
  ['#/teach', 4000, () => document.querySelectorAll('#page-teach .tqr svg').length === 9 && document.querySelectorAll('#page-teach .tplan').length === 2 ? '' : 'teach: 9 QR codes or 2 plan cards missing'],
  ['#/teach/jh', 4000, () => document.querySelectorAll('#page-teach .ttbl').length >= 3 && document.querySelector('#page-teach .tws') && document.querySelector('#page-teach .tkey') ? '' : 'teach/jh: tables, worksheet or key missing'],
  ['#/teach/sh', 6000, () => document.querySelectorAll('#page-teach .tkey .ttbl tbody tr').length >= 4 ? '' : 'teach/sh: worked examples from generation.json missing'],
  ['#/data', 8000, () => {
    // 資料下載：八個資料集都算出列數、出處與授權都填上 · the data page: every dataset counted, source and licence filled
    const n = [...document.querySelectorAll('#page-data .dn')].filter(e => /\d/.test(e.textContent)).length, s = [...document.querySelectorAll('#page-data .dsrct')].filter(e => e.textContent.length > 20).length;
    return n === 8 && s === 8 && document.querySelector('#page-data .dcite') ? '' : `data: ${n}/8 counted, ${s}/8 sourced`;
  }],
  ['#/kids', 3000, () => document.querySelector('#page-kids .khome h1') ? '' : 'kids: home page missing'],
  ['#/kids/globe', 6000, () => {
    const n = document.querySelectorAll('#page-kids .kpin').length;
    return document.querySelector('#page-kids canvas') && n === 8 ? '' : 'kids globe: canvas or 8 stop pins missing (' + n + ')';
  }],
  ['#/kids/stop?n=7', 3000, () => document.querySelector('#page-kids .kcmp svg') ? '' : 'kids stop 7: no scale comparison'],
  ['#/kids/stop?n=6', 3000, () => {
    // 答錯不蓋章，答對蓋章並出現「下一站」 · a wrong answer gives no stamp, the right one stamps and shows Next
    localStorage.removeItem('wf_kids'); WW.kids.api().P.s = [];
    const A = WW.kids.api();                                      // 唸給我聽：按鈕在，要唸的內容含題目 · read aloud: button and text
    if (A.CAN_SAY && (!document.querySelector('.kbar .kspk') || !A.sayParts().some(t => t.includes(A.STOPS[5].quiz.q[WW.lang === 'en' ? 1 : 0])))) return 'kids read aloud: button or question text missing';
    const a = A.STOPS[5].quiz.a, wrong = a ? 0 : 1;
    document.querySelector('#kquiz [data-o="' + wrong + '"]').click();
    if (document.querySelector('#kquiz .kfb.ok') || /"s":\[6\]/.test(localStorage.getItem('wf_kids') || '')) return 'kids quiz: wrong answer stamped';
    document.querySelector('#kquiz [data-o="' + a + '"]').click();
    if (!document.querySelector('#kquiz .kfb.ok') || !/"s":\[6\]/.test(localStorage.getItem('wf_kids') || '')) return 'kids quiz: right answer not stamped';
    return document.querySelector('#knext a[href="#/kids/stop?n=7"]') ? '' : 'kids quiz: no link to the next stop';
  }],
  ['#/kids/taiwan', 4500, () => !/\d/.test((document.querySelector('#page-kids .ktwv .kbig') || {}).textContent || '') ? 'kids Taiwan: no output figure' : !document.getElementById('knearbtn') ? 'kids Taiwan: no near-me button' : (document.getElementById('kweek').hidden || !document.querySelector('#kweek svg rect')) ? 'kids Taiwan: no weekly bars' : ''],
  ['#/kids/passport', 2500, () => {
    const st = document.querySelectorAll('#page-kids .kst'), ok = document.querySelectorAll('#page-kids .kst.ok');
    return st.length === 8 && ok.length === 1 ? '' : 'kids passport: ' + st.length + ' stamps, ' + ok.length + ' stamped';
  }],
  ['#/kids/class', 2500, async () => {
    // 全班一起玩：三步、答錯有說明、答對公布，且不動到個人進度 · class mode: three steps, no personal progress
    const before = localStorage.getItem('wf_kids'), A = WW.kids.api(), q = A.STOPS[0].quiz, wait = ms => new Promise(r => setTimeout(r, ms));
    const st = document.querySelector('[data-cl=start]'); if (!st) return 'kids class: no start button';
    st.click(); await wait(300);
    if (!/class\?n=1/.test(location.hash) || !document.querySelector('.kc-learn h1')) return 'kids class: stop 1 facts not shown';
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await wait(300);
    if (document.querySelectorAll('.kc-opt').length !== 3) return 'kids class: the → key did not open the question';
    document.querySelector('.kc-opt[data-clo="' + (q.a ? 0 : 1) + '"]').click(); await wait(200);
    if (!document.querySelector('.kc-fb.no') || document.querySelector('.kc-opt.right')) return 'kids class: wrong answer not explained';
    document.querySelector('.kc-opt[data-clo="' + q.a + '"]').click(); await wait(200);
    if (!document.querySelector('.kc-opt.right') || !document.querySelector('.kc-fb.ok')) return 'kids class: right answer not revealed';
    return localStorage.getItem('wf_kids') === before ? '' : 'kids class: personal progress changed';
  }],
  ['#/kids/passport', 2000, async () => {
    // 集滿 8 個章：護照出現證書，證書寫出名字 · all 8 stamps: certificate with the name
    const A = WW.kids.api(), wait = ms => new Promise(r => setTimeout(r, ms));
    A.P.s = [1, 2, 3, 4, 5, 6, 7, 8]; A.P.name = 'Smoke'; localStorage.setItem('wf_kids', JSON.stringify(A.P));
    location.hash = '#/kids/globe'; await wait(600); location.hash = '#/kids/passport'; await wait(800);
    const c = document.querySelector('#page-kids a[href="#/kids/cert"]'); if (!c || !document.getElementById('kprint')) return 'kids passport: print or certificate button missing';
    c.click(); await wait(800);
    const n = document.querySelector('.kcert .kc-name');
    return n && n.value === 'Smoke' && document.querySelectorAll('.kcert .kc-stamps .kst').length === 8 ? '' : 'kids certificate: name or stamps missing';
  }],
  ['#/lab', 2500, () => {
    localStorage.removeItem('wf_lab');
    const A = WW.lab && WW.lab.api(); if (!A) return 'lab: not loaded';
    A.P.jh = []; A.P.sh = []; A.P.lv = 'jh';
    return A.LEVELS.length === 8 && document.querySelectorAll('#page-lab .lbcard').length === 8 ? '' : 'lab: ' + A.LEVELS.length + ' levels, ' + document.querySelectorAll('#page-lab .lbcard').length + ' cards';
  }],
  ['#/lab/level?n=1&lv=jh', 2500, async () => {
    // 答錯不過關、全部答對才過關並出現下一關 · a wrong answer does not pass; all right answers pass and offer the next level
    const A = WW.lab.api(), c = A.cur(), wait = ms => new Promise(r => setTimeout(r, ms));
    if (!c || !c.B.qs.length) return 'lab level 1: questions missing';
    const q0 = c.B.qs[0], li0 = () => document.querySelector('.lbq[data-q="' + q0.id + '"]');
    if (q0.type === 'mc') li0().querySelector('input[value="' + ((q0.a + 1) % q0.opts.length) + '"]').click(); else li0().querySelector('input').value = String(q0.ans * 3 + 7);
    li0().querySelector('[data-check]').click(); await wait(200);
    if (!li0().querySelector('.lbbad') || A.P.jh.includes(1)) return 'lab level 1: wrong answer accepted';
    for (const q of c.B.qs) {
      const li = () => document.querySelector('.lbq[data-q="' + q.id + '"]');
      if (q.type === 'mc') li().querySelector('input[value="' + q.a + '"]').click(); else li().querySelector('input').value = String(+q.ans.toFixed(4));
      li().querySelector('[data-check]').click(); await wait(300);
    }
    await wait(500);
    return A.P.jh.includes(1) && document.querySelector('.lbnav a[href="#/lab/level?n=2"]') && document.querySelector('.lbexp') ? '' : 'lab level 1: right answers did not pass the level';
  }],
  ['#/lab/level?n=6&lv=sh', 3000, () => document.querySelectorAll('#page-lab .lbq').length >= 3 ? '' : 'lab level 6: questions missing'],
  ['#/lab/cert', 2000, async () => {
    const A = WW.lab.api(), wait = ms => new Promise(r => setTimeout(r, ms));
    A.P.lv = 'sh'; A.P.sh = [1, 2, 3, 4, 5, 6, 7, 8]; A.P.name = 'Smoke'; localStorage.setItem('wf_lab', JSON.stringify(A.P));
    location.hash = '#/lab'; await wait(500); location.hash = '#/lab/cert'; await wait(600);
    const nm = document.getElementById('lbcname');
    const ok = nm && nm.textContent.includes('Smoke') && document.getElementById('lbprint') && document.querySelectorAll('.lbc-list li').length === 8;
    localStorage.removeItem('wf_lab'); A.P.sh = []; A.P.jh = [];
    return ok ? '' : 'lab certificate: name, print button or 8 levels missing';
  }],
];

async function walk(browser, fails) {
  for (const [w, h, tag] of [[1400, 900, 'desktop'], [390, 844, 'phone']]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    let errs = [];
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !NET.test(m.text())) errs.push('console: ' + m.text()); });
    for (const [route, wait, check] of ROUTES) {
      errs = [];
      await page.goto(base + route);
      await page.waitForTimeout(wait);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 2) errs.push('horizontal overflow ' + over + ' px');
      if (check) { const r = await page.evaluate(check); if (r) errs.push(r); }
      errs.push(...await axeCheck(page));
      if (LIGHT.includes(route)) {                      // 淺色模式：只換主題屬性，不寫入瀏覽器設定 · theme attribute only, nothing stored
        await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; }); await page.waitForTimeout(400);
        errs.push(...await axeCheck(page, 'light'));
        await page.evaluate(() => { delete document.documentElement.dataset.theme; });
      }
      if (shots) await page.screenshot({ path: path.join(shots, `${tag}-${route.replace(/[^a-z0-9]+/gi, '_')}.png`) });
      console.log(`${tag.padEnd(7)} ${route.padEnd(24)} ${errs.length ? 'FAIL' : 'ok'}`);
      errs.forEach(e => { console.log('        ' + e.slice(0, 300)); fails.push(`${tag} ${route}: ${e}`); });
    }
    await page.close();
  }
}

async function standalone(browser, fails) {
  for (const file of ['windfarmTaiwan-standalone.html', 'windfarmTaiwan-globe.html']) {
    const p = path.join(ROOT, 'standalone', file);
    if (!fs.existsSync(p)) { fails.push(file + ': not built'); console.log(file + ' FAIL not built'); continue; }
    const url = 'file://' + p, full = !file.includes('globe');
    for (const offline of [false, true]) {
      const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
      if (offline) await ctx.route(/^https?:/, r => r.abort());
      const page = await ctx.newPage(), errs = [];
      page.on('pageerror', e => errs.push('pageerror: ' + e.message));
      if (full) {
        await page.goto(url + '#/live');
        await page.waitForTimeout(6000);
        const label = await page.evaluate(() => /離線快照|offline snapshot/i.test(document.body.innerText));
        if (offline && !label) errs.push('offline: live data not labelled as an offline snapshot');
        if (offline) {                                  // 離線時地圖改畫簡圖 · offline, the map falls back to the sketch
          await page.goto(url + '#/live/map');
          await page.waitForTimeout(2500);
          const dots = await page.evaluate(() => document.querySelectorAll('#map .fbdot').length);
          if (!dots) errs.push('offline: no sketch map');
        }
      }
      if (full) {                                    // 探險版只在完整版 · the kids page is in the full copy only
        await page.goto(url + '#/kids/globe');
        await page.waitForTimeout(5000);
        const pins = await page.evaluate(() => document.querySelector('#page-kids canvas') ? document.querySelectorAll('#page-kids .kpin').length : 0);
        if (pins !== 8) errs.push('kids globe: ' + pins + ' stop pins');
      }
      await page.goto(url + '#/global?f=Sweetwater');
      await page.waitForTimeout(15000);
      const card = await page.evaluate(() => { const c = document.querySelector('#g-infoCard'); return !!(c && c.classList.contains('show')); });
      if (!card) errs.push('farm card did not open');
      const mode = offline ? 'offline' : 'online';
      if (shots) await page.screenshot({ path: path.join(shots, `standalone-${full ? 'full' : 'globe'}-${mode}.png`) });
      console.log(`${file.padEnd(32)} ${mode.padEnd(8)} ${errs.length ? 'FAIL' : 'ok'}`);
      errs.forEach(e => { console.log('        ' + e.slice(0, 300)); fails.push(`${file} ${mode}: ${e}`); });
      await ctx.close();
    }
  }
}

/* 鍵盤：首頁前 14 個 Tab 停點都看得到、有焦點框；第一個是「跳到主要內容」，Enter 後焦點在 #main · keyboard: focus stops visible with a ring; skip link works */
async function keyboard(browser, fails) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } }), errs = [];
  await page.goto(base + '#/'); await page.waitForTimeout(3500);
  const stops = [];
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Tab'); await page.waitForTimeout(60);
    stops.push(await page.evaluate(() => {
      const el = document.activeElement, r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      const ring = el.closest('svg') ? true : (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none';
      return { el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''), vis: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && r.bottom > 0 && r.top < innerHeight, ring };
    }));
    if (i === 0) {
      if (!stops[0].el.includes('skip')) errs.push('first Tab stop is ' + stops[0].el + ', not the skip link');
      await page.keyboard.press('Enter'); await page.waitForTimeout(300);
      const at = await page.evaluate(() => ({ id: document.activeElement.id, page: document.body.dataset.page }));
      if (at.id !== 'main' || at.page !== 'home') errs.push('skip link: focus on ' + (at.id || 'nothing') + ' on page ' + at.page);
      await page.keyboard.press('Tab'); await page.waitForTimeout(60);          // 回到第二個停點 · back to the next stop
    }
  }
  stops.forEach((s, i) => { if (!s.vis) errs.push(`Tab stop ${i + 1} (${s.el}) is not visible`); else if (!s.ring) errs.push(`Tab stop ${i + 1} (${s.el}) has no focus ring`); });
  console.log(`keyboard ${'home'.padEnd(24)} ${errs.length ? 'FAIL' : 'ok'}`);
  errs.forEach(e => { console.log('        ' + e); fails.push('keyboard: ' + e); });
  await page.close();
}
/* 減少動態效果：不能有 CSS 動畫在跑 · reduced motion: no CSS animation may be running */
async function reducedMotion(browser, fails) {
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' }), page = await ctx.newPage(), errs = [];
  for (const [route, wait] of [['#/', 3500], ['#/live', 3500], ['#/kids', 3000]]) {
    await page.goto(base + route); await page.waitForTimeout(wait);
    const n = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
    if (n) errs.push(route + ': ' + n + ' animation(s) running under prefers-reduced-motion');
  }
  console.log(`motion   ${'home/live/kids'.padEnd(24)} ${errs.length ? 'FAIL' : 'ok'}`);
  errs.forEach(e => { console.log('        ' + e); fails.push('reduced motion: ' + e); });
  await ctx.close();
}
/* 效能預算：每頁各開一個全新的分頁，同源傳輸量不能超過 tools/perf_budget.json · performance budget per page, fresh tab each */
async function budget(browser, fails) {
  for (const route of Object.keys(BUDGET).filter(k => k.startsWith('#'))) {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } }), page = await ctx.newPage();
    let bytes = 0; const pending = [];
    page.on('response', r => { if (r.url().startsWith(base)) pending.push(r.body().then(b => { bytes += b.length; }).catch(() => {})); });
    await page.goto(base + route); await page.waitForTimeout(route.includes('global') ? 16000 : 6000); await Promise.all(pending);
    const mb = bytes / 1048576, over = mb > BUDGET[route];
    console.log(`budget  ${route.padEnd(24)} ${over ? 'FAIL' : 'ok'}   ${mb.toFixed(2)} MB / ${BUDGET[route]} MB`);
    if (over) fails.push(`budget ${route}: ${mb.toFixed(2)} MB over the ${BUDGET[route]} MB budget (raise tools/perf_budget.json only on purpose)`);
    await ctx.close();
  }
}

(async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  if (!AXE) console.log('note: axe-core not found (npm install axe-core) — accessibility rules skipped');
  const browser = await chromium.launch(LAUNCH), fails = [];
  try {
    await walk(browser, fails);
    await keyboard(browser, fails);
    await reducedMotion(browser, fails);
    await budget(browser, fails);
    if (args.includes('--standalone')) await standalone(browser, fails);
  } finally { await browser.close(); }
  console.log(fails.length ? `\n${fails.length} problem(s)` : '\nall pages ok');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
