"""主題導覽影片（展覽用，60–90 秒，中英文各一版，結尾放網站 QR code）· Themed tour videos for exhibitions (60–90 s, zh + en, QR code at the end)

  python3 -m http.server 8765                          # 在 repo 根目錄開本機預覽 · serve the repo root first
  python3 tools/promo/themes.py offshore [--lang en] [--only o2_profile] [--preview] [--cards] [--assemble]

不加 --cards／--assemble 時三步都做：錄製地球儀畫面 → 產生並渲染開場與結尾字卡 → 合成（預設背景音樂）。
Without --cards / --assemble all three steps run: record the globe → render the title and end cards → assemble (default music).
輸出在 tools/promo/work_t_<主題>[_en]/，成品 tools/promo/theme_<主題>[_en].mp4 與分享版 *_share.mp4（不進 git）。
Outputs go to tools/promo/work_t_<theme>[_en]/, the films to tools/promo/theme_<theme>[_en].mp4 and *_share.mp4 (not in git).

內容規則（使用者 2026-11-16）：不配旁白、字卡放大、頭尾同色可循環；展覽版結尾放 QR code；字卡不寫會過期的數字，
要寫數字時由 FIGURES 從網站資料當場算；船隻一律寫「示意」。
Content rules (owner, 16 Nov 2026): no voice-over, large captions, head and tail in the same colour so the film loops; the exhibition
cut ends with a QR code; captions avoid figures that go stale, and any figure is computed from the site's data by FIGURES; vessels are always labelled illustrative.
"""
import argparse, json, subprocess, sys
from pathlib import Path
from urllib.parse import quote
import capture as C
from capture import H, F, click, wheel, speed, fly, look
from skill_path import intro_video_dir

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
SITE = 'https://dofliu.github.io/windfarmTaiwan/'
SCRIPTS = intro_video_dir() / 'scripts'


# 展覽版字卡放大（使用者 2026-11-16：字卡放大）· larger captions for exhibition screens
C.OVERLAY_JS = (C.OVERLAY_JS.replace('font-size:46px', 'font-size:66px').replace('font-size:17px', 'font-size:23px')
                .replace('font-size:21px', 'font-size:30px').replace('padding:16px 40px 18px', 'padding:22px 56px 26px'))


# 港口片：關掉事件與船隻圖層，只看港口與離岸風場 · ports film: events and vessels off, ports and offshore farms only
QUIET = {'ww_globe_events': '0', 'ww_globe_ships': '0'}
# 事件片：事件開、船隻關；時間軸停在 2022 年（製作日 2026-11 前三年以前；事件以整年篩選，所以用 2022 而不是 2023）
# events film: events on, vessels off; timeline held at 2022 (older than three years before Nov 2026; events filter by whole year)
EVQ = {'ww_globe_events': '1', 'ww_globe_ships': '0'}
EV_Y = 2022


# 實景視角：等影像與地形載完才開始錄（ready），錄完印出地面狀態（info：高程 ok／flat、風機數、是否實際機位），flat 表示高程沒載到、要重錄
# Sea-level view: recording starts once imagery and terrain have loaded (ready), and the ground state is printed afterwards (info: elevation ok / flat,
# turbines, real positions or not); "flat" means the elevation did not load and the take must be redone
def sv(t_eye, t_look, d_look, deg, t_nac):
    """實景段落的動作：俯瞰開場 → t_eye 秒按「船上」→ t_look 起花 d_look 秒拖曳環顧 deg 度（正＝往右）→ t_nac 秒按「機艙頂」
    Acts of a sea-level segment: open on the overview → "On deck" at t_eye → drag to look round by deg degrees for d_look s from t_look (positive = right) → "Nacelle top" at t_nac.
    轉的方向與角度是逐場看過的（往風場裡面轉，那部風機還留在畫面裡）；換風場或進場站變了要重看。
    Direction and angle were chosen farm by farm (towards the inside of the farm, the turbine staying in frame); look again when the farm or its entry stop changes."""
    return [(t_eye, click('#g-scene [data-v="eye"]')), *look(t_look, d_look, deg), (t_nac, click('#g-scene [data-v="nac"]'))]


SV = dict(ready="(()=>{const l=document.querySelector('#g-scene .scn-load');return !!l&&l.hidden&&!WW.scene.view().moving;})()",
          info="(()=>{const v=WW.scene.view(),s=WW.scene.stats();return v?JSON.stringify({ground:v.ground.state,src:v.ground.src,turbines:s.turbines,real:s.real,draw:v.draw}):'scene not open';})()")


