/* 風電風情 · scene.js — 地球儀的「實景視角」：站在風場裡，像街景那樣環顧、一站一站前進
   從風場卡片的按鈕（或網址 f=名稱&sv=1）進入。每部風機旁有一個觀看站點（本站依機位排出的位置，不是實際的道路或航道）：拖曳轉頭、滾輪或兩指縮放，
   按畫面下方導航盤的箭頭、點遠處的風機，或用方向鍵走到相鄰的站點；另有「塔底仰望」「機艙頂」「俯瞰」三種視角，左下角的小地圖標出自己的位置與視線方向，
   羅盤指北（按一下轉向正北）。「🔗 複製連結」複製帶著站點、視角與視線方向的網址（svp=站點,視角,朝向,仰角）；「回到地球儀」只是關掉這一層，地球儀的狀態原封不動。
   風機位置只用本站已有的實際機位（USWTDB、MaStR、丹麥能源署登記檔、OpenStreetMap），沒有的風場用與近看相同的示意排列並寫明；輪轂高度與葉輪直徑用本站查證或登記檔的值，
   只查到一項時查到的照用、另一項才估計並各自標示，兩項都沒有的標示為估計；水下基礎段沿用地球儀近看的型式外觀。
   地面與海面貼 Esri 衛星影像（拍攝日期常早於風場完工，所以影像裡看不到風機；沒有高程，地面是平的；不畫樹木與建物），陸域風場到站後另載入站點周圍較高解析的影像。
   台灣、澳洲、加拿大有即時資料的風場，葉片依此刻出力轉動。three.js 已由地球儀載入；本檔只在第一次按下按鈕時載入。
   The globe's "sea-level view": stand inside a farm and look around as in a street view, moving from stop to stop. Opened from the farm card (or f=name&sv=1). Every turbine has
   a viewing stop next to it (placed by this site from the turbine positions; not real roads or shipping routes): drag to look around, scroll or pinch to zoom, and move to a
   neighbouring stop with the arrows on the pad at the bottom, by clicking a distant turbine or with the arrow keys. Three more viewpoints (tower base, nacelle top, overview), a
   mini-map with your position and heading, and a compass (press it to face north). "Copy link" keeps the stop, the viewpoint and the heading (svp=stop,view,heading,pitch).
   Turbine positions are the site's real ones where available (otherwise the close-up's schematic layout, labelled), dimensions from the site's checked values or the registers
   (when only one of hub height and rotor diameter is known it is kept and only the other is estimated, each labelled), foundation bases as in the close-up. Ground and sea carry
   Esri imagery (often older than the farm; no terrain relief, no trees or buildings); onshore, sharper imagery is loaded around each stop. "Back to the globe" simply removes the
   overlay, leaving the globe state untouched. */
(function () {
'use strict';
const WW = window.WW;
const L = (zh, en) => WW.lang === 'en' ? en : zh, esc = WW.esc;
const D2R = Math.PI / 180, TILE = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/';
const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = null;                                       // 目前開著的場景 · the open scene

/* ---------- 衛星影像：把 Web Mercator 圖磚畫進一張畫布（緯度分條換算成等距），回傳貼圖與它涵蓋的公尺範圍 ---------- */
function tileXY(lon, lat, z) { const n = 2 ** z; return [(lon + 180) / 360 * n, (1 - Math.log(Math.tan(lat * D2R) + 1 / Math.cos(lat * D2R)) / Math.PI) / 2 * n]; }
const tileLat = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 2 ** z))) / D2R;
function imagery(loc, lon0, lat0, lon1, lat1, maxTiles, px, onTile, zmax) {
  let z = zmax || 17;
  while (z > 3) { const a = tileXY(lon0, lat0, z), b = tileXY(lon1, lat1, z); if ((Math.floor(b[0]) - Math.floor(a[0]) + 1) * (Math.floor(a[1]) - Math.floor(b[1]) + 1) <= maxTiles) break; z--; }
  const a = tileXY(lon0, lat0, z), b = tileXY(lon1, lat1, z), n = 2 ** z;
  const tx0 = Math.floor(a[0]), tx1 = Math.floor(b[0]), ty0 = Math.floor(b[1]), ty1 = Math.floor(a[1]);
  const bl0 = tx0 / n * 360 - 180, bl1 = (tx1 + 1) / n * 360 - 180, bt1 = tileLat(ty0, z), bt0 = tileLat(ty1 + 1, z);
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
  g.fillStyle = loc.sea ? '#28506b' : '#6f7f5a'; g.fillRect(0, 0, px, px);
  const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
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
      tex.needsUpdate = true; pending--; if (onTile) onTile(pending, failed, blank);
    };
    img.onerror = () => { pending--; failed++; if (onTile) onTile(pending, failed, blank); };
    img.src = TILE + z + '/' + y + '/' + x;
  }
  const [x0, y0] = loc.xy(bl0, bt0), [x1, y1] = loc.xy(bl1, bt1);
  return { tex, canvas: c, x0, y0, x1, y1, z, tiles: (tx1 - tx0 + 1) * (ty1 - ty0 + 1) };
}

