"""實機錄製：在真正的網站上以虛擬時鐘逐格擷取地球儀畫面，疊上字卡，輸出 work/<scene>.mp4（英文版 work_en/）。
Records the real site frame by frame on a virtual clock, overlays the captions and writes work/<scene>.mp4 (English: work_en/).

  python3 -m http.server 8765                       # 在 repo 根目錄開本機預覽 · serve the repo root first
  python3 tools/promo/capture.py [--only s03_timeline] [--preview] [--lang en]

環境變數 · environment: PROMO_BASE（預設 http://localhost:8765/）、CHROMIUM_PATH（不設就用 Playwright 內建的 Chromium）、
INTRO_VIDEO_DIR（intro-video 技能的位置，見 skill_path.py）。字卡上的數字（風場數、事件數等）是錄製當時的，重錄前先核對網站上的數字。
動畫用虛擬時鐘逐格推進，但頁面讀到的日期時間（Date）是錄製當下的真實時間，所以畫面上的「N 分鐘前」與資料新舊都是真的；即時資料太舊時先更新再錄。
Animation runs on the virtual clock, but the page's Date is the real time of the recording, so every "N min ago" and freshness label on
screen is true; refresh the live data first when it is old.
"""
import os, sys, time, json, subprocess, tempfile, argparse
from pathlib import Path
from urllib.parse import quote
from skill_path import intro_video_dir
sys.path.insert(0, str(intro_video_dir() / 'scripts'))
from render_scenes import VIRTUAL_CLOCK_JS
from playwright.sync_api import sync_playwright

EXE = os.environ.get('CHROMIUM_PATH') or None
BASE = os.environ.get('PROMO_BASE', 'http://localhost:8765/')
FPS = 30
PV_STEP = 3                                               # --preview 時每 3 格畫一次（軟體繪圖下實景視角一格要好幾秒）· previews render every third frame (a sea-level frame takes seconds in software rendering)
HERE = Path(__file__).parent
WORK = HERE / 'work'

def H(q): return ('hash', '#/global' + (('?' + q) if q else ''))
def F(name, extra=''): return H((extra + '&' if extra else '') + 'f=' + quote(name))
def click(sel): return ('js', f"(()=>{{const e=document.querySelector({json.dumps(sel)}); if(e) e.click();}})()")
def speed(v): return ('js', f"(()=>{{const s=document.querySelector('#g-speedSel'); s.value='{v}'; s.dispatchEvent(new Event('change',{{bubbles:true}}));}})()")
def wheel(dy, x=960, y=560): return ('wheel', (x, y, dy))
def fly(lon, lat, alt=None, dur=None):
    """鏡頭飛到經緯度（用網站自己的飛行動畫；alt 不給就維持目前高度，dur 秒）· fly the camera with the site's own tween (alt: keep the current height when omitted; dur in seconds)"""
    return ('js', f"(()=>{{const A=WW.globe.api(); A.flyToLonLat({lon},{lat},{'A.curAlt()' if alt is None else alt}{'' if dur is None else ',' + str(dur)});}})()")

def look(t0, dur, deg, y=560):
    """實景視角：從 t0 秒起花 dur 秒拖曳畫面，把視線轉 deg 度（正＝往右看）；回傳一串滑鼠動作，直接併進 acts
    Sea-level view: drag the picture for dur seconds from t0 to turn the view by deg degrees (positive = look right); returns mouse acts to add to acts.
    畫面跟著指標走（往左拖＝往右看），每度約 15 像素（1920×1080 的畫面高 915 像素、視野 60°）；緩入緩出。
    The picture follows the pointer (drag left = look right) at about 15 px per degree (a 915 px tall view at 60° in a 1920×1080 page), eased in and out."""
    n = max(2, round(dur * FPS)); dx = -deg * 15.25; x0 = 960 - dx / 2; ease = lambda u: u * u * (3 - 2 * u)
    return ([(t0, ('mouse', ('down', x0, y)))] + [(t0 + k / FPS, ('mouse', ('move', x0 + dx * ease(k / n), y))) for k in range(1, n + 1)]
            + [(t0 + (n + 1) / FPS, ('mouse', ('up', x0 + dx, y)))])

