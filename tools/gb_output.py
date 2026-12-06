#!/usr/bin/env python3
"""英國（大不列顛）：風場的實測年發電量 · Great Britain: measured yearly output of wind farms (Elexon BMRS, B1610)

  python3 tools/gb_output.py fetch 2022-01 2025-12     # 下載 Elexon 計量資料、彙整成 data/global/sources/elexon_wind_monthly.json
  python3 tools/gb_output.py units                      # 只列出登記清單裡還沒對到本站風場的風力機組（不下載計量資料）
  （之後由 tools/build_generation.py 自動讀取這個彙整檔，不必再下載）

資料：Elexon Insights Solution（https://bmrs.elexon.co.uk/，免金鑰，只用標準函式庫下載）。
  B1610「Actual Generation Output Per Generation Unit」：每個 BM Unit（結算用的發電單元）每個結算時段（半小時）的實際計量電量 MWh，
    時段結束約 5 天後依第一次結算公布，之後的結算會更新；不發電時是小的負值（自用電），照樣計入（淨發電量）。
  reference/bmunits/all：BM Unit 登記清單（燃料別、機組名稱、登記者），用來確認對照表裡的代碼都是風力機組，並把登記名稱存進彙整檔當依據。
授權：BMRS Data Licence——可複製、散布與商業使用，須標示「Contains BMRS data © Elexon Limited copyright and database right [年]」
（https://www.elexon.co.uk/bsc/data/balancing-mechanism-reporting-agent/copyright-licence-bmrs-data/）。

規則（寧可少列，見 gb_generation）：
  1. 風場＝UNITS 寫明的 BM Unit（下面的對照表：Elexon 登記的機組名稱或登記者名稱寫得出是哪一座風場的才列；名稱只是代碼的，
     另註明依據）。本站把一座風場拆成幾筆、或把幾座併成一筆而與 BM Unit 對不齊的不列；直接併在配電網、沒有自己的 BM Unit 的風場
     （英國大部分的小型陸域風場與幾座早期離岸風場）沒有逐場計量可用。
  2. 容量因數的分母是本站紀錄的裝置容量（REPD／GEM）。Elexon 登記的「發電容量」是業者申報的結算參數，不是裝置容量
     （有的風場每個機組都申報整場的數字），不能拿來當分母，也不能拿來檢查有沒有對齊。
  3. 所以改用計量資料本身檢查「峰值出力」：每個月取半小時平均出力的第 99 百分位（不取最大值：計量資料偶爾有單一時段的異常值），
     一年裡最高的那個月的值要在本站容量的 90%–105% 之間（太低表示機組沒涵蓋整座風場、還在分批併網，或本站容量偏高、併網容量受限；
     太高表示機組還含別的風場，或本站容量偏低），前一年也要達到 90%（年初就已全數運轉）。分母的誤差因此限制在一成以內。
  4. 另外要求：本站紀錄的商轉年早於當年、分期併網紀錄（ph）沒有當年以後的批次、當年的半小時資料至少 98%；容量因數不在 5–65% 的不用。
  5. 實測值含限電（英國的風電在輸電壅塞時常被調度降載，蘇格蘭尤其多），所以是「實際送出」而不是「可發」的電量。
  6. 機型（同機型比較用）：只寫離岸風場（本站的離岸紀錄逐場查證過機型；陸域紀錄的機型欄沒有逐筆查證），而且整座風場只寫一種型號才寫。

Elexon's Insights Solution (public, no key). B1610 gives each BM Unit's metered volume in MWh per half-hour settlement period, first
published about five days later and refreshed by later settlement runs; small negative values while not generating (own use) are kept,
so the totals are net. The BM Unit register confirms that every unit in the table is a wind unit, and its names are stored as evidence.
Licence: BMRS Data Licence (copying, distribution and commercial use allowed, crediting "Contains BMRS data © Elexon Limited copyright
and database right [year]"). Rules (conservative): a farm is the set of BM Units listed in UNITS, a table that only holds units whose
registered unit or party name identifies the farm (the basis is noted where the name is a bare code); farms the site splits or merges
differently from the BM Units are left out, and farms embedded in distribution networks without a BM Unit of their own (most small
onshore farms and a few early offshore ones) have no per-farm metering. The capacity factor uses the site's installed capacity
(REPD / GEM): Elexon's registered "generation capacity" is a declared settlement parameter, not an installed capacity, so it is neither
the denominator nor a check. Instead the metered data must agree on the "peak output": each month's 99th percentile of the half-hourly
mean output (not the maximum: single half-hours are occasionally wrong), taken in the best month of the year, has to be 90–105% of the
site capacity, and the year before has to reach 90% too (fully in service at the start of the year), which keeps the denominator within
about a tenth. The site's start year must be earlier than the year, no phase (ph) may fall in or after it, at least 98% of the half-hours
must be present, and factors outside 5–65% are dropped. Output includes curtailment (frequent in Great Britain, above all in Scotland).
A model is written for offshore farms only (their records were checked farm by farm; the onshore turbine field was not) and only when
the record names a single model.
"""
import calendar
import collections
import concurrent.futures
import datetime as dt
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AGG = ROOT / 'data/global/sources/elexon_wind_monthly.json'
API = 'https://data.elexon.co.uk/bmrs/api/v1'
SRC = {'name': 'Elexon BMRS (Insights Solution), B1610 Actual Generation Output Per Generation Unit',
       'url': 'https://bmrs.elexon.co.uk/actual-generation-output-per-generation-unit',
       'terms': 'https://www.elexon.co.uk/bsc/data/balancing-mechanism-reporting-agent/copyright-licence-bmrs-data/'}
