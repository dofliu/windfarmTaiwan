/* 風電風情 · scene.js — 地球儀的「實景視角」：站在風場裡，像街景那樣環顧、一站一站前進
   從風場卡片的按鈕（或網址 f=名稱&sv=1）進入。每部風機旁有一個觀看站點（本站依機位排出的位置，不是實際的道路或航道）：拖曳轉頭、滾輪或兩指縮放，
   按畫面下方導航盤的箭頭、點遠處的風機，或用方向鍵走到相鄰的站點；另有「塔底仰望」「機艙頂」「俯瞰」三種視角，左下角的小地圖標出自己的位置與視線方向，
   羅盤指北（按一下轉向正北）。「🔗 複製連結」複製帶著站點、視角與視線方向的網址（svp=站點,視角,朝向,仰角）；「回到地球儀」只是關掉這一層，地球儀的狀態原封不動。
   風機位置只用本站已有的實際機位（USWTDB、MaStR、丹麥能源署登記檔、OpenStreetMap），沒有的風場用與近看相同的示意排列並寫明；輪轂高度與葉輪直徑用本站查證或登記檔的值，
   只查到一項時查到的照用、另一項才估計並各自標示，兩項都沒有的標示為估計；水下基礎段沿用地球儀近看的型式外觀。
   地面是 Esri 衛星影像貼在地形高程上（Terrain Tiles；影像的拍攝日期常早於風場完工，所以影像裡看不到風機；不畫樹木與建物，近處的細紋是示意），陸域風場到站後另載入站點周圍較高解析的影像；
   海面只鋪在高程資料看得出是海、又連到外海的地方（見 waterMask），其餘照樣顯示影像。高程載不到（離線、網路受限）時退回平地，海上場景的海面改依 Natural Earth 海岸線。
   台灣、澳洲、加拿大有即時資料的風場，葉片依此刻出力轉動。three.js 已由地球儀載入；本檔只在第一次按下按鈕時載入。
   The globe's "sea-level view": stand inside a farm and look around as in a street view, moving from stop to stop. Opened from the farm card (or f=name&sv=1). Every turbine has
   a viewing stop next to it (placed by this site from the turbine positions; not real roads or shipping routes): drag to look around, scroll or pinch to zoom, and move to a
   neighbouring stop with the arrows on the pad at the bottom, by clicking a distant turbine or with the arrow keys. Three more viewpoints (tower base, nacelle top, overview), a
   mini-map with your position and heading, and a compass (press it to face north). "Copy link" keeps the stop, the viewpoint and the heading (svp=stop,view,heading,pitch).
   Turbine positions are the site's real ones where available (otherwise the close-up's schematic layout, labelled), dimensions from the site's checked values or the registers
   (when only one of hub height and rotor diameter is known it is kept and only the other is estimated, each labelled), foundation bases as in the close-up. The ground is
   Esri imagery draped on terrain elevation (Terrain Tiles; the imagery is often older than the farm, no trees or buildings are drawn and the close-range grain is
   illustrative); onshore, sharper imagery is loaded around each stop. Rippled water is laid only where the elevation reads as sea connected to the open sea (see
   waterMask). Without elevation (offline, blocked) the ground stays flat and sea scenes fall back to the Natural Earth coastline. "Back to the globe" simply removes
   the overlay, leaving the globe state untouched. */
(function () {
'use strict';
const WW = window.WW;
const L = (zh, en) => WW.lang === 'en' ? en : zh, esc = WW.esc;
const D2R = Math.PI / 180, TILE = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/';
const DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/';      // Terrain Tiles（AWS 開放資料，不需帳號或金鑰）· Terrain Tiles on AWS Open Data, no account or key
const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = null;                                       // 目前開著的場景 · the open scene

/* ---------- 衛星影像：把 Web Mercator 圖磚畫進一張畫布（緯度分條換算成等距），回傳貼圖與它涵蓋的公尺範圍 ----------
   貼圖由地面的著色器依世界座標取樣（box＝[西緣, 南緣, 1/寬, 1/高]），sRGB→線性也在那裡換算；圖磚陸續到的時候約每 0.2 秒才上傳一次，不是每張都重傳整張畫布。
   The texture is sampled by world position in the ground shader (box = [west, south, 1/width, 1/height]), which also converts sRGB to linear; while tiles trickle
   in, the canvas is re-uploaded about every 0.2 s rather than once per tile. */
function tileXY(lon, lat, z) { const n = 2 ** z; return [(lon + 180) / 360 * n, (1 - Math.log(Math.tan(lat * D2R) + 1 / Math.cos(lat * D2R)) / Math.PI) / 2 * n]; }
const tileLat = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 2 ** z))) / D2R;
function imagery(loc, lon0, lat0, lon1, lat1, maxTiles, px, onTile, zmax, fill) {
  let z = zmax || 17;
  while (z > 3) { const a = tileXY(lon0, lat0, z), b = tileXY(lon1, lat1, z); if ((Math.floor(b[0]) - Math.floor(a[0]) + 1) * (Math.floor(a[1]) - Math.floor(b[1]) + 1) <= maxTiles) break; z--; }
  const a = tileXY(lon0, lat0, z), b = tileXY(lon1, lat1, z), n = 2 ** z;
  const tx0 = Math.floor(a[0]), tx1 = Math.floor(b[0]), ty0 = Math.floor(b[1]), ty1 = Math.floor(a[1]);
  const bl0 = tx0 / n * 360 - 180, bl1 = (tx1 + 1) / n * 360 - 180, bt1 = tileLat(ty0, z), bt0 = tileLat(ty1 + 1, z);
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
  g.fillStyle = fill || (loc.sea ? '#28506b' : '#6f7f5a'); g.fillRect(0, 0, px, px);
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8;
  let upT = 0; const touch = now => { if (now) { clearTimeout(upT); upT = 0; tex.needsUpdate = true; } else if (!upT) upT = setTimeout(() => { upT = 0; tex.needsUpdate = true; }, 200); };
  const sx = px / (bl1 - bl0), sy = px / (bt1 - bt0);
  let pending = 0, failed = 0, blank = 0;
  // 高倍率（z 18 以上）沒有影像的地方 Esri 回一張灰色的「尚無資料」圖磚：不畫，回報給呼叫端退一級 · above z 17 Esri answers a grey "no data yet" tile where it has no imagery: skip it and report it
  const probe = document.createElement('canvas'); probe.width = probe.height = 8; const pg = probe.getContext('2d', { willReadFrequently: true });
  const isBlank = img => { try { pg.drawImage(img, 0, 0, 8, 8); const d = pg.getImageData(0, 0, 8, 8).data; let mn = 255, mx = 0, sat = 0; for (let i = 0; i < d.length; i += 4) { const m = (d[i] + d[i + 1] + d[i + 2]) / 3; mn = Math.min(mn, m); mx = Math.max(mx, m); sat = Math.max(sat, Math.abs(d[i] - d[i + 2])); } return mn > 190 && mx < 225 && sat < 4; } catch (e) { return false; } };
  for (let x = tx0; x <= tx1; x++) for (let y = ty0; y <= ty1; y++) {
    const img = new Image(); img.crossOrigin = 'anonymous'; pending++;
    img.onload = () => {
      if (z >= 18 && isBlank(img)) { blank++; pending--; if (onTile) onTile(pending, failed, blank); return; }
      const lonW = x / n * 360 - 180, lonE = (x + 1) / n * 360 - 180, strips = 8;
      for (let s = 0; s < strips; s++) {
        const latT = tileLat(y + s / strips, z), latB = tileLat(y + (s + 1) / strips, z);
        g.drawImage(img, 0, s * 256 / strips, 256, 256 / strips, (lonW - bl0) * sx, (bt1 - latT) * sy, (lonE - lonW) * sx, (latT - latB) * sy + 0.6);
      }
      pending--; touch(!pending); if (onTile) onTile(pending, failed, blank);
    };
    img.onerror = () => { pending--; failed++; if (onTile) onTile(pending, failed, blank); };
    img.src = TILE + z + '/' + y + '/' + x;
  }
  const [x0, y0] = loc.xy(bl0, bt0), [x1, y1] = loc.xy(bl1, bt1);
  return { tex, canvas: c, x0, y0, x1, y1, z, tiles: (tx1 - tx0 + 1) * (ty1 - ty0 + 1), box: new THREE.Vector4(x0, y0, 1 / (x1 - x0), 1 / (y1 - y0)) };
}

/* ---------- 地形高程：Terrain Tiles 的 terrarium 圖磚（高程 = R×256 + G + B/256 − 32768 公尺），拼起來再換算成以風場為中心的公尺格網 ----------
   每張圖磚的回應標頭 x-amz-meta-x-imagery-sources 寫出它用了哪些來源（SRTM、GMTED2010、3DEP、ETOPO1、EU-DEM、各國資料），收集起來給出處列照實標示。
   載不到（離線、網路受限、逾時）就回報失敗，場景退回平地。
   Elevation from Terrain Tiles' terrarium tiles (elevation = R×256 + G + B/256 − 32768 m), mosaicked and resampled to a metre grid centred on the farm. Each tile's
   x-amz-meta-x-imagery-sources response header names the datasets it was built from; they are collected so the credit line names exactly those. Any failure
   (offline, blocked, timed out) is reported and the scene stays flat. */
function demTile(url, srcs, signal) {
  const px = im => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 256, 256); return g.getImageData(0, 0, 256, 256).data; };
  return fetch(url, signal ? { signal } : undefined).then(r => {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    try { (r.headers.get('x-amz-meta-x-imagery-sources') || '').split(',').forEach(s => { const k = s.trim().split('/')[0]; if (k) srcs.add(k); }); } catch (e) { /* 標頭讀不到：出處列改寫通用的說法 · no header: the credit falls back to the generic wording */ }
    return r.blob();
  }).then(bl => {
    const viaImg = () => new Promise((res, rej) => { const u = URL.createObjectURL(bl), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); try { res(px(im)); } catch (e) { rej(e); } }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('decode')); }; im.src = u; });
    if (!window.createImageBitmap) return viaImg();
    return createImageBitmap(bl, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }).then(bm => { const d = px(bm); if (bm.close) bm.close(); return d; }, viaImg);   // 不做色彩轉換：像素值就是高程 · no colour conversion: the pixel values are the elevation
  });
}
function loadDEM(lon0, lat0, lon1, lat1, maxTiles, zmax, srcs) {
  let z = zmax;
  while (z > 2) { const a = tileXY(lon0, lat0, z), b = tileXY(lon1, lat1, z); if ((Math.floor(b[0]) - Math.floor(a[0]) + 1) * (Math.floor(a[1]) - Math.floor(b[1]) + 1) <= maxTiles) break; z--; }
  const a = tileXY(lon0, lat0, z), b = tileXY(lon1, lat1, z), tx0 = Math.floor(a[0]), tx1 = Math.floor(b[0]), ty0 = Math.floor(b[1]), ty1 = Math.floor(a[1]);
  const nx = tx1 - tx0 + 1, ny = ty1 - ty0 + 1, W = nx * 256, Hh = ny * 256, data = new Float32Array(W * Hh), jobs = [];
  const ac = window.AbortController ? new AbortController() : null, timer = setTimeout(() => { if (ac) ac.abort(); }, 25000);
  let failed = 0;
  for (let x = tx0; x <= tx1; x++) for (let y = ty0; y <= ty1; y++) {
    jobs.push(demTile(DEM + z + '/' + x + '/' + y + '.png', srcs, ac && ac.signal).then(d => {
      const ox = (x - tx0) * 256, oy = (y - ty0) * 256;
      for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const k = (j * 256 + i) * 4; data[(oy + j) * W + ox + i] = d[k] * 256 + d[k + 1] + d[k + 2] / 256 - 32768; }
    }, () => { failed++; }));
  }
  return Promise.all(jobs).then(() => { clearTimeout(timer); return { z, failed, tiles: nx * ny, tx0, ty0, W, H: Hh, data }; });
}
/* 每個像素周圍 5×5 內有幾個「像海」的像素（0–25）。抽查各地圖磚的結果：海在 Terrain Tiles 裡不是剛好 0 而且平坦（SRTM、GMTED 涵蓋的地方），就是平滑的水深（歐洲周邊），
   相鄰像素的二階差分幾乎是 0；陸地——包括海平面以下的圩田與裏海沿岸低地——有像素等級的起伏（中位數 0.1 m 以上）。所以「低於或等於海平面」還不夠，要再加上平滑。
   How many of the 5×5 pixels around each pixel look like sea (0–25). In the tiles sampled around the world the sea is either exactly 0 and flat (where SRTM or GMTED
   cover it) or a smooth depth (around Europe), with second differences of almost 0 between neighbours, while land — polders and the Caspian lowlands below sea level
   included — is rough at pixel scale (a median of 0.1 m or more). So "at or below sea level" is not enough: the surface must be smooth as well. */
function demSmooth(m) {
  const W = m.W, Hh = m.H, s = m.data, g = new Uint8Array(W * Hh), t = new Uint8Array(W * Hh), out = new Uint8Array(W * Hh);
  for (let j = 1; j < Hh - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i, h = s[k]; if (h <= .3 && Math.abs(s[k - 1] + s[k + 1] - 2 * h) < .03 && Math.abs(s[k - W] + s[k + W] - 2 * h) < .03) g[k] = 1; }
  for (let j = 0; j < Hh; j++) { const r = j * W; for (let i = 0; i < W; i++) { let a = 0; for (let d = -2; d <= 2; d++) { const q = i + d; a += g[r + (q < 0 ? 0 : q >= W ? W - 1 : q)]; } t[r + i] = a; } }
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { let a = 0; for (let d = -2; d <= 2; d++) { const q = j + d; a += t[(q < 0 ? 0 : q >= Hh ? Hh - 1 : q) * W + i]; } out[j * W + i] = a; }
  return out;
}
/* 拼好的圖磚 → 以風場中心為原點、邊長 2×half 公尺、N×N 格的高程格網（第 0 列在南邊；sm＝最近那個像素的 demSmooth 值）；之後查高程不必再算經緯度與麥卡托
   the mosaic → an N×N elevation grid in metres around the farm centre (row 0 in the south; sm = demSmooth at the nearest pixel), so later lookups need no lon/lat or Mercator maths */
function demGrid(m, loc, half, N) {
  const d = new Float32Array(N * N), sm = new Uint8Array(N * N), S = demSmooth(m), cell = 2 * half / N, n = 2 ** m.z, W = m.W, Hh = m.H, src = m.data, fx = new Float32Array(N);
  for (let i = 0; i < N; i++) { const lon = loc.ll(-half + (i + .5) * cell, 0)[0]; fx[i] = Math.max(0, Math.min(W - 1.001, ((lon + 180) / 360 * n - m.tx0) * 256 - .5)); }
  let o = 0;
  for (let j = 0; j < N; j++) {
    const lat = loc.ll(0, -half + (j + .5) * cell)[1], ty = (1 - Math.log(Math.tan(lat * D2R) + 1 / Math.cos(lat * D2R)) / Math.PI) / 2 * n;
    const fy = Math.max(0, Math.min(Hh - 1.001, (ty - m.ty0) * 256 - .5)), j0 = Math.floor(fy), v = fy - j0, r0 = j0 * W;
    for (let i = 0; i < N; i++) { const i0 = Math.floor(fx[i]), u = fx[i] - i0, p = r0 + i0; sm[o] = S[Math.round(fy) * W + Math.round(fx[i])]; d[o++] = (src[p] * (1 - u) + src[p + 1] * u) * (1 - v) + (src[p + W] * (1 - u) + src[p + W + 1] * u) * v; }
  }
  const at = (x, nn) => {
    const gx = Math.max(0, Math.min(N - 1.001, (x + half) / cell - .5)), gy = Math.max(0, Math.min(N - 1.001, (nn + half) / cell - .5)), i = Math.floor(gx), j = Math.floor(gy), u = gx - i, v = gy - j, p = j * N + i;
    return (d[p] * (1 - u) + d[p + 1] * u) * (1 - v) + (d[p + N] * (1 - u) + d[p + N + 1] * u) * v;
  };
  return { half, N, cell, d, sm, at, px: 40075016 * Math.cos(loc.ll(0, 0)[1] * D2R) / 256 / n };      // px：這一級圖磚一個像素約幾公尺 · metres per tile pixel at this zoom
}
/* Natural Earth 1:50m 陸地畫進同一張格網，得到兩個旗標：deep＝在海岸線以內超過 2 km（一定是陸地，不管高程怎麼說）、open＝在海岸線以外超過 1 km（確定是外海）。
   1:50m 海岸線的誤差約 1 km，所以兩邊都留餘裕。Natural Earth land rasterised onto the same grid as two flags: deep = more than 2 km inside the coastline (land whatever
   the elevation says) and open = more than 1 km outside it (certainly open sea); the 1:50m coast is off by about 1 km, hence the margins. */