def msz(t, name):
    """選一筆里程碑，等鏡頭飛到（約 3 秒）再在畫面中央滾輪拉遠兩格（太近時只看得到圖磚；飛行中滾動會打斷飛行）· pick a milestone, wait for the camera to arrive (about 3 s; scrolling mid-flight stops it), then zoom out two notches"""
    return [(t, H('ms=' + quote(name)))] + [(t + 3.0 + k * 0.3, wheel(150, 960, 560)) for k in range(2)]


def tnext():
    return click('#g-tourBar .tnext')


def tour(story, skip=0):
    """開始一條故事導覽，並先跳過前 skip 站（同一格內完成，畫面直接從第 skip+1 站開始）· start a story tour and skip its first stops in the same frame"""
    return ('js', f"(()=>{{WW.globe.api().tourStart({json.dumps(story)}); for(let i=0;i<{int(skip)};i++) document.querySelector('#g-tourBar .tnext').click();}})()")


def nth(sel, n):
    """點第 n 個符合的元素（從 0 算；例：風場清單的第 3 筆）· click the n-th match (0-based; e.g. the third row of the farm list)"""
    return ('js', f"(()=>{{const e=document.querySelectorAll({json.dumps(sel)})[{int(n)}]; if(e) e.click();}})()")


# 每個主題：開場字卡、實機錄製段落（格式同 capture.SCENES，cap=(kicker, 中文, 英文副標)，en=英文字卡）、結尾字卡
# Each theme: title card, recorded segments (same format as capture.SCENES; cap = kicker, Chinese, English subline; en = English card), end card
THEMES = {
 'offshore': dict(
  title=('OFFSHORE WIND', '離岸風電：從海床到海面', '水下基礎、浮動式與海上的風場',
         'Offshore wind: from seabed to sea surface', 'Foundations, floating turbines and the farms at sea'),
  scenes={
   'o1_fd': dict(dur=12, start='layer=fd&r=C%3AEurope', setup=[], settle=3.0,
      acts=[(5.5, F('Gemini', 'layer=fd'))],
      cap=('FOUNDATIONS', '海床上的基礎，逐場查證上色', 'Monopile, jacket, gravity, floating'),
      en=('FOUNDATIONS', 'What holds each turbine up', 'Checked farm by farm, colour-coded')),
   'o2_profile': dict(dur=10, start='layer=fd&f=' + quote('Hywind Scotland'), setup=[], settle=4.0, acts=[],
      cap=('TO SCALE', '水深、輪轂、葉輪，按比例畫出', 'Water depth, hub height and rotor'),
      en=('TO SCALE', 'Depth, hub and rotor to scale', "Drawn from each farm's own sources")),
   'o3_float': dict(dur=14, start='y=2026', setup=[], settle=1.0,
      acts=[(0.3, H('tour=fl')), (5.0, tnext()), (9.5, tnext())],
      cap=('FLOATING', '浮動式：把風機帶到深海', 'From one demonstrator to floating farms'),
      en=('FLOATING WIND', 'Taking turbines into deep water', 'From one demonstrator to floating farms')),
   'o4_sea': dict(**SV, dur=14, start='f=' + quote('Hornsea Two') + '&sv=1&svp=0,obl', setup=[], settle=0.5, pos='b', pad=[1090, 90], zoom=.85, pv=[2.0, 6.0, 7.8, 9.6, 13.0],
      acts=sv(3.4, 6.2, 3.2, -40, 10.0),
      cap=('SEA LEVEL', '實景視角：站在風機旁', '從空中、甲板到機艙頂，風機在實際機位'),
      en=('SEA-LEVEL VIEW', 'Stand among\nthe turbines', 'Turbines at real positions, from air to nacelle top')),
   'o5_ships': dict(dur=11, start='ships=1&f=' + quote('Hornsea Two'), setup=[], settle=2.0,
      acts=[(0.4 + k * 0.5, wheel(-120, 760, 640)) for k in range(5)] + [(3.0, wheel(0, 4, 1076))],
      cap=('VESSELS · ILLUSTRATIVE', '運維船與施工船（示意）', '不是即時船位，大小不是實際比例'),
      en=('VESSELS · ILLUSTRATIVE', 'Service and installation vessels', 'Illustrative: not live positions, not to scale')),
  },
  end=('掃描打開網站', '離岸風電、港口、事件與里程碑，都在這顆地球上', 'Scan to open the site', 'Offshore wind, ports, events and milestones on one globe'),
 ),
 'ports': dict(
  title=('PORTS & SUPPLY CHAIN', '港口與供應鏈', '每一座離岸風場，都從港口出發',
         'Ports and the supply chain', 'Every offshore wind farm starts from a port'),
  scenes={
   'p1_map': dict(dur=10, start='r=C%3AEurope&layer=off&pipe=0', ls=QUIET, setup=[], settle=3.0,
      acts=[(3.0 + k * 0.5, wheel(-90, 900, 430)) for k in range(4)] + [(5.2, wheel(0, 4, 1076))],
      cap=('PORTS', '離岸風電港口，每港附出處', '組裝出港、製造、海纜、運維'),
      en=('PORTS', 'Offshore wind ports, each sourced', 'Marshalling, manufacturing, cables, O&M')),
   'p2_hub': dict(dur=13, start='r=C%3AEurope&layer=off&pipe=0', ls=QUIET, setup=[], settle=2.0,
      acts=[(0.3, H('port=dnk-esbjerg'))],
      cap=('MARSHALLING', '一座港口，送出一座座風場', '弧線連到有出處佐證的風場'),
      en=('MARSHALLING', 'One port, many wind farms', 'Arcs link only to farms a source ties to it')),
   'p3_make': dict(dur=12, start='r=C%3AEurope&layer=off&pipe=0', ls=QUIET, setup=[], settle=2.0,
      acts=[(0.3, H('port=deu-cuxhaven')), (6.3, H('port=fra-le-havre-sgre'))],
      cap=('SUPPLY CHAIN', '機艙、葉片、基礎、海纜，在港邊製造', '工廠就在碼頭旁，直接上船'),
      en=('SUPPLY CHAIN', 'Factories on the quay', 'Nacelles, blades, foundations and cables, loaded straight onto ships')),
   'p4_asia': dict(dur=12, start='r=C%3AAsia&layer=off&pipe=0', ls=QUIET, setup=[], settle=2.0,
      acts=[(0.3, H('port=chn-fuqing-jiangyin')), (6.3, H('port=twn-taichung'))],
      cap=('ASIA', '亞洲：產業園與港口一起長大', '從福建到台中'),
      en=('ASIA', 'Asia: industrial parks on the quay', 'From Fujian to Taichung')),
   'p5_sail': dict(**SV, dur=12, start='f=' + quote('Horns Rev 3') + '&sv=1&svp=0,obl', setup=[], settle=0.5, pos='b', pad=[1090, 90], zoom=.85, pv=[2.0, 5.6, 7.0, 8.4, 11.4],
      acts=sv(3.2, 5.8, 2.4, 32, 8.6),
      cap=('AT THE FARM', '到港口服務的風場裡看看', '實景視角：風機在實際機位'),
      en=('AT THE FARM', 'Out at a farm\nthe port served', 'Sea-level view, turbines at their real positions')),
  },
  end=('掃描打開網站', '港口、風場、事件與里程碑，都在這顆地球上', 'Scan to open the site', 'Ports, farms, events and milestones on one globe'),
 ),
 # 事件片：只放製作日前三年以前的事件（使用者 2026-11-16）——時間軸固定在 EV_Y，地圖與清單都只顯示該年以前的事件；
 # 各國都可、不刻意放台灣；字卡只寫事件摘要裡有的內容。
 # Events film: only events older than three years before production (owner, 16 Nov 2026) — the timeline stays at EV_Y so the map and
 # the list show nothing later; any country, Taiwan not singled out; captions say only what the event summaries say.
 'events': dict(
  title=('EVENTS & LESSONS', '事件與教訓', '風機倒塌、火災、基礎失效與大停電，每則附出處',
         'Events and lessons', 'Collapses, fires, foundation failures and blackouts, each with a source'),
  scenes={
   'e1_list': dict(dur=12, start=f'y={EV_Y}&r=C%3AEurope', ls=EVQ, setup=[], settle=3.0,
      acts=[(2.0, click('#g-tabEvents')), (5.5, click('#g-evList [data-c="inc"]'))],
      cap=('EVENTS', '重大事件與事故，每則附出處', '事故與故障、政策與社會、里程碑'),
      en=('EVENTS', 'Major events, each with a source', 'Incidents and failures, policy and society, milestones')),
   'e2_storm': dict(dur=12, start=f'y={EV_Y}&r=JPN', ls=EVQ, setup=[], settle=2.0,
      acts=[(0.3, H(f'y={EV_Y}&ev=WIND-063')), (6.3, H(f'y={EV_Y}&ev=WIND-126'))],
      cap=('TYPHOONS', '颱風：塔架挫屈、整部倒下', '宮古島 2003 · 和歌山 2018'),
      en=('TYPHOONS', 'Typhoons: towers buckle and fall', 'Miyakojima 2003 · Wakayama 2018')),
   'e3_fire': dict(dur=12, start=f'y={EV_Y}&r=GBR', ls=EVQ, setup=[], settle=2.0,
      acts=[(0.3, H(f'y={EV_Y}&ev=WIND-066')), (6.3, H(f'y={EV_Y}&ev=WIND-082'))],
      cap=('FIRE', '機艙火災：消防搆不到的高度', '蘇格蘭 Ardrossan 2011 · 美國密西根 2019'),
      en=('FIRE', 'Nacelle fires, out of reach', 'Ardrossan, Scotland 2011 · Michigan, USA 2019')),
   'e4_found': dict(dur=12, start=f'y={EV_Y}&r=GBR', ls=EVQ, setup=[], settle=2.0,
      acts=[(0.3, H(f'y={EV_Y}&ev=WIND-139')), (6.3, H(f'y={EV_Y}&ev=WIND-145'))],
      cap=('FOUNDATIONS', '海上基礎：接頭滑移、整座翻倒', 'Robin Rigg 2010 · Nysted 2022'),
      en=('FOUNDATIONS', 'Foundations at sea can fail', 'Robin Rigg 2010 · Nysted 2022')),
   'e5_grid': dict(dur=12, start=f'y={EV_Y}&r=AUS', ls=EVQ, setup=[], settle=2.0,
      acts=[(0.3, H(f'y={EV_Y}&ev=WIND-010')), (6.3, H(f'y={EV_Y}&ev=WIND-150'))],
      cap=('GRID', '電網擾動：風場要撐得過去', '南澳大停電 2016 · 英國大停電 2019'),
      en=('GRID', 'Riding through grid disturbances', 'South Australia 2016 · Great Britain 2019')),
  },
  end=('掃描打開網站', '事件、港口、風場與里程碑，都在這顆地球上', 'Scan to open the site', 'Events, ports, farms and milestones on one globe'),
 ),
 # 里程碑片：只用 wind_global.json 的里程碑（名稱完全一致），字卡只寫里程碑說明裡有的內容（年份、單機容量、葉輪直徑）。
 # 東方 26 MW 那筆的地點待查證（福建或山東東營，見 TODO），先不用。
 # Milestones film: only milestones from wind_global.json (exact names); captions say only what their summaries say (year, unit size, rotor).
 # The Dongfang 26 MW entry is left out until its location (Fujian or Dongying, Shandong) is checked (see TODO).
# 選到里程碑後用 msz 拉遠、字卡放左下，看得到所在地區 · msz zooms out after each milestone and captions sit bottom-left so the region shows
# 事件與船隻圖層關掉（QUIET）：播放時間軸時才不會出現近三年內的事故 · events and vessels off (QUIET) so the timeline shows no recent incidents
 'milestones': dict(
  title=('MILESTONES', '關鍵風場與里程碑', '從 1888 年的 12 kW 到今天的離岸巨型風機',
         'Key wind farms and milestones', 'From a 12 kW machine in 1888 to the offshore giants of today'),
  scenes={
   'm1_time': dict(dur=14, start='y=1980', ls=QUIET, setup=[speed(4), click('#g-btnRotate')], settle=1.0,
      acts=[(0.4, click('#g-play'))],
      cap=('TIMELINE', '播放時間軸，里程碑一一出現', '每一筆都附出處'),
      en=('TIMELINE', 'Play the timeline, milestones appear', 'Each one with a source')),
   'm2_pioneer': dict(dur=12, start='y=2026', ls=QUIET, setup=[], settle=2.0, pos='bl',
      acts=[*msz(0.3, 'Brush wind turbine, Cleveland'), *msz(6.3, 'Gedser wind turbine')],
      cap=('PIONEERS', '先驅：從 144 片葉片到「丹麥概念」', '克里夫蘭 1888 · Gedser 1957'),
      en=('PIONEERS', 'From 144 blades to the Danish concept', 'Cleveland 1888 · Gedser 1957')),
   'm3_land': dict(dur=12, start='y=2026', ls=QUIET, setup=[], settle=2.0, pos='bl',
      acts=[*msz(0.3, 'Altamont Pass wind farm, California'), *msz(6.3, 'Dabancheng wind farm, Xinjiang')],
      cap=('WIND FARMS', '陸上風場：從加州到新疆', 'Altamont Pass 1981 · 達坂城 1997'),
      en=('WIND FARMS', 'Wind farms: from California to Xinjiang', 'Altamont Pass 1981 · Dabancheng 1997')),
   'm4_sea': dict(dur=12, start='y=2026', ls=QUIET, setup=[], settle=2.0, pos='bl',
      acts=[*msz(0.3, 'Vindeby offshore wind farm'), *msz(6.3, 'London Array')],
      cap=('OFFSHORE', '走向海上：第一座離岸風場到 630 MW', 'Vindeby 1991 · London Array 2013'),
      en=('OFFSHORE', 'Out to sea: from the first farm to 630 MW', 'Vindeby 1991 · London Array 2013')),
   'm5_giant': dict(dur=12, start='y=2026', ls=QUIET, setup=[], settle=2.0, pos='bl',
      acts=[*msz(0.3, 'Vestas V236-15.0 MW prototype, Østerild'), *msz(6.3, 'Mingyang MySE 18.X-20 MW, Hainan')],
      cap=('GIANTS', '葉輪從 17 m 長到 292 m', 'Østerild 15 MW 2023 · 海南 18–20 MW 2024'),
      en=('GIANTS', 'Rotors grew from 17 m to 292 m', 'Østerild 15 MW 2023 · Hainan 18–20 MW 2024')),
  },
  end=('掃描打開網站', '里程碑、風場、港口與事件，都在這顆地球上', 'Scan to open the site', 'Milestones, farms, ports and events on one globe'),
 ),
 # 台灣片：地球儀「台灣離岸之路」導覽（tour=tw）＋台中港＋實景視角（海能風電：俯瞰→船上環顧→機艙頂）＋台灣即時（儀表、風場牆）。字卡不寫數字（即時數字在畫面上，附資料時間）；
 # 即時兩段要在台電資料是新的時候錄（scrape.yml 停著時先在本機跑一次 taipower_wind_scraper.py，錄完把資料檔還原、不要提交）。
 # Taiwan film: the "Taiwan's offshore journey" tour (tour=tw), the Port of Taichung, the sea-level view (Formosa 2: overview → look around on deck → nacelle top) and Taiwan live (dashboard, farm wall).
 # Captions carry no figures (the live figures are on screen with their data time); record the live segments only while Taipower's data is fresh
 # (if scrape.yml is stopped, run taipower_wind_scraper.py locally first, then restore the data files afterwards — never commit them).
 'taiwan': dict(
  title=('TAIWAN', '台灣：離岸風電之路與即時風電', '從兩部示範機，到每座風場此刻的出力',
         "Taiwan: the offshore journey, live", 'From two demonstration turbines to every farm\'s output right now'),
  scenes={
   't1_start': dict(dur=13, start='r=TWN', ls=QUIET, setup=[], settle=2.0,
      acts=[(0.3, H('tour=tw')), (6.5, tnext())],
      cap=('TAIWAN OFFSHORE', '台灣離岸之路：從兩部示範機開始', '海洋風電 2017 · 2019'),
      en=('TAIWAN OFFSHORE', 'It began with two demonstrators', 'Formosa 1, 2017 · 2019')),
   't2_scale': dict(dur=13, start='r=TWN', ls=QUIET, setup=[], settle=2.0,
      acts=[(0.3, H('tour=tw'))] + [(0.6 + k * 0.25, tnext()) for k in range(4)] + [(6.5, tnext()), (6.8, tnext())],
      cap=('UTILITY SCALE', '大型風場一座座接上電網', '大彰化 · 允能'),
      en=('UTILITY SCALE', 'Large farms join the grid', 'Greater Changhua · Yunlin')),
   't3_port': dict(dur=12, start='r=TWN&layer=off&pipe=0', ls=QUIET, setup=[], settle=2.0,
      acts=[(0.3, H('r=TWN&layer=off&pipe=0&port=twn-taichung'))],
      cap=('PORT OF TAICHUNG', '台中港：台灣離岸風電的組裝港', '弧線連到有出處佐證的風場'),
      en=('PORT OF TAICHUNG', "Taiwan's offshore wind hub", 'Arcs link only to farms a source ties to it')),
   't4_sea': dict(**SV, dur=14, start='f=' + quote('Formosa 2') + '&sv=1&svp=0,obl', setup=[], settle=0.5, pos='b', pad=[1090, 90], zoom=.85, pv=[2.0, 6.0, 7.8, 9.6, 13.0],
      acts=sv(3.4, 6.2, 3.2, 32, 10.0),
      cap=('SEA LEVEL', '苗栗外海的風場', '實景視角：從空中、甲板到機艙頂'),
      en=('SEA-LEVEL VIEW', 'Out at sea off Miaoli', 'From the air, the deck and a nacelle top')),
   't5_live': dict(dur=13, route='live/dash', start='', setup=[], settle=2.0,
      acts=[(6.5, ('hash', '#/live/wall'))], pos='bl',
      cap=('LIVE', '台灣即時：每座風場此刻的出力', '台電即時資料，畫面上附資料時間'),
      en=('LIVE', "Every farm's output, right now", "Taipower's live data, with its data time on screen")),
  },
  end=('掃描打開網站', '台灣即時、地球儀、港口與事件，都在這個網站', 'Scan to open the site', 'Taiwan live, the globe, ports and events on one site'),
 ),
 # 地球儀導覽（使用者 2026-12-11 要的 90 秒總覽）：時間軸（鏡頭從美國經歐洲到亞洲，跟著各年代成長最快的地方）→ 一個國家的風場清單與卡片
 # （上一筆／下一筆）→ 實景視角（俯瞰→船上→機艙頂）→ 水下基礎與按比例剖面 → 故事導覽 → 港口與弧線 → 指標上色、國家比較與實測發電表現 → 此刻的風。
 # 八段加總 81.4 秒，加上開場 6 秒、結尾 8 秒、扣掉 9 次 0.6 秒的轉場，剛好 90 秒；改長度時一起算。
 # 事件與船隻圖層全程關掉（QUIET）：播放時間軸與拉近時才不會出現近三年內的事故標題與示意的船；故事導覽只走歐洲那一條的第 2、3 站（Middelgrunden 2000、Horns Rev 1 2002）：
 # 第 1 站 Vindeby 的卡片內容短，錄製環境連不上維基百科（常被限流）時，卡片上「目前無法連線維基百科」那一行會整行露出來。
 # 字卡不寫會過期的數字；世界視角的字卡放左側（pos='l'），不擋地球與播放時上方的里程碑字幕；實景視角選有實際機位、尺寸已查證的風場
 # （允能：OpenStreetMap 機位、輪轂與葉輪為查證值），字卡才能寫「實際機位」。
 # The globe tour (the 90-second overview the owner asked for on 11 Dec 2026): timeline (the camera moves from the US through Europe to Asia,
 # following where growth was fastest) → one country's farm list and cards (previous / next) → sea-level view (overview → deck → nacelle top) → foundations and
 # the to-scale profile → a story tour → a port and its arcs → indicator colouring, country comparison and measured output → wind now.
 # The eight segments add up to 81.4 s; with the 6 s title, the 8 s end card and nine 0.6 s transitions that is 90 s exactly, so recompute
 # when a length changes. Events and vessels stay off throughout (QUIET), so neither recent incident titles nor the illustrative vessels
 # appear, and the story tour shows only stops 2 and 3 of the European one (Middelgrunden 2000, Horns Rev 1 2002): the card of stop 1,
 # Vindeby, is short, so its "cannot reach Wikipedia" line is in view whenever the recording machine is rate-limited. Captions carry no figures that go stale;
 # in world views they sit on the left (pos='l'), clear of the globe and of the milestone captions the timeline shows at the top; the
 # sea-level view uses a farm with real positions and checked dimensions (Yunlin: OpenStreetMap positions, checked hub and rotor), so the
 # caption may say "real positions".
 'globe': dict(
  title=('GLOBE TOUR', '全球風電 3D 地球儀', '90 秒導覽：從 1980 年到此刻的風',
         "The world's wind power on a 3D globe", 'A 90-second tour, from 1980 to the wind right now'),
  scenes={
   'g1_time': dict(dur=13.5, start='y=1980', ls=QUIET, setup=[speed(4), fly(-100, 38, None, 0.01)], settle=1.0, pos='l',
      acts=[(0.4, click('#g-play')), (0.9, fly(8, 46, None, 3.0)), (6.2, fly(100, 30, None, 3.6))],
      cap=('TIMELINE', '播放時間軸，\n看風電長滿全球', '逐年、逐國，里程碑一一出現'),
      en=('TIMELINE', 'Watch wind power spread', 'Year by year, country by country, with milestones on the way')),
   'g2_farms': dict(dur=12, start='r=TWN', ls=QUIET, setup=[], settle=2.0, pad=[290, 365],
      acts=[(0.5, click('#g-tabFarms')), (3.4, nth('#g-farmList .fres .msItem', 2)), (8.0, click('#g-infoCard .cnn'))],
      cap=('COUNTRIES & FARMS', '點一個國家，一座座風場看下去', '從清單點開卡片，按 ‹ › 換下一座'),
      en=('COUNTRIES & FARMS', 'Pick a country, browse its farms', 'Open a card from the list, then step to the next')),
   'g3_sea': dict(**SV, dur=11, start='f=Yunlin&sv=1&svp=0,obl', ls=QUIET, setup=[], settle=0.5, pos='b', pad=[1090, 90], zoom=.85, pv=[2.0, 5.4, 6.6, 7.8, 10.5],
      acts=sv(3.0, 5.5, 2.2, 36, 8.0),
      cap=('SEA-LEVEL VIEW', '走進風場，站到風機旁', '風機畫在實際機位'),
      en=('SEA-LEVEL VIEW', 'Stand beside\nthe turbines', 'Turbines stand at their real positions')),
   'g4_fd': dict(dur=10.5, start='layer=fd&r=C%3AEurope', ls={**QUIET, 'ww_globe_ports': '0'}, setup=[fly(8, 52.5, 22, 0.01)], settle=3.0, pos='b', pad=[352, 420],
      acts=[(0.2, fly(7, 53.2, 16, 4.0)), (4.4, F('Hywind Scotland', 'layer=fd'))],
      cap=('UNDER WATER', '離岸風場的水下基礎，逐場查證', '型式上色，水深與風機按比例畫出'),
      en=('UNDER WATER', 'What holds each turbine up', 'Foundations checked farm by farm, drawn to scale')),
   'g5_tour': dict(dur=9.4, start='r=C%3AEurope', ls=QUIET, setup=[], settle=2.0, pad=[290, 365],
      acts=[(0.3, tour('eu', 1)), (5.0, tnext())],
      cap=('STORY TOURS', '故事導覽：一站一站帶你看', '歐洲離岸風電，從 Vindeby 到 GW 級'),
      en=('STORY TOURS', 'Story tours, stop by stop', 'Europe offshore: from Vindeby to gigawatts')),
   'g6_ports': dict(dur=8.5, start='r=C%3AEurope&layer=off&pipe=0', ls=QUIET, setup=[], settle=2.0, pad=[290, 365],
      acts=[(0.3, H('r=C%3AEurope&layer=off&pipe=0&port=dnk-esbjerg')), (0.8, fly(6.6, 54.9, 4.2, 3.6))],
      cap=('PORTS', '每一座離岸風場，都從港口出發', '弧線連到有出處佐證的風場'),
      en=('PORTS', 'Offshore wind starts at the port', 'Arcs link a port only to farms a source ties to it')),
   'g7_ana': dict(dur=8.5, start='ind=share&cmp=TWN,DNK,DEU', ls=QUIET, setup=[fly(30, 40, None, 0.01)], settle=2.0, pos='l',
      acts=[(0.2, fly(10, 50, None, 4.0)), (4.4, H('ind=share&out=TWN.cf')), (4.6, fly(116, 24, None, 3.2))],
      cap=('COMPARE', '比較國家，\n看實測發電表現', '裝置容量、風電占比與逐場發電量'),
      en=('COMPARE', 'Compare\ncountries', 'Then rank farms by measured output')),
   'g8_now': dict(dur=8, start='flow=1', ls=QUIET, setup=[click('#g-msToggle'), fly(150, 22, None, 0.01), click('#g-btnRotate')], settle=2.5, pos='l',
      acts=[],
      cap=('WIND NOW', '此刻的風，\n吹過每一座風場', 'NOAA GFS，每 6 小時更新'),
      en=('WIND NOW', "Today's wind, worldwide", 'NOAA GFS, refreshed every 6 hours')),
  },
  end=('掃描打開網站', '風場、港口、事件與里程碑，都在這顆地球上', 'Scan to open the site', 'Farms, ports, events and milestones on one globe'),
 ),
}