SCENES = {
 's03_timeline': dict(dur=16, start='y=1980', setup=[speed(4), click('#g-btnRotate')], settle=1.0,
    acts=[(0.4, click('#g-play'))],
    cap=('TIMELINE · 1980 → 2026', '46 年，全球風電逐年長出來', 'Every country\'s wind fleet, growing year by year')),
 's04_bars': dict(dur=9, start='v=split&y=2000', setup=[speed(4), click('#g-msToggle')], settle=1.0, pad=[0, 770],
    acts=[(0.3, click('#g-play'))],
    cap=('RANKING', '各國裝置容量排名競賽', 'A bar-chart race of national capacity')),
 's05_taiwan': dict(dur=14, start='y=2026', setup=[], settle=1.0,
    acts=[(0.4, H('r=TWN')), (7.0, F('Greater Changhua 1 & 2a', 'r=TWN'))],
    cap=('TAIWAN', '台灣的陸域與離岸，一座座看', 'Every onshore and offshore farm in Taiwan')),
 's06_turbines': dict(dur=11, start='r=USA', setup=[], settle=2.0,
    acts=[(0.3, F('Roscoe', 'r=USA'))] + [(6.0 + k * 0.3, wheel(-60, 960, 990)) for k in range(4)],
    cap=('TURBINES', '22 萬部風機的真實位置', 'Real positions of 220,000+ turbines')),
 's07_foundations': dict(dur=12, start='layer=fd&r=C%3AEurope', setup=[], settle=3.0,
    acts=[(5.0, F('Gemini', 'layer=fd'))],
    cap=('FOUNDATIONS', '離岸水下基礎，逐場查證上色', 'Offshore foundation types, checked farm by farm')),
 's08_profile': dict(dur=9, start='layer=fd&' + 'f=' + quote('Hywind Scotland'), setup=[], settle=4.0,
    acts=[],
    cap=('TO SCALE', '水深、輪轂、葉輪，按比例畫出', 'Water depth, hub height and rotor, drawn to scale')),
 's09_china': dict(dur=12, start='r=CHN', setup=[], settle=2.0,
    acts=[(0.3, H('tour=cn')), (4.6, click('#g-tourBar .tnext')), (8.6, click('#g-tourBar .tnext'))],
    cap=('STORY TOUR', '故事導覽：中國崛起', 'Guided stories: the rise of China')),
 's10_milestones': dict(dur=12, start='', setup=[], settle=1.0,
    acts=[(0.3, H('ms=' + quote('Vindeby offshore wind farm'))), (6.3, H('ms=' + quote('Dongfang 26 MW offshore turbine, Fujian')))],
    cap=('MILESTONES', '從 450 kW 到 26 MW 的里程碑', '35 milestones, from 1888 to 26 MW turbines')),
 's11_events': dict(dur=11, start='r=C%3ANorth%20America', setup=[], settle=2.0,
    acts=[(0.3, H('ev=WIND-040'))],
    cap=('EVENTS', '91 則重大事件，附官方出處', 'Major events and incidents, each with a primary source')),
 's12_ports': dict(dur=9, start='r=TWN', setup=[], settle=2.0,
    acts=[(0.3, H('port=twn-taichung'))],
    cap=('PORTS', '離岸風電港口與服務過的風場', 'Offshore wind ports and the farms they served')),
 's13_windnow': dict(dur=11, start='flow=1', setup=[click('#g-btnRotate'), click('#g-msToggle'), wheel(-150, 300, 900), wheel(-150, 300, 900)], settle=2.5,
    acts=[],
    cap=('WIND NOW', '此刻的風：NOAA 全球風場', 'Today\'s wind from NOAA GFS, every 6 hours')),
 's14_output': dict(dur=11, start='r=TWN', setup=[], settle=2.0,
    acts=[(0.3, H('out=TWN.cf')), (6.0, H('out=USA.model'))],
    cap=('OUTPUT', '實測發電表現排名', 'Measured output, Taiwan and the US'), pos='bl'),
}