YEARS = (2023, 2024, 2025)
MIN_COVER = 0.98
PEAK_MIN, PEAK_MAX = 0.90, 1.05
CF_MIN, CF_MAX = 0.05, 0.65
RUNS = {r: i for i, r in enumerate(('II', 'SF', 'R1', 'R2', 'R3', 'RF', 'DF'))}      # 結算輪次，越後面越新 · settlement runs, later is newer
DICT = 'Power Station Dictionary (OSUKED, MIT licence), github.com/OSUKED/Power-Station-Dictionary'

# 本站風場（wind_farms.json 的名稱，要完全一致）→ BM Unit（Elexon 結算代碼）。
# 依據：Elexon 登記的機組名稱（bmUnitName）或登記者名稱（leadPartyName）寫明是這座風場，兩個名稱會存進彙整檔；
# 登記名稱只是代碼的，在第三欄寫依據。對不齊或認不出來的不列（見檔案開頭的規則 1），不猜。
# Site farm (exact name in wind_farms.json) → BM Units. Basis: the unit or party name in Elexon's register identifies the farm
# (both names are stored in the aggregate); where the name is a bare code the third field gives the basis. Never guess.
UNITS = [
    # 離岸 · offshore
    ('European Offshore Wind Deployment Centre (Aberdeen)', 'T_ABRBO-1'),
    ('Barrow', 'T_BOWLW-1'),
    ('Beatrice', 'T_BEATO-1 T_BEATO-2 T_BEATO-3 T_BEATO-4'),
    ('Burbo Bank', 'E_BURBO'),
    ('Burbo Bank Extension', 'T_BRBEO-1'),
    ('Dogger Bank A', 'T_DBAWO-1 T_DBAWO-2 T_DBAWO-3 T_DBAWO-4 T_DBAWO-5'),
    ('Dudgeon', 'T_DDGNO-1 T_DDGNO-2 T_DDGNO-3 T_DDGNO-4'),
    ('East Anglia ONE', 'T_EAAO-1 T_EAAO-2'),
    ('Galloper', 'T_GANW-11 T_GANW-13 T_GANW-22 T_GANW-24'),
    ('Greater Gabbard', 'T_GRGBW-1 T_GRGBW-2 T_GRGBW-3'),
    ('Gunfleet Sands 1 & 2', 'T_GNFSW-1 T_GNFSW-2'),
    ('Gwynt y Môr', 'T_GYMR-15 T_GYMR-17 T_GYMR-26 T_GYMR-28'),
    ('Hornsea One', 'T_HOWAO-1 T_HOWAO-2 T_HOWAO-3'),
    ('Hornsea Two', 'T_HOWBO-1 T_HOWBO-2 T_HOWBO-3'),
    ('Humber Gateway', 'T_HMGTO-1 T_HMGTO-2'),
    ('Hywind Scotland', 'E_HYWDW-1'),
    ('Kincardine', 'E_KINCW-1'),
    ('Lincs', 'T_LNCSW-1 T_LNCSW-2'),
    ('London Array', 'T_LARYW-1 T_LARYW-2 T_LARYW-3 T_LARYW-4'),
    ('Moray East', 'T_MOWEO-1 T_MOWEO-2 T_MOWEO-3'),
    ('Moray West', 'T_MOWWO-1 T_MOWWO-2 T_MOWWO-3 T_MOWWO-4'),
    ('Neart na Gaoithe', 'T_NNGAO-1 T_NNGAO-2'),
    ('Ormonde', 'T_OMNDW-1'),
    ('Race Bank', 'T_RCBKO-1 T_RCBKO-2'),
    ('Rampion', 'T_RMPNO-1 T_RMPNO-2'),
    ('Robin Rigg', 'T_RREW-1 T_RRWW-1'),
    ('Seagreen Phase 1', 'T_SGRWO-1 T_SGRWO-2 T_SGRWO-3 T_SGRWO-4 T_SGRWO-5 T_SGRWO-6'),
    ('Sheringham Shoal', 'T_SHRSW-1 T_SHRSW-2'),
    ('Thanet', 'T_THNTO-1 T_THNTO-2'),
    ('Triton Knoll', 'T_TKNEW-1 T_TKNWW-1'),
    ('Walney 1 & 2', 'T_WLNYW-1 T_WLNYO-2'),
    ('Walney Extension', 'T_WLNYO-3 T_WLNYO-4'),
    ('West of Duddon Sands', 'T_WDNSO-1 T_WDNSO-2'),
    ('Westermost Rough', 'T_WTMSO-1'),
    # 陸域 · onshore
    ("A'Chruach wind farm", 'T_ACHRW-1'),
    ('Afton wind farm', 'T_AFTOW-1'),
    ('Airies Farm wind farm', 'E_AIRSW-1'),
    ('An Suidhe wind farm', 'T_ANSUW-1'),
    ('Andershaw wind farm', 'E_ASHWW-1'),
    ('Arecleoch wind farm', 'T_ARCHW-1'),
    ('Assel Valley wind farm', 'E_ASLVW-1'),
    ('Auchrobert wind farm', 'E_ABRTW-1'),
    ('Bad A Cheo wind farm', 'T_BDCHW-1'),
    ('Baillie wind farm', 'E_BABAW-1'),
    ('Beinn Tharsuinn wind farm', 'E_BETHW-1', DICT + ': E_BETHW-1 = Beinn Tharsuinn'),
    ('Beinneun wind farm', 'T_BEINW-1'),
    ('Benbrack wind farm', 'T_BENBW-1'),
    ('Berry Burn wind farm', 'E_BRYBW-1'),
    ('Bhlaraidh wind farm', 'T_BHLAW-1'),
    ('Black Law', 'T_BLLA-1', DICT + ': T_BLLA-1 = Black Law Wind Farm (T_BLLA-2 is registered as "Black Law Windfarm Extension")'),
    ('Blackcraig wind farm', 'T_BLKWW-1'),
    ("Braes O'Doune wind farm", 'E_BRDUW-1'),
    ('Broken Cross (Former Surface Mine) wind farm', 'T_BROCW-1'),
    ('Brownieleys wind farm', 'E_BRNLW-1'),
    ('Burn of Whilk wind farm', 'E_BNWKW-1'),
    ('Carraig Gheal wind farm', 'T_CRGHW-1'),
    ('Clachan Flats wind farm', 'E_CLFLW-1'),
    ('Clashindarroch (Vattenfall) wind farm', 'E_CLDRW-1', DICT + ': E_CLDRW-1 = Clashindarroch Wind Farm (registered to Vattenfall Energy Trading)'),
    ('Clyde', 'T_CLDCW-1 T_CLDNW-1 T_CLDSW-1'),
    ('Coire Na Cloiche wind farm', 'E_CNCLW-1'),
    ('Corriegarth wind farm', 'T_CGTHW-1'),
    ('Corriemoillie Forest wind farm', 'T_CRMLW-1'),
    ('Cour wind farm', 'T_COUWW-1'),
    ('Creag Riabhach wind farm', 'T_CREAW-1'),
    ('Crossdykes wind farm', 'T_CRDEW-1 T_CRDEW-2'),
    ('Cumberhead wind farm', 'T_CUMHW-1'),
    ('Dalquhandy wind farm', 'T_DALQW-1'),
    ('Dalswinton wind farm', 'E_DALSW-1'),
    ('Dersalloch wind farm', 'T_DRSLW-1'),
    ('Dorenell', 'T_DOREW-1 T_DOREW-2'),
    ('Dunmaglass wind farm', 'T_DUNGW-1'),
    ('Edinbane wind farm', 'T_EDINW-1'),
    ('Enoch Hill wind farm', 'T_ENHLW-1'),
    ('Fallago Rig', 'T_FALGW-1'),
    ('Farr', 'T_FARR-1 T_FARR-2'),
    ('Freasdail wind farm', 'T_FSDLW-1'),
    ('Galawhistle wind farm', 'T_GLWSW-1'),
    ('Glen App wind farm', 'T_GNAPW-1'),
    ('Glen Kyllachy wind farm', 'T_GLNKW-1'),
    ('Glenchamber wind farm', 'E_GLCHW-1'),
    ('Glens Of Foudland wind farm', 'E_GLOFW-1'),
    ('Gordonbush wind farm', 'T_GORDW-1'),
    ('Gordonbush wind farm · 2', 'T_GORDW-2'),
    ('Gordonstown Hill wind farm', 'E_GDSTW-1'),
    ('Greengairs East wind farm', 'E_GRGRW-1'),
    ('Griffin', 'T_GRIFW-1 T_GRIFW-2'),
    ('Hadyard Hill', 'T_HADHW-1'),
    ('Halsary wind farm', 'T_HALSW-1'),
    ('Harburnhead wind farm', 'E_HBHDW-1'),
    ('Harestanes wind farm', 'T_HRSTW-1'),
    ('Hill Of Glaschyle wind farm', 'E_HLGLW-1'),
    ('Hill Of Towie wind farm', 'E_HLTWW-1'),
    ('Keith Hill (Sky Wind Energy) wind farm', 'T_KTHLW-1'),
    ('Kilbraur wind farm', 'T_KILBW-1'),
    ('Kilgallioch', 'T_KLGLW-1'),
    ('Kirk Hill wind farm', 'E_KHLLW-1'),
    ('Kype Muir wind farm', 'T_KPMRW-1 T_KYPEW-1'),
    ('Limekiln wind farm', 'T_LIMKW-1'),
    ('Lochluichart wind farm', 'T_LCLTW-1'),
    ('Mark Hill wind farm', 'T_MKHLW-1'),
    ('Middle Muir wind farm', 'T_MIDMW-1'),
    ('Millennium wind farm (United Kingdom)', 'T_MILWW-1'),
    ('Minnygap wind farm', 'T_MYGPW-1'),
    ('Minsca wind farm', 'E_MINSW-1'),
    ('Moy wind farm', 'E_MOYEW-1'),
    ('Pen y Cymoedd', 'T_PNYCW-1'),
    ('Pines Burn wind farm', 'E_PIBUW-1'),
    ('Sandy Knowe wind farm', 'T_SAKNW-1'),
    ('Sanquhar Community wind farm', 'T_SANQW-1'),
    ('Solwaybank wind farm', 'E_SWBKW-1'),
    ('South Kyle wind farm · 1', 'T_SOKYW-1'),
    ('Strathy wind farm', 'T_STRNW-1'),
    ('Stronelairg', 'T_STLGW-1 T_STLGW-2 T_STLGW-3'),
    ('Toddleburn wind farm', 'T_TDBNW-1'),
    ('Tralorg wind farm', 'T_TRLGW-1', DICT + ': T_TRLGW-1 = Tralorg'),
    ('Tullymurdoch wind farm', 'E_TLYMW-1'),
    ('Viking', 'T_VKNGW-1 T_VKNGW-2 T_VKNGW-3 T_VKNGW-4'),
    ('Whitelee', 'T_WHILW-1 T_WHILW-2', DICT + ': T_WHILW-1 = Whitelee Wind Farm (T_WHILW-2 is registered as "Whitelee Extension")'),
    ('Whiteside Hill wind farm', 'T_WHIHW-1'),
    ('Windy Rig wind farm', 'T_WDRGW-1'),
]