function landFlags(loc, rings, half, N) {
  const k = N / (2 * half);
  const run = (lw, col) => {
    const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff'; g.fillRect(0, 0, N, N); g.fillStyle = '#000'; g.strokeStyle = col; g.lineJoin = 'round'; g.lineWidth = Math.max(1, lw * k);
    const path = r => { g.beginPath(); for (let i = 0; i < r.length; i += 2) { const [x, y] = loc.xy(r[i], r[i + 1]); if (i) g.lineTo((x + half) * k, (half - y) * k); else g.moveTo((x + half) * k, (half - y) * k); } g.closePath(); };
    rings.forEach(r => { path(r); g.fill(); }); rings.forEach(r => { path(r); g.stroke(); });
    return g.getImageData(0, 0, N, N).data;
  };
  const a = run(4000, '#fff'), b = run(2000, '#000'), deep = new Uint8Array(N * N), open = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = ((N - 1 - j) * N + i) * 4, c = j * N + i; deep[c] = a[q] < 128 ? 1 : 0; open[c] = b[q] > 128 ? 1 : 0; }
  return { deep, open };
}
/* 海面遮罩（0…1）。只看「低於海平面」會把圩田與低地畫成海，所以從嚴：
   ① 高程資料看得出是海：不高於海平面而且平滑（見 demSmooth；5×5 內至少 15 個像素），或深於 40 m；② 寬 160 m 以上；③ 經由這樣的格子連到「確定的外海」（seed）；
   ④ 不在 Natural Earth 海岸線以內超過 2 km（deep）；⑤ 不在陸域風機的實際機位旁（dry：[東, 北, 半徑]；堤防與防波堤常比高程的格子窄）。
   夾在海裡、又不與陸地相連的零星格子（圖磚接縫的壞值、階梯狀的水深）補成海。符合的才蓋上有波紋的海面，並從岸邊往外 70 m 淡入；
   其餘（近岸、潮間帶、魚塭、內陸水域、海平面以下的陸地）照樣顯示衛星影像。edge(k, i, j)：格網邊緣的格子要不要當成連著陸地（細格網問粗遮罩）。
   The water mask (0…1). "Below sea level" alone would flood polders and lowlands, so the rule is strict: (1) the data reads as sea — not above sea level and smooth
   (see demSmooth; at least 15 of the 5×5 pixels), or deeper than 40 m; (2) at least 160 m wide; (3) connected through such cells to certain open sea (seed); (4) not
   more than 2 km inside the Natural Earth coastline (deep); (5) not beside an onshore turbine's real position (dry: [east, north, radius]; dikes and breakwaters are often narrower
   than an elevation cell). Stray cells inside the sea that do not touch land (bad values on tile seams, stepped depths) are filled in. Only that gets rippled water,
   fading in over 70 m from the shore; everything else (the shoreline strip, tidal flats, ponds, inland water, land below sea level) keeps the imagery.
   edge(k, i, j) says whether a cell on the grid's border counts as touching land (the fine grid asks the far mask). */
function waterMask(G, deep, seed, dry, edge) {
  const N = G.N, NN = N * N, cell = G.cell, half = G.half, Hh = G.d, sm = G.sm;
  const cand = new Uint8Array(NN), hard = new Uint8Array(NN), core = new Uint8Array(NN), conn = new Uint8Array(NN), Q = new Int32Array(NN); let qh = 0, qt = 0;
  const dist = zero => {                                              // 到最近的「zero」格子有幾格（兩趟掃描的近似距離）· cells to the nearest "zero" cell (two-pass chamfer)
    const D = new Float32Array(NN); for (let k = 0; k < NN; k++) D[k] = zero(k) ? 0 : 1e9;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; let d = D[k]; if (!d) continue; if (i > 0) d = Math.min(d, D[k - 1] + 1); if (j > 0) { d = Math.min(d, D[k - N] + 1); if (i > 0) d = Math.min(d, D[k - N - 1] + 1.414); if (i < N - 1) d = Math.min(d, D[k - N + 1] + 1.414); } D[k] = d; }
    for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) { const k = j * N + i; let d = D[k]; if (!d) continue; if (i < N - 1) d = Math.min(d, D[k + 1] + 1); if (j < N - 1) { d = Math.min(d, D[k + N] + 1); if (i < N - 1) d = Math.min(d, D[k + N + 1] + 1.414); if (i > 0) d = Math.min(d, D[k + N - 1] + 1.414); } D[k] = d; }
    return D;
  };
  // hard＝一定是陸地（高於海平面、在海岸線以內很深、或在陸域風機旁）；cand＝讀起來像海 · hard = certainly land (above sea level, deep inside the coastline, or beside an onshore turbine); cand = reads as sea
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, h = Hh[k]; if (h > .3 || deep(k, i, j)) hard[k] = 1; else if (h < -40 || sm[k] >= 15) cand[k] = 1; }
  (dry || []).forEach(([x, nn, rr]) => { const i0 = Math.floor((x - rr + half) / cell), i1 = Math.floor((x + rr + half) / cell), j0 = Math.floor((nn - rr + half) / cell), j1 = Math.floor((nn + rr + half) / cell);
    for (let j = Math.max(0, j0); j <= Math.min(N - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) { if (Math.hypot(-half + (i + .5) * cell - x, -half + (j + .5) * cell - nn) <= rr + cell * .5) { const k = j * N + i; cand[k] = 0; hard[k] = 1; } } });
  // 低而不平滑的格子：從陸地一路連得到的算陸地（圩田、潮間帶），連不到的是海裡的零星格子，補成海 · low but rough cells: land where reachable from land (polders, tidal flats), otherwise stray cells in the sea, filled in
  { const low = new Uint8Array(NN), push = k => { if (!cand[k] && !hard[k] && !low[k]) { low[k] = 1; Q[qt++] = k; } };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; if (hard[k]) { if (i > 0) push(k - 1); if (i < N - 1) push(k + 1); if (j > 0) push(k - N); if (j < N - 1) push(k + N); } else if (edge && (!i || !j || i === N - 1 || j === N - 1) && edge(k, i, j)) push(k); }
    while (qh < qt) { const k = Q[qh++], i = k % N, j = (k - i) / N; if (i > 0) push(k - 1); if (i < N - 1) push(k + 1); if (j > 0) push(k - N); if (j < N - 1) push(k + N); }
    for (let k = 0; k < NN; k++) if (!cand[k] && !hard[k] && !low[k]) cand[k] = 1;
    qh = qt = 0; }
  const W = Math.max(80, cell * 1.6) / cell, Dc = dist(k => !cand[k]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; if (cand[k] && Dc[k] >= W && seed(k, i, j)) { core[k] = 1; Q[qt++] = k; } }
  const tryC = c => { if (cand[c] && !core[c] && Dc[c] >= W) { core[c] = 1; Q[qt++] = c; } };
  while (qh < qt) { const k = Q[qh++], i = k % N, j = (k - i) / N; if (i > 0) tryC(k - 1); if (i < N - 1) tryC(k + 1); if (j > 0) tryC(k - N); if (j < N - 1) tryC(k + N); }
  let km2 = 0;
  if (qt) { const Dk = dist(k => core[k] === 1); for (let k = 0; k < NN; k++) if (cand[k] && Dk[k] <= W + 1.5) { conn[k] = 1; km2 += cell * cell / 1e6; } }   // 把寬度門檻削掉的邊緣補回來 · give back the rim the width test shaved off
  const D = qt ? dist(k => !conn[k]) : new Float32Array(NN), d8 = new Uint8Array(NN);
  for (let k = 0; k < NN; k++) d8[k] = Math.round(Math.min(1, D[k] * cell / 70) * 255);
  const tex = new THREE.DataTexture(d8, N, N, THREE.LuminanceFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const at = (x, nn) => { const i = Math.floor((x + half) / cell), j = Math.floor((nn + half) / cell); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; };
  return { tex, half, box: new THREE.Vector4(-half, -half, 1 / (2 * half), 1 / (2 * half)), km2,
    sea: (x, nn) => { const k = at(x, nn); return k >= 0 && conn[k] === 1; },                    // 這一點算不算海 · is this point sea
    off: (x, nn) => { const k = at(x, nn); return k < 0 ? 0 : D[k] * cell; } };                  // 離岸多遠（公尺；陸地是 0）· metres out from the shore (0 on land)
}
/* 高程載不到時的海面遮罩：只用 Natural Earth 1:50m 陸地多邊形，往外留約 700 m（寧可讓近岸留一圈原本的影像），邊緣縮放模糊
   the fallback mask when no elevation loads: Natural Earth land only, grown by about 700 m (better a strip of plain imagery along the shore), softened by down/up-scaling */
function coastMask(loc, rings, half, px) {
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), k = px / (2 * half);
  g.fillStyle = '#fff'; g.fillRect(0, 0, px, px); g.fillStyle = g.strokeStyle = '#000'; g.lineJoin = 'round'; g.lineWidth = Math.max(2, 1400 * k);
  rings.forEach(r => { g.beginPath(); for (let i = 0; i < r.length; i += 2) { const [x, y] = loc.xy(r[i], r[i + 1]); if (i) g.lineTo((x + half) * k, (half - y) * k); else g.moveTo((x + half) * k, (half - y) * k); } g.closePath(); g.fill(); g.stroke(); });
  const o = document.createElement('canvas'); o.width = o.height = px; const og = o.getContext('2d'), q = px / 8;
  const t = document.createElement('canvas'); t.width = t.height = q; t.getContext('2d').drawImage(c, 0, 0, q, q);
  og.imageSmoothingEnabled = true; og.drawImage(t, 0, 0, px, px);
  const tex = new THREE.CanvasTexture(o); tex.anisotropy = 8;
  return { tex, box: new THREE.Vector4(-half, -half, 1 / (2 * half), 1 / (2 * half)) };
}

/* ---------- 示意用的貼圖：可平鋪的雜訊（近處地面的細紋）與法線（地面的起伏感、海面的波紋）；固定種子，每次畫面相同 ----------
   illustrative textures: tileable noise (close-range ground grain) and normals (ground relief, water ripples); fixed seeds, so every visit looks the same */
