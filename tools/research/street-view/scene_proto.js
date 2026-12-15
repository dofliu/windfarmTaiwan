/* 街景式實景視角的原型（2026-12-15）——不是網站的一部分，網站不會載入這個檔。
   用法：先開本機預覽（python3 -m http.server 8000），再跑同一個資料夾的 shot.js，它用 Playwright 把這個檔當成 assets/js/scene.js 送給頁面並截圖。
   做法、已知不足與動工時要一起改的地方寫在 TODO.md 最上面的「進行中」；正式做進 assets/js/scene.js 之後刪掉這個資料夾。
   Prototype of the street-level view (15 Dec 2026) — not part of the site; nothing loads this file.
   Usage: start the local preview (python3 -m http.server 8000), then run shot.js next to this file; it serves this file to the page in place of
   assets/js/scene.js through Playwright and takes screenshots. The approach, the known gaps and what must change with it are in the "In progress"
   section at the top of TODO.en.md; delete this folder once the view is built into assets/js/scene.js. */
/* 風電風情 · 街景式視角原型（樣張用，不在 repo 裡；用 Playwright 把 assets/js/scene.js 換成這一檔）
   站在風場裡的定點環顧：拖曳轉頭、滾輪縮放、點地面箭頭或風機走到下一個站點；另有塔底仰望、機艙頂與俯瞰。
   真實資料：機位（本站已有的實際機位，沒有才用示意排列）、尺寸、衛星影像（Esri）、地形高程（Terrain Tiles）。示意：天空與雲、光影、地面近處紋理、海面波紋、風機外形與朝向。 */
(function () {
'use strict';
const WW = window.WW, THREE = window.THREE;
const L = (zh, en) => WW.lang === 'en' ? en : zh, esc = WW.esc;
const D2R = Math.PI / 180;
const TILE = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/';
const DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/';
let cur = null;

const tileXY = (lon, lat, z) => { const n = 2 ** z; return [(lon + 180) / 360 * n, (1 - Math.log(Math.tan(lat * D2R) + 1 / Math.cos(lat * D2R)) / Math.PI) / 2 * n]; };
const tileLat = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 2 ** z))) / D2R;
const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const linRGB = (r, g, b) => new THREE.Vector3(lin(r), lin(g), lin(b));

/* ---------- 衛星影像：把圖磚畫進一張畫布（緯度分條換算成等距），回傳貼圖與涵蓋的公尺範圍 ---------- */
function imagery(loc, lon0, lat0, lon1, lat1, maxTiles, px, zmax, fill) {
  let z = zmax || 17;
  while (z > 3) { const a = tileXY(lon0, lat0, z), b = tileXY(lon1, lat1, z); if ((Math.floor(b[0]) - Math.floor(a[0]) + 1) * (Math.floor(a[1]) - Math.floor(b[1]) + 1) <= maxTiles) break; z--; }
  const a = tileXY(lon0, lat0, z), b = tileXY(lon1, lat1, z), n = 2 ** z;
  const tx0 = Math.floor(a[0]), tx1 = Math.floor(b[0]), ty0 = Math.floor(b[1]), ty1 = Math.floor(a[1]);
  const bl0 = tx0 / n * 360 - 180, bl1 = (tx1 + 1) / n * 360 - 180, bt1 = tileLat(ty0, z), bt0 = tileLat(ty1 + 1, z);
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
  g.fillStyle = fill; g.fillRect(0, 0, px, px);
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8;
  const sx = px / (bl1 - bl0), sy = px / (bt1 - bt0);
  let pending = 0, failed = 0, blank = 0, res; const done = new Promise(r => { res = r; });
  const probe = document.createElement('canvas'); probe.width = probe.height = 8; const pg = probe.getContext('2d', { willReadFrequently: true });
  const isBlank = img => { pg.drawImage(img, 0, 0, 8, 8); const d = pg.getImageData(0, 0, 8, 8).data; let mn = 255, mx = 0, sat = 0; for (let i = 0; i < d.length; i += 4) { const m = (d[i] + d[i + 1] + d[i + 2]) / 3; mn = Math.min(mn, m); mx = Math.max(mx, m); sat = Math.max(sat, Math.abs(d[i] - d[i + 2])); } return mn > 190 && mx < 225 && sat < 4; };
  for (let x = tx0; x <= tx1; x++) for (let y = ty0; y <= ty1; y++) {
    const img = new Image(); img.crossOrigin = 'anonymous'; pending++;
    img.onload = () => {
      if (z >= 18 && isBlank(img)) { blank++; if (!--pending) res({ failed, blank }); return; }
      const lonW = x / n * 360 - 180, lonE = (x + 1) / n * 360 - 180, strips = 8;
      for (let s = 0; s < strips; s++) {
        const latT = tileLat(y + s / strips, z), latB = tileLat(y + (s + 1) / strips, z);
        g.drawImage(img, 0, s * 256 / strips, 256, 256 / strips, (lonW - bl0) * sx, (bt1 - latT) * sy, (lonE - lonW) * sx, (latT - latB) * sy + 0.6);
      }
      tex.needsUpdate = true; if (!--pending) res({ failed, blank });
    };
    img.onerror = () => { failed++; if (!--pending) res({ failed, blank }); };
    img.src = TILE + z + '/' + y + '/' + x;
  }
  const [x0, y0] = loc.xy(bl0, bt0), [x1, y1] = loc.xy(bl1, bt1);
  return { tex, canvas: c, x0, y0, x1, y1, z, done, box: new THREE.Vector4(x0, y0, 1 / (x1 - x0), 1 / (y1 - y0)) };
}

/* ---------- 地形高程：Terrarium 圖磚（高程 = R×256 + G + B/256 − 32768 公尺），拼成一張浮點格網 ---------- */
function loadDEM(lon0, lat0, lon1, lat1, maxTiles, zmax) {
  let z = zmax;
  while (z > 2) { const a = tileXY(lon0, lat0, z), b = tileXY(lon1, lat1, z); if ((Math.floor(b[0]) - Math.floor(a[0]) + 1) * (Math.floor(a[1]) - Math.floor(b[1]) + 1) <= maxTiles) break; z--; }
  const a = tileXY(lon0, lat0, z), b = tileXY(lon1, lat1, z);
  const tx0 = Math.floor(a[0]), tx1 = Math.floor(b[0]), ty0 = Math.floor(b[1]), ty1 = Math.floor(a[1]);
  const nx = tx1 - tx0 + 1, ny = ty1 - ty0 + 1, W = nx * 256, Hh = ny * 256, data = new Float32Array(W * Hh);
  let failed = 0; const jobs = [];
  for (let x = tx0; x <= tx1; x++) for (let y = ty0; y <= ty1; y++) {
    jobs.push(fetch(DEM + z + '/' + x + '/' + y + '.png').then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(bl => createImageBitmap(bl, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
      .then(bm => {
        const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bm, 0, 0, 256, 256);
        const d = g.getImageData(0, 0, 256, 256).data, ox = (x - tx0) * 256, oy = (y - ty0) * 256;
        for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const k = (j * 256 + i) * 4; data[(oy + j) * W + ox + i] = d[k] * 256 + d[k + 1] + d[k + 2] / 256 - 32768; }
      }).catch(() => { failed++; }));
  }
  return Promise.all(jobs).then(() => ({
    z, failed, tiles: nx * ny,
    at(lon, lat) {
      const t = tileXY(lon, lat, z); let fx = (t[0] - tx0) * 256 - 0.5, fy = (t[1] - ty0) * 256 - 0.5;
      fx = Math.max(0, Math.min(W - 1.001, fx)); fy = Math.max(0, Math.min(Hh - 1.001, fy));
      const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, p = j * W + i;
      return (data[p] * (1 - u) + data[p + 1] * u) * (1 - v) + (data[p + W] * (1 - u) + data[p + W + 1] * u) * v;
    }
  }));
}