def get(url, tries=5):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'windfarmTaiwan (github.com/dofliu/windfarmTaiwan)', 'Accept': 'application/json'})
            with urllib.request.urlopen(req, timeout=300) as r:
                return json.loads(r.read())
        except Exception as e:                      # 網路偶爾斷線或限流：重試 · retry transient errors
            if i == tries - 1:
                raise
            print(f'  retry {url[-70:]}: {e}', flush=True)
            time.sleep(10 * (i + 1))


def table():
    """UNITS → {風場: [BM Unit…]}、{風場: 依據}；同一個 BM Unit 或風場寫兩次就中止"""
    farms, basis, seen = {}, {}, {}
    for row in UNITS:
        name, units = row[0], row[1].split()
        if name in farms:
            raise SystemExit(f'UNITS: {name} listed twice')
        for u in units:
            if u in seen:
                raise SystemExit(f'UNITS: {u} is in both {seen[u]} and {name}')
            seen[u] = name
        farms[name] = units
        if len(row) > 2:
            basis[name] = row[2]
    return farms, basis


def register():
    """Elexon 登記清單裡有結算代碼的風力機組 {代碼: (機組名稱, 登記者)} · wind BM Units with a settlement id"""
    reg = get(API + '/reference/bmunits/all')
    return {u['elexonBmUnit']: (u.get('bmUnitName') or '', u.get('leadPartyName') or '', u.get('bmUnitType') or '')
            for u in reg if (u.get('fuelType') or '').upper() == 'WIND' and u.get('elexonBmUnit')}


