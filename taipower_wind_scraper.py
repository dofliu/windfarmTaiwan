#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
台電風力即時出力抓取器  ·  taipower_wind_scraper.py
================================================================
用途：定期抓取台電「各機組發電量」即時資料(genary.json)，
      取出風力(Wind)機組，輸出成前端 wind-power-monitor.html
      可直接讀取的 wind_realtime.json。

為什麼需要這支程式：
  台電 genary.json 有 CORS 限制，瀏覽器無法直接抓；正確做法是由
  後端(本程式)定期抓 → 存成自己的 JSON → 前端讀自己的端點。

輸出格式(對應前端 DATA_ENDPOINT 期望)：
  {
    "updated": "2026-06-29T14:30:00+08:00",
    "wind_total_mw": 1234.5,          # 全系統風力即時總出力(最可靠的真實值)
    "farms": { "<farm_id>": <MW>, ... },   # 有對應到的個別機組
    "raw_wind_units": [ {name, capacity, output}, ... ]  # 原始風力列，供校準對照
  }

重要誠實聲明(對應學術/資料可追溯原則)：
  台電 genary.json 對「風力」的揭露粒度不一定逐風場拆分，常見為
  台電自有風場 + 民營風力彙總。因此 farms{} 只填「名稱可明確對應」者，
  其餘一律不臆測、不分攤。wind_total_mw 才是可引用的真實系統值。
  前端對未對應的風場應標示為「未個別揭露」而非填入推估值。

  同時抓取電力供需即時報表(尖峰負載/供電能力/備轉容量率)，輸出
  grid_status.json，供前端呈現「風電佔電網即時貢獻」的脈絡。此來源
  無政府開放資料授權(opendata)鏡像可用，僅原始網頁資料一種；欄位
  無法辨識時只印診斷、不寫入猜測值，且失敗絕不影響風力資料主流程。