/* ---------- 海面（示意）：波紋法線貼圖＋天空反射，只鋪在衛星影像判斷為海的地方 ----------
   Esri 影像的外海幾乎是一片均勻的深藍，看起來像平面；這裡加一層會反射天空、帶細浪的水面。法線貼圖是可平鋪的正弦波疊加（不是實際浪況），
   遮罩用 Natural Earth 1:50m 陸地多邊形（往外留約 700 m），所以陸地與港區不會被蓋上水面；近岸那一圈保留原本的影像。 */
function waveNormals(px) {
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), im = g.createImageData(px, px), d = im.data;
  const W = [[3, 1, .9, .3], [1, 4, .7, 1.7], [5, 2, .45, 2.4], [2, 7, .35, .8], [8, 3, .22, 4.1], [11, 9, .12, 5.3]];   // [kx, ky, 振幅, 相位]：整數頻率才能無縫平鋪
  const h = (x, y) => W.reduce((s, w) => s + w[2] * Math.sin(2 * Math.PI * (w[0] * x + w[1] * y) / px + w[3]), 0);
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
    const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1), k = 1.6, nx = -dx * k, ny = -dy * k, nz = 1, l = Math.hypot(nx, ny, nz), i = (y * px + x) * 4;
    d[i] = (nx / l * .5 + .5) * 255; d[i + 1] = (ny / l * .5 + .5) * 255; d[i + 2] = (nz / l * .5 + .5) * 255; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function seaMask(loc, im, rings, px) {
  // 海＝白、陸地＝黑：陸地多邊形往外加粗約 700 m（1:50m 海岸線誤差約 1 km，寧可讓近岸留一圈原本的影像），再縮放模糊讓邊緣柔和；影像四邊淡出
  // sea white, land black: land rings drawn with a ~700 m stroke (the 1:50m coast is off by about 1 km; better to leave a strip of plain imagery), softened by down/up-scaling, edges faded
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
  const sx = px / (im.x1 - im.x0), sy = px / (im.y1 - im.y0), X = x => (x - im.x0) * sx, Y = y => (im.y1 - y) * sy;
  g.fillStyle = '#fff'; g.fillRect(0, 0, px, px);
  g.fillStyle = g.strokeStyle = '#000'; g.lineJoin = 'round'; g.lineWidth = Math.max(2, 1400 * sx);
  rings.forEach(r => { g.beginPath(); for (let i = 0; i < r.length; i += 2) { const [x, y] = loc.xy(r[i], r[i + 1]); if (i) g.lineTo(X(x), Y(y)); else g.moveTo(X(x), Y(y)); } g.closePath(); g.fill(); g.stroke(); });
  const e = px * .06;                                                  // 四邊淡出 · fade the four edges
  g.globalCompositeOperation = 'multiply';
  [[0, 0, e, px, 0, 0, e, 0], [px - e, 0, e, px, px, 0, px - e, 0], [0, 0, px, e, 0, 0, 0, e], [0, px - e, px, e, 0, px, 0, px - e]].forEach(([x, y, w, h, gx0, gy0, gx1, gy1]) => {
    const gr = g.createLinearGradient(gx0, gy0, gx1, gy1); gr.addColorStop(0, '#000'); gr.addColorStop(1, '#fff'); g.fillStyle = gr; g.fillRect(x, y, w, h); });
  const o = document.createElement('canvas'); o.width = o.height = px; const og = o.getContext('2d'), q = px / 8;   // 縮小再放大＝模糊 · cheap blur
  const t = document.createElement('canvas'); t.width = t.height = q; t.getContext('2d').drawImage(c, 0, 0, q, q);
  og.imageSmoothingEnabled = true; og.drawImage(t, 0, 0, px, px);
  const tex = new THREE.CanvasTexture(o); tex.anisotropy = 8; return tex;
}