def checked():
    farms, basis = table()
    reg = register()
    bad = [u for us in farms.values() for u in us if u not in reg]
    if bad:
        raise SystemExit('UNITS: not wind units in the Elexon register: ' + ', '.join(bad))
    used = {u for us in farms.values() for u in us}
    rest = sorted(u for u, v in reg.items() if u not in used and v[2] in ('T', 'E'))
    return farms, basis, reg, rest


def month_span(y, m):
    """查詢範圍前後各多抓一天（結算日是英國當地日期），再依結算日篩回這個月"""
    a = dt.date(y, m, 1)
    b = dt.date(y + (m == 12), m % 12 + 1, 1)
    return a, b, (a - dt.timedelta(days=1)).isoformat() + 'T00:00Z', (b + dt.timedelta(days=1)).isoformat() + 'T00:00Z'


def fetch_month(y, m, units, chunk=24, workers=4):
    """→ {BM Unit: {(結算日, 時段): MWh}}（同一時段有幾個結算輪次時取最新的）"""
    a, b, t0, t1 = month_span(y, m)
    lo, hi = a.isoformat(), b.isoformat()
    best = collections.defaultdict(dict)

    def one(part):
        q = [('settlementDateFrom', t0), ('settlementDateTo', t1)] + [('bmUnit', u) for u in part]
        return get(API + '/datasets/B1610/stream?' + urllib.parse.urlencode(q))

    parts = [units[i:i + chunk] for i in range(0, len(units), chunk)]
    with concurrent.futures.ThreadPoolExecutor(workers) as ex:
        for rows in ex.map(one, parts):
            for r in rows:
                d = r['settlementDate']
                if not (lo <= d < hi) or r.get('quantity') is None:
                    continue
                k, run = (d, r['settlementPeriod']), RUNS.get(r.get('settlementRunType'), -1)
                old = best[r['bmUnit']].get(k)
                if old is None or run > old[0]:
                    best[r['bmUnit']][k] = (run, float(r['quantity']))
    return {u: {k: v[1] for k, v in d.items()} for u, d in best.items()}