================================================================
依賴：requests   (pip install requests)
排程：見檔尾「部署」說明(cron / GitHub Actions / Cloudflare Worker)
"""

import csv
import io
import json
import time
import re
import sys
import os
import math
import datetime as dt
from pathlib import Path

import requests

# 台電官方即時資料來源(每 10 分鐘更新)。
# 主要：政府資料開放平臺 opendata 端點(物件陣列+中文鍵，授權明確，最適合公開站台)。
# 備援：原始 genary.json(aaData 位置陣列；有 CORS，僅供後端抓取)。
# 本程式兩種格式都能解析；預設用 opendata。
GENARY_URL = "https://service.taipower.com.tw/data/opendata/apply/file/d006001/001.json"
GENARY_URL_ALT = "https://www.taipower.com.tw/d006/loadGraph/loadGraph/data/genary.json"
OUTPUT = Path(__file__).with_name("wind_realtime.json")

# 台電「本日電力資訊」即時供需資料(尖峰負載/供電能力/備轉容量率)，同樣每 10 分鐘更新。
# 主要：原始網頁資料(即時，但實測會被 403 擋，疑似 WAF 排除自報身分的爬蟲 UA)。
# 備援：政府資料開放平臺「過去電力供需資訊」(host 與 genary opendata 同源、確認不被擋，
#      但為每日一筆，非即時)——備援只在主要來源失敗時用，且結果會標明「每日」非即時。
GRID_URL = "https://www.taipower.com.tw/d006/loadGraph/loadGraph/data/sys_dem_sup.csv"
GRID_FALLBACK_DATASET_ID = "19995"   # 台灣電力公司過去電力供需資訊(每日：尖峰負載/供電能力/備轉容量率)
GRID_FALLBACK_META_APIS = [
    f"https://data.gov.tw/api/v2/rest/dataset/{GRID_FALLBACK_DATASET_ID}",
    f"https://data.nat.gov.tw/api/v2/rest/dataset/{GRID_FALLBACK_DATASET_ID}",
]
GRID_OUTPUT = Path(__file__).with_name("grid_status.json")
HISTORY = Path(__file__).with_name("wind_history.json")  # 滾動歷史(供前端畫真實出力趨勢)
# 每日取樣累積(含民營風場，長期保存不修剪)：每次抓到的快照依台電資料時間累加到當日，
# 供「發電表現」比較各併網點的平均出力與容量因數。民營風場沒有逐場的官方年發電量，這是唯一的逐場來源；
# 它是每次抓取(約每 30 分鐘；2026-10-22 以前約每 2 小時)的瞬間值取樣，不是官方發電量統計(前端要標示)。tools/build_farm_daily.py 可從 git 歷史回補。
FARM_DAILY = Path(__file__).with_name("data") / "archive" / "farm_daily.json"
# 電力供需每日存檔(19995 的每日列累積；來源只留「上一年度與今年度」，這裡留著較早的日子)
# Daily supply-and-demand archive: rows of dataset 19995 accumulated (the source keeps only last year and this year)
GRID_DAILY = Path(__file__).with_name("data") / "archive" / "grid_daily.json"
HISTORY_DAYS = 7         # 滾動視窗：保留最近 7 天(backfill_history.py 回填後密度為每 10 分一筆)
MAX_POINTS = 1200        # 安全上限(7 天 × 每 10 分 144 筆 = 1008，留餘裕)，防檔案異常膨脹
HISTORY_GAP_MIN = 65     # 即時抓取約每 30 分鐘一次，趨勢只需約每小時一筆：新資料與前前一筆相隔不到這麼久時改寫最後一筆，檔案不會跟著變大

# 中央氣象署 自動氣象站觀測(含風速 WindSpeed m/s)。需免費 API 授權碼(環境變數 CWA_API_KEY)。
# 誠實聲明：測站在陸上/沿海，風場多在外海(離岸 35–60 km 者尤其)，此處只能取「最近測站」風速
# 當『沿海參考值』，非風機輪轂高度(100m+)實際風速；前端須明確標示為參考。
CWA_WIND_URL = "https://opendata.cwa.gov.tw/api/v1/rest/datastore/O-A0001-001"

# 各風場座標(與前端 assets/js/live.js 的 FARMS 一致)，供在後端配對最近測站，避免把數百測站塞進 JSON。
FARM_COORDS = {
    "guanyuan": (25.03, 121.07), "taichungport": (24.29, 120.53), "wanggong": (23.99, 120.31),
    "changgong": (24.13, 120.45), "yunmai": (23.79, 120.24), "sihu": (23.64, 120.22),
    "tpc-other-on": (24.80, 120.90), "dapeng": (24.52, 120.72), "luwei": (24.05, 120.43),
    "guanwei": (25.00, 121.04), "zhongwei": (24.35, 120.57), "chuangwei": (24.20, 120.50),
    "xinyuan": (23.76, 120.35), "changpin": (24.00, 120.40), "ppa-other-on": (24.40, 120.60),
    "offshore1": (24.10, 120.30), "offshore2": (24.15, 120.19), "formosa1": (24.71, 120.85),
    "formosa2": (24.78, 120.73), "wo1": (24.01, 120.05), "wo2": (24.03, 120.00),
    "wo4": (23.96, 119.93), "wonan": (23.93, 119.97), "fang1": (24.09, 120.16),
    "fang2": (24.06, 120.12), "yunhu": (23.87, 120.13), "yunxi": (23.82, 120.07),
    "zhongneng": (24.12, 120.21), "longA": (23.90, 119.90), "longB": (23.88, 119.87),
    "longC": (23.86, 119.84),
}
TZ = dt.timezone(dt.timedelta(hours=8))  # 台北時間

# 台電 genary「機組名稱」→ 前端 farm_id 的精確對應(與前端 31 機組 1:1)。
# 採完全比對優先、再退化為包含比對。名稱以實際 genary.json 為準，若官方改名於此調整。
NAME_MAP_EXACT = {
    # 陸域 · 台電自有
    "觀園": "guanyuan", "台中港": "taichungport", "王功": "wanggong",
    "彰工": "changgong", "雲麥": "yunmai", "四湖": "sihu", "其它台電自有": "tpc-other-on",
    "中港": "taichungport",   # 歷史資料集 37331 對台中港的簡名(2026-07 實測)
    # 陸域 · 購電
    "苗栗大鵬": "dapeng", "鹿威彰濱": "luwei", "觀威觀音&桃威新屋": "guanwei",
    "中威大安": "zhongwei", "創維風": "chuangwei", "新源崙背": "xinyuan",
    "彰品風": "changpin", "其它購電風力": "ppa-other-on",
    # 離岸 · 台電自有
    "離岸一期": "offshore1", "離岸二期": "offshore2",
    # 離岸 · 購電
    "海洋竹南": "formosa1", "海能風": "formosa2",
    "沃一風": "wo1", "沃二風": "wo2", "沃四風": "wo4", "沃南風": "wonan",
    "芳一風": "fang1", "芳二風": "fang2", "允湖": "yunhu", "允西": "yunxi",
    "中能風": "zhongneng", "龍A風": "longA", "龍B風": "longB",
    "龍三風": "longC",   # 2026-11-13 起台電即時資料出現「龍三風（註10）」
}

HEADERS = {  # 帶 UA，避免被當成爬蟲擋掉
    "User-Agent": "Mozilla/5.0 (compatible; WindWatch/1.0; +https://doflab.cc)",
    "Accept": "application/json,text/plain,*/*",
}

# www.taipower.com.tw 在 CloudFront 後面。2026-12-04 從美國 AWS（維吉尼亞）用這組標頭打 genary.json
# 與網站首頁仍是 403「Request blocked」（POP IAD12），所以標頭不是那次封鎖的原因；
# 這個網域仍帶瀏覽器標頭：若只擋自報身分的爬蟲就過得了，擋 IP 時也不會更糟。
BROWSER_HEADERS = {
    "User-Agent": ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                   "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"),
    "Accept": "application/json,text/plain,*/*",
    "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
    "Referer": "https://www.taipower.com.tw/d006/loadGraph/loadGraph/load_briefing3.html",
}

# 電力供需來源與 genary 備用端點同一個網域，沿用瀏覽器標頭（Accept 多接受 CSV）。
GRID_HEADERS = dict(BROWSER_HEADERS, Accept="text/csv,application/json,text/plain,*/*")

# 政府資料開放平臺資料集 8931。metadata 在 Cloudflare 上，海外雲端抓得到，用來跟著官方下載網址走
# （2026-12-04 查到的網址仍是 GENARY_URL，品質檢查時間 2026-12-01 08:51:07）。
GENARY_DATASET_ID = "8931"
GENARY_META_APIS = [
    f"https://data.gov.tw/api/v2/rest/dataset/{GENARY_DATASET_ID}",
    f"https://data.nat.gov.tw/api/v2/rest/dataset/{GENARY_DATASET_ID}",
]

# 成功時 1–2 秒就回來。2026-11-27 09:30 UTC 起，GitHub 代管 runner（Azure）與美國 AWS 都能完成 TLS，
# 之後這個主機一個位元組都不回（讀取逾時，跟 User-Agent、HTTP/1.1、HTTP/2 無關）。讀取不要空等太久。
CONNECT_TIMEOUT = 8
READ_TIMEOUT = 12
PRIMARY_TRIES = 3
# 資料時間比現在早過這麼久，或比檔案裡已有的還舊，都不寫入：不把舊快照的 updated 改成現在。
STALE_AFTER = dt.timedelta(hours=3)


def strip_html(s: str) -> str:
    return re.sub(r"<[^>]+>", "", s or "").strip()


def to_float(s):
    """把 '5.2' / 'N/A' / '-' / '1,234.5' / '3850.0(6.244%)' 安全轉為 float 或 None。"""
    if s is None:
        return None
    t = str(s).replace(",", "").strip()
    t = re.sub(r"\(.*?\)", "", t).strip()   # 去除小計列的 (6.244%) 之類括號
    if t in ("", "N/A", "-", "--", "NA"):
        return None
    try:
        return float(t)
    except ValueError:
        return None


def clean_name(s: str) -> str:
    """去除機組名稱的 (註X) 後綴，如 '彰品風(註10)' → '彰品風'。"""
    return re.sub(r"\(註\d+\)", "", strip_html(s or "")).strip()


def headers_for(url):
    """www.taipower.com.tw 用瀏覽器標頭；開放資料主機用帶聯絡方式的 UA。"""
    return BROWSER_HEADERS if "www.taipower.com.tw" in (url or "") else HEADERS


def fetch_genary(url=GENARY_URL, timeout=(CONNECT_TIMEOUT, READ_TIMEOUT)) -> dict:
    r = requests.get(url, headers=headers_for(url), timeout=timeout)
    r.raise_for_status()
    # 台電偶爾回傳 BOM / 非標準編碼，這裡保險處理
    r.encoding = r.apparent_encoding or "utf-8"
    return json.loads(r.text.lstrip("\ufeff"))


def attempt_plan(urls):
    """去重後排程：開放資料網址試 PRIMARY_TRIES 次，www.taipower.com.tw 只試一次（403 是立刻回來的）。"""
    ordered, plan = [], []
    for u in urls:
        if u and u not in ordered:
            ordered.append(u)
    for u in ordered:
        plan.extend([u] * (1 if "www.taipower.com.tw" in u else PRIMARY_TRIES))
    return plan


def catalog_genary_urls():
    """資料集 8931 的下載網址。metadata 失敗時回空清單，呼叫端仍用寫死的兩個網址。"""
    for api in GENARY_META_APIS:
        try:
            r = requests.get(api, headers=HEADERS, timeout=(CONNECT_TIMEOUT, 15))
            r.raise_for_status()
            dists = (r.json().get("result") or {}).get("distribution") or []
            urls = []
            for d in dists:
                u = d.get("resourceDownloadUrl") or d.get("resourceAccessUrl")
                if u and u not in urls:
                    urls.append(u)
            if urls:
                print(f"[INFO] 資料集 {GENARY_DATASET_ID} 下載網址：{urls}", file=sys.stderr)
                return urls
        except Exception as e:
            print(f"[WARN] 資料集 {GENARY_DATASET_ID} metadata 失敗 {api}：{e}", file=sys.stderr)
    return []


def load_genary():
    """試目錄上的網址，再試寫死的開放資料端點，最後才試 CloudFront 上的 genary.json。
    拿不到就回 None：呼叫端不得改寫 wind_realtime.json。"""
    urls = attempt_plan(catalog_genary_urls() + [GENARY_URL, GENARY_URL_ALT])
    blocked = set()
    n = 0
    for i, url in enumerate(urls):
        if url in blocked:
            continue
        n += 1
        try:
            data = fetch_genary(url)
            print(f"[OK] 取得 {url}", file=sys.stderr)
            return data
        except requests.HTTPError as e:
            code = e.response.status_code if e.response is not None else None
            print(f"[WARN] 取得失敗（第 {n} 次）{url}：HTTP {code}", file=sys.stderr)
            if code in (401, 403, 404):
                blocked.add(url)
                continue
        except Exception as e:
            print(f"[WARN] 取得失敗（第 {n} 次）{url}：{e}", file=sys.stderr)
        if any(u == url for u in urls[i + 1:]) and url not in blocked:
            time.sleep(min(2 * n, 8))
    return None


def parse_source_time(s):
    """台電資料時間 → 台北時區。沒有時區的字串當成台北時間。認不出回 None。"""
    if not s:
        return None
    text = str(s).strip().replace("/", "-")
    if " " in text and "T" not in text:
        text = text.replace(" ", "T", 1)
    try:
        parsed = dt.datetime.fromisoformat(text)
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=TZ)
    return parsed.astimezone(TZ)


def snapshot_decision(new_src, old_src, now):
    """('write'|'skip'|'fail', 說明)。

    write：這份比檔案新（或沒有舊檔），而且資料時間在 STALE_AFTER 以內。
    skip：資料時間與檔案相同且仍算新（同一個 10 分鐘快照）。不重寫，避免把 updated 撥到現在。
    fail：沒有資料時間、比檔案舊、舊超過 STALE_AFTER，或比本機時鐘超前 10 分鐘以上。不寫檔。
    """
    new = parse_source_time(new_src)
    if new is None:
        return "fail", f"來源沒有可辨識的資料時間（{new_src!r}），不寫入"
    age = now - new
    if age > STALE_AFTER:
        return "fail", f"資料時間 {new_src} 比現在早 {age}，超過 {STALE_AFTER}，不把舊快照寫成新資料"
    if age < dt.timedelta(minutes=-10):
        return "fail", f"資料時間 {new_src} 比本機時鐘超前，不寫入"
    old = parse_source_time(old_src) if old_src else None
    if old is not None and new < old:
        return "fail", f"資料時間 {new_src} 比檔案裡的 {old_src} 舊，不寫入"
    if old is not None and new == old:
        return "skip", f"資料時間仍是 {new_src}，與檔案相同，不重寫"
    return "write", ""


def existing_source_time(path=None):
    """讀現有 wind_realtime.json 的資料時間。path 在呼叫時才取 OUTPUT，避免預設參數綁死舊路徑。"""
    path = OUTPUT if path is None else path
    try:
        return json.loads(path.read_text(encoding="utf-8")).get("source_time")
    except (OSError, ValueError):
        return None


def genary_cols(row):
    """genary.json 一列 → (機組名稱, 裝置容量, 淨發電量)；小計列回傳 None。
    舊版 6 欄 [能源別, 名稱, 容量, 出力, 比, 備註]；新版多一欄分組 [能源別, 分組, 名稱, 容量, 出力, 比, 備註]。
    第 3 欄(row[2])是文字而不是數字(或「-」)時就是新版。任何文字欄含小計／合計／總計都略過，避免把小計當成機組重複相加。
    genary.json row → (unit name, capacity, output), None for subtotal rows. The newer layout inserts a group column after the
    energy type; it is recognised by a third column that is text rather than a number or "-"."""
    texts = [clean_name(str(c)) for c in row[:3]]
    if any(x in t for t in texts for x in ("小計", "合計", "總計")):
        return None
    third = strip_html(str(row[2])).strip()
    if len(row) >= 7 and third not in ("", "-") and to_float(third) is None:
        return str(row[2]), to_float(row[3]), to_float(row[4])
    return str(row[1]), to_float(row[2]), to_float(row[3])


def parse_wind(data: dict):
    """
    從台電資料取出風力(Wind)機組，同時支援兩種格式：

    A) opendata 物件陣列(預設端點)：每列為 dict，鍵為中文
       {"機組類型":"風力","機組名稱":"沃四風(註10)",
        "裝置容量(MW)":"-","淨發電量(MW)":"374.2", ...}

    B) genary.json 位置陣列：每列為 list
       舊版 [能源別(含<img>), 機組名稱, 裝置容量, 淨發電量, 百分比, 備註]
       新版（2026-11 起見到）多一欄分組：[能源別, 分組(例「陸域風力台電自有(註13)」), 機組名稱, 裝置容量, 淨發電量, 百分比, 備註]
       ——舊程式把分組當名稱、把裝置容量當出力（11-04 18:20、11-13 14:50 兩次全台風電記成 8,374 MW），見 genary_cols()。

    回傳 (wind_units, total)；wind_units 內含原始名稱(raw_name)與去註名稱(name)。
    """
    rows = data.get("aaData") or data.get("data") or []
    wind_units, total = [], 0.0

    for row in rows:
        if isinstance(row, dict):                       # A) opendata 格式
            etype = strip_html(str(row.get("機組類型", "")))
            raw = str(row.get("機組名稱", ""))
            cap = to_float(row.get("裝置容量(MW)"))
            out = to_float(row.get("淨發電量(MW)"))
        elif isinstance(row, (list, tuple)) and len(row) >= 4:  # B) genary 格式
            cols = genary_cols(row)
            if cols is None:
                continue
            etype = strip_html(str(row[0]))
            raw, cap, out = cols
        else:
            continue

        if ("風力" not in etype) and ("wind" not in etype.lower()):
            continue

        name = clean_name(raw)
        if any(x in name for x in ("小計", "合計", "總計")):
            continue
        if out is None:           # 無淨發電值的列略過(不影響 total)
            continue

        wind_units.append({
            "name": name,                 # 去註後名稱(供對應)
            "raw_name": strip_html(raw),   # 原始名稱(保留 (註X) 供顯示)
            "capacity": cap,               # 註10 機組為 None
            "output": round(out, 2),
        })
        total += out

    return wind_units, round(total, 2)


def parse_system_total(data):
    """全系統即時淨發電量(MW)：加總所有機組列(排除 小計/合計/總計)，含各能源別。
    供前端計算「風電佔全國發電比例」。抽蓄水力為負(抽水)亦照實加總，得到系統淨輸出。"""
    rows = data.get("aaData") or data.get("data") or []
    total = 0.0
    for row in rows:
        if isinstance(row, dict):
            raw = str(row.get("機組名稱", ""))
            out = to_float(row.get("淨發電量(MW)"))
        elif isinstance(row, (list, tuple)) and len(row) >= 4:
            cols = genary_cols(row)
            if cols is None:
                continue
            raw, _cap, out = cols
        else:
            continue
        name = clean_name(raw)
        if any(x in name for x in ("小計", "合計", "總計")) or out is None:
            continue
        total += out
    return round(total, 2)


# 電力供需即時報表：各欄位候選鍵名(頭一次抓取前無法確認官方實際欄名，
# 故做寬容比對；完全比對優先，找不到再用「關鍵字包含」比對)。
GRID_TIME_KEYS = ("時間", "日期時間", "日期", "Date", "DateTime", "datetime", "Time")
GRID_LOAD_KEYS = ("尖峰負載(MW)", "瞬時尖峰負載(MW)", "即時尖峰負載(MW)",
                   "尖峰負載(萬瓩)", "瞬時尖峰負載(萬瓩)", "即時尖峰負載(萬瓩)")
GRID_SUPPLY_KEYS = ("淨尖峰供電能力(MW)", "系統運轉淨尖峰供電能力(MW)",
                     "淨尖峰供電能力(萬瓩)", "系統運轉淨尖峰供電能力(萬瓩)")
GRID_RESERVE_KEYS = ("備轉容量(MW)", "瞬時備轉容量(MW)", "備轉容量(萬瓩)", "瞬時備轉容量(萬瓩)")
GRID_PCT_KEYS = ("備轉容量率(%)", "瞬時備轉容量率(%)", "備轉容量率")
GRID_STATUS_KEYS = ("燈號", "供電燈號", "備轉容量率燈號", "狀態", "供電狀況")
# 「關鍵字包含」比對用(官方欄名若含註解/單位變化，用子字串防呆)
GRID_LOAD_HINTS, GRID_SUPPLY_HINTS, GRID_RESERVE_HINTS, GRID_PCT_HINTS = \
    "尖峰負載", "供電能力", "備轉容量", "備轉容量率"


def _grid_fmt_date(s):
    """把常見日期格式正規化成 YYYY-MM-DD(供顯示、也供跨列比較新舊)；無法辨識則原樣傳回。"""
    s = (s or "").strip()
    if re.fullmatch(r"\d{8}", s):          # 如 "20260531"
        return f"{s[:4]}-{s[4:6]}-{s[6:]}"
    return s


def _grid_find_key(row, exact_keys, hint=None):
    for k in exact_keys:
        if k in row:
            return k
    if hint:
        for k in row:
            if hint in k and ("率" in hint) == ("率" in k):   # 避免「備轉容量」誤配到「備轉容量率」
                return k
    return None


def _grid_num_mw(row, key):
    """依欄名單位字樣換算為 MW；欄名無單位標示時，用台灣系統尖峰負載量級
    (約 3~5 萬瓩 ≈ 30,000~50,000 MW)判斷是否為「萬瓩」，量級不明則不猜、回傳 None。"""
    if key is None:
        return None
    v = to_float(row.get(key))
    if v is None:
        return None
    if "萬瓩" in key:
        return round(v * 10, 1)
    if "MW" in key.upper():
        return round(v, 1)
    if 1000 <= v <= 8000:      # 疑似萬瓩(未標示單位)
        return round(v * 10, 1)
    if 8000 < v <= 60000:      # 疑似已是 MW
        return round(v, 1)
    return None


def parse_grid_row(row: dict, granularity="intraday"):
    """解析電力供需即時報表的一列，回傳 dict 或 None(欄位無法辨識時)。
    granularity 標明資料頻率("intraday"=即時來源／"daily"=每日備援來源)，
    前端據此誠實顯示「即時」或「截至某日」，不假裝備援資料也是即時。"""
    time_key = _grid_find_key(row, GRID_TIME_KEYS)
    load_key = _grid_find_key(row, GRID_LOAD_KEYS, GRID_LOAD_HINTS)
    supply_key = _grid_find_key(row, GRID_SUPPLY_KEYS, GRID_SUPPLY_HINTS)
    reserve_key = _grid_find_key(row, GRID_RESERVE_KEYS, GRID_RESERVE_HINTS)
    pct_key = _grid_find_key(row, GRID_PCT_KEYS, GRID_PCT_HINTS)
    status_key = _grid_find_key(row, GRID_STATUS_KEYS)

    peak_load = _grid_num_mw(row, load_key)
    supply_cap = _grid_num_mw(row, supply_key)
    reserve_mw = _grid_num_mw(row, reserve_key)
    reserve_pct = to_float(row.get(pct_key)) if pct_key else None
    if reserve_pct is None and peak_load and supply_cap:   # 官方無直接給%時，自行算(標明為推算)
        reserve_pct = round((supply_cap - peak_load) / peak_load * 100, 2) if peak_load > 0 else None

    if peak_load is None and supply_cap is None and reserve_mw is None and reserve_pct is None:
        return None   # 一個能用的欄位都沒有 → 拒用，讓呼叫端印出實際欄位供校準

    return {
        "granularity": granularity,
        "source_time": _grid_fmt_date(strip_html(str(row.get(time_key, "")))) if time_key else None,
        "peak_load_mw": peak_load,
        "supply_capacity_mw": supply_cap,
        "reserve_mw": reserve_mw,
        "reserve_pct": reserve_pct,
        "status_text": strip_html(str(row.get(status_key, ""))).strip() or None if status_key else None,
    }


def _grid_rows_from_text(text):
    """把回應內文解析成 list[dict]；支援 CSV 與 JSON(物件陣列/常見包裹鍵)。"""
    rows = list(csv.DictReader(io.StringIO(text)))
    if rows:
        return rows
    try:
        data = json.loads(text)
        rows = data if isinstance(data, list) else (data.get("data") or data.get("records") or [])
        return [r for r in rows if isinstance(r, dict)]
    except json.JSONDecodeError:
        return []


def _fetch_grid_primary():
    """主要來源：台電原始網頁即時資料。回傳 dict 或 None。"""
    try:
        r = requests.get(GRID_URL, headers=GRID_HEADERS, timeout=20)
        r.raise_for_status()
        r.encoding = r.apparent_encoding or "utf-8"
        text = r.text.lstrip("﻿")
    except Exception as e:
        print(f"[WARN] 電力供需(即時)來源無法取得 {GRID_URL}：{e}", file=sys.stderr)
        return None

    rows = _grid_rows_from_text(text)
    if not rows:
        print(f"[WARN] 電力供需(即時)來源無可解析列（回應前 200 字：{text[:200]!r}）", file=sys.stderr)
        return None

    parsed = parse_grid_row(rows[-1], granularity="intraday")
    if parsed is None:
        print(f"[WARN] 電力供需(即時)欄位無法辨識（實際欄位：{sorted(rows[-1].keys())}）", file=sys.stderr)
        return None
    print(f"[OK] 電力供需(即時)：{parsed}", file=sys.stderr)
    return parsed


def _pick_latest_daily_row(rows):
    """從每日備援資料找出「日期最新」的一列並解析；不假設檔案已按時間排序
    (欄位鍵只用第一列解析一次，避免逐列重複掃描欄名)。"""
    if not rows:
        return None
    time_key = _grid_find_key(rows[0], GRID_TIME_KEYS)
    if time_key is None:
        return parse_grid_row(rows[-1], granularity="daily")   # 無時間欄可比較，退化取最後一列
    best_row, best_date = None, ""
    for row in rows:
        d = _grid_fmt_date(strip_html(str(row.get(time_key, ""))))
        if d and d > best_date:
            best_date, best_row = d, row
    return parse_grid_row(best_row or rows[-1], granularity="daily")


_GRID_DAILY_ROWS = None    # 這次執行已下載的 19995 全部每日列(給每日存檔用，免得再下載一次)


def _fetch_grid_daily_rows():
    """下載政府開放資料平臺「過去電力供需資訊」(19995，每日一筆)的全部列；回傳 (網址, list[dict]) 或 (None, [])。
    透過 metadata API 動態解析實際資源網址(手法與 backfill_history.py 的 37331 回填相同)。"""
    global _GRID_DAILY_ROWS
    urls = []
    for api in GRID_FALLBACK_META_APIS:
        try:
            r = requests.get(api, headers=HEADERS, timeout=25)
            r.raise_for_status()
            meta = r.json()
            dists = (meta.get("result") or meta).get("distribution") or []
            for d in dists:
                u = d.get("resourceDownloadUrl") or d.get("resourceAccessUrl")
                if u:
                    urls.append(u)
            if urls:
                break
        except Exception as e:
            print(f"[WARN] 電力供需(備援)metadata API 失敗 {api}：{e}", file=sys.stderr)

    for url in urls:
        try:
            r = requests.get(url, headers=HEADERS, timeout=30)
            r.raise_for_status()
            r.encoding = r.apparent_encoding or "utf-8"
            rows = _grid_rows_from_text(r.text.lstrip("\ufeff"))
            if rows:
                _GRID_DAILY_ROWS = rows
                return url, rows
        except Exception as e:
            print(f"[WARN] 電力供需(備援)來源不可用 {url}：{e}", file=sys.stderr)
    return None, []


def _fetch_grid_fallback():
    """備援來源：政府開放資料平臺「過去電力供需資訊」(每日一筆，非即時)，取日期最新的一列。"""
    url, rows = _fetch_grid_daily_rows()
    if not rows:
        return None
    parsed = _pick_latest_daily_row(rows)
    if parsed:
        print(f"[OK] 電力供需(每日備援) {url}：共 {len(rows)} 列，取最新 {parsed}", file=sys.stderr)
        return parsed
    print(f"[WARN] 電力供需(備援)欄位無法辨識 {url}（實際欄位：{sorted(rows[-1].keys())}）", file=sys.stderr)
    return None


GRID_WIND_KEYS = ("風力發電(萬瓩)", "風力發電(MW)", "風力(萬瓩)")


def grid_daily_rows(rows):
    """19995 的每日列 → {"YYYY-MM-DD": [淨尖峰供電能力, 尖峰負載, 備轉容量, 備轉容量率 %, 風力發電]}（前三項與風力都是 MW）。
    風力發電欄是當天尖峰那一小時的平均出力（台電 2025-11-14 在資料集頁面的回覆）。
    日期、尖峰負載或備轉容量率讀不出來的列不收；風力欄沒有值時寫 None，不補 0。
    Rows of dataset 19995 → {date: [net peak supply capacity, peak load, operating reserve, reserve %, wind]} (MW except the %).
    Rows without a date, a peak load or a reserve percentage are left out; a missing wind value stays None, never 0."""
    if not rows:
        return {}
    k_time = _grid_find_key(rows[0], GRID_TIME_KEYS)
    k_load = _grid_find_key(rows[0], GRID_LOAD_KEYS, GRID_LOAD_HINTS)
    k_sup = _grid_find_key(rows[0], GRID_SUPPLY_KEYS, GRID_SUPPLY_HINTS)
    k_res = _grid_find_key(rows[0], GRID_RESERVE_KEYS, GRID_RESERVE_HINTS)
    k_pct = _grid_find_key(rows[0], GRID_PCT_KEYS, GRID_PCT_HINTS)
    k_wind = _grid_find_key(rows[0], GRID_WIND_KEYS)
    if not (k_time and k_load and k_pct):
        return {}
    out = {}
    for row in rows:
        d = _grid_fmt_date(strip_html(str(row.get(k_time, ""))))
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", d or ""):
            continue
        load, pct = _grid_num_mw(row, k_load), to_float(row.get(k_pct))
        if load is None or pct is None:
            continue
        out[d] = [_grid_num_mw(row, k_sup), load, _grid_num_mw(row, k_res), pct, _grid_num_mw(row, k_wind)]
    return out


def load_grid_daily(path=None):
    try:
        return json.loads((path or GRID_DAILY).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {"days": {}}


def update_grid_daily(rows, path=None, now=None):
    """把這次下載到的每日列併進存檔：來源有的日子以來源為準(台電會更正)，來源已經拿掉的較早日子留著。
    內容沒變就不寫檔(排程每半小時跑一次，不能每次都產生 commit)。回傳新增或更動的天數。
    Merge the downloaded rows into the archive: the source wins for days it still lists, earlier days it has dropped stay.
    Nothing is written when nothing changed. Returns the number of days added or changed."""
    path = path or GRID_DAILY
    fresh = grid_daily_rows(rows)
    if not fresh:
        return 0
    store = load_grid_daily(path)
    days = store.get("days") or {}
    changed = sum(1 for d, v in fresh.items() if days.get(d) != v)
    if not changed:
        return 0
    days.update(fresh)
    keys = sorted(days)
    meta = {
        "source": "台灣電力公司「過去電力供需資訊」（政府資料開放平臺資料集 19995）",
        "source_en": "Taiwan Power Company, “Past power supply and demand information” (data.gov.tw dataset 19995)",
        "url": "https://data.gov.tw/dataset/19995",
        "license": "政府資料開放授權條款－第1版",
        "license_en": "Open Government Data License, version 1.0 (Taiwan)",
        "fields": ["date", "supply_capacity_mw", "peak_load_mw", "reserve_mw", "reserve_pct", "wind_mw"],
        "method": "One row per day from the dataset's CSV, converted from 萬瓩 (10 MW) to MW: net peak supply capacity, peak load, "
                  "operating reserve, operating reserve percentage and the dataset's wind column (風力發電): the average output in the hour of the "
                  "day's peak, per Taipower's reply of 14 Nov 2025 on the dataset page (各機組發電資訊為該日尖峰時之小時平均出力); the peak load is "
                  "the instantaneous system peak. The source lists the previous "
                  "year and the current year up to its latest day; taipower_wind_scraper.py merges every download, so earlier days stay "
                  "after the source drops them and corrected days follow the source. Daily official figures, not live.",
        "first": keys[0], "last": keys[-1],
        "updated": (now or dt.datetime.now(TZ)).isoformat(timespec="seconds"),
    }
    lines = ['{"meta":' + json.dumps(meta, ensure_ascii=False) + ',', '"days":{']
    for i, k in enumerate(keys):
        row = [int(v) if isinstance(v, float) and v.is_integer() else v for v in days[k]]     # 整數 MW 不寫 .0，檔案小一點
        lines.append(json.dumps(k) + ':' + json.dumps(row, separators=(",", ":")) + (',' if i < len(keys) - 1 else ''))
    lines.append('}}')
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text('\n'.join(lines) + '\n', encoding="utf-8")
    return changed


def grid_daily_due(now):
    """即時來源讀得到時(self-hosted runner)，每日存檔另外下載的時段：每 6 小時的前半小時，約一天 4 次。
    When the live source works (self-hosted runner) the daily file is fetched separately, in the first half hour of every sixth hour."""
    return now.hour % 6 == 0 and now.minute < 30


def fetch_grid_status():
    """依序嘗試即時來源→每日備援。任何失敗都回 None(不寫入猜測值)。"""
    return _fetch_grid_primary() or _fetch_grid_fallback()


def unit_key(name):
    """台電機組名稱 → 本站併網點代碼(與 map_to_farms 同一套對應)；對不到的保留原名，前綴 u:，不臆測。"""
    fid = NAME_MAP_EXACT.get(name)
    if fid is None:
        for k, v in NAME_MAP_EXACT.items():
            if k in name:
                fid = v
                break
    return fid or "u:" + name


# 2026-11-04 18:20 與 11-13 14:50 從 genary.json 新版格式讀錯的兩次取樣：只有這四個分組名稱、出力其實是裝置容量。
# The two samples misread from the newer genary.json layout: only these group names, with capacities read as output.
BOGUS_KEYS = ("u:陸域風力台電自有", "u:陸域風力購電", "u:離岸風力台電自有", "u:離岸風力購電")


def sanitize_farm_daily(store):
    """移除讀錯的取樣：刪掉 BOGUS_KEYS，若當天的最高出力 mx 就是那次取樣(數值等於這些列相加)，連同時間點與 mx 一起刪，
    之後 build_farm_daily.py --remax 會從 git 歷史(已有防呆)重算 mx。可重複執行。回傳刪掉的天數。
    Drop the misread samples: remove BOGUS_KEYS and, when the day's mx is that sample (equal to their sum), its time slot and mx too;
    build_farm_daily.py --remax then recomputes mx from the git history. Idempotent; returns the number of days cleaned."""
    n = 0
    for d in store.get("days", {}).values():
        bad = {k: d["u"].pop(k) for k in BOGUS_KEYS if k in d.get("u", {})}
        if not bad:
            continue
        n += 1
        tot = sum(v[1] / v[0] for v in bad.values() if v[0])
        mx = d.get("mx")
        if mx and abs(mx[0] - tot) < 0.5:
            if mx[1] in d["t"]:
                d["t"].remove(mx[1])
            del d["mx"]
    if n:
        for k in BOGUS_KEYS:
            store.get("names", {}).pop(k, None)
    return n


def load_farm_daily(path=FARM_DAILY):
    try:
        store = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {"days": {}, "names": {}}
    sanitize_farm_daily(store)
    return store


def add_daily_sample(store, wind_units, source_time, remax=False):
    """把一次快照加進每日累積。同一台電資料時間(source_time)只算一次；回傳是否有加入。

    每個併網點每天一列 [取樣數, 出力加總 MW, 有裝置容量的取樣數, 其出力加總 MW, 其裝置容量加總 MW]：
    平均出力＝出力加總÷取樣數；容量因數＝有裝置容量時的出力加總÷裝置容量加總(試運轉、未列裝置容量的時段不計)。
    另記當天全台(所有併網點相加)出力最高的一次取樣 mx = [MW, "HH:MM"](首頁「今天的風」用來判斷是否創下本站取樣以來的新高)。
    remax=True 時，已經記過的資料時間也拿來更新 mx(回補 2026-10-26 以前沒有 mx 的日子用)。"""
    try:
        t = dt.datetime.fromisoformat(str(source_time).strip())
    except ValueError:
        return False
    if t.tzinfo:
        t = t.astimezone(TZ).replace(tzinfo=None)
    day, slot = t.strftime("%Y-%m-%d"), t.strftime("%H:%M")
    d = store.setdefault("days", {}).setdefault(day, {"t": [], "u": {}})
    if slot in d["t"]:
        if remax:
            _note_daily_max(d, wind_units, slot)
        return False
    agg = {}
    for u in wind_units or []:
        if u.get("output") is None or not u.get("name"):
            continue
        k = unit_key(u["name"])
        store.setdefault("names", {})[k] = u.get("raw_name") or u["name"]
        a = agg.setdefault(k, [0.0, 0.0, True])
        a[0] += u["output"]
        if u.get("capacity") is None:
            a[2] = False
        else:
            a[1] += u["capacity"]
    if not agg or all(k.startswith("u:") for k in agg):
        return False              # 一座都對不到的快照不記（格式改變時的錯誤資料）· skip snapshots in which nothing maps
    for k, (out, cap, known) in agg.items():
        r = d["u"].setdefault(k, [0, 0.0, 0, 0.0, 0.0])
        r[0] += 1
        r[1] = round(r[1] + out, 2)
        if known and cap > 0:
            r[2] += 1
            r[3] = round(r[3] + out, 2)
            r[4] = round(r[4] + cap, 2)
    d["t"] = sorted(d["t"] + [slot])
    _note_daily_max(d, wind_units, slot)
    return True


def _note_daily_max(d, wind_units, slot):
    """全台出力(所有有出力值的併網點相加)高於當天記過的最高值時，記成 d["mx"] = [MW, "HH:MM"]。"""
    tot = round(sum(u["output"] for u in wind_units or [] if u.get("output") is not None and u.get("name")), 1)
    if "mx" not in d or tot > d["mx"][0]:
        d["mx"] = [tot, slot]


def save_farm_daily(store, path=FARM_DAILY):
    """一天一行，diff 好讀；meta 說明欄位與口徑。"""
    store["meta"] = {
        "source": "Taiwan Power Company real-time generation by unit (data.gov.tw dataset 8931, genary opendata), sampled by taipower_wind_scraper.py",
        "license": "Open Government Data License, version 1.0 (Taiwan)",
        "method": "Each scrape (about every 30 minutes; about every 2 hours before 22 Oct 2026) adds Taipower's instantaneous net output of every wind unit to its Taipei date; "
                  "a data time (source_time) is counted once. u[key] = [samples, sum of output MW, samples with listed capacity, "
                  "sum of output MW in those samples, sum of listed capacity MW in those samples]. Average output = sum/samples; "
                  "capacity factor = output sum / capacity sum over samples with a listed capacity (units in testing, listed as '-', are excluded). "
                  "mx = [MW, 'HH:MM'] is the day's highest sampled total (all units; recorded from 26 Oct 2026, earlier days only where backfilled). "
                  "Sampled instantaneous values, not official energy statistics.",
        "keys": "Unit keys follow NAME_MAP_EXACT in taipower_wind_scraper.py (same as wind_realtime.json farms); 'u:<name>' = not mapped yet. "
                "names = the latest Taipower name of each key.",
        "updated": dt.datetime.now(TZ).isoformat(timespec="seconds"),
    }
    days = store.get("days", {})
    lines = ['{"meta":' + json.dumps(store["meta"], ensure_ascii=False) + ',',
             '"names":' + json.dumps(dict(sorted(store.get("names", {}).items())), ensure_ascii=False) + ',',
             '"days":{']
    keys = sorted(days)
    for i, k in enumerate(keys):
        lines.append(json.dumps(k) + ':' + json.dumps(days[k], ensure_ascii=False, separators=(",", ":")) + (',' if i < len(keys) - 1 else ''))
    lines.append('}}')
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text('\n'.join(lines) + '\n', encoding="utf-8")


def map_to_farms(wind_units):
    """名稱明確對應者才填入(完全比對優先，再退化包含比對)；其餘不臆測。"""
    farms = {}
    for u in wind_units:
        name = u["name"]
        fid = NAME_MAP_EXACT.get(name)
        if fid is None:  # 退化：包含比對(處理官方在名稱前後加註的情況)
            for k, v in NAME_MAP_EXACT.items():
                if k in name:
                    fid = v
                    break
        if fid:
            farms[fid] = round(farms.get(fid, 0.0) + u["output"], 2)
    return farms


def _coord_wgs84(geo):
    """從 CWA GeoInfo.Coordinates 取 WGS84 經緯度；退化取第一組。"""
    cs = (geo or {}).get("Coordinates", []) or []
    for c in cs:
        if c.get("CoordinateName") == "WGS84":
            return to_float(c.get("StationLatitude")), to_float(c.get("StationLongitude"))
    if cs:
        return to_float(cs[0].get("StationLatitude")), to_float(cs[0].get("StationLongitude"))
    return None, None


def fetch_cwa_stations(key):
    """抓中央氣象署自動氣象站觀測，回傳 [{name, lat, lon, mps}]（僅保留有效風速）。
    兼容新版(records.Station[].WeatherElement.WindSpeed)與舊版(location/weatherElement)。"""
    r = requests.get(CWA_WIND_URL, params={"Authorization": key, "format": "JSON"},
                     headers=HEADERS, timeout=25)
    r.raise_for_status()
    data = r.json()
    rec = data.get("records") or {}
    out = []
    for s in rec.get("Station", []) or []:                 # 新版 v1 結構
        lat, lon = _coord_wgs84(s.get("GeoInfo"))
        mps = to_float((s.get("WeatherElement") or {}).get("WindSpeed"))
        if lat is None or lon is None or mps is None or mps < 0:  # CWA 無效值常為 -99/-990
            continue
        out.append({"name": strip_html(str(s.get("StationName", ""))), "lat": lat, "lon": lon, "mps": mps})
    if not out:                                            # 退化：舊版 location 結構
        for s in rec.get("location", []) or []:
            lat, lon = to_float(s.get("lat")), to_float(s.get("lon"))
            mps = None
            for el in s.get("weatherElement", []) or []:
                if el.get("elementName") in ("WDSD", "WindSpeed"):
                    mps = to_float(el.get("elementValue"))
            if lat is None or lon is None or mps is None or mps < 0:
                continue
            out.append({"name": strip_html(str(s.get("locationName", ""))), "lat": lat, "lon": lon, "mps": mps})
    return out


def _haversine_km(alat, alon, blat, blon):
    R = 6371.0
    p1, p2 = math.radians(alat), math.radians(blat)
    dp, dl = math.radians(blat - alat), math.radians(blon - alon)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))


def build_farm_wind(stations):
    """每座風場配對最近測站，回傳 {farm_id: {mps, station, km}}。"""
    fw = {}
    for fid, (flat, flon) in FARM_COORDS.items():
        best = None
        for s in stations:
            d = _haversine_km(flat, flon, s["lat"], s["lon"])
            if best is None or d < best[0]:
                best = (d, s)
        if best:
            d, s = best
            fw[fid] = {"mps": round(s["mps"], 1), "station": s["name"], "km": round(d, 1)}
    return fw


def get_farm_wind():
    """讀環境變數 CWA_API_KEY 抓風速；任何失敗都回 {} 且不影響台電資料流程。"""
    key = os.environ.get("CWA_API_KEY")
    if not key:
        print("[INFO] 未設定 CWA_API_KEY，略過風速。", file=sys.stderr)
        return {}
    try:
        stations = fetch_cwa_stations(key)
        if not stations:
            print("[WARN] CWA 回傳無有效測站風速。", file=sys.stderr)
            return {}
        fw = build_farm_wind(stations)
        print(f"[OK] CWA 風速：{len(stations)} 測站 → 對應 {len(fw)} 風場。", file=sys.stderr)
        return fw
    except Exception as e:
        print(f"[WARN] CWA 風速抓取失敗（不影響發電資料）：{e}", file=sys.stderr)
        return {}


def update_history(farms, total, source_time, updated, farm_wind):
    """維護滾動歷史，每筆 = 一次台電快照；供前端畫真實出力/風速趨勢(非模擬)。

    去重關鍵：用台電資料時間(source_time)當每筆的 t。外部排程約每 30 分鐘抓一次，
    偶有兩次抓到同一份資料(尤其手動觸發與排程相近時)，
    同 t 者就地覆蓋而非重複累積，避免趨勢線出現假平台。
    新資料與前前一筆相隔不到 HISTORY_GAP_MIN 分鐘時改寫最後一筆：趨勢約每 1 小時多一筆，最後一筆永遠是最新的資料。
    每筆記發電量(farms) 與風速(wind)；可用率不另存(=發電量÷裝置容量，前端可算)。
    """
    t = source_time or updated
    points = []
    if HISTORY.exists():
        try:
            points = json.loads(HISTORY.read_text(encoding="utf-8")).get("points", [])
        except Exception:
            points = []

    wind = {k: v.get("mps") for k, v in (farm_wind or {}).items() if v.get("mps") is not None}
    rec = {"t": t, "farms": farms, "wind": wind, "total": total}
    def _gap_min(a, b):
        try:
            return (dt.datetime.fromisoformat(b) - dt.datetime.fromisoformat(a)).total_seconds() / 60
        except (TypeError, ValueError):
            return None
    if points and points[-1].get("t") == t:
        points[-1] = rec               # 同一台電資料時間 → 覆蓋
    elif len(points) >= 2 and points[-1].get("t", "") < t and (g := _gap_min(points[-2].get("t"), t)) is not None and g < HISTORY_GAP_MIN:
        points[-1] = rec               # 與前前一筆不到約一小時 → 改寫最後一筆(保持約每小時一筆)
    else:
        points.append(rec)

    # 滾動修剪：以「最新點的時間」為基準保留 HISTORY_DAYS 天(不用本機時鐘，避免時區/誤差)。
    # 改用時間窗而非固定筆數：回填(backfill_history.py)後密度為每 10 分一筆，
    # 固定筆數會把較舊的回填點誤砍。MAX_POINTS 僅作為異常時的安全上限。
    try:
        newest = dt.datetime.fromisoformat(max(p.get("t") or "" for p in points))
        cutoff = (newest - dt.timedelta(days=HISTORY_DAYS)).isoformat(timespec="seconds")
        points = [p for p in points if (p.get("t") or "") >= cutoff]
    except ValueError:
        pass
    points = points[-MAX_POINTS:]

    HISTORY.write_text(json.dumps(
        {"updated": updated, "interval_min": 15, "points": points},
        ensure_ascii=False, indent=2), encoding="utf-8")
    return len(points)


def main():
    # 2026-10 起開放資料端點時好時壞（失敗多半幾秒內被切斷，成功 1–2 秒）。2026-11-27 09:30 UTC 起變成
    # 每次都讀取逾時：海外雲端連得上 TLS、之後沒有任何回應，拉長逾時不會拿到資料。這裡改短讀取、
    # 跟著資料集 8931 的下載網址，並拒絕把舊快照寫成新的。見 DEPLOY「台灣的 self-hosted runner」。
    data = load_genary()
    if data is None:
        print("[ERROR] 台電即時發電量端點都無法取得資料，不寫入 wind_realtime.json", file=sys.stderr)
        sys.exit(1)

    # 官方更新時間：opendata 用頂層 'DateTime'；genary 常見為 '' 或 'recordtime'
    upd = None
    for k in ("DateTime", "", "recordtime", "updateTime", "datetime"):
        if isinstance(data, dict) and data.get(k):
            upd = strip_html(str(data[k]))
            break

    wind_units, total = parse_wind(data)
    farms = map_to_farms(wind_units)
    if not wind_units or not farms:
        # 沒有風力列，或一列都對不到風場：多半是來源格式變了（例：2026-11 genary.json 多一欄分組，裝置容量被讀成出力）。
        # 不寫入，保留上一次的資料，讓這次執行失敗以便從 Actions 看到。
        # No wind rows, or none mapped: the source layout has most likely changed, so keep the previous data and fail loudly.
        sample = wind_units[0].get("raw_name") if wind_units else None
        print(f"[ERROR] 風力列 {len(wind_units)}、對到的風場 {len(farms)}（名稱例：{sample}），疑似資料格式改變，不寫入",
              file=sys.stderr)
        sys.exit(1)
    decision, why = snapshot_decision(upd, existing_source_time(), dt.datetime.now(TZ))
    if decision != "write":
        level = "INFO" if decision == "skip" else "ERROR"
        print(f"[{level}] {why}", file=sys.stderr)
        sys.exit(0 if decision == "skip" else 1)
    system_total = parse_system_total(data)
    farm_wind = get_farm_wind()        # {farm_id:{mps,station,km}}，無 key 或失敗則為 {}

    try:                                # 電網供需狀態：獨立來源，失敗絕不影響風力資料主流程
        grid = fetch_grid_status()
        if grid:
            GRID_OUTPUT.write_text(json.dumps(
                {"updated": dt.datetime.now(TZ).isoformat(timespec="seconds"), **grid},
                ensure_ascii=False, indent=2), encoding="utf-8")
    except Exception as e:
        print(f"[WARN] 電力供需處理失敗（不影響風力資料）：{e}", file=sys.stderr)
    try:                                # 電力供需每日存檔：備援來源這次已下載就直接用，否則每 6 小時另外下載一次
        rows = _GRID_DAILY_ROWS
        if rows is None and grid_daily_due(dt.datetime.now(TZ)):
            rows = _fetch_grid_daily_rows()[1]
        n_grid = update_grid_daily(rows) if rows else 0
        if n_grid:
            print(f"[OK] 電力供需每日存檔：新增或更動 {n_grid} 天 → {GRID_DAILY.name}", file=sys.stderr)
    except Exception as e:
        print(f"[WARN] 電力供需每日存檔失敗（不影響風力資料）：{e}", file=sys.stderr)

    out = {
        "updated": dt.datetime.now(TZ).isoformat(timespec="seconds"),
        "source_time": upd,
        "wind_total_mw": total,
        "system_total_mw": system_total,   # 全國即時淨發電量，供算風電佔比
        "farm_wind": farm_wind,            # 各風場鄰近測站風速(參考)，來源：中央氣象署
        "mapped_farm_count": len(farms),
        "farms": farms,
        "raw_wind_units": wind_units,   # 第一次跑請看這裡，據以校準 NAME_MAP
    }

    OUTPUT.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    n = update_history(farms, total, upd, out["updated"], farm_wind)
    try:                                # 每日取樣累積：失敗不影響即時資料
        store = load_farm_daily()
        if add_daily_sample(store, wind_units, upd or out["updated"]):
            save_farm_daily(store)
    except Exception as e:
        print(f"[WARN] 每日取樣累積失敗（不影響即時資料）：{e}", file=sys.stderr)
    print(f"[OK] {out['updated']}  風力總出力 {total} MW  "
          f"(風力機組 {len(wind_units)} 列，對應 {len(farms)} 座風場) → {OUTPUT.name}"
          f"  · 歷史累積 {n} 筆 → {HISTORY.name}")


def _self_check():
    """不連網的決策檢查：python3 taipower_wind_scraper.py --self-check"""
    now = dt.datetime(2026, 12, 4, 15, 0, tzinfo=TZ)
    fresh, older, stale = "2026-12-04T14:50:00", "2026-12-04T14:20:00", "2026-11-27T16:50:00"
    assert snapshot_decision(fresh, None, now)[0] == "write"
    assert snapshot_decision(fresh, older, now)[0] == "write"
    assert snapshot_decision(fresh, fresh, now)[0] == "skip"
    assert snapshot_decision(stale, None, now)[0] == "fail"
    assert snapshot_decision(older, fresh, now)[0] == "fail"
    assert snapshot_decision("", None, now)[0] == "fail"
    assert snapshot_decision("2026-12-04T15:20:00", None, now)[0] == "fail"
    assert snapshot_decision("2026-12-04T15:05:00", None, now)[0] == "write"
    assert parse_source_time("2026-12-04 14:50:00").isoformat() == "2026-12-04T14:50:00+08:00"
    assert parse_source_time("2026-12-04T06:50:00+00:00").isoformat() == "2026-12-04T14:50:00+08:00"
    plan = attempt_plan([GENARY_URL, GENARY_URL, GENARY_URL_ALT])
    assert plan == [GENARY_URL] * PRIMARY_TRIES + [GENARY_URL_ALT]
    assert headers_for(GENARY_URL_ALT) is BROWSER_HEADERS
    assert headers_for(GENARY_URL) is HEADERS
    # 電力供需每日存檔：萬瓩換 MW、缺值不補 0、來源更正時跟著改、來源拿掉的舊日子留著、沒變就不寫檔
    import tempfile
    head = {"日期": "", "淨尖峰供電能力(萬瓩)": "", "尖峰負載(萬瓩)": "", "備轉容量(萬瓩)": "", "備轉容量率(%)": "", "風力發電(萬瓩)": ""}
    mk = lambda *v: dict(zip(head, v))
    r1 = [mk("20250101", "3106.4", "2799.4", "307", "10.97", "136.4"), mk("20250102", "3412.1", "2961.7", "450.4", "15.21", ""),
          mk("合計", "1", "2", "3", "4", "5"), mk("20250103", "3751.5", "", "786.6", "26.53", "1")]
    got = grid_daily_rows(r1)
    assert got == {"2025-01-01": [31064.0, 27994.0, 3070.0, 10.97, 1364.0], "2025-01-02": [34121.0, 29617.0, 4504.0, 15.21, None]}, got
    with tempfile.TemporaryDirectory() as td:
        gp = Path(td) / "g.json"
        assert update_grid_daily(r1, gp) == 2 and update_grid_daily(r1, gp) == 0
        stamp = gp.read_text(encoding="utf-8")
        r2 = [mk("20250102", "3412.1", "2961.7", "450.4", "15.3", "285.3"), mk("20260104", "3300", "2800", "500", "17.86", "100")]
        assert update_grid_daily(r2, gp) == 2
        g = load_grid_daily(gp)
        assert list(g["days"]) == ["2025-01-01", "2025-01-02", "2026-01-04"] and g["days"]["2025-01-02"][3:] == [15.3, 2853.0]
        assert g["meta"]["first"] == "2025-01-01" and g["meta"]["last"] == "2026-01-04" and stamp != gp.read_text(encoding="utf-8")
        assert update_grid_daily([], gp) == 0 and update_grid_daily([{"x": "1"}], gp) == 0
    assert grid_daily_due(dt.datetime(2026, 12, 9, 6, 10)) and not grid_daily_due(dt.datetime(2026, 12, 9, 6, 40)) \
        and not grid_daily_due(dt.datetime(2026, 12, 9, 7, 10))
    print("self-check ok")


def grid_daily_main():
    """只更新電力供需每日存檔(手動補資料或第一次建立時用)。Update only the daily supply-and-demand archive."""
    url, rows = _fetch_grid_daily_rows()
    if not rows:
        print("[ERROR] 19995 的每日資料下載不到", file=sys.stderr)
        sys.exit(1)
    n = update_grid_daily(rows)
    g = load_grid_daily()
    print(f"[OK] {url}：{len(rows)} 列，新增或更動 {n} 天；存檔 {g['meta']['first']} 至 {g['meta']['last']}，共 {len(g['days'])} 天", file=sys.stderr)


if __name__ == "__main__":
    if "--self-check" in sys.argv:
        _self_check()
    elif "--grid-daily" in sys.argv:
        grid_daily_main()
    else:
        main()


# ============================================================
# 部署方式(擇一)
# ------------------------------------------------------------
# 1) Linux cron — 每 10 分鐘抓一次，前端讀同目錄的 wind_realtime.json
#      */10 * * * * /usr/bin/python3 /path/taipower_wind_scraper.py >> /var/log/windwatch.log 2>&1
#
# 2) Windows 工作排程器(你的 RTX 4080 主機)
#      建立基本工作 → 觸發程序「每 10 分鐘」→ 動作執行 python.exe 並帶本檔路徑
#
# 3) GitHub Actions(免主機，產生的 json 直接 push 到 gh-pages 當免費端點)
#      .github/workflows/scrape.yml:
#        on: { schedule: [{ cron: "*/15 * * * *" }] }   # GH 最短約 5–15 分
#        jobs.build: 安裝 requests → 跑本檔 → commit wind_realtime.json
#
# 4) Cloudflare Worker / Tunnel(你已有的基礎設施)
#      用 Worker 定時(Cron Trigger)抓 genary → 寫入 KV/R2 →
#      前端 DATA_ENDPOINT 指向 Worker；Worker 回應加上 CORS 標頭即可跨域。
#
# 設定完成後，把前端 wind-power-monitor.html 內的
#      const DATA_ENDPOINT = "";
# 改成你的 wind_realtime.json 網址，畫面右上角會由「模擬示範」轉為「即時」。
# ============================================================