/* ---------- 可平鋪的雜訊貼圖：R 細顆粒、G 大塊斑駁、B 單一層平滑雜訊（雲用）---------- */
function noiseTex(px) {
  const rnd = (() => { let s = 20261215; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
  const lat = {}; const grid = n => lat[n] || (lat[n] = Float32Array.from({ length: n * n }, rnd));
  const vn = (x, y, n) => { const g = grid(n), fx = x * n / px, fy = y * n / px, i = Math.floor(fx), j = Math.floor(fy); let u = fx - i, v = fy - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const i1 = (i + 1) % n, j1 = (j + 1) % n; return (g[j * n + i] * (1 - u) + g[j * n + i1] * u) * (1 - v) + (g[j1 * n + i] * (1 - u) + g[j1 * n + i1] * u) * v; };
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), im = g.createImageData(px, px), d = im.data;
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
    const k = (y * px + x) * 4;
    d[k] = 255 * (vn(x, y, 16) * .4 + vn(x, y, 32) * .3 + vn(x, y, 64) * .2 + vn(x, y, 128) * .1);
    d[k + 1] = 255 * (vn(x, y, 4) * .5 + vn(x, y, 8) * .3 + vn(x, y, 16) * .2);
    d[k + 2] = 255 * vn(x, y, 16); d[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

/* ---------- 海面波紋法線（示意）---------- */
function normalNoise(px, octs, seed) {
  const rnd = (() => { let s = seed; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
  const O = octs.map(o => ({ nx: o[0], ny: o[1], a: o[2], g: Float32Array.from({ length: o[0] * o[1] }, rnd) }));   // 波峰沿 x 拉長（示意）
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

const waveNormals = px => normalNoise(px, [[5, 13, 1], [9, 24, .55], [19, 41, .3], [37, 67, .17], [79, 113, .08]], 77003);
const bumpNormals = px => normalNoise(px, [[6, 6, 1], [13, 13, .7], [27, 27, .5], [55, 55, .36], [111, 111, .22]], 4409);

/* ---------- 幾何：合併、塔架、機艙、葉輪（都正規化，個別風機用實例矩陣縮放）---------- */
function merge(parts) {                               // [{geo, color:[r,g,b]}] → 一個不帶索引的幾何（含頂點色）
  let nv = 0; const gs = parts.map(p => { const g = p.geo.index ? p.geo.toNonIndexed() : p.geo; nv += g.attributes.position.count; return g; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3); let o = 0;
  gs.forEach((g, k) => { if (!g.attributes.normal) g.computeVertexNormals(); pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    const c = parts[k].color || [1, 1, 1], m = g.attributes.position.count; for (let i = 0; i < m; i++) { col[(o + i) * 3] = c[0]; col[(o + i) * 3 + 1] = c[1]; col[(o + i) * 3 + 2] = c[2]; } o += m; });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3)); return out;
}
function towerGeo() {                                 // 高 1、底徑 1、頂徑 0.6；兩道法蘭接縫與一扇門
  const ys = [0, .33, .66, 1], pts = []; ys.forEach((y, k) => { pts.push(new THREE.Vector2(.5 - .2 * y, y)); if (k && k < 3) { pts.push(new THREE.Vector2(.5 - .2 * y + .012, y + .0015)); pts.push(new THREE.Vector2(.5 - .2 * y, y + .003)); } });
  const shaft = new THREE.LatheGeometry(pts, 28);
  const door = new THREE.BoxGeometry(.05, .03, .24); door.translate(.495, .024, 0);
  const step = new THREE.BoxGeometry(.2, .006, .34); step.translate(.58, .006, 0);
  return merge([{ geo: shaft }, { geo: door, color: [.25, .27, .3] }, { geo: step, color: [.55, .56, .57] }]);
}
function nacelleGeo() {                               // 長 1（沿 x）、高寬約 0.36；圓角箱形
  const w = .34, h = .36, r = .08, s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: .88, bevelEnabled: true, bevelThickness: .06, bevelSize: .035, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -.44); g.rotateY(Math.PI / 2); return g;
}
function rotorGeo() {                                 // 半徑 1，轉軸沿 x、迎風面朝 −x；三片葉片＋輪轂罩
  const S = [[.03, .046, .046, 12, 1], [.07, .048, .046, 12, 1], [.12, .062, .041, 11, .5], [.19, .08, .033, 9, .1], [.26, .085, .026, 7, 0], [.38, .072, .019, 4.8, 0], [.52, .058, .013, 2.8, 0], [.66, .046, .009, 1.5, 0], [.8, .036, .0065, .6, 0], [.91, .028, .005, .1, 0], [.97, .019, .0035, 0, 0], [.995, .009, .002, 0, 0], [1, .002, .001, 0, 0]];
  const K = 14, pos = [], idx = [];
  S.forEach(([r, c, t, tw, rho]) => {
    const b = tw * D2R, pre = -.035 * r * r;
    for (let k = 0; k < K; k++) { const ph = 2 * Math.PI * k / K, cz = c * (.5 * Math.cos(ph) - .2 * (1 - rho)), tx = .5 * t * Math.sin(ph) * (1 - (1 - rho) * .38 * (1 - Math.cos(ph)));
      pos.push(tx * Math.cos(b) - cz * Math.sin(b) + pre, r, tx * Math.sin(b) + cz * Math.cos(b)); }
  });
  for (let s = 0; s < S.length - 1; s++) for (let k = 0; k < K; k++) { const a = s * K + k, b = s * K + (k + 1) % K, c = a + K, d = b + K; idx.push(a, b, c, b, d, c); }
  const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); blade.setIndex(idx); blade.computeVertexNormals();
  const parts = [0, 1, 2].map(i => { const g = blade.clone(); g.rotateX(i * 2 * Math.PI / 3); return { geo: g }; });
  const hp = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; hp.push(new THREE.Vector2(Math.max(.0005, .05 * Math.cos(a)), .012 + .085 * Math.sin(a))); }
  hp.unshift(new THREE.Vector2(.05, -.05));
  const hubG = new THREE.LatheGeometry(hp, 20); hubG.rotateZ(Math.PI / 2); parts.push({ geo: hubG });
  return merge(parts);
}

/* ---------- 開啟 ---------- */
function open(f, H, fromBtn) {
  if (cur) close();
  const pane = document.getElementById('g-mapPane') || document.getElementById('globe'); if (!pane || !THREE) return;
  const c0 = H.center(f), sea = f.type !== 'onshore';
  const kx = 111320 * Math.cos(c0.lat * D2R), ky = 110574;
  const loc = { sea, xy: (lon, lat) => [(lon - c0.lon) * kx, (lat - c0.lat) * ky], ll: (x, y) => [c0.lon + x / kx, c0.lat + y / ky] };
  const tb = H.turbines(f), dm = H.dims(f), n = tb.P.length;
  const NB = H.neighbours ? H.neighbours(f, 10) : [];
  const hub = dm.hub, rotor = dm.rotor;
  let rad = 0; tb.P.forEach(p => { rad = Math.max(rad, Math.hypot(p[0], p[1])); }); rad = Math.max(rad, 300);
  let ext = rad; NB.forEach(nb => { const [ox, oy] = loc.xy(nb.lon, nb.lat); nb.off = [ox, oy]; nb.t.P.forEach(p => { ext = Math.max(ext, Math.hypot(ox + p[0], oy + p[1])); }); });
  const EYE = sea ? 5 : 1.7;

  // DOM
  if (!document.getElementById('sv-proto-css')) { const st = document.createElement('style'); st.id = 'sv-proto-css'; st.textContent = CSS; document.head.appendChild(st); }
  const el = document.createElement('div'); el.id = 'g-scene'; el.className = 'sv'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', L('風場實景視角', 'Street-level view of the wind farm'));
  el.innerHTML = `<canvas aria-label="${esc(L('站在風場裡環顧的 3D 畫面', '3D view from inside the wind farm'))}"></canvas>
    <div class="scn-bar"><button type="button" class="scn-back">↩ ${L('回到地球儀', 'Back to the globe')}</button><span class="scn-title">${esc(H.fname(f))}</span><span class="scn-sp"></span>
      <div class="sv-seg" role="group" aria-label="${esc(L('視角', 'Viewpoint'))}"><button type="button" data-v="eye" aria-pressed="true">${sea ? L('船上', 'On deck') : L('地面', 'Ground')}</button><button type="button" data-v="base" aria-pressed="false">${L('塔底仰望', 'Tower base')}</button><button type="button" data-v="nac" aria-pressed="false">${L('機艙頂', 'Nacelle top')}</button><button type="button" data-v="obl" aria-pressed="false">${L('俯瞰', 'Overview')}</button></div>
      <button type="button" data-v="link">🔗 ${L('複製連結', 'Copy link')}</button></div>
    <div class="sv-chip"></div>
    <div class="sv-map"><canvas width="336" height="336"></canvas></div>
    <div class="sv-compass" aria-hidden="true"><div class="sv-rose"><i></i><b>N</b></div></div>
    <div class="sv-nav" role="group" aria-label="${esc(L('前往相鄰的站點', 'Go to a neighbouring stop'))}" hidden><div class="sv-pad"><span class="sv-ring"></span></div></div>
    <div class="sv-hint">${L('拖曳環顧 · 滾輪縮放 · 點下方箭頭或風機前進', 'Drag to look around · scroll to zoom · click an arrow below or a turbine to move')}</div>
    <div class="scn-hud"></div><div class="scn-cr"></div><div class="scn-load">${L('載入影像與地形…', 'Loading imagery and terrain…')}</div>`;
  pane.appendChild(el);
  const canvas = el.querySelector('canvas');
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true }); } catch (e) { el.remove(); WW.toast(L('這個瀏覽器無法顯示 3D 畫面', 'This browser cannot show the 3D view')); return; }
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); let alive = true;
  const camera = new THREE.PerspectiveCamera(60, 1, 0.4, 400000);

  // 太陽（示意）：北半球在西南方、南半球在西北方，仰角 36°
  const sunAz = (c0.lat < 0 ? 315 : 225) * D2R, sunEl = 36 * D2R;
  const sunDir = new THREE.Vector3(Math.sin(sunAz) * Math.cos(sunEl), Math.sin(sunEl), -Math.cos(sunAz) * Math.cos(sunEl));
  const noise = noiseTex(256);
  const HOR = linRGB(206, 222, 234), ZEN = linRGB(52, 112, 196);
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
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), skyMat()); sky.renderOrder = -100; sky.frustumCulled = false; scene.add(sky);
  const pm = new THREE.PMREMGenerator(renderer), skyScene = new THREE.Scene(); skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), skyMat()));
  const env = pm.fromScene(skyScene, 0, 1, 5000).texture; pm.dispose(); scene.environment = env;
  scene.fog = new THREE.Fog(0, 600, 34000); scene.fog.color.setRGB(HOR.x, HOR.y, HOR.z);
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.25); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6;
  const sc = sun.shadow.camera; sc.left = sc.bottom = -1300; sc.right = sc.top = 1300; sc.near = 200; sc.far = 9000; sc.updateProjectionMatrix();
  scene.add(sun); scene.add(sun.target);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, sea ? 0x1d3a52 : 0x5a5a40, 0.22));

  // 影像：遠（±28 km）、中（風場範圍）、近（站點周圍，換站時重載）
  const FILL = sea ? '#28506b' : '#6f7f5a', RNG = 28000;
  const span = Math.min(ext, rad + 8000) + 2500;
  const patch = (cx, cy, s, maxTiles, px, zmax) => { const [lo0, la0] = loc.ll(cx - s, cy - s), [lo1, la1] = loc.ll(cx + s, cy + s); return imagery(loc, lo0, la0, lo1, la1, maxTiles, px, zmax, FILL); };
  const far = patch(0, 0, RNG, 100, 2048, 14), mid = patch(0, 0, span, 144, 3072, 17);
  let near = null, nearAt = null, locP = null, locAt = null, fails = 0;
  const bump = bumpNormals(256);
  const gU = { tFar: { value: far.tex }, tMid: { value: mid.tex }, tLoc: { value: mid.tex }, tNear: { value: mid.tex }, tDet: { value: noise }, tBump: { value: bump }, bFar: { value: far.box }, bMid: { value: mid.box }, bLoc: { value: mid.box }, bNear: { value: mid.box }, uCam: { value: new THREE.Vector3() }, uNearOn: { value: 0 }, uLocOn: { value: 0 }, uSeaOn: { value: 0 }, tSeaC: { value: null }, tSeaF: { value: null }, bSeaC: { value: new THREE.Vector4() }, bSeaF: { value: new THREE.Vector4() } };
  const gMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, envMapIntensity: .55 });
  gMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, gU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; uniform sampler2D tFar, tMid, tLoc, tNear, tDet, tBump; uniform vec4 bFar, bMid, bLoc, bNear; uniform vec3 uCam; uniform float uNearOn, uLocOn, uSeaOn; uniform sampler2D tSeaC, tSeaF; uniform vec4 bSeaC, bSeaF;
      vec4 gSmp(sampler2D t, vec4 b){ vec2 uv = vec2((vWP.x - b.x) * b.z, (-vWP.z - b.y) * b.w); vec2 e = min(uv, 1.0 - uv); return vec4(sRGBToLinear(vec4(texture2D(t, uv).rgb, 1.0)).rgb, smoothstep(0.0, 0.06, min(e.x, e.y))); }`)
      .replace('#include <map_fragment>', `
      vec3 gc = gSmp(tFar, bFar).rgb; vec4 gm = gSmp(tMid, bMid); gc = mix(gc, gm.rgb, gm.a); vec4 gl = gSmp(tLoc, bLoc); gc = mix(gc, gl.rgb, gl.a * uLocOn); vec4 gn = gSmp(tNear, bNear); gc = mix(gc, gn.rgb, gn.a * uNearOn);
      float gd = distance(vWP, uCam);
      float n1 = texture2D(tDet, vWP.xz / 9.0).r, n2 = texture2D(tDet, vWP.xz / 71.0).g, n3 = texture2D(tDet, vWP.xz / 1.9).r, n4 = texture2D(tDet, vWP.zx / 0.47).r, n5 = texture2D(tDet, vWP.zx / 27.0).g;
      n1 = clamp((n1 - 0.5) * 2.4 + 0.5, 0.0, 1.0); n3 = clamp((n3 - 0.5) * 2.6 + 0.5, 0.0, 1.0); n4 = clamp((n4 - 0.5) * 2.6 + 0.5, 0.0, 1.0);
      float k1 = 1.0 - smoothstep(40.0, 420.0, gd), k3 = 1.0 - smoothstep(4.0, 70.0, gd), k4 = 1.0 - smoothstep(1.5, 16.0, gd);
      gc *= mix(1.0, 0.70 + 0.60 * n1, k1 * 0.9) * mix(1.0, 0.80 + 0.40 * n2, (1.0 - smoothstep(300.0, 2600.0, gd)) * 0.8) * mix(1.0, 0.66 + 0.68 * n3, k3 * 0.85) * mix(1.0, 0.72 + 0.56 * n4, k4 * 0.8);
      gc = mix(gc, gc * mix(vec3(1.10, 1.02, 0.84), vec3(0.90, 1.04, 0.92), n5), k1 * 0.55);
      diffuseColor.rgb *= gc;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float bd = distance(vWP, uCam);
        vec2 ba = texture2D(tBump, vWP.xz / 3.3).xy * 2.0 - 1.0, bb = texture2D(tBump, vWP.zx / 17.0).xy * 2.0 - 1.0, bc = texture2D(tBump, vWP.xz / 83.0).xy * 2.0 - 1.0;
        vec2 bn = ba * (1.0 - smoothstep(6.0, 40.0, bd)) + bb.yx * (1.0 - smoothstep(40.0, 260.0, bd)) * 0.8 + bc * (1.0 - smoothstep(300.0, 1500.0, bd)) * 0.5;
        normal = normalize(normal + (viewMatrix * vec4(bn.x, 0.0, bn.y, 0.0)).xyz * 0.9); }`);
  };

  // 地形格網：以站點為中心、中間密外圍疏（中心約 6 m，邊緣到 ±28 km）
  const GN = 300, GB = 5.8, gPos = new Float32Array((GN + 1) * (GN + 1) * 3), gIdx = new Uint32Array(GN * GN * 6);
  { let o = 0; for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const a = j * (GN + 1) + i, b = a + 1, c = a + GN + 1, d = c + 1; gIdx[o++] = a; gIdx[o++] = b; gIdx[o++] = c; gIdx[o++] = b; gIdx[o++] = d; gIdx[o++] = c; } }
  const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3)); gGeo.setIndex(new THREE.BufferAttribute(gIdx, 1));
  const ground = new THREE.Mesh(gGeo, gMat); ground.receiveShadow = true; ground.frustumCulled = false; scene.add(ground);
  const warp = t => RNG * Math.sinh(GB * t) / Math.sinh(GB);
  let demF = null, demC = null, h0 = 0, seaT = [], seaCol = null, seaKm2 = null, wMask = null;
  const fineSpan = span + 600;
  function rawH(x, nn) {                                                  // 高程（公尺，海平面起算）
    if (!demC) return 0; const [lon, lat] = loc.ll(x, nn), hc = demC.at(lon, lat);
    if (!demF) return hc; const w = Math.min(1, (fineSpan - Math.max(Math.abs(x), Math.abs(nn))) / 400); if (w <= 0) return hc;
    const hf = demF.at(lon, lat); return w >= 1 ? hf : hc * (1 - w) + hf * w;
  }
  const hAt = (x, nn) => Math.max(0, rawH(x, nn)) - h0;                                        // 場景高度；海底一律當成海平面（海的地方地面不畫，見 seaTex）
  // 海面遮罩（0…1）：不硬分海陸。高程資料看得出是海的地方（有水深，或像 SRTM 那樣整片剛好 0 而且完全平坦）、又連到外海的，才蓋上有波紋的海面，
  // 並從岸邊往外 70 m 漸漸淡入；其餘（潮間帶、魚塭、低地、近岸）一律顯示衛星影像
  function waterMask(half, N, dem, seedOK) {
    const cell = 2 * half / N, Hh = new Float32Array(N * N); let o = 0;
    for (let j = 0; j < N; j++) { const nn = -half + (j + .5) * cell; for (let i = 0; i < N; i++) Hh[o++] = rawH(-half + (i + .5) * cell, nn); }
    const demPx = 40075016 * Math.cos(c0.lat * D2R) / 256 / Math.pow(2, dem.z), r = Math.max(1, Math.round(demPx * 1.5 / cell));
    const cand = new Uint8Array(N * N), core = new Uint8Array(N * N), conn = new Uint8Array(N * N), Q = new Int32Array(N * N); let qh = 0, qt = 0;
    const cl = v => v < 0 ? 0 : v > N - 1 ? N - 1 : v;
    const dist = zero => { const D = new Float32Array(N * N); for (let k = 0; k < N * N; k++) D[k] = zero(k) ? 0 : 1e9;      // 到最近的「zero」格子多遠（格）
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; let d = D[k]; if (!d) continue; if (i > 0) d = Math.min(d, D[k - 1] + 1); if (j > 0) { d = Math.min(d, D[k - N] + 1); if (i > 0) d = Math.min(d, D[k - N - 1] + 1.414); if (i < N - 1) d = Math.min(d, D[k - N + 1] + 1.414); } D[k] = d; }
      for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) { const k = j * N + i; let d = D[k]; if (!d) continue; if (i < N - 1) d = Math.min(d, D[k + 1] + 1); if (j < N - 1) { d = Math.min(d, D[k + N] + 1); if (i < N - 1) d = Math.min(d, D[k + N + 1] + 1.414); if (i > 0) d = Math.min(d, D[k + N - 1] + 1.414); } D[k] = d; }
      return D; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, h = Hh[k];
      if (h < -.8) cand[k] = 1;
      else if (Math.abs(h) <= .3) { let ok = true; for (let dj = -1; dj <= 1 && ok; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; if (Math.abs(Hh[cl(j + dj * r) * N + cl(i + di * r)] - h) > .03) { ok = false; break; } } if (ok) cand[k] = 1; } }
    // 只認寬度 160 m 以上、連到外海的水域（窄水道後面的零星平地不算），再把邊緣補回來
    const W = Math.max(80, cell * 1.6) / cell, Dc = dist(k => !cand[k]);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; if (!cand[k] || Dc[k] < W) continue;
      if ((i === 0 || j === 0 || i === N - 1 || j === N - 1) && seedOK(-half + (i + .5) * cell, -half + (j + .5) * cell)) { core[k] = 1; Q[qt++] = k; } }
    const tryC = c => { if (cand[c] && !core[c] && Dc[c] >= W) { core[c] = 1; Q[qt++] = c; } };
    while (qh < qt) { const k = Q[qh++], i = k % N, j = (k - i) / N; if (i > 0) tryC(k - 1); if (i < N - 1) tryC(k + 1); if (j > 0) tryC(k - N); if (j < N - 1) tryC(k + N); }
    const Dk = dist(k => core[k] === 1); for (let k = 0; k < N * N; k++) conn[k] = cand[k] && Dk[k] <= W + 1.5 ? 1 : 0;
    const D = dist(k => !conn[k]);
    const d8 = new Uint8Array(N * N); let km2 = 0; for (let k = 0; k < N * N; k++) { d8[k] = Math.round(Math.min(1, D[k] * cell / 70) * 255); if (conn[k]) km2 += cell * cell / 1e6; }
    const t = new THREE.DataTexture(d8, N, N, THREE.LuminanceFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    const at = (x, nn) => { const i = Math.floor((x + half) / cell), j = Math.floor((nn + half) / cell); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; };
    return { tex: t, box: new THREE.Vector4(-half, -half, 1 / (2 * half), 1 / (2 * half)), km2, sea: (x, nn) => { const k = at(x, nn); return k >= 0 && conn[k] === 1; }, off: (x, nn) => { const k = at(x, nn); return k < 0 ? 0 : D[k] * cell; } };
  }
  function seaColour(mask) {                                             // 外海（離岸 400 m 以上）在衛星影像裡的平均顏色，當作海水的底色
    let px = null; const cw = far.canvas.width, ch = far.canvas.height; try { px = far.canvas.getContext('2d').getImageData(0, 0, cw, ch).data; } catch (e) { return null; }
    let r = 0, g = 0, b = 0, m = 0; const N = 90;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -RNG + (i + .5) / N * 2 * RNG, nn = -RNG + (j + .5) / N * 2 * RNG; if (mask.off(x, nn) < 400) continue;
      const u = Math.floor((x - far.x0) / (far.x1 - far.x0) * cw), v = Math.floor((far.y1 - nn) / (far.y1 - far.y0) * ch); if (u < 0 || v < 0 || u >= cw || v >= ch) continue; const q = (v * cw + u) * 4; if (px[q] + px[q + 1] + px[q + 2] > 420) continue; r += px[q]; g += px[q + 1]; b += px[q + 2]; m++; }
    return m > 40 ? [r / m, g / m, b / m, m] : null;
  }
  function rebuildGround(cx, cn) {
    let o = 0; for (let j = 0; j <= GN; j++) { const nn = cn + warp(j / GN * 2 - 1); for (let i = 0; i <= GN; i++) { const x = cx + warp(i / GN * 2 - 1); gPos[o++] = x; gPos[o++] = hAt(x, nn) - (wMask ? 4 * Math.min(1, (Math.max(Math.abs(x), Math.abs(nn)) < fineSpan ? wMask[1] : wMask[0]).off(x, nn) / 70) : 0); gPos[o++] = -nn; } }
    gGeo.attributes.position.needsUpdate = true; gGeo.computeVertexNormals(); gGeo.computeBoundingSphere();
  }
  rebuildGround(0, 0);
  // 水面：海平面一整片，陸地由地形高出水面（海岸線以高程為準）
  const nrm = waveNormals(256);
  const wU = { tWave: { value: nrm }, uOff: { value: new THREE.Vector2() }, uSeaOn: gU.uSeaOn, tSeaC: gU.tSeaC, tSeaF: gU.tSeaF, bSeaC: gU.bSeaC, bSeaF: gU.bSeaF, uSea: { value: sea ? 1 : 0 } };
  const wm = new THREE.MeshStandardMaterial({ color: 0x06202f, roughness: .3, metalness: 0, envMap: env, envMapIntensity: .7, transparent: true, depthWrite: false });
  wm.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, wU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform sampler2D tWave; uniform vec2 uOff; uniform float uSeaOn, uSea; uniform sampler2D tSeaC, tSeaF; uniform vec4 bSeaC, bSeaF;')
      .replace('#include <map_fragment>', `
      float wAl = uSea;
      if (uSeaOn > 0.5) { vec2 uc = vec2((vWP.x - bSeaC.x) * bSeaC.z, (-vWP.z - bSeaC.y) * bSeaC.w), uf = vec2((vWP.x - bSeaF.x) * bSeaF.z, (-vWP.z - bSeaF.y) * bSeaF.w); vec2 ef = min(uf, 1.0 - uf);
        wAl = mix(texture2D(tSeaC, uc).r, texture2D(tSeaF, uf).r, smoothstep(0.0, 0.03, min(ef.x, ef.y))); }
      if (wAl < 0.004) discard; diffuseColor.a *= wAl;`)
      .replace('#include <normal_fragment_maps>', `
      float wd = distance(vWP, cameraPosition); vec2 wp = vWP.xz;
      vec2 wa = texture2D(tWave, wp / 47.0 + uOff).xy * 2.0 - 1.0, wb = texture2D(tWave, wp.yx / 11.3 - uOff * 2.3).xy * 2.0 - 1.0, wc = texture2D(tWave, wp / 263.0 + uOff * .4).xy * 2.0 - 1.0;
      vec2 wn = (wa * .5 + wb.yx * .42 * (1.0 - smoothstep(40.0, 700.0, wd)) + wc * .34) * mix(.6, .16, smoothstep(300.0, 12000.0, wd));
      normal = normalize((viewMatrix * vec4(normalize(vec3(wn.x, 1.0, wn.y)), 0.0)).xyz);`);
  };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(RNG * 2.4, RNG * 2.4, 128, 128), wm); water.rotation.x = -Math.PI / 2; water.receiveShadow = true; water.position.y = .15; water.renderOrder = 5; scene.add(water);
  const farSea = new THREE.Mesh(new THREE.CircleGeometry(90000, 48), new THREE.MeshStandardMaterial({ color: sea ? 0x06202f : 0x5c6a48, roughness: sea ? .3 : 1, envMap: env, envMapIntensity: sea ? .7 : .4 })); farSea.rotation.x = -Math.PI / 2; scene.add(farSea);

  // 風機（實例化）：本場＋10 km 內的相鄰風場（淡色）
  const WIND = 60 * D2R;                                                 // 示意：迎風方向（風從東北來）
  const units = [];                                                      // {x, n, hub, R, main, idx}
  tb.P.forEach((p, i) => units.push({ x: p[0], n: p[1], hub, R: rotor / 2, main: true, idx: i }));
  let nbCount = 0; const nbDrawn = [];
  NB.forEach(nb => { if (nbCount >= 600) return; nb.t.P.forEach(p => { if (nbCount >= 600) return; nbCount++; units.push({ x: nb.off[0] + p[0], n: nb.off[1] + p[1], hub: nb.dims.hub, R: nb.dims.rotor / 2, main: false, sea: nb.f.type !== 'onshore', nb }); }); nbDrawn.push(nb); });
  const M = units.length;
  const white = new THREE.MeshStandardMaterial({ color: 0xf3f4f5, roughness: .46, metalness: 0, vertexColors: true, envMapIntensity: .9 });
  const iTower = new THREE.InstancedMesh(towerGeo(), white, M), iNac = new THREE.InstancedMesh(merge([{ geo: nacelleGeo() }]), white, M), iRot = new THREE.InstancedMesh(rotorGeo(), white, M);
  const iPed = new THREE.InstancedMesh(new THREE.CylinderGeometry(.66, .7, 1, 24), new THREE.MeshStandardMaterial({ color: 0xa9a79f, roughness: .95 }), M);
  const iLamp = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3b30 }), M);
  [iTower, iNac, iRot].forEach(m => { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
  [iPed, iLamp].forEach(m => { m.frustumCulled = false; scene.add(m); });
  const bases = H.baseKeys(f, n), baseMeshes = [];
  const yaw0 = Math.atan2(-Math.cos(WIND), -Math.sin(WIND)), qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw0), qTilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -5 * D2R);
  const qBase = qYaw.clone().multiply(qTilt), m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3(), xAxis = new THREE.Vector3(1, 0, 0), colMain = new THREE.Color(1, 1, 1), colNb = new THREE.Color(.84, .86, .88);
  function placeTurbines() {
    baseMeshes.forEach(m => scene.remove(m)); baseMeshes.length = 0;
    units.forEach((u, i) => {
      const off = (u.main ? sea : u.sea), gy = off ? 0 - h0 : hAt(u.x, u.n); u.gy = gy;
      u.D = Math.max(2.6, u.hub * .05); u.nl = Math.max(5, u.R * .23); u.nh = u.nl * .36; u.th = u.hub - u.nh * .5;
      m4.compose(v3.set(u.x, gy, -u.n), qYaw, s3.set(u.D, u.th, u.D)); iTower.setMatrixAt(i, m4);
      v3.set(u.nl * .12, u.hub, 0).applyQuaternion(qYaw).add(new THREE.Vector3(u.x, gy, -u.n)); m4.compose(v3, qBase, s3.set(u.nl, u.nl, u.nl)); iNac.setMatrixAt(i, m4);
      u.rc = new THREE.Vector3(-(u.nl * .38 + u.R * .045), u.hub + u.nl * .033, 0).applyQuaternion(qYaw).add(new THREE.Vector3(u.x, gy, -u.n));
      m4.compose(v3.set(u.x, gy + (off ? -50 : .25), -u.n), qYaw, s3.set(u.D, off ? .01 : .5, u.D)); iPed.setMatrixAt(i, m4);
      v3.set(u.nl * .5, u.hub + u.nh * .5 + .25, 0).applyQuaternion(qYaw).add(new THREE.Vector3(u.x, gy, -u.n)); m4.compose(v3, qYaw, s3.set(.28, .28, .28)); iLamp.setMatrixAt(i, m4);
      const c = u.main ? colMain : colNb; iTower.setColorAt(i, c); iNac.setColorAt(i, c); iRot.setColorAt(i, c);
      u.phase = (i * 2.399963) % 6.283;
    });
    [iTower, iNac, iPed, iLamp].forEach(m => { m.instanceMatrix.needsUpdate = true; }); [iTower, iNac, iRot].forEach(m => { if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    if (bases) tb.P.forEach((p, i) => H.baseParts(bases[i]).forEach(part => { const m = new THREE.Mesh(part.geo, part.mat); m.scale.set(hub, hub, hub); m.position.set(p[0], 0 - h0, -p[1]); m.userData.shared = true; scene.add(m); baseMeshes.push(m); }));
  }
  function spinRotors(t) {
    for (let i = 0; i < M; i++) { const u = units[i]; q4.setFromAxisAngle(xAxis, u.phase + t * u.w); q4.premultiply(qBase); m4.compose(u.rc, q4, s3.set(u.R, u.R, u.R)); iRot.setMatrixAt(i, m4); }
    iRot.instanceMatrix.needsUpdate = true;
  }
  const live = H.live(f), spin = live ? H.spin(live) : 1;
  units.forEach(u => { u.w = (spin == null ? 1 : spin) * 55 / u.R * (u.main ? 1 : .9); });       // 葉尖約 55 m/s

  // 站點：每部風機一個，站在它與最近鄰機之間（沿著那一排），離塔約 1.25 ×（輪轂高＋葉片長）；相鄰站點互相連通
  const P = tb.P, nnOf = P.map((p, i) => P.map((q, j) => [j === i ? Infinity : Math.hypot(q[0] - p[0], q[1] - p[1]), j]).sort((a, b) => a[0] - b[0]).slice(0, 6));
  const dMed = n > 1 ? nnOf.map(a => a[0][0]).sort((a, b) => a - b)[Math.floor(n / 2)] : 600;
  const sunH = [Math.sin(sunAz), Math.cos(sunAz)], OFF = Math.max(sea ? 200 : 90, 1.25 * (hub + rotor / 2));
  const SP = P.map((p, i) => {
    if (n < 2) return { x: p[0] + sunH[0] * OFF, n: p[1] + sunH[1] * OFF, t: i, links: [] };
    const q = P[nnOf[i][0][1]], d = nnOf[i][0][0], ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d, along = Math.min(OFF, Math.max(d * .5, OFF * .55));
    let px = -uy, py = ux; if (px * sunH[0] + py * sunH[1] < 0) { px = -px; py = -py; }
    const lat = Math.max(sea ? 45 : 14, rotor * .16);
    return { x: p[0] - ux * along + px * lat, n: p[1] - uy * along + py * lat, t: i, links: [] };
  });
  P.forEach((p, i) => { const acc = [];                                  // 最近的 6 部裡，方向彼此相差 55° 以上的最多 4 部
    nnOf[i].forEach(([d, j]) => { if (acc.length >= 4 || (acc.length && d > dMed * 3.2)) return; const a = Math.atan2(P[j][0] - p[0], P[j][1] - p[1]); if (acc.every(b => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) > 55 * D2R)) { acc.push(a); if (!SP[i].links.includes(j)) SP[i].links.push(j); if (!SP[j].links.includes(i)) SP[j].links.push(i); } }); });

  let frames = 0, stamped = 0, loads = 0; const stamp = () => { stamped = frames; };
  // 鏡頭狀態
  const V = { sp: 0, mode: 'eye', yaw: 0, pitch: 0, fov: 60, pos: new THREE.Vector3(), move: null };
  // 進場的站點：太陽那一側最外面的風機（背光看進風場）
  { let best = 0, bd = -Infinity; P.forEach((p, i) => { const d = p[0] * sunH[0] + p[1] * sunH[1]; if (d > bd) { bd = d; best = i; } }); V.sp = best; }
  const yawTo = (fx, fn, tx, tn) => Math.atan2(tx - fx, tn - fn);
  function standAt(i, mode) {                                            // 回傳 {pos, yaw, pitch, fov}
    const s = SP[i], p = P[i], u = units[i], gy = u.gy;
    if (mode === 'base') { const d = Math.hypot(s.x - p[0], s.n - p[1]) || 1, r = u.D * .5 + (sea ? 34 : 9), x = p[0] + (s.x - p[0]) / d * r, nn = p[1] + (s.n - p[1]) / d * r;
      return { pos: new THREE.Vector3(x, (sea ? 0 - h0 : hAt(x, nn)) + EYE, -nn), yaw: yawTo(x, nn, p[0], p[1]), pitch: (sea ? 50 : 58) * D2R, fov: 72 }; }
    if (mode === 'nac') { let cx = 0, cn = 0; P.forEach(q => { cx += q[0]; cn += q[1]; }); cx /= n; cn /= n;
      let a = n > 1 && Math.hypot(cx - p[0], cn - p[1]) > 50 ? yawTo(p[0], p[1], cx, cn) : WIND + Math.PI * .6, dl = Math.atan2(Math.sin(a - WIND), Math.cos(a - WIND));
      if (Math.abs(dl) < 150 * D2R) { dl = (dl < 0 ? -1 : 1) * 150 * D2R; a = WIND + dl; }                 // 預設背對葉輪（回頭就看得到葉片掃過）
      const t = Math.min(u.nl * .5 / Math.max(.05, Math.abs(Math.cos(dl))), u.nl * .18 / Math.max(.05, Math.abs(Math.sin(dl)))) * .92;
      const ex = p[0] - Math.sin(WIND) * u.nl * .12 + Math.sin(a) * t, en = p[1] - Math.cos(WIND) * u.nl * .12 + Math.cos(a) * t;
      return { pos: new THREE.Vector3(ex, gy + u.hub + u.nh * .5 + 2.1, -en), yaw: a, pitch: -8 * D2R, fov: 66 }; }
    if (mode === 'obl') { const dEnd = rad < 1600 ? Math.max(900, rad * 1.35) : 2400, x = p[0] + sunH[0] * dEnd, nn = p[1] + sunH[1] * dEnd;
      return { pos: new THREE.Vector3(x, gy + Math.tan(28 * D2R) * dEnd, -nn), yaw: yawTo(x, nn, p[0], p[1]), pitch: -24 * D2R, fov: 55 }; }
    const y = (sea ? 0 - h0 : hAt(s.x, s.n)) + EYE, q = n > 1 ? P[nnOf[i][0][1]] : p;
    return { pos: new THREE.Vector3(s.x, y, -s.n), yaw: yawTo(s.x, s.n, p[0] + (q[0] - p[0]) * .2, p[1] + (q[1] - p[1]) * .2), pitch: Math.min(24, Math.atan2(u.hub * .55, Math.hypot(s.x - p[0], s.n - p[1])) / D2R * .62) * D2R, fov: 60 };
  }
  function afterMove() {                                                 // 到站後：地形格網、近處影像、影子範圍、箭頭
    const x = V.pos.x, nn = -V.pos.z; rebuildGround(x, nn);
    const fx = V.mode === 'eye' || V.mode === 'base' ? x : P[V.sp][0], fn = V.mode === 'eye' || V.mode === 'base' ? nn : P[V.sp][1];   // 影像以站的地方（機艙頂、俯瞰以那部風機）為中心
    if (!nearAt || Math.hypot(nearAt[0] - fx, nearAt[1] - fn) > 120) {
      nearAt = [fx, fn]; const load = zmax => { const nw = patch(fx, fn, 330, 64, 2048, zmax); near = nw; loads++;
        nw.done.then(r => { loads--; if (!alive || near !== nw) return; if (r.blank && nw.z > 16) { load(nw.z - 1); return; } gU.tNear.value = nw.tex; gU.bNear.value = nw.box; gU.uNearOn.value = 1; stamp(); }); };
      load(19);
    }
    if (!locAt || Math.hypot(locAt[0] - fx, locAt[1] - fn) > 900) {
      locAt = [fx, fn]; const nw = patch(fx, fn, 2600, 100, 3072, 16); locP = nw; loads++;
      nw.done.then(() => { loads--; if (!alive || locP !== nw) return; gU.tLoc.value = nw.tex; gU.bLoc.value = nw.box; gU.uLocOn.value = 1; stamp(); });
    }
    { const u = units[V.sp], hi = V.mode === 'nac' || V.mode === 'obl', sx = hi ? P[V.sp][0] : x, sn = hi ? P[V.sp][1] : nn, sz = V.mode === 'obl' ? 3000 : V.mode === 'nac' ? 1800 : 1000, c = sun.shadow.camera;
      sun.target.position.set(sx, u.gy, -sn); sun.position.copy(sun.target.position).addScaledVector(sunDir, 5000); c.left = c.bottom = -sz; c.right = c.top = sz; c.near = 500; c.far = 11000; c.updateProjectionMatrix(); }
    arrows(); chip(); drawMap();
  }
  function go(i, mode, instant, keep) {
    mode = mode || 'eye'; const to = standAt(i, mode); V.sp = i; V.mode = mode; if (keep) { to.yaw = V.yaw; to.pitch = V.pitch; to.fov = V.fov; }
    el.querySelectorAll('.sv-seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === mode ? 'true' : 'false'));
    if (instant || !V.ready) { V.pos.copy(to.pos); V.yaw = to.yaw; V.pitch = to.pitch; V.fov = to.fov; V.move = null; afterMove(); return; }
    let dy = to.yaw - V.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    V.move = { t0: performance.now(), dur: Math.min(2.2, .7 + V.pos.distanceTo(to.pos) / 900), p0: V.pos.clone(), p1: to.pos, y0: V.yaw, dy, pt0: V.pitch, pt1: to.pitch, f0: V.fov, f1: to.fov };
    arrowG.visible = false; navEl.hidden = true;
  }
  // 地面箭頭（往相連的站點）
  const arrowG = new THREE.Group(); scene.add(arrowG);
  const chev = (() => { const s = new THREE.Shape(); s.moveTo(0, 1); s.lineTo(1.15, -.35); s.lineTo(.62, -.35); s.lineTo(0, .38); s.lineTo(-.62, -.35); s.lineTo(-1.15, -.35); s.closePath(); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; })();   // 尖端朝 −z（北）
  const aMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .94, depthTest: false, fog: false }), aSh = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .32, depthTest: false, fog: false });
  const navEl = el.querySelector('.sv-nav'), navPad = el.querySelector('.sv-pad'); let navB = [];
  function arrows() {
    navB.forEach(b => b.el.remove()); navB = []; navEl.hidden = V.mode !== 'eye'; if (V.mode !== 'eye') return;
    const s = SP[V.sp], used = [];
    s.links.forEach(j => { const t = SP[j], a = yawTo(s.x, s.n, t.x, t.n); if (used.some(b => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 28 * D2R)) return; used.push(a);
      const d = Math.round(Math.hypot(t.x - s.x, t.n - s.n) / 10) * 10, b = document.createElement('button'); b.type = 'button'; b.className = 'sv-go';
      b.setAttribute('aria-label', L(`前往站點 ${j + 1}（約 ${WW.int(d)} m）`, `Go to stop ${j + 1} (about ${WW.int(d)} m)`)); b.title = b.getAttribute('aria-label');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 21.5 18h-5.6L12 12.2 8.1 18H2.5z"/></svg>'; b.onclick = () => { if (!V.move) go(j, 'eye', false, true); };
      navPad.appendChild(b); navB.push({ el: b, a, to: j }); });
    navEl.hidden = !navB.length; turnNav();
  }
  function turnNav() { navB.forEach(b => { b.el.style.transform = 'rotate(' + ((b.a - V.yaw) / D2R).toFixed(1) + 'deg) translateY(-80px)'; }); }
  // 位置說明、小地圖、羅盤
  function chip() {
    const s = SP[V.sp], d = Math.round(Math.hypot(V.pos.x - P[V.sp][0], -V.pos.z - P[V.sp][1])), elev = Math.round(rawH(V.pos.x, -V.pos.z));
    const where = { eye: L(`站點 ${V.sp + 1}／${n}`, `Stop ${V.sp + 1} of ${n}`), base: L(`站點 ${V.sp + 1}／${n} · 塔底`, `Stop ${V.sp + 1} of ${n} · tower base`), nac: L(`站點 ${V.sp + 1}／${n} · 機艙頂（離地 ${Math.round(V.pos.y - units[V.sp].gy)} m）`, `Stop ${V.sp + 1} of ${n} · nacelle top (${Math.round(V.pos.y - units[V.sp].gy)} m up)`), obl: L('俯瞰', 'Overview') }[V.mode];
    el.querySelector('.sv-chip').innerHTML = '<b>' + esc(where) + '</b>' + (V.mode === 'eye' || V.mode === 'base' ? '<span>' + esc(L(`離最近的風機 ${d} m`, `${d} m from the nearest turbine`)) + '</span>' : '') + (!sea && demC && (V.mode === 'eye' || V.mode === 'base') ? '<span>' + esc(L(`地面海拔約 ${WW.int(elev)} m`, `Ground about ${WW.int(elev)} m above sea level`)) + '</span>' : '') + (tb.real ? '' : '<span class="sv-sch">' + esc(L('示意排列', 'Schematic layout')) + '</span>');
  }
  const mapC = el.querySelector('.sv-map canvas'), mg = mapC.getContext('2d');
  function drawMap() {
    const S = 336, x = V.pos.x, nn = -V.pos.z, half = Math.max(700, Math.min(dMed * 3.2, 3500)), k = S / (half * 2);
    mg.clearRect(0, 0, S, S); mg.save(); mg.beginPath(); mg.arc(S / 2, S / 2, S / 2, 0, 7); mg.clip();
    mg.fillStyle = sea ? '#16384f' : '#59664a'; mg.fillRect(0, 0, S, S);
    const im = mid, ix = c => (c - im.x0) / (im.x1 - im.x0) * im.canvas.width, iy = c => (im.y1 - c) / (im.y1 - im.y0) * im.canvas.height;
    try { mg.drawImage(im.canvas, ix(x - half), iy(nn + half), ix(x + half) - ix(x - half), iy(nn - half) - iy(nn + half), 0, 0, S, S); } catch (e) { /* 影像還沒到 */ }
    mg.fillStyle = 'rgba(8,12,18,.28)'; mg.fillRect(0, 0, S, S);
    const X = c => S / 2 + (c - x) * k, Y = c => S / 2 - (c - nn) * k;
    mg.strokeStyle = 'rgba(255,255,255,.55)'; mg.lineWidth = 2; SP[V.sp].links.forEach(j => { mg.beginPath(); mg.moveTo(S / 2, S / 2); mg.lineTo(X(SP[j].x), Y(SP[j].n)); mg.stroke(); });
    units.forEach(u => { const a = X(u.x), b = Y(u.n); if (a < -8 || b < -8 || a > S + 8 || b > S + 8) return; mg.beginPath(); mg.arc(a, b, u.main ? 6 : 4.5, 0, 7); mg.fillStyle = u.main ? '#fff' : 'rgba(255,255,255,.55)'; mg.fill(); mg.lineWidth = 2; mg.strokeStyle = 'rgba(0,0,0,.55)'; mg.stroke(); });
    const hf = Math.atan(Math.tan(camera.fov * D2R / 2) * camera.aspect), r = S * .36;
    const gr = mg.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, r); gr.addColorStop(0, 'rgba(90,170,255,.75)'); gr.addColorStop(1, 'rgba(90,170,255,0)');
    mg.fillStyle = gr; mg.beginPath(); mg.moveTo(S / 2, S / 2); mg.arc(S / 2, S / 2, r, V.yaw - hf - Math.PI / 2, V.yaw + hf - Math.PI / 2); mg.closePath(); mg.fill();
    mg.beginPath(); mg.arc(S / 2, S / 2, 9, 0, 7); mg.fillStyle = '#3b8cff'; mg.fill(); mg.lineWidth = 4; mg.strokeStyle = '#fff'; mg.stroke();
    mg.restore();
    const bar = [100, 200, 500, 1000, 2000].find(b => b * k > 60) || 2000;
    mg.fillStyle = 'rgba(8,12,18,.62)'; mg.fillRect(S / 2 - bar * k / 2 - 10, S - 50, bar * k + 20, 30); mg.fillStyle = '#fff'; mg.fillRect(S / 2 - bar * k / 2, S - 28, bar * k, 3); mg.font = '600 20px system-ui,sans-serif'; mg.textAlign = 'center'; mg.fillText(bar >= 1000 ? bar / 1000 + ' km' : bar + ' m', S / 2, S - 32);
  }
  const rose = el.querySelector('.sv-rose');
  // 操作：拖曳轉頭、滾輪縮放、點箭頭或風機、方向鍵
  let drag = null; const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const onDown = e => { drag = { x: e.clientX, y: e.clientY, yaw: V.yaw, pitch: V.pitch, moved: 0 }; canvas.setPointerCapture(e.pointerId); el.querySelector('.sv-hint').classList.add('off'); };
  const onMoveP = e => { if (!drag) return; const k = camera.fov * D2R / canvas.clientHeight, dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
    V.yaw = drag.yaw - dx * k; V.pitch = Math.max(-85 * D2R, Math.min(88 * D2R, drag.pitch + dy * k)); };
  const onUp = e => { const d = drag; drag = null; if (!d || d.moved > 5 || V.move) return;
    const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const ha = ray.intersectObjects(arrowG.children.filter(m => m.userData.to != null)); if (ha.length) { go(ha[0].object.userData.to, 'eye', false, true); return; }
    const ht = ray.intersectObject(iTower); if (ht.length && ht[0].instanceId != null && units[ht[0].instanceId].main) go(units[ht[0].instanceId].idx, V.mode === 'obl' ? 'eye' : V.mode); };
  const onWheel = e => { e.preventDefault(); V.fov = Math.max(18, Math.min(88, V.fov * (e.deltaY > 0 ? 1.08 : .926))); };
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMoveP); canvas.addEventListener('pointerup', onUp); canvas.addEventListener('wheel', onWheel, { passive: false });
  const onKey = e => {
    if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); return; }
    if (e.key === 'ArrowLeft') V.yaw -= 12 * D2R; else if (e.key === 'ArrowRight') V.yaw += 12 * D2R;
    else if (e.key === 'ArrowUp' && V.mode === 'eye' && !V.move) { const s = SP[V.sp]; let best = -1, bd = .3; s.links.forEach(j => { const c = Math.cos(yawTo(s.x, s.n, SP[j].x, SP[j].n) - V.yaw); if (c > bd) { bd = c; best = j; } }); if (best >= 0) go(best, 'eye', false, true); }
    else return; e.preventDefault();
  };
  el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; if (v === 'link') { WW.toast(L('（原型）連結會帶著站點與視線方向', '(prototype) the link will carry the stop and the heading')); return; } go(V.sp, v); });
  el.querySelector('.scn-back').onclick = () => close();

  // 說明與出處
  const srcName = { us: 'USWTDB', de: 'MaStR', dk: L('丹麥能源署風機登記檔', 'the Danish Energy Agency register'), osm: 'OpenStreetMap' }[tb.src];
  const hm = Math.round(hub), rm = Math.round(rotor);
  const lines = [
    tb.real ? L(`${n} 部風機在實際位置（${srcName}）`, `${n} turbines at their real positions (${srcName})`) : L(`${n} 部風機為示意排列（本站沒有這座風場的實際機位）`, `${n} turbines in a schematic layout (no real positions on file)`),
    dm.est ? L(`尺寸為估計（輪轂約 ${hm} m、葉輪約 ${rm} m）`, `Dimensions estimated (hub about ${hm} m, rotor about ${rm} m)`) : L(`輪轂 ${hm} m、葉輪 ${rm} m`, `Hub ${hm} m, rotor ${rm} m`),
    L('地面：衛星影像貼在地形高程上；影像常早於風場完工，近處的紋理是示意', 'Ground: imagery draped on terrain elevation; the imagery is often older than the farm, and the close-range texture is illustrative'),
    L('天空、雲、陽光與影子、風機外形與朝向為示意；不畫樹木與建物', 'Sky, clouds, sunlight and shadows, the turbine shape and heading are illustrative; no trees or buildings are drawn'),
    live ? L(`此刻出力 ${WW.int(live.mw)} MW，葉片依出力轉動`, `Output now ${WW.int(live.mw)} MW; the blades turn with it`) : L('葉片轉速為示意', 'Blade speed is illustrative')
  ];
  el.querySelector('.scn-hud').innerHTML = '<details><summary>' + esc(L(`說明：哪些是實際資料、哪些是示意（${lines.length} 項）`, `Notes: what is real and what is illustrative (${lines.length})`)) + '</summary><ul>' + lines.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></details>';
  const srcs = new Set([tb.src].concat(nbDrawn.map(x => x.t.src)).filter(Boolean));
  el.querySelector('.scn-cr').textContent = L('影像 © Esri, Vantor, Earthstar Geographics · 高程 Terrain Tiles', 'Imagery © Esri, Vantor, Earthstar Geographics · elevation Terrain Tiles') + (srcs.has('osm') ? ' · © OpenStreetMap contributors (ODbL)' : '') + (srcs.has('de') ? ' · © Bundesnetzagentur | MaStR' : '') + (srcs.has('dk') ? ' · Energistyrelsen' : '') + (srcs.has('us') ? ' · USWTDB' : '');

  // 迴圈
  let last = performance.now(), raf = 0;
  const dirV = new THREE.Vector3();
  function resize() { const w = pane.clientWidth || innerWidth, h = pane.clientHeight || innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000); last = now; frames++;
    spinRotors(now / 1000);
    const o = wU.uOff.value; o.x = (o.x + dt * .012) % 1; o.y = (o.y + dt * .008) % 1; skyU.uT.value += dt * .00012;
    if (V.move) { const mv = V.move, k = Math.min(1, (now - mv.t0) / 1000 / mv.dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      V.pos.lerpVectors(mv.p0, mv.p1, e); if (V.mode === 'eye' && !sea) V.pos.y = Math.max(V.pos.y, hAt(V.pos.x, -V.pos.z) + EYE);
      V.yaw = mv.y0 + mv.dy * e; V.pitch = mv.pt0 + (mv.pt1 - mv.pt0) * e; V.fov = mv.f0 + (mv.f1 - mv.f0) * e;
      if (k >= 1) { V.move = null; afterMove(); } }
    camera.position.copy(V.pos); if (camera.fov !== V.fov) { camera.fov = V.fov; camera.updateProjectionMatrix(); }
    dirV.set(Math.sin(V.yaw) * Math.cos(V.pitch), Math.sin(V.pitch), -Math.cos(V.yaw) * Math.cos(V.pitch)); camera.lookAt(dirV.add(V.pos));
    sky.position.copy(V.pos); gU.uCam.value.copy(V.pos);
    rose.style.transform = 'rotate(' + (-V.yaw / D2R) + 'deg)'; turnNav();
    if (frames % 6 === 0) drawMap();
    renderer.render(scene, camera);
  }
  window.addEventListener('keydown', onKey, true); window.addEventListener('resize', resize);
  H.pause(); resize();
  placeTurbines(); go(V.sp, 'eye', true); raf = requestAnimationFrame(frame);
  // 高程：遠（±28 km，粗）與近（風場範圍，細）；到了再把地形、風機與鏡頭放到正確的高度
  const [dl0, db0] = loc.ll(-RNG, -RNG), [dl1, db1] = loc.ll(RNG, RNG), [fl0, fb0] = loc.ll(-fineSpan, -fineSpan), [fl1, fb1] = loc.ll(fineSpan, fineSpan);
  const ready = Promise.all([loadDEM(dl0, db0, dl1, db1, 16, 11), loadDEM(fl0, fb0, fl1, fb1, 20, 14), far.done, mid.done]).then(([c, fi, ff, mf]) => {
    if (!alive) return; demC = c; demF = fi; fails = ff.failed + mf.failed + c.failed + fi.failed;
    h0 = sea ? 0 : Math.max(0, rawH(0, 0)); water.position.y = -h0 + .15; farSea.position.y = -h0 - (sea ? 12 : 30);
    { const a = waterMask(RNG, 1024, demC, () => true), b = waterMask(fineSpan, 1024, demF, (x, nn) => a.sea(x, nn)); const sc = seaColour(a); wMask = [a, b];
      if (sc) { seaCol = sc.map(Math.round); const im = new THREE.Color(sc[0] / 255, sc[1] / 255, sc[2] / 255).convertSRGBToLinear(); wm.color.setRGB(.012, .06, .1).lerp(im, .6); wm.color.r = Math.max(wm.color.r, .004); wm.color.g = Math.max(wm.color.g, .012); wm.color.b = Math.max(wm.color.b, .02); if (sea) farSea.material.color.copy(wm.color); }
      gU.tSeaC.value = a.tex; gU.bSeaC.value = a.box; gU.tSeaF.value = b.tex; gU.bSeaF.value = b.box; gU.uSeaOn.value = 1; seaT = [a.tex, b.tex]; seaKm2 = [Math.round(a.km2), Math.round(b.km2 * 10) / 10]; }
    placeTurbines(); V.ready = true; go(V.sp, V.mode, true);
    el.querySelector('.scn-load').hidden = true; stamp();
    if (fails) el.querySelector('.scn-hud').insertAdjacentHTML('beforeend', '<div class="scn-warn">' + esc(L('部分影像或高程載不到，以單色或平地代替。', 'Some imagery or elevation could not be loaded; plain colours or flat ground are used instead.')) + '</div>');
    return { dem: [c.z, c.tiles, fi.z, fi.tiles], fails };
  });
  cur = { el, f, stats: { turbines: n, neighbours: nbDrawn.length, neighbourTurbines: nbCount, real: tb.real },
    dbg: { ready, go: (i, mode) => go(i, mode || 'eye', true), look(yaw, pitch, fov) { if (yaw != null) V.yaw = yaw * D2R; if (pitch != null) V.pitch = pitch * D2R; if (fov) V.fov = fov; }, raw: (x, nn) => rawH(x, nn), water(hex, rough, envI) { wm.color.setHex(hex); wm.roughness = rough; wm.envMapIntensity = envI; farSea.material.color.setHex(hex); farSea.material.roughness = rough; farSea.material.envMapIntensity = envI; }, vis(k, on) { ({ ground, water, farSea, sky })[k].visible = on; }, sunShadow(on) { sun.castShadow = on; }, loads: () => loads, state: () => ({ loads, arrows: navB.map(b => [b.to, Math.round(b.a / D2R)]), seaCol, seaKm2, here: Math.round(rawH(V.pos.x, -V.pos.z) * 10) / 10, sp: V.sp, mode: V.mode, yaw: V.yaw / D2R, pitch: V.pitch / D2R, fov: V.fov, pos: V.pos.toArray(), frames, stamped, n, h0, nearZ: near && near.z, midZ: mid.z, links: SP[V.sp].links, dMed, OFF }), frames: () => frames, sps: () => SP.map(s => [Math.round(s.x), Math.round(s.n), s.links]), shift(dx, dn, dy) { V.pos.x += dx; V.pos.z -= dn; V.pos.y += dy || 0; afterMove(); } },
    dispose() { alive = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', resize); scene.traverse(o => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); }); [far, mid, near, locP].forEach(p => p && p.tex.dispose()); seaT.forEach(t => t.dispose()); noise.dispose(); bump.dispose(); nrm.dispose(); env.dispose(); renderer.dispose(); el.remove(); H.resume(); if (fromBtn && fromBtn.isConnected) fromBtn.focus(); } };
  setTimeout(() => { const b = el.querySelector('.scn-back'); if (b) b.focus({ preventScroll: true }); }, 50);
  window.dispatchEvent(new CustomEvent('ww-scene', { detail: { open: true, farm: f.name } }));
}
function close() { if (!cur) return; const c = cur; cur = null; c.dispose(); window.dispatchEvent(new CustomEvent('ww-scene', { detail: { open: false } })); }

const CSS = `
#g-scene.sv canvas{cursor:grab;touch-action:none}
#g-scene.sv canvas:active{cursor:grabbing}
#g-scene .sv-seg{display:flex;border-radius:9px;overflow:hidden;background:rgba(10,14,20,.72);border:1px solid rgba(255,255,255,.3)}
#globe #g-scene .sv-seg button{border:0;border-radius:0;background:transparent;padding:6px 11px}
#globe #g-scene .sv-seg button+button{border-left:1px solid rgba(255,255,255,.18)}
#globe #g-scene .sv-seg button[aria-pressed="true"]{background:#fff;color:#10151d;font-weight:700}
#g-scene .sv-chip{position:absolute;left:12px;top:52px;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;max-width:min(560px,calc(100% - 24px));background:rgba(10,14,20,.66);color:#fff;border-radius:10px;padding:7px 12px;font-size:12.5px;line-height:1.4}
#g-scene .sv-chip b{font-size:13.5px}
#g-scene .sv-chip span{opacity:.86}
#g-scene .sv-chip .sv-sch{opacity:1;color:#ffd36b}
#g-scene .sv-map{position:absolute;left:12px;bottom:58px;width:168px;height:168px;border-radius:50%;box-shadow:0 0 0 2px rgba(255,255,255,.85),0 4px 16px rgba(0,0,0,.45);overflow:hidden;background:#10151d}
#g-scene .sv-map canvas{width:100%;height:100%;cursor:default}
#g-scene .sv-compass{position:absolute;right:14px;bottom:34px;width:54px;height:54px;border-radius:50%;background:rgba(10,14,20,.66);box-shadow:0 0 0 1.5px rgba(255,255,255,.6)}
#g-scene .sv-rose{position:absolute;inset:0}
#g-scene .sv-rose i{position:absolute;left:50%;top:7px;margin-left:-5px;border:5px solid transparent;border-bottom:13px solid #ff5a4d;border-top:0}
#g-scene .sv-rose b{position:absolute;left:0;right:0;top:22px;text-align:center;color:#fff;font-size:13px;font-weight:800}
#g-scene .sv-nav{position:absolute;left:50%;bottom:4px;width:232px;height:232px;margin-left:-116px;perspective:560px;pointer-events:none}
#g-scene .sv-nav[hidden]{display:none}
#g-scene .sv-pad{position:absolute;inset:0;transform:rotateX(57deg);transform-style:preserve-3d}
#g-scene .sv-ring{position:absolute;inset:10px;border-radius:50%;background:radial-gradient(closest-side,rgba(10,14,20,0) 30%,rgba(10,14,20,.36) 33%,rgba(10,14,20,.36) 97%,rgba(10,14,20,0) 100%);box-shadow:inset 0 0 0 3px rgba(255,255,255,.5)}
#globe #g-scene .sv-go{position:absolute;left:50%;top:50%;width:62px;height:62px;margin:-31px 0 0 -31px;border:0;border-radius:50%;background:transparent;padding:0;pointer-events:auto;cursor:pointer}
#g-scene .sv-go svg{display:block;width:100%;height:100%;fill:#fff;filter:drop-shadow(0 3px 4px rgba(0,0,0,.65))}
#globe #g-scene .sv-go:hover svg{fill:#ffe9a8}
#globe #g-scene .sv-go:focus-visible{outline:4px solid #fff;outline-offset:2px}
#g-scene .sv-hint{position:absolute;left:50%;top:96px;transform:translateX(-50%);background:rgba(10,14,20,.66);color:#fff;border-radius:999px;padding:6px 14px;font-size:12.5px;white-space:nowrap;transition:opacity .4s}
#g-scene .sv-hint.off{opacity:0}
#g-scene.sv .scn-hud{left:12px;bottom:14px;padding:5px 11px;border-radius:999px;max-width:min(520px,calc(100% - 100px))}
#g-scene.sv .scn-hud:has(details[open]){border-radius:10px;padding:8px 12px}
@media(max-width:640px){#g-scene .sv-map{width:112px;height:112px;bottom:52px}#g-scene .sv-hint{display:none}#g-scene .sv-nav{bottom:30px}#g-scene .sv-chip{top:86px;font-size:11.5px}}
`;
WW.scene = { open, close, isOpen: () => !!cur, farm: () => cur && cur.f, stats: () => cur ? cur.stats : null, dbg: () => cur && cur.dbg };
})();