/* ---------- 一部風機（公尺）：塔架、機艙、三片葉片；葉片外形為簡化的翼形 ---------- */
let bladeGeoCache = {};
function bladeGeo(R) {
  const k = Math.round(R); if (bladeGeoCache[k]) return bladeGeoCache[k];
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(R * .055, 0); s.lineTo(R * .05, R * .3); s.lineTo(R * .022, R); s.lineTo(-R * .012, R); s.lineTo(-R * .03, R * .3); s.lineTo(-R * .03, 0); s.closePath();
  return (bladeGeoCache[k] = new THREE.ExtrudeGeometry(s, { depth: R * .025, bevelEnabled: false }));
}
function makeTurbine(mats, hub, rotor, sea) {
  const g = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(hub * .022, hub * .038, hub, 14), mats.white); tower.position.y = hub / 2; g.add(tower);
  const nac = new THREE.Mesh(new THREE.BoxGeometry(hub * .11, hub * .045, hub * .045), mats.white); nac.position.set(0, hub, 0); g.add(nac);
  const rot = new THREE.Group(); rot.position.set(-hub * .065, hub, 0); g.add(rot);
  const bg = bladeGeo(rotor / 2);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(bg, mats.white); b.rotation.y = Math.PI / 2; b.rotation.x = i * Math.PI * 2 / 3; rot.add(b); }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(hub * .026, hub * .05, 12), mats.white); cone.rotation.z = Math.PI / 2; cone.position.x = -hub * .028; rot.add(cone);
  g.userData.rot = rot; return g;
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
      ${sea ? '' : `<a class="sv-gsv" href="https://www.google.com/maps/" target="_blank" rel="noopener" title="${esc(L('在 Google 地圖的街景開啟這個位置（另開分頁；附近有街景照片才看得到，那是 Google 的服務與影像）', 'Open this spot in Google Maps Street View (new tab; only where Google has photos nearby — its own service and imagery)'))}">${L('Google 街景', 'Google Street View')} ↗</a>`}
      <button type="button" data-v="link" aria-label="${esc(L('複製連結', 'Copy link'))}">🔗<span> ${L('複製連結', 'Copy link')}</span></button></div>
    <div class="sv-chip" role="status"></div>
    <div class="sv-map" aria-hidden="true"><canvas width="336" height="336"></canvas></div>
    <button type="button" class="sv-compass" aria-label="${esc(L('轉向正北', 'Face north'))}" title="${esc(L('轉向正北', 'Face north'))}"><span class="sv-rose"><i></i><b>N</b></span></button>
    <div class="sv-nav" role="group" aria-label="${esc(L('前往相鄰的站點', 'Go to a neighbouring stop'))}" hidden><div class="sv-pad"><span class="sv-ring"></span></div></div>
    <div class="sv-hint">${coarsePtr ? L('拖曳環顧 · 兩指縮放 · 點下方箭頭或風機前進', 'Drag to look around · pinch to zoom · tap an arrow below or a turbine to move') : L('拖曳環顧 · 滾輪縮放 · 點下方箭頭或風機前進（鍵盤 ← → ↑）', 'Drag to look around · scroll to zoom · click an arrow below or a turbine to move (keys ← → ↑)')}</div>
    <div class="scn-hud"></div><div class="scn-cr"></div><div class="scn-load">${L('載入影像…', 'Loading imagery…')}</div>`;
  pane.appendChild(el);
  const canvas = el.querySelector('canvas');
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true }); } catch (e) { el.remove(); WW.toast(L('這個瀏覽器無法顯示 3D 畫面', 'This browser cannot show the 3D view')); return; }
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setClearColor(0xdfe9f2);
  const scene = new THREE.Scene();
  let alive = true;
  const camera = new THREE.PerspectiveCamera(60, 1, 0.4, 400000);
  // 天空、光（示意）· sky and light (illustrative)
  const sc = document.createElement('canvas'); sc.width = 2; sc.height = 256; const sg = sc.getContext('2d'); const gr = sg.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#5b9be6'); gr.addColorStop(.55, '#a8cef2'); gr.addColorStop(.8, '#dbe9f5'); gr.addColorStop(1, '#eef3f6'); sg.fillStyle = gr; sg.fillRect(0, 0, 2, 256);
  const skyTex = new THREE.CanvasTexture(sc); skyTex.encoding = THREE.sRGBEncoding;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180000, 24, 12), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })); scene.add(sky);
  const SUN = [-3000, 6000, 2500], sunL = Math.hypot(SUN[0], SUN[2]), sunH = [SUN[0] / sunL, -SUN[2] / sunL];   // 太陽在西南方；sunH＝水平方向（東、北）· sun in the south-west; sunH is its horizontal direction (east, north)
  const sun = new THREE.DirectionalLight(0xfff3dd, 1.15); sun.position.set(SUN[0], SUN[1], SUN[2]); scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xd6e6ff, sea ? 0x1d3a52 : 0x4a5a35, 0.85));
  // 地面：近處高解析、遠處低解析各一塊影像 · two imagery patches: fine near the farm, coarse to the horizon
  const groundMat = (tex, rough) => new THREE.MeshStandardMaterial({ map: tex, roughness: rough, metalness: sea ? .12 : 0, color: sea ? 0xa9cbdc : 0xffffff });
  const patches = [];
  // 近處那塊的外緣 10% 漸漸透明，接到遠處那塊時看不出接縫（Esri 低倍率的海面較暗）· the fine patch fades out over its outer 10%,
  // so its edge melts into the coarse patch (Esri's low-zoom sea is darker)
  let edgeA = null;
  const edgeFade = () => {
    if (edgeA) return edgeA;
    const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), d = g.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const e = Math.min(i, N - 1 - i, j, N - 1 - j) / (N * 0.1), t = Math.min(1, e), v = Math.round(255 * t * t * (3 - 2 * t)), k = (j * N + i) * 4;
      d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255;
    }
    g.putImageData(d, 0, 0); edgeA = new THREE.CanvasTexture(c); return edgeA;
  };
  let mapDirty = true;                                               // 小地圖要重畫（轉頭、移動、影像到了）· the mini-map needs a redraw
  const planeOf = (im, y, fade, order) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(im.x1 - im.x0, im.y1 - im.y0), groundMat(im.tex, sea ? .35 : 1));
    if (fade) { m.material.alphaMap = edgeFade(); m.material.transparent = true; m.material.depthWrite = false; m.renderOrder = order; }   // 畫在遠處那塊之後、水面之前 · after the coarse patch, before the water
    m.rotation.x = -Math.PI / 2; m.position.set((im.x0 + im.x1) / 2, y, -(im.y0 + im.y1) / 2); return m;
  };
  const addPatch = (span, maxTiles, px, y, fade) => {
    const [lon0, lat0] = loc.ll(-span, -span), [lon1, lat1] = loc.ll(span, span);
    const im = imagery(loc, lon0, lat0, lon1, lat1, maxTiles, px, (pend, fail) => { mapDirty = true; if (!pend) { el.querySelector('.scn-load').hidden = true; if (fail) noteFail(fail); } });
    const m = planeOf(im, y, fade, -1); scene.add(m); patches.push(m); return im;
  };
  const LOW = sea ? -6 : 0;                                          // 海上場景：影像放在水面下 6 m，避免遠處深度互搶 · sea scenes: imagery 6 m under the water to avoid depth fighting
  const fineSpan = Math.min(ext, rad + 8000) + 2500;
  const fine = addPatch(fineSpan, 144, 3072, LOW, true);
  const coarse = addPatch(Math.max(25000, fineSpan + 10000), 100, 2048, LOW - 1.5);
  // 站點周圍的高解析影像（陸域）：到站後載入 ±330 m、外緣淡出；z 18–19 沒有影像的地方退一級，載不到就維持原本那塊
  // sharper imagery around the stop (onshore): ±330 m, faded at the edge, loaded on arrival; one zoom level down where z 18–19 has no imagery, and the fine patch stays when it fails
  let near = null, nearAt = null, nearMesh = null;
  function loadNear(x, nn) {
    if (sea || (nearAt && Math.hypot(nearAt[0] - x, nearAt[1] - nn) < 120)) return;
    nearAt = [x, nn];
    const [lo0, la0] = loc.ll(x - 330, nn - 330), [lo1, la1] = loc.ll(x + 330, nn + 330);
    const load = zmax => {
      const im = imagery(loc, lo0, la0, lo1, la1, 64, 2048, (pend, fail, blank) => {
        if (pend) return; if (!alive || near !== im) { im.tex.dispose(); return; }
        if (blank && im.z > 16) { im.tex.dispose(); load(im.z - 1); return; }
        if (fail || blank) { im.tex.dispose(); near = null; return; }
        if (nearMesh) { scene.remove(nearMesh); nearMesh.geometry.dispose(); nearMesh.material.map.dispose(); nearMesh.material.dispose(); }
        nearMesh = planeOf(im, 0.04, true, -0.5); scene.add(nearMesh);
      }, zmax);
      near = im;
    };
    load(19);
  }
  // 海面層 · water layer (illustrative ripples and sky reflection), only where the land mask reads as sea
  let water = null;
  if (sea) {
    const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(skyTex).texture; pm.dispose();
    // 水面鋪滿遠處那塊影像的範圍（邊緣在 25 km 外、藏在霧裡）；遮罩用同一塊影像算 · the water spans the coarse patch (edges 25 km+ away, in the fog)
    const nrm = waveNormals(256), span = coarse.x1 - coarse.x0, rep = Math.max(1, Math.round(span / 90));     // 一格約 90 m · one tile ≈ 90 m
    nrm.repeat.set(rep, rep);
    const wm = new THREE.MeshStandardMaterial({ color: 0x0d3a55, roughness: .16, metalness: 0, envMap: env, envMapIntensity: 1.1, normalMap: nrm, normalScale: new THREE.Vector2(.45, .45), transparent: true, opacity: .96, depthWrite: false });
    water = new THREE.Mesh(new THREE.PlaneGeometry(span, coarse.y1 - coarse.y0), wm);
    water.rotation.x = -Math.PI / 2; water.position.set((coarse.x0 + coarse.x1) / 2, 0, -(coarse.y0 + coarse.y1) / 2); water.renderOrder = 1; scene.add(water);
    const [ml0, mb0] = loc.ll(coarse.x0, coarse.y0), [ml1, mb1] = loc.ll(coarse.x1, coarse.y1);
    wm.alphaMap = seaMask(loc, coarse, H.land ? H.land(ml0, mb0, ml1, mb1) : [], 1024);
    water.userData.env = env;
  }
  if (sea) { const s = new THREE.Mesh(new THREE.CircleGeometry(70000, 48), new THREE.MeshStandardMaterial({ color: 0x0d3a55, roughness: .22, metalness: 0, envMap: water.userData.env, envMapIntensity: 1.1 })); s.rotation.x = -Math.PI / 2; s.position.y = -12; scene.add(s); }
  else { const s = new THREE.Mesh(new THREE.CircleGeometry(70000, 48), new THREE.MeshStandardMaterial({ color: 0x55653f, roughness: 1 })); s.rotation.x = -Math.PI / 2; s.position.y = -4; scene.add(s); }
  function noteFail(k) { const h = el.querySelector('.scn-hud'); if (h && !h.dataset.fail) { h.dataset.fail = '1'; h.classList.add('open'); h.insertAdjacentHTML('beforeend', '<div class="scn-warn">' + esc(L('部分衛星影像載不到（離線或網路受限），地面以單色代替。', 'Some imagery could not be loaded (offline or restricted network); plain colours are used instead.')) + '</div>'); } }
  // 風機與基座 · turbines and bases
  const mats = { white: new THREE.MeshStandardMaterial({ color: 0xf2f4f6, roughness: .55 }) };
  const rotors = [], bases = H.baseKeys(f, n);
  P.forEach((p, i) => {
    const t = makeTurbine(mats, hub, rotor, sea); t.position.set(p[0], 0, -p[1]); t.userData.phase = Math.random() * 6.28; scene.add(t); rotors.push(t.userData.rot);
    if (bases) H.baseParts(bases[i]).forEach(part => { const m = new THREE.Mesh(part.geo, part.mat); m.scale.set(hub, hub, hub); m.position.set(p[0], 0, -p[1]); scene.add(m); });
  });
  // 相鄰風場：淡色、各自的機位與尺寸，最多 600 部 · neighbours: dimmer material, their own positions and sizes, at most 600 turbines
  const dimMats = { white: new THREE.MeshStandardMaterial({ color: 0xcfd5db, roughness: .7 }) };
  let nbCount = 0; const nbDrawn = [], nbPts = [];
  NB.forEach(nb => {
    if (nbCount >= 600) return; const [ox, oy] = nb.off, nbBases = H.baseKeys(nb.f, nb.t.P.length);
    nb.t.P.forEach((p, i) => { if (nbCount >= 600) return; nbCount++; nbPts.push([ox + p[0], oy + p[1]]);
      const t = makeTurbine(dimMats, nb.dims.hub, nb.dims.rotor, nb.f.type !== 'onshore'); t.position.set(ox + p[0], 0, -(oy + p[1])); t.userData.phase = Math.random() * 6.28; scene.add(t); rotors.push(t.userData.rot);
      if (nbBases) H.baseParts(nbBases[i]).forEach(part => { const m = new THREE.Mesh(part.geo, part.mat); m.scale.set(nb.dims.hub, nb.dims.hub, nb.dims.hub); m.position.set(ox + p[0], 0, -(oy + p[1])); scene.add(m); }); });
    nbDrawn.push(nb);
  });
  /* 外形尺寸（與 makeTurbine 一致）：塔底半徑、機艙長與寬高；葉輪一律朝西（示意）
     turbine proportions (as in makeTurbine): tower base radius, nacelle length and width/height; every rotor faces west (illustrative) */
  const TR = hub * .038, NL = hub * .11, NW = hub * .045, FACE = 270 * D2R;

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
    if (n < 2) return { x: p[0] + sunH[0] * OFF, n: p[1] + sunH[1] * OFF, links: [] };
    const q = P[near6[i][0][1]], d = near6[i][0][0], ux = d > 1 ? (q[0] - p[0]) / d : 1, uy = d > 1 ? (q[1] - p[1]) / d : 0, along = Math.min(OFF, Math.max(d * .5, OFF * .55));
    let px = -uy, py = ux; if (px * sunH[0] + py * sunH[1] < 0) { px = -px; py = -py; }      // 往太陽那一側偏一點，看過去是順光 · offset towards the sun, so the turbine is front-lit
    const side = Math.max(sea ? 45 : 14, rotor * .16);
    return { x: p[0] - ux * along + px * side, n: p[1] - uy * along + py * side, links: [] };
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
  const V = { sp: 0, mode: 'eye', yaw: 0, pitch: 0, fov: 60, pos: new THREE.Vector3(), move: null };
  { let best = 0, bd = -Infinity; P.forEach((p, i) => { const d = p[0] * sunH[0] + p[1] * sunH[1]; if (d > bd) { bd = d; best = i; } }); V.sp = best; }   // 進場：太陽那一側最外面的風機，順光看進風場 · entry: the outermost turbine on the sun side, looking into the farm with the light
  const yawTo = (fx, fn, tx, tn) => Math.atan2(tx - fx, tn - fn);
  const dOv = rad < 1600 ? Math.max(900, rad * 1.35) : 2400;         // 俯瞰時離那部風機多遠 · how far the overview stands from the turbine
  scene.fog = new THREE.Fog(0xdfe9f2, Math.max(4000, dOv * 3), Math.max(30000, dOv * 14));
  function standAt(i, mode) {                                        // 回傳 {pos, yaw, pitch, fov} · where the camera stands for a stop and a viewpoint
    const s = SP[i], p = P[i];
    if (mode === 'base') {                                           // 塔底：離塔幾公尺（海上隔著基座約 34 m）往上看 · a few metres from the tower (about 34 m at sea, clear of the foundation), looking up
      const d = Math.hypot(s.x - p[0], s.n - p[1]) || 1, r = TR + (sea ? 34 : 12), x = p[0] + (s.x - p[0]) / d * r, nn = p[1] + (s.n - p[1]) / d * r;
      return { pos: new THREE.Vector3(x, EYE, -nn), yaw: yawTo(x, nn, p[0], p[1]), pitch: (sea ? 50 : 58) * D2R, fov: 72 };
    }
    if (mode === 'nac') {                                            // 機艙頂：站在機艙尾端，預設背對葉輪、朝風場中心那一側看（回頭看得到葉片掃過）
      let cx = 0, cn = 0; P.forEach(q => { cx += q[0]; cn += q[1]; }); cx /= n; cn /= n;                    // on the nacelle roof near its tail, facing away from the rotor towards the farm centre
      let a = n > 1 && Math.hypot(cx - p[0], cn - p[1]) > 50 ? yawTo(p[0], p[1], cx, cn) : FACE + Math.PI * .6, dl = wrap(a - FACE);
      if (Math.abs(dl) < 150 * D2R) { dl = (dl < 0 ? -1 : 1) * 150 * D2R; a = FACE + dl; }
      const t = Math.min(NL * .5 / Math.max(.05, Math.abs(Math.cos(dl))), NW * .5 / Math.max(.05, Math.abs(Math.sin(dl)))) * .92;
      return { pos: new THREE.Vector3(p[0] + Math.sin(a) * t, hub + NW * .5 + 1.8, -(p[1] + Math.cos(a) * t)), yaw: a, pitch: -8 * D2R, fov: 66 };
    }
    if (mode === 'obl') {                                            // 俯瞰：從太陽那一側、約 28° 的仰角看這部風機與周圍 · overview from the sun side at about 28°
      const x = p[0] + sunH[0] * dOv, nn = p[1] + sunH[1] * dOv;
      return { pos: new THREE.Vector3(x, Math.tan(28 * D2R) * dOv, -nn), yaw: yawTo(x, nn, p[0], p[1]), pitch: -24 * D2R, fov: 55 };
    }
    const q = n > 1 ? P[near6[i][0][1]] : p;
    return { pos: new THREE.Vector3(s.x, EYE, -s.n), yaw: yawTo(s.x, s.n, p[0] + (q[0] - p[0]) * .2, p[1] + (q[1] - p[1]) * .2), pitch: Math.min(24, Math.atan2(hub * .55, Math.hypot(s.x - p[0], s.n - p[1])) / D2R * .62) * D2R, fov: 60 };
  }
  function afterMove() {                                             // 到站後：站點周圍的影像、箭頭、位置說明、小地圖 · on arrival: local imagery, arrows, the position chip, the mini-map
    const ground = V.mode === 'eye' || V.mode === 'base';
    loadNear(ground ? V.pos.x : P[V.sp][0], ground ? -V.pos.z : P[V.sp][1]);
    arrows(); chip(); mapDirty = true;
  }
  function go(i, mode, instant, keep) {
    mode = MODES.includes(mode) ? mode : 'eye'; i = Math.max(0, Math.min(n - 1, i | 0));
    const to = standAt(i, mode); V.sp = i; V.mode = mode; if (keep) { to.yaw = V.yaw; to.pitch = V.pitch; to.fov = V.fov; }
    el.querySelectorAll('.sv-seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === mode ? 'true' : 'false'));
    if (instant || reduced()) { V.pos.copy(to.pos); V.yaw = to.yaw; V.pitch = to.pitch; V.fov = to.fov; V.move = null; afterMove(); return; }
    V.move = { t0: performance.now(), dur: Math.min(2.2, .7 + V.pos.distanceTo(to.pos) / 900), p0: V.pos.clone(), p1: to.pos, y0: V.yaw, dy: wrap(to.yaw - V.yaw), pt0: V.pitch, pt1: to.pitch, f0: V.fov, f1: to.fov };
    navEl.hidden = true; chip();
  }
  function turnTo(yaw) {                                             // 原地轉向 · turn on the spot
    if (V.move) return; if (reduced()) { V.yaw = yaw; mapDirty = true; return; }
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
    const d = Math.round(Math.hypot(V.pos.x - P[V.sp][0], -V.pos.z - P[V.sp][1])), k = `${V.sp + 1}／${n}`, ke = `${V.sp + 1} of ${n}`, up = Math.round(hub + NW * .5 + 1.8);
    const where = { eye: L(`站點 ${k}`, `Stop ${ke}`), base: L(`站點 ${k} · 塔底`, `Stop ${ke} · tower base`),
      nac: L(`站點 ${k} · 機艙頂（離${sea ? '海面' : '地'} ${up} m）`, `Stop ${ke} · nacelle top (${up} m above the ${sea ? 'sea' : 'ground'})`), obl: L(`站點 ${k} · 俯瞰`, `Stop ${ke} · overview`) }[V.mode];
    el.querySelector('.sv-chip').innerHTML = '<b>' + esc(where) + '</b>' + ((V.mode === 'eye' || V.mode === 'base') && !V.move ? '<span>' + esc(L(`離這部風機 ${WW.int(d)} m`, `${WW.int(d)} m from this turbine`)) + '</span>' : '') + (tb.real ? '' : '<span class="sv-sch">' + esc(L('示意排列', 'Schematic layout')) + '</span>');
  }
  const mapC = el.querySelector('.sv-map canvas'), mg = mapC.getContext('2d');
  function drawMap() {                                               // 北在上；白點是本場的風機、淡點是相鄰風場，藍點與扇形是自己與視線 · north up: white dots are this farm, pale dots neighbours, the blue dot and wedge are you and your view
    const S = 336, x = V.pos.x, nn = -V.pos.z, half = V.mode === 'obl' ? Math.max(700, dOv * 1.3) : Math.max(700, Math.min(dMed * 3.2, 3500)), k = S / (half * 2);   // 俯瞰時鏡頭在場外，範圍放大到看得到風機 · the overview stands outside the farm, so the map widens to keep the turbines in
    mg.clearRect(0, 0, S, S); mg.save(); mg.beginPath(); mg.arc(S / 2, S / 2, S / 2, 0, 7); mg.clip();
    mg.fillStyle = sea ? '#16384f' : '#59664a'; mg.fillRect(0, 0, S, S);
    const im = fine, ix = c => (c - im.x0) / (im.x1 - im.x0) * im.canvas.width, iy = c => (im.y1 - c) / (im.y1 - im.y0) * im.canvas.height;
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
      const x = P[i][0], z = -P[i][1]; if (e[2] * x + e[10] * z + e[14] > -2 || e[2] * x + e[6] * hub + e[10] * z + e[14] > -2) continue;   // 在鏡頭後面 · behind the camera
      va.set(x, 0, z).project(camera); vb.set(x, hub, z).project(camera);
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
    V.yaw = drag.yaw - dx * k; V.pitch = Math.max(-85 * D2R, Math.min(88 * D2R, drag.pitch + dy * k)); mapDirty = true;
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
    if (e.key === 'ArrowLeft') { V.yaw -= 12 * D2R; mapDirty = true; } else if (e.key === 'ArrowRight') { V.yaw += 12 * D2R; mapDirty = true; }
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
  const gsv = el.querySelector('.sv-gsv');                             // Google 街景：免金鑰的 Maps URL，帶目前的位置與朝向 · Google Street View through a keyless Maps URL with the current position and heading
  if (gsv) { const href = () => { const ground = V.mode === 'eye' || V.mode === 'base', [lon, lat] = loc.ll(ground ? V.pos.x : P[V.sp][0], ground ? -V.pos.z : P[V.sp][1]);
    gsv.href = 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' + lat.toFixed(6) + ',' + lon.toFixed(6) + '&heading=' + Math.round((V.yaw / D2R % 360 + 360) % 360); };
    gsv.addEventListener('pointerdown', href); gsv.addEventListener('focus', href); gsv.addEventListener('click', href); }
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
  const lines = [
    tb.real ? L(`${n} 部風機在實際位置：`, `${n} turbines at their real positions: `) + srcName : L(`${n} 部風機為示意排列（依機組數推算，本站沒有這座風場的實際機位）`, `${n} turbines in a schematic layout (estimated from the unit count; no real positions on file)`),
    dimNote,
    sea ? (H.fdName(f) ? L('水下基礎：', 'Foundation: ') + H.fdName(f) + L('（水面以上的基座段為示意）', ' (the part above water is schematic)') : L('水下基礎型式不詳，基座未畫', 'Foundation type unknown; no base drawn')) : null,
    L(`站點（每部風機一個）是本站依機位排出的觀看位置，不是實際的道路、步道或航道；${sea ? '「船上」的眼睛高度約 5 m' : '「地面」的眼睛高度約 1.7 m'}`, `The stops (one per turbine) are viewing positions set by this site from the turbine positions, not real roads, paths or shipping routes; eye height is about ${sea ? '5 m "on deck"' : '1.7 m on the ground'}`),
    live ? L(`此刻出力 ${WW.int(live.mw)} MW，葉片依出力轉動`, `Output now ${WW.int(live.mw)} MW; the blades turn with it`) : L('葉片轉速為示意', 'Blade speed is illustrative'),
    L('風機的朝向（一律朝西）、天空與光線為示意；不畫樹木與建物', 'The turbines\' heading (all facing west), the sky and the light are illustrative; no trees or buildings are drawn'),
    H.posNote && H.posNote(f) ? L('這座風場的座標只是概略位置（見卡片說明），畫面可能落在離實際位置幾公里的地方，甚至在陸地上。', 'This farm\'s coordinates are only approximate (see the card), so the scene may sit kilometres from the real site, even on land.') : null,
    nbDrawn.length ? L(`淡色風機是 10 km 內的其他風場（${nbDrawn.map(x => x.name + (x.t.real ? '（' + { us: 'USWTDB', de: 'MaStR', dk: '丹麥能源署', osm: 'OSM' }[x.t.src] + '）' : '［示意］')).join('、')}）`, `Pale turbines belong to other farms within 10 km (${nbDrawn.map(x => x.name + (x.t.real ? ' (' + { us: 'USWTDB', de: 'MaStR', dk: 'Energistyrelsen', osm: 'OSM' }[x.t.src] + ')' : ' [schematic]')).join(', ')})`) : null,
    sea ? L('海面的波紋與天空倒影為示意，不是當天的浪況', 'Ripples and sky reflection on the water are illustrative, not today\'s sea state') : null,
    L('衛星影像的拍攝日期常早於風場完工，所以影像裡通常看不到風機；海岸線與地形以影像為準，沒有高程（地面是平的）。', 'The imagery is often older than the farm, so the turbines themselves are usually not in it; coastlines follow the imagery and there is no terrain relief (the ground is flat).')
  ].filter(Boolean);
  // 說明預設收合成一行（左下角留給小地圖），點開才看完整內容 · the notes start folded into one line (the corner belongs to the mini-map)
  const hud = el.querySelector('.scn-hud');
  hud.innerHTML = '<details><summary>' + esc(L(`說明：哪些是實際資料、哪些是示意（${lines.length} 項）`, `Notes: what is real and what is illustrative (${lines.length})`)) + '</summary><ul>' + lines.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></details>';
  hud.querySelector('details').addEventListener('toggle', e => hud.classList.toggle('open', e.target.open || !!hud.dataset.fail));
  const srcs = new Set([tb.src].concat(nbDrawn.map(x => x.t.src)).filter(Boolean));   // 本場與畫出的相鄰風場用到的機位來源都要標示 · credit every position source drawn
  el.querySelector('.scn-cr').textContent = L('影像 © Esri, Vantor, Earthstar Geographics', 'Imagery © Esri, Vantor, Earthstar Geographics') + (srcs.has('osm') ? ' · © OpenStreetMap contributors (ODbL)' : '') + (srcs.has('de') ? ' · © Bundesnetzagentur | MaStR' : '') + (srcs.has('dk') ? ' · ' + (tb.credit || (nbDrawn.find(x => x.t.credit) || { t: {} }).t.credit || 'Energistyrelsen, Stamdataregister for vindkraftanlæg') : '') + (srcs.has('us') ? ' · USWTDB' : '');
  // 迴圈 · loop
  const spin = live ? H.spin(live) : 1;                                // 0–2：地球儀近看的轉速係數 · the close-up's speed factor
  const rpm = (spin == null ? 1 : spin) * 60 * 55 / (Math.PI * rotor);  // 葉尖約 55 m/s × 係數 · tip speed about 55 m/s × factor
  let last = performance.now(), raf = 0, frames = 0;
  const dirV = new THREE.Vector3();
  function resize() { const w = pane.clientWidth || innerWidth, h = pane.clientHeight || innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); mapDirty = true; }
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000); last = now; frames++;
    rotors.forEach(r => { r.rotation.x = (r.parent.userData.phase || 0) + now / 1000 * rpm / 60 * 2 * Math.PI; });
    if (water && !reduced()) { const o = water.material.normalMap.offset; o.x = (o.x + dt * .006) % 1; o.y = (o.y + dt * .004) % 1; }
    if (V.move) {
      const mv = V.move, k = Math.min(1, (now - mv.t0) / 1000 / mv.dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      V.pos.lerpVectors(mv.p0, mv.p1, e); V.yaw = mv.y0 + mv.dy * e; V.pitch = mv.pt0 + (mv.pt1 - mv.pt0) * e; V.fov = mv.f0 + (mv.f1 - mv.f0) * e; mapDirty = true;
      if (k >= 1) { V.move = null; if (!mv.turn) afterMove(); }
    }
    camera.position.copy(V.pos); if (camera.fov !== V.fov) { camera.fov = V.fov; camera.updateProjectionMatrix(); }
    dirV.set(Math.sin(V.yaw) * Math.cos(V.pitch), Math.sin(V.pitch), -Math.cos(V.yaw) * Math.cos(V.pitch)); camera.lookAt(dirV.add(V.pos));
    sky.position.copy(V.pos);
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
    if (isFinite(yaw)) V.yaw = yaw * D2R; if (isFinite(pitch)) V.pitch = Math.max(-85, Math.min(88, pitch)) * D2R; }
  raf = requestAnimationFrame(frame);
  cur = { el, f, stats: { turbines: n, neighbours: nbDrawn.length, neighbourTurbines: nbCount, real: tb.real, stops: n, links: SP.reduce((s, x) => s + x.links.length, 0) / 2 },
    view: () => ({ stop: V.sp + 1, mode: V.mode, heading: Math.round((V.yaw / D2R % 360 + 360) % 360), pitch: Math.round(V.pitch / D2R), fov: Math.round(V.fov), moving: !!V.move, links: SP[V.sp].links.map(j => j + 1), arrows: navB.length, svp: svp(), frames }),
    go: (i, mode) => go(i - 1, mode || V.mode, true),
    dispose() { alive = false; cancelAnimationFrame(raf); clearTimeout(hintT); window.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', resize); scene.traverse(o => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); }); patches.forEach(m => m.material.map && m.material.map.dispose()); if (nearMesh) nearMesh.material.map.dispose(); if (edgeA) edgeA.dispose(); skyTex.dispose(); if (water) { ['normalMap', 'alphaMap', 'envMap'].forEach(k => water.material[k] && water.material[k].dispose()); water.material.dispose(); } renderer.dispose(); el.remove(); H.resume(); if (fromBtn && fromBtn.isConnected) fromBtn.focus(); } };
  setTimeout(() => { const b = el.querySelector('.scn-back'); if (b) b.focus({ preventScroll: true }); }, 50);
  window.dispatchEvent(new CustomEvent('ww-scene', { detail: { open: true, farm: f.name } }));
}
function close() { if (!cur) return; const c = cur; cur = null; c.dispose(); window.dispatchEvent(new CustomEvent('ww-scene', { detail: { open: false } })); }
/* stats()：風機數、相鄰風場、站點與路線數；view()：目前的站點（從 1 起算）、視角、朝向與仰角；go(站點, 視角)：直接換站（測試與錄影用）
   stats(): turbine, neighbour, stop and link counts; view(): the current stop (from 1), viewpoint, heading and pitch; go(stop, view): jump there (tests and filming) */
WW.scene = { open, close, isOpen: () => !!cur, farm: () => cur && cur.f, stats: () => cur ? cur.stats : null, view: () => cur ? cur.view() : null, go: (i, mode) => { if (cur) cur.go(i, mode); } };
})();