def fetch(first, last):
    farms, basis, reg, rest = checked()
    units = sorted(u for us in farms.values() for u in us)
    y, m = map(int, first.split('-'))
    y2, m2 = map(int, last.split('-'))
    agg = {name: {} for name in farms}                    # 風場 → {YYYY-MM: [MWh, 齊全的半小時數, 半小時電量的第 99 百分位 MWh]}
    while (y, m) <= (y2, m2):
        key = f'{y}-{m:02d}'
        data = fetch_month(y, m, units)
        tot = 0
        for name, us in farms.items():
            have = [data.get(u, {}) for u in us]
            mwh = sum(sum(d.values()) for d in have)
            full = set(have[0]).intersection(*have[1:]) if all(have) else set()      # 每個機組都有數字的時段 · periods every unit reports
            tots = sorted(sum(d[k] for d in have) for k in full)
            peak = tots[max(0, -(-len(tots) * 99 // 100) - 1)] if tots else 0           # 第 99 百分位 · 99th percentile
            if any(have):
                agg[name][key] = [round(mwh, 1), len(full), round(peak, 2)]
                tot += mwh
        print(f'{key}: {sum(1 for u in units if u in data)} of {len(units)} units, {tot / 1e3:,.0f} GWh', flush=True)
        m += 1
        if m > 12:
            y, m = y + 1, 1
    AGG.write_text(json.dumps({
        'meta': {'source': SRC['name'], 'url': SRC['url'], 'terms': SRC['terms'], 'months': [first, last],
                 'credit': 'Contains BMRS data © Elexon Limited copyright and database right ' + time.strftime('%Y'),
                 'retrieved': time.strftime('%Y-%m'), 'built': time.strftime('%Y-%m-%d'), 'tool': 'tools/gb_output.py fetch',
                 'unmapped': len(rest),
                 'note': 'Site farms and their BM Units from UNITS in tools/gb_output.py. bmu = {settlement id: [unit name, lead party] in '
                         'Elexon\'s register}; basis = why the units belong to the farm when the registered names are bare codes; '
                         'm = {YYYY-MM: [net metered MWh of the farm\'s units (B1610, latest settlement run), half-hours in which every unit '
                         'reports, 99th percentile of the half-hourly MWh of the units together]}. unmapped = wind BM Units (types T and E) in the register '
                         'that the table does not use.'},
        'farm': {name: {'bmu': {u: list(reg[u][:2]) for u in us}, **({'basis': basis[name]} if name in basis else {}),
                        'm': dict(sorted(agg[name].items()))} for name, us in sorted(farms.items())}},
        ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{AGG.relative_to(ROOT)}: {len(farms)} farms, {len(units)} BM Units, {AGG.stat().st_size / 1e3:.0f} kB; '
          f'{len(rest)} wind BM Units (T/E) not in the table')


def hours(y):
    return 8784 if calendar.isleap(y) else 8760


def gb_generation(farms, model_of):
    """回傳 ({'GBR|風場': {'y': {年: [GWh, 容量因數 %]}, 'mw': MW, 'bmu': [...], 'm'?: 機型}}, 統計)；沒有彙整檔時回傳 ({}, None)"""
    if not AGG.exists():
        return {}, None
    J = json.loads(AGG.read_text(encoding='utf-8'))
    table_now, _ = table()
    by_name = collections.defaultdict(list)
    for f in farms:
        if f['iso'] == 'GBR':
            by_name[f['name']].append(f)
    out, why = {}, collections.Counter()
    for name, v in sorted(J['farm'].items()):
        if sorted(table_now.get(name, [])) != sorted(v['bmu']):       # 對照表改過：要重新下載彙整 · table changed since the fetch
            raise SystemExit(f'gb_output: UNITS for {name} differ from {AGG.name}; run tools/gb_output.py fetch again')
        fs = by_name.get(name, [])
        if len(fs) != 1:
            raise SystemExit(f'gb_output: {name}: {len(fs)} GBR records in wind_farms.json (need exactly one); check UNITS')
        f = fs[0]
        if f['st'] != 0:
            why['not operating in the site record'] += 1
            continue
        m, cap, ys = v['m'], f['mw'], {}

        def peak(y):
            return max((m[k][2] for k in m if k.startswith(str(y))), default=0) * 2      # 半小時 MWh × 2 ＝ 平均 MW

        for y in YEARS:
            months = [f'{y}-{i:02d}' for i in range(1, 13)]
            if not f['year'] or f['year'] >= y or any(p[0] >= y for p in (f.get('ph') or [])):
                why['commissioned or extended in or after the year'] += 1
                continue
            if sum(m.get(k, [0, 0, 0])[1] for k in months) < MIN_COVER * hours(y) * 2:
                why['data gaps'] += 1
                continue
            if peak(y - 1) < PEAK_MIN * cap:
                why['not at full output the year before'] += 1
                continue
            if not PEAK_MIN * cap <= peak(y) <= PEAK_MAX * cap:
                why['peak output below 90% of the site capacity' if peak(y) < PEAK_MIN * cap else 'peak output above 105% of the site capacity'] += 1
                continue
            mwh = sum(m[k][0] for k in months if k in m)
            cf = mwh / (cap * hours(y))
            if CF_MIN <= cf <= CF_MAX:
                ys[str(y)] = [round(mwh / 1000, 1), round(cf * 100, 1)]
            else:
                why['capacity factor out of range'] += 1
        if ys:
            out['GBR|' + name] = {'y': ys, 'mw': round(cap, 1), 'bmu': sorted(v['bmu'])}
            t = f.get('turbine') or ''
            model = None if f['type'] != 1 or re.search(r'/|,|\band\b|\(', t) else model_of(t)   # 只寫離岸；混合機型或有附註的不寫 · offshore only, no mixed or annotated models
            if model and ' ' in model:
                out['GBR|' + name]['m'] = model
    stats = {'farms_in_table': len(J['farm']), 'units': sum(len(v['bmu']) for v in J['farm'].values()), 'farms': len(out), 'why': dict(why),
             'months': J['meta']['months'], 'retrieved': J['meta']['retrieved'], 'credit': J['meta']['credit']}
    return out, stats


if __name__ == '__main__':
    if len(sys.argv) == 4 and sys.argv[1] == 'fetch':
        fetch(sys.argv[2], sys.argv[3])
    elif len(sys.argv) == 2 and sys.argv[1] == 'units':
        farms, basis, reg, rest = checked()
        print(f'{len(farms)} farms, {sum(len(v) for v in farms.values())} BM Units in the table; {len(rest)} wind BM Units (T/E) not used:')
        for u in rest:
            print(f'  {u:12} {reg[u][0]} | {reg[u][1]}')
    else:
        sys.exit(__doc__)