CAP_EN = {
 's03_timeline': ('TIMELINE · 1980 → 2026', '46 years of global wind power', "Every country's fleet, growing year by year"),
 's04_bars': ('RANKING', 'The race between nations', 'Installed capacity, country by country'),
 's05_taiwan': ('TAIWAN', 'Taiwan, farm by farm', 'Every onshore and offshore wind farm'),
 's06_turbines': ('TURBINES', '220,000+ real turbine positions', 'From USWTDB, MaStR and OpenStreetMap'),
 's07_foundations': ('FOUNDATIONS', 'Offshore foundations, verified', 'Checked farm by farm and colour-coded'),
 's08_profile': ('TO SCALE', 'Depth, hub and rotor to scale', "Drawn from each farm's own data"),
 's09_china': ('STORY TOURS', 'Guided story: the rise of China', 'Narrated stops around the globe'),
 's10_milestones': ('MILESTONES', 'From 450 kW to 26 MW', '35 milestones since 1888'),
 's11_events': ('EVENTS', '91 major events, all sourced', 'Incidents and policy, each with a primary source'),
 's12_ports': ('PORTS', 'Ports and the farms they built', 'Offshore wind ports, each with sources'),
 's13_windnow': ('WIND NOW', "Today's wind, worldwide", 'NOAA GFS, refreshed every 6 hours'),
 's14_output': ('OUTPUT', 'Measured output rankings', 'Taiwan and the US'),
}
LANG = 'zh'

# 虛擬時鐘把 Date 也從 1970 年起算，頁面上的「N 分鐘前」會全部變成 0、過期的即時資料也不會被標成過期；這裡把 Date 平移到錄製當下
# （performance.now、requestAnimationFrame 與計時器仍是虛擬時鐘，動畫照樣逐格推進）。
# The virtual clock also starts Date in 1970, which turns every "N min ago" into 0 and hides stale live data; this shifts Date to the real
# recording time (performance.now, requestAnimationFrame and timers stay virtual, so animation still advances frame by frame).
REAL_DATE_JS = """
(() => {
  if (window.__realDate) return; window.__realDate = true;
  const V = window.Date, base = %d;
  function D(...a) { return a.length ? new V(...a) : new V(base + V.now()); }
  D.now = () => base + V.now(); D.parse = V.parse; D.UTC = V.UTC; D.prototype = V.prototype; window.Date = D;
})();
"""