function noiseTex(px) {
  const rnd = (() => { let s = 20261215; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
  const lat = {}, grid = n => lat[n] || (lat[n] = Float32Array.from({ length: n * n }, rnd));
  const vn = (x, y, n) => { const g = grid(n), fx = x * n / px, fy = y * n / px, i = Math.floor(fx), j = Math.floor(fy); let u = fx - i, v = fy - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const i1 = (i + 1) % n, j1 = (j + 1) % n; return (g[j * n + i] * (1 - u) + g[j * n + i1] * u) * (1 - v) + (g[j1 * n + i] * (1 - u) + g[j1 * n + i1] * u) * v; };
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), im = g.createImageData(px, px), d = im.data;
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
    const k = (y * px + x) * 4;
    d[k] = 255 * (vn(x, y, 16) * .4 + vn(x, y, 32) * .3 + vn(x, y, 64) * .2 + vn(x, y, 128) * .1);          // R：細顆粒 · fine grain
    d[k + 1] = 255 * (vn(x, y, 4) * .5 + vn(x, y, 8) * .3 + vn(x, y, 16) * .2);                                // G：大塊斑駁 · broad mottling
    d[k + 2] = 255 * vn(x, y, 16); d[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function normalNoise(px, octs, seed) {
  const rnd = (() => { let s = seed; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
  const O = octs.map(o => ({ nx: o[0], ny: o[1], a: o[2], g: Float32Array.from({ length: o[0] * o[1] }, rnd) }));
  const vn = (x, y, o) => { const fx = x * o.nx / px, fy = y * o.ny / px, i = Math.floor(fx) % o.nx, j = Math.floor(fy) % o.ny; let u = fx - Math.floor(fx), v = fy - Math.floor(fy); u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const i1 = (i + 1) % o.nx, j1 = (j + 1) % o.ny, g = o.g; return (g[j * o.nx + i] * (1 - u) + g[j * o.nx + i1] * u) * (1 - v) + (g[j1 * o.nx + i] * (1 - u) + g[j1 * o.nx + i1] * u) * v; };
  const hh = new Float32Array(px * px); for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) hh[y * px + x] = O.reduce((a, o) => a + o.a * vn(x, y, o), 0);
  const at = (x, y) => hh[((y + px) % px) * px + (x + px) % px], sx = new Float32Array(px * px), sy = new Float32Array(px * px); let ss = 0;
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) { const k = y * px + x; sx[k] = at(x + 1, y) - at(x - 1, y); sy[k] = at(x, y + 1) - at(x, y - 1); ss += sx[k] * sx[k] + sy[k] * sy[k]; }
  const kk = .5 / Math.sqrt(ss / (px * px));
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), im = g.createImageData(px, px), d = im.data;
  for (let k = 0; k < px * px; k++) { const nx = -sx[k] * kk, ny = -sy[k] * kk, l = Math.hypot(nx, ny, 1), i = k * 4; d[i] = (nx / l * .5 + .5) * 255; d[i + 1] = (ny / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const waveNormals = px => normalNoise(px, [[5, 13, 1], [9, 24, .55], [19, 41, .3], [37, 67, .17], [79, 113, .08]], 77003);       // 波峰沿一個方向拉長（示意）· crests stretched one way (illustrative)
const bumpNormals = px => normalNoise(px, [[6, 6, 1], [13, 13, .7], [27, 27, .5], [55, 55, .36], [111, 111, .22]], 4409);
/* 高程來源 → 出處文字（tilezen/joerd docs/attribution.md 要求的寫法；美國地質調查所的三種併成一句）
   elevation source → credit wording (as tilezen/joerd's docs/attribution.md asks; the three U.S. Geological Survey datasets share one sentence) */
const DEM_USGS = [[/^srtm/, 'SRTM'], [/^gmted/, 'GMTED2010'], [/^(ned|3dep)/, '3DEP']];
const DEM_OTHER = [[/^etopo/, 'ETOPO1 (NOAA)', 'ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration'],
  [/^eudem/, 'EU-DEM (Copernicus, EU)', 'Produced using Copernicus data and information funded by the European Union - EU-DEM layers'],
  [/^austria/, 'DGM Österreich (© offene Daten Österreichs)', '© offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich'],
  [/^nrcan/, 'CDEM (Open Government Licence – Canada)', 'Contains information licensed under the Open Government Licence – Canada'],
  [/^nzlinz/, 'LINZ (Crown copyright, New Zealand)', 'Copyright 2011 Crown copyright (c) Land Information New Zealand and the New Zealand Government. All rights reserved'],
  [/^kartverket/, '© Kartverket', '© Kartverket'],
  [/^uk_lidar/, '© Environment Agency 2015', '© Environment Agency copyright and/or database right 2015. All rights reserved'],
  [/^pgdc/, 'ArcticDEM', 'ArcticDEM: DEM(s) were created from DigitalGlobe, Inc., imagery and funded under National Science Foundation awards 1043681, 1559691, and 1542736']];
// 回傳 [畫面上的短標示, 說明裡的完整標示]；完整標示照 Terrain Tiles 文件（tilezen/joerd 的 attribution.md）的原文 · returns [the short on-image credit, the full credit for the notes], the latter in the wording of the Terrain Tiles attribution document
function demCredit(srcs) {
  const keys = [...srcs], used = new Set(), sh = [], full = [];
  const hit = re => { let h = false; keys.forEach(k => { if (re.test(k)) { used.add(k); h = true; } }); return h; };
  const usgs = DEM_USGS.filter(x => hit(x[0])).map(x => x[1]);
  if (usgs.length) { sh.push(usgs.join(', ') + ' (USGS)'); full.push(usgs.join(', ') + ' data courtesy of the U.S. Geological Survey'); }
  DEM_OTHER.forEach(([re, a, b]) => { if (hit(re)) { sh.push(a); full.push(b); } });
  const rest = keys.some(k => !used.has(k)) || !keys.length;          // 認不得的來源或讀不到標頭：請讀者看完整清單 · unknown sources or no header: point to the full list
  return ['Terrain Tiles (Mapzen)' + (sh.length ? ': ' + sh.join(', ') : '') + (rest ? L(' 等', ' and others') : ''),
    'Terrain Tiles (Mapzen)' + (full.length ? ': ' + full.join('; ') : '') + (rest ? L('；完整來源清單見地球儀「資料來源」', '; full source list in the globe\'s Sources dialog') : '')];
}

/* ---------- 風機的外形（示意）：塔架、機艙、葉輪各一份正規化的幾何，每部風機用實例矩陣縮放成自己的尺寸 ----------
   塔架高 1、底徑 1、頂徑 0.6，有兩道法蘭接縫、一扇門與門前的平台；機艙長 1（沿 x）、寬 0.41、高 0.43 的圓角箱形；葉輪半徑 1、轉軸沿 x、迎風面朝 −x，
   三片有扭轉與預彎的葉片加輪轂罩。外形是通用的三葉片風機，不是各廠牌的實際機型。lo＝遠處用的簡化版（比例相同，每部約 150 個三角形，細緻版約 2,400 個）。
   Turbine shapes (illustrative): one normalised geometry each for tower, nacelle and rotor, scaled per turbine through instance matrices. The tower is 1 high, 1 wide
   at the base and 0.6 at the top, with two flange seams, a door and its platform; the nacelle is a rounded box 1 long (along x), 0.41 wide and 0.43 high; the rotor
   has radius 1, its axis along x with the upwind side towards −x, three twisted, pre-bent blades and a spinner. A generic three-blade turbine, not any maker's model. lo = the simplified copy for distant turbines (same proportions,
   about 150 triangles each against about 2,400). */
const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const linRGB = (r, g, b) => new THREE.Vector3(lin(r), lin(g), lin(b));
function merge(parts) {                               // [{geo, color: [r, g, b]}] → 一個不帶索引、含頂點色的幾何 · one non-indexed geometry with vertex colours
  let nv = 0; const gs = parts.map(p => { const g = p.geo.index ? p.geo.toNonIndexed() : p.geo; if (g !== p.geo) p.geo.dispose(); nv += g.attributes.position.count; return g; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3); let o = 0;
  gs.forEach((g, k) => { if (!g.attributes.normal) g.computeVertexNormals(); pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    const c = parts[k].color || [1, 1, 1], m = g.attributes.position.count; for (let i = 0; i < m; i++) { col[(o + i) * 3] = c[0]; col[(o + i) * 3 + 1] = c[1]; col[(o + i) * 3 + 2] = c[2]; } o += m; g.dispose(); });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3)); return out;
}
function smooth(g) {                                  // 同一位置的頂點共用面積加權的平均法線（擠出的幾何原本是一面一個法線）· vertices at one position share an area-weighted normal (extruded geometry comes flat-shaded)
  const p = g.attributes.position.array, nv = p.length / 3, acc = new Map(), keys = new Array(nv), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < nv; i += 3) {
    a.fromArray(p, i * 3); b.fromArray(p, i * 3 + 3); c.fromArray(p, i * 3 + 6); b.sub(a); c.sub(a); b.cross(c);
    for (let k = 0; k < 3; k++) { const j = (i + k) * 3, key = keys[i + k] = Math.round(p[j] * 2e3) + ',' + Math.round(p[j + 1] * 2e3) + ',' + Math.round(p[j + 2] * 2e3), v = acc.get(key); if (v) v.add(b); else acc.set(key, b.clone()); }
  }
  acc.forEach(v => v.normalize()); const n = new Float32Array(nv * 3); keys.forEach((key, i) => acc.get(key).toArray(n, i * 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return g;
}
function towerGeo(lo) {
  if (lo) return merge([{ geo: new THREE.LatheGeometry([new THREE.Vector2(.5, 0), new THREE.Vector2(.3, 1)], 8) }]);
  const pts = []; [0, .33, .66, 1].forEach((y, k) => { pts.push(new THREE.Vector2(.5 - .2 * y, y)); if (k && k < 3) { pts.push(new THREE.Vector2(.5 - .2 * y + .012, y + .0015)); pts.push(new THREE.Vector2(.5 - .2 * y, y + .003)); } });
  const door = new THREE.BoxGeometry(.05, .03, .24); door.translate(.495, .024, 0);
  const step = new THREE.BoxGeometry(.2, .006, .34); step.translate(.58, .006, 0);
  return merge([{ geo: new THREE.LatheGeometry(pts, 28) }, { geo: door, color: [.25, .27, .3] }, { geo: step, color: [.55, .56, .57] }]);
}
function nacelleGeo(lo) {
  if (lo) return merge([{ geo: new THREE.BoxGeometry(.97, .42, .4) }]);
  const w = .34, h = .36, r = .08, s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: .88, bevelEnabled: true, bevelThickness: .06, bevelSize: .035, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -.44); g.rotateY(Math.PI / 2); return smooth(merge([{ geo: g }]));
}
function rotorGeo(lo) {
  // 葉片的剖面：[半徑, 弦長, 厚度, 扭轉角（度）, 圓度（1＝葉根的圓筒，0＝翼形）] · blade stations: [radius, chord, thickness, twist (deg), roundness (1 = the root cylinder, 0 = aerofoil)]
  const ALL = [[.03, .046, .046, 12, 1], [.07, .048, .046, 12, 1], [.12, .062, .041, 11, .5], [.19, .08, .033, 9, .1], [.26, .085, .026, 7, 0], [.38, .072, .019, 4.8, 0], [.52, .058, .013, 2.8, 0], [.66, .046, .009, 1.5, 0], [.8, .036, .0065, .6, 0], [.91, .028, .005, .1, 0], [.97, .019, .0035, 0, 0], [.995, .009, .002, 0, 0], [1, .002, .001, 0, 0]];
  const S = lo ? [0, 3, 5, 8, 12].map(i => ALL[i]) : ALL, K = lo ? 4 : 14, pos = [], idx = [];
  S.forEach(([r, c, t, tw, rho]) => {
    const b = tw * D2R, pre = -.035 * r * r;                                                    // 預彎：葉尖往迎風面彎 · pre-bend: the tip curves upwind
    for (let k = 0; k < K; k++) { const ph = 2 * Math.PI * k / K, cz = c * (.5 * Math.cos(ph) - .2 * (1 - rho)), tx = .5 * t * Math.sin(ph) * (1 - (1 - rho) * .38 * (1 - Math.cos(ph)));
      pos.push(tx * Math.cos(b) - cz * Math.sin(b) + pre, r, tx * Math.sin(b) + cz * Math.cos(b)); }
  });
  for (let q = 0; q < S.length - 1; q++) for (let k = 0; k < K; k++) { const a = q * K + k, b = q * K + (k + 1) % K, c = a + K, d = b + K; idx.push(a, b, c, b, d, c); }
  const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); blade.setIndex(idx); blade.computeVertexNormals();
  const parts = [0, 1, 2].map(i => { const g = blade.clone(); g.rotateX(i * 2 * Math.PI / 3); return { geo: g }; }); blade.dispose();
  const hn = lo ? 2 : 10, hp = [new THREE.Vector2(.05, -.05)]; for (let i = 0; i <= hn; i++) { const a = i / hn * Math.PI / 2; hp.push(new THREE.Vector2(Math.max(.0005, .05 * Math.cos(a)), .012 + .085 * Math.sin(a))); }
  const hubG = new THREE.LatheGeometry(hp, lo ? 6 : 20); hubG.rotateZ(Math.PI / 2); parts.push({ geo: hubG });
  return merge(parts);
}

/* ---------- 開啟 ---------- */
const MODES = ['eye', 'base', 'nac', 'obl'];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function open(f, H, fromBtn, at) {
  if (cur) close();
  const pane = document.getElementById('g-mapPane') || document.getElementById('globe'); if (!pane || !window.THREE) return;
  const c0 = H.center(f), sea = f.type !== 'onshore';
  const kx = 111320 * Math.cos(c0.lat * D2R), ky = 110574;
  const loc = { sea, xy: (lon, lat) => [(lon - c0.lon) * kx, (lat - c0.lat) * ky], ll: (x, y) => [c0.lon + x / kx, c0.lat + y / ky] };
  const tb = H.turbines(f), dm = H.dims(f), P = tb.P, n = P.length; if (!n) return;
  const NB = H.neighbours ? H.neighbours(f, 10) : [];        // 10 km 內其他營運中的風場（淡色一起畫）· neighbouring operating farms, drawn dimmer
  const hub = dm.hub, rotor = dm.rotor;
  let rad = 0; P.forEach(p => { rad = Math.max(rad, Math.hypot(p[0], p[1])); }); rad = Math.max(rad, 300);
  let ext = rad; NB.forEach(nb => { const [ox, oy] = loc.xy(nb.lon, nb.lat); nb.off = [ox, oy]; nb.t.P.forEach(p => { ext = Math.max(ext, Math.hypot(ox + p[0], oy + p[1])); }); });
  const EYE = sea ? 5 : 1.7;                                 // 眼睛高度：甲板約 5 m、地面 1.7 m · eye height: about 5 m on deck, 1.7 m on the ground
  const coarsePtr = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  // DOM
  const el = document.createElement('div'); el.id = 'g-scene'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', L('實景視角', 'Sea-level view'));
  el.innerHTML = `<canvas aria-label="${esc(L('站在風場裡環顧的 3D 畫面', '3D view from inside the wind farm'))}"></canvas>
    <div class="scn-bar"><button type="button" class="scn-back">↩ ${L('回到地球儀', 'Back to the globe')}</button><span class="scn-title">${esc(H.fname(f))}</span><span class="scn-sp"></span>
      <div class="sv-seg" role="group" aria-label="${esc(L('視角', 'Viewpoint'))}"><button type="button" data-v="eye" aria-pressed="true">${sea ? L('船上', 'On deck') : L('地面', 'Ground')}</button><button type="button" data-v="base" aria-pressed="false">${L('塔底仰望', 'Tower base')}</button><button type="button" data-v="nac" aria-pressed="false">${L('機艙頂', 'Nacelle top')}</button><button type="button" data-v="obl" aria-pressed="false">${L('俯瞰', 'Overview')}</button></div>
      <button type="button" data-v="link" aria-label="${esc(L('複製連結', 'Copy link'))}">🔗<span> ${L('複製連結', 'Copy link')}</span></button></div>
    <div class="sv-chip" role="status"></div>
    <div class="sv-map" aria-hidden="true"><canvas width="336" height="336"></canvas></div>
    <button type="button" class="sv-compass" aria-label="${esc(L('轉向正北', 'Face north'))}" title="${esc(L('轉向正北', 'Face north'))}"><span class="sv-rose"><i></i><b>N</b></span></button>
    <div class="sv-nav" role="group" aria-label="${esc(L('前往相鄰的站點', 'Go to a neighbouring stop'))}" hidden><div class="sv-pad"><span class="sv-ring"></span></div></div>
    <div class="sv-hint">${coarsePtr ? L('拖曳環顧 · 兩指縮放 · 點下方箭頭或風機前進', 'Drag to look around · pinch to zoom · tap an arrow below or a turbine to move') : L('拖曳環顧 · 滾輪縮放 · 點下方箭頭或風機前進（鍵盤 ← → ↑）', 'Drag to look around · scroll to zoom · click an arrow below or a turbine to move (keys ← → ↑)')}</div>
    <div class="scn-hud"></div><div class="scn-cr"></div><div class="scn-load">${L('載入影像與地形…', 'Loading imagery and terrain…')}</div>`;
  pane.appendChild(el);
  const canvas = el.querySelector('canvas');
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true }); } catch (e) { el.remove(); WW.toast(L('這個瀏覽器無法顯示 3D 畫面', 'This browser cannot show the 3D view')); return; }
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setClearColor(0xcedeea);
  const scene = new THREE.Scene();
  let alive = true;
  const camera = new THREE.PerspectiveCamera(60, 1, 0.4, 400000);
  /* ---------- 天空、雲、陽光與影子（都是示意）----------
     太陽固定在北半球的西南方、南半球的西北方，仰角 36°，不是此刻太陽的位置；雲是固定的雜訊，緩緩飄動，不是當天的天氣；天空同時當成環境光與海面的倒影。
     影子只算鏡頭附近（地面與塔底 ±1 km、機艙頂 ±1.8 km、俯瞰 ±3 km），由風機與基座投到地面、海面與風機上；地形本身不投影。
     Sky, clouds, sunlight and shadows (all illustrative): the sun is fixed in the south-west (north-west in the southern hemisphere) at 36°, not where it is now; the
     clouds are fixed noise drifting slowly, not today's weather; the sky is also the ambient light and the reflection on the water. Shadows are computed near the camera
     only (±1 km on the ground and at the tower base, ±1.8 km on the nacelle, ±3 km in the overview), cast by turbines and bases on ground, water and turbines; the
     terrain itself casts none. */
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const sunAz = (c0.lat < 0 ? 315 : 225) * D2R, sunEl = 36 * D2R, sunH = [Math.sin(sunAz), Math.cos(sunAz)];      // sunH＝太陽的水平方向（東、北）· the sun's horizontal direction (east, north)
  const sunDir = new THREE.Vector3(sunH[0] * Math.cos(sunEl), Math.sin(sunEl), -sunH[1] * Math.cos(sunEl));
  const noise = noiseTex(256), HOR = linRGB(206, 222, 234), ZEN = linRGB(52, 112, 196);
  const skyU = { uSun: { value: sunDir }, tN: { value: noise }, uT: { value: 0 }, uHor: { value: HOR }, uZen: { value: ZEN } };
  const skyMat = () => new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vDir; uniform vec3 uSun, uHor, uZen; uniform sampler2D tN; uniform float uT;
      float n(vec2 p){ return texture2D(tN, p).b; }
      float fbm(vec2 p){ return n(p)*.46 + n(p*2.03+.31)*.25 + n(p*4.01+.17)*.15 + n(p*8.07+.53)*.09 + n(p*16.1+.7)*.05; }
      void main(){
        vec3 d = normalize(vDir); float h = max(d.y, 0.0);
        vec3 col = mix(uHor, uZen, pow(h, 0.42));
        float sd = max(dot(d, uSun), 0.0);
        col += vec3(1.0, .93, .78) * (pow(sd, 5000.0) * 5.0 + pow(sd, 90.0) * .25 + pow(sd, 7.0) * .09);
        if (d.y > 0.004) {
          vec2 p = d.xz / (d.y + 0.16) * 0.085 + vec2(uT, uT * .6);
          float c = fbm(p), c2 = fbm(p + uSun.xz * 0.02);
          float cov = smoothstep(0.515, 0.60, c) * smoothstep(0.01, 0.14, d.y);
          vec3 cc = mix(vec3(1.0), vec3(.60, .64, .71), clamp((c2 - c) * 7.0 + smoothstep(.58, .78, c) * .6, 0.0, 1.0));
          col = mix(col, mix(uHor, cc, smoothstep(0.0, 0.25, d.y) * .8 + .2), cov * .95);
        }
        gl_FragColor = vec4(col, 1.0);
        #include <encodings_fragment>
      }` });
  const skyGeo = new THREE.SphereGeometry(1000, 32, 16), skyM = skyMat(), sky = new THREE.Mesh(skyGeo, skyM); sky.renderOrder = -100; sky.frustumCulled = false; scene.add(sky);
  const pm = new THREE.PMREMGenerator(renderer), skyScene = new THREE.Scene(), skyEnvM = skyMat(); skyScene.add(new THREE.Mesh(skyGeo, skyEnvM));
  const envRT = pm.fromScene(skyScene, 0, 1, 5000), env = envRT.texture; pm.dispose(); skyEnvM.dispose(); scene.environment = env;
  const SHM = coarsePtr || renderer.capabilities.maxTextureSize < 8192 ? 2048 : 4096;        // 影子貼圖：手機與較弱的顯示卡用 2048 · shadow map: 2048 on phones and weaker GPUs
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.25); sun.castShadow = true; sun.shadow.mapSize.set(SHM, SHM); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6;
  scene.add(sun); scene.add(sun.target);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, sea ? 0x1d3a52 : 0x5a5a40, 0.22));
  /* ---------- 地面：一張以站點為中心、中間密外圍疏的地形格網；衛星影像由著色器依世界座標取樣，高程到了才立起來 ----------
     影像四層：遠（±28 km 以上）、風場範圍、站點周圍 ±2.6 km、站點周圍 ±330 m（後兩層只有陸域風場，到站後載入）；外緣各自淡出，看不出接縫。
     近處另疊一層示意的細紋與起伏（固定的雜訊，不是實際地物），否則放大的衛星影像貼近看是一片模糊。高程載不到時格網是平的（海上場景沉在水面下 6 m）。
     The ground is one terrain grid centred on the stop, dense in the middle and coarse outside; the shader samples the imagery by world position and the grid takes
     its relief when the elevation arrives. Four imagery layers: far (±28 km or more), the farm, ±2.6 km and ±330 m around the stop (the last two onshore only, loaded
     on arrival), each faded at its edge. Close to the camera an illustrative grain and relief (fixed noise, not real features) is added, since magnified imagery is a
     blur up close. Without elevation the grid stays flat (6 m under the water in sea scenes). */
  const FILL = sea ? '#28506b' : '#6f7f5a', RNG = 28000, FAR = Math.max(RNG, Math.min(60000, rad + 14000));
  const span = Math.min(ext, rad + 8000) + 2500, fineSpan = Math.min(span + 600, rad + 1500);   // fineSpan：細的高程只涵蓋本場風機與站點 · the fine elevation covers only this farm's turbines and stops
  let mapDirty = true;                                               // 小地圖要重畫（轉頭、移動、影像到了）· the mini-map needs a redraw
  const patch = (cx, cy, s, maxTiles, px, zmax, onDone) => {
    const [lo0, la0] = loc.ll(cx - s, cy - s), [lo1, la1] = loc.ll(cx + s, cy + s);
    return imagery(loc, lo0, la0, lo1, la1, maxTiles, px, (pend, fail, blank) => { mapDirty = true; if (!pend && onDone) onDone(fail, blank); }, zmax, FILL);
  };
  let imgLeft = 2, farReady = false, demState = 'loading';           // demState：loading（載入中）／ok（有高程）／flat（載不到，平地）
  const settle = () => { if (!imgLeft && demState !== 'loading') el.querySelector('.scn-load').hidden = true; };
  const imgDone = fail => { if (!alive) return; if (fail) noteFail('img'); if (!--imgLeft) { farReady = true; tintWater(); settle(); } };
  const far = patch(0, 0, FAR, 100, 2048, 14, imgDone), mid = patch(0, 0, span, 144, coarsePtr ? 2048 : 3072, 17, imgDone);
  const bump = bumpNormals(256);
  const gU = { tFar: { value: far.tex }, tMid: { value: mid.tex }, tLoc: { value: mid.tex }, tNear: { value: mid.tex }, tDet: { value: noise }, tBump: { value: bump },
    bFar: { value: far.box }, bMid: { value: mid.box }, bLoc: { value: mid.box }, bNear: { value: mid.box }, uNearOn: { value: 0 }, uLocOn: { value: 0 }, uFill: { value: new THREE.Color(FILL).convertSRGBToLinear() } };
  const gMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  gMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, gU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; uniform sampler2D tFar, tMid, tLoc, tNear, tDet, tBump; uniform vec4 bFar, bMid, bLoc, bNear; uniform float uNearOn, uLocOn; uniform vec3 uFill;
      vec4 gSmp(sampler2D t, vec4 b){ vec2 uv = vec2((vWP.x - b.x) * b.z, (-vWP.z - b.y) * b.w); vec2 e = min(uv, 1.0 - uv); return vec4(sRGBToLinear(vec4(texture2D(t, uv).rgb, 1.0)).rgb, smoothstep(0.0, 0.06, min(e.x, e.y))); }`)
      .replace('#include <map_fragment>', `
      vec4 gf = gSmp(tFar, bFar); vec3 gc = mix(uFill, gf.rgb, gf.a); vec4 gm = gSmp(tMid, bMid); gc = mix(gc, gm.rgb, gm.a);
      vec4 gl = gSmp(tLoc, bLoc); gc = mix(gc, gl.rgb, gl.a * uLocOn); vec4 gn = gSmp(tNear, bNear); gc = mix(gc, gn.rgb, gn.a * uNearOn);
      float gd = distance(vWP, cameraPosition);
      float n1 = texture2D(tDet, vWP.xz / 9.0).r, n2 = texture2D(tDet, vWP.xz / 71.0).g, n3 = texture2D(tDet, vWP.xz / 1.9).r, n4 = texture2D(tDet, vWP.zx / 0.47).r, n5 = texture2D(tDet, vWP.zx / 27.0).g;
      n1 = clamp((n1 - 0.5) * 2.4 + 0.5, 0.0, 1.0); n3 = clamp((n3 - 0.5) * 2.6 + 0.5, 0.0, 1.0); n4 = clamp((n4 - 0.5) * 2.6 + 0.5, 0.0, 1.0);
      float k1 = 1.0 - smoothstep(40.0, 420.0, gd), k3 = 1.0 - smoothstep(4.0, 70.0, gd), k4 = 1.0 - smoothstep(1.5, 16.0, gd);
      gc *= mix(1.0, 0.70 + 0.60 * n1, k1 * 0.9) * mix(1.0, 0.80 + 0.40 * n2, (1.0 - smoothstep(300.0, 2600.0, gd)) * 0.8) * mix(1.0, 0.66 + 0.68 * n3, k3 * 0.85) * mix(1.0, 0.72 + 0.56 * n4, k4 * 0.8);
      gc = mix(gc, gc * mix(vec3(1.10, 1.02, 0.84), vec3(0.90, 1.04, 0.92), n5), k1 * 0.55);
      diffuseColor.rgb *= gc;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float bd = distance(vWP, cameraPosition);
        vec2 ba = texture2D(tBump, vWP.xz / 3.3).xy * 2.0 - 1.0, bb = texture2D(tBump, vWP.zx / 17.0).xy * 2.0 - 1.0, bc = texture2D(tBump, vWP.xz / 83.0).xy * 2.0 - 1.0;
        vec2 bn = ba * (1.0 - smoothstep(6.0, 40.0, bd)) + bb.yx * (1.0 - smoothstep(40.0, 260.0, bd)) * 0.8 + bc * (1.0 - smoothstep(300.0, 1500.0, bd)) * 0.5;
        normal = normalize(normal + (viewMatrix * vec4(bn.x, 0.0, bn.y, 0.0)).xyz * 0.9); }`);
  };
  // 格網：中心一格約 6.6 m，往外按雙曲正弦拉開到 ±28 km · the grid: about 6.6 m per cell at the centre, stretched by sinh out to ±28 km
  const GN = 300, GB = 5.8, gPos = new Float32Array((GN + 1) * (GN + 1) * 3), gIdx = new Uint32Array(GN * GN * 6);
  { let o = 0; for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const a = j * (GN + 1) + i, b = a + 1, c = a + GN + 1, d = c + 1; gIdx[o++] = a; gIdx[o++] = b; gIdx[o++] = c; gIdx[o++] = b; gIdx[o++] = d; gIdx[o++] = c; } }
  const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3)); gGeo.setIndex(new THREE.BufferAttribute(gIdx, 1));
  const ground = new THREE.Mesh(gGeo, gMat); ground.frustumCulled = false; ground.receiveShadow = true; scene.add(ground);
  const warp = t => RNG * Math.sinh(GB * t) / Math.sinh(GB);
  /* 高程：gC（遠，約 70–150 m 一格）與 gF（風場範圍，較細），在細格網的外緣 400 m 內漸漸換成粗的。場景的 y＝海拔 − h0（陸域風場 h0 是風場中心的海拔，海上是 0）；
     海底一律當成海平面。 elevation: gC (far, about 70–150 m cells) and gF (the farm, finer), blended over the outer 400 m of the fine grid. Scene y = elevation − h0
     (h0 is the elevation of the farm centre onshore, 0 at sea); the sea bed counts as sea level. */
  let gC = null, gF = null, h0 = 0, wMask = null;
  const rawH = (x, nn) => {
    if (!gC) return 0; const hc = gC.at(x, nn); if (!gF) return hc;
    const w = Math.min(1, (gF.half - Math.max(Math.abs(x), Math.abs(nn))) / 400); if (w <= 0) return hc;
    const hf = gF.at(x, nn); return w >= 1 ? hf : hc * (1 - w) + hf * w;
  };
  const hAt = (x, nn) => gC ? Math.max(0, rawH(x, nn)) - h0 : 0;
  const maskAt = (x, nn) => wMask[1] && Math.max(Math.abs(x), Math.abs(nn)) < wMask[1].half ? wMask[1] : wMask[0];
  const wet = (x, nn) => !!wMask && maskAt(x, nn).sea(x, nn);
  let gAt = null;                                                    // 格網目前以哪裡為中心 · where the grid is centred now
  function rebuildGround(cx, cn) {
    gAt = [cx, cn]; let o = 0;
    for (let j = 0; j <= GN; j++) { const nn = cn + warp(j / GN * 2 - 1); for (let i = 0; i <= GN; i++) { const x = cx + warp(i / GN * 2 - 1);
      // 海面下的地面往下沉 4 m（從岸邊起 70 m 內漸漸沉下去），遠處才不會與水面互搶深度 · ground under the water sinks 4 m (over 70 m from the shore) so it never fights the water for depth
      gPos[o++] = x; gPos[o++] = !gC ? (sea ? -6 : 0) : hAt(x, nn) - (wMask ? 4 * Math.min(1, maskAt(x, nn).off(x, nn) / 70) : 0); gPos[o++] = -nn; } }
    gGeo.attributes.position.needsUpdate = true; gGeo.computeVertexNormals(); gGeo.computeBoundingSphere();
    water.position.x = cx; water.position.z = -cn;
  }
  // 站點周圍的影像（陸域）：到站後載入 ±330 m（最高第 19 級；z 18–19 沒有影像的地方逐級退回）與 ±2.6 km（第 16 級），載不到就維持原本那層
  // imagery around the stop (onshore), loaded on arrival: ±330 m (up to zoom 19, stepping down where z 18–19 has none) and ±2.6 km (zoom 16); the layer below stays when one fails
  let near = null, nearAt = null, locP = null, locAt = null;
  const swap = (key, on, box, im) => { const old = gU[key].value; gU[key].value = im.tex; gU[box].value = im.box; gU[on].value = 1; if (old !== mid.tex && old !== im.tex) old.dispose(); };
  function loadNear(x, nn) {
    if (sea) return;
    if (!nearAt || Math.hypot(nearAt[0] - x, nearAt[1] - nn) >= 120) {
      nearAt = [x, nn];
      const load = zmax => { const im = patch(x, nn, 330, 64, 2048, zmax, (fail, blank) => {
        if (!alive || near !== im) { im.tex.dispose(); return; }
        if (blank && im.z > 16) { im.tex.dispose(); load(im.z - 1); return; }
        if (fail || blank) { im.tex.dispose(); near = null; return; }
        swap('tNear', 'uNearOn', 'bNear', im);
      }); near = im; };
      load(19);
    }
    if (!locAt || Math.hypot(locAt[0] - x, locAt[1] - nn) >= 900) {
      locAt = [x, nn];
      const im = patch(x, nn, 2600, 100, 2048, 16, fail => { if (!alive || locP !== im || fail) { im.tex.dispose(); if (locP === im) locP = null; return; } swap('tLoc', 'uLocOn', 'bLoc', im); });
      locP = im;
    }
  }
  /* ---------- 海面（示意的波紋與天空倒影）：海平面一整片，由遮罩決定哪裡看得到（見 waterMask；高程還沒到或載不到時，海上場景先用 Natural Earth 海岸線）----------
     the water (illustrative ripples and sky reflection): one sheet at sea level, shown where the mask says (see waterMask; until the elevation arrives, or without it,
     sea scenes use the Natural Earth coastline) */
  const nrm = waveNormals(256), WCOL = 0x06202f;
  const wU = { tWave: { value: nrm }, uOff: { value: new THREE.Vector2() }, uMaskC: { value: 0 }, uMaskF: { value: 0 }, tSeaC: { value: null }, tSeaF: { value: null }, bSeaC: { value: new THREE.Vector4() }, bSeaF: { value: new THREE.Vector4() }, uSea: { value: sea ? 1 : 0 } };
  const wm = new THREE.MeshStandardMaterial({ color: WCOL, roughness: .3, metalness: 0, envMap: env, envMapIntensity: .7, transparent: true, depthWrite: false });
  wm.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, wU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform sampler2D tWave, tSeaC, tSeaF; uniform vec2 uOff; uniform float uMaskC, uMaskF, uSea; uniform vec4 bSeaC, bSeaF;')
      .replace('#include <map_fragment>', `
      float wAl = uSea;
      if (uMaskC > 0.5) { wAl = texture2D(tSeaC, vec2((vWP.x - bSeaC.x) * bSeaC.z, (-vWP.z - bSeaC.y) * bSeaC.w)).r;
        if (uMaskF > 0.5) { vec2 uf = vec2((vWP.x - bSeaF.x) * bSeaF.z, (-vWP.z - bSeaF.y) * bSeaF.w); vec2 ef = min(uf, 1.0 - uf); wAl = mix(wAl, texture2D(tSeaF, uf).r, smoothstep(0.0, 0.03, min(ef.x, ef.y))); } }
      if (wAl < 0.004) discard; diffuseColor.a *= wAl;`)
      .replace('#include <normal_fragment_maps>', `
      float wd = distance(vWP, cameraPosition); vec2 wp = vWP.xz;
      vec2 wa = texture2D(tWave, wp / 47.0 + uOff).xy * 2.0 - 1.0, wb = texture2D(tWave, wp.yx / 11.3 - uOff * 2.3).xy * 2.0 - 1.0, wc = texture2D(tWave, wp / 263.0 + uOff * .4).xy * 2.0 - 1.0;
      vec2 wn = (wa * .5 + wb.yx * .42 * (1.0 - smoothstep(40.0, 700.0, wd)) + wc * .34) * mix(.6, .16, smoothstep(300.0, 12000.0, wd));
      normal = normalize((viewMatrix * vec4(normalize(vec3(wn.x, 1.0, wn.y)), 0.0)).xyz);`);
  };
  // 水面切成 128×128 格：整片海只有兩個超大三角形時深度精度不夠 · the sheet is finely divided: two giant triangles would not have the depth precision
  const water = new THREE.Mesh(new THREE.PlaneGeometry(RNG * 2.4, RNG * 2.4, 128, 128), wm); water.rotation.x = -Math.PI / 2; water.position.y = .15; water.renderOrder = 5; water.visible = sea; water.receiveShadow = true; scene.add(water);
  const farSea = new THREE.Mesh(new THREE.CircleGeometry(90000, 48), new THREE.MeshStandardMaterial(sea ? { color: WCOL, roughness: .3, envMap: env, envMapIntensity: .7 } : { color: 0x55653f, roughness: 1 }));
  farSea.rotation.x = -Math.PI / 2; farSea.position.y = sea ? -12 : -4; scene.add(farSea);
  const landRings = () => { const [l0, b0] = loc.ll(-FAR, -FAR), [l1, b1] = loc.ll(FAR, FAR); return H.land ? H.land(l0, b0, l1, b1) : []; };
  let coast = null;
  if (sea) { coast = coastMask(loc, landRings(), FAR, 1024); wU.tSeaC.value = coast.tex; wU.bSeaC.value = coast.box; wU.uMaskC.value = 1; }
  function tintWater() {                                             // 海水的底色：外海（離岸 400 m 以上）衛星影像的平均色 · water base colour: the mean imagery colour of the open sea (400 m+ out)
    if (!alive || !farReady || !wMask) return;
    const S = 96; let d;
    try { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(far.canvas, 0, 0, S, S); d = g.getImageData(0, 0, S, S).data; } catch (e) { return; }
    let r = 0, gg = 0, b = 0, m = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = far.x0 + (i + .5) / S * (far.x1 - far.x0), nn = far.y1 - (j + .5) / S * (far.y1 - far.y0); if (wMask[0].off(x, nn) < 400) continue;
      const q = (j * S + i) * 4; if (d[q] + d[q + 1] + d[q + 2] > 420) continue; r += d[q]; gg += d[q + 1]; b += d[q + 2]; m++;                        // 太亮的（雲、浪花、反光）不算 · skip bright pixels (cloud, surf, glint)
    }
    if (m < 40) return;
    const c = wm.color.setRGB(.012, .06, .1).lerp(new THREE.Color(r / m / 255, gg / m / 255, b / m / 255).convertSRGBToLinear(), .6);
    c.r = Math.max(c.r, .004); c.g = Math.max(c.g, .012); c.b = Math.max(c.b, .02); if (sea) farSea.material.color.copy(c);
  }
  const failed = {};
  function noteFail(kind) {                                          // 載不到影像或高程：在說明下面寫出來（各寫一次）· imagery or elevation missing: say so under the notes (once each)
    const h = el.querySelector('.scn-hud'); if (!h || failed[kind]) return; failed[kind] = 1; h.dataset.fail = '1'; h.classList.add('open'); el.classList.add('warn');
    h.insertAdjacentHTML('beforeend', '<div class="scn-warn">' + esc(kind === 'dem'
      ? L('地形高程載不到（離線或網路受限），地面以平地代替' + (sea ? '、海面依 Natural Earth 海岸線' : '') + '。', 'Terrain elevation could not be loaded (offline or restricted network); the ground stays flat' + (sea ? ' and the water follows the Natural Earth coastline' : '') + '.')
      : L('部分衛星影像載不到（離線或網路受限），地面以單色代替。', 'Some imagery could not be loaded (offline or restricted network); plain colours are used instead.')) + '</div>');
    fitCredit();
  }
  /* ---------- 風機與基座 ----------
     塔架、機艙、葉輪各用 InstancedMesh 畫出本場與相鄰風場的全部風機（幾百部也只有幾次繪製呼叫），分細緻（HI）與簡化（LO）兩組：離鏡頭超過
     「葉片長 × 30 ×（60° ÷ 視角）」的風機用簡化版（那時葉輪的直徑不到畫面高度的 6.4%，1080 像素高的畫面上約 70 像素，看不出差別），大風場才不會每格畫幾百萬個三角形。units 記下每一部的位置、
     是否離岸、尺寸與基座零件，高程到了再放到地面的高度（placeTurbines）。尺寸依各風場的輪轂高度與葉輪直徑：塔底直徑 D＝輪轂高的 5%（至少 2.6 m）、機艙長 nl＝葉片長的 23%（至少 5 m）；
     葉輪一律朝西、轉軸上仰 5°（示意）。陸域風機的塔底另畫一圈混凝土基座（示意），往下埋 1.6 m，坡地上才不會露出縫。
     Turbines and bases: InstancedMeshes for towers, nacelles and rotors draw every turbine of this farm and its neighbours (a few draw calls even for hundreds), in a
     detailed set (HI) and a simplified one (LO): turbines farther from the camera than blade length × 30 × (60° ÷ field of view) use the simplified copy (their rotor is
     then under 6.4% of the screen height, about 70 pixels on a 1080-pixel screen, with no visible difference), so that a large farm does not draw millions of triangles every frame. units keeps each turbine's position, whether it is offshore, its dimensions and base parts, and placeTurbines sets them on the ground once the elevation is in.
     Sizes follow each farm's hub height and rotor diameter: tower base diameter D = 5% of the hub height (2.6 m at least), nacelle length nl = 23% of the blade length
     (5 m at least); every rotor faces west with its shaft tilted up 5° (illustrative). Onshore, a concrete base ring (illustrative) reaches 1.6 m into the ground so
     that no gap shows on a slope. */
  const FACE = 270 * D2R;
  const units = [], bases = H.baseKeys(f, n);
  const addUnit = (x, nn, off, hh, rr, keys, i, real, main) => {            // real：實際機位（不是示意排列）；main：本場 · real: a real position, not the schematic layout; main: this farm
    const R = rr / 2, nl = Math.max(5, R * .23), u = { x, n: nn, off, real, main, hub: hh, R, D: Math.max(2.6, hh * .05), nl, nh: nl * .36, gy: 0, parts: [], rc: new THREE.Vector3(), phase: (units.length * 2.399963) % 6.283, w: 0 };
    if (keys) H.baseParts(keys[i]).forEach(part => { const m = new THREE.Mesh(part.geo, part.mat); m.scale.set(hh, hh, hh); m.position.set(x, 0, -nn); m.castShadow = m.receiveShadow = true; scene.add(m); u.parts.push(m); });
    units.push(u);
  };
  P.forEach((p, i) => addUnit(p[0], p[1], sea, hub, rotor, bases, i, !!tb.real, true));
  // 相鄰風場：淡色、各自的機位與尺寸，最多 600 部 · neighbours: paler, with their own positions and sizes, at most 600 turbines
  let nbCount = 0; const nbDrawn = [], nbPts = [];
  NB.forEach(nb => {
    if (nbCount >= 600) return; const [ox, oy] = nb.off, nbBases = H.baseKeys(nb.f, nb.t.P.length);
    nb.t.P.forEach((p, i) => { if (nbCount >= 600) return; nbCount++; nbPts.push([ox + p[0], oy + p[1]]); addUnit(ox + p[0], oy + p[1], nb.f.type !== 'onshore', nb.dims.hub, nb.dims.rotor, nbBases, i, !!nb.t.real, false); });
    nbDrawn.push(nb);
  });
  const M = units.length, white = new THREE.MeshStandardMaterial({ color: 0xf3f4f5, roughness: .46, metalness: 0, vertexColors: true, envMapIntensity: .9 }), pedMat = new THREE.MeshStandardMaterial({ color: 0xa9a79f, roughness: .95 });
  const cMain = new THREE.Color(1, 1, 1), cNb = new THREE.Color(.84, .86, .88);                   // 相鄰風場淡一點 · neighbours a little paler
  // setColorAt 第一次呼叫時依當時的 count 配置顏色陣列，所以先配置好再把 count 設成 0 · setColorAt sizes the colour array from the count at its first call, so allocate before zeroing the count
  const mkSet = lo => { const S = [towerGeo(lo), nacelleGeo(lo), rotorGeo(lo)].map(g => { const m = new THREE.InstancedMesh(g, white, M); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.setColorAt(0, cMain); m.count = 0; scene.add(m); return m; }); return { tower: S[0], nac: S[1], rot: S[2], all: S }; };
  const HI = mkSet(false), LO = mkSet(true), iPed = new THREE.InstancedMesh(new THREE.CylinderGeometry(.66, .7, 1, 16), pedMat, M); iPed.receiveShadow = true; iPed.frustumCulled = false; scene.add(iPed);
  const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-Math.cos(FACE), -Math.sin(FACE))), qBase = qYaw.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -5 * D2R));
  const m4 = new THREE.Matrix4(), o3 = new THREE.Vector3(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), q4 = new THREE.Quaternion(), xAxis = new THREE.Vector3(1, 0, 0);
  let lodDirty = true, nHi = 0;
  // 依鏡頭的位置與視角分成細緻與簡化兩組，有風機換組或位置變了（force）才重寫實例矩陣 · split by camera position and field of view; matrices are rewritten only when a turbine changes set or has moved (force)
  function placeTurbines(force) {
    const k = 30 * 60 / camera.fov, c = camera.position; let ch = force;
    for (let i = 0; i < M; i++) { const u = units[i], hi = Math.hypot(u.x - c.x, u.gy + u.hub - c.y, -u.n - c.z) < u.R * k * (u.hi ? 1.15 : 1); if (hi !== u.hi) { u.hi = hi; ch = true; } }
    if (!ch) return;
    let a = 0, b = 0;
    units.forEach((u, i) => {
      const S = u.hi ? HI : LO, j = u.slot = u.hi ? a++ : b++, col = u.main ? cMain : cNb;
      o3.set(u.x, u.gy, -u.n);
      m4.compose(o3, qYaw, s3.set(u.D, u.hub - u.nh * .5, u.D)); S.tower.setMatrixAt(j, m4); S.tower.setColorAt(j, col);
      v3.set(u.nl * .12, u.hub, 0).applyQuaternion(qYaw).add(o3); m4.compose(v3, qBase, s3.set(u.nl, u.nl, u.nl)); S.nac.setMatrixAt(j, m4); S.nac.setColorAt(j, col); S.rot.setColorAt(j, col);
      u.rc.set(-(u.nl * .38 + u.R * .045), u.hub + u.nl * .033, 0).applyQuaternion(qYaw).add(o3);                    // 葉輪中心 · the rotor centre
      v3.set(u.x, u.gy - .55, -u.n); m4.compose(v3, qYaw, u.off ? s3.set(1e-4, 1e-4, 1e-4) : s3.set(u.D, 2.1, u.D)); iPed.setMatrixAt(i, m4);
    });
    nHi = a; HI.all.forEach(m => { m.count = a; }); LO.all.forEach(m => { m.count = b; });
    [HI, LO].forEach(S => S.all.forEach(m => { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; })); iPed.instanceMatrix.needsUpdate = true;
  }
  function spinRotors(t) {
    for (let i = 0; i < M; i++) { const u = units[i]; q4.setFromAxisAngle(xAxis, u.phase + t * u.w).premultiply(qBase); m4.compose(u.rc, q4, s3.set(u.R, u.R, u.R)); (u.hi ? HI : LO).rot.setMatrixAt(u.slot, m4); }
    HI.rot.instanceMatrix.needsUpdate = LO.rot.instanceMatrix.needsUpdate = true;
  }

  /* ---------- 站點：每部風機一個，站在它旁邊、背對最近的鄰機那一側，離塔約 1.25 ×（輪轂高＋葉片長）；相鄰的站點互相連通 ----------
     最近的 6 部裡、方向彼此相差 55° 以上的最多 4 部連成路線（第一部一定連，其餘要在機距中位數的 3.2 倍內）；
     分成幾群的風場再把最近的兩群連起來，所以從任何一站都走得到每一站。站點是本站排出的觀看位置，不是實際的道路或航道。
     One stop per turbine, beside it on the side away from its nearest neighbour, about 1.25 × (hub height + blade length) from the tower. Each stop links to up to four of
     its six nearest turbines that lie 55°+ apart (the nearest always, the others within 3.2 × the median spacing); separate groups are then joined through their closest
     pair, so every stop can be reached from any other. Stops are viewing positions set by this site, not real roads or shipping routes. */
  const near6 = P.map((p, i) => { const b = []; for (let j = 0; j < n; j++) { if (j === i) continue; const d = Math.hypot(P[j][0] - p[0], P[j][1] - p[1]);
    if (b.length < 6 || d < b[5][0]) { let k = b.length; b.push(null); while (k > 0 && b[k - 1][0] > d) { b[k] = b[k - 1]; k--; } b[k] = [d, j]; if (b.length > 6) b.length = 6; } } return b; });
  const dMed = n > 1 ? near6.map(a => a[0][0]).sort((a, b) => a - b)[Math.floor(n / 2)] : 600;
  const OFF = Math.max(sea ? 200 : 90, 1.25 * (hub + rotor / 2));
  const SP = P.map((p, i) => {
    if (n < 2) return { x: p[0] + sunH[0] * OFF, n: p[1] + sunH[1] * OFF, links: [], alt: [[p[0] - sunH[0] * OFF, p[1] - sunH[1] * OFF], [p[0] - sunH[1] * OFF, p[1] + sunH[0] * OFF], [p[0] + sunH[1] * OFF, p[1] - sunH[0] * OFF]] };
    const q = P[near6[i][0][1]], d = near6[i][0][0], ux = d > 1 ? (q[0] - p[0]) / d : 1, uy = d > 1 ? (q[1] - p[1]) / d : 0, along = Math.min(OFF, Math.max(d * .5, OFF * .55));
    let px = -uy, py = ux; if (px * sunH[0] + py * sunH[1] < 0) { px = -px; py = -py; }      // 往太陽那一側偏一點，看過去是順光 · offset towards the sun, so the turbine is front-lit
    const side = Math.max(sea ? 45 : 14, rotor * .16);
    // alt：站點落在海裡時（陸域風場，高程到了才知道）可以改站的另外三個位置 · alt: three other places to stand when the stop turns out to be in the sea (onshore farms, known once the elevation is in)
    return { x: p[0] - ux * along + px * side, n: p[1] - uy * along + py * side, links: [],
      alt: [[p[0] - ux * along - px * side, p[1] - uy * along - py * side], [p[0] + ux * along + px * side, p[1] + uy * along + py * side], [p[0] + ux * along - px * side, p[1] + uy * along - py * side]] };
  });
  const link = (i, j) => { if (!SP[i].links.includes(j)) SP[i].links.push(j); if (!SP[j].links.includes(i)) SP[j].links.push(i); };
  P.forEach((p, i) => { const acc = [];
    near6[i].forEach(([d, j]) => { if (acc.length >= 4 || (acc.length && d > dMed * 3.2)) return; const a = Math.atan2(P[j][0] - p[0], P[j][1] - p[1]); if (acc.every(b => Math.abs(wrap(a - b)) > 55 * D2R)) { acc.push(a); link(i, j); } }); });
  if (n > 1 && n <= 4000) {                                          // 把分開的幾群連起來（每一輪各群連到最近的另一群）· join separate groups (each round links every group to its nearest other group)
    const comp = new Int32Array(n);
    const label = () => { comp.fill(-1); let c = 0; for (let s = 0; s < n; s++) { if (comp[s] >= 0) continue; const q = [s]; comp[s] = c; while (q.length) { const k = q.pop(); SP[k].links.forEach(j => { if (comp[j] < 0) { comp[j] = c; q.push(j); } }); } c++; } return c; };
    for (let round = 0, c = label(); c > 1 && round < 12; round++, c = label()) {
      const best = Array.from({ length: c }, () => [Infinity, -1, -1]);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (comp[i] === comp[j]) continue; const d = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]);
        if (d < best[comp[i]][0]) best[comp[i]] = [d, i, j]; if (d < best[comp[j]][0]) best[comp[j]] = [d, i, j]; }
      best.forEach(b => { if (b[1] >= 0) link(b[1], b[2]); });
    }
  }

  // 鏡頭狀態：站點、視角、朝向（方位角，0＝北、順時針）、仰角、視野 · camera state: stop, viewpoint, heading (azimuth, 0 = north, clockwise), pitch, field of view
  // auto：視線還是站點預設的方向（沒有被拖曳、按鍵或連結改過），高程到了可以重新對準風機 · auto: still the stop's default aim (not changed by a drag, a key or a link), so it may be re-aimed when the elevation arrives
  const V = { sp: 0, mode: 'eye', yaw: 0, pitch: 0, fov: 60, pos: new THREE.Vector3(), move: null, auto: true };
  { let best = 0, bd = -Infinity; P.forEach((p, i) => { const d = p[0] * sunH[0] + p[1] * sunH[1]; if (d > bd) { bd = d; best = i; } }); V.sp = best; }   // 進場：太陽那一側最外面的風機，順光看進風場 · entry: the outermost turbine on the sun side, looking into the farm with the light
  const yawTo = (fx, fn, tx, tn) => Math.atan2(tx - fx, tn - fn);
  const dOv = rad < 1600 ? Math.max(900, rad * 1.35) : 2400;         // 俯瞰時離那部風機多遠 · how far the overview stands from the turbine
  scene.fog = new THREE.Fog(0, Math.max(4000, dOv * 3), Math.max(30000, dOv * 14)); scene.fog.color.setRGB(HOR.x, HOR.y, HOR.z);   // 霧色＝天空的地平線色 · the fog takes the sky's horizon colour
  function standAt(i, mode) {                                        // 回傳 {pos, yaw, pitch, fov} · where the camera stands for a stop and a viewpoint
    const s = SP[i], p = P[i], u = units[i], gy = u.gy;              // gy：這部風機塔底的高度 · the height of this turbine's tower base
    if (mode === 'base') {                                           // 塔底：離塔幾公尺（海上隔著基座約 34 m）往上看 · a few metres from the tower (about 34 m at sea, clear of the foundation), looking up
      const d = Math.hypot(s.x - p[0], s.n - p[1]) || 1, r = u.D * .5 + (sea ? 34 : 12), x = p[0] + (s.x - p[0]) / d * r, nn = p[1] + (s.n - p[1]) / d * r;
      return { pos: new THREE.Vector3(x, hAt(x, nn) + EYE, -nn), yaw: yawTo(x, nn, p[0], p[1]), pitch: (sea ? 50 : 58) * D2R, fov: 72 };
    }
    if (mode === 'nac') {                                            // 機艙頂：站在機艙尾端，預設背對葉輪、朝風場中心那一側看（回頭看得到葉片掃過）
      let cx = 0, cn = 0; P.forEach(q => { cx += q[0]; cn += q[1]; }); cx /= n; cn /= n;                    // on the nacelle roof near its tail, facing away from the rotor towards the farm centre
      let a = n > 1 && Math.hypot(cx - p[0], cn - p[1]) > 50 ? yawTo(p[0], p[1], cx, cn) : FACE + Math.PI * .6, dl = wrap(a - FACE);
      if (Math.abs(dl) < 150 * D2R) { dl = (dl < 0 ? -1 : 1) * 150 * D2R; a = FACE + dl; }
      const t = Math.min(u.nl * .5 / Math.max(.05, Math.abs(Math.cos(dl))), u.nl * .18 / Math.max(.05, Math.abs(Math.sin(dl)))) * .92;
      const ex = p[0] - Math.sin(FACE) * u.nl * .12 + Math.sin(a) * t, en = p[1] - Math.cos(FACE) * u.nl * .12 + Math.cos(a) * t;     // 機艙中心在塔軸後方 0.12 個機艙長 · the nacelle centre sits 0.12 nacelle lengths behind the tower axis
      return { pos: new THREE.Vector3(ex, gy + hub + u.nl * .215 + 1.75, -en), yaw: a, pitch: -8 * D2R, fov: 66 };                       // 機艙頂在輪轂高上方 0.215 個機艙長 · the roof is 0.215 nacelle lengths above hub height
    }
    if (mode === 'obl') {                                            // 俯瞰：從太陽那一側、約 28° 的仰角看這部風機與周圍 · overview from the sun side at about 28°
      const x = p[0] + sunH[0] * dOv, nn = p[1] + sunH[1] * dOv;
      return { pos: new THREE.Vector3(x, Math.max(gy + Math.tan(28 * D2R) * dOv, hAt(x, nn) + 60), -nn), yaw: yawTo(x, nn, p[0], p[1]), pitch: -24 * D2R, fov: 55 };
    }
    const q = n > 1 ? P[near6[i][0][1]] : p, y = hAt(s.x, s.n);     // 站在地面上；風機在高處或低處時視線跟著抬高或壓低 · stand on the ground; the aim rises or drops with a turbine on higher or lower ground
    return { pos: new THREE.Vector3(s.x, y + EYE, -s.n), yaw: yawTo(s.x, s.n, p[0] + (q[0] - p[0]) * .2, p[1] + (q[1] - p[1]) * .2), pitch: Math.max(-10, Math.min(24, Math.atan2(gy - y + hub * .55, Math.hypot(s.x - p[0], s.n - p[1])) / D2R * .62)) * D2R, fov: 60 };
  }
  function afterMove() {                                             // 到站後：地形格網與站點周圍的影像、箭頭、位置說明、小地圖 · on arrival: the terrain grid and local imagery, arrows, the position chip, the mini-map
    const ground = V.mode === 'eye' || V.mode === 'base', x = ground ? V.pos.x : P[V.sp][0], nn = ground ? -V.pos.z : P[V.sp][1];   // 機艙頂與俯瞰以那部風機為中心 · nacelle and overview centre on the turbine
    if (!gAt || Math.hypot(gAt[0] - x, gAt[1] - nn) > (gC ? 1 : 4000)) rebuildGround(x, nn);             // 平地不必每站重建 · a flat grid need not be rebuilt at every stop
    loadNear(x, nn);
    aimSun(); arrows(); chip(); mapDirty = true;
  }
  // 影子的範圍跟著鏡頭：地面與塔底以站的地方為中心，機艙頂與俯瞰以那部風機為中心；走動途中以鏡頭為中心
  // the shadow box follows the camera: centred on where you stand on the ground and at the tower base, on the turbine for the nacelle and the overview, and on the camera while walking
  function aimSun() {
    const hi = (V.mode === 'nac' || V.mode === 'obl') && !V.move, sz = V.mode === 'obl' ? 3000 : V.mode === 'nac' ? 1800 : 1000, c = sun.shadow.camera;
    const x = hi ? P[V.sp][0] : V.pos.x, nn = hi ? P[V.sp][1] : -V.pos.z;
    sun.target.position.set(x, hAt(x, nn), -nn); sun.position.copy(sun.target.position).addScaledVector(sunDir, 5000);
    if (c.right !== sz) { c.left = c.bottom = -sz; c.right = c.top = sz; c.near = 500; c.far = 11000; c.updateProjectionMatrix(); }
  }
  function go(i, mode, instant, keep) {
    mode = MODES.includes(mode) ? mode : 'eye'; i = Math.max(0, Math.min(n - 1, i | 0));
    const to = standAt(i, mode); V.sp = i; V.mode = mode; V.auto = !keep; if (keep) { to.yaw = V.yaw; to.pitch = V.pitch; to.fov = V.fov; }
    el.querySelectorAll('.sv-seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === mode ? 'true' : 'false'));
    if (instant || reduced()) { V.pos.copy(to.pos); V.yaw = to.yaw; V.pitch = to.pitch; V.fov = to.fov; V.move = null; afterMove(); return; }
    V.move = { t0: performance.now(), dur: Math.min(2.2, .7 + V.pos.distanceTo(to.pos) / 900), p0: V.pos.clone(), p1: to.pos, y0: V.yaw, dy: wrap(to.yaw - V.yaw), pt0: V.pitch, pt1: to.pitch, f0: V.fov, f1: to.fov };
    navEl.hidden = true; chip();
  }
  function turnTo(yaw) {                                             // 原地轉向 · turn on the spot
    if (V.move) return; V.auto = false; if (reduced()) { V.yaw = yaw; mapDirty = true; return; }
    V.move = { t0: performance.now(), dur: .45, p0: V.pos.clone(), p1: V.pos.clone(), y0: V.yaw, dy: wrap(yaw - V.yaw), pt0: V.pitch, pt1: V.pitch, f0: V.fov, f1: V.fov, turn: true };
  }
  // 導航盤：畫面下方一個傾斜的圓盤，上面的箭頭指向相連的站點（HTML 按鈕，鍵盤與讀屏都用得到）；方向太接近的只留一個
  // the pad: a tilted disc at the bottom whose arrows point to the linked stops (HTML buttons, so keyboards and screen readers reach them); directions too close together keep one
  const navEl = el.querySelector('.sv-nav'), navPad = el.querySelector('.sv-pad'); let navB = [];
  function arrows() {
    navB.forEach(b => b.el.remove()); navB = []; if (V.mode !== 'eye') { navEl.hidden = true; return; }
    const s = SP[V.sp], used = [];
    s.links.map(j => [Math.hypot(SP[j].x - s.x, SP[j].n - s.n), j]).sort((a, b) => a[0] - b[0]).forEach(([dist, j]) => {
      const t = SP[j], a = yawTo(s.x, s.n, t.x, t.n); if (used.some(b => Math.abs(wrap(a - b)) < 28 * D2R)) return; used.push(a);
      const d = Math.round(dist / 10) * 10, b = document.createElement('button'); b.type = 'button'; b.className = 'sv-go';
      b.setAttribute('aria-label', L(`前往站點 ${j + 1}（約 ${WW.int(d)} m）`, `Go to stop ${j + 1} (about ${WW.int(d)} m)`)); b.title = b.getAttribute('aria-label');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 21.5 18h-5.6L12 12.2 8.1 18H2.5z"/></svg>'; b.onclick = () => { if (!V.move) go(j, 'eye', false, true); };
      navPad.appendChild(b); navB.push({ el: b, a, to: j });
    });
    navEl.hidden = !navB.length; turnNav(true);
  }
  const rose = el.querySelector('.sv-rose'); let navYaw = null;
  function turnNav(force) {                                          // 羅盤與箭頭跟著視線轉 · the compass and the arrows follow the heading
    if (!force && navYaw === V.yaw) return; navYaw = V.yaw; rose.style.transform = 'rotate(' + (-V.yaw / D2R).toFixed(1) + 'deg)';
    navB.forEach(b => { b.el.style.transform = 'rotate(' + ((b.a - V.yaw) / D2R).toFixed(1) + 'deg) translateY(calc(var(--svr,80px) * -1))'; });
  }
  // 位置說明、小地圖、羅盤 · position chip, mini-map, compass
  function chip() {
    const d = Math.round(Math.hypot(V.pos.x - P[V.sp][0], -V.pos.z - P[V.sp][1])), k = `${V.sp + 1}／${n}`, ke = `${V.sp + 1} of ${n}`, up = Math.round(hub + units[V.sp].nl * .215 + 1.75), elev = gC ? Math.round(rawH(V.pos.x, -V.pos.z)) : 0;
    const where = { eye: L(`站點 ${k}`, `Stop ${ke}`), base: L(`站點 ${k} · 塔底`, `Stop ${ke} · tower base`),
      nac: L(`站點 ${k} · 機艙頂（離${sea ? '海面' : '地'} ${up} m）`, `Stop ${ke} · nacelle top (${up} m above the ${sea ? 'sea' : 'ground'})`), obl: L(`站點 ${k} · 俯瞰`, `Stop ${ke} · overview`) }[V.mode];
    el.querySelector('.sv-chip').innerHTML = '<b>' + esc(where) + '</b>' + ((V.mode === 'eye' || V.mode === 'base') && !V.move ? '<span>' + esc(L(`離這部風機 ${WW.int(d)} m`, `${WW.int(d)} m from this turbine`)) + '</span>' : '')
      + (!sea && gC && (V.mode === 'eye' || V.mode === 'base') && !V.move ? '<span>' + esc(L(`地面海拔約 ${WW.int(elev)} m`, `Ground about ${WW.int(elev)} m above sea level`)) + '</span>' : '') + (tb.real ? '' : '<span class="sv-sch">' + esc(L('示意排列', 'Schematic layout')) + '</span>');
  }
  const mapC = el.querySelector('.sv-map canvas'), mg = mapC.getContext('2d');
  function drawMap() {                                               // 北在上；白點是本場的風機、淡點是相鄰風場，藍點與扇形是自己與視線 · north up: white dots are this farm, pale dots neighbours, the blue dot and wedge are you and your view
    const S = 336, x = V.pos.x, nn = -V.pos.z, half = V.mode === 'obl' ? Math.max(700, dOv * 1.3) : Math.max(700, Math.min(dMed * 3.2, 3500)), k = S / (half * 2);   // 俯瞰時鏡頭在場外，範圍放大到看得到風機 · the overview stands outside the farm, so the map widens to keep the turbines in
    mg.clearRect(0, 0, S, S); mg.save(); mg.beginPath(); mg.arc(S / 2, S / 2, S / 2, 0, 7); mg.clip();
    mg.fillStyle = sea ? '#16384f' : '#59664a'; mg.fillRect(0, 0, S, S);
    const im = mid, ix = c => (c - im.x0) / (im.x1 - im.x0) * im.canvas.width, iy = c => (im.y1 - c) / (im.y1 - im.y0) * im.canvas.height;
    try { mg.drawImage(im.canvas, ix(x - half), iy(nn + half), ix(x + half) - ix(x - half), iy(nn - half) - iy(nn + half), 0, 0, S, S); } catch (e) { /* 影像還沒到 · imagery not there yet */ }
    mg.fillStyle = 'rgba(8,12,18,.28)'; mg.fillRect(0, 0, S, S);
    const X = c => S / 2 + (c - x) * k, Y = c => S / 2 - (c - nn) * k;
    mg.strokeStyle = 'rgba(255,255,255,.55)'; mg.lineWidth = 2; SP[V.sp].links.forEach(j => { mg.beginPath(); mg.moveTo(X(SP[V.sp].x), Y(SP[V.sp].n)); mg.lineTo(X(SP[j].x), Y(SP[j].n)); mg.stroke(); });
    const dot = (px, py, main) => { const a = X(px), b = Y(py); if (a < -8 || b < -8 || a > S + 8 || b > S + 8) return; mg.beginPath(); mg.arc(a, b, main ? 6 : 4.5, 0, 7); mg.fillStyle = main ? '#fff' : 'rgba(255,255,255,.55)'; mg.fill(); mg.lineWidth = 2; mg.strokeStyle = 'rgba(0,0,0,.55)'; mg.stroke(); };
    nbPts.forEach(p => dot(p[0], p[1], false)); P.forEach(p => dot(p[0], p[1], true));
    const hf = Math.atan(Math.tan(camera.fov * D2R / 2) * camera.aspect), r = S * .36;
    const gr2 = mg.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, r); gr2.addColorStop(0, 'rgba(90,170,255,.75)'); gr2.addColorStop(1, 'rgba(90,170,255,0)');
    mg.fillStyle = gr2; mg.beginPath(); mg.moveTo(S / 2, S / 2); mg.arc(S / 2, S / 2, r, V.yaw - hf - Math.PI / 2, V.yaw + hf - Math.PI / 2); mg.closePath(); mg.fill();
    mg.beginPath(); mg.arc(S / 2, S / 2, 9, 0, 7); mg.fillStyle = '#3b8cff'; mg.fill(); mg.lineWidth = 4; mg.strokeStyle = '#fff'; mg.stroke();
    mg.restore();
    const bar = [100, 200, 500, 1000, 2000].find(b => b * k > 60) || 2000;
    mg.fillStyle = 'rgba(8,12,18,.62)'; mg.fillRect(S / 2 - bar * k / 2 - 10, S - 50, bar * k + 20, 30); mg.fillStyle = '#fff'; mg.fillRect(S / 2 - bar * k / 2, S - 28, bar * k, 3); mg.font = '600 20px system-ui,sans-serif'; mg.textAlign = 'center'; mg.fillText(bar >= 1000 ? bar / 1000 + ' km' : bar + ' m', S / 2, S - 32);
  }
  el.querySelector('.sv-compass').onclick = () => turnTo(0);
  /* ---------- 操作：拖曳轉頭（像街景那樣抓著畫面拖）、滾輪或兩指縮放（改視野角）、點風機走過去、方向鍵 ----------
     drag to look around (the picture follows the pointer, as in a street view), scroll or pinch to zoom (the field of view), click a turbine to walk to it, arrow keys */
  const pts = new Map(); let drag = null, pinch = null;
  const va = new THREE.Vector3(), vb = new THREE.Vector3();
  function pick(cx, cy) {                                            // 畫面上離游標最近的一根塔架（本場，26 px 內）· the tower nearest the pointer on screen (this farm, within 26 px)
    const w = canvas.clientWidth, h = canvas.clientHeight, e = camera.matrixWorldInverse.elements; let best = -1, bd = 26;
    for (let i = 0; i < n; i++) {
      const x = P[i][0], z = -P[i][1], gy = units[i].gy; if (e[2] * x + e[6] * gy + e[10] * z + e[14] > -2 || e[2] * x + e[6] * (gy + hub) + e[10] * z + e[14] > -2) continue;   // 在鏡頭後面 · behind the camera
      va.set(x, gy, z).project(camera); vb.set(x, gy + hub, z).project(camera);
      const ax = (va.x + 1) / 2 * w, ay = (1 - va.y) / 2 * h, bx = (vb.x + 1) / 2 * w, by = (1 - vb.y) / 2 * h, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
      const t = l2 ? Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / l2)) : 0, d = Math.hypot(cx - ax - dx * t, cy - ay - dy * t);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  const zoom = k => { V.fov = Math.max(18, Math.min(88, V.fov * k)); mapDirty = true; };
  const span2 = () => { const a = [...pts.values()]; return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1; };
  const onDown = e => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    if (pts.size === 2) { drag = null; pinch = { d: span2(), fov: V.fov }; } else if (pts.size === 1) drag = { x: e.clientX, y: e.clientY, yaw: V.yaw, pitch: V.pitch, moved: 0 };
    hideHint();
  };
  const onMoveP = e => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size === 2) { V.fov = Math.max(18, Math.min(88, pinch.fov * pinch.d / span2())); mapDirty = true; return; }
    if (!drag) { if (!pts.size && e.pointerType === 'mouse') { const r = canvas.getBoundingClientRect(); canvas.style.cursor = !V.move && pick(e.clientX - r.left, e.clientY - r.top) >= 0 ? 'pointer' : ''; } return; }
    const k = camera.fov * D2R / canvas.clientHeight, dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
    if (V.move && !V.move.turn) return;                              // 走動中不轉頭 · no turning while walking
    if (V.move) V.move = null;
    V.yaw = drag.yaw - dx * k; V.pitch = Math.max(-85 * D2R, Math.min(88 * D2R, drag.pitch + dy * k)); V.auto = false; mapDirty = true;
  };
  const onUp = e => {
    pts.delete(e.pointerId); if (pinch) { if (pts.size < 2) pinch = null; drag = null; return; }
    const d = drag; drag = null; if (!d || d.moved > 5 || V.move || e.type === 'pointercancel') return;
    const r = canvas.getBoundingClientRect(), i = pick(e.clientX - r.left, e.clientY - r.top); if (i < 0) return;
    if (i === V.sp && V.mode === 'eye') go(i, 'base'); else go(i, V.mode === 'obl' || V.mode === 'base' ? 'eye' : V.mode);      // 點眼前這部：走到塔底；點別部：走到那一站 · this turbine: walk to its base; another: go to its stop
  };
  const onWheel = e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.08 : .926); hideHint(); };
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMoveP); canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp); canvas.addEventListener('wheel', onWheel, { passive: false });
  const hint = el.querySelector('.sv-hint'); let hintT = setTimeout(() => hideHint(), 9000);
  function hideHint() { clearTimeout(hintT); hint.classList.add('off'); }
  const onKey = e => {
    if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tg = e.target; if (tg && tg.nodeType === 1 && tg !== document.body && tg !== document.documentElement && !el.contains(tg)) return;   // 焦點在場景外的控制項（工具列、時間軸）：按鍵交給它 · focus on a control outside the scene: the key is its own
    // 場景開著時，地球儀的單鍵快捷鍵（← → 換年份、+ − 縮放、空白鍵播放、/ ? Home [ ]）不能作用在後面看不到的地球儀上；只擋事件傳遞，按鈕上的空白鍵照常有效
    // while the scene is open the globe's single-key shortcuts (← → year, + − zoom, Space play, / ? Home [ ]) must not act on the hidden globe; only propagation stops, so Space still presses a button
    if (e.code === 'Space' || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', '+', '=', '-', '_', '/', '?', 'Home', '[', ']'].includes(e.key)) e.stopPropagation();
    if (e.key === 'ArrowLeft') { V.yaw -= 12 * D2R; V.auto = false; mapDirty = true; } else if (e.key === 'ArrowRight') { V.yaw += 12 * D2R; V.auto = false; mapDirty = true; }
    else if (e.key === 'ArrowUp') {                                  // 往視線方向最近的那一站 · the linked stop closest to where you are looking
      if (V.mode !== 'eye' || V.move) return; const s = SP[V.sp]; let best = -1, bd = .3;
      s.links.forEach(j => { const c = Math.cos(yawTo(s.x, s.n, SP[j].x, SP[j].n) - V.yaw); if (c > bd) { bd = c; best = j; } }); if (best < 0) return; go(best, 'eye', false, true);
    }
    else if (e.key === 'PageDown' || e.key === 'PageUp') { if (V.move) return; go((V.sp + (e.key === 'PageDown' ? 1 : n - 1)) % n, V.mode); }   // 下一站／上一站（視角不變）· next / previous stop, same viewpoint
    else if (e.key === '+' || e.key === '=') zoom(.9); else if (e.key === '-' || e.key === '_') zoom(1.11);
    else return;
    e.preventDefault(); hideHint();
  };
  // 連結：站點（從 1 起算）、視角、朝向與仰角（度）· the link: stop (from 1), viewpoint, heading and pitch in degrees
  const svp = () => `${V.sp + 1},${V.mode},${Math.round((V.yaw / D2R % 360 + 360) % 360)},${Math.round(V.pitch / D2R)}`;
  function copyLink() {
    const q = location.hash.split('?'), keep = (q[1] || '').split('&').filter(s => s && !/^(sv|svp)=/.test(s));
    const url = WW.SITE + q[0] + '?' + keep.concat(['sv=1', 'svp=' + svp()]).join('&');
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => WW.toast(L('已複製連結 ✓', 'Link copied ✓'))).catch(() => WW.toast(L('無法自動複製：', 'Could not copy: ') + url));
  }
  el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; if (v === 'link') copyLink(); else if (!V.move || V.move.turn) { V.move = null; go(V.sp, v); } });
  el.querySelector('.scn-back').onclick = () => close();
  // 說明與出處 · notes and credits
  const srcName = { us: L('USWTDB（美國風機資料庫，公有領域）', 'USWTDB (U.S. Wind Turbine Database, public domain)'), de: L('MaStR（© Bundesnetzagentur | Marktstammdatenregister）', 'MaStR (© Bundesnetzagentur | Marktstammdatenregister)'), dk: L('丹麥能源署風機登記檔（Energistyrelsen，Stamdataregister for vindkraftanlæg）', 'the Danish Energy Agency\'s turbine register (Energistyrelsen, Stamdataregister for vindkraftanlæg)'), osm: L('OpenStreetMap 志工標的位置（© OpenStreetMap 貢獻者，ODbL）', 'positions mapped by OpenStreetMap volunteers (© OpenStreetMap contributors, ODbL)') }[tb.src];
  const live = H.live(f);
  // 尺寸的說明：兩項同一出處寫在一起；只查到一項時，查到的照寫出處，另一項寫明是估計、依什麼推算；兩項都沒有才整句寫估計
  // the dimension note: one source for both; when only one is known it keeps its source and the other is labelled an estimate with its basis; "estimated" for both only when neither is known
  const hm = Math.round(hub), rm = Math.round(rotor);
  const dimNote = dm.est ? L(`尺寸為估計（輪轂約 ${hm} m、葉輪約 ${rm} m，依機組容量與年份推算）`, `Dimensions estimated (hub about ${hm} m, rotor about ${rm} m, from unit size and year)`)
    : dm.estHub ? L(`葉輪 ${rm} m（${dm.srcRotor}）；本站沒有這座風場的輪轂高度，約 ${hm} m 為估計（依葉輪直徑推算）`, `Rotor ${rm} m (${dm.srcRotor}); no hub height on file for this farm, so about ${hm} m is an estimate from the rotor diameter`)
    : dm.estRotor ? L(`輪轂 ${hm} m（${dm.srcHub}）；本站沒有這座風場的葉輪直徑，約 ${rm} m 為估計（依機組容量與年份推算）`, `Hub ${hm} m (${dm.srcHub}); no rotor diameter on file for this farm, so about ${rm} m is an estimate from unit size and year`)
    : dm.srcHub === dm.srcRotor ? L(`輪轂 ${hm} m、葉輪 ${rm} m（${dm.srcHub}）`, `Hub ${hm} m, rotor ${rm} m (${dm.srcHub})`)
    : L(`輪轂 ${hm} m（${dm.srcHub}）、葉輪 ${rm} m（${dm.srcRotor}）`, `Hub ${hm} m (${dm.srcHub}), rotor ${rm} m (${dm.srcRotor})`);
  // 說明預設收合成一行（左下角留給小地圖），點開才看完整內容；高程到了或載不到時重寫一次 · the notes start folded into one line (the corner belongs to the mini-map) and are rewritten when the elevation arrives or fails
  const hud = el.querySelector('.scn-hud');
  hud.innerHTML = '<details><summary></summary><ul></ul></details>';
  hud.querySelector('details').addEventListener('toggle', e => hud.classList.toggle('open', e.target.open || !!hud.dataset.fail));
  let demMs = 0;                                                     // 建立高程格網與海面遮罩花了幾毫秒 · milliseconds spent building the elevation grids and water masks
  let shift = null;                                                  // 示意排列為了避開海面平移了多少（公尺：東、北；見 shiftOffWater）· how far a schematic layout was moved off the water (m east, north; see shiftOffWater)
  function renderNotes() {
    const px = gF ? gF.px : gC ? gC.px : 0, pxT = px < 10 ? px.toFixed(1) : String(Math.round(px));
    const lines = [
      tb.real ? L(`${n} 部風機在實際位置：`, `${n} turbines at their real positions: `) + srcName : L(`${n} 部風機為示意排列（依機組數推算，本站沒有這座風場的實際機位；排出來的位置可能落在水面或建物上${shift ? `；原本有風機落在海面上，整組平移了約 ${Math.round(Math.hypot(shift[0], shift[1]) / 10) * 10} m` : ''}）`, `${n} turbines in a schematic layout (estimated from the unit count; no real positions on file, so a turbine may land on water or on a building${shift ? `; some stood in the sea, so the whole layout was moved about ${Math.round(Math.hypot(shift[0], shift[1]) / 10) * 10} m` : ''})`),
      dimNote,
      sea ? (H.fdName(f) ? L('水下基礎：', 'Foundation: ') + H.fdName(f) + L('（水面以上的基座段為示意）', ' (the part above water is schematic)') : L('水下基礎型式不詳，基座未畫', 'Foundation type unknown; no base drawn')) : null,
      L(`站點（每部風機一個）是本站依機位排出的觀看位置，不是實際的道路、步道或航道；${sea ? '「船上」的眼睛高度約 5 m' : '「地面」的眼睛高度約 1.7 m'}`, `The stops (one per turbine) are viewing positions set by this site from the turbine positions, not real roads, paths or shipping routes; eye height is about ${sea ? '5 m "on deck"' : '1.7 m on the ground'}`),
      live ? L(`此刻出力 ${WW.int(live.mw)} MW，葉片依出力轉動`, `Output now ${WW.int(live.mw)} MW; the blades turn with it`) : L('葉片轉速為示意', 'Blade speed is illustrative'),
      L(`風機的外形（通用的三葉片風機，不是各廠牌的機型${sea ? '' : '；陸域塔底的基座環也是示意'}）與朝向（一律朝西）、天空、雲、陽光與影子為示意：太陽固定在${c0.lat < 0 ? '西北' : '西南'}方、仰角 36°，不是此刻的位置，雲也不是當天的天氣；影子只有風機與基座投下的，地形本身不投影；不畫樹木與建物`, `The turbines' shape (a generic three-blade turbine, not any maker's model${sea ? '' : '; the base ring under onshore towers is illustrative too'}) and heading (all facing west), the sky, the clouds, the sunlight and the shadows are illustrative: the sun is fixed in the ${c0.lat < 0 ? 'north-west' : 'south-west'} at 36°, not where it is now, and the clouds are not today's weather; only turbines and bases cast shadows, the terrain itself casts none; no trees or buildings are drawn`),
      H.posNote && H.posNote(f) ? L('這座風場的座標只是概略位置（見卡片說明），畫面可能落在離實際位置幾公里的地方，甚至在陸地上。', 'This farm\'s coordinates are only approximate (see the card), so the scene may sit kilometres from the real site, even on land.') : null,
      nbDrawn.length ? L(`淡色風機是 10 km 內的其他風場（${nbDrawn.map(x => x.name + (x.t.real ? '（' + { us: 'USWTDB', de: 'MaStR', dk: '丹麥能源署', osm: 'OSM' }[x.t.src] + '）' : '［示意］')).join('、')}）`, `Pale turbines belong to other farms within 10 km (${nbDrawn.map(x => x.name + (x.t.real ? ' (' + { us: 'USWTDB', de: 'MaStR', dk: 'Energistyrelsen', osm: 'OSM' }[x.t.src] + ')' : ' [schematic]')).join(', ')})`) : null,
      demState === 'ok' ? L(`地面是衛星影像貼在地形高程上（Terrain Tiles，這裡的格距約 ${pxT} m，來源資料可能更粗：小地形與堤防不一定看得出來，也不含建物）；近處地面的細紋與起伏感是示意`, `The ground is imagery draped on terrain elevation (Terrain Tiles, sampled about every ${pxT} m here, and the source data may be coarser: small landforms and dikes may not show, and buildings are not included); the close-range grain and relief are illustrative`)
        : demState === 'flat' ? L('地形高程載不到，地面是平的；近處地面的細紋是示意', 'No terrain elevation could be loaded, so the ground is flat; the close-range grain is illustrative')
        : L('地形高程載入中…', 'Loading terrain elevation…'),
      demState === 'ok' && water.visible ? L('海面的波紋與天空倒影為示意，不是當天的浪況；只鋪在高程資料看得出是海、寬 160 m 以上、連到外海的地方（海水的底色取自外海的衛星影像），近岸、潮間帶、魚塭與內陸水域照樣顯示衛星影像', 'Ripples and sky reflection on the water are illustrative, not today\'s sea state; water is laid only where the elevation data reads as sea, at least 160 m wide and connected to the open sea (its base colour comes from the imagery of the open sea), while the shoreline strip, tidal flats, ponds and inland water keep the imagery')
        : demState === 'ok' && sea ? L('這裡沒有畫海面：高程與海岸線資料看不出這一帶連到外海（例如湖泊、河口，或概略座標落在陸地上），水域只顯示衛星影像', 'No water is drawn here: the elevation and coastline data do not show this area as connected to the open sea (a lake, an estuary, or approximate coordinates on land), so water appears as imagery only')
        : sea ? L('海面的波紋與天空倒影為示意，不是當天的浪況；高程到之前（或載不到時）只鋪在 Natural Earth 海岸線以外的海上', 'Ripples and sky reflection on the water are illustrative, not today\'s sea state; until the elevation arrives (or without it) water is laid only outside the Natural Earth coastline') : null,
      demState === 'ok' ? L('高程來源：', 'Elevation sources: ') + demCredit(demSrc)[1] : null,
      L('衛星影像的拍攝日期常早於風場完工，所以影像裡通常看不到風機。', 'The imagery is often older than the farm, so the turbines themselves are usually not in it.'),
      L('沒有算地球曲率：遠處風機的底部實際上會被海平面或地平線遮住一些', 'Earth\'s curvature is not modelled: in reality the horizon hides the lower part of distant turbines')
    ].filter(Boolean);
    hud.querySelector('summary').textContent = L(`說明：哪些是實際資料、哪些是示意（${lines.length} 項）`, `Notes: what is real and what is illustrative (${lines.length})`);
    hud.querySelector('ul').innerHTML = lines.map(s => '<li>' + esc(s) + '</li>').join('');
  }
  const srcs = new Set([tb.src].concat(nbDrawn.map(x => x.t.src)).filter(Boolean));   // 本場與畫出的相鄰風場用到的機位來源都要標示 · credit every position source drawn
  const demSrc = new Set();                                            // 高程圖磚回報的來源 · the sources the elevation tiles report
  function credits() {
    el.querySelector('.scn-cr').textContent = L('影像 © Esri, Vantor, Earthstar Geographics', 'Imagery © Esri, Vantor, Earthstar Geographics') + (demState === 'ok' ? ' · ' + L('高程 ', 'Elevation: ') + demCredit(demSrc)[0] : '')
      + (srcs.has('osm') ? ' · © OpenStreetMap contributors (ODbL)' : '') + (srcs.has('de') ? ' · © Bundesnetzagentur | MaStR' : '') + (srcs.has('dk') ? ' · ' + (tb.credit || (nbDrawn.find(x => x.t.credit) || { t: {} }).t.credit || 'Energistyrelsen, Stamdataregister for vindkraftanlæg') : '') + (srcs.has('us') ? ' · USWTDB' : '');
    fitCredit();
  }
  // 出處列可以折行；它有多高，說明、小地圖、羅盤與導航盤就往上讓多少（--crh）· the credit line may wrap, and the notes, mini-map, compass and pad move up by its height (--crh)
  // 說明底下有載入失敗的提示時（--wh＝收合時的高度），小地圖再往上讓 · with a failure notice under the notes (--wh = their folded height) the mini-map moves up again
  function fitCredit() {
    el.style.setProperty('--crh', Math.max(14, el.querySelector('.scn-cr').offsetHeight) + 'px');
    const h = el.querySelector('.scn-hud'), d = h.querySelector('details'); if (h.dataset.fail && d && !d.open) el.style.setProperty('--wh', h.offsetHeight + 'px');
  }
  renderNotes(); credits();
  // 迴圈 · loop
  const spin = live ? H.spin(live) : 1;                                // 0–2：地球儀近看的轉速係數 · the close-up's speed factor
  units.forEach(u => { u.w = (spin == null ? 1 : spin) * 55 / u.R; });   // 角速度（rad/s）：葉尖約 55 m/s × 係數 · angular speed: tip speed about 55 m/s × factor
  let last = performance.now(), raf = 0, frames = 0;
  const dirV = new THREE.Vector3();
  function resize() { const w = pane.clientWidth || innerWidth, h = pane.clientHeight || innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); mapDirty = true; fitCredit(); }
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000); last = now; frames++;
    if (!reduced()) { skyU.uT.value += dt * .00012; if (water.visible) { const o = wU.uOff.value; o.x = (o.x + dt * .012) % 1; o.y = (o.y + dt * .008) % 1; } }      // 雲與波紋緩緩移動（示意）· clouds and ripples drift slowly (illustrative)
    if (V.move) {
      const mv = V.move, k = Math.min(1, (now - mv.t0) / 1000 / mv.dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      V.pos.lerpVectors(mv.p0, mv.p1, e); if (gC && !mv.turn) V.pos.y = Math.max(V.pos.y, hAt(V.pos.x, -V.pos.z) + EYE);      // 走動時不鑽進地面 · never dip under the ground while moving
      V.yaw = mv.y0 + mv.dy * e; V.pitch = mv.pt0 + (mv.pt1 - mv.pt0) * e; V.fov = mv.f0 + (mv.f1 - mv.f0) * e; mapDirty = true;
      if (k >= 1) { V.move = null; if (!mv.turn) afterMove(); } else if (!mv.turn) aimSun();
    }
    camera.position.copy(V.pos); if (camera.fov !== V.fov) { camera.fov = V.fov; camera.updateProjectionMatrix(); }
    dirV.set(Math.sin(V.yaw) * Math.cos(V.pitch), Math.sin(V.pitch), -Math.cos(V.yaw) * Math.cos(V.pitch)); camera.lookAt(dirV.add(V.pos));
    sky.position.copy(V.pos);
    placeTurbines(lodDirty); lodDirty = false; spinRotors(now / 1000);
    turnNav();
    if (mapDirty && frames % 3 === 0) { mapDirty = false; drawMap(); }
    renderer.render(scene, camera);
  }
  window.addEventListener('keydown', onKey, true); window.addEventListener('resize', resize);
  H.pause();
  resize();
  // 連結帶來的站點、視角與視線（svp=站點,視角,朝向,仰角）· the stop, viewpoint and heading carried by a link
  { const a = String(at || '').split(','), i = parseInt(a[0], 10), yaw = parseFloat(a[2]), pitch = parseFloat(a[3]);
    go(i >= 1 && i <= n ? i - 1 : V.sp, MODES.includes(a[1]) ? a[1] : 'eye', true);
    if (isFinite(yaw)) { V.yaw = yaw * D2R; V.auto = false; } if (isFinite(pitch)) { V.pitch = Math.max(-85, Math.min(88, pitch)) * D2R; V.auto = false; } }
  /* ---------- 高程：遠（±FAR，第 11 級以下、最多 16 張）與本場風機周圍（第 13 級以下、最多 16 張）各一份；到了就把風機、站點與鏡頭放到地面上並建立海面遮罩，載不到就維持平地 ----------
     elevation: one mosaic for the far range (±FAR, zoom ≤ 11, at most 16 tiles) and one around this farm's turbines (zoom ≤ 13, at most 16 tiles); when they arrive the turbines, stops and
     camera are set on the ground and the water masks are built, and when they do not the scene stays flat */
  /* 陸域風場的示意排列有風機落在畫出的海面裡（海邊的風場常這樣：排列是以風場座標為中心的一塊）：整組平移到最近、沒有風機落海的位置，優先往內陸，最多移 1.5 倍風場半徑
     （至少 1.8 km）。示意排列本來就不是實際位置；說明會寫出移了多少。 A schematic layout of an onshore farm with turbines in the drawn water (common on coasts: the
     layout is a block centred on the farm's coordinates) is moved as a whole to the nearest place with none in the water, inland for preference, by at most 1.5 farm
     radii (1.8 km at least). A schematic layout is not a real position anyway, and the notes say how far it moved. */
  function shiftOffWater() {
    const isWet = P.map(p => wet(p[0], p[1])); if (!isWet.some(Boolean)) return;
    const bad = (dx, dy) => P.some(p => wet(p[0] + dx, p[1] + dy)), step = Math.max(150, rad / 8), c = [0, 0, 0, 0, 0, 0];
    P.forEach((p, i) => { const o = isWet[i] ? 0 : 3; c[o] += p[0]; c[o + 1] += p[1]; c[o + 2]++; });
    const vx = c[5] ? c[3] / c[5] - c[0] / c[2] : 0, vy = c[5] ? c[4] / c[5] - c[1] / c[2] : 0;        // 內陸方向：落海的風機 → 沒落海的風機 · inland: from the wet turbines towards the dry ones
    for (let r = 1; r <= 12; r++) { let best = null, bs = -Infinity;
      for (let a = 0; a < 16; a++) { const dx = Math.sin(a * Math.PI / 8) * r * step, dy = Math.cos(a * Math.PI / 8) * r * step; if (bad(dx, dy)) continue; const sc = dx * vx + dy * vy; if (sc > bs) { bs = sc; best = [dx, dy]; } }
      if (!best) continue; const [dx, dy] = best;
      P.forEach(p => { p[0] += dx; p[1] += dy; }); SP.forEach(q => { q.x += dx; q.n += dy; q.alt.forEach(t => { t[0] += dx; t[1] += dy; }); });
      units.slice(0, n).forEach(u => { u.x += dx; u.n += dy; u.parts.forEach(m => { m.position.x = u.x; m.position.z = -u.n; }); });
      shift = [dx, dy]; mapDirty = true; return; }
  }
  function relevel() {
    h0 = sea ? 0 : Math.max(0, rawH(0, 0));
    // 離岸風機一律站在海平面（近岸的高程常有 1–3 m 的假訊號）；座標落在陸地上（高於 3 m）的才放到地面 · offshore turbines stand at sea level (near-shore elevation often carries 1–3 m of noise) unless their point is on land (above 3 m)
    units.forEach(u => { const r = rawH(u.x, u.n); u.gy = (u.off && r <= 3 ? 0 : Math.max(0, r)) - h0; u.parts.forEach(m => { m.position.y = u.gy; }); }); lodDirty = true;
    water.position.y = -h0 + .15; farSea.position.y = -h0 - (sea ? 12 : 30);
    // 陸域風場落在海裡的站點（海堤上的風機常這樣）改站另一側；三個備選都在海裡就不動 · an onshore stop that falls in the sea (common for turbines on a sea wall) moves to another side; it stays when all three alternatives are wet too
    if (!sea) SP.forEach(s => { if (!wet(s.x, s.n)) return; const c = s.alt.find(q => !wet(q[0], q[1])); if (c) { s.x = c[0]; s.n = c[1]; } });
    const to = standAt(V.sp, V.mode), mv = V.move; gAt = null;
    if (mv && !mv.turn) { mv.p1.copy(to.pos); rebuildGround(mv.p0.x, -mv.p0.z); return; }                  // 正在走：只改終點的高度 · walking: only the destination changes
    V.pos.copy(to.pos); if (V.auto) { V.yaw = to.yaw; V.pitch = to.pitch; } if (mv) { mv.p0.copy(to.pos); mv.p1.copy(to.pos); mv.y0 = V.yaw; mv.dy = 0; mv.pt0 = mv.pt1 = V.pitch; }
    afterMove();
  }
  { const bx = s => loc.ll(-s, -s).concat(loc.ll(s, s)), c = bx(FAR), fi = bx(fineSpan);
    Promise.all([loadDEM(c[0], c[1], c[2], c[3], 16, 11, demSrc), loadDEM(fi[0], fi[1], fi[2], fi[3], 16, 13, demSrc)]).then(([mc, mf]) => {
      if (!alive) return;
      if (mc.failed) throw new Error('elevation: ' + mc.failed + ' of ' + mc.tiles + ' tiles failed');
      const t0 = performance.now();
      gC = demGrid(mc, loc, FAR, 800);
      if (!mf.failed) { const px = 40075016 * Math.cos(c0.lat * D2R) / 256 / 2 ** mf.z; gF = demGrid(mf, loc, fineSpan, Math.max(256, Math.min(1024, Math.round(2 * fineSpan / px)))); }
      const fl = landFlags(loc, landRings(), FAR, gC.N), NC = gC.N, cc = gC.cell, ci = v => Math.max(0, Math.min(NC - 1, Math.floor((v + FAR) / cc)));
      // 陸域風機的實際機位旁 70 m 內不鋪海面（示意排列的位置不算：它可能真的落在海上）· no water within 70 m of an onshore turbine's real position (schematic positions do not count: they may truly be at sea)
      const dry = units.filter(u => !u.off && u.real).map(u => [u.x, u.n, 70]);
      const a = waterMask(gC, k => fl.deep[k] === 1, k => fl.open[k] === 1, dry);
      let b = null;
      if (gF) { const cf = gF.cell, hf = gF.half, at = i => -hf + (i + .5) * cf;                             // 細格網：陸地旗標查粗格網，從粗遮罩判定為海的地方開始 · fine grid: land flags from the far grid, flooding from where the far mask reads sea
        b = waterMask(gF, (k, i, j) => fl.deep[ci(at(j)) * NC + ci(at(i))] === 1, (k, i, j) => a.sea(at(i), at(j)), dry, (k, i, j) => !a.sea(at(i), at(j))); }
      wMask = [a, b];
      wU.tSeaC.value = a.tex; wU.bSeaC.value = a.box; wU.uMaskC.value = 1; wU.tSeaF.value = b ? b.tex : a.tex; wU.bSeaF.value = b ? b.box : a.box; wU.uMaskF.value = b ? 1 : 0;
      if (coast) { coast.tex.dispose(); coast = null; }
      water.visible = a.km2 > .01 || !!(b && b.km2 > .01);
      if (!sea && !tb.real) shiftOffWater();
      demState = 'ok'; relevel(); tintWater(); renderNotes(); credits(); settle(); demMs = Math.round(performance.now() - t0);
    }).catch(e => {
      if (!alive) return; if (demState === 'ok') { console.error(e); return; }
      gC = gF = null; wMask = null; demState = 'flat'; noteFail('dem'); renderNotes(); settle();
    });
  }
  raf = requestAnimationFrame(frame);
  cur = { el, f, stats: { turbines: n, neighbours: nbDrawn.length, neighbourTurbines: nbCount, real: tb.real, stops: n, links: SP.reduce((s, x) => s + x.links.length, 0) / 2 },
    view: () => ({ stop: V.sp + 1, mode: V.mode, heading: Math.round((V.yaw / D2R % 360 + 360) % 360), pitch: Math.round(V.pitch / D2R), fov: Math.round(V.fov), moving: !!V.move, links: SP[V.sp].links.map(j => j + 1), arrows: navB.length, svp: svp(), frames,
      // draw：最近一格的繪製呼叫數與三角形數（不含影子那一趟）、畫出的風機數（本場＋相鄰）、其中用細緻幾何的幾部、影子貼圖邊長
      // draw: the last frame's draw calls and triangles (without the shadow pass), the turbines drawn (this farm + neighbours), how many of them in full detail, the shadow map size
      draw: { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, units: M, near: nHi, shadow: SHM },
      // ground：高程的狀態（loading／ok／flat）、風場中心的海拔、腳下的海拔、鏡頭離地多高、有沒有畫海面與海面面積（遠、近，km²）、示意排列為了避開海面平移了幾公尺、本場有幾部風機與幾個站點落在畫出的海面裡、用到的高程來源
      // ground: elevation state, the farm centre's elevation, the elevation underfoot, the camera's height above ground, whether water is drawn with its area (far, fine; km²), how far a schematic layout was moved off the water (m), how many of the farm's turbines and stops fall in drawn water, the elevation sources used
      ground: { state: demState, h0: Math.round(h0), elev: gC ? Math.round(rawH(V.pos.x, -V.pos.z) * 10) / 10 : null, above: Math.round((V.pos.y - hAt(V.pos.x, -V.pos.z)) * 10) / 10, base: Math.round(units[V.sp].gy * 10) / 10,
        water: water.visible, sea: wMask ? [Math.round(wMask[0].km2), wMask[1] ? Math.round(wMask[1].km2 * 10) / 10 : null] : null, shift: shift ? Math.round(Math.hypot(shift[0], shift[1])) : 0, wetUnits: wMask ? P.filter(p => wet(p[0], p[1])).length : null, wetStops: wMask ? SP.filter(q => wet(q.x, q.n)).length : null, src: [...demSrc].sort(), ms: demMs, px: gF ? Math.round(gF.px * 10) / 10 : gC ? Math.round(gC.px * 10) / 10 : null } }),
    go: (i, mode) => go(i - 1, mode || V.mode, true),
    dispose() { alive = false; cancelAnimationFrame(raf); clearTimeout(hintT); window.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', resize); scene.traverse(o => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); }); HI.all.concat(LO.all, iPed).forEach(m => m.dispose()); [white, pedMat, skyM].forEach(m => m.dispose()); sun.shadow.dispose(); envRT.dispose(); [far.tex, mid.tex, near && near.tex, locP && locP.tex, gU.tNear.value, gU.tLoc.value, noise, bump, nrm, coast && coast.tex].concat(wMask ? wMask.map(m => m && m.tex) : []).forEach(t => t && t.dispose()); gMat.dispose(); wm.dispose(); renderer.dispose(); el.remove(); H.resume(); if (fromBtn && fromBtn.isConnected) fromBtn.focus(); } };
  setTimeout(() => { const b = el.querySelector('.scn-back'); if (b) b.focus({ preventScroll: true }); }, 50);
  window.dispatchEvent(new CustomEvent('ww-scene', { detail: { open: true, farm: f.name } }));
}
function close() { if (!cur) return; const c = cur; cur = null; c.dispose(); window.dispatchEvent(new CustomEvent('ww-scene', { detail: { open: false } })); }
/* stats()：風機數、相鄰風場、站點與路線數；view()：目前的站點（從 1 起算）、視角、朝向與仰角；go(站點, 視角)：直接換站（測試與錄影用）
   stats(): turbine, neighbour, stop and link counts; view(): the current stop (from 1), viewpoint, heading and pitch; go(stop, view): jump there (tests and filming) */
WW.scene = { open, close, isOpen: () => !!cur, farm: () => cur && cur.f, stats: () => cur ? cur.stats : null, view: () => cur ? cur.view() : null, go: (i, mode) => { if (cur) cur.go(i, mode); } };
})();