def card_html(path, dur, kicker, title, sub, qr=None, lang='zh'):
    """開場／結尾字卡（以 intro-video 的場景模板為底；背景與地球儀頁同色，接得上循環）· title / end card on the skill's template"""
    T = (intro_video_dir() / 'assets' / 'scene_template.html').read_text(encoding='utf-8')
    A, B = '<!-- ▼▼ 本景內容(範例:開場 hero,整段換掉) ▼▼ -->', '<!-- ▲▲ 本景內容到此 ▲▲ -->'
    pre, rest = T.split(A); _, post = rest.split(B)
    css = """
.bg{background:radial-gradient(1100px 760px at 50% 46%,rgba(45,212,191,.10),transparent 65%),#04070d}
.t1{font-size:112px;font-weight:900;color:#f4f8ff;line-height:1.15}
.t2{font-size:40px;color:rgba(232,238,247,.78);margin-top:30px}
.qr{width:420px;height:420px;border-radius:28px;background:#fff;padding:26px;box-sizing:border-box;margin-top:46px;
 box-shadow:0 0 90px rgba(45,212,191,.35)}
.qr img{width:100%;height:100%;display:block}
.url{font-size:30px;letter-spacing:.04em;color:#7ff0df;margin-top:26px;font-weight:700}
.fadeout{position:fixed;inset:0;background:#04070d;opacity:0;animation:fo .9s ease calc(var(--dur) - .9s) both;z-index:50}
@keyframes fo{to{opacity:1}}
"""
    if qr:
        body = f"""
 <div class="kicker in" style="--d:.1s">{kicker}</div>
 <div class="t1 pop" style="--d:.35s;font-size:92px;margin-top:18px">{title}</div>
 <div class="qr pop" style="--d:.8s"><img src="{qr}"></div>
 <div class="url in" style="--d:1.3s">{SITE.replace('https://', '').rstrip('/')}</div>
 <div class="t2 in" style="--d:1.6s;font-size:34px">{sub}</div>
 <div class="fadeout"></div>
"""
    else:
        body = f"""
 <div class="kicker in" style="--d:.2s">{kicker}</div>
 <div class="t1 pop" style="--d:.6s;margin-top:26px;{'font-size:84px;' if lang == 'en' else ''}max-width:1760px;white-space:normal">{title}</div>
 <div class="t2 in" style="--d:1.3s">{sub}</div>
"""
    h = pre.replace('<title>SceneXX 標題</title>', f'<title>{title}</title>')
    h = h.replace('/* ▼▼ 本景專屬 CSS 寫在這 ▼▼ */', '/* ▼▼ 本景專屬 CSS 寫在這 ▼▼ */\n' + css)
    h = h.replace('--dur:7s', f'--dur:{dur}s')
    if lang == 'en':
        h = h.replace('lang="zh-Hant"', 'lang="en"')
    path.write_text(h + body + B + post, encoding='utf-8')