OVERLAY_JS = r"""
([cap, pad, pos, zoom]) => {
  const css = document.createElement('style');
  css.textContent = `#promo-wrap{position:fixed;left:0;right:0;top:126px;z-index:99999;pointer-events:none;display:flex;justify-content:center}
   #promo-ov{font-family:"Noto Sans CJK TC","Noto Sans CJK JP",sans-serif;opacity:0;text-align:center;
    padding:16px 40px 18px;border-radius:18px;background:linear-gradient(160deg,rgba(9,18,32,.88),rgba(6,11,20,.92));
    border:1.5px solid rgba(150,200,255,.18);box-shadow:0 20px 50px rgba(0,0,0,.5);border-top:4px solid #2dd4bf}
   #promo-ov .k{font-size:17px;font-weight:700;letter-spacing:.42em;text-indent:.42em;color:#2dd4bf;white-space:nowrap}
   #promo-ov .t{font-size:46px;font-weight:900;line-height:1.2;color:#f4f8ff;margin-top:6px;white-space:nowrap}
   #promo-ov .e{font-size:21px;color:rgba(232,238,247,.72);margin-top:4px;white-space:nowrap}
   #g-hint{visibility:hidden}`;
  document.head.appendChild(css);
  const w = document.createElement('div'); w.id = 'promo-wrap'; const d = document.createElement('div'); d.id = 'promo-ov'; w.appendChild(d);
  d.innerHTML = '<div class="k"></div><div class="t"></div><div class="e"></div>';
  d.querySelector('.k').textContent = cap[0]; d.querySelector('.t').textContent = cap[1]; d.querySelector('.e').textContent = cap[2];
  if (/\n/.test(cap[1] + cap[2])) d.querySelectorAll('.t,.e').forEach(x => { x.style.whiteSpace = 'pre-line'; });   // 標題與副標可用 \n 分行 · \n breaks the title and the subline
  if (zoom) d.style.zoom = zoom;                                                            // 字卡整個縮小（例：實景視角的 .85，不擋海平線上的塔底）· shrink the whole card (e.g. .85 in the sea-level view, clear of the tower bases on the horizon)
  if (pad && pos !== 'l') { w.style.left = pad[0] + 'px'; w.style.right = pad[1] + 'px'; }
  if (pos === 'bl') { w.style.top = 'auto'; w.style.bottom = '64px'; w.style.left = '24px'; w.style.right = 'auto'; d.style.textAlign = 'left'; d.style.borderTop = '1.5px solid rgba(150,200,255,.18)'; d.style.borderLeft = '4px solid #2dd4bf'; }
  const side = () => { d.style.textAlign = 'left'; d.style.borderTop = '1.5px solid rgba(150,200,255,.18)'; d.style.borderLeft = '4px solid #2dd4bf'; };
  if (pos === 'b') { w.style.top = 'auto'; w.style.bottom = '84px'; }                       // 下方置中（pad 決定左右範圍；留出底部的出處列）· bottom centre, clear of the credit line
  if (pos === 'l') {                                                                        // 左側直排：標題可用 \n 分行，放在 HUD 與圖例之間 · left block between the HUD and the legends; \n breaks the title
    w.style.left = '24px'; w.style.right = 'auto'; w.style.top = '386px'; w.style.bottom = '236px'; w.style.alignItems = 'center'; w.style.maxWidth = (pad ? pad[0] : 590) + 'px'; side();
    d.querySelectorAll('.t,.e').forEach(x => { x.style.whiteSpace = 'pre-line'; });
  }
  document.body.appendChild(w);
  // 錄製的機器查維基百科常被限流：卡片上「目前無法連線維基百科」那一行是錄製環境造成的，不是訪客平常看到的樣子，隱藏它（連得上時簡介照常顯示）
  // The recording machine is often rate-limited by Wikipedia: the card's "Wikipedia is unreachable" line comes from the recording environment, not from what visitors see, so it is hidden (a summary still shows when the lookup works)
  const wxFix = () => document.querySelectorAll('.wx').forEach(p => { p.style.display = /目前無法連線維基百科|Wikipedia is unreachable/.test(p.textContent) ? 'none' : ''; });
  new MutationObserver(wxFix).observe(document.body, { subtree: true, childList: true, characterData: true }); wxFix();
  window.__ov = (t) => { const a = Math.max(0, Math.min(1, (t - 0.35) / 0.8)); const e = 1 - Math.pow(1 - a, 3);
    d.style.opacity = e; d.style.transform = 'translateY(' + ((e - 1) * 30).toFixed(1) + 'px)'; };
}
"""

def run_act(page, act):
    kind, arg = act
    if kind == 'hash':
        page.evaluate("(h)=>{location.hash=h}", arg)
    elif kind == 'js':
        page.evaluate(arg)
    elif kind == 'wheel':
        x, y, dy = arg
        page.mouse.move(x, y); page.mouse.wheel(0, dy)
    elif kind == 'mouse':                                  # 拖曳的一步（按下、移動、放開）· one step of a drag (press, move, release)
        op, x, y = arg
        page.mouse.move(x, y)
        if op == 'down': page.mouse.down()
        elif op == 'up': page.mouse.up()

def adv(page, n=1, k=1):
    """推進 n 次，每次 k 格的時間（k>1 只給預覽用：少畫幾格、快幾倍）· advance n times by k frames of time each (k > 1 is for previews: fewer rendered frames)"""
    for _ in range(n):
        page.evaluate("d=>window.__advanceFrame(d)", 1000 / FPS * k)

