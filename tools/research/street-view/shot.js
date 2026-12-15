// 街景式實景視角原型的截圖工具（見同資料夾的 scene_proto.js）· Screenshot harness for the street-level view prototype (see scene_proto.js)
// 用法 · Usage（先開本機預覽 · with the local preview running: python3 -m http.server 8000）:
//   NODE_PATH=$(npm root -g) node tools/research/street-view/shot.js <風場名稱（URL 編碼）· farm name, URL-encoded> <標籤 · tag> [dpr] '[視角 · views]'
//   例 · e.g. node tools/research/street-view/shot.js 'Formosa%201%20Phase%202' off 2 '[{"k":"eye","mode":"eye"},{"k":"nac","mode":"nac"},{"k":"obl","mode":"obl"}]'
// 視角欄位 · view fields: k（檔名 · file key）, sp（站點 · stop）, mode（eye｜base｜nac｜obl）, yaw, pitch, fov, dyaw, shift, wait（毫秒 · ms）, hint
// 輸出 · Output: $SV_OUT 或系統暫存資料夾的 sv-out/ · $SV_OUT or sv-out/ in the system temp folder
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path');
const OUT = (process.env.SV_OUT || path.join(os.tmpdir(), 'sv-out')).replace(/\/?$/, '/');
const PROTO = path.join(__dirname, 'scene_proto.js');
const [name, tag, dprArg, viewsArg] = process.argv.slice(2);
const dpr = Number(dprArg || 1);
const VIEWS = viewsArg ? JSON.parse(viewsArg) : [{ k: 'eye' }];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: dpr });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url().slice(0, 90)); });
  await p.route('**/assets/js/scene.js*', r => r.fulfill({ path: PROTO, contentType: 'application/javascript' }));
  await p.goto('http://127.0.0.1:8000/#/global?f=' + name + '&sv=1', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.WW && WW.scene && WW.scene.dbg && WW.scene.dbg(), null, { timeout: 90000 });
  const info = await p.evaluate(() => WW.scene.dbg().ready);
  console.log('ready', JSON.stringify(info));
  const settle = async (minFrames) => {
    const f0 = await p.evaluate(() => WW.scene.dbg().frames());
    await p.waitForFunction(([f, m]) => { const s = WW.scene.dbg().state(); return s.loads === 0 && s.frames >= Math.max(f, s.stamped) + m; }, [f0, minFrames], { timeout: 180000, polling: 500 });
  };
  for (const v of VIEWS) {
    await p.evaluate(v => { const d = WW.scene.dbg(); if (v.sp != null || v.mode) d.go(v.sp != null ? v.sp : d.state().sp, v.mode || 'eye'); if (v.shift) d.shift(v.shift[0], v.shift[1], v.shift[2] || 0); d.look(v.yaw, v.pitch, v.fov); if (v.dyaw) d.look(d.state().yaw + v.dyaw, null, null); if (v.hud === false) document.querySelector('#g-scene').classList.add('sv-clean'); }, v);
    await p.waitForTimeout(v.wait || 4000); await settle(3);
    if (v.hint === false) await p.evaluate(() => document.querySelector('.sv-hint').classList.add('off'));
    const st = await p.evaluate(() => WW.scene.dbg().state());
    await p.screenshot({ path: OUT + tag + '_' + v.k + '.png', timeout: 240000 });
    console.log(v.k, JSON.stringify(st).slice(0, 420));
  }
  console.log('errors', errs.length, errs.slice(0, 5).join(' | '));
  await b.close();
})();