def make_qr(path):
    import qrcode, qrcode.image.svg                      # SVG：不需要 Pillow · SVG output, no Pillow needed
    q = qrcode.QRCode(border=0, error_correction=qrcode.constants.ERROR_CORRECT_M, image_factory=qrcode.image.svg.SvgPathFillImage)
    q.add_data(SITE); q.make(fit=True)
    q.make_image().save(str(path))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('theme', choices=sorted(THEMES))
    ap.add_argument('--lang', default='zh', choices=['zh', 'en'])
    ap.add_argument('--only', nargs='*')
    ap.add_argument('--preview', action='store_true')
    ap.add_argument('--cards', action='store_true', help='只做字卡 · cards only')
    ap.add_argument('--assemble', action='store_true', help='只合成 · assemble only')
    a = ap.parse_args()
    th = THEMES[a.theme]; en = a.lang == 'en'
    work = HERE / ('work_t_' + a.theme + ('_en' if en else ''))
    work.mkdir(exist_ok=True)
    C.WORK, C.LANG = work, a.lang
    do_all = not (a.cards or a.assemble or a.preview or a.only)
    # 1 錄製 · record
    if do_all or a.preview or a.only:
        for name, sc in th['scenes'].items():
            if a.only and name not in a.only:
                continue
            C.CAP_EN[name] = sc['en']
            C.capture(name, sc, a.preview)
    # 2 字卡 · cards
    sfx = '_en' if en else ''
    open_f, end_f = f'{a.theme}_open{sfx}.html', f'{a.theme}_end{sfx}.html'
    if do_all or a.cards:
        k, tz, sz, te, se = th['title']
        ez, ezs, ee, ees = th['end']
        make_qr(work / 'qr.svg')
        card_html(work / open_f, 6, k, te if en else tz, se if en else sz, lang=a.lang)
        card_html(work / end_f, 8, 'TAIWAN WIND WATCH', ee if en else ez, ees if en else ezs, qr='qr.svg', lang=a.lang)
        sb = dict(fps=30, width=1920, height=1080, xfade=0.6,
                  scenes=[dict(file=open_f, duration=6, transition='fade'), dict(file=end_f, duration=8, transition='fade')])
        (work / 'cards.json').write_text(json.dumps(sb, indent=1), encoding='utf-8')
        subprocess.run([sys.executable, str(SCRIPTS / 'render_scenes.py'), str(work / 'cards.json'), '--workdir', str(work)], check=True)
    # 3 合成 · assemble
    if do_all or a.assemble:
        tr = ['smoothleft', 'fade', 'smoothup', 'fade', 'smoothleft', 'fade']
        scenes = [dict(file=open_f, duration=6, transition='fade')]
        scenes += [dict(file=n + '.html', duration=sc['dur'], transition=tr[i % len(tr)]) for i, (n, sc) in enumerate(th['scenes'].items())]
        scenes += [dict(file=end_f, duration=8, transition='fade')]
        sb = dict(fps=30, width=1920, height=1080, xfade=0.6, scenes=scenes)
        (work / 'storyboard.json').write_text(json.dumps(sb, indent=1), encoding='utf-8')
        out = HERE / f'theme_{a.theme}{sfx}.mp4'
        subprocess.run([sys.executable, str(SCRIPTS / 'assemble_video.py'), str(work / 'storyboard.json'), '--workdir', str(work),
                        '--out', str(out), '--music', 'default'], check=True)
        share = HERE / f'theme_{a.theme}{sfx}_share.mp4'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(out), '-c:v', 'libx264', '-preset', 'slow', '-crf', '26',
                        '-c:a', 'aac', '-b:a', '96k', '-ar', '48000', '-movflags', '+faststart', str(share)], check=True)   # 影片通用的 48 kHz（合成檔的音訊是 96 kHz）· 48 kHz, the usual rate for video (the master's audio is 96 kHz)
        print('done', out, share)


if __name__ == '__main__':
    main()