def capture(name, sc, preview=False):
    total = round(sc['dur'] * FPS)
    with sync_playwright() as pw:
        b = pw.chromium.launch(**({'executable_path': EXE} if EXE else {}), args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox'])
        page = b.new_page(viewport={'width': 1920, 'height': 1080})
        errs = []; page.on('pageerror', lambda e: errs.append(str(e)))
        page.add_init_script(VIRTUAL_CLOCK_JS + REAL_DATE_JS % int(time.time() * 1000))
        if LANG == 'en':
            page.add_init_script("try{localStorage.setItem('ww_lang','en')}catch(e){}")
        if sc.get('ls'):                                   # 圖層開關（記在瀏覽器的）· layer toggles kept in localStorage
            page.add_init_script('try{' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in sc['ls'].items()) + '}catch(e){}')
        page.goto(BASE + '#/' + sc.get('route', 'global') + ('?' + sc['start'] if sc['start'] else ''))   # route：別的頁面（例 live/dash）· another page
        t0 = time.time()
        while time.time() - t0 < 14:                       # 資料載入（真實時間）期間推進虛擬時間
            adv(page); time.sleep(0.03)
        if sc.get('ready'):                                # ready：等到頁面自己說載完（真實時間，最多 120 秒；例：實景視角的影像與地形）· wait in real time until the page says it has loaded (120 s at most; e.g. the sea-level view's imagery and terrain)
            t0 = time.time()
            while not page.evaluate(sc['ready']):
                if time.time() - t0 > 120:
                    print(f'{name}: not ready after 120 s · 等了 120 秒還沒載完', flush=True); break
                adv(page); time.sleep(0.05)
        for a in sc['setup']:
            run_act(page, a)
        adv(page, round(sc['settle'] * FPS))
        page.evaluate(OVERLAY_JS, [list(CAP_EN[name] if LANG == 'en' else sc['cap']), sc.get('pad'), sc.get('pos'), sc.get('zoom')])
        acts = sorted(sc['acts'], key=lambda x: x[0]); ai = 0
        td = Path(tempfile.mkdtemp(prefix='cap_' + name + '_'))
        shots = (set(round(x * FPS) for x in sc['pv']) if sc.get('pv') else set(round(total * f) for f in (0.05, 0.3, 0.55, 0.8, 0.98))) if preview else None   # pv：預覽要截的秒數 · the seconds a preview captures
        t1 = time.time()
        for i in range(total):
            t = i / FPS
            while ai < len(acts) and acts[ai][0] <= t:
                run_act(page, acts[ai][1]); ai += 1
            page.evaluate("t=>window.__ov&&window.__ov(t)", t)
            if preview:
                if i in shots: page.screenshot(path=str(WORK / f'pv_{name}_{i:04d}.png'))
                if i % PV_STEP == PV_STEP - 1: adv(page, 1, PV_STEP)   # 預覽每 PV_STEP 格才畫一次 · previews render one frame in PV_STEP
            else:
                page.screenshot(path=str(td / f'f_{i + 1:06d}.png'))
                adv(page)
        info = page.evaluate(sc['info']) if sc.get('info') else ''   # info：錄完印出的頁面狀態（例：實景視角有沒有載到高程）· page state printed after the take (e.g. whether the sea-level view got its elevation)
        b.close()
    print(f'{name}: {total} frames in {time.time() - t1:.0f}s', errs[:3], info, flush=True)
    if not preview:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', str(td / 'f_%06d.png'),
                        '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', str(WORK / f'{name}.mp4')], check=True)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f"{sc['dur'] * 0.85:.2f}", '-i', str(WORK / f'{name}.mp4'),
                        '-frames:v', '1', str(WORK / f'check_{name}.png')], check=True)
        subprocess.run(['rm', '-rf', str(td)])

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--only', nargs='*'); ap.add_argument('--preview', action='store_true')
    ap.add_argument('--lang', default='zh')
    a = ap.parse_args()
    LANG = a.lang
    if LANG == 'en':
        WORK = HERE / 'work_en'
    WORK.mkdir(exist_ok=True)
    for name, sc in SCENES.items():
        if a.only and name not in a.only: continue
        capture(name, sc, a.preview)
