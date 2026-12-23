/* 風電風情 · globe.js — 全球風電發展 3D 地球儀 1980–2025＋最新可得年份（three.js r128）
   改寫自使用者提供的「全球風電發展觀察地圖」(wind-history-map v3)：
   · 資料抽成 data/global/*.json；本檔與 three.js 只在進入「全球發展」頁時才載入，離開頁面即停止繪圖迴圈
   · 風場層改用 InstancedMesh，可同時繪製上萬座風場（GEM 全球風電追蹤 2026-02 ＋ 附件精選風場）
   · 新增：規劃中圖層（興建中／前期開發／已宣布）、國家概況、地貌底圖（地形／衛星／簡潔）與
     放大後的 Esri 圖磚細節、台灣風場連動台電即時出力、全程 MW 單位、深連結（?y=&r=&ms=&f=…）
   · 無 WebGL 時自動退回長條圖排名模式 */
(function () {
'use strict';
const WW = window.WW;
const $ = id => document.getElementById(id);
const host = $('globe');

/* ================= i18n ================= */
const I18N = {
  zh: {
    title: '全球風電發展地圖', vMap: '地圖', vSplit: '地圖＋長條', vBars: '長條排名', mGlobe: '3D 地球', mFlat: '2.5D 平面',
    region: '範圍', gtheme: '配色', gtAuto: '跟著網站（☀／☾）', gtDark: '深色', gtLight: '淺色（白天）', gtComic: '漫畫', base: '底圖', bRelief: '地形', bSat: '衛星', bPlain: '簡潔', bWind: '平均風速', pipe: '規劃中', flow: '此刻的風', zones: '海域', liveCov: '即時資料', rotate: '自動旋轉', tour: '▶ 導覽', labels: '標籤', sources: '資料來源',
    mView: '檢視', mLayers: '圖層', mAna: '分析', mLayout: '版面', mProj: '投影', speed: '速度', layer: '顯示', lBoth: '陸域＋離岸', lOn: '只看陸域', lOff: '只看離岸', lFd: '離岸：水下基礎',
    fdTitle: '水下基礎型式', fdGroup: { mp: '單樁', frame: '鋼構框架', fl: '浮動式', other: '其他固定式', unk: '型式不詳' },
    fdGroupTip: { mp: '單樁（Monopile）', frame: '套管式、三腳架、三樁', fl: '浮動式：單柱式、半潛式、駁船式、張力腳', other: '重力式、高樁承台、低樁承台、圍堰式、岩錨式、複合筒、混合', unk: '還沒查證的固定式離岸風場' },
    fdCov: (n, t, p) => `已知型式 ${n}／${t} 座 · 占容量 ${p}`, fdIso: '點一組只看這一組，再點一次恢復全部', fdNoFarm: '範圍內沒有營運中的離岸風場',
    fdLabel: '水下基礎', fdUnknown: '型式不詳（尚未查證）', fdFloatSub: '細分型式待查', fdFlBy: '浮動式細分', fdSecond: '第二來源', fdSrc: '來源', fdDoc: '逐場清單',
    fdStep: '逐步收集中：歐洲、全球浮動式風場與台灣、日本、韓國、美國已完成；中國、越南進行中，還沒查明的暫列型式不詳', fdProf: '水下基礎（營運中離岸風場，依容量）',
    dimDepth: '水深', dimHub: '輪轂高度', dimTower: '塔高', dimRotor: '葉輪直徑', fdScaled: '依該場的水深、輪轂高度與葉輪直徑等比例繪製；近景風機的塔與葉輪比例也依此。', fdPartScaled: '有數值的部分（{v}）按比例，其餘為示意。', fdDimSrc: '尺寸出處', portArcs: '地圖上以淺藍弧線連到這些風場',
    fdYears: '各年新增離岸容量（依水下基礎型式）', fdYearsNote: '以商轉年計，分期風場依各期；已除役的也算入當年新增',
    hint: '拖曳旋轉 · 滾輪縮放（可一路放大到風場） · 點國家或風場直接飛過去 · 空白鍵播放/暫停 · ? 快捷鍵',
    hintTouch: '單指旋轉 · 雙指縮放 · 點國家或風場直接飛過去',
    barTitle: '累計裝置容量排名（MW）', onshore: '陸域', offshore: '離岸', total: '合計',
    barFoot: '年底累計（MW）· 點長條聚焦該國 · 資料：IRENA / OWID、GWEC、WFO、EWEA、BTM Consult（1980–99 為估算）',
    world: '全世界', worldTotal: '全球累計', countriesWith: '個國家有風電', top15: n => '全球前 ' + n + ' 名', inRegion: n => '區域內前 ' + n + ' 名',
    cont: { Asia: '亞洲', Europe: '歐洲', 'North America': '北美洲', 'South America': '南美洲', Africa: '非洲', Oceania: '大洋洲' },
    turbine: '單機', farm: '風場', rotor: '葉輪直徑', type: { onshore: '陸域', offshore: '離岸', floating: '浮動式' },
    st: ['營運中', '興建中', '前期開發', '已宣布', '已除役'], partly: '部分併網', partlyT: (y0, y1) => y0 + ' 起分期併網，預計 ' + y1 + ' 年全部完工',
    srcTitle: '資料來源與說明', msTitle: '里程碑', farmsTab: '風場', profTab: '概況', listTab: '清單', crumbWorld: '全世界', anaGrow: '⤢ 放大', anaShrink: '⤡ 縮回面板', more: '更多', drawer: '展開或收起面板',
    wTitle: '你想做什麼？', wSub: '四個起點，之後都可以從工具列換。', wExplore: '看風電怎麼長大', wExploreS: '從 1980 年播放到今天，看裝置容量在地球上長出來', wCmp: '比較國家', wCmpS: '台灣、中國、美國、丹麥並排：容量、人均、占比、容量因數', wLive: '看此刻', wLiveS: '哪些國家有即時出力、此刻的風電出力有多少', wStory: '聽故事', wStoryS: '地圖跟著站點飛，附中英文旁白', wSkip: '直接看現在的地圖', wAgain: '之後可從「導覽」選單的「任務卡」再打開', tourCards: '✦ 任務卡：從這裡開始',
    msFocus: '點里程碑可跳到該年份並把鏡頭飛到現場',
    play: '播放', pause: '暫停', farmLayer: '風場層', farmShown: '已出現', farmNone: '此國家尚無風場層級資料',
    farmsLoading: '風場資料載入中…',
    dens: ['關閉', '精簡', '標準', '詳細'],
    tbLabel: '機組', tbModels: n => '等 ' + n + ' 種機型', tbNote: '近景依 USWTDB 的實際機位與尺寸繪製', tbSrcT: '美國風機資料庫 USWTDB（美國地質調查所、勞倫斯柏克萊國家實驗室，公有領域）', tbOsmNote: '近景依 OpenStreetMap 志工標示的機位繪製；機組數是標示的風機數，可能與實際略有出入', tbOsmCr: '© OpenStreetMap 貢獻者', tbOsmT: 'OpenStreetMap 資料，開放資料庫授權 ODbL', tbDeNote: '近景依德國聯邦網路局「市場主資料登錄」（MaStR）的機位與尺寸繪製', tbDeCr: '© Bundesnetzagentur | MaStR', tbDkNote: '近景依丹麥能源署風機登記檔（Stamdataregister for vindkraftanlæg）的機位與尺寸繪製', tbDkCr: 'Energistyrelsen', tbDkT: '丹麥能源署風機登記檔 Stamdataregister for vindkraftanlæg（Vinddata），依能源署資料使用條款使用', tbDeT: '德國聯邦網路局 市場主資料登錄（Marktstammdatenregister），Datenlizenz Deutschland – Namensnennung 2.0',
    vnShow: '查證與計算說明', vnShowT: '展開或收起各項數字的出處說明與計算方式', coastLabel: '離岸距離', coastNote: '到最近海岸線的直線距離，依 Natural Earth 1:50m 海岸線估算（不含小島）',
    actLabel: '實際年發電量', actCf: '容量因數', actNote: (mw, src, iso) => (iso === 'DNK' ? '計量發電量取自' : iso === 'AUS' ? '每 5 分鐘實測出力的加總，取自' : iso === 'GBR' ? '半小時電量的加總，取自' : '淨發電量取自') + src + '；容量因數以' + (iso === 'USA' ? ' EIA 登記的裝置容量 ' : iso === 'DNK' ? '有公布發電量的機組的登記容量 ' : iso === 'AUS' ? ' AEMO 登記容量 ' : iso === 'GBR' ? '本站紀錄的裝置容量 ' : '台電公布的裝置容量 ') + mw + ' MW 計，只列全年運轉的年份' + (iso === 'AUS' ? '；實測值含限電與負電價時的自主降載' : iso === 'GBR' ? '；實測值含限電（英國輸電壅塞時常要求風場降載，蘇格蘭尤其多）' : ''), actSrc: { USA: ['美國能源資訊署 EIA-923', 'EIA-923', '美國能源資訊署 EIA-923 各電廠逐月淨發電量（公有領域）'], TWN: ['台電開放資料「自建之各類再生能源發電量」（只有台電自有的風場）', '台電開放資料', '台灣電力公司 自建之各類再生能源發電量（政府資料開放平臺 17140，政府資料開放授權條款）'], DNK: ['丹麥能源署（Energistyrelsen）的風機登記檔（只有公司持有的風機有公布發電量）', 'Energistyrelsen', 'Energistyrelsen, Stamdataregister for vindkraftanlæg（Vinddata、Parkproduktion）'], AUS: ['澳洲能源市場營運機構（AEMO）各機組的 SCADA 實測出力（MMS 資料模型月檔）', 'AEMO', 'Australian Energy Market Operator（AEMO）MMS Data Model：DISPATCH_UNIT_SCADA、DUDETAIL（依 AEMO 版權許可標示來源）'], GBR: ['Elexon（英國電力結算機構）各發電單元的實際計量電量（BMRS 的 B1610）', 'Elexon BMRS', 'Elexon BMRS：B1610 Actual Generation Output Per Generation Unit（依 BMRS Data Licence 標示）'] },
    genLabel: '估計年發電量', genNote: (cn, cf, y) => '容量 × ' + cn + ' ' + y + ' 年風電平均容量因數 ' + cf + '%（Ember）；是估計，不是實測', genOff: '；離岸風場的容量因數通常高於全國平均',
    totalCap: '容量', units: '部', clickMore: '點擊：拉近並查看照片與連結', clickFarm: '點擊：拉近、畫出全部風機，並查看照片與連結',
    wikiLoading: '正在查詢維基百科…', wikiNone: '找不到對應的維基百科條目，可用下方連結搜尋。', wikiOffline: '目前無法連線維基百科（離線或網路受限），可用下方連結查詢。',
    lnkWiki: '維基百科', lnkMap: '衛星地圖', lnkPhoto: '搜尋照片', lnkGem: 'GEM 專案頁', photoBy: '照片：', photoWiki: '維基百科條目圖片', photoFarmOnly: n => '風場照片（' + n + '，不是事件當時）',
    whyFirstOff: c => c + '第一座離岸風場', whyFirstOn: c => c + '資料中最早的陸域風場', whyRecOff: c => '併網時為' + c + '規模最大的離岸風場', whyRecOn: c => '併網時為' + c + '規模最大的陸域風場', whyTop: c => c + '規模最大的風場之一',
    tourAuto: '自動導覽（目前範圍）', tourStory: { tw: '台灣離岸之路', eu: '歐洲離岸：從 Vindeby 到 GW 級', cn: '中國崛起', fl: '浮動式風電' },
    tourStoryT: { tw: '從 2017 年兩部示範機到兩座 GW 級風場：台灣離岸風電十年', eu: '1991 年 11 部 450 kW 到單場 1.3 GW：歐洲怎麼把離岸風電做大', cn: '從新疆達坂城到全球一半的風電：中國三十年', fl: '從一部示範機到浮動式風場：把風機帶到深海' },
    tourEnd: '導覽結束', decom: '已除役', yearUnknown: '商轉年份不詳', posStack: '位置示意：與另外 {n} 筆共用同一座標（多為鄉鎮、縣或省中心的代用點），地圖上以該點為中心排開，不是實際位置。', posApprox: '座標為概略位置：資料來源只標示大概的位置，或本站只定位到鄉鎮、縣的層級。', tipStack: '位置示意（共用代用座標）', expected: '預計', pipeNote: '規劃中專案拉到最新年份才會顯示',
    liveNow: '此刻即時出力', liveLegend: '綠色外圈：有即時資料的風場，葉片轉速依此刻出力', liveSee: '看即時詳情', availability: '可用率', open: '開啟', more: '顯示更多', search: '搜尋風場名稱',
    fAll: '全部', fOp: '營運中', fPipe: '規劃中', sortMw: '依容量', sortYear: '依年份',
    profCap: '年底累計', profRank: '全球排名', profOnOff: '陸域／離岸', profTen: '10 年前', profGrowth: '成長', profShare: '佔全球',
    profFarms: '資料中的風場', profLargest: '最大風場', profEarliest: '最早風場',
    profNone: (n, y, y1) => `${n}在 ${y} 年還沒有風電裝置容量；本站的統計從 ${y1} 年開始有數字。`, profToLatest: y => `看最新年份（${y}）`,
    tourCountry: '▶ 導覽這個國家', seeFarms: '風場清單', seeLive: '台灣即時儀表 →', noWebgl: '此裝置無法啟用 3D（WebGL），已切換為長條圖排名。',
    attrWind: '平均風速：Global Wind Atlas（DTU、世界銀行，CC BY 4.0）· 國界：Natural Earth', windLegT: '離地 100 m 年平均風速', flowLegT: '此刻的風', zoneLegT: '海域', zEezA: '專屬經濟區界線：協議或判決', zEezM: '中線與 200 浬外界', zEezU: '未定或有爭議（虛線）', zSites: '離岸風電規劃區：台灣潛力場址、日本促進區域、北海周邊國家', zSite: '潛力場址', zArea: '離岸風電規劃區', zAreaSrc: '規劃區出處（皆已簡化）：', zNote: '界線取自 Marine Regions（CC BY 4.0），已簡化，不具法律效力，也不代表本站對任何爭議海域的立場', zSkip: '新竹縣場址的點位順序無法確定，未畫出', zSrcE: 'Marine Regions', zSrcT: '能源署開放資料', zSrcA: '各國規劃區出處見「資料來源」', zErr: '海域圖層載入失敗（離線或資料暫時無法取得）', regionEmpty: y => '時間軸在 ' + y + ' 年，這時這裡還沒有運轉中的風場；把時間軸拉到最新年份就看得到', flowLegSub: '離地 10 m', flowCS: '風速', flowCT: '風機運轉', flowT0: '<3 幾乎不轉', flowT1: '3–12 出力上升', flowT2: '12–25 滿載', flowT3: '>25 停機保護', flowTNote: '以離地 10 m 風速示意：風機輪轂多在 80–150 m，那裡的風更強；切入、額定、切出風速也因機型而異（約 3、12、25 m/s）', flowTime: t => '資料時間 ' + t + '（台灣時間）', flowYearNote: y => '時間軸停在 ' + y + ' 年，但風是此刻的天氣，不是當年的', flowSrc: 'NOAA GFS 預報（公有領域）', windLegSrc: 'Global Wind Atlas 3（DTU、世界銀行集團，CC BY 4.0）；陸地與離岸約 200 km 內，深色＝沒有資料',
    attrPlain: '國界：Natural Earth', credit: '© 2026 勤益科大 劉瑞弘研究室', attrCaveat: '資料持續查證中、並非完全準確（見「資料來源」）', attrRelief: '地形與國界：Natural Earth', attrSat: '影像：NASA Blue Marble · 國界：Natural Earth',
    attrTileRelief: '山影 © Esri, USGS, NASA 等', attrTileSat: '影像 © Esri, Vantor, Earthstar Geographics',
    worldCap: '年底累計裝置容量', ltYear: y => y + '（最新可得）', ltCap: '各國最新官方數字',
    ltWorld: (n, m) => n + ' 國已有今年官方數字（截至 ' + m + '），其他國家沿用去年底',
    ltOk: (m, s) => '截至 ' + m + ' · ' + s, ltCarry: y => '尚無今年官方數字，沿用 ' + y + ' 年底', ltEst: '＝本站去年底數字＋該來源今年的增量（估計）', ltHatch: '斜線＝沿用去年底',
    pipeTab: '規劃', pipeHead: '規劃中與興建中專案', gemTotals: 'GEM 2026-02 開發管線（各國總量）',
    pipeCaveat: '狀態與時程會變動，座標多為概略位置。逐案資料與各國總量：GEM 2026-02，另加 2026 年 9 月整理的清單（台灣第三階段區塊開發、歐洲大型離岸案等）。',
    pipeLegendT: '規劃中（虛線環）', pipeInData: (n, mw) => `資料中逐案 ${n} 案 · ${mw}`, pipeSee: '看規劃清單 →',
    coverage: '逐場資料覆蓋率', covMapped: '已逐場標示', covGap: '差額（未逐場標示）', covOver: '風場加總高於國家統計（口徑不同）',
    lnkSrc: '來源', tbd: '時程未定', auditSrc: '官方統計稽核',
    lnkOsm: 'OpenStreetMap', lnkWd: 'Wikidata', lnkGwa: '風能資源地圖', lnkGwaT: 'Global Wind Atlas：這個地點的平均風速等風能資源',
    rankHead: y => `在國內的地位 · ${y} 年底`, rankHeadPipe: '在國內的地位 · 規劃中專案',
    rankOf: (cn, n) => `本站收錄的${cn} ${n} 座運轉中風場`, rankOfPipe: (cn, n) => `本站收錄的${cn} ${n} 個規劃中專案`,
    rankNo: k => `第 ${k} 大`, rankType: (t, k) => `${t}第 ${k} 大`, shareOf: cn => `占${cn}風電總裝置容量`,
    phTitle: '分期（虛線框＝時間軸年份還沒完工）',
    near: '附近風場（30 km 內）', nearNone: '30 km 內沒有其他收錄的風場。',
    sameOwner: '同開發商', ownNote: '依業主名稱比對；各來源寫法不一，可能有遺漏。本國優先，依容量排序。',
    relMore: n => `顯示全部 ${n} 座`, relMoreT: n => `顯示全部 ${n} 部`, relCap: n => `另有 ${n} 座未列出`,
    sceneOff: '🚢 到風場裡看看', sceneOn: '🧭 走進風場看看', sceneT: '實景視角：站在風場裡像街景那樣環顧，一站一站走到每部風機旁，也可以從塔底、機艙頂或空中看；「回到地球儀」會回到現在的畫面',
    copyLink: '複製此風場連結', copyLinkMs: '複製此里程碑連結', copied: '已複製連結 ✓', copyFail: '無法自動複製，請手動複製下方連結',
    report: '回報資料錯誤', reportT: '在 GitHub 開一則 issue（需登入），已預填名稱、座標與連結',
    btnSearchL: '搜尋', night: '晨昏線與夜間燈光（現在時間）', nightLeg: t => '🌙 日夜依現在時間（' + t + '）· 城市燈光：NASA Black Marble 2016 · 只是背景，不是風電資料', attrNight: '夜間燈光：NASA Earth Observatory（Black Marble 2016）', shot: '存成圖片（PNG）', shotBars: '長條圖檢視沒有地圖；請先在「檢視」切回地圖或地圖＋長條。', shotDone: n => '已存成 ' + n, shotFail: '這個瀏覽器無法存成圖片。', shotOsm: '風機位置 © OpenStreetMap 貢獻者（ODbL）', shotUs: '風機位置：USWTDB（美國地質調查所等，公有領域）', kioskT: '觸碰螢幕，自己探索', zIn: '拉近', zOut: '拉遠', zHome: '回正：重新對準目前的範圍或打開的風場，朝北', zWorld: '回到全世界', navG: '地圖操作', qsPh: '找國家、風場、港口、事件…', qsLabel: '搜尋國家、風場、港口、事件、里程碑與導覽', qsList: '搜尋結果', qsGroups: { ctry: '國家與洲', farm: '風場', port: '港口', ev: '事件', ms: '里程碑', tour: '導覽' }, qsNone: '找不到符合的項目。', qsAll: q => `在「風場」清單搜尋「${q}」，再依狀態、類型、容量或年份篩選…`, qsAdv: '在「風場」清單依狀態、類型、容量或年份篩選…', qsHint: '中英文名稱都可以；↑↓ 選擇、Enter 打開、Esc 關閉', qsLoading: '風場資料載入中，先列出國家、港口與事件…', keysT: '鍵盤快捷鍵', navOf: (t, i, n) => t + '清單 ' + i + ' / ' + n, navPrev: '上一筆（按 [）', navNext: '下一筆（按 ]）', navT: '在清單裡前後移動',
    keys: [['/', '搜尋'], ['空白鍵', '播放／暫停（導覽中暫停導覽）'], ['← →', '前後一年（導覽中換站）'], ['+ −', '拉近／拉遠'], ['Home', '回到全世界'], ['[ ]', '從清單打開卡片後：上一筆／下一筆'], ['Esc', '依序關掉視窗、結束導覽、關卡片'], ['?', '打開或關閉這個說明']], keysNote: '鍵盤操作要先點一下地圖；游標在輸入框、按鈕或選單上時不作用。', btnShips: '船隻（示意）', shipLegT: '⛴ 船隻為示意：不是即時船位，大小不按比例', shipLegB: '施工船（自升式安裝船、運輸駁船、拖船）在興建中的離岸風場；CTV 往返本站登錄的運維港（沒有登錄就在場內）；400 MW 以上、運維港遠於 40 km 或不詳的風場另有一艘 SOV', btnPorts: '⚓ 港口', portsTab: '港口', btnNearL: '我附近', nearT: '找離你最近的營運中風場（位置只在這台瀏覽器裡計算，不會傳出去，也不會存下來）', youHere: '📍 你在這裡',
    nearWait: '定位中…', nearOk: (n, d) => `離你最近的營運中風場：${n}，約 ${d} km`, nearDeny: '沒有取得定位權限：可以在瀏覽器的網站設定允許「位置」後再按一次', nearErr: '暫時無法定位，請稍後再試',
    btnOut: '📊 發電表現', outTitle: '風場發電表現', outGen: '總發電量', outCf: '容量因數', outModel: '同機型比較', outYear: '年份',
    outHigh: '高→低', outLow: '低→高', outByN: '依座數', outByMed: '依中位數', outPh: '找風場、機型…', outMed: '中位數', outMedM: '虛線＝該機型的中位數',
    outSum: (y, n, g, m) => `${y} 年 · ${n} 座風場有實測年發電量 · 合計 ${g} · 容量因數中位數 ${m}%`,
    outCov: (iso, y, n, mw, k, kmw, p) => iso === 'TWN' ? `本站台灣 ${y} 年底運轉中的風場 ${n} 座、${mw}；有逐場官方年發電量的只有台電自有的 ${k} 座、${kmw}（約 ${p}%）。民營風場（包括台電離岸一期以外的離岸風場）沒有逐場的官方年發電量，不列入；它們此刻的出力可在台灣即時頁看。`
      : iso === 'GBR' ? `本站英國 ${y} 年底運轉中的風場 ${n} 座、${mw}；有 Elexon 全年計量的 ${k} 座、${kmw}（約 ${p}%）。只有在 Elexon 登記了自己的發電單元（BM Unit）、登記名稱又認得出是哪一座的風場才有逐場計量；直接併在配電網的風場（大部分的小型陸域風場與幾座早期離岸風場）沒有，北愛爾蘭屬另一個電力市場也不在內。容量因數以本站紀錄的裝置容量計：計量到的峰值出力要達到這個容量的 90%–105% 才用（機組與風場對不齊、或容量有疑問的不列），前一年還沒全數運轉的年份也不列。實測值含限電：輸電壅塞時風場常被要求降載（蘇格蘭尤其多），所以有些風場的容量因數遠低於當地風況能發的量。`
      : iso === 'AUS' ? `本站澳洲 ${y} 年底運轉中的風場 ${n} 座、${mw}；有 AEMO 全年實測的 ${k} 座、${kmw}（約 ${p}%）。只有東部電網（NEM）的風場有 AEMO 資料，西澳與北領地沒有；機組依 AEMO 登錄清單對到本站風場（與即時出力用的對照相同），一個機組涵蓋好幾座風場的、AEMO 登記容量與本站紀錄相差 15% 以上的不用。新風場常分段併網、受 AEMO 限制出力半年到一年，所以前一年 1 月時還沒發電、或當年登記容量有變動的年份不列入。實測值含限電與負電價時的自主降載。`
      : iso === 'DNK' ? `本站丹麥 ${y} 年底運轉中的風場 ${n} 座、${mw}；對得到丹麥能源署計量發電量的 ${k} 座、${kmw}（約 ${p}%）。能源署只公布公司持有風機的發電量（個人、獨資與合夥持有的不公布）；機組依位置歸到本站風場，容量要與紀錄相差 15% 以內才用（差太多多半有沒公布的機組），當年有機組併網或除役的年份不列入；容量因數以有公布發電量的機組的登記容量計。`
      : `本站美國 ${y} 年底運轉中的風場 ${n} 座、${mw}；有完整年度 EIA-923 實測的 ${k} 座、${kmw}（約 ${p}%）。EIA 電廠跨好幾座風場、USWTDB 與 EIA 登記容量相差 10% 以上、或當年有機組新增或改裝的不列入；容量因數以 EIA 登記的裝置容量計。`,
    outNote: { gen: () => '年發電量＝當年的淨發電量。風場越大通常發得越多；要比每 1 MW 的發電效率，請看「容量因數」。', cf: () => '容量因數＝年發電量 ÷（額定容量 × 當年時數：8,760 小時，閏年 8,784）。主要反映風場所在地的風況，也受停機、限電與機型影響。虛線是中位數。',
      model: iso => '只列整座風場只有一種機型、而且這一年有兩座以上風場有實測數字的機型；每個點是一座風場，點一下飛到那座風場，按 ▾ 列出各場數字。' + (iso === 'TWN' ? '台灣的機型取自本站風場紀錄，台電發電站容量與紀錄相差 3% 以上（可能含其他機組）的不列入，例如彰工；混合機型的台中港、大潭也不列入。' : iso === 'DNK' ? '丹麥的機型依能源署登記檔的廠牌＋葉輪直徑＋單機容量分組（同一型號有好幾種寫法）。' : iso === 'AUS' ? '澳洲的機型取自本站風場紀錄（多數紀錄沒有寫機型），AEMO 登記容量與紀錄相差 3% 以內才寫。' : '機型取自 USWTDB（同一型號、同一單機容量）。') + '同一機型的差異主要來自風況、輪轂高度與停機／限電，不只是機型本身。' },
    outGrp: (n, m, lo, hi) => `${n} 座 · 中位數 ${m}% · ${lo}–${hi}%`, outExpand: '列出各風場', outNoModel: '這一年沒有兩座以上風場使用同一機型的資料。',
    outRank: (y, a, n, b) => `${y} 年容量因數第 ${a}／${n} 名、年發電量第 ${b} 名`, outSee: '看排名 →', outCountry: '📊 發電表現排名',
    outIso: { TWN: '台灣・官方年資料', TWS: '台灣・即時取樣', USA: '美國', AUS: '澳洲', GBR: '英國', DNK: '丹麥・風場', DKT: '丹麥・單部風機' }, outGenS: '平均出力', outPer: '期間', outData: '資料',
    outSumT: (y, n, g, m) => `${y} 年 · ${n} 部風機有實測年發電量 · 合計 ${g} · 容量因數中位數 ${m}%`,
    outCovT: (y, n) => `丹麥能源署公布公司持有風機的逐月發電量（個人、獨資與合夥持有的不公布）；整座一起計量的風場（例如 Horns Rev、Anholt）只有整場合計，見「丹麥・風場」。這裡列出 ${y} 年全年運轉、單獨計量的 ${n} 部風機；容量因數以登記的單機容量計，5–65% 以外的不列（多為停機或資料錯誤）。`,
    outCreditAU: '資料來源：Australian Energy Market Operator（AEMO），MMS Data Model（DISPATCH_UNIT_SCADA、DUDETAIL）', outTermsAU: 'AEMO 版權許可', outCreditGB: c => '資料來源：Elexon BMRS（B1610，各發電單元的實際計量電量）' + (c ? '。' + c : ''), outTermsGB: 'BMRS 資料授權',
    outCredit: m => '資料：Energistyrelsen（丹麥能源署）Stamdataregister for vindkraftanlæg（風機登記檔 Vinddata、Parkproduktion）' + (m ? '，' + m + '取用' : ''), outTerms: '使用條款', outTurbErr: '單部風機的資料無法載入。',
    outNoteT: { gen: () => '年發電量＝當年的計量發電量。單機容量越大通常發得越多；要比每 1 MW 的效率，請看「容量因數」。',
      cf: () => '容量因數＝年發電量 ÷（登記的單機容量 × 當年時數：8,760 小時，閏年 8,784）。主要反映所在地的風況與輪轂高度，也受停機與機齡影響。虛線是中位數。',
      model: () => '依登記檔的廠牌＋葉輪直徑＋單機容量分組（同一型號有好幾種寫法，名稱取最常見的），只列這一年有 5 部以上有數字的組。每個點是一部風機，數量多時改畫分布（每格 1 個百分點）；點一下飛到那部風機，按 ▾ 列出各部數字。同機型的差異主要來自風況、輪轂高度與停機。' },
    outGrpT: (n, m, lo, hi) => `${n} 部 · 中位數 ${m}% · ${lo}–${hi}%`, outExpandT: '列出各部風機', outPhT: '找自治市、機型…',
    outSpec: (rd, u) => `葉輪 ${rd} m · 單機 ${u}`, outConn: y => `${y} 年併網`, outBin: (a, n) => `容量因數 ${a}–${a + 1}%：${WW.int(n)} 部`,
    turbNoModel: '機型不詳', turbMuni: m => `${m} 自治市`, turbTag: '單部風機',
    turbNote: u => `計量發電量取自丹麥能源署的風機登記檔；容量因數以登記的單機容量 ${u} 計，只列全年運轉的年份。`,
    turbRank: (y, a, n) => `${y} 年容量因數第 ${a}／${n} 名（丹麥單獨計量的風機）。`,
    outPerOpt: (v, first) => v === 'all' ? `全部（${first} 起）` : `近 ${v} 天`,
    outSumS: (a, b, n, k, m) => `${a} 至 ${b} · ${n} 次取樣 · ${k} 個併網點 · 容量因數中位數 ${m}%`,
    outSrcS: ['台電即時資料', '台灣電力公司 各機組發電量即時資訊（政府資料開放平臺 8931，政府資料開放授權條款）'],
    outCovS: sk => '以台電即時資料的併網點為單位（例如大彰化 1&2a 分成沃一風、沃二風），含民營風場。抓取程式每次執行（約每 30 分鐘；2026-10-22 以前約每 2 小時）記下各併網點的瞬間出力；平均出力是這些取樣的平均，容量因數只計台電已列出裝置容量的時段。以 2026 年 7 月比對，台電自有 7 座風場的取樣容量因數與官方月發電量相差 0–2 個百分點。' +
      (sk.length ? '試運轉中或取樣不足、不列入：' + sk.join('、') + '。' : '') + '台電的「其它台電自有」「其它購電風力」是多座風場的彙總，不列入。',
    outSampErr: '即時取樣資料無法載入。',
    outNoteS: { gen: () => '平均出力＝期間內各次取樣的出力平均（MW），是瞬間值的取樣估計，不是官方發電量。規模越大通常越高；要比效率請看「容量因數」。',
      cf: () => '取樣容量因數＝取樣出力加總 ÷ 同時段裝置容量加總，只反映所選期間：台灣的風季是冬季東北季風，夏季（約 5–9 月）的容量因數會遠低於全年。虛線是中位數。',
      model: () => '只列所屬風場只有一種機型、而且有兩個以上併網點有數字的機型；同一座風場的併網點（如沃一風、沃二風）會一起出現。每個點是一個併網點，點一下飛到所屬風場。差異主要來自風況、位置與停機，不只是機型。' },
    outSmp: n => `${n} 次取樣`, outGrpS: (n, m, lo, hi) => `${n} 個併網點 · 中位數 ${m}% · ${lo}–${hi}%`,
    sampLabel: '即時取樣（近 90 天）', sampVal: (o, c) => `平均出力 ${o} · 容量因數 ${c}%`,
    sampNote: (a, b, u, part) => `${a} 至 ${b}，台電即時資料約每 30 分鐘～2 小時取樣（${u}）；是取樣估計、不是官方年發電量，夏季為風力淡季。` + (part ? '部分併網點試運轉中，只計已列出裝置容量者。' : ''),
    fsPh: '搜尋風場、開發商、機型、國家或港口…', fsSt: '狀態', fsTy: '類型', fsMin: '容量', fsYear: '年份', fsSort: '排序', fsAny: '不限', fsName: '名稱',
    fsClear: '清除篩選', fsWorld: '改搜全球', fsScope: s => `範圍：${s}`, fsCount: (n, mw) => `符合 ${n} 座 · ${mw}`, fsAll: (n, mw) => `共 ${n} 座 · ${mw}`,
    fsMatch: '符合：', fsOp: (n, mw) => `營運中 ${n} 座 · ${mw}`, fsRet: (n, mw) => `已除役 ${n} 座 · ${mw}`, fsPipe: (n, mw) => `規劃中 ${n} 案 · ${mw}`, fsPipeGo: '只看規劃中', fsPipeHead: n => `規劃中專案（興建中、前期開發、已宣布）· ${n} 案`,
    fsMapOnly: '地圖只顯示符合條件的風場', fsHidden: (y, n) => `時間軸在 ${y} 年：其中 ${n} 座這一年不在地圖上（尚未完工、已除役，或是規劃中而未開啟「規劃中」）`, fsToLatest: '移到最新年份',
    fsHud: n => `🔍 篩選中：地圖只顯示符合的 ${n} 座風場`, fsNone: '沒有符合條件的風場。', fsKey: '按 / 開始搜尋',
    role: { marshalling: '組裝出港', foundation: '水下基礎製造', tower: '塔架製造', blade: '葉片製造', nacelle: '機艙組裝', cable: '海纜製造', floating: '浮動式組裝', om: '運維基地' },
    portTag: '港口', portDev: '開發中', portOld: '已停止', portSince: y => `${y} 年起`, portFarms: '服務過的風場', portOther: '其他專案：',
    portSrcT: '出處', portsHead: n => `收錄 ${n} 個港口`, portNone: '這個範圍沒有收錄的港口。', portsAll: '看全部港口 →', copyLinkPort: '複製此港口連結',
    portNote: '離岸風電的組裝出港、製造與運維港口（2026 年 9 月整理，每個港口附出處）。橘色錨＝使用中，虛線＝開發中，灰色＝離岸風電用途已停止。地圖上的港口跟著時間軸出現：從啟用年份，或它服務過的風場最早在地圖上出現的時候起（取較早的）；開發中與年份不詳的在最新年份才出現。',
    btnEvents: '⚑ 事件', evTab: '事件', evCat: { ms: '里程碑', inc: '事故／故障', pol: '政策與社會' }, evPh: '搜尋事件、風場、國家、機型…',
    evHead: n => `收錄 ${n} 筆事件`, evNone: '這個範圍沒有符合的事件。', evLater: (y, n) => `時間軸在 ${y} 年：另有 ${n} 筆在之後`,
    evNote: '2026 年 9 月人工查證的重大事件與事故（每筆附主管機關或業主的一手來源）；時間軸到達事件年份才出現，2026 年的事件在最新年份顯示。紅色＝事故／故障，白色＝里程碑，紫色＝政策與社會。沒有座標的事件只列在這裡。',
    evStage: '階段', evMw: '風場規模', evMwEvent: '本次涉及', evFd: '基礎', evDeaths: n => `死亡 ${n} 人`, evStack: n => `這裡還有 ${n} 筆事件：點一下拉近，或看「事件」分頁`, clusN: n => `這一帶有 ${n} 個港口與事件`, clusHint: '點一下拉近，分開來看',
    clusNote: '洲與全世界視角裡，鄰近的港口與事件合成一顆數字圈（圈上的顏色是種類、數字是總數），點一下拉近分開。', evInjured: n => `受傷 ${n} 人`,
    evCap: '容量口徑', evStart: '開工', evCod: '完成／商轉', evNoteT: '註記', evCoord: '座標說明', evPosFarm: '事件本身沒有座標，位置依對應風場標示。', evNoPos: '沒有座標，不標在地圖上。',
    evFarms: '相關風場', evOfFarm: '相關事件', evSrcT: '出處', evOrg: '主要來源', evChecked: d => `查證日期 ${d}`, evPhoto: '照片頁面（本站不轉載，權利見說明）', copyLinkEv: '複製此事件連結',
    evDatePrec: { m: '（日期只查到月份）', y: '（日期只查到年份）' },
    ind: '指標', indNone: '不上色', indCap: '裝置容量', indPc: '人均容量', indShare: '風電占發電比例', indCf: '容量因數', indAdd: '當年新增',
    indUnit: { cap: 'MW', pc: 'W／人', share: '%', cf: '%', add: 'MW' }, indNA: '沒有資料', indNeg: '當年淨減少',
    indLegT: { cap: '年底累計裝置容量', pc: '每人風電容量（年底容量 ÷ 人口）', share: '風電占全國發電量的比例', cf: '風電平均容量因數（全國）', add: '當年新增容量（年底累計的差）' },
    indSrc: { cap: '本站國家統計', pc: '本站國家統計 ÷ Our World in Data 人口（CC BY 4.0）', share: 'Ember 年度電力資料（CC BY 4.0）', cf: 'Ember 年度電力資料（CC BY 4.0）；發電量 ÷（前後兩年年底容量的平均 × 當年時數）', add: '本站國家統計' },
    indNote: { cap: '', pc: y => `人口資料到 ${y} 年，之後沿用該年`, share: y => `Ember 資料到 ${y} 年，之後的年份沿用`, cf: y => `全國平均，含限電與新機組的部分年份；5–60% 以外不列。Ember 資料到 ${y} 年`, add: '除役多於新建的年份為負值，地圖不上色' },
    indYear: y => `${y} 年`, indDataYear: y => `（${y} 年資料）`, indRank: '排名', indBars: k => k + '排名', indTip: '上色依「指標」選單；沒有資料的國家不上色',
    profPc: '人均容量', profWShare: '風電占發電比例', profCf: '容量因數（全國平均）', profAdd: '當年新增', addYears: '各年新增容量', addYearsNote: '年底累計的逐年差；除役多於新建的年份為負',
    btnCmp: '⚖ 國家比較', cmpTitle: '國家比較', cmpPick: '選 2–4 個國家', cmpNone: '（不選）', cmpYear: '年份', cmpChart: '累計裝置容量（MW）', cmpOnOff: '陸域／離岸',
    cmpRows: { cap: '年底累計容量（MW）', on: '陸域（MW）', off: '離岸（MW）', rank: '全球排名', share: '占全球', add: '當年新增（MW）', add5: '近 5 年新增（MW）', x10: y => `十年成長倍數（自 ${y} 年）`, pc: '人均容量（W／人）', wshare: '風電占發電比例', cf: '容量因數（全國平均）', farms: '本站收錄的營運中風場（座）', farmsMw: '這些風場的容量（MW）', big: '最大風場' },
    cmpNote: '容量為本站各國統計（IRENA、能源署、JWPA 等，見「資料來源」）；人均容量用 Our World in Data 的人口（CC BY 4.0），風電占發電比例與容量因數來自 Ember 年度電力資料（CC BY 4.0），只到 Ember 最新的年份。容量因數是全國平均，含限電與新機組的部分年份，只適合粗略比較。',
    cmpAddTw: '加入台灣', cmpLink: '複製連結', cmpCopied: '已複製',
    btnMk: '🏭 廠牌與業主', mkTitle: '風機廠牌與業主', mkScope: '範圍', mkMaker: '風機廠牌', mkOwner: '業主', mkAll: '全部', mkOn: '陸域', mkOff: '離岸', mkYear: '年份',
    mkLoading: '載入中…', mkNone: '這個範圍沒有可用的資料。', mkOther: '其他廠牌', mkOtherOwn: '其他業主', mkUnknown: '不詳',
    mkCov: (k, t, p, y) => y + ' 年底本站逐場資料 ' + t + '，已知廠牌 ' + k + '（' + p + '%）', mkLow: '已知廠牌的容量不到一半，這裡的比例不能當成這個範圍的市占。',
    mkShare: '占已知廠牌', mkAdds: '各年新增容量（依廠牌）', mkAddsNote: '依風場商轉年；分期風場依本站紀錄的年份；淡色為廠牌不詳',
    mkNoteM: '來源：美國用 USWTDB 每部風機的廠牌（公有領域），德國用 MaStR 每部風機的廠牌（混合機型依各廠牌容量分配），其他國家用本站風場紀錄的機型欄；寫了兩家以上廠牌、又沒有各自容量的算「不詳」。不用 OpenStreetMap 的標籤（ODbL）。品牌依沿革歸併：NEG Micon、MHI Vestas → Vestas；Siemens、Gamesa、Bonus、Adwen → Siemens Gamesa；Enron Wind、Zond、Tacke、Alstom → GE Vernova；Acciona Windpower → Nordex；REpower → Senvion。這是本站資料中已知廠牌的容量，不是年度市占統計（那類統計是付費報告）。',
    mkCovO: (k, t, p) => 'GEM 營運中機組 ' + t + '，已知業主 ' + k + '（' + p + '%）', mkLowO: '已知業主的容量不到一半，排名只供參考。', mkShareO: '占已知業主',
    mkNoteO: '來源：Global Energy Monitor《Global Wind Power Tracker》2026-02 版（CC BY 4.0）營運中機組的業主欄，依持股比例分配容量；這是目前的持有狀況，不隨時間軸變動。子公司只在名稱看得出所屬集團時歸併（例：Enel Green Power España → Enel）；名稱看不出母公司的（例：龍源電力屬國家能源集團、Avangrid 屬 Iberdrola）各自列出，所以集團的實際持有量可能比這裡多。',
    mkOffOnly: '業主沒有分陸域，顯示全部',
  },
  en: {
    title: 'Global wind power map', vMap: 'Map', vSplit: 'Map + bars', vBars: 'Bar race', mGlobe: '3D globe', mFlat: '2.5D map',
    region: 'Focus', gtheme: 'Colours', gtAuto: 'Follow the site (☀/☾)', gtDark: 'Dark', gtLight: 'Light (daytime)', gtComic: 'Comic', base: 'Basemap', bRelief: 'Relief', bSat: 'Satellite', bPlain: 'Plain', bWind: 'Wind speed', pipe: 'Pipeline', flow: 'Wind now', zones: 'Sea zones', liveCov: 'Live data', rotate: 'Auto-rotate', tour: '▶ Tour', labels: 'Labels', sources: 'Sources',
    mView: 'View', mLayers: 'Layers', mAna: 'Analyse', mLayout: 'Layout', mProj: 'Projection', speed: 'Speed', layer: 'Show', lBoth: 'Onshore + offshore', lOn: 'Onshore only', lOff: 'Offshore only', lFd: 'Offshore: foundations',
    fdTitle: 'Foundation type', fdGroup: { mp: 'Monopile', frame: 'Steel frame', fl: 'Floating', other: 'Other fixed', unk: 'Type unknown' },
    fdGroupTip: { mp: 'Monopile', frame: 'Jacket, tripod, tripile', fl: 'Floating: spar, semi-submersible, barge, tension-leg', other: 'Gravity-based, high-rise pile cap, low pile cap, cofferdam, rock-anchored, composite bucket, mixed', unk: 'Fixed-bottom offshore farms not yet checked' },
    fdCov: (n, t, p) => `Type known for ${n} of ${t} farms · ${p} of capacity`, fdIso: 'Click a group to show only it; click again for all', fdNoFarm: 'No operating offshore farms in scope',
    fdLabel: 'Foundation', fdUnknown: 'Type unknown (not yet checked)', fdFloatSub: 'sub-type to be checked', fdFlBy: 'Floating by type', fdSecond: 'second source', fdSrc: 'source', fdDoc: 'Farm-by-farm list',
    fdStep: 'Collected step by step: Europe, floating farms worldwide and Taiwan, Japan, Korea and the USA are done; China and Vietnam are under way, and farms not yet checked show as type unknown', fdProf: 'Foundations (operating offshore farms, by capacity)',
    dimDepth: 'Water depth', dimHub: 'Hub height', dimTower: 'Tower height', dimRotor: 'Rotor diameter', fdScaled: 'Drawn to scale from this farm’s water depth, hub height and rotor diameter; the close-up turbines use the same tower-to-rotor ratio.', fdPartScaled: 'Known values ({v}) to scale, the rest schematic.', fdDimSrc: 'dimension source', portArcs: 'Light-blue arcs on the map link the port to these farms',
    fdYears: 'Offshore capacity added per year (by foundation type)', fdYearsNote: 'By commissioning year, phased farms by phase; decommissioned farms still count in their year',
    hint: 'Drag to rotate · scroll to zoom (down to farms) · click a country or farm to fly there · Space = play/pause · ? = shortcuts',
    hintTouch: 'One finger to rotate · pinch to zoom · tap a country or farm to fly there',
    barTitle: 'Cumulative capacity ranking (MW)', onshore: 'Onshore', offshore: 'Offshore', total: 'Total',
    barFoot: 'Year-end cumulative (MW) · click a bar to focus · Data: IRENA / OWID, GWEC, WFO, EWEA, BTM Consult (1980–99 estimated)',
    world: 'World', worldTotal: 'World total', countriesWith: 'countries with wind power', top15: n => 'World top ' + n, inRegion: n => 'Top ' + n + ' in region',
    cont: { Asia: 'Asia', Europe: 'Europe', 'North America': 'North America', 'South America': 'South America', Africa: 'Africa', Oceania: 'Oceania' },
    turbine: 'Turbine', farm: 'Farm', rotor: 'Rotor Ø', type: { onshore: 'onshore', offshore: 'offshore', floating: 'floating' },
    st: ['operating', 'construction', 'pre-construction', 'announced', 'retired'],
    srcTitle: 'Data sources & notes', msTitle: 'Milestones', farmsTab: 'Farms', profTab: 'Profile', listTab: 'Lists', crumbWorld: 'World', anaGrow: '⤢ Maximise', anaShrink: '⤡ Back to panel', more: 'More', drawer: 'Expand or collapse the panel',
    wTitle: 'What would you like to do?', wSub: 'Four starting points; you can switch from the toolbar at any time.', wExplore: 'Watch wind power grow', wExploreS: 'Play from 1980 to today and watch capacity appear on the globe', wCmp: 'Compare countries', wCmpS: 'Taiwan, China, the US and Denmark side by side: capacity, per capita, share, capacity factor', wLive: 'See right now', wLiveS: 'Which countries report live output, and how much wind is generating now', wStory: 'Hear the story', wStoryS: 'The map flies stop by stop, narrated in both languages', wSkip: 'Just show me today’s map', wAgain: 'Open again from "Start cards" in the Tour menu', tourCards: '✦ Start cards',
    msFocus: 'Click a milestone to jump to that year and fly there',
    play: 'Play', pause: 'Pause', farmLayer: 'Farm layer', farmShown: 'shown', farmNone: 'No farm-level data for this country yet',
    farmsLoading: 'Loading farm data…',
    dens: ['Off', 'Minimal', 'Standard', 'Detailed'],
    tbLabel: 'Turbines', tbModels: n => n + ' models', tbNote: 'The close-up uses the real turbine positions and sizes from USWTDB', tbSrcT: 'U.S. Wind Turbine Database (USGS / Lawrence Berkeley National Laboratory, public domain)', tbOsmNote: 'The close-up uses turbine positions mapped by OpenStreetMap volunteers; the count is the number of mapped turbines and may differ slightly from the real one', tbOsmCr: '© OpenStreetMap contributors', tbOsmT: 'OpenStreetMap data, Open Database License (ODbL)', tbDeNote: 'The close-up uses the turbine positions and sizes in the Federal Network Agency\'s Market Master Data Register (MaStR)', tbDeCr: '© Bundesnetzagentur | MaStR', tbDkNote: 'The close-up uses the turbine positions and sizes in the Danish Energy Agency\'s turbine register (Stamdataregister for vindkraftanlæg)', tbDkCr: 'Energistyrelsen', tbDkT: 'Danish Energy Agency, Stamdataregister for vindkraftanlæg (Vinddata), used under the agency\'s data terms', tbDeT: 'German Federal Network Agency, Marktstammdatenregister; Data licence Germany – attribution – 2.0',
    vnShow: 'Sources and method notes', vnShowT: 'Show or hide the notes on where each figure comes from and how it is worked out', coastLabel: 'Distance to shore', coastNote: 'Straight line to the nearest coastline, estimated from the Natural Earth 1:50m coastline (small islands not included)',
    actLabel: 'Actual yearly output', actCf: 'capacity factor', actNote: (mw, src, iso) => (iso === 'DNK' ? 'Metered generation from ' : iso === 'AUS' ? 'Sum of 5-minute measured output from ' : iso === 'GBR' ? 'Half-hourly totals summed from ' : 'Net generation from ') + src + '; capacity factor on the ' + mw + ' MW ' + (iso === 'USA' ? 'nameplate capacity registered with the EIA' : iso === 'DNK' ? 'registered capacity of the turbines with published production' : iso === 'AUS' ? 'capacity registered with AEMO' : iso === 'GBR' ? 'installed capacity in the site\'s record' : 'capacity stated by Taipower') + ', full years only' + (iso === 'AUS' ? '; measured output includes curtailment and self-curtailment at negative prices' : iso === 'GBR' ? '; measured output includes curtailment (wind farms in Great Britain are often turned down when the grid is congested, above all in Scotland)' : ''), actSrc: { USA: ['the U.S. EIA (Form EIA-923)', 'EIA-923', 'U.S. Energy Information Administration, Form EIA-923 monthly net generation by plant (public domain)'], TWN: ['Taipower open data on its own renewable stations (Taipower-owned farms only)', 'Taipower open data', 'Taiwan Power Company, generation of its own renewable stations (data.gov.tw 17140, Open Government Data License)'], DNK: ['the Danish Energy Agency\'s turbine register (production is published for company-owned turbines only)', 'Energistyrelsen', 'Energistyrelsen, Stamdataregister for vindkraftanlæg (Vinddata, Parkproduktion)'], AUS: ['the SCADA output of each unit published by the Australian Energy Market Operator (AEMO; MMS Data Model monthly archive)', 'AEMO', 'Australian Energy Market Operator (AEMO), MMS Data Model: DISPATCH_UNIT_SCADA, DUDETAIL (credited under AEMO\'s copyright permissions)'], GBR: ['the metered volumes of each generation unit published by Elexon, Great Britain\'s electricity settlement body (B1610 on BMRS)', 'Elexon BMRS', 'Elexon BMRS: B1610 Actual Generation Output Per Generation Unit (credited under the BMRS Data Licence)'] },
    genLabel: 'Estimated yearly output', genNote: (cn, cf, y) => 'capacity × the ' + y + ' average wind capacity factor of ' + cn + ', ' + cf + '% (Ember); an estimate, not a measurement', genOff: '; offshore farms usually run above the national average',
    totalCap: 'Capacity', units: 'units', clickMore: 'Click to zoom in and see photo & links', clickFarm: 'Click to zoom in, draw all its turbines and see photo & links',
    wikiLoading: 'Looking up Wikipedia…', wikiNone: 'No matching Wikipedia article found — try the links below.', wikiOffline: 'Wikipedia is unreachable right now (offline or blocked) — try the links below.',
    lnkWiki: 'Wikipedia', lnkMap: 'Satellite map', lnkPhoto: 'Search photos', lnkGem: 'GEM project page', photoBy: 'Photo: ', photoWiki: 'Wikipedia article image', photoFarmOnly: n => 'Photo of the farm (' + n + '), not of the event',
    whyFirstOff: c => 'First offshore wind farm in ' + c, whyFirstOn: c => 'Earliest onshore wind farm in the dataset for ' + c, whyRecOff: c => 'Largest offshore wind farm in ' + c + ' when commissioned', whyRecOn: c => 'Largest onshore wind farm in ' + c + ' when commissioned', whyTop: c => 'One of the largest wind farms in ' + c,
    tourAuto: 'Auto tour (current focus)', tourStory: { tw: 'Taiwan\'s road to offshore wind', eu: 'Europe offshore: from Vindeby to gigawatts', cn: 'China\'s rise', fl: 'Floating wind' },
    tourStoryT: { tw: 'From two demonstration turbines in 2017 to gigawatt-scale farms: ten years of offshore wind in Taiwan', eu: 'From eleven 450 kW turbines in 1991 to 1.3 GW in one farm: how Europe scaled up offshore wind', cn: 'From Dabancheng to half the world\'s wind power: China in thirty years', fl: 'From one demonstrator to floating farms: taking turbines into deep water' },
    tourEnd: 'Tour finished', decom: 'decommissioned', yearUnknown: 'start year unknown', posStack: 'Schematic position: shares one point with {n} other records (usually a township, county or province centre used as a placeholder), so they are fanned out around it on the map; this is not the real location.', posApprox: 'Approximate position: the source only gives a rough location, or the site located the farm only to its township or county.', tipStack: 'Schematic position (shared placeholder point)', expected: 'expected', pipeNote: 'Pipeline projects appear at the latest year',
    liveNow: 'Live output now', liveLegend: 'Green ring: farms with live data; rotors spin with their current output', liveSee: 'Live details', availability: 'availability', open: 'Open', more: 'Show more', search: 'Search farms',
    fAll: 'All', fOp: 'Operating', fPipe: 'Pipeline', sortMw: 'By size', sortYear: 'By year',
    profCap: 'Year-end total', profRank: 'World rank', profOnOff: 'Onshore / offshore', profTen: '10 years earlier', profGrowth: 'Growth', profShare: 'Share of world',
    profFarms: 'Farms in the dataset', profLargest: 'Largest farm', profEarliest: 'Earliest farm',
    profNone: (n, y, y1) => `${n} had no wind capacity in ${y}; the site’s statistics show the first capacity in ${y1}.`, profToLatest: y => `Go to the latest year (${y})`,
    tourCountry: '▶ Tour this country', seeFarms: 'Farm list', seeLive: 'Taiwan live dashboard →', noWebgl: 'This device cannot run 3D (WebGL); showing the bar race instead.',
    attrWind: 'Wind speed: Global Wind Atlas (DTU, World Bank, CC BY 4.0) · Borders: Natural Earth', windLegT: 'Mean wind speed at 100 m', flowLegT: 'Wind now', zoneLegT: 'Sea zones', zEezA: 'EEZ boundaries: agreed or ruled', zEezM: 'Median lines and 200 NM limits', zEezU: 'Unsettled or disputed (dashed)', zSites: 'Offshore wind areas: Taiwan potential sites, Japan promotion zones, North Sea countries', zSite: 'Potential site', zArea: 'Offshore wind area', zAreaSrc: 'Area sources (all simplified): ', zNote: 'Boundaries from Marine Regions (CC BY 4.0), simplified; they have no legal value and imply no position on any disputed area', zSkip: 'The Hsinchu County site is not drawn: its vertex order cannot be determined', zSrcE: 'Marine Regions', zSrcT: 'Energy Administration open data', zSrcA: 'other countries: see Sources', zErr: 'Sea zones failed to load (offline or data unavailable)', regionEmpty: y => 'The timeline is at ' + y + ' and no farm here was operating yet; move the timeline to the latest year to see them', flowLegSub: '10 m above ground', flowCS: 'Speed', flowCT: 'Turbines', flowT0: '<3 barely turning', flowT1: '3–12 output rising', flowT2: '12–25 full output', flowT3: '>25 shut down', flowTNote: 'Indicative, from 10 m wind: turbine hubs sit at about 80–150 m where the wind is stronger, and cut-in, rated and cut-out speeds vary by model (about 3, 12 and 25 m/s)', flowTime: t => 'Data time ' + t + ' (Taiwan time)', flowYearNote: y => 'The timeline is at ' + y + ', but the wind is today\'s weather, not that year\'s', flowSrc: 'NOAA GFS forecast (public domain)', windLegSrc: 'Global Wind Atlas 3 (DTU / World Bank Group, CC BY 4.0); land and up to about 200 km offshore, dark = no data',
    attrPlain: 'Borders: Natural Earth', credit: '© 2026 Dof Lab, NCUT', attrCaveat: 'Data still being checked, not fully accurate (see Sources)', attrRelief: 'Relief & borders: Natural Earth', attrSat: 'Imagery: NASA Blue Marble · Borders: Natural Earth',
    attrTileRelief: 'Hillshade © Esri, USGS, NASA et al.', attrTileSat: 'Imagery © Esri, Vantor, Earthstar Geographics',
    worldCap: 'Year-end cumulative installed capacity', ltYear: y => y + ' (latest available)', ltCap: 'Latest official figures by country',
    ltWorld: (n, m) => n + ' countries have official figures for this year (up to ' + m + '); the rest carry last year-end',
    ltOk: (m, s) => 'as of ' + m + ' · ' + s, ltCarry: y => 'no official figure yet this year; carries end-' + y, ltEst: ' = the site\'s last year-end figure + this source\'s growth this year (estimate)', ltHatch: 'hatched = carries last year-end',
    pipeTab: 'Pipeline', pipeHead: 'Projects in the pipeline', gemTotals: 'GEM pipeline, Feb 2026 (country totals)',
    pipeCaveat: 'Status and timing change often; coordinates are mostly approximate. Projects and country totals: GEM Feb 2026, plus a list curated in Sep 2026 (Taiwan Round 3 zones, large European offshore projects, etc.).',
    pipeLegendT: 'Pipeline (dashed rings)', pipeInData: (n, mw) => `${n} projects in the data · ${mw}`, pipeSee: 'Pipeline list →',
    coverage: 'Farm-level coverage', covMapped: 'Mapped', covGap: 'Gap (not mapped)', covOver: 'Farm sum exceeds the national total (different scope)',
    lnkSrc: 'Source', tbd: 'timing TBD', auditSrc: 'Official statistics audit',
    lnkOsm: 'OpenStreetMap', lnkWd: 'Wikidata', lnkGwa: 'Wind resource map', lnkGwaT: 'Global Wind Atlas: mean wind speed and other wind-resource data at this site',
    rankHead: y => `Within the country · end of ${y}`, rankHeadPipe: 'Within the country · pipeline projects',
    rankOf: (cn, n) => `of ${n} operating farms listed for ${cn}`, rankOfPipe: (cn, n) => `of ${n} pipeline projects listed for ${cn}`,
    rankNo: k => `#${k}`, rankType: (t, k) => `#${k} ${t.toLowerCase()}`, shareOf: cn => `of ${cn}’s total installed wind capacity`,
    phTitle: 'Phases (dashed = not yet built at the timeline year)',
    near: 'Nearby farms (within 30 km)', nearNone: 'No other listed farm within 30 km.',
    sameOwner: 'Same developer', ownNote: 'Matched by owner name; sources spell names differently, so some may be missing. Same country first, then by capacity.',
    relMore: n => `Show all ${n}`, relMoreT: n => `Show all ${n}`, relCap: n => `${n} more not listed`,
    sceneOff: '🚢 Go out into the farm', sceneOn: '🧭 Walk into the farm', sceneT: 'Sea-level view: stand inside the farm and look around as in a street view, move from stop to stop beside each turbine, or look from a tower base, a nacelle top or the air; "Back to the globe" returns to this view',
    copyLink: 'Copy link to this farm', copyLinkMs: 'Copy link to this milestone', copied: 'Link copied ✓', copyFail: 'Could not copy automatically — copy the link below',
    report: 'Report a data error', reportT: 'Opens a GitHub issue (sign-in needed) pre-filled with the name, coordinates and link',
    btnSearchL: 'Search', night: 'Day/night and city lights (now)', nightLeg: t => '🌙 Day and night for the current time (' + t + ') · City lights: NASA Black Marble 2016 · background only, not wind data', attrNight: 'City lights: NASA Earth Observatory (Black Marble 2016)', shot: 'Save as image (PNG)', shotBars: 'The bar view has no map; switch View back to Map or Map + bars first.', shotDone: n => 'Saved ' + n, shotFail: 'This browser could not save the image.', shotOsm: 'Turbine positions © OpenStreetMap contributors (ODbL)', shotUs: 'Turbine positions: USWTDB (USGS et al., public domain)', kioskT: 'Touch the screen to explore', zIn: 'Zoom in', zOut: 'Zoom out', zHome: 'Re-centre on the current focus or the open farm, north up', zWorld: 'Back to the whole world', navG: 'Map controls', qsPh: 'Find a country, farm, port, event…', qsLabel: 'Search countries, farms, ports, events, milestones and tours', qsList: 'Search results', qsGroups: { ctry: 'Countries & continents', farm: 'Wind farms', port: 'Ports', ev: 'Events', ms: 'Milestones', tour: 'Tours' }, qsNone: 'Nothing matches.', qsAll: q => `Search the Wind farms list for “${q}” and filter by status, type, capacity or year…`, qsAdv: 'Filter the Wind farms list by status, type, capacity or year…', qsHint: 'Chinese or English names; ↑↓ to choose, Enter to open, Esc to close', qsLoading: 'Farm data still loading; countries, ports and events first…', keysT: 'Keyboard shortcuts', navOf: (t, i, n) => t + ' list · ' + i + ' / ' + n, navPrev: 'Previous (press [)', navNext: 'Next (press ])', navT: 'Step through the list',
    keys: [['/', 'Search'], ['Space', 'Play / pause (pauses a tour)'], ['← →', 'Previous / next year (stops during a tour)'], ['+ −', 'Zoom in / out'], ['Home', 'Back to the whole world'], ['[ ]', 'Previous / next entry when the card was opened from a list'], ['Esc', 'Closes dialogs, ends a tour, closes the card, in that order'], ['?', 'Show or hide this help']], keysNote: 'Click the map once first; the keys do nothing while the cursor is in a text box, on a button or in a menu.', btnShips: 'Vessels (illustrative)', shipLegT: '⛴ Vessels are illustrative: not live positions, not to scale', shipLegB: 'Construction vessels (jack-up installer, feeder barge, tugs) at offshore farms under construction; CTVs shuttle to the O&M port the site lists for the farm (inside the farm when none is listed); farms of 400 MW+ whose O&M port is over 40 km away or unknown also get an SOV', btnPorts: '⚓ Ports', portsTab: 'Ports', btnNearL: 'Near me', nearT: 'Find the operating wind farm nearest to you (your position is used only in this browser; it is never sent anywhere or stored)', youHere: '📍 You are here',
    nearWait: 'Finding you…', nearOk: (n, d) => `Nearest operating wind farm: ${n}, about ${d} km away`, nearDeny: 'Location permission was not given: allow location for this site in your browser settings and try again', nearErr: 'Could not get your location; please try again later',
    btnOut: '📊 Output', outTitle: 'Wind farm output', outGen: 'Total output', outCf: 'Capacity factor', outModel: 'Same turbine model', outYear: 'Year',
    outHigh: 'High → low', outLow: 'Low → high', outByN: 'By farm count', outByMed: 'By median', outPh: 'Find a farm or model…', outMed: 'Median', outMedM: 'Dashed line = median for the model',
    outSum: (y, n, g, m) => `${y} · ${n} farms with measured yearly output · ${g} in total · median capacity factor ${m}%`,
    outCov: (iso, y, n, mw, k, kmw, p) => iso === 'TWN' ? `The site lists ${n} farms (${mw}) operating in Taiwan at the end of ${y}; only the ${k} Taipower-owned farms (${kmw}, about ${p}%) have official per-farm yearly output. Private farms (including every offshore farm except Taipower Offshore Phase 1) have no official per-farm figures and are not ranked; their output right now is on the Taiwan live page.`
      : iso === 'GBR' ? `The site lists ${n} UK farms (${mw}) operating at the end of ${y}; ${k} of them (${kmw}, about ${p}%) have a full year metered by Elexon. Per-farm metering exists only for farms with generation units (BM Units) of their own in Elexon's register whose registered names identify the farm; farms embedded in distribution networks (most small onshore farms and a few early offshore ones) have none, and Northern Ireland belongs to a different electricity market. The capacity factor uses the installed capacity in the site's record, and only when the metered peak output reaches 90–105% of it (farms whose units do not line up, or whose capacity is in doubt, are left out); years in which the farm was not yet fully in service the year before are left out too. Measured output includes curtailment: farms are often turned down when the grid is congested, above all in Scotland, so some capacity factors are far below what the local wind could deliver.`
      : iso === 'AUS' ? `The site lists ${n} Australian farms (${mw}) operating at the end of ${y}; ${k} of them (${kmw}, about ${p}%) have a full year measured by AEMO. Only farms on the eastern grid (NEM) have AEMO data, not those in Western Australia or the Northern Territory; units are matched to the site's farms through AEMO's registration list (the same mapping as the live output), and units covering several farms or farms whose AEMO registered capacity differs from the record by 15% or more are left out. New farms often connect in stages and are held to part of their output by AEMO for six months to a year, so a year is left out when the farm was not yet generating in January of the year before or its registered capacity changed. Measured output includes curtailment and self-curtailment at negative prices.`
      : iso === 'DNK' ? `The site lists ${n} Danish farms (${mw}) operating at the end of ${y}; ${k} of them (${kmw}, about ${p}%) match metered output published by the Danish Energy Agency. The agency publishes production for company-owned turbines only, not for those owned by private persons, sole proprietors or partnerships; turbines are matched to the site's farms by location, a farm is used only when their capacity is within 15% of its record (a larger gap usually means unpublished turbines), and years with turbines connected or decommissioned are left out; the capacity factor uses the registered capacity of the turbines with published production.`
      : `The site lists ${n} US farms (${mw}) operating at the end of ${y}; ${k} of them (${kmw}, about ${p}%) have a full year of measured EIA-923 output. EIA plants spread over several farms, farms whose USWTDB and EIA capacities differ by 10% or more, and years with turbines added or retrofitted are left out; the capacity factor uses the capacity registered with the EIA.`,
    outNote: { gen: () => 'Yearly output = net generation in that year. Larger farms usually produce more; to compare output per MW, see "Capacity factor".', cf: () => 'Capacity factor = yearly output ÷ (rated capacity × the hours in the year: 8,760, or 8,784 in a leap year). It mostly reflects the wind at the site, and also downtime, curtailment and the turbine. The dashed line is the median.',
      model: iso => 'Only models that are the sole model of a whole farm, used by two or more farms with measured output in that year. Each dot is a farm: click it to fly there, or press ▾ to list the farms. ' + (iso === 'TWN' ? 'Taiwanese models come from the site\'s farm records; farms whose Taipower station capacity differs from the record by 3% or more (it may include other machines), such as Changgong, are left out, as are the mixed-model Taichung Port and Datan. ' : iso === 'DNK' ? 'Danish models are grouped by make + rotor diameter + unit rating from the agency\'s register (one model is spelled several ways). ' : iso === 'AUS' ? 'Australian models come from the site\'s farm records (most records have none), only when AEMO\'s registered capacity is within 3% of the record. ' : 'Models come from USWTDB (same model and unit rating). ') + 'Differences within a model mostly come from the wind, hub height and downtime or curtailment, not the machine alone.' },
    outGrp: (n, m, lo, hi) => `${n} farms · median ${m}% · ${lo}–${hi}%`, outExpand: 'List the farms', outNoModel: 'No turbine model is used by two or more farms with data in this year.',
    outRank: (y, a, n, b) => `${y}: capacity factor #${a} of ${n}, output #${b}`, outSee: 'See rankings →', outCountry: '📊 Output rankings',
    outIso: { TWN: 'Taiwan · official yearly', TWS: 'Taiwan · live samples', USA: 'United States', AUS: 'Australia', GBR: 'United Kingdom', DNK: 'Denmark · farms', DKT: 'Denmark · single turbines' }, outGenS: 'Average output', outPer: 'Period', outData: 'Data',
    outSumT: (y, n, g, m) => `${y} · ${n} turbines with measured yearly output · ${g} in total · median capacity factor ${m}%`,
    outCovT: (y, n) => `The Danish Energy Agency publishes monthly production for company-owned turbines (not for those owned by private persons, sole proprietors or partnerships); farms metered as a whole (Horns Rev and Anholt, for example) only have a farm total, under "Denmark · farms". Listed here: ${n} individually metered turbines that ran all of ${y}; the capacity factor uses the registered unit rating, and values outside 5–65% (mostly downtime or data errors) are left out.`,
    outCreditAU: 'Source: Australian Energy Market Operator (AEMO), MMS Data Model (DISPATCH_UNIT_SCADA, DUDETAIL)', outTermsAU: 'AEMO copyright permissions', outCreditGB: c => 'Source: Elexon BMRS (B1610, metered output of each generation unit)' + (c ? '. ' + c : ''), outTermsGB: 'BMRS Data Licence',
    outCredit: m => 'Data: Energistyrelsen (Danish Energy Agency), Stamdataregister for vindkraftanlæg (turbine register, Vinddata and Parkproduktion)' + (m ? ', retrieved ' + m : ''), outTerms: 'terms of use', outTurbErr: 'The single-turbine data could not be loaded.',
    outNoteT: { gen: () => 'Yearly output = metered production in that year. Larger turbines usually produce more; to compare output per MW, see "Capacity factor".',
      cf: () => 'Capacity factor = yearly output ÷ (registered unit rating × the hours in the year: 8,760, or 8,784 in a leap year). It mostly reflects the wind at the site and the hub height, and also downtime and age. The dashed line is the median.',
      model: () => 'Grouped by make + rotor diameter + unit rating from the register (one model is spelled several ways; the name is the most common spelling), only groups with 5 or more turbines reporting in that year. Each dot is a turbine, drawn as a distribution (1-point bins) when there are many; click to fly to the turbine, or press ▾ to list them. Differences within a model mostly come from the wind, hub height and downtime.' },
    outGrpT: (n, m, lo, hi) => `${n} turbines · median ${m}% · ${lo}–${hi}%`, outExpandT: 'List the turbines', outPhT: 'Find a municipality or model…',
    outSpec: (rd, u) => `rotor ${rd} m · ${u} each`, outConn: y => `connected ${y}`, outBin: (a, n) => `capacity factor ${a}–${a + 1}%: ${WW.int(n)} turbine${n === 1 ? '' : 's'}`,
    turbNoModel: 'Model unknown', turbMuni: m => `${m} Municipality`, turbTag: 'Single turbine',
    turbNote: u => `Metered production from the Danish Energy Agency's turbine register; capacity factor on the registered unit rating of ${u}, full years only.`,
    turbRank: (y, a, n) => `${y}: capacity factor #${a} of ${n} individually metered Danish turbines.`,
    outPerOpt: (v, first) => v === 'all' ? `All (since ${first})` : `Last ${v} days`,
    outSumS: (a, b, n, k, m) => `${a} to ${b} · ${n} samples · ${k} grid units · median capacity factor ${m}%`,
    outSrcS: ['Taipower live data', 'Taiwan Power Company, real-time generation by unit (data.gov.tw 8931, Open Government Data License)'],
    outCovS: sk => 'Grid units as named in Taipower\'s live data (Greater Changhua 1 & 2a, for example, is split into two units), private farms included. The scraper records each unit\'s instantaneous output on every run (about every 30 minutes; about every 2 hours before 22 Oct 2026); average output is the mean of these samples, and the capacity factor counts only times when Taipower lists the unit\'s capacity. Checked against July 2026, the sampled capacity factors of Taipower\'s 7 own farms are within 0–2 percentage points of the official monthly generation.' +
      (sk.length ? ' Not ranked (in testing or too few samples): ' + sk.join(', ') + '.' : '') + ' Taipower\'s "other Taipower-owned" and "other purchased wind" rows combine several farms and are left out.',
    outSampErr: 'The live sample archive could not be loaded.',
    outNoteS: { gen: () => 'Average output = mean of the sampled outputs over the period (MW): an estimate from instantaneous values, not official generation. Larger units usually score higher; to compare efficiency, see "Capacity factor".',
      cf: () => 'Sampled capacity factor = sum of sampled output ÷ sum of listed capacity at the same times. It reflects only the chosen period: Taiwan\'s windy season is the winter monsoon, so summer (about May–September) values are far below the yearly figure. The dashed line is the median.',
      model: () => 'Only models that are the sole model of the unit\'s farm, with two or more units reporting; units of one farm appear side by side. Each dot is a grid unit; click it to fly to its farm. Differences mostly come from the wind, location and downtime, not the machine alone.' },
    outSmp: n => `${n} samples`, outGrpS: (n, m, lo, hi) => `${n} units · median ${m}% · ${lo}–${hi}%`,
    sampLabel: 'Live samples (last 90 days)', sampVal: (o, c) => `average output ${o} · capacity factor ${c}%`,
    sampNote: (a, b, u, part) => `${a} to ${b}, Taipower live data sampled every 30 minutes to 2 hours (${u}); an estimate from samples, not official yearly generation, and summer is the low-wind season.` + (part ? ' Some units are still in testing; only units with a listed capacity count.' : ''),
    fsPh: 'Search farms, developers, turbines, countries or ports…', fsSt: 'Status', fsTy: 'Type', fsMin: 'Size', fsYear: 'Year', fsSort: 'Sort', fsAny: 'Any', fsName: 'Name',
    fsClear: 'Clear filters', fsWorld: 'Search worldwide', fsScope: s => `Scope: ${s}`, fsCount: (n, mw) => `${n} matching · ${mw}`, fsAll: (n, mw) => `${n} farms · ${mw}`,
    fsMatch: 'Matching: ', fsOp: (n, mw) => `${n} operating · ${mw}`, fsRet: (n, mw) => `${n} retired · ${mw}`, fsPipe: (n, mw) => `${n} in the pipeline · ${mw}`, fsPipeGo: 'pipeline only', fsPipeHead: n => `Pipeline projects (construction, pre-construction, announced) · ${n}`,
    partly: 'partly connected', partlyT: (y0, y1) => 'connected in phases from ' + y0 + ', completion expected in ' + y1, fsMapOnly: 'The map shows only the matching farms', fsHidden: (y, n) => `Timeline at ${y}: ${n} of them are not on the map for this year (not built yet, decommissioned, or pipeline projects with “Pipeline” off)`, fsToLatest: 'Go to the latest year',
    fsHud: n => `🔍 Filter on: the map shows only the ${n} matching farms`, fsNone: 'No farms match.', fsKey: 'Press / to search',
    role: { marshalling: 'Marshalling', foundation: 'Foundations', tower: 'Towers', blade: 'Blades', nacelle: 'Nacelles', cable: 'Cables', floating: 'Floating assembly', om: 'O&M base' },
    portTag: 'Port', portDev: 'in development', portOld: 'no longer active', portSince: y => `since ${y}`, portFarms: 'Wind farms served', portOther: 'Other projects: ',
    portSrcT: 'Sources', portsHead: n => `${n} ports listed`, portNone: 'No listed ports in this area.', portsAll: 'All ports →', copyLinkPort: 'Copy link to this port',
    portNote: 'Offshore wind marshalling, manufacturing and O&M ports (compiled Sep 2026, each with sources). Orange anchor = in use, dashed = in development, grey = offshore wind role has ended. On the map a port appears with the timeline: from its opening year or from when the first farm it served appears on the map, whichever is earlier; ports in development or with no known year appear at the latest year.',
    btnEvents: '⚑ Events', evTab: 'Events', evCat: { ms: 'Milestone', inc: 'Incident / failure', pol: 'Policy & society' }, evPh: 'Search events, farms, countries, turbines…',
    evHead: n => `${n} events listed`, evNone: 'No matching events in this area.', evLater: (y, n) => `Timeline at ${y}: ${n} more happen later`,
    evNote: 'Major events and incidents verified by hand in Sep 2026 (each with a primary source from a regulator or the owner); an event appears once the timeline reaches its year, and 2026 events show at the latest year. Red = incident / failure, white = milestone, purple = policy & society. Events without coordinates are listed here only.',
    evStage: 'Stage', evMw: 'Farm size', evMwEvent: 'Affected', evFd: 'Foundation', evDeaths: n => `${n} dead`, evStack: n => `${n} more event${n > 1 ? 's' : ''} here: tap to zoom in, or see the Events tab`, clusN: n => `${n} ports and events around here`, clusHint: 'Click to zoom in and separate them',
    clusNote: 'In continent and world views nearby ports and events merge into one count bubble (ring colours = kinds, number = total); click it to zoom in and separate them.', evInjured: n => `${n} injured`,
    evCap: 'Capacity basis', evStart: 'Start', evCod: 'Completion / operation', evNoteT: 'Note', evCoord: 'Coordinates', evPosFarm: 'The event has no coordinates of its own; it is placed at the linked farm.', evNoPos: 'No coordinates; not shown on the map.',
    evFarms: 'Related farms', evOfFarm: 'Related events', evSrcT: 'Sources', evOrg: 'Main source', evChecked: d => `verified ${d}`, evPhoto: 'Photo page (not reproduced here; see rights note)', copyLinkEv: 'Copy link to this event',
    evDatePrec: { m: ' (month only)', y: ' (year only)' },
    ind: 'Colour by', indNone: 'None', indCap: 'Capacity', indPc: 'Per capita', indShare: 'Wind share of generation', indCf: 'Capacity factor', indAdd: 'Added this year',
    indUnit: { cap: 'MW', pc: 'W per person', share: '%', cf: '%', add: 'MW' }, indNA: 'no data', indNeg: 'net decrease this year',
    indLegT: { cap: 'Cumulative capacity at year end', pc: 'Wind capacity per person (year-end capacity ÷ population)', share: 'Wind share of national electricity generation', cf: 'Average wind capacity factor (national)', add: 'Capacity added in the year (difference of year-end totals)' },
    indSrc: { cap: 'national statistics on this site', pc: 'national statistics on this site ÷ Our World in Data population (CC BY 4.0)', share: 'Ember, Yearly Electricity Data (CC BY 4.0)', cf: 'Ember, Yearly Electricity Data (CC BY 4.0); generation ÷ (mean of the two year-end capacities × hours in the year)', add: 'national statistics on this site' },
    indNote: { cap: '', pc: y => `population data end in ${y}; later years use that value`, share: y => `Ember data end in ${y}; later years carry it forward`, cf: y => `national average, including curtailment and partial years of new turbines; values outside 5–60% are left out. Ember data end in ${y}`, add: 'years with more decommissioning than new build are negative and not coloured' },
    indYear: y => `${y}`, indDataYear: y => ` (${y} data)`, indRank: 'rank', indBars: k => 'Ranking by ' + k.toLowerCase(), indTip: 'Coloured by the “Colour by” menu; countries without data stay uncoloured',
    profPc: 'Per capita', profWShare: 'Wind share of generation', profCf: 'Capacity factor (national average)', profAdd: 'Added this year', addYears: 'Capacity added each year', addYearsNote: 'Year-on-year difference of the year-end totals; years with more decommissioning than new build are negative',
    btnCmp: '⚖ Compare', cmpTitle: 'Country comparison', cmpPick: 'Pick 2–4 countries', cmpNone: '(none)', cmpYear: 'Year', cmpChart: 'Cumulative capacity (MW)', cmpOnOff: 'Onshore / offshore',
    cmpRows: { cap: 'Capacity at year end (MW)', on: 'Onshore (MW)', off: 'Offshore (MW)', rank: 'World rank', share: 'Share of world', add: 'Added this year (MW)', add5: 'Added in the last 5 years (MW)', x10: y => `Growth over 10 years (from ${y})`, pc: 'Per capita (W per person)', wshare: 'Wind share of generation', cf: 'Capacity factor (national average)', farms: 'Operating farms on this site', farmsMw: 'Their capacity (MW)', big: 'Largest farm' },
    cmpNote: 'Capacities are the site’s national statistics (IRENA, the Energy Administration, JWPA and others; see “Sources”); per-capita capacity uses Our World in Data’s population (CC BY 4.0); wind share and capacity factor come from Ember’s yearly electricity data (CC BY 4.0) and stop at Ember’s latest year. The capacity factor is a national average including curtailment and partial years, good for rough comparison only.',
    cmpAddTw: 'Add Taiwan', cmpLink: 'Copy link', cmpCopied: 'Copied',
    btnMk: '🏭 Makers & owners', mkTitle: 'Turbine makers and owners', mkScope: 'Scope', mkMaker: 'Turbine makers', mkOwner: 'Owners', mkAll: 'All', mkOn: 'Onshore', mkOff: 'Offshore', mkYear: 'Year',
    mkLoading: 'Loading…', mkNone: 'No usable data for this scope.', mkOther: 'Other makers', mkOtherOwn: 'Other owners', mkUnknown: 'Unknown',
    mkCov: (k, t, p, y) => 'End of ' + y + ': ' + t + ' in the site’s farm records, ' + k + ' with a known maker (' + p + '%)', mkLow: 'Less than half of the capacity has a known maker, so these shares are not the market share of this scope.',
    mkShare: 'Share of known', mkAdds: 'Capacity added each year (by maker)', mkAddsNote: 'By commissioning year; phased farms by the year on the site’s record; faded = maker unknown',
    mkNoteM: 'Sources: USWTDB per-turbine manufacturers for the US (public domain), MaStR per-turbine manufacturers for Germany (mixed farms split by each maker’s capacity), the turbine field of the site’s farm records elsewhere; records naming several makers without their capacities count as unknown. OpenStreetMap tags are not used (ODbL). Brands are folded along their history: NEG Micon, MHI Vestas → Vestas; Siemens, Gamesa, Bonus, Adwen → Siemens Gamesa; Enron Wind, Zond, Tacke, Alstom → GE Vernova; Acciona Windpower → Nordex; REpower → Senvion. This is capacity with a known maker in the site’s data, not an annual market-share statistic (those are paid reports).',
    mkCovO: (k, t, p) => 'Operating units in GEM: ' + t + ', ' + k + ' with a known owner (' + p + '%)', mkLowO: 'Less than half of the capacity has a known owner; treat the ranking as indicative.', mkShareO: 'Share of known',
    mkNoteO: 'Source: Global Energy Monitor, Global Wind Power Tracker, February 2026 release (CC BY 4.0), owners of operating units with capacity split by their stakes; this is the current ownership and does not follow the timeline. Subsidiaries are merged only when the group’s name is part of their own (e.g. Enel Green Power España → Enel); those whose parent is not in the name (e.g. Longyuan Power of CHN Energy, Avangrid of Iberdrola) are listed separately, so a group may own more than shown.',
    mkOffOnly: 'Owners are not split by onshore; showing all',
  }
};
let lang = WW.lang;
/* 單檔公開版（tools/build_globe_lite.py）：只有陸域、離岸與規劃中三個基本圖層——不載入港口、水下基礎、事件、里程碑導覽與即時出力 */
const LITE = !!(WW.standalone && WW.standalone.lite);
const T = k => I18N[lang][k];
const L = (zh, en) => lang === 'en' ? en : zh;

/* ================= markup ================= */
const loadingEl = $('globe-loading');     // 資料載入完成前保留「載入中」遮罩
host.innerHTML = `
<div id="g-top">
  <span class="gtitle" data-gi="title"></span>
  <div class="ggrp"><label for="g-regionSel" data-gi="region"></label><select id="g-regionSel" aria-label="範圍 · Focus"></select></div>
  <span class="gmenu"><button id="g-btnSearch" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="g-pSearch"><span aria-hidden="true">🔍</span><span class="gbl" data-gi="btnSearchL"></span></button>
    <div id="g-pSearch" class="gmp" hidden><input type="search" id="g-qs" role="combobox" aria-expanded="false" aria-controls="g-qsList" aria-autocomplete="list" autocomplete="off" spellcheck="false"><div id="g-qsList" role="listbox"></div><div id="g-qsFoot"></div></div></span>
  <button id="g-btnNear" type="button" hidden><span aria-hidden="true">📍</span><span class="gbl" data-gi="btnNearL"></span></button>
  <span class="gmenu gphx"><button id="g-mView" type="button" class="gmb" aria-haspopup="true" aria-expanded="false" aria-controls="g-pView"><span data-gi="mView"></span><i class="gcar"></i></button>
    <div id="g-pView" class="gmp" hidden>
      <div class="gmrow"><span class="gml" data-gi="mLayout"></span><div class="gseg" id="g-viewSeg" role="group"><button data-view="map" class="active" data-gi="vMap"></button><button data-view="split" data-gi="vSplit"></button><button data-view="bars" data-gi="vBars"></button></div></div>
      <div class="gmrow"><span class="gml" data-gi="mProj"></span><div class="gseg" id="g-modeSeg" role="group"><button data-mode="globe" class="active" data-gi="mGlobe"></button><button data-mode="flat" data-gi="mFlat"></button></div></div>
      <div class="gmrow"><label class="gml" for="g-baseSel" data-gi="base"></label><select id="g-baseSel"><option value="relief" data-gi="bRelief"></option><option value="sat" data-gi="bSat"></option><option value="plain" data-gi="bPlain"></option><option value="wind" data-gi="bWind"></option></select></div>
      <div class="gmrow"><label class="gml" for="g-themeSel" data-gi="gtheme"></label><select id="g-themeSel"><option value="auto" data-gi="gtAuto"></option><option value="dark" data-gi="gtDark"></option><option value="light" data-gi="gtLight"></option><option value="comic" data-gi="gtComic"></option></select></div>
      <div class="gmrow"><label class="gml" for="g-densSel" data-gi="labels"></label><select id="g-densSel"><option value="0"></option><option value="1" selected></option><option value="2"></option><option value="3"></option></select></div>
      <button id="g-btnRotate" type="button" class="gmt" aria-pressed="false"><i class="gtk"></i><span data-gi="rotate"></span></button>
      <button id="g-btnNight" type="button" class="gmt" aria-pressed="false"><i class="gtk"></i><span data-gi="night"></span></button>
      <button id="g-btnShot" type="button" class="gmt"><span aria-hidden="true">📷</span><span data-gi="shot"></span></button>
    </div></span>
  <span class="gmenu gphl"><button id="g-mLayers" type="button" class="gmb" aria-haspopup="true" aria-expanded="false" aria-controls="g-pLayers"><span data-gi="mLayers"></span><b class="gmc" id="g-layerCount" hidden></b><i class="gcar"></i></button>
    <div id="g-pLayers" class="gmp" hidden>
      <button id="g-btnPipe" type="button" class="gmt" aria-pressed="true"><i class="gtk"></i><i class="gsw dash p1"></i><span data-gi="pipe"></span><b class="gmn" id="g-nPipe"></b></button>
      <button id="g-btnPorts" type="button" class="gmt" aria-pressed="true"><i class="gtk"></i><i class="gsw" style="background:var(--port)"></i><span data-gi="btnPorts"></span><b class="gmn" id="g-nPorts"></b></button>
      <button id="g-btnShips" type="button" class="gmt" aria-pressed="true"><i class="gtk"></i><i class="gsw" style="background:#f28c28"></i><span data-gi="btnShips"></span></button>
      <button id="g-btnEvents" type="button" class="gmt" aria-pressed="true"><i class="gtk"></i><i class="gsw" style="background:var(--ev-inc)"></i><span data-gi="btnEvents"></span><b class="gmn" id="g-nEvents"></b></button>
      <button id="g-btnZones" type="button" class="gmt" aria-pressed="false"><i class="gtk"></i><i class="gsw zline"></i><span data-gi="zones"></span></button>
      <button id="g-btnLiveCov" type="button" class="gmt" aria-pressed="false"><i class="gtk"></i><i class="gsw cvsw full"></i><span data-gi="liveCov"></span></button>
      <button id="g-btnFlow" type="button" class="gmt" aria-pressed="false"><i class="gtk"></i><i class="gsw flow"></i><span data-gi="flow"></span></button>
      <div class="gmsep"></div>
      <div class="gmrow"><label class="gml" for="g-layerSel" data-gi="layer"></label><select id="g-layerSel"><option value="both" data-gi="lBoth"></option><option value="on" data-gi="lOn"></option><option value="off" data-gi="lOff"></option><option value="fd" data-gi="lFd"></option></select></div>
      <div class="gmrow"><label class="gml" for="g-indSel" data-gi="ind"></label><select id="g-indSel"><option value="" data-gi="indNone"></option><option value="cap" data-gi="indCap"></option><option value="pc" data-gi="indPc"></option><option value="share" data-gi="indShare"></option><option value="cf" data-gi="indCf"></option><option value="add" data-gi="indAdd"></option></select></div>
    </div></span>
  <span class="gmenu gphx"><button id="g-mAna" type="button" class="gmb" aria-haspopup="true" aria-expanded="false" aria-controls="g-pAna"><span data-gi="mAna"></span><i class="gcar"></i></button>
    <div id="g-pAna" class="gmp" hidden>
      <button id="g-btnOut" type="button" class="gmt" aria-haspopup="dialog" data-gi="btnOut"></button>
      <button id="g-btnCmp" type="button" class="gmt" aria-haspopup="dialog" data-gi="btnCmp"></button>
      <button id="g-btnMk" type="button" class="gmt" aria-haspopup="dialog" data-gi="btnMk"></button>
    </div></span>
  <button id="g-btnMore" type="button" aria-expanded="false" title="">⋯</button>
  <span class="gsp"></span>
  <span class="gtourwrap gphx"><button id="g-btnTour" type="button" data-gi="tour" aria-haspopup="true"></button><span id="g-tourMenu" hidden></span></span>
  <button id="g-btnSources" type="button" class="gphx" data-gi="sources"></button>
</div>
<div id="g-stage" class="mapOnly">
  <div id="g-mapPane">
    <canvas id="g-gl" aria-label="3D globe"></canvas>
    <div id="g-clus" aria-hidden="true"></div>
    <div id="g-ports" aria-hidden="true"></div>
    <div id="g-events" aria-hidden="true"></div>
    <div id="g-labels"></div>
    <div id="g-hud"><div id="g-yearBig">1980<small></small></div><div id="g-worldStat"></div></div>
    <div id="g-msPanel">
      <div class="ph"><div class="gcrumb" id="g-crumb"></div><div class="phrow"><span class="gseg"><button id="g-tabProf" type="button" class="active" data-gi="profTab"></button><span class="gmenu"><button id="g-tabList" type="button" class="gmb" aria-haspopup="true" aria-expanded="false" aria-controls="g-pList"><span id="g-tabListLabel"></span><i class="gcar"></i></button>
        <div id="g-pList" class="gmp" hidden><button id="g-tabMs" type="button" class="gmt"><span data-gi="msTitle"></span><b class="gmn" id="g-nMs"></b></button><button id="g-tabFarms" type="button" class="gmt"><span data-gi="farmsTab"></span><b class="gmn" id="g-nFarms"></b></button><button id="g-tabPipe" type="button" class="gmt"><span data-gi="pipeTab"></span><b class="gmn" id="g-nPipeL"></b></button><button id="g-tabPorts" type="button" class="gmt"><span data-gi="portsTab"></span><b class="gmn" id="g-nPortsL"></b></button><button id="g-tabEvents" type="button" class="gmt"><span data-gi="evTab"></span><b class="gmn" id="g-nEventsL"></b></button></div></span><span class="gmenu"><button id="g-tabAna" type="button" class="gmb" aria-haspopup="true" aria-expanded="false" aria-controls="g-pAna2"><span data-gi="mAna"></span><i class="gcar"></i></button>
        <div id="g-pAna2" class="gmp" hidden><button id="g-pnOut" type="button" class="gmt" data-gi="btnOut"></button><button id="g-pnCmp" type="button" class="gmt" data-gi="btnCmp"></button><button id="g-pnMk" type="button" class="gmt" data-gi="btnMk"></button></div></span></span><button id="g-msToggle" type="button" aria-label="collapse">–</button></div></div>
      <div class="gpbody prof" id="g-profBody"></div>
      <div class="gpbody" id="g-msList" hidden></div>
      <div class="gpbody" id="g-farmList" hidden></div>
      <div class="gpbody" id="g-pipeList" hidden></div>
      <div class="gpbody" id="g-portList" hidden></div>
      <div class="gpbody" id="g-evList" hidden></div>
      <div class="gpbody gana" id="g-anaBody" hidden></div>
    </div>
    <div id="g-legStack"><div id="g-fdLegend" hidden></div><div id="g-indLegend" hidden></div><div id="g-cvgLegend" hidden></div><div id="g-zoneLegend" hidden></div><div id="g-flowLegend" hidden></div><div id="g-windLegend" hidden></div><div id="g-pipeLegend" hidden></div><div id="g-shipLegend" hidden></div><div id="g-liveLegend" hidden></div><div id="g-nightLegend" hidden></div></div><div id="g-hint"></div><div id="g-attr"></div><div id="g-notice" role="status"></div><div id="g-tip"></div>
    <div id="g-welcome" hidden></div>
    <div id="g-nav" role="group"><button type="button" id="g-zIn">＋</button><button type="button" id="g-zOut">−</button><button type="button" id="g-zHome"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 11 8H5z" fill="#e2574c"/><path d="M8 14.5 5 8h6z" fill="currentColor"/></svg></button><button type="button" id="g-zWorld"><span aria-hidden="true">🌐</span></button></div>
    <div id="g-keys" hidden></div>
    <div id="g-kiosk" hidden><b></b><span></span></div>
    <div id="g-cap" aria-live="polite"></div>
    <div id="g-infoCard" role="dialog" aria-label="風場、里程碑、港口或事件的資訊卡 · Farm, milestone, port or event card"><button class="gx" type="button" aria-label="close">✕</button><div class="cnav" role="group" hidden><button type="button" class="cnp">‹</button><span class="cnl"></span><button type="button" class="cnn">›</button></div><div class="cb"></div>
      <div id="g-tourBar"><button class="tprev" type="button" aria-label="previous">⏮</button><button class="tp" type="button" aria-label="pause">❚❚</button><button class="tnext" type="button" aria-label="next">⏭</button><span class="cnt"></span><div class="prog"><i></i></div><button class="tx" type="button" aria-label="exit">✕</button></div>
    </div>
  </div>
  <div id="g-barPane"><div class="gin">
    <div id="g-barHead"><h2 data-gi="barTitle"></h2><div class="yr" id="g-barYear">1980</div></div>
    <div class="glegend"><span><i class="gsw" style="background:var(--on)"></i><span data-gi="onshore"></span></span><span><i class="gsw" style="background:var(--off)"></i><span data-gi="offshore"></span></span><span id="g-barScope"></span></div>
    <div id="g-bars"><div id="g-axis"></div></div>
    <div id="g-barFoot" data-gi="barFoot"></div>
  </div></div>
</div>
<div id="g-bottom">
  <button id="g-play" type="button">▶</button>
  <div id="g-yearNow">1980</div>
  <input type="range" id="g-slider" min="1980" max="2026" step="0.02" value="1980" aria-label="年份 · Year">
  <div class="ggrp"><label for="g-speedSel" data-gi="speed"></label><select id="g-speedSel"><option value="0.1"></option><option value="0.2"></option><option value="0.333"></option><option value="0.5"></option><option value="1" selected></option><option value="2"></option><option value="4"></option></select></div>
</div>
<div id="g-modal"><div class="box"><button class="gclose" id="g-modalClose" type="button" aria-label="close">✕</button><div id="g-modalBody" class="gana"></div></div></div>`;
host.querySelectorAll('[data-gi]').forEach(el => { const v = T(el.dataset.gi); if (typeof v === 'string') el.textContent = v; });   // 資料還沒到就先把工具列與圖例的文字畫出來（LCP）

if (loadingEl) { loadingEl.classList.add('gload'); host.appendChild(loadingEl); }

/* ================= helpers ================= */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const D2R = Math.PI / 180;
const esc = WW.esc;
/* 容量一律以 MW 顯示（千分位），數字更有感 */
const fmtMW = mw => (mw < 10 ? (Math.round(mw * 10) / 10).toLocaleString('en-US') : WW.int(mw)) + ' MW';
const fmtAxis = mw => WW.int(mw);
const cname = c => lang === 'zh' ? c.zh : c.name;
const fname = f => (lang === 'zh' && f.zh) ? f.zh : f.name;
const isTouch = matchMedia('(pointer: coarse)').matches;
const PHONE = window.innerWidth <= 640;                             // 手機版面（底部抽屜）；與 globe.css 的 640px 斷點一致

let D = null, YEARS, Y0, Y1, C, byIso = {}, DATA_Y, LT = null;     // DATA_Y：年度統計的最後一年；LT：之後的「最新可得」年份
const S = { year: 1980, playing: false, speed: 1, mode: 'globe', view: 'map', region: 'WORLD', layer: 'both', rotate: false, density: 1, lastT: 0, modeT: 0, ind: '',
  pipe: WW.store.get('ww_globe_pipe', '1') === '1', base: WW.store.get('ww_globe_base', 'relief') };
if (!['relief', 'sat', 'plain', 'wind'].includes(S.base)) S.base = 'relief';
let active = false, running = false, farmsReady = false, firstEnter = true;

function valAt(arr, y) {
  const i = Math.floor(y) - Y0;
  if (i <= 0) return arr[0] * clamp(y - Y0 + 1, 0, 1);
  if (i >= arr.length - 1) return arr[arr.length - 1];
  return arr[i] + (arr[i + 1] - arr[i]) * (y - Math.floor(y));
}
const atLT = () => !!LT && Math.floor(S.year + 1e-6) >= LT.year;        // 時間軸在「最新可得」年份
const carried = c => atLT() && !c.lt;                                   // 這一國還沒有今年的官方數字
function ltLine(c) {                                                    // 國家：今年數字的來源或「沿用去年底」
  if (!atLT()) return '';
  if (!c) return T('ltWorld')(LT.n, LT.range);
  return c.lt ? T('ltOk')(c.lt.asof, c.lt.src[lang === 'zh' ? 0 : 1]) : T('ltCarry')(DATA_Y);
}
function capOf(c, y) {
  const on = valAt(c.on, y), off = valAt(c.off, y);
  const a = S.layer === 'off' || S.layer === 'fd' ? 0 : on, b = S.layer === 'on' ? 0 : off;
  return { on: a, off: b, tot: a + b };
}
function inScope(iso, region) {
  region = region || S.region;
  if (region === 'WORLD') return true;
  if (region.startsWith('C:')) return !!byIso[iso] && byIso[iso].cont === region.slice(2);
  return iso === region;
}
const inRegion = c => inScope(c.iso);
function scopeName(region) {
  region = region || S.region;
  if (region === 'WORLD') return L('全球', 'the world');
  if (region.startsWith('C:')) return T('cont')[region.slice(2)];
  return byIso[region] ? cname(byIso[region]) : region;
}
function layerOk(type) { return S.layer === 'both' || (S.layer === 'on' ? type === 'onshore' : type !== 'onshore'); }
/* 地圖上要不要畫：水下基礎圖層只畫營運中的離岸風場（規劃中的虛線環顏色會和「其他固定式」「型式不詳」混淆），可再只看一組 */
function layerChanged() {
  clusters.forEach((g, f) => removeCluster(f));              // 風機群的材質依圖層不同，下一次更新時重建
  const pk = $('g-ports'); if (pk) pk.classList.toggle('fdm', S.layer === 'fd'); const ck = $('g-clus'); if (ck) ck.classList.toggle('fdm', S.layer === 'fd');   // 港口的橘色和「鋼構框架」太像：這一層改用中性樣式
}
function showFarm(f) { return layerOk(f.type) && (S.layer !== 'fd' || (!f.pipe && (!S.fdOnly || fdGroup(f) === S.fdOnly))); }
const PIPE_HEX = [0, 0xe3eaf5, 0x9fb0c9, 0x6a7c97];                // 興建中 → 前期開發 → 已宣布（有序；深色越接近完工越亮，淺色越深；見 DATA_PAL）
const stCls = f => f.st === 1 ? 'p1' : f.st === 2 ? 'p2' : f.st === 3 ? 'p3' : f.st === 4 ? 'ret' : (f.type === 'onshore' ? 'on' : f.type === 'floating' ? 'floating' : 'off');
/* 分期併網中的營運風場：已有機組併網發電、其餘分期還沒完工（分期表的最後一年在時間軸之後）；卡片與清單加「部分併網」標籤。
   An operating farm still connecting in phases (turbines generating, later phases not yet built: the last phase year is after
   the timeline year); the card and lists add a "partly connected" tag. */
const phEnd = f => f.ph ? f.ph.reduce((m, p) => Math.max(m, p[0] || 0), 0) : 0;
const partlyAt = (f, y) => !f.pipe && !!f.ph && f.ph.length > 1 && phEnd(f) - BUILD > (y == null ? S.year : y);
const partlyTag = f => partlyAt(f) ? '<span class="gtag partly" title="' + esc(T('partlyT')(f.year, phEnd(f))) + '">' + esc(T('partly')) + '</span>' : '';

/* ================= boot ================= */
let THREEOK = true;
let STATS = null;                                                 // data/global/country_stats.json：各國容量因數（tools/build_country_stats.py）
let IND = null;                                                   // data/global/country_indicators.json：Ember 風電占比、容量因數與 OWID 人口（tools/build_country_indicators.py）
const ready = Promise.all([WW.globalData(), WW.getJSON(WW.DATA.borders), WW.getJSON(WW.DATA.stats).catch(() => null), WW.getJSON(WW.DATA.indicators).catch(() => null)]).then(([G, B, ST, IX]) => {
  STATS = ST; IND = IX;
  D = Object.assign({}, G, { borders: B.borders, ringIso: B.ringIso, farms: [] });
  DATA_Y = G.years[G.years.length - 1];
  // 「最新可得」年份（country_stats.json 的 latest）：有今年官方數字的國家用它，其他國家沿用去年底（c.lt＝null）。
  // 首頁也用同一份 wind_global.json：這裡複製陣列與國家物件，不改到共用的資料
  LT = ST && ST.latest && ST.latest.year === DATA_Y + 1 ? ST.latest : null;
  if (LT) {
    D.years = G.years.concat([LT.year]);
    D.countries = G.countries.map(c => { const u = LT.countries[c.iso] || null, k = c.on.length - 1;
      return Object.assign({}, c, { on: c.on.concat([u ? u.on : c.on[k]]), off: c.off.concat([u ? u.off : c.off[k]]), lt: u }); });
    const ms = Object.values(LT.countries).map(u => u.asof).sort();
    LT.n = ms.length; LT.range = ms.length ? (ms[0] === ms[ms.length - 1] ? ms[0] : ms[0] + '–' + ms[ms.length - 1].slice(5)) : '';
  }
  YEARS = D.years; Y0 = YEARS[0]; Y1 = YEARS[YEARS.length - 1]; C = D.countries;
  C.forEach(c => { byIso[c.iso] = c; });
  S.year = Y0;
  $('g-slider').min = Y0; $('g-slider').max = Y1;
  init();
  loadFarms();
  if (LITE) liteSetup(); else { portsP = loadPorts(); fdP = loadFoundations(); loadEvents(); }
  // 文字先畫出來（工具列、側欄、圖例），底圖紋理、國界與符號等重的建置放到下一個畫面之後，手機上才不會卡住兩三秒才看到任何東西
  return new Promise(res => requestAnimationFrame(() => setTimeout(() => { initScene(); res(); }, 0)));
});
/* 風場層：平常先載精簡檔（畫點、清單、篩選用的欄位，約 0.8 MB 壓縮後），卡片與搜尋要的業主、機型、說明、出處另一個檔在之後補上；
   單檔版已內嵌完整檔，直接用它 */
function loadFarms() {
  if (WW.standalone) { WW.getJSON(WW.DATA.farms).then(expandFarms).catch(farmsFailed); return; }
  WW.getJSON(WW.DATA.farmsCore).then(J => { expandFarms(J); return WW.getJSON(WW.DATA.farmsMore).then(mergeFarmDetails); }).catch(farmsFailed);
}
function farmsFailed(e) { console.error(e); notice(L('風場資料載入失敗', 'Farm data failed to load')); }
function mergeFarmDetails(M) {
  const c = {}; M.cols.forEach((k, i) => { c[k] = i; });
  M.rows.forEach((r, i) => { const f = D.farms[i]; if (!f) return;
    f.owner = r[c.owner] || null; f.turbine = r[c.turbine] || null; f.src = r[c.src]; f.note = r[c.note] || null; f.url = r[c.url] || null; f._hay = null; });
  farmsDetailed = true;
  warmOwners();
  if (fsTokens.length) { fsRev++; farmLayerDirty = true; renderFarmList(true); }           // 搜尋可以比對業主與機型了
  if (cardItem && cardItem.kind === 'farm') renderCard(cardItem);
}
/* 單檔公開版：藏起進階功能的按鈕與分頁，里程碑清空（地圖上的星號與導覽都不出現），圖層選單去掉水下基礎 */
function liteSetup() {
  D.milestones = [];
  ['g-btnPorts', 'g-btnShips', 'g-btnEvents', 'g-btnTour', 'g-btnFlow', 'g-btnZones', 'g-btnLiveCov', 'g-viewSeg', 'g-tabProf', 'g-tabMs', 'g-tabPorts', 'g-tabEvents'].forEach(id => { const el = $(id); if (el) el.hidden = true; });
  const fd = $('g-layerSel').querySelector('option[value="fd"]'); if (fd) fd.remove();
  const vs = $('g-viewSeg'); if (vs && vs.parentNode.classList.contains('gmrow')) vs.parentNode.hidden = true;   // 「檢視」選單裡的版面列整列藏起
  panelTab = 'farms';
}

const STACK_STEP = 0.045;     // 共用座標排開的間距（度，約 5 km）
const AGG_RE = /\bbase\b|cluster|corridor|aggregate|remainder|placeholder|smaller projects|unnamed/i;   // 整區彙總列的名稱
let farmsDetailed = false;                                       // 業主、機型、說明、出處是否已載入（精簡檔先到時為 false）
function expandFarms(J) {
  const TY = ['onshore', 'offshore', 'floating'];
  const c = {}; J.meta.cols.forEach((k, i) => { c[k] = i; });
  farmsDetailed = c.owner != null;
  D.farms = J.rows.map(r => {
    const f = { name: r[c.name], zh: r[c.zh] || null, iso: r[c.iso], lat: r[c.lat], lon: r[c.lon], mw: r[c.mw], year: r[c.year], type: TY[r[c.type]] || 'onshore', st: r[c.st],
      end: r[c.end] || null, owner: r[c.owner] || null, turbine: r[c.turbine] || null, flags: r[c.flags], src: r[c.src] || 0, ph: r[c.ph] || null, note: r[c.note] || null, url: r[c.url] || null };
    if (f.flags & 2) { f.yu = true; f.year = DATA_Y; }
    if (f.st >= 1 && f.st <= 3) f.pipe = true;
    if (f.st === 4 && !f.end) f.end = f.year + 20;
    return f;
  });
  // 共用同一座標的紀錄（flags 4，多為省或國家中心的代用點）：以該點為中心、依容量由內而外排成向日葵狀，每一座才點得到；
  // 原座標留在 lat0／lon0（地圖連結用），卡片註明位置為示意
  const stacks = new Map();
  D.farms.forEach(f => { if (f.flags & 4) { const k = f.iso + '|' + f.lat + '|' + f.lon; if (!stacks.has(k)) stacks.set(k, []); stacks.get(k).push(f); } });
  stacks.forEach(list => {
    list.sort((a, b) => b.mw - a.mw || (a.name < b.name ? -1 : 1));
    const lat0 = list[0].lat, lon0 = list[0].lon, cl = Math.max(0.2, Math.cos(lat0 * Math.PI / 180));
    list.forEach((f, i) => {
      const r = STACK_STEP * Math.sqrt(i + 0.5), a = i * 2.39996;
      f.lat0 = lat0; f.lon0 = lon0; f.nStack = list.length;
      f.lat = lat0 + r * Math.cos(a); f.lon = lon0 + r * Math.sin(a) / cl;
    });
  });
  D.pipelineCuratedAsOf = J.meta && J.meta.pipeline_curated_asof;
  farmsByIso = {};
  D.farms.forEach(f => { (farmsByIso[f.iso] = farmsByIso[f.iso] || []).push(f); });
  farmsReady = true;
  farmLayerDirty = true;
  renderFarmList(true); renderProfile(); renderPipeList(true); renderOutput(); renderCompare();
  if (pendingParams) { const p = pendingParams; pendingParams = null; applyParams(p, true); }
  if (cardItem && cardItem.kind === 'port') renderCard(cardItem);     // 港口卡片比風場資料先開：補上服務過的風場
  applyFoundations();
  if (farmsDetailed) warmOwners();
  layoutEvents();                                                 // 沒有座標的事件改用對應風場的位置
  if (panelTab === 'events') renderEventList(true);
  if (cardItem && cardItem.kind === 'event') { const e = cardItem.e; evFocus(e, true); renderCard(eventItem(e)); }
}
function notice(msg, ms) {
  const n = $('g-notice'); n.textContent = msg; n.style.display = 'block';
  clearTimeout(notice._t); notice._t = setTimeout(() => { n.style.display = 'none'; }, ms || 4200);
}

/* ================= three.js scene (built in init) ================= */
let renderer, scene, camera, vcam, controls, canvas, globe, atmo, plane, bordersG, bordersF, landTex, texCanvas, ambL, sunL, fillL;
const R = 100, FS = 1.6, KM = 0.015;
/* 光線依配色：深色的底圖很暗，靠一盞固定方向的太陽光打亮（朝光的歐洲、非洲一側合計約 1.45，背光的亞洲、太平洋一側約 0.55–0.8），拉近時再加環境光。
   淺色與漫畫的底圖本來就亮，同一組光會把朝光的一側曝成白色（3.37 以前：歐洲的海是白的、瑞士視角的陸地一片白）、背光的一側發灰，山影的濃淡也跟著不一致；
   這兩種配色改用幾乎均勻的光（合計 0.96–1.08，只留一點明暗讓地球看起來是球），底圖、山影與資料用色都照設計的顏色顯示。
   Lighting per theme: the dark basemaps rely on one sun light with a fixed direction (about 1.45 in total on the side facing it — Europe, Africa — and 0.55–0.8 on
   the far side — Asia, the Pacific), plus more ambient light near the ground. The light and comic basemaps are bright already: the same lights blew the lit side
   out to white (up to 3.37 Europe's seas were white and the Swiss view's land was blank) and left the far side grey, so the hill shading looked uneven too. Those
   two themes now get almost even light (0.96–1.08 in total, just enough shading for the globe to read as a ball), and the basemap, the shading and the data
   colours show as designed. */
const LIT = { dark: { amb: 0.55, near: 0.35, sun: 0.9, fill: 0.3 }, light: { amb: 0.96, near: 0, sun: 0.12, fill: 0.05 } };
LIT.comic = LIT.light;
const G_MIN_ALT = 0.12, G_MAX_ALT = 520, CL_ALT = 3.2;
/* 地球儀配色：深色／淺色（白天）；網址 gt=、「檢視」選單，或跟著頁首 ☀／☾（auto）· globe colour themes: dark / light (daytime) */
const GTP = {
  dark: { ocean: '#0a0e14', land: '#1c232e', grid: 'rgba(255,255,255,0.02)', border: 0x7a8696, borderOp: 0.55, hi: 0xffffff, atmo: 0x8090a4, atmoOp: 0.3,
    part: [[0, 235, 240, 255, 0.3], [6, 245, 248, 255, 0.6], [12, 255, 255, 255, 0.85], [35, 255, 255, 255, 1]], blend: 'lighter' },
  light: { ocean: '#bfe3f5', land: '#e2eed2', grid: 'rgba(18,50,74,0.06)', border: 0x557389, borderOp: 0.6, hi: 0xa86d00, atmo: 0x8fd0ff, atmoOp: 0.55,
    part: [[0, 62, 96, 124, 0.4], [6, 40, 74, 104, 0.65], [12, 18, 50, 74, 0.85], [35, 8, 28, 46, 1]], blend: 'source-over' },   // 淺色底上用深色粒子 · dark particles on a light map
  // 漫畫：照探險版的配色——亮藍海、奶油色陸地、深藍粗國界（畫進底圖）、深藍外框的地球 · comic: the kids edition's bright sea, cream land, bold navy borders drawn into the map
  comic: { ocean: '#8fd6f2', land: '#fff1c4', grid: 'rgba(18,50,74,0.07)', ink: '#12324A', border: 0x12324A, borderOp: 0.85, hi: 0xe0522c, atmo: 0x12324a, atmoOp: 0.32, atmoInk: 1,
    part: [[0, 40, 74, 104, 0.5], [6, 24, 56, 84, 0.75], [12, 18, 50, 74, 0.9], [35, 8, 28, 46, 1]], blend: 'source-over' }
};
/* 資料用色也依主題：深色維持原本（已過色盲檢查的一組）；淺色保留同一組色相、改成在淺色底上看得清楚的深色版，
   中性色（其他型式、規劃中、事件里程碑）從淺灰改成深灰／深藍 · data colours per theme: light keeps the checked hues, darker,
   and turns the near-white neutrals dark. 淺色每個記號對淺色海面與陸地都 ≥ 3:1，三種色盲模擬下兩兩 ΔE ≥ 12（2026-11-24 檢查）·
   every light mark is ≥ 3:1 on the light sea and land and ΔE ≥ 12 apart under the three CVD simulations (checked 24 Nov 2026) */
const DATA_PAL = {
  dark: { COL: { on: 0xB8892F, onB: 0xe3b458, off: 0x3B8FE0, offB: 0x6fb3ff, fl: 0x1f9e8a, flB: 0x9be8d8 }, PIPE: [0, 0xe3eaf5, 0x9fb0c9, 0x6a7c97],
    FD: { mp: 0x3987e5, frame: 0xd95926, fl: 0x199e70, other: 0xdfe3ea, unk: 0xa7adb6 }, LIVE: 0x3fdcb0, ZONE: { eez: 0x3a9fd8, site: 0xd06a9a },
    CVG: { full: '#25aa8a', part: '#a072ea' }, ARC: 0x7fd3ff, GHOST: 0xdfe6f0 },
  light: { COL: { on: 0x9a6b14, onB: 0x8a6212, off: 0x1f6fbf, offB: 0x1a5fa6, fl: 0x127565, flB: 0x0f6658 }, PIPE: [0, 0x1c3044, 0x3f546a, 0x66788b],   // 越接近完工越深 · nearer completion = darker
    FD: { mp: 0x2a64c0, frame: 0xb8441a, fl: 0x0b7552, other: 0x2f3742, unk: 0x6c7785 }, LIVE: 0x0b7a5d, ZONE: { eez: 0x1f5f9e, site: 0xb0447a },
    CVG: { full: '#1d8a70', part: '#7b4fd0' }, ARC: 0x1f6fbf, GHOST: 0x7d8ea0 }
};
DATA_PAL.comic = DATA_PAL.light;                     // 漫畫的底色與淺色相近，資料用色共用同一組（同樣過對比檢查）· comic shares the light data colours
const GT_OK = ['dark', 'light', 'comic'];
let GT = 'dark', gtPref = WW.store.get('ww_globe_theme', 'auto'), gtUrl = null;
const gtWant = () => GT_OK.includes(gtUrl) ? gtUrl : GT_OK.includes(gtPref) ? gtPref : (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
let RINGS, RING_ISO, ringBox, isoRings;
let farmsByIso = {};
let W = 1, H = 1;

function init() {                        // 輕的部分：繪圖器、相機、控制與 DOM（文字先出現）
  canvas = $('g-gl');
  try { gtUrl = new URLSearchParams(location.hash.split('?')[1] || '').get('gt'); } catch (e) { gtUrl = null; }
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.6 : 2));
  } catch (e) { renderer = null; THREEOK = false; }
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, 1, 0.5, 3000);
  vcam = new THREE.PerspectiveCamera(40, 1, 0.5, 3000);
  vcam.position.set(0, 60, 300);
  controls = new THREE.OrbitControls(vcam, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.5; controls.enablePan = false;
  controls.minDistance = 1; controls.maxDistance = 1e5;
  ambL = new THREE.AmbientLight(0xffffff, 0.55); scene.add(ambL);
  sunL = new THREE.DirectionalLight(0xffffff, 0.9); sunL.position.set(200, 250, 300); scene.add(sunL);
  // 補光與反光用中性色（v3.32.2 起；原本偏藍，近看時把海面染成亮藍）· neutral fill light and specular (bluish before, which tinted the close-up sea)
  fillL = new THREE.DirectionalLight(0xc4cad3, 0.3); fillL.position.set(-200, -50, -100); scene.add(fillL);
  wireUI();
  applyTheme(true);
  applyI18n();
}
function initScene() {                   // 重的部分：底圖紋理（4096×2048 畫布）、國界線、符號；在 init() 畫出一個畫面之後才做
  buildBase();
  buildBordersAll();
  buildSymbols();
  setBase(S.base, true);
  if (!renderer) {
    S.view = 'bars'; setView('bars');
    document.querySelectorAll('#g-viewSeg button, #g-modeSeg button').forEach(b => { if (b.dataset.view !== 'bars') b.disabled = true; });
    notice(T('noWebgl'), 8000);
  }
  layoutAnchors();
  flyToRegion(true);
  syncYearUI(); updateBars(true);
  new ResizeObserver(() => resize()).observe($('g-mapPane'));
  resize();
}

/* ---------------- base texture & geometry ---------------- */
let TEXW = 4096, TEXH = 2048;
function buildBase() {
  const small = Math.min(screen.width, screen.height) < 820 || (navigator.deviceMemory && navigator.deviceMemory < 4) || (renderer && renderer.capabilities.maxTextureSize < 4096);
  if (small) { TEXW = 2048; TEXH = 1024; }
  texCanvas = document.createElement('canvas'); texCanvas.width = TEXW; texCanvas.height = TEXH;
  landTex = new THREE.CanvasTexture(texCanvas); landTex.anisotropy = ANISO();
  RINGS = D.borders; RING_ISO = D.ringIso;
  ringBox = RINGS.map(r => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < r.length; i += 2) { const x = r[i], y = r[i + 1]; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } return [a, b, c, d]; });
  isoRings = {}; RING_ISO.forEach((iso, i) => { if (iso) (isoRings[iso] = isoRings[iso] || []).push(i); });
  drawBaseTexture();
  globe = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 100), new THREE.MeshPhongMaterial({ map: landTex, shininess: 8, specular: 0x1d2025 })); scene.add(globe);
  // 大氣：地球邊緣一圈往外淡出的光暈（菲涅耳），不再是整片均勻的薄紗；拉近到國家以下時淡出 · atmosphere: a rim glow fading outward from the limb
  // (Fresnel) instead of a flat veil; it fades out when zoomed in below the country view
  atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.1, 96, 64), new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(GTP[GT].atmo) }, k: { value: GTP[GT].atmoOp }, f: { value: 1 }, ink: { value: GTP[GT].atmoInk || 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main() { vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vP = mv.xyz; gl_Position = projectionMatrix * mv; }',
    // 1.1R 的球在地球邊緣處 dot ≈ 0.417，外緣為 0；漫畫（ink）改畫 1.03R 以內的實心描邊（d ≥ 0.842）· at the globe's limb the 1.1R shell has dot ≈ 0.417, 0 at its
    // outer edge; the comic theme (ink) draws a solid outline within 1.03R instead (d ≥ 0.842)
    fragmentShader: 'uniform vec3 c; uniform float k; uniform float f; uniform float ink; varying vec3 vN; varying vec3 vP; void main() { float d = clamp(dot(normalize(vN), normalize(vP)) / 0.417, 0.0, 1.0); float a = ink > 0.5 ? step(0.842, d) : pow(d, 2.4); gl_FragColor = vec4(c, a * k * f); }',
    transparent: true, side: THREE.BackSide, depthWrite: false })); scene.add(atmo);
  plane = new THREE.Mesh(new THREE.PlaneGeometry(360 * FS, 180 * FS), new THREE.MeshPhongMaterial({ map: landTex, shininess: 6, specular: 0x1d2025 }));
  nightPatch(globe.material, NIGHT_U.geoW); nightPatch(plane.material, NIGHT_U.geoW);
  plane.rotation.x = -Math.PI / 2; plane.visible = false; scene.add(plane);
}
function drawBaseTexture() {   // 向量繪製的陸地遮罩（「簡潔」底圖）
  const g = texCanvas.getContext('2d'), TW = TEXW, TH = TEXH;
  const P = GTP[GT];
  g.fillStyle = P.ocean; g.fillRect(0, 0, TW, TH);
  g.strokeStyle = P.grid; g.lineWidth = 1;
  for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(i * TW / 12, 0); g.lineTo(i * TW / 12, TH); g.stroke(); }
  for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(0, i * TH / 6); g.lineTo(TW, i * TH / 6); g.stroke(); }
  g.fillStyle = P.land;
  RINGS.forEach(r => { g.beginPath(); for (let i = 0; i < r.length; i += 2) { const x = (r[i] + 180) / 360 * TW, y = (90 - r[i + 1]) / 180 * TH; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.closePath(); g.fill();
    if (P.ink) { g.strokeStyle = P.ink; g.lineWidth = TW / 1600; g.lineJoin = 'round'; g.stroke(); } });   // 漫畫：粗國界與海岸線畫進底圖 · comic: bold borders in the texture
  landTex.needsUpdate = true;
}
/* 底圖：地形（Natural Earth 陰影地形上色）／衛星（NASA Blue Marble）／簡潔（向量）／平均風速（Global Wind Atlas，tools/build_wind_resource.py） */
const BASE_URL = { relief: 'assets/img/globe/relief_', relief_light: 'assets/img/globe/relief_light_', sat: 'assets/img/globe/sat_', wind: 'assets/img/globe/wind_' };
const baseTex = {}, baseImg = {};
function setBase(b, silent) {
  S.base = b; WW.store.set('ww_globe_base', b); $('g-baseSel').value = b;
  renderWindLegend();
  const apply = tex => { globe.material.map = tex; plane.material.map = tex; globe.material.needsUpdate = true; plane.material.needsUpdate = true; patchInfo = null; updateAttr(); };
  if (b === 'plain') { apply(landTex); return; }
  if (b === 'relief' && GT === 'comic') { apply(landTex); return; }      // 漫畫：平塗底圖（粗國界）· comic: flat colours with bold borders
  const k = b === 'relief' && GT === 'light' ? 'relief_light' : b;        // 淺色主題用淺色地形底圖 · the light theme uses the light relief
  if (baseTex[k]) { apply(baseTex[k]); return; }
  const img = new Image(); img.decoding = 'async';
  img.onload = () => { const t = new THREE.Texture(img); t.anisotropy = ANISO(); t.needsUpdate = true; baseTex[k] = t; baseImg[k] = img; if (S.base === b && (b !== 'relief' || (GT === 'light') === (k === 'relief_light'))) apply(t); };
  img.onerror = () => { if (!silent) notice(L('底圖載入失敗，改用簡潔底圖', 'Basemap failed to load; using plain')); if (S.base === b) apply(landTex); };
  let src = BASE_URL[k] + (TEXW >= 4096 ? '4k' : '2k') + '.jpg';
  if (WW.standalone && !WW.standalone.url(src)) src = BASE_URL[k] + '2k.jpg';   // 單檔版只內嵌 2k 底圖
  img.src = WW.asset(src);
  apply(landTex);   // 載入前先用向量底圖
}
/* 平均風速圖例：分級與顏色讀 wind_resource.json（與底圖由同一支程式產生） */
let WR = null, wrP = null;
function renderWindLegend() {
  const el = $('g-windLegend'); if (!el) return;
  if (S.flow) renderFlowLegend();
  if (S.base !== 'wind') { el.hidden = true; return; }
  if (!WR) { if (!wrP) wrP = WW.getJSON(WW.DATA.windResource).then(j => { WR = j; renderWindLegend(); }).catch(e => { console.warn(e); wrP = null; }); return; }
  const e = WR.edges, lab = i => i === 0 ? '<' + e[0] : i === e.length ? '≥' + e[e.length - 1] : e[i - 1] + '–' + e[i];
  el.innerHTML = '<div class="wlh"><b>' + esc(T('windLegT')) + '</b> (m/s)</div><div class="wlbar">' +
    WR.colors.map((c, i) => '<span title="' + esc(lab(i) + ' m/s') + '"><i style="background:' + c + '"></i><em>' + esc(lab(i)) + '</em></span>').join('') + '</div>' +
    '<div class="wln"><a href="' + esc(WR.url) + '" target="_blank" rel="noopener">' + esc(T('windLegSrc')) + '</a></div>';
  el.hidden = false;
}
function updateAttr() {
  const tiles = patch && patch.visible && S.base !== 'plain' && tileAttrOn;
  const parts = [T('credit') + ' · v' + WW.VERSION, T('attrCaveat'), S.base === 'relief' ? T('attrRelief') : S.base === 'sat' ? T('attrSat') : S.base === 'wind' ? T('attrWind') : T('attrPlain')];
  if (S.flow) parts.push(L('風：NOAA GFS', 'Wind: NOAA GFS'));
  if (NIGHT.on) parts.push(T('attrNight'));
  if (S.zones) parts.push(L('海域：Marine Regions（CC BY 4.0）、能源署與各國規劃單位（見「資料來源」）', 'Sea zones: Marine Regions (CC BY 4.0), Energy Administration and national planning bodies (see Sources)'));
  if (tiles) parts.push(S.base === 'sat' ? T('attrTileSat') : T('attrTileRelief'));
  const el = $('g-attr'), t = parts.join(' · ');
  if (el.textContent !== t) { el.textContent = t; layAttr(); }
}
/* 桌機上概況面板或風場卡片貼齊右緣時，地圖最下面那一行左邊是操作提示、右邊是出處列。出處列從提示的右邊排到面板的左緣、最多兩行（CSS 的 --gattl 與行數上限）；
   提示的寬度隨語言與是否觸控而不同，所以在這裡量。兩行放不下時（分割檢視、視窗較窄、開了要多標出處的圖層）加上 .gtight：提示收起來，整行讓給出處列；
   整行還是要兩行時再加 .gattr2，左下角的圖例往上讓一行。
   以前出處列的寬度寫死成「地圖寬 − 880 px」，只適合中文提示與 1440 px 以上的整頁地圖：地圖一窄就變成負值，出處擠成一個字寬的直排（3.32.0 起的分割檢視）。
   On desktop, with the profile panel or a farm card docked to the right edge, the bottom line of the map holds the hint on the left and the attribution on the right.
   The attribution runs from the end of the hint to the panel, two lines at most (--gattl and the line clamp in the CSS); the hint's width depends on the language and on
   touch, so it is measured here. When two lines do not fit (split view, a narrower window, layers that add credits) .gtight hides the hint and gives the attribution the
   whole line, and .gattr2 moves the legends in the bottom-left corner up one line when it still needs two. The width used to be hard-coded as "map width − 880 px",
   right only for the Chinese hint on a full-width map of 1440 px or more: on a narrower map it went negative and the attribution became a one-character-wide column
   (the split view since 3.32.0). */
const DOCK_W = 366;                                       // 貼齊右緣的面板 356 px＋間距 · the docked panel (356 px) plus the gap
/* 面板收起、也沒有卡片時（.gfree）出處列排到地圖右緣，規則相同：分割檢視自動收起面板後，地圖只剩 3/5 寬，原本「靠右、最寬一半」的出處列會疊到提示上。
   With the panel folded and no card (.gfree) the attribution runs to the map's right edge under the same rules: once the split view folds the panel the map is
   only 3/5 of the width, and the old "right-aligned, half the width" attribution ran into the hint. */
const attrDock = pane => innerWidth >= 901 && (pane.classList.contains('carded') || !$('g-msPanel').classList.contains('collapsed'));
let attrDocked = null;
function layAttr() {
  const pane = $('g-mapPane'), hint = $('g-hint'), at = $('g-attr'); if (!pane || !hint || !at || at.parentNode !== pane) return;   // 手機的出處列在把手列裡 · on phones it lives in the drawer
  const nat = (el, css) => { const keep = el.style.cssText; el.style.cssText = keep + ';' + css; const w = el.offsetWidth; el.style.cssText = keep; return w; };   // 不換行時的寬度 · width on one line
  attrDocked = attrDock(pane);
  const rgt = attrDocked ? DOCK_W : 10;
  // 出處列的左緣：提示的右邊，而且不壓到左下角的圖例（寬 330 px）· its left edge: past the hint and clear of the legends in the bottom-left corner (330 px wide)
  const from = Math.max(16 + nat(hint, 'white-space:nowrap') + 19, 354), tw = nat(at, 'left:auto;max-width:none;display:block;white-space:nowrap');
  const room = pane.clientWidth - rgt - from, full = pane.clientWidth - rgt - 16;      // 提示右邊剩下的寬度、整行的寬度 · the room past the hint, and the whole line
  const tight = room < tw / 2 + 36;                         // 兩行各約一半，另留一個詞的餘裕 · half the text per line plus room for one word
  pane.style.setProperty('--gattl', from + 'px');
  pane.classList.toggle('gfree', !attrDocked);
  pane.classList.toggle('gtight', tight);
  pane.classList.toggle('gattr2', tight && tw > full - 1);      // 整行還是要兩行：左下角的圖例往上讓一行 · two lines even on the whole line: the legends move up one line
}

/* ---------------- coordinates ---------------- */
function globePos(lon, lat, h, out) {
  const phi = (lon + 180) * D2R, th = (90 - lat) * D2R, r = R + (h || 0);
  out = out || new THREE.Vector3();
  return out.set(-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th));
}
function flatPos(lon, lat, h, out) { out = out || new THREE.Vector3(); return out.set(lon * FS, h || 0, -lat * FS); }
function posAt(lon, lat, h, out) {
  out = out || new THREE.Vector3();
  if (S.modeT <= 0) return globePos(lon, lat, h, out);
  if (S.modeT >= 1) return flatPos(lon, lat, h, out);
  return out.copy(globePos(lon, lat, h)).lerp(flatPos(lon, lat, h), S.modeT);
}
const UP = new THREE.Vector3(0, 1, 0);
const _qg = new THREE.Quaternion(), _qid = new THREE.Quaternion(), _gp = new THREE.Vector3();
function quatAt(lon, lat, out) {
  out = out || new THREE.Quaternion();
  _qg.setFromUnitVectors(UP, globePos(lon, lat, 0, _gp).normalize());
  if (S.modeT <= 0) return out.copy(_qg);
  if (S.modeT >= 1) return out.identity();
  return out.copy(_qg).slerp(_qid, S.modeT);
}
/* 風機群本地座標（x, z）裡「往東」與「往北」的方向：地球儀上依 quatAt 的旋轉而定，平面模式是 +x 與 −z */
const _qe = new THREE.Quaternion(), _ve = new THREE.Vector3(), _vn = new THREE.Vector3(), _vc = new THREE.Vector3();
function localEN(lon, lat) {
  if (S.modeT >= 1) return { e: [1, 0], n: [0, -1] };
  globePos(lon, lat, 0, _vc); _qe.setFromUnitVectors(UP, _ve.copy(_vc).normalize()).invert();
  globePos(lon + 0.01, lat, 0, _ve).sub(_vc).normalize().applyQuaternion(_qe);
  globePos(lon, lat + 0.01, 0, _vn).sub(_vc).normalize().applyQuaternion(_qe);
  return { e: [_ve.x, _ve.z], n: [_vn.x, _vn.z] };
}
function xyzToLonLat(p) {
  if (S.mode === 'flat') return { lon: p.x / FS, lat: -p.z / FS };
  const r = p.length(); const lat = Math.asin(clamp(p.y / r, -1, 1)) / D2R;
  let lon = Math.atan2(p.z, -p.x) / D2R - 180; if (lon < -180) lon += 360; if (lon > 180) lon -= 360;
  return { lon, lat };
}
function curAlt() { return S.mode === 'globe' ? vcam.position.length() - R : vcam.position.distanceTo(controls.target); }
function focusLonLat() { return S.mode === 'globe' ? xyzToLonLat(vcam.position) : xyzToLonLat(controls.target); }

/* 換配色：頁面屬性（globe-themes.css）、向量底圖、國界、大氣與高亮線；粒子每一格讀 GTP · apply a colour theme */
function applyTheme(force) {
  const t = gtWant(); if (t === GT && !force) return;
  GT = t; const P = GTP[t], el = $('globe'), DP = DATA_PAL[t];
  Object.assign(COL, DP.COL); DP.PIPE.forEach((v, i) => { PIPE_HEX[i] = v; }); Object.assign(FD_HEX, DP.FD); Object.assign(ZONE_HEX, DP.ZONE); Object.assign(CVG_HEX, DP.CVG); LIVE_HEX = DP.LIVE;
  if (t === 'dark') delete el.dataset.gt; else el.dataset.gt = t;
  if (sunL) { sunL.intensity = LIT[t].sun; fillL.intensity = LIT[t].fill; }
  const sel = $('g-themeSel'); if (sel) sel.value = GT_OK.includes(gtUrl) ? gtUrl : gtPref;
  if (!globe) return;                                      // 場景還沒建好：建好時會讀 GT · the scene reads GT when it is built
  drawBaseTexture();
  [bordersG, bordersF].forEach(b => { if (b) { b.material.color.setHex(P.border); b.material.opacity = P.borderOp; } });
  if (hiLines) hiLines.material.color.setHex(P.hi);
  atmo.material.uniforms.c.value.setHex(P.atmo); atmo.material.uniforms.k.value = P.atmoOp; atmo.material.uniforms.ink.value = P.atmoInk || 0;
  if (FLOW && FLOW.g) FLOW.g.clearRect(0, 0, FLOW.cv.width, FLOW.cv.height);   // 舊軌跡換色 · clear trails drawn in the old colour
  patchInfo = null;                                        // 高解析底圖片重畫 · redraw the close-up patch
  setBase(S.base, true);                                   // 地形底圖換成該主題的版本 · relief basemap for the theme
  // 資料圖層：近看風機、群聚材質、港口弧線、海域線、即時資料上色都換成新顏色 · recolour the data layers
  if (clusterMats) {
    ['on', 'off'].forEach(k => { clusterMats[k].disc.color.setHex(COL[k]); clusterMats[k].ring.color.setHex(COL[k]); });
    [1, 2, 3].forEach(st => { const m = clusterMats['p' + st]; m.disc.color.setHex(PIPE_HEX[st]); m.ring.color.setHex(PIPE_HEX[st]); [m.tower, m.nac, m.blade].forEach(x => x.color.setHex(DP.GHOST)); });
    clusterMats.liveRing.color.setHex(LIVE_HEX);
  }
  clusters.forEach((g, f) => removeCluster(f)); farmLayerDirty = true; portArcsKey = '';
  if (ZONE_G) { [ZONE_G.g, ZONE_G.f].forEach(g => { scene.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }); ZONE_G = null; buildZones(); }
  if (CVG) cvgPaint();
  if (WW.scene && WW.scene.isOpen && WW.scene.isOpen() && WW.scene.retheme) WW.scene.retheme(t);
}
function setThemePref(v) {
  gtPref = v; gtUrl = null; WW.store.set('ww_globe_theme', v); applyTheme(); syncURL();
}
WW.onTheme(() => { if (gtPref === 'auto' && !gtUrl) applyTheme(); });

/* ---------------- borders & country highlight ---------------- */
function buildBorders(flat) {
  const pts = [], a = new THREE.Vector3(), b = new THREE.Vector3();
  RINGS.forEach(r => { for (let i = 0; i < r.length - 2; i += 2) {
    if (flat) { flatPos(r[i], r[i + 1], 0, a); flatPos(r[i + 2], r[i + 3], 0, b); } else { globePos(r[i], r[i + 1], 0, a); globePos(r[i + 2], r[i + 3], 0, b); }
    pts.push(a.x, a.y, a.z, b.x, b.y, b.z); } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: GTP[GT].border, transparent: true, opacity: GTP[GT].borderOp }));
}
function buildBordersAll() {
  bordersG = buildBorders(false); bordersF = buildBorders(true);
  bordersF.visible = false; scene.add(bordersG, bordersF);
}
let hiLines = null, hiIso = null;
function setHighlight(iso) {
  hiIso = iso;
  if (hiLines) { scene.remove(hiLines); hiLines.geometry.dispose(); hiLines = null; }
  const idx = isoRings[iso]; if (!idx) return;
  const pts = [], a = new THREE.Vector3(), b = new THREE.Vector3();
  idx.forEach(k => { const r = RINGS[k]; for (let i = 0; i < r.length - 2; i += 2) { posAt(r[i], r[i + 1], 0, a); posAt(r[i + 2], r[i + 3], 0, b); pts.push(a.x, a.y, a.z, b.x, b.y, b.z); } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  hiLines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: GTP[GT].hi, transparent: true, opacity: 0.9 }));
  scene.add(hiLines);
}
function countryAt(lon, lat) {
  for (const iso in isoRings) {
    for (const k of isoRings[iso]) {
      const bx = ringBox[k]; if (lon < bx[0] || lon > bx[2] || lat < bx[1] || lat > bx[3]) continue;
      const r = RINGS[k]; let inside = false;
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
        const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
        if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
      }
      if (inside) return iso;
    }
  }
  return null;
}

/* ================= high-resolution detail patch (sharp coasts; Esri tiles when zoomed in) ================= */
const PW = 2048, PH = 2048;
// 補丁不超過這個緯度跨度時才畫 1:50m 海岸遮罩與 Esri 圖磚（3.37 起依鏡頭看得到的範圍決定補丁大小，台灣、日本這種國家視角約 30–55°，也有圖磚；圖磚層級至少 5，再粗就和全球底圖差不多）
// coast mask and Esri tiles only when the patch spans at most this many degrees of latitude (since 3.37 the patch follows the visible ground, about 30–55° for country views such as Taiwan or Japan; tiles from zoom 5 up, coarser ones add nothing to the global basemap)
const TILE_SPAN = 60;
// 斜看地球時底圖不糊：用顯示卡支援的最大非等向過濾（最多 8）· sharper basemap at grazing angles: the GPU's max anisotropy, up to 8
const ANISO = () => Math.min(8, (renderer && renderer.capabilities.getMaxAnisotropy()) || 4);
let patchCanvas, patchTex, patchMat, patch = null, patchInfo = null, lastPatchT = 0, tileAttrOn = false;
const tileCache = new Map();          // key -> {img, ok}
let patchDirty = false;
function tileURL(z, x, y) {
  return S.base === 'sat'
    ? `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`
    : `https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/${z}/${y}/${x}`;
}
const tileLat = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / Math.pow(2, z)))) / D2R;
function getTile(z, x, y, cb) {
  const key = S.base + '/' + z + '/' + x + '/' + y;
  let t = tileCache.get(key);
  if (t) { if (t.ok) return t.img; if (!t.failed) t.cbs.push(cb); return null; }
  const img = new Image(); img.crossOrigin = 'anonymous';
  t = { img, ok: false, failed: false, cbs: [cb] }; tileCache.set(key, t);
  img.onload = () => { if (key.startsWith('relief/')) { t.sh = shadeMask(img); t.shT = GT; } t.ok = true; t.cbs.forEach(f => f(key)); t.cbs = []; };
  img.onerror = () => { t.failed = true; t.cbs = []; };
  img.src = tileURL(z, x, y);
  if (tileCache.size > 400) { const k0 = tileCache.keys().next().value; tileCache.delete(k0); }
  return null;
}
/* World_Hillshade 的平地約 250、背光坡最暗約 100，直接以色彩增值疊上去幾乎看不出起伏（3.36 以前放大後的陸地是一片平灰）。
   改成只有陰影的遮罩：黑色、不透明度隨背光程度增加，疊在底圖上像地圖集的暈渲；讀不到像素（跨來源）時退回色彩增值。
   World_Hillshade is about 250 on flat ground and about 100 on the darkest slopes, so a plain multiply barely shows the relief (before 3.37 the land
   was a flat grey when zoomed in). Turn each tile into a shadow-only mask, black with an opacity that grows with the shading, like an atlas's hill shading;
   fall back to the multiply if the pixels cannot be read.
   陰影的顏色與濃淡依配色（SHADE 的第四個數是不透明度）：深色是黑、0.92；淺色是石板藍（與淺色配色的字同一個色相）、0.62，疊在淡綠的陸地上不會像一層煤灰；
   漫畫是深藍墨色、0.36，只淡淡帶出山脈（3.37 以前漫畫完全平塗）。換配色後第一次用到圖磚時重做遮罩（t.shT）。
   The shadow's colour and strength follow the theme (the fourth number in SHADE is the opacity): black at 0.92 on dark; a slate blue (the hue of the light
   theme's ink) at 0.62 on light, which does not look like soot on the pale green land; the comic ink navy at 0.36, just hinting at the ranges (comic was
   completely flat up to 3.37). After a theme change the mask is rebuilt the first time the tile is used (t.shT). */
const SHADE = { dark: [0, 0, 0, 0.92], light: [24, 44, 64, 0.62], comic: [18, 50, 74, 0.36] };
function shadeMask(img) {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 256, 256);
    const d = g.getImageData(0, 0, 256, 256), a = d.data, k = SHADE[GT];
    for (let i = 0; i < a.length; i += 4) { const s = Math.max(0, 246 - a[i + 1]) / 140; a[i] = k[0]; a[i + 1] = k[1]; a[i + 2] = k[2]; a[i + 3] = Math.min(215, 255 * Math.pow(s, 0.75)); }
    g.putImageData(d, 0, 0); return c;
  } catch (e) { return null; }
}
/* 補丁邊緣 6% 漸漸透明，接到全球底圖時看不出接縫（拉近斜看到地平線時，補丁蓋不到遠處）· the patch's outer 6% fades out, so the seam with the global basemap does not show (tilted close views see past the patch) */
function featherTex() {
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), d = g.createImageData(n, n), a = d.data, ramp = t => { t = clamp(t / 0.06, 0, 1); return t * t * (3 - 2 * t); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + 0.5) / n, v = (y + 0.5) / n, k = Math.round(255 * ramp(Math.min(u, 1 - u)) * ramp(Math.min(v, 1 - v))), i = (y * n + x) * 4;
    a[i] = a[i + 1] = a[i + 2] = k; a[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
}
/* 鏡頭看得到的地面範圍：畫面上 5×5 個點的射線打到地面的經緯度外框（相對於 fc 的度數，每一點最遠算到 cap 度）。
   斜看時畫面上角常越過地平線（台灣視角就是），那幾條射線略過：地平線附近的地面在畫面上被壓得很扁，交給全球底圖與羽化邊緣。中心打不到地面時傳回 null。
   The visible ground: the box around where rays through a 5×5 grid on the screen meet the ground (degrees relative to fc, each point at most cap degrees away).
   Tilted views often look past the horizon at the top corners (the Taiwan view does); those rays are skipped, since the ground near the horizon is squeezed thin
   on screen and left to the global basemap and the feathered edge. null when the centre ray misses the ground. */
const _fpRay = new THREE.Raycaster(), _fpV = new THREE.Vector2(), _fpHit = new THREE.Vector3(), _fpSph = new THREE.Sphere(new THREE.Vector3(), R), _fpPl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const FP_T = [-1, -0.5, 0, 0.5, 1];
function footprint(fc, cap) {
  camera.updateMatrixWorld();
  const b = { la0: 0, la1: 0, lo0: 0, lo1: 0 };
  let hits = 0;
  for (const y of FP_T) for (const x of FP_T) {
    _fpRay.setFromCamera(_fpV.set(x, y), camera);
    const p = S.mode === 'globe' ? _fpRay.ray.intersectSphere(_fpSph, _fpHit) : _fpRay.ray.intersectPlane(_fpPl, _fpHit);
    if (!p) { if (x === 0 && y === 0) return null; continue; }
    hits++;
    const ll = xyzToLonLat(p), dla = clamp(ll.lat - fc.lat, -cap, cap); let dlo = ll.lon - fc.lon; if (dlo > 180) dlo -= 360; else if (dlo < -180) dlo += 360;
    dlo = clamp(dlo, -cap / Math.max(0.25, Math.cos(fc.lat * D2R)), cap / Math.max(0.25, Math.cos(fc.lat * D2R)));
    b.la0 = Math.min(b.la0, dla); b.la1 = Math.max(b.la1, dla); b.lo0 = Math.min(b.lo0, dlo); b.lo1 = Math.max(b.lo1, dlo);
  }
  return hits >= 9 ? b : null;
}
function drawTileInto(g, img, z, x, y, P) {
  // Web Mercator 圖磚 → 等距圓柱 patch：垂直分 8 條分別換算緯度，誤差可忽略
  const n = Math.pow(2, z), lonW = x / n * 360 - 180, lonE = (x + 1) / n * 360 - 180;
  const px0 = (lonW - P.lon0) * P.sx, pw = (lonE - lonW) * P.sx;
  const strips = 8;
  for (let s = 0; s < strips; s++) {
    const yt = y + s / strips, yb = y + (s + 1) / strips;
    const latT = tileLat(yt, z), latB = tileLat(yb, z);
    const py0 = (P.lat1 - latT) * P.sy, ph = (latT - latB) * P.sy;
    if (py0 > PH || py0 + ph < 0) continue;
    g.drawImage(img, 0, s * 256 / strips, 256, 256 / strips, px0, py0, pw, ph + 0.6);
  }
}
function landPath(g, lon0, lat0, lon1, lat1, P) {
  g.beginPath(); let n = 0;
  for (let k = 0; k < RINGS.length; k++) {
    const bx = ringBox[k]; if (bx[2] < lon0 || bx[0] > lon1 || bx[3] < lat0 || bx[1] > lat1) continue;
    const r = RINGS[k]; n++;
    for (let i = 0; i < r.length; i += 2) { const x = (r[i] - lon0) * P.sx, y = (P.lat1 - r[i + 1]) * P.sy; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.closePath();
  }
  return n;
}
function coastMask(g, lon0, lat0, lon1, lat1, P, landLift, seaDeepen) {
  g.save();
  const lt = GT !== 'dark';                     // 淺色：陸地提成淡綠、海面加天空藍，不壓暗 · light: pale green land, sky-blue sea, no darkening
  // 深色：陸地提成底圖的暖灰褐（3.37 以前是偏藍的灰，放大後陸地像一片藍灰）· dark: the basemap's warm grey-brown (a bluish grey before 3.37)
  if (landLift > 0 && landPath(g, lon0, lat0, lon1, lat1, P)) { g.fillStyle = (lt ? 'rgba(226,238,210,' : 'rgba(140,137,118,') + landLift + ')'; g.fill('nonzero'); }
  g.beginPath(); g.rect(0, 0, PW, PH); landPath2(g); g.fillStyle = (lt ? 'rgba(150,205,236,' : 'rgba(10,14,20,') + seaDeepen + ')'; g.fill('evenodd');
  g.restore();
  function landPath2(gg) {                       // 同一批多邊形接在外框後面，用 evenodd 只填海面 · the same rings after the frame, evenodd fills the sea only
    for (let k = 0; k < RINGS.length; k++) {
      const bx = ringBox[k]; if (bx[2] < lon0 || bx[0] > lon1 || bx[3] < lat0 || bx[1] > lat1) continue;
      const r = RINGS[k];
      for (let i = 0; i < r.length; i += 2) { const x = (r[i] - lon0) * P.sx, y = (P.lat1 - r[i + 1]) * P.sy; if (i === 0) gg.moveTo(x, y); else gg.lineTo(x, y); }
      gg.closePath();
    }
  }
}
function drawPatch(lon0, lat0, lonSpan, latSpan) {
  const g = patchCanvas.getContext('2d');
  const lat1 = lat0 + latSpan, lon1 = lon0 + lonSpan;
  const P = { lon0, lat1, sx: PW / lonSpan, sy: PH / latSpan };
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const img = S.base !== 'plain' && !(GT === 'comic' && S.base === 'relief') && baseImg[S.base === 'relief' && GT === 'light' ? 'relief_light' : S.base];
  if (img) {
    // 先畫底圖貼圖的對應區塊（立即可見），跨越換日線時分兩段
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const sy0 = (90 - lat1) / 180 * ih, sh = latSpan / 180 * ih;
    const seg = (a, b, dx) => { const sx0 = (a + 180) / 360 * iw, sw = (b - a) / 360 * iw; g.drawImage(img, sx0, sy0, sw, sh, dx, 0, (b - a) * P.sx, PH); };
    // 放大超過約 1.6 倍時底圖的 JPEG 8×8 方塊會變成一格格的色塊（台灣視角的中央山脈）：依放大倍數略為模糊，細節交給之後疊上的圖磚
    // past about 1.6× the basemap's 8×8 JPEG blocks show as steps (the Central Range in the Taiwan view): blur by the magnification and leave the detail to the tiles
    const mag = (PW / lonSpan) / (iw / 360);
    g.imageSmoothingQuality = 'high';
    if (mag > 1.6 && 'filter' in g) g.filter = 'blur(' + Math.min(5, mag * 0.5).toFixed(1) + 'px)';
    if (lon0 < -180) { seg(lon0 + 360, 180, 0); seg(-180, lon1, (-180 - lon0) * P.sx); }
    else if (lon1 > 180) { seg(lon0, 180, 0); seg(-180, lon1 - 360, (180 - lon0) * P.sx); }
    else seg(lon0, lon1, 0);
    if ('filter' in g) g.filter = 'none';
    // 拉近時底圖貼圖只有每像素約 10 km，海岸是一團模糊、低地與淺海幾乎同色：用 1:50m 陸地多邊形把海岸畫清楚（陸地略提亮、海面略壓暗），圖磚之後再疊上
    if (latSpan <= TILE_SPAN && lon0 >= -180 && lon1 <= 180 && (S.base === 'relief' || S.base === 'sat')) coastMask(g, lon0, lat0, lon1, lat1, P, S.base === 'relief' ? (GT === 'dark' ? 0.18 : 0.26) : 0, S.base === 'relief' ? 0.3 : 0.22);
  } else {
    g.fillStyle = GTP[GT].ocean; g.fillRect(0, 0, PW, PH);
    g.fillStyle = GTP[GT].land;
    for (let k = 0; k < RINGS.length; k++) {
      const bx = ringBox[k]; if (bx[2] < lon0 || bx[0] > lon1 || bx[3] < lat0 || bx[1] > lat1) continue;
      const r = RINGS[k]; g.beginPath();
      for (let i = 0; i < r.length; i += 2) { const x = (r[i] - lon0) * P.sx, y = (lat1 - r[i + 1]) * P.sy; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
      g.closePath(); g.fill();
      if (GTP[GT].ink) { g.strokeStyle = GTP[GT].ink; g.lineWidth = 1.6; g.lineJoin = 'round'; g.stroke(); }
    }
  }
  patchTex.needsUpdate = true;
  tileAttrOn = false;
  if (S.base === 'plain' || S.base === 'wind' || latSpan > TILE_SPAN) { updateAttr(); return; }   // 風速底圖沒有對應的高解析圖磚 · the wind basemap has no matching tiles
  // 圖磚：地形＝World_Hillshade 轉成陰影遮罩疊在地形底圖上（shadeMask）；衛星＝World_Imagery 再略為壓暗
  let z = Math.floor(Math.log2(PW / lonSpan * 360 / 256)) - (isTouch ? 1 : 0);
  if (z < 5) { updateAttr(); return; }
  z = Math.min(z, S.base === 'sat' ? 17 : 15);
  const n = Math.pow(2, z);
  const merc = lat => (1 - Math.log(Math.tan(clamp(lat, -85, 85) * D2R) + 1 / Math.cos(clamp(lat, -85, 85) * D2R)) / Math.PI) / 2 * n;
  const x0 = Math.floor((lon0 + 180) / 360 * n), x1 = Math.floor((lon1 + 180) / 360 * n);
  const y0 = Math.floor(merc(lat1)), y1 = Math.floor(merc(lat0));
  if ((x1 - x0 + 1) * (y1 - y0 + 1) > 110) { updateAttr(); return; }     // 2048 px 的 patch 約 9×9 張 256 px 圖磚，高緯度多幾列 · about 9×9 tiles of 256 px, a few more rows at high latitudes
  const myInfo = patchInfo;
  let any = false;
  for (let x = x0; x <= x1; x++) for (let y = Math.max(0, y0); y <= Math.min(n - 1, y1); y++) {
    const xw = ((x % n) + n) % n;
    const im = getTile(z, xw, y, () => { if (patchInfo !== myInfo) return; drawOneWrapped(x, y); });
    if (im) { drawOneWrapped(x, y, im); any = true; }
  }
  function drawOneWrapped(x, y, imArg) {
    const xw = ((x % n) + n) % n; const t = tileCache.get(S.base + '/' + z + '/' + xw + '/' + y); const im = imArg || (t && t.img);
    if (!im) return;
    g.save();
    if (S.base === 'sat') { drawTileInto(g, im, z, x, y, P); g.globalAlpha = 0.08; g.fillStyle = '#000'; const lonW = x / n * 360 - 180; g.fillRect((lonW - lon0) * P.sx, 0, 360 / n * P.sx, PH); }
    else if (t && t.sh) { if (t.shT !== GT) { t.sh = shadeMask(t.img) || t.sh; t.shT = GT; } g.globalAlpha = SHADE[GT][3]; drawTileInto(g, t.sh, z, x, y, P); }
    else { g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.9; drawTileInto(g, im, z, x, y, P); }
    g.restore();
    patchDirty = true;
    if (!tileAttrOn) { tileAttrOn = true; updateAttr(); }
  }
  if (any) patchDirty = true;
  updateAttr();
}
function updatePatch(now) {
  if (!patchCanvas) {
    patchCanvas = document.createElement('canvas'); patchCanvas.width = PW; patchCanvas.height = PH;
    patchTex = new THREE.CanvasTexture(patchCanvas); patchTex.anisotropy = ANISO();
    patchMat = new THREE.MeshPhongMaterial({ map: patchTex, alphaMap: featherTex(), transparent: true, shininess: 8, specular: 0x1d2025 });
    nightPatch(patchMat, NIGHT_U.geoP);
  }
  if (patchDirty) { patchTex.needsUpdate = true; patchDirty = false; }
  if (modeAnim) { if (patch) patch.visible = false; return; }
  const alt = curAlt(); const limit = S.base === 'plain' ? (S.mode === 'globe' ? 150 : 200) : (S.mode === 'globe' ? 60 : 90);
  if (alt > limit) { if (patch && patch.visible) { patch.visible = false; updateAttr(); } patchInfo = null; return; }
  if (now - lastPatchT < 300 && patchInfo) { if (patch) patch.visible = true; return; }
  const fc = focusLonLat();
  /* 補丁大小：以前一律是鏡頭高度的 3.9 倍（台灣視角約 70°，2048 px 只比全球底圖細一點）。現在先算畫面上看得到的地面離中心多遠，
     補丁只蓋到那裡再多 35%（解析度約高一倍）；看得到地平線時遠處交給全球底圖，維持原本的大小，邊緣羽化接上。
     Patch size: it used to be 3.9× the camera height (about 70° in the Taiwan view, so 2048 px were barely finer than the global basemap). Now it covers the
     ground actually on screen plus 35% (about twice the resolution); when the horizon is in view the far side is left to the global basemap at the old size,
     and the feathered edge joins the two. */
  const byAlt = clamp(alt * 0.6 * 6.5, 0.8, 80), fb = footprint(fc, byAlt / 2);
  let c = fc, need = Infinity;
  if (fb) {                                   // 斜看時前方看得遠、後方近：補丁中心移到看得到的範圍中央 · tilted views see far ahead and little behind: centre on the visible box
    c = { lat: fc.lat + (fb.la0 + fb.la1) / 2, lon: ((fc.lon + (fb.lo0 + fb.lo1) / 2 + 540) % 360) - 180 };
    need = Math.max(fb.la1 - fb.la0, (fb.lo1 - fb.lo0) * Math.cos(c.lat * D2R)) * 1.35;
  }
  const fitted = need < byAlt, latSpan = clamp(fitted ? need : byAlt, 0.8, 80);
  if (!fitted) c = fc;
  const lonSpan = Math.min(170, latSpan / Math.max(0.25, Math.cos(c.lat * D2R)));
  // 補丁還蓋得住畫面（中心移動不到 7%／18%，大小比在範圍內）就沿用 · keep the patch while it still covers the view
  const mv = fitted ? 0.07 : 0.18, lo = 0.62, hi = fitted ? 1.15 : 1.5;
  if (patchInfo && patchInfo.mode === S.mode && patchInfo.base === S.base && Math.abs(c.lat - patchInfo.clat) < patchInfo.latSpan * mv && Math.abs(c.lon - patchInfo.clon) < patchInfo.lonSpan * mv
     && latSpan / patchInfo.latSpan > lo && latSpan / patchInfo.latSpan < hi) { if (patch) patch.visible = true; return; }
  lastPatchT = now;
  const lat0 = clamp(c.lat - latSpan / 2, -89.5, 89.5 - latSpan), lon0 = c.lon - lonSpan / 2;
  patchInfo = { mode: S.mode, base: S.base, clat: c.lat, clon: c.lon, latSpan, lonSpan };
  NIGHT_U.geoP.value.set(lon0, lat0, lonSpan, latSpan);
  drawPatch(lon0, lat0, lonSpan, latSpan);
  let geo;
  if (S.mode === 'globe') geo = new THREE.SphereGeometry(R, 72, 72, (lon0 + 180) * D2R, lonSpan * D2R, (90 - (lat0 + latSpan)) * D2R, latSpan * D2R);
  else { geo = new THREE.PlaneGeometry(lonSpan * FS, latSpan * FS); geo.rotateX(-Math.PI / 2); geo.translate((lon0 + lonSpan / 2) * FS, 0, -(lat0 + latSpan / 2) * FS); }
  if (!patch) { patch = new THREE.Mesh(geo, patchMat); patch.renderOrder = -1; scene.add(patch); }   // 半透明（羽化）但要比其他半透明圖層先畫 · translucent for the feather, but drawn before the other translucent layers
  else { patch.geometry.dispose(); patch.geometry = geo; }
  patch.visible = true;
  updateAttr();
}

/* ================= symbols: turbines, milestones, farm layer, clusters ================= */
let towerGeo, nacGeo, hubGeo, bladeGeo, ringGeo, discGeo, rotorGeo, dashRingGeo, thinRingGeo, thinDashGeo;
const COL = { on: 0xB8892F, onB: 0xe3b458, off: 0x3B8FE0, offB: 0x6fb3ff, fl: 0x1f9e8a, flB: 0x9be8d8 };
let surfaceRoot, countryRoot, msRoot, clusterRoot, shipRoot;
const cGroups = [];
let msMarkers = [];
let countryPicks = [];
function mergeGeos(parts) {
  const pos = [], nor = [];
  parts.forEach(([geo, m]) => { const g = (geo.index ? geo.toNonIndexed() : geo.clone()); g.applyMatrix4(m); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return out;
}
function makeTurbine(kind) {
  const col = kind === 'on' ? COL.on : COL.off, colB = kind === 'on' ? COL.onB : COL.offB;
  const mTower = new THREE.MeshPhongMaterial({ color: 0xdfe6f0, transparent: true });
  const mBlade = new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: colB, emissiveIntensity: 0.25, transparent: true });
  const mNac = new THREE.MeshPhongMaterial({ color: col, transparent: true });
  const g = new THREE.Group();
  const tower = new THREE.Mesh(towerGeo, mTower), nac = new THREE.Mesh(nacGeo, mNac);
  const rotor = new THREE.Mesh(rotorGeo, mBlade); rotor.position.set(0, 1.0, 0.12);
  g.add(tower, nac, rotor);
  const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55, depthWrite: false }));
  const disc = new THREE.Mesh(discGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, depthWrite: false }));
  g.add(ring, disc);
  g.userData = { kind, tower, nac, rotor, ring, disc, mats: [mTower, mBlade, mNac, ring.material, disc.material], h: 0, r: 0 };
  return g;
}
const heightOf = mw => mw <= 0 ? 0 : Math.max(1.2, 0.16 * Math.pow(mw, 0.40));
const radiusOf = mw => mw <= 0 ? 0 : Math.max(0.6, 0.02 * Math.sqrt(mw));
function buildSymbols() {
  // 風機比例（v3.32.1 起）：細塔、小機艙、根部寬葉尖窄的葉片，看起來像風機而不是一根棒子加方塊
  // turbine proportions (since v3.32.1): a slim tower, a small nacelle and blades that taper from root to tip
  towerGeo = new THREE.CylinderGeometry(0.022, 0.045, 1, 12); towerGeo.translate(0, 0.5, 0);
  nacGeo = new THREE.BoxGeometry(0.066, 0.06, 0.15); nacGeo.translate(0, 1.0, 0.02);
  hubGeo = new THREE.SphereGeometry(0.032, 10, 8);
  const bs = new THREE.Shape(); bs.moveTo(-0.010, 0.02); bs.lineTo(0.010, 0.02); bs.lineTo(0.026, 0.11); bs.lineTo(0.007, 0.56); bs.lineTo(-0.002, 0.56); bs.lineTo(-0.012, 0.11); bs.closePath();
  bladeGeo = new THREE.ExtrudeGeometry(bs, { depth: 0.012, bevelEnabled: false }); bladeGeo.translate(0, 0, -0.006);
  ringGeo = new THREE.RingGeometry(0.9, 1, 64); ringGeo.rotateX(-Math.PI / 2);
  thinRingGeo = new THREE.RingGeometry(0.982, 1, 96); thinRingGeo.rotateX(-Math.PI / 2);   // 細環：大風場的半徑可達十幾公里，環寬取半徑的 1.8%
  discGeo = new THREE.CircleGeometry(0.75, 48); discGeo.rotateX(-Math.PI / 2);
  rotorGeo = mergeGeos([[hubGeo, new THREE.Matrix4()], ...[0, 1, 2].map(i => [bladeGeo, new THREE.Matrix4().makeRotationZ(i * Math.PI * 2 / 3)])]);
  // 規劃中專案：虛線環（尚未蓋好，不畫風機）
  // 細一點、段數多一點的虛線，規劃中的大範圍專案才不會蓋過營運中的風場 · finer, more numerous dashes so large pipeline projects do not outweigh operating farms
  dashRingGeo = mergeGeos([...Array(24)].map((_, i) => [new THREE.RingGeometry(0.9, 1, 4, 1, i * Math.PI / 12, Math.PI / 12 * 0.5), new THREE.Matrix4()])); dashRingGeo.rotateX(-Math.PI / 2);
  surfaceRoot = new THREE.Group(); scene.add(surfaceRoot);
  countryRoot = new THREE.Group(); surfaceRoot.add(countryRoot);
  C.forEach(c => {
    const anchor = new THREE.Group(); const tOn = makeTurbine('on'), tOff = makeTurbine('off');
    anchor.add(tOn, tOff); anchor.userData = { c, tOn, tOff, dim: 1, limb: 1 };
    countryRoot.add(anchor); cGroups.push(anchor);
    [tOn, tOff].forEach(t => [t.userData.tower, t.userData.nac, t.userData.disc].forEach(m => { m.userData.anchor = anchor; }));
  });
  countryPicks = []; cGroups.forEach(a => { [a.userData.tOn, a.userData.tOff].forEach(t => countryPicks.push(t.userData.tower, t.userData.nac, t.userData.disc)); });
  msRoot = new THREE.Group(); surfaceRoot.add(msRoot);
  const pinGeo = new THREE.ConeGeometry(0.5, 2.2, 8), haloGeo = new THREE.RingGeometry(0.8, 1.1, 32);
  msMarkers = D.milestones.map(m => {
    const g = new THREE.Group();
    const pin = new THREE.Mesh(pinGeo, new THREE.MeshPhongMaterial({ color: 0xf0c86a, emissive: 0xf0c86a, emissiveIntensity: 0.5 }));
    pin.rotation.x = Math.PI; pin.position.y = 1.4;
    const halo = new THREE.Mesh(haloGeo, new THREE.MeshBasicMaterial({ color: 0xf0c86a, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
    halo.rotation.x = -Math.PI / 2; halo.position.y = 0.15;
    g.add(pin, halo); g.visible = false; g.userData = { m, pin, halo };
    pin.userData.ms = m; msRoot.add(g); return g;
  });
  buildFarmLayer();
  clusterRoot = new THREE.Group(); surfaceRoot.add(clusterRoot);
  shipRoot = new THREE.Group(); surfaceRoot.add(shipRoot);
  clusterMats = {
    on: { disc: new THREE.MeshBasicMaterial({ color: COL.on, transparent: true, opacity: 0.08, depthWrite: false }), ring: new THREE.MeshBasicMaterial({ color: COL.on, transparent: true, opacity: 0.55, depthWrite: false }), tower: new THREE.MeshPhongMaterial({ color: 0xe6ebf2 }), nac: new THREE.MeshPhongMaterial({ color: COL.on }), blade: new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: COL.onB, emissiveIntensity: 0.18 }) },
    off: { disc: new THREE.MeshBasicMaterial({ color: COL.off, transparent: true, opacity: 0.08, depthWrite: false }), ring: new THREE.MeshBasicMaterial({ color: COL.off, transparent: true, opacity: 0.6, depthWrite: false }), tower: new THREE.MeshPhongMaterial({ color: 0xe6ebf2 }), nac: new THREE.MeshPhongMaterial({ color: COL.off }), blade: new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: COL.offB, emissiveIntensity: 0.18 }) }
  };
  // 點選規劃中專案時畫成半透明「預定配置」：風機不轉，外圈為依狀態上色的虛線
  const ghost = () => new THREE.MeshPhongMaterial({ color: DATA_PAL[GT].GHOST, transparent: true, opacity: 0.38, depthWrite: false });
  [1, 2, 3].forEach(st => {
    clusterMats['p' + st] = { disc: new THREE.MeshBasicMaterial({ color: PIPE_HEX[st], transparent: true, opacity: 0.06, depthWrite: false }),
      ring: new THREE.MeshBasicMaterial({ color: PIPE_HEX[st], transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }),
      tower: ghost(), nac: ghost(), blade: ghost() };
  });
  clusterMats.liveRing = new THREE.MeshBasicMaterial({ color: LIVE_HEX, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide });
  thinDashGeo = mergeGeos([...Array(36)].map((_, i) => [new THREE.RingGeometry(0.96, 1, 3, 1, i * Math.PI / 18, Math.PI / 18 * 0.55), new THREE.Matrix4()])); thinDashGeo.rotateX(-Math.PI / 2);
}

/* ---------------- farm layer: InstancedMesh（營運中一組、規劃中一組） ---------------- */
const FARM_MAX = 6000, ROTOR_ANIM = 700;
const FL = { op: null, pp: null };
let farmLayerDirty = true, lastFarmBuild = 0, farmBuildKey = '';
let farmK = 1, farmRefAlt = 20;
const fHeight = mw => Math.max(0.16, 0.075 * Math.pow(mw, 0.35));
const fRadius = mw => Math.max(0.09, 0.013 * Math.sqrt(mw));
function makeInst(isPipe) {
  const mk = (geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, FARM_MAX); m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m; };
  const tower = isPipe ? null : mk(towerGeo, new THREE.MeshPhongMaterial({ color: 0xdfe6f0 }));
  const nac = isPipe ? null : mk(nacGeo, new THREE.MeshPhongMaterial({ color: 0xffffff }));
  const rotor = isPipe ? null : mk(rotorGeo, new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0x333333, emissiveIntensity: 0.4 }));
  const ring = mk(isPipe ? dashRingGeo : ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: isPipe ? 0.6 : 0.85, depthWrite: false, side: THREE.DoubleSide }));
  const disc = mk(discGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: isPipe ? 0.06 : 0.26, depthWrite: false }));
  const meshes = [tower, nac, rotor, ring, disc].filter(Boolean);
  // 先建立完整大小的逐實例顏色緩衝：three.js 在第一次繪製時決定著色器是否支援逐實例顏色（之後才加的會被忽略），
  // 而 setColorAt 會依當下的 count（此時為 0）配置緩衝，所以要自己配置 FARM_MAX 筆
  [nac, ring, disc].filter(Boolean).forEach(m => { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(FARM_MAX * 3).fill(1), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); });
  const grp = new THREE.Group(); grp.add(...meshes);
  return { grp, tower, nac, rotor, ring, disc, meshes, list: [], idx: new Map(), h: new Float32Array(FARM_MAX), r: new Float32Array(FARM_MAX), pos: [], quat: [], phase: new Float32Array(FARM_MAX), ang: 0, isPipe,
    spin: new Float32Array(FARM_MAX).fill(1), angF: new Float32Array(FARM_MAX) };
}
function buildFarmLayer() {
  FL.op = makeInst(false); FL.pp = makeInst(true);
  surfaceRoot.add(FL.op.grp, FL.pp.grp);
}
const _col = new THREE.Color();
/* 水下基礎：多於三種色相在地圖上分不清（dataviz 色盲檢查，--pairs all），所以依結構歸成三個色相＋兩個中性色：
   單樁（藍）、鋼構框架＝套管／三腳／三樁（橘）、浮動式（青綠）、其他固定式＝重力式／高樁承台／低樁承台／圍堰式／岩錨式／複合筒／混合（近白）、型式不詳（淺灰）。
   確切型式寫在卡片與提示框；圖例可只看一組。資料：data/global/foundations.json（tools/build_foundations.py） */
const FD_GROUPS = ['mp', 'frame', 'fl', 'other', 'unk'];
const FD_HEX = { mp: 0x3987e5, frame: 0xd95926, fl: 0x199e70, other: 0xdfe3ea, unk: 0xa7adb6 };
let FD = null, fdP = null, portsP = null;
function fdGroup(f) { return f.fd ? ((FD && FD.meta.types[f.fd.t]) || [0, 0, 'unk'])[2] : (f.type === 'floating' ? 'fl' : 'unk'); }
function fdTypeName(t) { const x = FD && FD.meta.types[t]; return x ? x[lang === 'zh' ? 0 : 1] : ''; }
function fdSubName(k) { const x = FD && FD.meta.subs[k]; return x ? x[lang === 'zh' ? 0 : 1] : ''; }
/* 型式文字：確切型式＋細分（吸力桶、單柱式…）＋混合型的組成 */
function fdText(f) {
  if (!f.fd) return f.type === 'floating' ? T('fdGroup').fl + L('（', ' (') + T('fdFloatSub') + L('）', ')') : T('fdUnknown');
  let s = fdTypeName(f.fd.t);
  if (f.fd.p) s += L('：', ': ') + f.fd.p.map(p => fdTypeName(p[0]) + ' ' + p[1]).join(L('、', ', '));
  if (f.fd.s) s += L('（', ' (') + fdSubName(f.fd.s) + L('）', ')');
  return s;
}
function loadFoundations() {
  return WW.getJSON(WW.DATA.foundations).then(j => { FD = j; applyFoundations(); }).catch(e => { console.error(e); });
}
function applyFoundations() {
  if (!FD || !farmsReady) return;
  const x = FD.x || {};
  D.farms.forEach(f => {
    if (f.type === 'onshore') return;
    if (FD.farms[f.name]) f.fd = FD.farms[f.name];
    else if (x[f.name]) f.fdx = x[f.name];                 // 查過但找不到可引用出處：卡片寫出理由
  });
  farmLayerDirty = true; fdLegendKey = '';
  if (S.layer === 'fd') layerChanged();
  if (panelTab === 'prof') renderProfile();
  if (cardItem && cardItem.kind === 'farm') renderCard(cardItem);
}
function farmColor(f) {
  if (f.pipe) return PIPE_HEX[f.st];
  if (S.layer === 'fd') return FD_HEX[fdGroup(f)];
  return f.type === 'onshore' ? COL.on : f.type === 'floating' ? COL.fl : COL.off;
}
/* 時間軸上的 Y.0 代表「Y 年底」：風場在商轉那一年的最後 BUILD 年內逐步蓋好，年底完工（與國家年底累計一致） */
const BUILD = 0.6;
const fAge = (f, y) => (y == null ? S.year : y) - f.year + BUILD;
function farmMwAt(f, y) {
  if (!f.ph) return f.mw;
  let s = 0; for (const p of f.ph) { if (!p[0] || p[0] - BUILD <= y) s += p[1]; }
  return s || f.ph[0][1];
}
/* ================= 晨昏線與夜間燈光（預設關閉；「檢視」裡的開關或網址 night=1） =================
   依瀏覽器的現在時間算太陽直射點（近似公式，誤差約 1°，畫晨昏線夠用），夜側把底圖壓暗、疊上城市燈光（NASA Black Marble 2016，
   tools/build_night_lights.py → night_2k.jpg，第一次打開才載入）。直接改地球、平面與近看貼圖三種材質的著色器，所以風機、記號與
   標籤不會被壓暗；燈光只是背景，壓暗的幅度有限，不能搶過風機；拉近時燈光調淡（原圖約 20 km 一格，放大只會糊成一片）。它是此刻的日夜，不隨時間軸變動，圖例寫出所用的時間，每分鐘更新。
   Day/night and city lights (off by default; View, or night=1): the subsolar point for the browser's current time (an approximation
   good to about 1°, enough for the terminator); the night side of the basemap is dimmed and city lights from NASA's Black Marble 2016
   (tools/build_night_lights.py → night_2k.jpg, loaded on first use) shine through. The globe, flat-map and close-up materials are
   patched, so turbines, markers and labels are never dimmed, and the dimming stays mild so the lights never outshine the turbines;
   the lights also fade when zoomed in, where their coarse pixels would only blur.
   It shows the present, not the timeline year; the legend gives the time used and refreshes every minute. */
const NIGHT = { on: false, sun: null, sunT: 0, img: null, tex: null };
const NIGHT_U = { uSun: { value: new THREE.Vector3(1, 0, 0) }, uNight: { value: 0 }, uLights: { value: null }, uLightK: { value: 1 }, geoW: { value: new THREE.Vector4(-180, -90, 360, 180) }, geoP: { value: new THREE.Vector4(0, 0, 1, 1) } };
function nightBlank() { if (!NIGHT_U.uLights.value) { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; NIGHT_U.uLights.value = t; } }
function nightPatch(mat, geo) {
  nightBlank();
  mat.onBeforeCompile = sh => {
    sh.uniforms.uSun = NIGHT_U.uSun; sh.uniforms.uNight = NIGHT_U.uNight; sh.uniforms.uLights = NIGHT_U.uLights; sh.uniforms.uLightK = NIGHT_U.uLightK; sh.uniforms.uGeo = geo;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSun; uniform float uNight; uniform sampler2D uLights; uniform float uLightK; uniform vec4 uGeo;')
      .replace('#include <tonemapping_fragment>', [
        '#ifdef USE_MAP',
        'if (uNight > 0.001) {',
        '  vec2 ll = uGeo.xy + vUv * uGeo.zw; float lo = radians(ll.x), la = radians(ll.y);',
        '  float cz = dot(vec3(cos(la) * cos(lo), cos(la) * sin(lo), sin(la)), uSun);',
        '  float n = smoothstep(0.08, -0.10, cz) * uNight;',
        '  vec3 cl = texture2D(uLights, vec2((ll.x + 180.0) / 360.0, (ll.y + 90.0) / 180.0)).rgb;',
        '  gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.30, 0.34, 0.50), n * 0.8) + cl * vec3(1.0, 0.80, 0.50) * n * 0.85 * uLightK;',
        '}',
        '#endif',
        '#include <tonemapping_fragment>'].join('\n'));
  };
  mat.needsUpdate = true;
}
function sunLL(ms) {                        // 太陽直射點（度） · subsolar point in degrees
  const d = ms / 864e5 - 10957.5, g = (357.529 + 0.98560028 * d) * D2R, q = 280.459 + 0.98564736 * d;
  const Ls = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * D2R, e = (23.439 - 0.00000036 * d) * D2R;
  const dec = Math.asin(Math.sin(e) * Math.sin(Ls)), ra = Math.atan2(Math.cos(e) * Math.sin(Ls), Math.cos(Ls)) / D2R;
  const gmst = ((18.697374558 + 24.06570982441908 * d) % 24 + 24) % 24;
  let lon = ra - gmst * 15; lon = ((lon + 540) % 360) - 180;
  return { lat: dec / D2R, lon };
}
function nightSun() {
  const now = Date.now(); NIGHT.sunT = now; NIGHT.sun = sunLL(now);
  const la = NIGHT.sun.lat * D2R, lo = NIGHT.sun.lon * D2R;
  NIGHT_U.uSun.value.set(Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la));
  renderNightLegend();
}
function renderNightLegend() {
  const el = $('g-nightLegend'); if (!el) return;
  if (!NIGHT.on || !renderer || S.view === 'bars') { el.hidden = true; return; }
  const t = new Date(NIGHT.sunT || Date.now()).toLocaleString(lang === 'zh' ? 'zh-TW' : 'en-GB', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
  el.textContent = T('nightLeg')(t); el.hidden = false;
}
function setNight(on, silent) {
  NIGHT.on = !!on && !!renderer;
  if (!silent) WW.store.set('ww_globe_night', NIGHT.on ? '1' : '0');
  const b = $('g-btnNight'); if (b) { b.classList.toggle('active', NIGHT.on); b.setAttribute('aria-pressed', NIGHT.on ? 'true' : 'false'); }
  if (NIGHT.on) {
    nightSun();
    if (!NIGHT.img) {
      NIGHT.img = new Image(); NIGHT.img.decoding = 'async';
      NIGHT.img.onload = () => { const t = new THREE.Texture(NIGHT.img); t.needsUpdate = true; NIGHT.tex = t; NIGHT_U.uLights.value = t; };
      NIGHT.img.onerror = () => { console.warn('night lights failed to load'); NIGHT.img = null; };
      NIGHT.img.src = WW.asset('assets/img/globe/night_2k.jpg');
    }
  }
  if (reduced()) NIGHT_U.uNight.value = NIGHT.on ? 1 : 0;
  renderNightLegend(); updateAttr();
}
function nightStep(dt) {
  const want = NIGHT.on ? 1 : 0, u = NIGHT_U.uNight;
  if (u.value !== want) u.value = Math.abs(want - u.value) < 0.02 ? want : u.value + (want - u.value) * Math.min(1, dt * 4);
  if (NIGHT.on && Date.now() - NIGHT.sunT > 60e3) nightSun();
  if (NIGHT.on) NIGHT_U.uLightK.value = clamp((curAlt() - 5) / 145, 0.4, 1);     // 燈光圖只有約 20 km 一格：拉近時調淡，不搶風機 · the light map is ~20 km per pixel, so it fades when zoomed in
}
const RMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const reduced = () => !!(RMQ && RMQ.matches);
function farmActive(f, y) {
  if (f.pipe) return S.pipe && y >= Y1 - 0.02;
  return fAge(f, y) >= 0 && !(f.end && y >= f.end);
}
/* 選出要畫的風場：選定國家的全部風場＋放大時視野內的風場（上限 FARM_MAX，依容量） */
function pickFarms() {
  if (!farmsReady) return [];
  if (fsActive()) { fsResults(); return fsCache.byMw.slice(0, FARM_MAX * 2); }     // 搜尋／篩選中：地圖與清單同一份結果
  const want = new Map();
  const iso = byIso[S.region] ? S.region : null;
  if (iso && farmsByIso[iso]) farmsByIso[iso].forEach(f => want.set(f, 1));
  const alt = curAlt();
  // 選了國家時只畫該國風場，拉得很近（跨境）才加入鄰國；全球／洲別視角放大即顯示視野內風場
  const zoomAlt = iso ? (S.mode === 'globe' ? 12 : 20) : (S.mode === 'globe' ? 45 : 70);
  if (alt < zoomAlt && !modeAnim) {
    const fc = focusLonLat(), cosl = Math.max(0.2, Math.cos(fc.lat * D2R));
    const rad = clamp(alt * (S.mode === 'globe' ? 0.9 : 0.55), 1.5, 40);
    for (const f of D.farms) {
      const dl = f.lat - fc.lat, dn = (f.lon - fc.lon) * cosl;
      if (dl * dl + dn * dn < rad * rad) want.set(f, 1);
    }
  }
  let arr = [...want.keys()];
  arr.sort((a, b) => b.mw - a.mw);
  if (arr.length > FARM_MAX * 2) arr = arr.slice(0, FARM_MAX * 2);
  return arr;
}
function rebuildFarmInstances(now, force) {
  if (!force && now - lastFarmBuild < 450) return;
  lastFarmBuild = now;
  const fc = focusLonLat(), alt = curAlt();
  const key = [S.region, S.mode, S.pipe, S.layer, farmsReady, liveOn(), fsRev, (fc.lat / Math.max(1, alt * 0.3)).toFixed(0), (fc.lon / Math.max(1, alt * 0.3)).toFixed(0), Math.round(Math.log2(Math.max(0.1, alt)) * 2)].join('|');
  if (!force && !farmLayerDirty && key === farmBuildKey) return;
  farmBuildKey = key; farmLayerDirty = false;
  const list = pickFarms();
  const byKind = { op: [], pp: [] };
  liveSeen = false;
  for (const f of list) {
    if (f.pipe) { if (S.pipe && byKind.pp.length < FARM_MAX) byKind.pp.push(f); }
    else if (byKind.op.length < FARM_MAX) byKind.op.push(f);
  }
  ['op', 'pp'].forEach(k => {
    const L2 = FL[k], nl = byKind[k], old = new Map(L2.list.map((f, i) => [f, i]));
    const h = new Float32Array(FARM_MAX), r = new Float32Array(FARM_MAX), angF = new Float32Array(FARM_MAX), spin = new Float32Array(FARM_MAX);
    nl.forEach((f, i) => { const j = old.get(f); if (j != null) { h[i] = L2.h[j]; r[i] = L2.r[j]; angF[i] = L2.angF[j]; } });
    L2.h = h; L2.r = r; L2.angF = angF; L2.spin = spin; L2.list = nl; L2.idx = new Map(nl.map((f, i) => [f, i]));
    const colored = [L2.nac, L2.ring, L2.disc].filter(Boolean);
    nl.forEach((f, i) => {
      _col.setHex(farmColor(f)); colored.forEach(m => m.setColorAt(i, _col)); L2.phase[i] = (i * 2.399) % 6.283;
      const lv = liveOn() && liveFor(f);
      spin[i] = lv ? spinOf(lv) : 1;
      if (lv && S.layer !== 'fd') { _col.setHex(LIVE_HEX); L2.ring.setColorAt(i, _col); liveSeen = true; }   // 有即時資料：外圈改為即時綠（水下基礎圖層不改，免得混淆）
    });
    colored.forEach(m => { if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    L2.meshes.forEach(m => { m.count = nl.length; });
    layoutFarmKind(L2);
    L2._force = true;          // 每個 slot 都重寫矩陣，避免沿用上一座風場的矩陣（殘影）
  });
  const iso = byIso[S.region] ? S.region : null;
  if (iso) { const rc = regionCenter(); farmK = clamp(rc.span / 25, 0.8, 1.8); farmRefAlt = regionAlt(rc); }
  else { farmK = 1; farmRefAlt = 20; }
}
function layoutFarmKind(L2) {
  L2.pos = L2.list.map(f => posAt(f.lon, f.lat, 0));
  L2.quat = L2.list.map(f => quatAt(f.lon, f.lat));
}
function layoutFarms() { if (FL.op) { layoutFarmKind(FL.op); layoutFarmKind(FL.pp); } }
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = new THREE.Vector3(), _p3 = new THREE.Vector3(), _zAxis = new THREE.Vector3(0, 0, 1), _off = new THREE.Vector3();
const _m4b = new THREE.Matrix4(), _m4c = new THREE.Matrix4();
function animateFarmKind(L2, dt, farmScale) {
  const n = L2.list.length; if (!n) return;
  L2.ang += dt * 3;
  let dirty = false;
  const k = Math.min(1, dt * 4);
  for (let i = 0; i < n; i++) {
    const f = L2.list[i];
    const act = farmActive(f, S.year) && showFarm(f) && !clusters.has(f);     // 拉近時也保留一支風機；被點選、畫成風機群的那座才藏起來
    const mw = act ? farmMwAt(f, S.year) : 0;
    const hT = act ? fHeight(mw) * farmScale : 0, rT = act ? fRadius(mw) * farmScale : 0;
    const h0 = L2.h[i], r0 = L2.r[i];
    const h = Math.abs(hT - h0) < 1e-5 ? hT : h0 + (hT - h0) * k, r = Math.abs(rT - r0) < 1e-5 ? rT : r0 + (rT - r0) * k;
    const grow = h !== h0 || r !== r0 || L2._force;
    L2.h[i] = h; L2.r[i] = r;
    const q = L2.quat[i], p = L2.pos[i];
    if (grow) {
      const hs = h > 0.0003 ? h : 0;
      if (L2.tower) { _s.set(hs, hs, hs); _m4.compose(p, q, _s); L2.tower.setMatrixAt(i, _m4); L2.nac.setMatrixAt(i, _m4); }
      const age = fAge(f), pulse = (!f.pipe && !f.yu && age >= 0 && age < 1.5) ? 1 + (1.5 - age) * 0.4 : 1;
      const rs = h > 0.0003 ? r : 0;
      _s.set(rs * pulse, 1, rs * pulse); _m4.compose(p, q, _s); L2.ring.setMatrixAt(i, _m4);
      _s.set(rs, 1, rs); _m4.compose(p, q, _s); L2.disc.setMatrixAt(i, _m4);
      dirty = true;
    }
    if (L2.rotor && (i < ROTOR_ANIM || grow)) {
      const hs = h > 0.0003 ? h : 0;
      // rotor：位置在塔頂前方，繞本地 Z 軸旋轉
      _off.set(0, hs, 0.12 * hs).applyQuaternion(q);
      _p3.copy(p).add(_off);
      if (!f.pipe) L2.angF[i] += dt * 3 * L2.spin[i];          // 有即時資料的風場：轉速依此刻出力
      _q2.setFromAxisAngle(_zAxis, (f.pipe ? 0 : L2.angF[i]) + L2.phase[i]);
      _q.copy(q).multiply(_q2);
      _s.set(hs, hs, hs); _m4.compose(_p3, _q, _s); L2.rotor.setMatrixAt(i, _m4);
    }
  }
  L2._force = false;
  if (dirty) { L2.meshes.forEach(m => { if (m !== L2.rotor) m.instanceMatrix.needsUpdate = true; }); }
  if (L2.rotor) L2.rotor.instanceMatrix.needsUpdate = true;
}

/* ---------------- 每部風機的實際位置與尺寸（第一次點到該區的風場才載入）：
   美國＝USWTDB（tools/build_turbines.py → turbines.json，公有領域）；德國＝MaStR（tools/build_mastr.py → turbines_de.json，dl-de/by-2-0）；
   丹麥＝能源署風機登記檔（tools/build_turbines_dk.py → turbines_dk.json，能源署資料使用條款）；
   其他國家＝OpenStreetMap（tools/build_turbines_osm.py → turbines_osm.json，ODbL） ---------------- */
let TB = null, TBO = null, TBD = null, TBK = null;
const tbLoad = {}, TB_FILES = { us: 'turbines', osm: 'turbinesOsm', de: 'turbinesDe', dk: 'turbinesDk' };
const tbOf = f => {
  if (!f || f.pseudo || f.pipe) return null;
  if (f.iso === 'USA') return TB ? TB.farms[f.name] || null : null;
  const k = f.iso + '|' + f.name;
  return (f.iso === 'DEU' && TBD && TBD.farms[k]) || (f.iso === 'DNK' && TBK && TBK.farms[k]) || (TBO ? TBO.farms[k] || null : null);   // 德國：MaStR 優先；丹麥：登記檔優先；其次 OSM
};
function needTurbines(f) {
  if (!f || f.pseudo || f.pipe) return;
  (f.iso === 'USA' ? ['us'] : f.iso === 'DEU' ? ['de', 'osm'] : f.iso === 'DNK' ? ['dk', 'osm'] : ['osm']).forEach(kind => {
    if (tbLoad[kind]) return;
    tbLoad[kind] = WW.getJSON(WW.DATA[TB_FILES[kind]]).then(j => {
      Object.values(j.farms).forEach(v => v.src = kind);
      if (kind === 'us') TB = j; else if (kind === 'de') TBD = j; else if (kind === 'dk') TBK = j; else TBO = j;
      D.farms.forEach(x => { if (tbOf(x) && tbOf(x).src === kind) { x._spec = null; removeCluster(x); } });
      updateClusters(0, true);
      if (cardItem && cardItem.kind === 'farm' && tbOf(cardItem.f)) renderCard(cardItem);
      if (focusFarm && framedFarm === focusFarm && !TOUR && tbOf(focusFarm)) flyToFarm(focusFarm, 0.9);   // 實際機位到了：依整座風場重新取景 · reframe on the real layout
    }).catch(e => { console.warn(e); tbLoad[kind] = null; });
  });
}
/* 實際年發電量（tools/build_generation.py → generation.json；美國＝EIA-923）：第一次打開風場卡片時才載入 */
let GEN = null, genP = null;
const genOf = f => GEN && f && !f.pipe && !f.pseudo ? GEN.farms[f.iso + '|' + f.name] || null : null;
function needGen() {
  if (GEN || genP) return;
  genP = WW.getJSON(WW.DATA.generation).then(j => { GEN = j; if (cardItem && cardItem.kind === 'farm' && genOf(cardItem.f)) renderCard(cardItem); })
    .catch(e => { console.warn(e); genP = null; });
}
function tbKm(tb) {                                                 // 各機位相對中心的 [東, 北]（公里）
  if (tb._km) return tb._km;
  const kx = 111.32 * Math.cos(tb.c[1] * D2R) * 1e-5, ky = 110.574e-5, out = [];
  for (let i = 0; i < tb.p.length; i += 2) out.push([tb.p[i] * kx, tb.p[i + 1] * ky]);
  return (tb._km = out);
}
const clusterLL = f => { const tb = tbOf(f); return tb ? { lon: tb.c[0], lat: tb.c[1] } : f; };
/* ---------------- turbine clusters (close-range view of real farm layouts) ---------------- */
let clusterMats;
function defaultUnit(type, y) {
  if (type === 'onshore') return y < 1990 ? 0.1 : y < 1995 ? 0.3 : y < 2000 ? 0.6 : y < 2005 ? 1.5 : y < 2010 ? 2 : y < 2015 ? 2.3 : y < 2020 ? 3 : 4.2;
  return y < 2000 ? 0.5 : y < 2005 ? 2 : y < 2010 ? 3 : y < 2015 ? 3.6 : y < 2019 ? 6 : y < 2022 ? 8 : 12;
}
const clamp1 = clamp;
function turbSpec(f) {
  if (f._spec) return f._spec;
  const tb = tbOf(f);
  if (tb) {                                                        // 有實際機位：機組數、間距與範圍都用實測值
    const P = tbKm(tb), n = P.length, nn = [];
    let ext = 0;
    P.forEach((p, i) => { let d = Infinity; P.forEach((q, j) => { if (i !== j) { const v = Math.hypot(p[0] - q[0], p[1] - q[1]); if (v < d) d = v; } }); if (d < Infinity) nn.push(d); ext = Math.max(ext, Math.hypot(p[0], p[1])); });
    nn.sort((a, b) => a - b);
    const spacing = Math.max(0.15, nn.length ? nn[nn.length >> 1] : 0.5);
    f._spec = { n, unit: tb.kw / 1000 / n, extent: Math.max(0.6, ext * 2), spacing, hKm: n <= 3 ? 1.1 : clamp(spacing * 0.85, 0.3, 2.6), real: true };
    return f._spec;
  }
  const t = f.turbine || ''; let n = null, unit = null, m;
  if ((m = t.match(/(\d+)\s*[x×]\s/)) || (m = t.match(/(?:MW|\s)\s*[x×]\s*(\d+)\b/)) || (m = t.match(/(\d+)\s*(?:turbines|units|部)/i))) n = +m[1];
  if ((m = t.match(/(\d+(?:\.\d+)?)\s*MW/i))) unit = +m[1];
  if (!unit && ((m = t.match(/SWT-(\d+(?:\.\d+)?)/i)) || (m = t.match(/\bV\d+-(\d+(?:\.\d+)?)/)) || (m = t.match(/SG\s*(\d+(?:\.\d+)?)-/i)) || (m = t.match(/MySE\s*(\d+(?:\.\d+)?)/i)) || (m = t.match(/Haliade-X\s*(\d+)/i)))) unit = +m[1];
  if (unit && unit > 30) unit = null;
  if (!unit && n) unit = f.mw / n;
  if (!unit) unit = f._unit || defaultUnit(f.type, f.year);
  if (!n) n = f._n || Math.round(f.mw / unit);
  n = clamp1(Math.round(n), 1, 160);
  const areaKm2 = f.mw * (f.type === 'onshore' ? 0.25 : 0.15);
  const extent = Math.max(0.6, Math.sqrt(areaKm2));
  const spacing = n > 1 ? Math.max(0.35, extent / Math.sqrt(n)) : 0.5;
  const hKm = n <= 3 ? 1.1 : clamp(spacing * 0.85, 0.3, 2.6);
  f._spec = { n, unit, extent, spacing, hKm };
  return f._spec;
}
function farmAlt(f) { const sp = turbSpec(f); return clamp(sp.extent * KM * 3.0, 0.2, 2.0); }
function seeded(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
const clusters = new Map();
function makeCluster(f) {
  const sp = turbSpec(f), kind = f.pipe ? 'p' + f.st : S.layer === 'fd' && f.type !== 'onshore' ? fdMats(fdGroup(f)) : f.type === 'onshore' ? 'on' : 'off', mats = clusterMats[kind];
  const rnd = seeded(f.name + f.lat), tb = tbOf(f), cl = clusterLL(f);
  let P;
  if (tb) { const en = localEN(cl.lon, cl.lat); P = tbKm(tb).map(([e, n]) => [(e * en.e[0] + n * en.n[0]) * KM, (e * en.e[1] + n * en.n[1]) * KM]); }   // 實際機位
  else {                                                           // 推算：依機組數排成六角格，略加擾動
    const r = Math.ceil(Math.sqrt(sp.n)) + 2, pts = [];
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const x = i + (j & 1) * 0.5, z = j * 0.866; pts.push([x, z, x * x + z * z]); }
    pts.sort((a, b) => a[2] - b[2]);
    P = pts.slice(0, sp.n).map(p => [(p[0] + (rnd() - 0.5) * 0.25) * sp.spacing * KM, (p[1] + (rnd() - 0.5) * 0.25) * sp.spacing * KM]);
  }
  const h = sp.hKm * KM;
  const tower = new THREE.InstancedMesh(towerGeo, mats.tower, sp.n), nac = new THREE.InstancedMesh(nacGeo, mats.nac, sp.n), rotor = new THREE.InstancedMesh(rotorGeo, mats.blade, sp.n);
  _q.identity(); _s.set(h, h, h);
  P.forEach((p, i) => { _p3.set(p[0], 0, p[1]); _m4.compose(_p3, _q, _s); tower.setMatrixAt(i, _m4); nac.setMatrixAt(i, _m4); });
  [tower, nac, rotor].forEach(m => { m.userData.farm = f; m.instanceMatrix.needsUpdate = true; });
  const g = new THREE.Group(); g.add(tower, nac, rotor);
  const bases = addBases(g, f, P, h);                                // 離岸：依水下基礎型式畫基座段（示意）
  let rad = 0; P.forEach(p => { rad = Math.max(rad, Math.hypot(p[0], p[1])); }); rad += sp.spacing * KM * 0.8;
  const disc = new THREE.Mesh(discGeo, clusterMats[kind].disc), ring = new THREE.Mesh(f.pipe ? thinDashGeo : thinRingGeo, clusterMats[kind].ring);
  disc.scale.set(rad / 0.75, 1, rad / 0.75); ring.scale.set(rad, 1, rad); disc.position.y = ring.position.y = h * 0.02;
  disc.userData.farm = f; g.add(disc, ring);
  const dmc = fdDims(f), hr = dmc && dmc.hub && dmc.rotor ? [dmc.hub, dmc.rotor] : tb && tb.hh && tb.rd ? [(tb.hh[0] + tb.hh[1]) / 2, (tb.rd[0] + tb.rd[1]) / 2] : null;
  const rs = hr ? h * clamp((hr[1] / 2) / hr[0] / 0.54, 0.6, 1.9) : h;   // 有輪轂高度與葉輪直徑：葉輪依實際比例（預設葉輪半徑＝0.54 塔高）
  g.userData = { f, P, h, rs, tower, nac, rotor, bases, disc, ring, ringMat: ring.material, live: false, phase: P.map(() => rnd() * 6.28), ang: 0, count: -1 };
  const q = new THREE.Quaternion(); posAt(cl.lon, cl.lat, 0, g.position); g.quaternion.copy(quatAt(cl.lon, cl.lat, q));
  clusterRoot.add(g); return g;
}
/* 水下基礎圖層的風機群材質（依型式組別，第一次用到才建） */
function fdMats(g) {
  const k = 'fd-' + g;
  if (!clusterMats[k]) {
    const c = FD_HEX[g];
    clusterMats[k] = { disc: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.08, depthWrite: false }), ring: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.6, depthWrite: false }),
      tower: new THREE.MeshPhongMaterial({ color: 0xe6ebf2 }), nac: new THREE.MeshPhongMaterial({ color: c }), blade: new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: c, emissiveIntensity: 0.18 }) };
  }
  return k;
}
/* ---------------- 近景的基座段：依水下基礎型式畫出水面以上看得到的部分（示意，尺寸以塔高為 1） ----------------
   單樁＝灰樁身＋黃色過渡段（TP）與工作平台；套管＝四腿格構＋黃色過渡段；三腳架＝中柱＋三斜撐；三樁＝三根直樁＋連接架；
   重力式＝混凝土錐台；高樁承台＝群樁＋混凝土承台；低樁承台＝混凝土高立柱（承台在泥面下，不畫）；圍堰式／複合筒＝寬筒；浮動式依細分型式畫半潛式三立柱、單柱式、駁船式或張力腳平台；
   混合型依各型式座數分配到機位；型式不詳不畫基座。水面以下不畫（地球面就是海面）。 */
const BASE_COL = { tp: 0xf2c230, steel: 0x9aa3ad, conc: 0xc9c3b6, hull: 0xe3e8ee };
const baseGeoCache = {};
let baseMats = null;
function legGeo(x0, z0, y0, x1, z1, y1, r) {           // 從 (x0,y0,z0) 到 (x1,y1,z1) 的細圓柱
  const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), d = b.clone().sub(a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, 6); g.translate(0, len / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return [g, new THREE.Matrix4().compose(a, q, new THREE.Vector3(1, 1, 1))];
}
const M = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
function baseParts(key) {
  if (baseGeoCache[key]) return baseGeoCache[key];
  if (!baseMats) baseMats = { tp: new THREE.MeshPhongMaterial({ color: BASE_COL.tp }), steel: new THREE.MeshPhongMaterial({ color: BASE_COL.steel }),
    conc: new THREE.MeshPhongMaterial({ color: BASE_COL.conc }), hull: new THREE.MeshPhongMaterial({ color: BASE_COL.hull }) };
  const [t, sub] = key.split(':'), parts = [];
  const tpRing = (r, y0, y1) => [new THREE.CylinderGeometry(r, r, y1 - y0, 10), M(0, (y0 + y1) / 2, 0)];
  const platform = (r, y) => [new THREE.CylinderGeometry(r, r, 0.012, 12), M(0, y, 0)];
  const legs = (n, spread0, spread1, y1, r) => [...Array(n)].map((_, i) => { const a = i * Math.PI * 2 / n + Math.PI / 4; return legGeo(Math.cos(a) * spread0, Math.sin(a) * spread0, 0, Math.cos(a) * spread1, Math.sin(a) * spread1, y1, r); });
  if (t === 'mp') { parts.push(['steel', [tpRing(0.062, -0.02, 0.03)]]); parts.push(['tp', [tpRing(0.07, 0.03, 0.15), platform(0.105, 0.15)]]); }
  else if (t === 'jk') { parts.push(['steel', [...legs(4, 0.19, 0.085, 0.24, 0.012), ...[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + Math.PI / 4, b = a + Math.PI / 2, s = 0.145; return legGeo(Math.cos(a) * s, Math.sin(a) * s, 0.1, Math.cos(b) * s, Math.sin(b) * s, 0.1, 0.007); })]]);
    parts.push(['tp', [[new THREE.BoxGeometry(0.19, 0.06, 0.19), M(0, 0.27, 0)], tpRing(0.065, 0.24, 0.3)]]); }
  else if (t === 'tp') { parts.push(['steel', [tpRing(0.05, -0.02, 0.22), ...legs(3, 0.2, 0.05, 0.16, 0.014), ...[0, 1, 2].map(i => { const a = i * Math.PI * 2 / 3 + Math.PI / 4; return legGeo(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.06, 0.02); })]]);
    parts.push(['tp', [tpRing(0.06, 0.22, 0.3), platform(0.09, 0.3)]]); }
  else if (t === 'tl') { parts.push(['steel', [...legs(3, 0.12, 0.12, 0.2, 0.028)]]); parts.push(['tp', [[new THREE.CylinderGeometry(0.17, 0.17, 0.05, 3), M(0, 0.225, 0)], tpRing(0.06, 0.22, 0.3)]]); }
  else if (t === 'gb') { parts.push(['conc', [[new THREE.CylinderGeometry(0.075, 0.2, 0.16, 14), M(0, 0.08, 0)], platform(0.1, 0.16)]]); }
  else if (t === 'pc') { parts.push(['conc', [[new THREE.CylinderGeometry(0.17, 0.17, 0.07, 14), M(0, 0.1, 0)]]]); parts.push(['steel', [...legs(6, 0.12, 0.12, 0.07, 0.016)]]); }
  else if (t === 'lp') { parts.push(['conc', [tpRing(0.055, -0.02, 0.2), platform(0.095, 0.2)]]); }
  else if (t === 'cf' || t === 'bk') { parts.push([t === 'cf' ? 'steel' : 'conc', [[new THREE.CylinderGeometry(0.16, 0.16, 0.1, 14), M(0, 0.05, 0)]]]); parts.push(['tp', [tpRing(0.065, 0.1, 0.2), platform(0.1, 0.2)]]); }
  else if (t === 'ra') { parts.push(['steel', [tpRing(0.08, 0, 0.06)]]); parts.push(['tp', [tpRing(0.065, 0.06, 0.15), platform(0.1, 0.15)]]); }
  else if (t === 'fl') {
    if (sub === 'spar') parts.push(['hull', [tpRing(0.075, -0.04, 0.14), platform(0.1, 0.14)]]);
    else if (sub === 'barge') parts.push(['hull', [[new THREE.BoxGeometry(0.5, 0.07, 0.5), M(0, 0.035, 0)], [new THREE.BoxGeometry(0.42, 0.02, 0.42), M(0, 0.08, 0)]]]);
    else if (sub === 'tlp') { parts.push(['hull', [[new THREE.BoxGeometry(0.3, 0.07, 0.3), M(0, 0.1, 0)], ...[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + Math.PI / 4; return [new THREE.CylinderGeometry(0.04, 0.04, 0.14, 10), M(Math.cos(a) * 0.19, 0.04, Math.sin(a) * 0.19)]; })]]); }
    else { // 半潛式（細分型式不詳的浮動式也用這個）
      parts.push(['hull', [...[0, 1, 2].map(i => { const a = i * Math.PI * 2 / 3 + Math.PI / 2; return [new THREE.CylinderGeometry(0.055, 0.055, 0.17, 12), M(Math.cos(a) * 0.22, 0.045, Math.sin(a) * 0.22)]; }),
        ...[0, 1, 2].map(i => { const a = i * Math.PI * 2 / 3 + Math.PI / 2, b = a + Math.PI * 2 / 3, r = 0.22; return legGeo(Math.cos(a) * r, Math.sin(a) * r, 0.02, Math.cos(b) * r, Math.sin(b) * r, 0.02, 0.022); }),
        ...[0, 1, 2].map(i => { const a = i * Math.PI * 2 / 3 + Math.PI / 2, r = 0.22; return legGeo(Math.cos(a) * r, Math.sin(a) * r, 0.1, 0, 0, 0.1, 0.014); })]]);
    }
  }
  const out = parts.map(([mat, geos]) => ({ geo: mergeGeos(geos), mat: baseMats[mat] }));
  baseGeoCache[key] = out; return out;
}
/* 每個機位的基座型式鍵（'mp'、'jk'、'fl:semi'…）；混合型依各型式座數由內而外分配；型式不詳回傳 null */
function baseKeys(f, n) {
  if (f.type === 'onshore' || f.pipe) return null;
  const r = f.fd;
  if (!r) return f.type === 'floating' ? Array(n).fill('fl:') : null;
  if (r.t === 'mx' && r.p && r.p.length) {
    const tot = r.p.reduce((a, p) => a + (p[1] || 0), 0) || 1, keys = [];
    r.p.forEach((p, i) => { const k = Math.round(n * (p[1] || 0) / tot); for (let j = 0; j < k && keys.length < n; j++) keys.push(p[0] === 'fl' ? 'fl:' + (r.s || '') : p[0]); });
    while (keys.length < n) keys.push(r.p[r.p.length - 1][0]);
    return keys;
  }
  if (r.t === 'mx') return null;
  return Array(n).fill(r.t === 'fl' || f.type === 'floating' ? 'fl:' + (r.s || '') : r.t);
}
/* 在風機群底下加基座段：依型式分組各建一個 InstancedMesh，矩陣與塔架相同 */
function addBases(g, f, P, h) {
  const keys = baseKeys(f, P.length); if (!keys) return [];
  const byKey = new Map(); keys.forEach((k, i) => { if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(i); });
  const meshes = []; _q.identity(); _s.set(h, h, h);
  byKey.forEach((idx, key) => {
    baseParts(key).forEach(part => {
      const m = new THREE.InstancedMesh(part.geo, part.mat, idx.length);
      idx.forEach((i, j) => { _p3.set(P[i][0], 0, P[i][1]); _m4.compose(_p3, _q, _s); m.setMatrixAt(j, _m4); });
      m.instanceMatrix.needsUpdate = true; m.userData.farm = f; g.add(m); meshes.push(m);
    });
  });
  return meshes;
}
function removeCluster(f) { const g = clusters.get(f); if (!g) return; clusterRoot.remove(g); [g.userData.tower, g.userData.nac, g.userData.rotor, ...(g.userData.bases || [])].forEach(m => m.dispose && m.dispose()); clusters.delete(f); }
function layoutClusters() { const q = new THREE.Quaternion(); clusters.forEach((g, f) => { const c = clusterLL(f); posAt(c.lon, c.lat, 0, g.position); g.quaternion.copy(quatAt(c.lon, c.lat, q)); }); }
let lastClusterT = 0, focusFarm = null, nearFarms = [];
/* 拉近時每座風場仍以一支風機代表；只有使用者點選（或導覽停留）的風場才依機組數量畫出所有風機（2026-09 使用者決定）。
   視野中心附近的風場另外記下來補名稱標籤：風場層的標籤只從容量前 120 大取，拉近時附近的小風場也要有名字 */
function updateClusters(now, force) {
  if (!force && now - lastClusterT < 280) return; lastClusterT = now;
  const alt = curAlt();
  const want = new Set(); let near = [];
  if (alt < CL_ALT && !modeAnim && farmsReady) {
    if (focusFarm && farmActive(focusFarm, S.year)) want.add(focusFarm);
    const fc = focusLonLat(), cosl = Math.max(0.2, Math.cos(fc.lat * D2R));
    const rad = Math.max(0.35, alt * 0.6 * 2.6);
    const cands = [], fsOn = fsActive();
    for (const f of D.farms) {
      if (!farmActive(f, S.year) || !showFarm(f)) continue;          // 規劃中：開啟「規劃中」且在時間軸終點才出現
      if (fsOn && (!inScope(f.iso) || !fsMatch(f))) continue;           // 搜尋／篩選中：只替符合的風場補標籤
      const dl = (f.lat - fc.lat), dn = (f.lon - fc.lon) * cosl, d = Math.sqrt(dl * dl + dn * dn);
      if (d < rad + 0.15) cands.push([d, f]);
    }
    cands.sort((a, b) => a[0] - b[0]); near = cands.slice(0, 24).map(c => c[1]);
  }
  nearFarms = near;
  clusters.forEach((g, f) => { if (!want.has(f)) removeCluster(f); });
  want.forEach(f => { if (!clusters.has(f)) clusters.set(f, makeCluster(f)); });
}
function animateClusters(dt) {
  clusters.forEach((g, f) => {
    const u = g.userData, n = u.P.length;
    const built = (f.yu || f.pipe) ? n : f.ph && f.ph.length > 1 ? clamp(Math.round(n * farmMwAt(f, S.year) / f.mw), 0, n) : clamp(Math.ceil(n * fAge(f) / BUILD), 0, n);   // 分期：只畫已併網的那一部分 · phased farms: only the connected share
    if (built !== u.count) { u.count = built; u.tower.count = built; u.nac.count = built; u.rotor.count = built; }
    const lv = liveOn() && liveFor(f);
    if (!!lv !== u.live) { u.live = !!lv; u.ring.material = lv ? clusterMats.liveRing : u.ringMat; }   // 有即時資料：外圈改為即時綠
    u.ang += dt * 1.6 * (lv ? spinOf(lv) : f.pipe ? 0 : 1);   // 近看的風機群：轉速依此刻出力（興建中但已併網發電者也會轉）
    _s.set(u.rs, u.rs, u.rs);
    for (let i = 0; i < built; i++) { _p3.set(u.P[i][0], u.h, u.P[i][1] + 0.12 * u.h); _q.setFromAxisAngle(_zAxis, u.ang + u.phase[i]); _m4.compose(_p3, _q, _s); u.rotor.setMatrixAt(i, _m4); }
    u.rotor.instanceMatrix.needsUpdate = true;
  });
}
function layoutAnchors() {
  const q = new THREE.Quaternion();
  cGroups.forEach(a => { const c = a.userData.c; posAt(c.lon, c.lat, 0, a.position); a.quaternion.copy(quatAt(c.lon, c.lat, q)); });
  msMarkers.forEach(g => { const m = g.userData.m; posAt(m.lon, m.lat, 0, g.position); g.quaternion.copy(quatAt(m.lon, m.lat, q)); });
  if (hiLines) setHighlight(hiIso);
  layoutFarms(); if (FL.op) { FL.op._force = true; FL.pp._force = true; }
  layoutClusters(); layoutPorts(); layoutEvents();
}

/* ================= camera: regions, tweens, auto-tilt ================= */
function regionCenter(region) {
  region = region || S.region;
  if (region === 'WORLD') return { lon: 30, lat: S.mode === 'flat' ? 12 : 25, span: 170 };
  if (region.startsWith('C:')) {
    const presets = { Asia: { lon: 95, lat: 32, span: 110 }, Europe: { lon: 12, lat: 52, span: 45 }, 'North America': { lon: -98, lat: 42, span: 80 }, 'South America': { lon: -60, lat: -18, span: 70 }, Africa: { lon: 20, lat: 5, span: 80 }, Oceania: { lon: 145, lat: -30, span: 70 } };
    return presets[region.slice(2)];
  }
  const c = byIso[region];
  return { lon: c.lon, lat: c.lat, country: true, span: Math.max(10, Math.max(c.bbox[2] - c.bbox[0], (c.bbox[3] - c.bbox[1]) * 1.3)) };
}
function regionAlt(rc) {
  if (S.mode === 'globe') return Math.min(320, Math.max(14, rc.span * (rc.country ? (rc.span > 40 ? 1.6 : 1.2) : 1.9)));
  return Math.min(700, Math.max(18, rc.span * FS * (rc.country ? (rc.span > 40 ? 1.4 : 0.9) : 1.9)));
}
let camTween = null;
function tweenTo(pos, tgt, dur) {
  const p0 = vcam.position.clone(), t0 = controls.target.clone();
  const spherical = S.mode === 'globe' && t0.length() < 1 && tgt.length() < 1;
  let bump = 0, d = dur;
  if (spherical) {
    const ang = p0.clone().normalize().angleTo(pos.clone().normalize());
    const a0 = p0.length() - R, a1 = pos.length() - R;
    bump = Math.max(0, Math.min(240, ang * R * 0.85) - (a0 + a1) * 0.35);
    d = d || clamp(1.3 + ang * 1.3 + Math.abs(Math.log(Math.max(a1, 0.1) / Math.max(a0, 0.1))) * 0.16, 1.3, 4.2);
  } else {
    const dist = t0.distanceTo(tgt);
    bump = S.mode === 'flat' ? Math.min(250, dist * 0.45) : 0;
    d = d || clamp(1.3 + dist / 220, 1.3, 3.6);
  }
  camTween = { t: 0, dur: d, p0, p1: pos.clone(), t0, t1: tgt.clone(), spherical, bump };
  return d;
}
function stepTween(dt) {
  if (!camTween) return;
  const c = camTween; c.t += dt; const k = Math.min(1, c.t / c.dur), e = easeIO(k);
  if (c.spherical) {
    const d0 = c.p0.clone().normalize(), d1 = c.p1.clone().normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(d0, d1), qe = new THREE.Quaternion().slerp(q, e);
    const a0 = Math.max(0.05, c.p0.length() - R), a1 = Math.max(0.05, c.p1.length() - R);
    const alt = Math.exp(lerp(Math.log(a0), Math.log(a1), e)) + c.bump * Math.sin(Math.PI * e);
    vcam.position.copy(d0.applyQuaternion(qe)).multiplyScalar(R + alt); controls.target.set(0, 0, 0);
  } else {
    vcam.position.lerpVectors(c.p0, c.p1, e); controls.target.lerpVectors(c.t0, c.t1, e);
    vcam.position.y += c.bump * Math.sin(Math.PI * e);
  }
  if (k >= 1) { camTween = null; S.lastDist = 0; }                 // 飛行結束那一格不算滾輪縮放（zoomFix） · the last tween step is not a wheel zoom
}
function flyToRegion(instant) {
  const rc = regionCenter(), alt = regionAlt(rc);
  let pos, tgt;
  if (S.mode === 'globe') { pos = globePos(rc.lon, rc.lat, alt); tgt = new THREE.Vector3(); }
  else { tgt = flatPos(rc.lon, rc.lat, 0); const tilt = rc.span > 120 ? 0.42 : rc.country ? 0.6 : 0.75; pos = tgt.clone().add(new THREE.Vector3(0, alt * Math.cos(tilt), alt * Math.sin(tilt))); }
  if (instant) { vcam.position.copy(pos); controls.target.copy(tgt); camTween = null; return 0; }
  return tweenTo(pos, tgt);
}
function flyToLonLat(lon, lat, alt, dur) {
  let pos, tgt;
  if (S.mode === 'globe') { pos = globePos(lon, lat, alt); tgt = new THREE.Vector3(); }
  else { tgt = flatPos(lon, lat, 0); const tl = 0.95; pos = tgt.clone().add(new THREE.Vector3(0, alt * Math.cos(tl), alt * Math.sin(tl))); }
  return tweenTo(pos, tgt, dur);
}
/* 近看一座風場：鏡頭高度依整座風場的範圍（實際機位或推算範圍）與畫面上沒被遮住的區域決定，
   再把中心移到那塊區域的中央（手機的底部抽屜、桌機右側的卡片與上緣工具列都不擋）。
   近地面時鏡頭自動向北傾斜約 1 弧度（syncRenderCamera），這裡用同一個角度回推注視點。
   Frame a whole farm: the height follows the farm's extent and the unobstructed part of the map (not under the phone drawer, the
   desktop card or the toolbar), and the farm is centred in that part. Near the ground the camera tilts north by about 1 rad
   (syncRenderCamera); the look-at point is worked back from the same angle. */
function farmView(f) {
  const cl = clusterLL(f), tb = tbOf(f), sp = turbSpec(f);
  let rKm = sp.extent / 2;
  if (tb) { rKm = 0; tbKm(tb).forEach(([e, n]) => { rKm = Math.max(rKm, Math.hypot(e, n)); }); }
  rKm = Math.max(rKm, 0.5) + sp.hKm * 0.35;                       // 加上風機模型本身的大小 · room for the turbine models
  const pane = $('g-mapPane').getBoundingClientRect(), Wp = pane.width || W, Hp = pane.height || H;
  let x0 = 0, x1 = Wp, y0 = 0, y1 = Hp;
  const cut = (el, side) => {
    if (!el || el.hidden || !el.getClientRects().length) return;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom <= pane.top || r.top >= pane.bottom) return;
    if (side === 'top') y0 = Math.max(y0, r.bottom - pane.top);
    else if (side === 'right') { if (r.left - pane.left > Wp * 0.4) x1 = Math.min(x1, r.left - pane.left - 8); }
    else y1 = Math.min(y1, r.top - pane.top);
  };
  cut($('g-top'), 'top');
  if (PHONE) y1 = Math.min(y1, Hp * 0.48);                           // 抽屜半開占 52% · drawer at half height
  else { const c = $('g-infoCard'), pn = $('g-msPanel'); if (c.classList.contains('show')) cut(c, 'right'); else if (!pn.classList.contains('collapsed')) cut(pn, 'right'); }
  if (x1 - x0 < 120 || y1 - y0 < 120) { x0 = 0; x1 = Wp; y0 = 0; y1 = Hp; }
  const fpx = (Hp / 2) / Math.tan(camera.fov * D2R / 2);
  const a = S.mode === 'globe' ? 1 : 0.95, dep = Math.PI / 2 - a;  // 傾角與俯角 · tilt and depression
  const r = rKm * KM;
  let D = Math.max(2 * r * fpx / ((x1 - x0) * 0.9), 2 * r * Math.sin(dep) * fpx / ((y1 - y0) * 0.8) + r * 0.3);
  D = clamp(D, 0.2, 2.6);
  const h = D * Math.cos(a), b = D * Math.sin(a);
  const dlt = Math.atan(((Hp / 2) - (y0 + y1) / 2) / fpx);
  const tf = Math.max(0.12, dep - dlt), x = h / Math.tan(tf) - b;   // 注視點往鏡頭方向（南）移 x · look-at point moved x towards the camera (south)
  const dist = Math.hypot(h, b + x), sx = ((Wp / 2 - viewOffTarget()) - (x0 + x1) / 2) / fpx * dist;   // 往東移，風場就落在左邊；畫面中心已因貼齊右緣的面板左移（stepViewOff）· east shift puts the farm left; the image centre already moved left for a docked panel
  const kmLat = 110.574, kmLon = 111.32 * Math.cos(cl.lat * D2R);
  return { lon: cl.lon + sx / KM / kmLon, lat: cl.lat - x / KM / kmLat, alt: D };
}
let framedFarm = null;                                             // 鏡頭最後對準的風場；使用者拖曳後清掉 · cleared when the user drags
function flyToFarm(f, dur) { const v = farmView(f); framedFarm = f; return flyToLonLat(v.lon, v.lat, v.alt, dur); }
let tiltBlend = 0;
const _n = new THREE.Vector3(), _u = new THREE.Vector3(), _F = new THREE.Vector3();
function syncRenderCamera(dt) {
  const want = (S.mode === 'globe' && !modeAnim && controls.target.lengthSq() < 1) ? 1 : 0;
  tiltBlend += (want - tiltBlend) * Math.min(1, dt * 4);
  const P = vcam.position;
  let alt;
  if (S.mode === 'globe' && controls.target.lengthSq() < 1 && tiltBlend > 0.001) {
    alt = P.length() - R;
    const s = clamp(1 - alt / 75, 0, 1), a = tiltBlend * 1.0 * s * s * (3 - 2 * s);
    _n.copy(P).normalize(); _F.copy(_n).multiplyScalar(R);
    _u.set(0, 1, 0).applyQuaternion(vcam.quaternion); _u.addScaledVector(_n, -_u.dot(_n)).normalize();
    camera.position.copy(_F).addScaledVector(_n, alt * Math.cos(a)).addScaledVector(_u, -alt * Math.sin(a));
    camera.up.copy(_u).multiplyScalar(Math.cos(a)).addScaledVector(_n, Math.sin(a)).normalize();
    camera.lookAt(_F);
  } else {
    alt = curAlt();
    camera.position.copy(P); camera.quaternion.copy(vcam.quaternion); camera.up.copy(vcam.up);
  }
  const near = clamp(alt * 0.2, 0.004, 5), far = S.mode === 'globe' ? (R + alt) * 2.2 + 60 : Math.max(1500, alt * 6);
  if (Math.abs(camera.near - near) > near * 0.05 || camera.far !== far) { camera.near = near; camera.far = far; camera.updateProjectionMatrix(); }
  stepViewOff(dt);
}
/* 桌機上畫面的中心移到沒被遮住那一塊的中央（camera.setViewOffset）：概況面板或卡片貼齊右緣、蓋住地圖大半高度時往左移，左上角的數字區算一半寬
   （3.36 以前地球置中在整個地圖，台灣視角偏到面板旁邊）。滑過、點選、標籤與補丁範圍都用同一個 camera 投影，不必另外換算；farmView 扣掉這段位移。
   On desktop the image centre moves to the middle of the unobstructed part (camera.setViewOffset): left when the profile panel or a card is docked to the
   right edge over most of the map's height, with half the width of the figures in the top-left corner counted too (before 3.37 the globe was centred on the
   whole map and the Taiwan view sat next to the panel). Hover, picking, labels and the patch footprint all project through the same camera; farmView
   subtracts the shift. */
let viewOff = 0, viewOffT = 0, viewOffApplied = null;
function viewOffTarget() {
  if (PHONE || TOUR || innerWidth < 901) return 0;
  const pane = $('g-mapPane'); if (!pane) return 0;
  const pr = pane.getBoundingClientRect(); let w = 0;
  for (const id of ['g-msPanel', 'g-infoCard']) {
    const el = $(id); if (!el || el.offsetParent === null) continue;
    const b = el.getBoundingClientRect();
    if (b.width > 2 && pr.right - b.right < 4 && b.height > pr.height * 0.6 && b.width < pr.width * 0.5) w = Math.max(w, b.width);
  }
  // 左上角的年份與數字（#g-hud，最寬 380 px）也占掉左邊一塊：算一半，平板寬度與分割檢視時台灣才不會落在數字底下（沒有面板時中心反而往右移）；
  // 用上限而不是量到的寬度，數字變長時地圖不會跟著跳
  // the year and figures in the top-left corner (#g-hud, at most 380 px wide) take part of the left side too: count half of it, so on tablets and in the split
  // view Taiwan does not sit under the figures (with no panel the centre moves right instead); the cap rather than the measured width, so the map does not
  // jump when the figures get longer
  const hud = $('g-hud'), l = hud && hud.offsetParent !== null ? Math.min(380, pr.width * 0.6) / 2 : 0;
  return Math.round((w - l) / 2);
}
function stepViewOff(dt) {
  viewOff += (viewOffT - viewOff) * Math.min(1, dt * 5); if (Math.abs(viewOffT - viewOff) < 0.3) viewOff = viewOffT;
  const k = Math.round(viewOff * 2) / 2 + 'x' + W + 'x' + H;
  if (k === viewOffApplied) return;
  viewOffApplied = k;
  if (viewOff) camera.setViewOffset(W, H, viewOff, 0, W, H); else camera.clearViewOffset();
}

/* 自動旋轉：以秒計速（與畫面更新率無關），任何範圍、兩種模式都有效。
   3D 地球繞地軸由西向東自轉，全球視角約 60 秒一圈，拉近時等比放慢，畫面上的移動速度維持一致；
   2.5D 平面則繞畫面中心緩慢旋轉。拖曳、飛行途中與導覽時暫停。 */
const _qs = new THREE.Quaternion(), _sv = new THREE.Vector3();
function autoSpin(dt) {
  if (S.mode === 'globe') {
    const degPerSec = 6 * clamp(curAlt() / 320, 0.0005, 1.5);
    _qs.setFromAxisAngle(UP, -degPerSec * D2R * dt);
    vcam.position.applyQuaternion(_qs);
  } else {
    _qs.setFromAxisAngle(UP, 5 * D2R * dt);
    _sv.copy(vcam.position).sub(controls.target).applyQuaternion(_qs);
    vcam.position.copy(controls.target).add(_sv);
  }
}

/* ================= mode switch ================= */
let modeAnim = null;
function setMode(m) {
  if (S.mode === m || !renderer) return;
  S.mode = m;
  document.querySelectorAll('#g-modeSeg button').forEach(b => b.classList.toggle('active', b.dataset.mode === m));
  modeAnim = { from: S.modeT, to: m === 'flat' ? 1 : 0, t: 0, dur: 1.1 };
  if (m === 'flat') { controls.minDistance = 0.15; controls.maxDistance = 900; controls.zoomSpeed = 2.2; controls.enablePan = true; controls.maxPolarAngle = Math.PI / 2 - 0.08; }
  else { controls.minDistance = 1; controls.maxDistance = 1e5; controls.zoomSpeed = 1; controls.enablePan = false; controls.maxPolarAngle = Math.PI; }
  clusters.forEach((g, f) => removeCluster(f)); patchInfo = null; farmLayerDirty = true;
  if (TOUR) tourShowStop(TOUR.i, true); else if (focusFarm) flyToFarm(focusFarm); else flyToRegion(false);
  syncURL();
}
function applyModeT() {
  const flat = S.modeT > 0.5;
  globe.visible = !flat; atmo.visible = !flat; bordersG.visible = !flat; plane.visible = flat; bordersF.visible = flat; zonesVisible(); cvgVisible(); indVisible();
  globe.scale.setScalar(Math.max(0.001, 1 - Math.min(1, S.modeT * 2) * 0.999)); plane.scale.setScalar(clamp((S.modeT - 0.5) * 2, 0.001, 1));
  layoutAnchors();
}

/* ================= region select & side panel ================= */
function buildRegionSelect() {
  const sel = $('g-regionSel'); const cur = S.region; sel.innerHTML = '';
  const add = (v, txt, grp) => { const o = document.createElement('option'); o.value = v; o.textContent = txt; (grp || sel).appendChild(o); };
  add('WORLD', '🌍 ' + T('world'));
  const og = document.createElement('optgroup'); og.label = L('洲別', 'Continents'); sel.appendChild(og);
  ['Asia', 'Europe', 'North America', 'South America', 'Africa', 'Oceania'].forEach(k => add('C:' + k, T('cont')[k], og));
  const og2 = document.createElement('optgroup'); og2.label = L('國家／地區（依 ' + Y1 + ' 容量排序）', 'Countries (by ' + Y1 + ' capacity)'); sel.appendChild(og2);
  C.forEach(c => add(c.iso, cname(c), og2));
  sel.value = cur;
}
function setRegion(r, noFly) {
  if (r !== 'WORLD' && !r.startsWith('C:') && !byIso[r]) r = 'WORLD';
  S.region = r; $('g-regionSel').value = r; hideTip();
  setHighlight(byIso[r] ? r : null);
  farmLayerDirty = true;
  focusFarm = null;
  setPanelTab(panelTab !== 'prof' ? panelTab : (LITE ? 'farms' : 'prof'));
  renderCrumb();
  if (!noFly) flyToRegion(false);
  updateBars(true); renderMilestones(true); renderProfile();
  if (farmsReady && byIso[r] && !TOUR) {          // 這一年該國還沒有風場（時間軸停在早期）：提醒，免得以為資料不見了
    const yr = Math.floor(S.year), all = D.farms.filter(f => f.iso === r && !f.pipe);
    if (all.length && !all.some(f => f.year <= S.year && (!f.end || f.end > S.year))) notice(T('regionEmpty')(yr), 4000);
  }
  syncURL();
}
let panelTab = 'prof';                                    // 預設顯示概況（全球、洲或國家）；清單從「清單 ▾」選
function setPanelTab(t) {
  panelTab = t;
  if (t !== 'ana' && ANA.kind && !ANA.big) { ANA.kind = null; $('g-anaBody').innerHTML = ''; }   // 離開「分析」分頁就關掉面板裡的分析
  [['prof', 'g-tabProf', 'g-profBody'], ['ms', 'g-tabMs', 'g-msList'], ['farms', 'g-tabFarms', 'g-farmList'], ['pipe', 'g-tabPipe', 'g-pipeList'], ['ports', 'g-tabPorts', 'g-portList'], ['events', 'g-tabEvents', 'g-evList'], ['ana', 'g-tabAna', 'g-anaBody']].forEach(([k, b, body]) => {
    $(b).classList.toggle('active', k === t); $(b).setAttribute('aria-pressed', k === t ? 'true' : 'false'); $(body).hidden = k !== t;
  });
  $('g-tabProf').hidden = LITE || !(byIso[S.region] || S.region.startsWith('C:') || S.region === 'WORLD');
  const LIST_KEY = { ms: 'msTitle', farms: 'farmsTab', pipe: 'pipeTab', ports: 'portsTab', events: 'evTab' };
  $('g-tabList').classList.toggle('active', !!LIST_KEY[t]); $('g-tabListLabel').textContent = LIST_KEY[t] ? T(LIST_KEY[t]) : T('listTab');
  $('g-tabAna').classList.toggle('active', t === 'ana');
  if (t === 'farms') renderFarmList(true);
  if (t === 'prof') renderProfile();
  if (t === 'pipe') renderPipeList(true);
  if (t === 'ports') renderPortList(true);
  if (t === 'events') renderEventList(true);
}

/* ================= labels ================= */
let labelsEl, labelPool = [];
/* 遠景的事件與港口小點落在標籤底下時淡出，國名與容量才讀得清楚；拉近（小點變大、可點）、選到或滑過的不受影響。
   Far event and port dots that sit under a placed label fade out so country names and figures stay readable; near, selected
   and hovered dots are left alone. */
const labRects = [];
function dotsUnderLabels() {
  const cov = (o, keep) => {
    const hide = !!(o._vis && (o._far || o._mid) && !keep && labRects.length && labRects.some(r => o._qx > r[0] - 4 && o._qx < r[2] + 4 && o._qy > r[1] - 4 && o._qy < r[3] + 4));
    if (o._cov !== hide) { o._cov = hide; o._el.classList.toggle('cov', hide); }
  };
  if (portsReady) PORTS.forEach(p => cov(p, p === focusPort));
  if (eventsReady) EVENTS.forEach(e => cov(e, e === focusEvent || e === hoverEvent));
  for (let i = 0; i < clusShown; i++) {
    const b = clusPool[i], c = b._c, hide = labRects.length > 0 && labRects.some(r => c.qx > r[0] - 4 && c.qx < r[2] + 4 && c.qy > r[1] - 4 && c.qy < r[3] + 4);
    if (b._cov !== hide) { b._cov = hide; b.classList.toggle('cov', hide); }
  }
}
function getLabel(i) { while (labelPool.length <= i) { const d = document.createElement('div'); d.className = 'lbl'; labelsEl.appendChild(d); labelPool.push(d); } return labelPool[i]; }
const _pp = new THREE.Vector3();
function project(v) { _pp.copy(v).project(camera); return { x: (_pp.x + 1) / 2 * W, y: (1 - _pp.y) / 2 * H, z: _pp.z }; }
function facing(worldPos) {
  if (S.modeT > 0.5) return true;
  _n.copy(worldPos).normalize();
  return _pp.copy(camera.position).sub(worldPos).dot(_n) > 0;
}
function textW(s, px) { let w = 0; for (const ch of s) w += /[⺀-鿿豈-￯]/.test(ch) ? px * 1.02 : px * 0.57; return w; }
const DENS = [{ c: 0, f: 0, m: 0, n: 0, p: 0, e: 0, z: 0 }, { c: 7, f: 5, m: 1, n: 3, p: 3, e: 2, z: 6 }, { c: 12, f: 11, m: 3, n: 5, p: 6, e: 4, z: 12 }, { c: 22, f: 24, m: 5, n: 8, p: 12, e: 8, z: 24 }];
function upAt(p) { return S.modeT > 0.5 ? UP : _u.copy(p).normalize(); }

/* ================= main loop ================= */
function resize() {
  const pane = $('g-mapPane'); W = pane.clientWidth || 1; H = pane.clientHeight || 1;
  if (renderer) renderer.setSize(W, H, false);
  camera.aspect = vcam.aspect = W / H; camera.updateProjectionMatrix(); vcam.updateProjectionMatrix();
  layAttr();
}
const tmpV = new THREE.Vector3(), tmpW = new THREE.Vector3();
function start() { if (running) return; running = true; S.lastT = performance.now(); requestAnimationFrame(frame); }
function stop() { running = false; }
// 閒置時（4 秒沒有操作，也沒有播放、導覽、飛行、切換或自動旋轉）每秒最多畫約 30 格：旋翼照樣轉，手機省電、少發熱
// When idle (no input for 4 s and nothing playing, touring, flying, switching or auto-rotating) draw at most ~30 frames a second
const IDLE_MS = 4000, IDLE_FRAME = 31;
/* 長條圖每 90 ms 重畫一次；時間軸換到新的一年那一格立刻重畫，長條的數字才會與左上角、概況在同一格換成新的年底值
   the bars redraw every 90 ms, and at once on the frame the timeline reaches a new year, so their figures switch to the new year-end values together with the corner and the profile */
function barsTick(now) { const y = Math.floor(S.year); if (now - (S.lastBar || 0) > 90 || y !== S.barYear) { S.lastBar = now; S.barYear = y; updateBars(false); } }
function isIdle(now) { return now - (S.lastInput || 0) > IDLE_MS && !S.playing && !TOUR && !camTween && !modeAnim && !S.rotate && !S.dragging; }
function frame(now) {
  if (!running) return;
  requestAnimationFrame(frame);
  if (now - S.lastT < IDLE_FRAME && isIdle(now)) return;
  const dt = Math.min(0.25, (now - S.lastT) / 1000 || 0); S.lastT = now; S.frames = (S.frames || 0) + 1;

  if (S.playing) { const y0 = Math.floor(S.year); S.year += dt * S.speed; if (S.year >= Y1) { S.year = Y1; setPlaying(false); } syncYearUI(); if (Math.floor(S.year) !== y0) growYear(Math.floor(S.year)); }
  if (TOUR) tourTick(dt);
  if (S.flow && (S.frames & 1)) {             // 隔一格更新一次：畫布貼圖每次都要整張上傳到顯示卡，減半負擔
    try { flowTick(dt * 2, now); } catch (e) { console.error(e); toggleFlow(false); }   // 出錯就關掉，不拖累風場層的繪製
  }
  if (!renderer) { updateHUD(); barsTick(now); return; }

  if (modeAnim) { modeAnim.t += dt; const k = Math.min(1, modeAnim.t / modeAnim.dur); const e = k < 0.5 ? 2 * k * k : -1 + (4 - 2 * k) * k;
    S.modeT = modeAnim.from + (modeAnim.to - modeAnim.from) * e; applyModeT(); if (k >= 1) { modeAnim = null; S.modeT = S.mode === 'flat' ? 1 : 0; applyModeT(); } }

  stepTween(dt);
  // OrbitControls 在事件中直接改距離：以「高度」空間修正滾輪縮放，讓近地面也能細緻縮放
  const zoomFix = () => {
    if (S.mode !== 'globe' || camTween || modeAnim || !S.lastDist) return;
    const cur = vcam.position.length();
    if (Math.abs(cur - S.lastDist) > 1e-7) {
      const newAlt = clamp((S.lastDist - R) * Math.pow(cur / S.lastDist, 3.4), G_MIN_ALT, G_MAX_ALT);
      vcam.position.setLength(R + newAlt);
    }
  };
  zoomFix();
  if (S.rotate && !camTween && !TOUR && !modeAnim && !S.dragging) autoSpin(dt);
  const alt0 = curAlt();
  if (S.mode === 'globe') controls.rotateSpeed = clamp(0.0013 * alt0, 0.00008, 0.5);
  S.lastDist = vcam.position.length();
  controls.update();
  zoomFix();
  S.lastDist = vcam.position.length();
  syncRenderCamera(dt);
  navNeedle(); nightStep(dt); growStep(now);
  const alt = curAlt();

  updatePatch(now);
  // 近地面時提高環境光，深色的地形底圖與衛星影像才看得清楚（淺色與漫畫的光本來就均勻，不加；見 LIT）· more ambient light near the ground for the dark relief and the imagery (none for light and comic, whose light is even already; see LIT)
  ambL.intensity = LIT[GT].amb + LIT[GT].near * clamp(1 - alt / 40, 0, 1);
  const lift = clamp(alt * 0.004, 0.0015, 0.4);
  if (!modeAnim) {
    if (S.mode === 'globe') {
      const s = r => (R + r) / R;
      // 高解析圖磚與高亮線兩種模式共用：平面時以 position.y 抬高，回到球面要歸零，否則圖磚沿地軸偏移、在北半球蓋住風機下半截與國界
      // the patch and highlight lines are shared by both modes; flat mode lifts them with position.y, so reset it here or the patch
      // stays shifted along the polar axis and, in the northern hemisphere, covers the lower turbines and the borders
      if (patch) { patch.scale.setScalar(s(lift)); patch.position.set(0, 0, 0); } bordersG.scale.setScalar(s(lift * 1.7)); if (hiLines) { hiLines.scale.setScalar(s(lift * 1.9)); hiLines.position.set(0, 0, 0); }
      if (ZONE_G) ZONE_G.g.scale.setScalar(s(lift * 1.8));
      if (CVG) CVG.mg.scale.setScalar(s(lift * 1.15));        // 在高解析圖磚（lift）之上、風場符號（lift × 1.3）之下
      surfaceRoot.scale.setScalar(s(lift * 1.3)); surfaceRoot.position.set(0, 0, 0);
    } else {
      if (patch) { patch.scale.setScalar(1); patch.position.y = lift; } bordersF.position.y = lift * 1.7; if (hiLines) { hiLines.scale.setScalar(1); hiLines.position.y = lift * 1.9; }
      if (ZONE_G) ZONE_G.f.position.y = lift * 1.8;
      if (CVG) CVG.mf.position.y = lift * 1.15;
      surfaceRoot.scale.setScalar(1); surfaceRoot.position.y = lift * 1.3;
    }
  } else { surfaceRoot.scale.setScalar(1); surfaceRoot.position.set(0, 0, 0); if (hiLines) { hiLines.scale.setScalar(1); hiLines.position.set(0, 0, 0); } }
  surfaceRoot.updateMatrixWorld();

  updateClusters(now, false);
  animateClusters(dt);
  updatePortArcs();
  rebuildFarmInstances(now, false);
  const deep = alt < CL_ALT;

  const sizeK = S.mode === 'globe' ? clamp(alt / 65, 0.02, 1) : clamp(alt / 220, 0.02, 1.4);
  atmo.material.uniforms.f.value = clamp((alt - 10) / 30, 0, 1);
  const fsOn = farmsReady && fsActive();
  const farmScale = farmK * clamp(Math.pow(alt / Math.max(1, farmRefAlt), 0.75), 0.015, 1.3) * (fsOn && !byIso[S.region] ? clamp(alt / 30, 1, 6) : 1);   // 篩選結果在全球視角也看得到
  updateShips(now, dt, alt, farmScale);
  const pinK = clamp(Math.pow(alt / 150, 0.85), 0.004, 1) * (FL.op.list.length ? 0.5 : 1);
  const selHasFarms = !!(byIso[S.region] && farmsByIso[S.region] && farmsByIso[S.region].length);

  const dens = DENS[S.density];
  const cands = [];
  let worldOn = 0, worldOff = 0, nWith = 0;
  const zoomFarms = FL.op.list.length > 0 && alt < (S.mode === 'globe' ? 45 : 70);
  // 畫面上的數字一律是「所示年份的年底值」（yEnd，與概況、長條圖、提示框相同）；風機的高度照年內內插值長大，那是動畫
  // every figure on screen is the year-end value of the year shown (yEnd, as in the profile, the bars and the tooltips); turbine heights follow the in-year interpolation, which is animation
  const yEnd = Math.floor(S.year);
  cGroups.forEach(a => {
    const c = a.userData.c, cap = capOf(c, S.year), capE = capOf(c, yEnd), inR = inRegion(c);
    const hasFarms = selHasFarms && S.region === c.iso;
    const dimT = (hasFarms || (selHasFarms && !inR) || deep || zoomFarms || fsOn) ? 0 : (inR ? 1 : 0.18);
    a.userData.dim += (dimT - a.userData.dim) * Math.min(1, dt * 6);
    a.visible = a.userData.dim > 0.02;
    worldOn += valAt(c.on, yEnd); worldOff += valAt(c.off, yEnd); if (capE.tot > 0.5) nWith++;
    if (!a.visible) return;
    // 地球視角：靠近地球邊緣的國家風機淡出（越靠邊越斜，高的會橫著伸到太空裡）· globe view: fade turbines near the limb
    if (S.modeT < 0.5) { a.getWorldPosition(tmpV); _n.copy(tmpV).normalize(); const fc = tmpW.copy(camera.position).sub(tmpV).normalize().dot(_n); a.userData.limb = clamp((fc - 0.22) / 0.33, 0, 1); }
    else a.userData.limb = 1;
    if (a.userData.limb <= 0.01) { a.userData.tOn.visible = a.userData.tOff.visible = false; return; }
    [['on', a.userData.tOn, cap.on], ['off', a.userData.tOff, cap.off]].forEach(([k, t, mw]) => {
      const u = t.userData;
      const hT = heightOf(mw) * sizeK, rT = radiusOf(mw) * sizeK;
      u.h += (hT - u.h) * Math.min(1, dt * 5); u.r += (rT - u.r) * Math.min(1, dt * 5);
      const on = mw > 0.5 && u.h > 0.0005; t.visible = on; if (!on) return;
      u.tower.scale.setScalar(u.h); u.nac.scale.setScalar(u.h); u.rotor.scale.setScalar(u.h); u.rotor.position.set(0, u.h, 0.12 * u.h);
      u.ring.scale.set(u.r, 1, u.r); u.disc.scale.set(u.r, 1, u.r);
      u.rotor.rotation.z += dt * 2.2 * (k === 'on' ? 1 : 0.9);
      const op = a.userData.dim * a.userData.limb; u.mats[0].opacity = op; u.mats[1].opacity = op; u.mats[2].opacity = op; u.mats[3].opacity = 0.55 * op; u.mats[4].opacity = 0.16 * op;
    });
    const sep = (a.userData.tOn.userData.r + a.userData.tOff.userData.r) * 0.6 + 0.8 * sizeK;
    a.userData.tOn.position.set(cap.off > 0.5 ? -sep * 0.5 : 0, 0, 0); a.userData.tOff.position.set(sep * 0.5, 0, 0);
    if (inR && cap.tot > 0.5 && !hasFarms && a.userData.dim > 0.5 && a.userData.limb > 0.5) {
      a.getWorldPosition(tmpV); const h = Math.max(a.userData.tOn.userData.h, a.userData.tOff.userData.h) * surfaceRoot.scale.x;
      // 風機開始長出來就寫國名；數字是年底值，第一個有容量的年底還沒到時先不寫 · the name shows once the turbine starts rising; the figure is the year-end value and stays empty until the first year-end with capacity
      cands.push({ cat: 'c', pri: cap.tot, pos: tmpV.clone().addScaledVector(upAt(tmpV), h * 1.15 + 1.2 * sizeK), name: cname(c), val: capE.tot > 0.5 ? fmtMW(capE.tot) : '', cls: 'ctry', key: 'c' + c.iso });
    }
  });
  S.worldOn = worldOn; S.worldOff = worldOff; S.nWith = nWith;

  // 風場層（InstancedMesh）＋標籤候選（只取容量最大的一批）
  animateFarmKind(FL.op, dt, farmScale);
  animateFarmKind(FL.pp, dt, farmScale);
  // 範圍圓面：遠看時襯出風場位置，拉近後只留淡淡一層，不把海面染成一大片藍 · farm discs mark farms from afar and fade when close, so the sea is not tinted blue
  FL.op.disc.material.opacity = 0.07 + 0.19 * clamp((alt - 2) / 18, 0, 1);
  symR.length = 0; symG.clear();
  [FL.op, FL.pp].forEach(L2 => {
    const lim = Math.min(L2.list.length, 120);
    const add = i => {
      const f = L2.list[i], h = L2.h[i]; if (h < 0.0003) return;
      tmpW.copy(L2.pos[i]).applyMatrix4(surfaceRoot.matrixWorld);
      const age = fAge(f), isNew = !f.pipe && !f.yu && age >= 0 && age < 1.5, key = 'f' + f.name + f.lat, up = upAt(tmpW);
      if (!L2.isPipe) symRect(tmpW, up, h * surfaceRoot.scale.x, key);
      // 已畫成風機群的風場：名稱由風機群的標籤寫（見下面的 clusters），這支還在縮小的代表風機不再寫一次，免得飛進風場時同一個名稱出現兩次
      // a farm already drawn as a turbine cluster is named by the cluster's label below; its shrinking symbol does not name it again, so the name is not shown twice during the fly-in
      const cg = clusters.get(f); if (cg && cg.userData.count > 0 && !f.pseudo) return;
      // 名稱錨點在葉尖上方（塔高 1、葉片 0.56），不壓在自己的葉輪上 · the name sits above the blade tips (tower 1, blade 0.56), not on its own rotor
      cands.push({ cat: isNew ? 'n' : 'f', pri: f.mw + (f === focusFarm ? 1e9 : 0) - (f.pipe ? 1e5 : 0), pos: tmpW.clone().addScaledVector(up, h * (L2.isPipe ? 0.25 : 1.55) * surfaceRoot.scale.x + 0.25 * farmScale),
        name: fname(f), val: f.pipe ? T('st')[f.st] + ' · ' + fmtMW(f.mw) : (f.yu ? '' : f.year + ' · ') + fmtMW(farmMwAt(f, S.year)), cls: f.pipe ? 'pipe' : isNew ? 'fnew' : 'farm', key });
    };
    for (let i = 0; i < lim; i++) add(i);
    if (deep) nearFarms.forEach(f => { const i = L2.idx.get(f); if (i != null && i >= lim) add(i); });     // 拉近時：視野附近的小風場也有名字
  });
  clusters.forEach((g, f) => {
    if (g.userData.count <= 0 || f.pseudo) return;     // 里程碑的示意風場：由里程碑標籤代表
    g.getWorldPosition(tmpV);
    const isNew = !f.yu && fAge(f) < 1.5;
    const val = f.pipe ? T('st')[f.st] + (f.year ? ' · ' + T('expected') + ' ' + f.year : '') + ' · ' + fmtMW(f.mw) : (f.yu ? '' : f.year + ' · ') + fmtMW(f.mw);
    cands.push({ cat: f === focusFarm ? 'm' : (isNew && !f.pipe ? 'n' : 'f'), pri: f.mw + (f === focusFarm ? 1e9 : 0) - (f.pipe ? 1e5 : 0), pos: tmpV.clone().addScaledVector(upAt(tmpV), g.userData.h * 2.2), name: fname(f), val, cls: f === focusFarm ? 'focus' : f.pipe ? 'pipe' : (isNew ? 'fnew' : 'farm'), key: 'k' + f.name + f.lat });
  });
  const tourMs = TOUR && TOUR.stops[TOUR.i] && TOUR.stops[TOUR.i].m;
  msMarkers.forEach(g => {
    const m = g.userData.m;
    const isTour = tourMs === m;
    const show = isTour || (S.year >= m.year && S.year < m.year + 4 && inScope(m.iso) && (!TOUR));
    g.visible = show && !(isTour && focusFarm && clusters.has(focusFarm)); if (!show) return;
    const age = Math.max(0, S.year - Math.max(m.year, Y0)); const pulse = 1 + 0.35 * Math.sin(now / 250);
    g.scale.setScalar(pinK);
    g.userData.halo.scale.setScalar(pulse * (1 + Math.min(age, 2) * 0.6)); g.userData.halo.material.opacity = isTour ? 0.8 : Math.max(0, 0.8 - age * 0.2);
    g.userData.pin.position.y = 1.4 + 0.3 * Math.sin(now / 300);
    const msSel = m === hoverMs || !!(cardItem && cardItem.kind === 'ms' && cardItem.m === m);     // 地球上只畫星號：名稱在導覽站、滑過、選到或播放到那一年時才出現
    if (isTour || msSel || (S.playing && age < 1.5)) { g.getWorldPosition(tmpV); cands.push({ cat: 'm', pri: isTour ? 2e9 : msSel ? 1.5e9 : 1e8, pos: tmpV.clone().addScaledVector(upAt(tmpV), 3.4 * pinK * surfaceRoot.scale.x), name: '★ ' + m.name, val: m.year + (m.farm ? ' · ' + fmtMW(m.farm) : m.mw ? ' · ' + T('turbine') + ' ' + (m.mw < 1 ? WW.int(m.mw * 1000) + ' kW' : m.mw + ' MW') : ''), cls: 'ms', key: 'm' + m.name }); }
  });

  if (S.you) cands.push({ cat: 'm', pri: 3e9, pos: posAt(S.you.lon, S.you.lat, 0, new THREE.Vector3()).applyMatrix4(surfaceRoot.matrixWorld), name: T('youHere'), val: '', cls: 'you', key: 'you' });
  collectUiRects();
  midOcc.clear(); mergeDots(alt); updatePorts(alt, cands); updateEvents(alt, cands); zoneLabels(alt, cands);
  let li = 0;
  if (S.density > 0 || TOUR) {
    const rects = uiRects.slice();
    // 拉近時可點的港口與事件記號也是禁區：名稱標籤不蓋住記號 · zoomed-in clickable port and event markers are keep-out areas too
    // 自己的名稱標籤（錨點在記號上方）不受影響 · a marker's own name label (anchored above it) is exempt
    const mkR = [], mk = (o, key) => { if (o._vis && !o._far && !o._mid) mkR.push([o._qx - 11, o._qy - 11, o._qx + 11, o._qy + 11, key]); };
    if (portsReady) PORTS.forEach(p => mk(p, 'p' + p.id));
    if (eventsReady) EVENTS.forEach(e => mk(e, 'e' + e.id));
    // 數字圈：名稱標籤先試著讓開，讓不開才蓋上去（被蓋住的數字圈隱藏，同小點）· count bubbles: labels step aside when they can, and cover them only when they cannot (a covered bubble hides, like the dots)
    const clR = []; for (let i = 0; i < clusShown; i++) { const c = clusPool[i]._c; clR.push([c.qx - c.r - 2, c.qy - c.r - 2, c.qx + c.r + 2, c.qy + c.r + 2, '']); }
    const used = { c: 0, f: 0, m: 0, n: 0, p: 0, e: 0, z: 0 }; labRects.length = 0;
    const lim = S.density > 0 ? dens : { c: 0, f: 0, m: 1, n: 0, p: 0, e: 0, z: 0 };
    cands.sort((a, b) => b.pri - a.pri);
    for (const cd of cands) {
      if (used[cd.cat] >= lim[cd.cat] && cd.pri < 1e9) continue;
      if (!facing(cd.pos)) continue;
      const p = project(cd.pos); if (cd.dy) p.y -= cd.dy; if (p.z > 1 || p.y < 31 || p.y > H + 10) continue;     // 標籤高 29px，錨點在底部：上緣也要在畫面內
      const w = Math.max(textW(cd.name, 12), textW(cd.val, 10.5)) + (cd.cat === 'c' ? 14 : 6), h = cd.cat === 'c' ? 33 : 29;
      const isF = cd.cat === 'f' || cd.cat === 'n', g = isF ? symG.get(cd.key) : null;
      const offScr = p.x - w / 2 < 2 || p.x + w / 2 > W - 2;             // 標籤要完整落在畫面內
      if (offScr && !g) continue;
      const hit = (r, L) => L.some(q => q[4] !== cd.key && !(r[2] < q[0] || r[0] > q[2] || r[3] < q[1] || r[1] > q[3]));
      let r = [p.x - w / 2 - 3, p.y - h - 2, p.x + w / 2 + 3, p.y + 2], side = '', ok = !offScr;
      // 風場名稱不壓在別座風場的風機上；手機畫面小，港口名稱也一樣（放不下就拉近再寫）。選取中的一定寫 · farm names keep off other farms' turbines, and so do port names on phones (they return when zoomed in); the selected name always shows
      const blocked = q => hit(q, mkR) || ((isF || (cd.cat === 'p' && W <= 640)) && cd.pri < 1e9 && hit(q, symR));
      const soft = q => clR.length > 0 && cd.pri < 1e9 && hit(q, clR);
      if (ok && hit(r, rects)) { if (!g) continue; ok = false; }
      if (ok && (blocked(r) || soft(r))) {
        // 先試往上、往右、往左挪一點 · try a little higher, then right, then left
        const alts = [[0, -24], [w / 2 + 14, -8], [-w / 2 - 14, -8]].map(([dx, dy]) => [r[0] + dx, r[1] + dy, r[2] + dx, r[3] + dy])
          .filter(q => q[0] > 2 && q[2] < W - 2 && q[1] > 2 && !hit(q, rects) && !blocked(q));
        // 避開數字圈的位置優先；都避不開時，原位沒壓到記號就留在原位，壓到了才用蓋住數字圈的位置 · a spot clear of the bubbles first; failing that, stay put unless a marker is underneath, and only then take a spot that covers a bubble
        const alt = alts.find(q => !soft(q)) || (blocked(r) ? alts[0] : null);
        if (alt) { p.x += alt[0] - r[0]; p.y += alt[1] - r[1]; r = alt; } else if (blocked(r)) ok = false;
      }
      if (!ok) {
        // 風機夠大的風場：名稱改放在自己風機旁邊（葉輪右、左，塔底右、左，最後是塔底正下方），一小段短線指向風機；
        // 旁邊的位置連自己的葉輪也要避開 · farms with a big enough turbine: put the name beside it (right or left of the rotor or of the tower foot, last under the foot) with a short tick; it must also keep off its own rotor
        if (!g) continue;
        const top = y => y - 6 - 2;                                     // 名稱那一行的中線對齊目標點 · the name line's middle meets the target
        const opt = [['r', g.hx + g.rr + 4, g.hy], ['l', g.hx - g.rr - 4, g.hy], ['r', g.bx + 9, g.by], ['l', g.bx - 9, g.by], ['b', g.bx, g.by]]
          .map(([sd, x, y]) => [sd, sd === 'r' ? [x - 3, top(y), x + w + 3, top(y) + h + 4] : sd === 'l' ? [x - w - 3, top(y), x + 3, top(y) + h + 4]
            : [x - w / 2 - 3, y + 4, x + w / 2 + 3, y + 8 + h]])
          .find(([, q]) => q[0] > 2 && q[2] < W - 2 && q[1] > 2 && q[3] < H - 2 && !hit(q, rects) && !hit(q, mkR) && !symR.some(z => !(q[2] < z[0] || q[0] > z[2] || q[3] < z[1] || q[1] > z[3])));
        if (!opt) continue;
        side = opt[0]; r = opt[1];
      }
      rects.push(r); labRects.push(r); used[cd.cat]++;
      const el = getLabel(li++);
      if (el._key !== cd.key) { el._key = cd.key; el.innerHTML = '<b>' + esc(cd.name) + '</b><span class="v">' + esc(cd.val) + '</span>'; el.className = 'lbl ' + cd.cls; el._val = cd.val; el._side = ''; }
      else if (el._val !== cd.val) { el._val = cd.val; el.lastChild.textContent = cd.val; }
      if (el._side !== side) { el._side = side; el.classList.toggle('sr', side === 'r'); el.classList.toggle('sl', side === 'l'); el.classList.toggle('sb', side === 'b'); }
      el.style.display = 'block';
      el.style.transform = side === 'r' ? 'translate(' + ((r[0] + 3) | 0) + 'px,' + ((r[1] + 2) | 0) + 'px)' : side === 'l' ? 'translate(' + ((r[2] - 3) | 0) + 'px,' + ((r[1] + 2) | 0) + 'px) translate(-100%,0)'
        : side === 'b' ? 'translate(' + (((r[0] + r[2]) / 2) | 0) + 'px,' + ((r[1] + 2) | 0) + 'px) translate(-50%,0)'
        : 'translate(' + (p.x | 0) + 'px,' + (p.y | 0) + 'px) translate(-50%,-100%)';
    }
  }
  for (let i = li; i < labelPool.length; i++) { if (labelPool[i].style.display !== 'none') { labelPool[i].style.display = 'none'; labelPool[i]._key = null; } }
  if (li === 0) labRects.length = 0;
  dotsUnderLabels();

  if (S.view !== 'bars') { renderer.render(scene, camera); if (shotWant) shotTake(); }
  updateHUD();
  barsTick(now);
}

/* ================= HUD ================= */
let hudCache = '';
/* 左上角的統計一律是「所示年份的年底值」：國家統計取那一年的年底累計，風場層取那一年年底前已商轉（且還沒除役）的風場——
   與右側概況、長條圖、提示框同一個口徑。時間軸停在年中或播放中時，地圖上的風機照樣逐步長高（動畫），數字不跟著內插，
   不然同一個年份會寫出兩個不同的數字。Every statistic in the corner is the year-end value of the year shown: national series at that
   year-end, the farm layer as the farms commissioned (and not retired) by then — the same basis as the profile, the bars and the tooltips.
   Mid-year or while playing, the turbines on the map keep rising (animation) but the figures are not interpolated, or one year would show two different numbers. */
function farmStats(y) {
  const iso = byIso[S.region] ? S.region : null;
  const list = (iso && farmsByIso[iso]) || []; let n = 0, mw = 0, pn = 0, pmw = 0;
  list.forEach(f => { if (f.pipe) { pn++; pmw += f.mw; } else if (farmActive(f, y)) { n++; mw += farmMwAt(f, y); } });
  return { n, mw, total: list.filter(f => !f.pipe).length, pn, pmw };
}
function updateHUD() {
  const yr = Math.floor(S.year);
  let sOn = S.worldOn || 0, sOff = S.worldOff || 0;
  if (S.region !== 'WORLD' || !renderer) { sOn = 0; sOff = 0; C.filter(inRegion).forEach(c => { sOn += valAt(c.on, yr); sOff += valAt(c.off, yr); }); }
  const nm = S.region === 'WORLD' ? T('worldTotal') : scopeName();
  let html = '<div>' + esc(nm) + ' <b>' + fmtMW(sOn + sOff) + '</b></div>' +
    '<div><i class="gsw" style="background:var(--on)"></i>' + T('onshore') + ' ' + fmtMW(sOn) + ' &nbsp; <i class="gsw" style="background:var(--off)"></i>' + T('offshore') + ' ' + fmtMW(sOff) + '</div>' +
    (S.region === 'WORLD' ? '<div>' + (S.nWith || C.filter(c => capOf(c, yr).tot > 0.5).length) + ' ' + T('countriesWith') + '</div>' : '');
  if (yr > Y0 && S.layer !== 'fd') {                                 // 當年新增（範圍內各國年底累計的逐年差；除役多於新建的年份為負）
    const add = C.filter(inRegion).reduce((t, c) => { const d = addOf(c, yr); return d ? t + (S.layer === 'on' ? d.on : S.layer === 'off' ? d.off : d.tot) : t; }, 0);
    html += '<div>' + T('profAdd') + ' <b class="hadd">' + (add < 0 ? '−' : '+') + fmtMW(Math.abs(add) * growAddK()) + '</b></div>';     // 播放到新的一年時從 0 數上來 · counts up at each new year while playing
  }
  if (byIso[S.region]) {
    if (!farmsReady) html += '<div style="margin-top:4px;color:var(--ginkm)">' + T('farmsLoading') + '</div>';
    else {
      const st = farmStats(yr);
      if (st.total || st.pn) {
        html += '<div style="margin-top:4px;color:var(--acc)">' + T('farmLayer') + L('：', ': ') + L(`已出現 ${st.n} / ${st.total} 座 · ${fmtMW(st.mw)}`, `${st.n} of ${st.total} shown · ${fmtMW(st.mw)}`) + '</div>';
        if (S.pipe && st.pn) html += '<div class="pl">' + (S.year >= Y1 - 0.02 ? L(`規劃中 ${st.pn} 案 · ${fmtMW(st.pmw)}（虛線環）`, `Pipeline: ${st.pn} projects · ${fmtMW(st.pmw)} (dashed rings)`) : T('pipeNote')) + '</div>';
      } else html += '<div style="margin-top:4px;color:var(--ginkm)">' + T('farmNone') + '</div>';
    }
  }
  if (farmsReady && fsActive()) html += '<div style="margin-top:4px;color:var(--acc)">' + esc(T('fsHud')(WW.int(fsResults().length))) + '</div>';
  if (atLT()) html += '<div class="ltn">' + esc(ltLine(byIso[S.region] || null)) + '</div>';
  const key = yr + '|' + html;
  if (key !== hudCache) { hudCache = key; $('g-yearBig').childNodes[0].nodeValue = yr; $('g-yearBig').querySelector('small').textContent = atLT() ? T('ltYear')(yr) + L(' · ', ' · ') + T('ltCap') : L(yr + ' 年 · ' + T('worldCap'), T('worldCap')); $('g-worldStat').innerHTML = html; }
  syncLayerMenu();
  if (panelTab === 'farms') renderFarmResults(false);
  if (panelTab === 'prof' && Math.floor(S.year) !== profYear) renderProfile();
  if (S.ind && Math.floor(S.year) !== indYearPainted) { indPaint(); renderIndLegend(); }
  if (cmpShown() && Math.floor(S.year) !== cmpYear) { cmpYear = Math.floor(S.year); renderCompare(); }
  if (mkShown() && MK.view === 'maker' && Math.floor(S.year) !== mkYear) renderMk();
  const ll = $('g-liveLegend'), showLl = liveSeen && liveOn() && !!renderer && S.view !== 'bars' && farmsReady && S.layer !== 'fd';
  if (ll.hidden === showLl || ll._lang !== lang) { ll.hidden = !showLl; ll._lang = lang; ll.innerHTML = '<i class="gsw" style="background:var(--live)"></i>' + T('liveLegend'); }
  const lg = $('g-pipeLegend'), showLg = S.pipe && S.year >= Y1 - 0.02 && !!renderer && S.view !== 'bars' && farmsReady && S.layer !== 'fd';
  ll.classList.toggle('up', showLg);
  if (lg.hidden === showLg) {
    lg.hidden = !showLg;
    if (showLg) lg.innerHTML = '<span>' + T('pipeLegendT') + '</span>' + [1, 2, 3].map(k => '<span><i class="gsw dash p' + k + '"></i>' + T('st')[k] + '</span>').join('');
  }
  renderShipLegend();
  renderFdLegend();
}
/* 水下基礎圖例：範圍內、此刻營運中的離岸風場依型式分組的座數，已知型式的座數與容量占比；點一組只看這一組 */
let fdLegendKey = '';
const FL_SUBS = ['spar', 'semi', 'barge', 'tlp'];
function fdStats(region, y) {
  const n = {}, mw = {}, fls = {}; FD_GROUPS.forEach(g => { n[g] = 0; mw[g] = 0; });
  (farmsReady ? D.farms : []).forEach(f => {
    if (f.pipe || f.type === 'onshore' || !inScope(f.iso, region) || !farmActive(f, y)) return;
    const g = fdGroup(f); n[g]++; mw[g] += farmMwAt(f, y);
    if (g === 'fl') { const k = f.fd && FL_SUBS.includes(f.fd.s) ? f.fd.s : '?'; fls[k] = (fls[k] || 0) + 1; }   // 浮動式的細分型式
  });
  const tot = FD_GROUPS.reduce((a, g) => a + n[g], 0), totMw = FD_GROUPS.reduce((a, g) => a + mw[g], 0);
  return { n, mw, fls, tot, totMw, known: tot - n.unk, knownMw: totMw - mw.unk };
}
function fdPct(a, b) { const x = b ? a / b * 100 : 0; return a >= b ? '100%' : x > 0 && x < 1 ? '<1%' : Math.min(99, Math.floor(x)) + '%'; }
function renderFdLegend() {
  const el = $('g-fdLegend'), show = S.layer === 'fd' && !!renderer && S.view !== 'bars' && farmsReady;
  if (!show) { if (!el.hidden) { el.hidden = true; fdLegendKey = ''; } return; }
  const yr = Math.floor(S.year), key = [lang, yr, S.region, S.fdOnly || '', !!FD, S.pipe && S.year >= Y1 - 0.02].join('|');
  if (key === fdLegendKey && !el.hidden) return;
  fdLegendKey = key; el.hidden = false;
  const st = fdStats(S.region, yr);                                  // 年底值（與左上角、概況同一口徑）· year-end basis, as in the corner and the profile
  el.innerHTML = '<div class="fdh"><b>' + esc(T('fdTitle')) + '</b> · ' + esc(st.tot ? T('fdCov')(WW.int(st.known), WW.int(st.tot), fdPct(st.knownMw, st.totMw)) : T('fdNoFarm')) + '</div>' +
    '<div class="fdrow" role="group" aria-label="' + esc(T('fdTitle')) + '">' + FD_GROUPS.map(g => '<button type="button" class="fdchip' + (S.fdOnly === g ? ' on' : '') + (S.fdOnly && S.fdOnly !== g ? ' off' : '') +
      '" data-g="' + g + '" aria-pressed="' + (S.fdOnly === g) + '" title="' + esc(T('fdGroupTip')[g]) + '"><i class="fdsw fd-' + g + '"></i>' + esc(T('fdGroup')[g]) + ' <b>' + WW.int(st.n[g]) + '</b></button>').join('') + '</div>' +
    '<div class="fdn">' + esc(T('fdIso')) + ' · <a href="https://github.com/dofliu/windfarmTaiwan/blob/main/docs/foundations' + (lang === 'en' ? '.en' : '') + '.md" target="_blank" rel="noopener">' + esc(T('fdDoc')) + '</a></div>';
  el.querySelectorAll('.fdchip').forEach(b => { b.onclick = () => { S.fdOnly = S.fdOnly === b.dataset.g ? null : b.dataset.g; fdLegendKey = ''; renderFdLegend(); updateClusters(0, true); syncURL(); }; });
}

/* ================= side panel: milestones, farms, profile ================= */
let msRendered = -1;
function renderMilestones(force) {
  const yr = Math.floor(S.year);
  const shown = D.milestones.filter(m => m.year <= yr && inScope(m.iso));
  if (!force && shown.length === msRendered) return;
  msRendered = shown.length;
  const box = $('g-msList');
  box.innerHTML = '<div class="gnote">' + T('msFocus') + '</div>';
  shown.slice().reverse().forEach((m, i) => {
    const d = document.createElement('button'); d.type = 'button'; d.className = 'msItem' + (i === 0 ? ' new' : '');
    const c = byIso[m.iso]; const cn = c ? cname(c) : m.iso;
    d.innerHTML = '<span class="y">' + m.year + '</span><span class="n">' + esc(m.name) + '</span>' +
      '<span class="t"><span class="gtag ' + stCls({ type: m.type }) + '">' + T('type')[m.type] + '</span>' + esc(cn) + (m.maker ? ' · ' + esc(m.maker) : '') + '</span>';
    d.onclick = () => openStop(msStop(m));
    box.appendChild(d);
  });
}
/* ================= 全球風場搜尋與篩選 =================
   依名稱、中文名、開發商、機型、國名搜尋，依狀態、類型、容量、年份篩選；範圍跟著「範圍」選單（全世界／洲／國家）。
   有任何條件時，地圖只畫符合的風場（見 pickFarms），國家的風機符號淡出——清單與地圖用同一份結果。 */
const SQ_ST = ['op', 'p1', 'p2', 'p3', 'ret'];                 // 依序對應 f.st 0–4
const SQ_TY = ['on', 'off', 'fl'];
const SQ_MIN = [0, 10, 50, 100, 300, 1000];
const SQ = { q: '', st: [], ty: [], min: 0, y0: 0, y1: 0, sort: 'mw', limit: 200 };
let fsTokens = [], fsCache = null, fsRev = 0, fsTimer = 0, farmRendered = '';
const fsActive = () => !!(SQ.q || SQ.st.length || SQ.ty.length || SQ.min || SQ.y0 || SQ.y1);
const tyKey = f => f.type === 'onshore' ? 'on' : f.type === 'floating' ? 'fl' : 'off';
const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ß/g, 'ss').replace(/ł/g, 'l').replace(/đ/g, 'd');   // Ørsted＝Orsted
function hayOf(f) {                          // 搜尋用的字串：名稱、中文名、開發商、機型、國名（中英）
  if (f._hay) return f._hay;
  const c = byIso[f.iso];
  return (f._hay = fold([f.name, f.zh, f.owner, f.turbine, c && c.name, c && c.zh, f.iso].filter(Boolean).join(' | ')));
}
function fsMatch(f) {
  if (SQ.st.length && !SQ.st.includes(SQ_ST[f.st])) return false;
  if (SQ.ty.length && !SQ.ty.includes(tyKey(f))) return false;
  if (SQ.min && !(f.mw >= SQ.min)) return false;
  if ((SQ.y0 || SQ.y1) && (f.yu || !f.year || (SQ.y0 && f.year < SQ.y0) || (SQ.y1 && f.year > SQ.y1))) return false;
  if (fsTokens.length) { const h = hayOf(f); for (const t of fsTokens) if (!h.includes(t)) return false; }
  return true;
}
/* 範圍內符合條件的風場（清單依選定的排序；地圖另用依容量排序的一份）；同一組條件只算一次 */
function fsResults() {
  const key = [fsRev, S.region, SQ.sort, lang, farmsReady].join('|');
  if (fsCache && fsCache.key === key) return fsCache.list;
  let list = farmsReady ? D.farms.filter(f => inScope(f.iso) && fsMatch(f)) : [];
  const byMw = list.slice().sort((a, b) => b.mw - a.mw);
  if (SQ.sort === 'year') list.sort((a, b) => (b.yu ? 0 : b.year || 0) - (a.yu ? 0 : a.year || 0) || b.mw - a.mw);
  else if (SQ.sort === 'name') { const co = new Intl.Collator(lang === 'zh' ? 'zh-Hant-TW' : 'en'); list.sort((a, b) => co.compare(fname(a), fname(b))); }
  else list.sort((a, b) => b.mw - a.mw);
  // 沒有指定狀態時：已建成的（營運中、已除役）排前面，規劃中專案接在後面，各自維持選定的排序。規劃中專案常是很大的宣布量，
  // 混在一起依容量排會把整個第一頁佔滿，看不到真正在運轉的風場。
  // With no status picked, built farms come first and pipeline projects follow (each in the chosen order): announced megaprojects would otherwise fill the first page.
  const split = !SQ.st.length;
  if (split) list = list.filter(f => !f.pipe).concat(list.filter(f => f.pipe));
  fsCache = { key, list, byMw, split };
  return list;
}
function fsChanged() {                        // 條件改變：清單、地圖、網址一起更新
  fsRev++; fsTokens = fold(SQ.q).split(/\s+/).filter(Boolean); SQ.limit = 200;
  farmLayerDirty = true; hudCache = '';
  renderFarmResults(true); syncURL();
}
function fsReset() { Object.assign(SQ, { q: '', st: [], ty: [], min: 0, y0: 0, y1: 0 }); fsChanged(); renderFarmList(true); }
let fsMaxYear = 0;
function yearOpts(sel) {
  if (!fsMaxYear) fsMaxYear = farmsReady ? D.farms.reduce((m, f) => f.year && f.year < 2100 && f.year > m ? f.year : m, Y1) : Y1;
  let o = '<option value="0">' + esc(T('fsAny')) + '</option>';
  for (let y = Y0; y <= fsMaxYear; y++) o += '<option value="' + y + '"' + (sel === y ? ' selected' : '') + '>' + y + '</option>';
  return o;
}
/* 「風場」分頁：控制項只在開分頁、換語言或換範圍時重建（打字時不重建輸入框），結果區另外更新 */
function renderFarmList() {
  if (panelTab !== 'farms') return;
  const box = $('g-farmList');
  if (!farmsReady) { box.innerHTML = '<div class="gnote">' + T('farmsLoading') + '</div>'; farmRendered = ''; return; }
  const chips = (g, items) => '<div class="gchips" role="group" data-g="' + g + '">' + items.map(([v, t]) => { const on = SQ[g].includes(v); return '<button type="button" data-v="' + v + '" aria-pressed="' + on + '"' + (on ? ' class="active"' : '') + '>' + esc(t) + '</button>'; }).join('') + '</div>';
  const opt = (v, t, cur) => '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + esc(t) + '</option>';
  box.innerHTML = '<div class="fsx">' +
    '<input type="search" id="g-fq" placeholder="' + esc(T('fsPh')) + '" aria-label="' + esc(T('fsPh')) + '" value="' + esc(SQ.q) + '" autocomplete="off">' +
    '<div class="fsrow"><span class="fsl">' + esc(T('fsSt')) + '</span>' + chips('st', SQ_ST.map((k, i) => [k, T('st')[i]])) + '</div>' +
    '<div class="fsrow"><span class="fsl">' + esc(T('fsTy')) + '</span>' + chips('ty', [['on', T('type').onshore], ['off', T('type').offshore], ['fl', T('type').floating]]) + '</div>' +
    '<div class="fsrow fsel"><label>' + esc(T('fsMin')) + ' <select id="g-fmin">' + SQ_MIN.map(v => opt(v, v ? '≥ ' + WW.int(v) + ' MW' : T('fsAny'), SQ.min)).join('') + '</select></label>' +
      '<label>' + esc(T('fsYear')) + ' <select id="g-fy0">' + yearOpts(SQ.y0) + '</select></label><label aria-label="' + esc(T('fsYear')) + '">– <select id="g-fy1">' + yearOpts(SQ.y1) + '</select></label>' +
      '<label>' + esc(T('fsSort')) + ' <select id="g-fsort">' + opt('mw', T('fsMin'), SQ.sort) + opt('year', T('fsYear'), SQ.sort) + opt('name', T('fsName'), SQ.sort) + '</select></label></div>' +
    '<div class="fsrow fsbar"><button type="button" class="fsclr">' + esc(T('fsClear')) + '</button>' + (S.region !== 'WORLD' ? '<button type="button" class="fsworld">' + esc(T('fsWorld')) + '</button>' : '') + '</div>' +
    '</div><div class="fres"></div>';
  const q = box.querySelector('#g-fq');
  q.oninput = () => { clearTimeout(fsTimer); fsTimer = setTimeout(() => { if (SQ.q !== q.value.trim()) { SQ.q = q.value.trim(); fsChanged(); } }, 160); };
  q.onkeydown = e => { if (e.key === 'Enter') { const r = fsResults(); if (r.length) { navSet('farms', r, r[0]); selectFarm(r[0]); } } };
  box.querySelectorAll('.gchips[data-g]').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => {
    const arr = SQ[g.dataset.g], v = b.dataset.v, i = arr.indexOf(v);
    if (i >= 0) arr.splice(i, 1); else arr.push(v);
    b.classList.toggle('active', i < 0); b.setAttribute('aria-pressed', i < 0 ? 'true' : 'false');
    fsChanged();
  }));
  box.querySelector('#g-fmin').onchange = e => { SQ.min = +e.target.value || 0; fsChanged(); };
  box.querySelector('#g-fy0').onchange = e => { SQ.y0 = +e.target.value || 0; fsChanged(); };
  box.querySelector('#g-fy1').onchange = e => { SQ.y1 = +e.target.value || 0; fsChanged(); };
  box.querySelector('#g-fsort').onchange = e => { SQ.sort = e.target.value; SQ.limit = 200; renderFarmResults(true); };
  box.querySelector('.fsclr').onclick = fsReset;
  const w = box.querySelector('.fsworld'); if (w) w.onclick = () => setRegion('WORLD');
  farmRendered = '';
  renderFarmResults(true);
}
function farmRow(f) {
  const d = document.createElement('button'); d.type = 'button';
  const gone = (f.end && S.year >= f.end) || (!f.pipe && fAge(f) < 0);           // 這個年份不在地圖上：淡色
  d.className = 'msItem' + (!f.pipe && !f.yu && fAge(f) >= 0 && fAge(f) < 1.5 ? ' new' : '') + (gone ? ' gone' : '') + (f.pipe ? ' pipe' : '');
  const yr = f.pipe ? (f.year ? T('expected') + ' ' + f.year : T('st')[f.st]) : (f.yu ? '—' : f.year + (f.end ? '–' + f.end : ''));
  const where = S.region !== f.iso && byIso[f.iso] ? ' · ' + esc(cname(byIso[f.iso])) : '';
  d.innerHTML = '<span class="y">' + esc(String(yr)) + '</span><span class="n">' + esc(fname(f)) + '</span>' +
    '<span class="t"><span class="gtag ' + stCls(f) + '">' + (f.pipe ? T('st')[f.st] : T('type')[f.type]) + '</span>' + partlyTag(f) + fmtMW(f.mw) + where + (f.turbine ? ' · ' + esc(f.turbine) : f.owner ? ' · ' + esc(ownerTxt(f)) : '') + '</span>';
  const lv = liveOn() && liveFor(f);
  if (lv) d.querySelector('.t').insertAdjacentHTML('beforeend', ' · <b class="lv">● ' + WW.num(lv.mw, lv.mw < 100 ? 1 : 0) + ' MW</b>');
  d.onclick = () => { navSet('farms', fsResults(), f); selectFarm(f); };
  return d;
}
function renderFarmResults(force) {
  if (panelTab !== 'farms' || !farmsReady) return;
  const box = $('g-farmList').querySelector('.fres'); if (!box) return;
  const list = fsResults(), on = fsActive(), yr = Math.floor(S.year + 1e-6);
  const key = [fsCache.key, SQ.limit, yr, S.pipe, S.layer, S.fdOnly, liveOn(), portsReady].join('|');
  if (!force && key === farmRendered) return; farmRendered = key;
  const mw = list.reduce((s, f) => s + f.mw, 0), scope = S.region === 'WORLD' ? L('全球', 'worldwide') : scopeName();
  // 沒有指定狀態時分開寫：營運中、已除役、規劃中各有幾筆（混成一個總數會比該國的裝置容量大很多）
  const sum = a => fmtMW(a.reduce((s, f) => s + f.mw, 0));
  const opL = list.filter(f => f.st === 0), reL = list.filter(f => f.st === 4), piL = list.filter(f => f.pipe);
  const head = !fsCache.split ? esc((on ? T('fsCount') : T('fsAll'))(WW.int(list.length), fmtMW(mw)))
    : (on ? esc(T('fsMatch')) : '') + [opL.length || !list.length ? esc(T('fsOp')(WW.int(opL.length), sum(opL))) : '', reL.length ? esc(T('fsRet')(WW.int(reL.length), sum(reL))) : '',
        piL.length ? esc(T('fsPipe')(WW.int(piL.length), sum(piL))) + (opL.length + reL.length ? ' <a href="#" class="fstopipe">' + esc(T('fsPipeGo')) + '</a>' : '') : ''].filter(Boolean).join(L('；', '; '));
  let html = '<div class="gnote fshead">' + head + ' · ' + esc(T('fsScope')(scope)) + (on ? '<br>' + esc(T('fsMapOnly')) : '') + '</div>';
  if (on && list.length) {
    const hidden = list.filter(f => !farmActive(f, S.year) || !showFarm(f)).length;
    const fix = S.year < Y1 - 0.02 || (!S.pipe && list.some(f => f.pipe)) || S.layer !== 'both';
    if (hidden) html += '<div class="gnote fshide">' + esc(T('fsHidden')(yr, WW.int(hidden))) + (fix ? ' <button type="button" class="fslatest">' + esc(T('fsToLatest')) + '</button>' : '') + '</div>';
  }
  if (fsTokens.length && portsReady) {                  // 名稱也符合的港口列在最前面
    const pm = PORTS.filter(p => inScope(p.iso) && portMatch(p, fsTokens));
    if (pm.length) html += '<div class="fsports"><div class="fh">⚓ ' + esc(T('portsTab')) + '</div>' + pm.slice(0, 5).map(portRowHTML).join('') +
      (pm.length > 5 ? '<button type="button" class="gmore fsallports">' + esc(T('portsAll')) + '</button>' : '') + '</div>';
  }
  box.innerHTML = html;
  const lb = box.querySelector('.fslatest');
  if (lb) lb.onclick = () => { if (list.some(f => f.pipe) && !S.pipe) togglePipe(true); if (S.layer !== 'both') { S.layer = 'both'; S.fdOnly = null; $('g-layerSel').value = 'both'; layerChanged(); updateBars(true); farmLayerDirty = true; } S.year = Y1; syncYearUI(); syncURL(); renderFarmResults(true); };
  box.querySelectorAll('[data-port]').forEach(b => b.onclick = () => { const p = PORTS.find(x => x.id === b.dataset.port); if (p) selectPort(p); });
  const ap = box.querySelector('.fsallports'); if (ap) ap.onclick = () => { PT_UI.q = SQ.q; setPanelTab('ports'); };
  const tp = box.querySelector('.fstopipe');           // 只看規劃中：選上三個規劃中的狀態（清單與地圖一起篩）
  if (tp) tp.onclick = e => { e.preventDefault(); SQ.st = SQ_ST.filter((k, i) => i >= 1 && i <= 3); fsChanged(); renderFarmList(true); };
  let pipeHead = fsCache.split && piL.length > 0 && piL.length < list.length;
  list.slice(0, SQ.limit).forEach(f => {
    if (pipeHead && f.pipe) { pipeHead = false; box.insertAdjacentHTML('beforeend', '<div class="fh fsdiv">' + esc(T('fsPipeHead')(WW.int(piL.length))) + '</div>'); }
    box.appendChild(farmRow(f));
  });
  if (!list.length) box.insertAdjacentHTML('beforeend', '<div class="gnote">' + esc(T('fsNone')) + '</div>');
  if (list.length > SQ.limit) {
    const m = document.createElement('button'); m.type = 'button'; m.className = 'gmore'; m.textContent = T('more') + ` (${WW.int(list.length - SQ.limit)})`;
    m.onclick = () => { SQ.limit += 300; renderFarmResults(true); }; box.appendChild(m);
  }
}
function expandPanel() { const pn = $('g-msPanel'); S.splitFold = false; if (pn.classList.contains('collapsed')) { pn.classList.remove('collapsed'); $('g-msToggle').textContent = '–'; } if (PHONE && drawerHv === 0) drawerSet(1); }
/* ================= 地圖按鈕：拉近、拉遠、回正、回到全世界 =================
   觸控板、單手拿手機、簡報筆與展覽觸控螢幕都不方便用滾輪或雙指；鍵盤是 + − Home。回正：有打開的風場就重新對準那座風場，
   否則對準目前的範圍，一律朝北（平面模式的指針跟著方位轉）。
   Map buttons for trackpads, one-handed phones, presenters and touch screens (keys + − Home). Re-centre frames the open farm, or else
   the current focus, north up; in the flat view the needle follows the heading. */
function zoomBy(k) {
  if (!renderer || S.view === 'bars') return;
  if (TOUR && !TOUR.paused) tourPause(true);
  framedFarm = null;
  if (S.mode === 'globe') { const a = clamp(curAlt() * k, G_MIN_ALT, G_MAX_ALT); tweenTo(vcam.position.clone().setLength(R + a), new THREE.Vector3(), 0.45); }
  else { const t = controls.target.clone(), off = vcam.position.clone().sub(t); off.setLength(clamp(off.length() * k, controls.minDistance, controls.maxDistance)); tweenTo(t.clone().add(off), t, 0.45); }
}
function recentre() {
  if (!renderer || S.view === 'bars') return;
  if (TOUR && !TOUR.paused) tourPause(true);
  if (cardItem && focusFarm && !focusFarm.pseudo) flyToFarm(focusFarm, 0.9); else flyToRegion();
}
function goWorld() {
  if (TOUR) tourEnd(false);
  closeCard();
  if (S.region === 'WORLD') flyToRegion(); else setRegion('WORLD');
}
let needleEl = null;
function navNeedle() {
  if (!needleEl) { needleEl = host.querySelector('#g-zHome svg'); if (!needleEl) return; }
  let deg = 0;
  if (S.mode === 'flat') { const dx = vcam.position.x - controls.target.x, dz = vcam.position.z - controls.target.z; if (dx * dx + dz * dz > 1e-8) deg = Math.atan2(dx, dz) * 180 / Math.PI; }
  if (Math.abs(deg - (needleEl._deg || 0)) > 0.5) { needleEl._deg = deg; needleEl.style.transform = 'rotate(' + deg.toFixed(1) + 'deg)'; }
}
/* ================= 播放時的成長效果 =================
   播放時每到新的一年：當年加入的風場（目前範圍內、依容量取前 18 座）在地面泛起一圈亮光、「當年新增」從 0 數到當年的數字
   （時間跟著播放速度，見 growAddMs）、年份亮一下，當年的里程碑在畫面上方出現字幕（4.5 秒）。「減少動態效果」時只留字幕，不播亮光、數字與年份的動畫。
   Growth effects while playing: at each new year the farms added that year (within the focus, the 18 largest) send out a ring of
   light, "Added this year" counts up from zero (for a time that follows the playback speed, see growAddMs), the year flashes, and the
   year's milestones appear as captions at the top for 4.5 s. Under "reduce motion" only the captions remain. */
const GROW = { live: [], pool: [], addT: 0, capT: 0 };
let rippleGeo = null;
function growYear(y) {
  const calm = reduced();
  if (!calm) {
    GROW.addT = performance.now();
    const yb = $('g-yearBig'); yb.classList.remove('gpulse'); void yb.offsetWidth; yb.classList.add('gpulse');
    if (farmsReady && renderer && S.view !== 'bars') {
      const fs = D.farms.filter(f => !f.pipe && !f.yu && f.year === y && byIso[f.iso] && inRegion(byIso[f.iso]) && (S.layer === 'both' || S.layer === 'fd' || (S.layer === 'on') === (f.type === 'onshore')));
      fs.sort((a, b) => b.mw - a.mw).slice(0, 18).forEach((f, i) => rippleAt(f, i * 60));
    }
  }
  const ms = D.milestones.filter(m => m.year === y && (!byIso[m.iso] || inRegion(byIso[m.iso]))).slice(0, 2);
  if (ms.length) {
    const cut = t => t && t.length > 120 ? t.slice(0, 118) + '…' : (t || '');
    $('g-cap').innerHTML = ms.map(m => '<div class="gcap"><b>★ ' + m.year + ' · ' + esc(m.name) + (byIso[m.iso] ? ' · ' + esc(cname(byIso[m.iso])) : '') + '</b><span>' + esc(cut(m[lang] || m.en)) + '</span></div>').join('');
    $('g-cap').classList.add('show'); GROW.capT = performance.now();
  }
}
function rippleAt(f, delay) {
  if (!rippleGeo) rippleGeo = new THREE.RingGeometry(0.72, 1, 48);
  const light = GT === 'light' || GT === 'comic';
  let m = GROW.pool.pop();
  if (!m) { m = new THREE.Mesh(rippleGeo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 5; scene.add(m); }
  m.material.color.setHex(f.type === 'onshore' ? (light ? COL.on : COL.onB) : (light ? COL.off : COL.offB));
  m.material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending; m.material.needsUpdate = true;
  posAt(f.lon, f.lat, 0.01, m.position);
  const nrm = S.mode === 'flat' ? _gv.set(0, 1, 0) : _gv.copy(m.position).normalize();
  m.lookAt(_gv.multiplyScalar(10).add(m.position));
  m.userData.t0 = performance.now() + delay;
  m.userData.size = clamp(curAlt() * 0.05, 0.05, 16) * (0.55 + 0.45 * Math.sqrt(Math.min(1, f.mw / 400)));
  m.scale.setScalar(1e-4); m.material.opacity = 0; m.visible = true;
  GROW.live.push(m);
}
const _gv = new THREE.Vector3();
function growStep(now) {
  for (let i = GROW.live.length - 1; i >= 0; i--) {
    const m = GROW.live[i], k = (now - m.userData.t0) / 1600;
    if (k < 0) continue;
    if (k >= 1 || S.view === 'bars') { m.visible = false; GROW.live.splice(i, 1); GROW.pool.push(m); continue; }
    m.scale.setScalar(m.userData.size * (0.12 + 0.88 * (1 - Math.pow(1 - k, 3))));
    m.material.opacity = 0.9 * Math.pow(1 - k, 1.4);
  }
  if (GROW.capT && now - GROW.capT > 4500) { GROW.capT = 0; $('g-cap').classList.remove('show'); }
}
/* 「當年新增」從 0 數上來要多久：最多 0.7 秒，播放時不超過一年停留時間的 55%（每秒 1 年＝0.55 秒、每秒 2 年＝0.28 秒），數完還看得到數字；
   不到 0.2 秒（每秒 4 年，一年只有 0.25 秒）就不數、直接寫出數字，不然還沒數完就換下一年。
   How long "Added this year" counts up: 0.7 s at most and, while playing, no more than 55% of the time a year stays on screen, so the figure is
   still readable once it lands; under 0.2 s (4 years a second, 0.25 s a year) it does not count and shows the figure at once. */
function growAddMs() { return S.playing ? Math.min(700, 550 / Math.max(S.speed, 0.05)) : 700; }
function growAddK() {
  if (!GROW.addT) return 1;
  const ms = growAddMs(), k = ms < 200 ? 1 : (performance.now() - GROW.addT) / ms;
  if (k >= 1) { GROW.addT = 0; return 1; }
  return 1 - Math.pow(1 - k, 3);
}
/* ================= 存成圖片 =================
   目前的地圖連同名稱標籤、港口與事件記號存成 PNG；下方加上本站、範圍與年份、圖例與完整出處（底圖與版本、近景風機位置的來源、
   船隻示意的說明），與畫面上的出處列一致。WebGL 畫完這一格就複製，不必開 preserveDrawingBuffer。
   Save as image: the map with its labels and port/event markers, plus a footer with the site, focus, year, legend and the full
   credits (basemap and version, the source of close-up turbine positions, the illustrative-vessels note). The WebGL frame is
   copied right after it is drawn, so preserveDrawingBuffer stays off. */
let shotWant = null;
function shotStart(cb) {
  if (!renderer || S.view === 'bars') { notice(T('shotBars'), 3000); return false; }
  menuOpen(null, false);
  shotWant = cb || true;
  return true;
}
function bgOf(el) {
  for (; el; el = el.parentElement) { const c = getComputedStyle(el).backgroundColor; if (c && c !== 'transparent' && !/,\s*0\)$/.test(c)) return c; }
  return '#07101d';
}
function shotCredits() {
  const cr = [$('g-attr').textContent], seen = new Set();
  clusters.forEach((g, f) => { const tb = g.visible && tbOf(f); if (tb) seen.add(tb.src); });
  if (seen.has('us')) cr.push(T('shotUs'));
  if (seen.has('de')) cr.push(T('tbDeCr'));
  if (seen.has('dk') && TBK) cr.push(TBK.meta.credit);
  if (seen.has('osm')) cr.push(T('shotOsm'));
  const sl = $('g-shipLegend'); if (sl && !sl.hidden) cr.push(T('shipLegT'));
  return cr.join(' · ');
}
function shotTake() {
  const want = shotWant; shotWant = null;
  const gl = renderer.domElement, r0 = gl.getBoundingClientRect(), W = gl.width, H = gl.height, k = W / Math.max(1, r0.width);
  const cs = getComputedStyle(host), font = cs.fontFamily || 'sans-serif', v = n => cs.getPropertyValue(n).trim();
  const ink = v('--ink') || '#eaf1f8', ink2 = v('--ink-2') || '#a9b7c9', bg = bgOf(gl.parentElement);
  const c = document.createElement('canvas'), x = c.getContext('2d'), pad = 14 * k, F = (px, w) => (w || '') + ' ' + (px * k) + 'px ' + font;
  const wrap = (t, w) => {
    const out = []; let rest = t.trim();
    while (rest) {
      if (x.measureText(rest).width <= w) { out.push(rest); break; }
      let lo = 1, hi = rest.length; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (x.measureText(rest.slice(0, m)).width <= w) lo = m; else hi = m - 1; }
      let cut = lo; const br = Math.max(rest.lastIndexOf(' ', lo), rest.lastIndexOf('·', lo), rest.lastIndexOf('、', lo)); if (br > lo - 24 && br > 0) cut = br + 1;
      out.push(rest.slice(0, cut).trim()); rest = rest.slice(cut).trim();
    }
    return out;
  };
  const sel = $('g-regionSel'), focusName = sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent.trim() : S.region, yr = Math.floor(S.year);
  const title = '風電風情 Taiwan Wind Watch · ' + focusName + ' · ' + yr;
  const leg = S.layer === 'fd' ? [] : [['on', T('onshore')], ['off', T('offshore')]].filter(([kk]) => S.layer === 'both' || S.layer === kk);
  x.font = F(11); const cred = wrap(shotCredits(), W - pad * 2), lh = 15 * k;
  const footH = pad * 2 + 18 * k + 8 * k + cred.length * lh;
  c.width = W; c.height = Math.round(H + footH);
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  x.drawImage(gl, 0, 0);
  const rel = el => { const r = el.getBoundingClientRect(); return { x: (r.left - r0.left) * k, y: (r.top - r0.top) * k, w: r.width * k, h: r.height * k }; };
  const shown = el => { if (!el.offsetWidth) return null; const st = getComputedStyle(el); return st.display === 'none' || st.visibility === 'hidden' || +st.opacity < 0.05 ? null : st; };
  x.textAlign = 'center'; x.textBaseline = 'middle';
  host.querySelectorAll('#g-ports .pmk, #g-events .emk').forEach(el => {           // 港口與事件記號 · port and event markers
    const st = shown(el); if (!st) return; const q = rel(el); if (q.x + q.w < 0 || q.y + q.h < 0 || q.x > W || q.y > H) return;
    const rad = Math.min(q.w, q.h) / 2, rr = Math.min(rad, (parseFloat(st.borderTopLeftRadius) || 0) * k), bw = (parseFloat(st.borderTopWidth) || 0) * k;
    x.save(); x.globalAlpha = +st.opacity || 1; x.beginPath(); x.roundRect(q.x, q.y, q.w, q.h, rr);
    x.fillStyle = st.backgroundColor; x.fill(); if (bw) { x.lineWidth = bw; x.strokeStyle = st.borderTopColor; x.stroke(); }
    const fs = parseFloat(st.fontSize) || 0, t = el.textContent.trim();
    if (fs > 0 && t) { x.font = F(fs); x.fillStyle = st.color; x.fillText(t, q.x + q.w / 2, q.y + q.h / 2 + k); }
    x.restore();
  });
  host.querySelectorAll('#g-clus .cmk').forEach(el => {                              // 數字圈：底色圓、依種類分段的圈、總數 · count bubbles: surface disc, ring by kind, total
    const st = shown(el), c = el._c; if (!st || !c) return; const q = rel(el); if (q.x + q.w < 0 || q.y + q.h < 0 || q.x > W || q.y > H) return;
    const cx = q.x + q.w / 2, cy = q.y + q.h / 2, r = q.w / 2, surf = 'rgb(' + (st.getPropertyValue('--gsurf').trim() || '10,14,20') + ')';
    x.save(); x.globalAlpha = +st.opacity || 1;
    x.beginPath(); x.arc(cx, cy, r + 1.5 * k, 0, Math.PI * 2); x.fillStyle = st.getPropertyValue('--cedge').trim() || surf; x.fill();
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fillStyle = surf; x.fill();
    const line = st.getPropertyValue('--cline').trim();
    x.lineWidth = 3.5 * k; x.lineCap = 'butt';
    if (line && line !== 'transparent') {             // 淺色與漫畫：段與段之間、圈的內緣是深藍細線 · light and comic: navy between segments and along the ring's inner edge
      x.beginPath(); x.arc(cx, cy, r - 1.75 * k, 0, Math.PI * 2); x.strokeStyle = st.getPropertyValue('--cgap').trim() || line; x.stroke();
      x.save(); x.lineWidth = 0.7 * k; x.beginPath(); x.arc(cx, cy, r - 3.9 * k, 0, Math.PI * 2); x.strokeStyle = line; x.stroke(); x.restore();
    }
    clusArcs(c.dk, c.dn).forEach(([kd, a0, a1]) => { x.beginPath(); x.arc(cx, cy, r - 1.75 * k, (a0 - 90) * D2R, (a1 - 90) * D2R); x.strokeStyle = st.getPropertyValue('--c' + kd).trim() || '#888'; x.stroke(); });
    x.font = F(parseFloat(st.fontSize) || 10, 'bold'); x.fillStyle = st.color; x.fillText(el.textContent.trim(), cx, cy + k * 0.5);
    x.restore();
  });
  x.save(); x.shadowBlur = 4 * k;                                                // 名稱標籤（光暈顏色依各主題的 text-shadow） · labels, halo from each theme's text-shadow
  for (const el of labelsEl.children) {
    if (el.style.display !== 'block') continue; const st = shown(el); if (!st) continue;
    const sc = /rgba?\([^)]*\)|#[0-9a-f]{3,8}/i.exec(st.textShadow || ''); x.shadowColor = sc ? sc[0] : 'transparent';
    if (el.classList.contains('ctry')) { const q = rel(el); x.save(); x.shadowBlur = 0; x.fillStyle = st.backgroundColor; x.beginPath(); x.roundRect(q.x, q.y, q.w, q.h, 7 * k); x.fill(); x.restore(); }
    for (const part of el.children) { const q = rel(part), ps = getComputedStyle(part); x.font = F(parseFloat(ps.fontSize) || 11, part.tagName === 'B' ? 'bold' : ''); x.fillStyle = ps.color; x.fillText(part.textContent, q.x + q.w / 2, q.y + q.h / 2); }
  }
  x.restore();
  const yb = $('g-yearBig'), sub = yb && yb.querySelector('small'), stat = $('g-worldStat');          // 年份與範圍數字 · year and figures
  const lines = [sub ? sub.textContent.trim() : ''].concat(stat ? stat.innerText.split('\n').map(t => t.trim()).filter(Boolean).slice(0, 3) : []).filter(Boolean);
  x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.font = F(11);
  const pw = Math.max(110 * k, ...lines.map(t => x.measureText(t).width)) + pad * 1.6, ph = 52 * k + lines.length * 16 * k + 10 * k;
  x.save(); x.globalAlpha = 0.82; x.fillStyle = bg; x.beginPath(); x.roundRect(10 * k, 10 * k, Math.min(pw, W * 0.6), ph, 10 * k); x.fill(); x.restore();
  x.fillStyle = ink; x.font = F(40, '800'); x.fillText(String(yr), 10 * k + pad * 0.8, 10 * k + 46 * k);
  x.font = F(11); lines.forEach((t, i) => { x.fillStyle = i ? ink : ink2; x.fillText(t, 10 * k + pad * 0.8, 10 * k + 70 * k + i * 16 * k, W * 0.6 - pad * 2); });
  const fy = H; x.fillStyle = bg; x.fillRect(0, fy, W, footH);                     // 頁尾：本站、範圍、年份、圖例、出處 · footer
  x.fillStyle = 'rgba(128,140,160,.35)'; x.fillRect(0, fy, W, Math.max(1, k));
  x.font = F(14, 'bold'); x.fillStyle = ink; x.fillText(title, pad, fy + pad + 13 * k);
  let lx = pad + x.measureText(title).width + 18 * k; x.font = F(12);
  leg.forEach(([kk, name]) => { x.fillStyle = v('--' + kk) || (kk === 'on' ? '#B8892F' : '#3B8FE0'); x.fillRect(lx, fy + pad + 3 * k, 11 * k, 11 * k); x.fillStyle = ink; x.fillText(name, lx + 16 * k, fy + pad + 13 * k); lx += 16 * k + x.measureText(name).width + 14 * k; });
  x.font = F(11); x.fillStyle = ink2; cred.forEach((t, i) => x.fillText(t, pad, fy + pad + 18 * k + 8 * k + (i + 0.8) * lh));
  if (typeof want === 'function') { want(c); return; }
  const name = 'windfarm-' + S.region.replace(/[^A-Za-z0-9]+/g, '') + '-' + yr + '.png';
  try {
    c.toBlob(b => {
      if (!b) { notice(T('shotFail'), 3000); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000); notice(T('shotDone')(name), 2500);
    }, 'image/png');
  } catch (e) { console.warn(e); notice(T('shotFail'), 3000); }
}
/* ================= 展覽待機模式（網址 kiosk=1，或 kiosk=秒數，kiosk=0 關閉） =================
   沒人操作一段時間（預設 60 秒，可設 20–900）就關掉視窗、卡片與選單，輪流播放：全球成長（從第一年播到最新年份、地球慢慢轉）與故事導覽；
   有人碰螢幕、按鍵或移動滑鼠就停下，讓觀眾自己操作。站內導覽、分享與「我附近」隱藏；觀眾若從卡片連到站內別頁，待機時也會回到這裡。
   能用 Screen Wake Lock 的瀏覽器會保持螢幕不關。
   Exhibition idle mode (kiosk=1, kiosk=SECONDS, kiosk=0 to turn off): after a quiet spell (60 s by default, 20–900) it closes
   dialogs, cards and menus and cycles through the world's growth (first year to latest, slowly spinning) and the story tours;
   any touch, key or mouse move hands control back to the visitor. Site navigation, Share and Near me are hidden, the page
   comes back here when idle if a visitor followed a link elsewhere, and the screen is kept awake where Wake Lock exists. */
const KIOSK = { on: false, sec: 60, step: -1, attract: false, wait: 0, timer: 0, lock: null, lang: null, mx: null };
const kioskSeq = () => LITE ? ['play'] : ['play', 'tw', 'eu', 'play', 'cn', 'fl'];
function kioskSet(val) {
  const on = val != null && val !== '0' && val !== 'false';
  if (!on) {
    if (!KIOSK.on) return;
    KIOSK.on = false; kioskStop(); clearInterval(KIOSK.timer); KIOSK.timer = 0;
    document.documentElement.classList.remove('ww-kiosk');
    if (KIOSK.lock) { KIOSK.lock.release().catch(() => {}); KIOSK.lock = null; }
    return;
  }
  KIOSK.sec = clamp(+val > 1 ? Math.round(+val) : 60, 20, 900);
  if (KIOSK.on) return;
  KIOSK.on = true; KIOSK.lang = WW.lang;
  S.lastInput = performance.now() - KIOSK.sec * 1000 + 4000;        // 打開網頁約 4 秒後就開始輪播 · start the loop a few seconds after load
  document.documentElement.classList.add('ww-kiosk');
  welcomeHide();
  kioskWake();
  KIOSK.timer = setInterval(kioskTick, 1000);
}
function kioskWake() {
  if (!KIOSK.on || KIOSK.lock || !navigator.wakeLock || document.visibilityState !== 'visible') return;
  navigator.wakeLock.request('screen').then(l => { KIOSK.lock = l; l.addEventListener('release', () => { KIOSK.lock = null; }); }).catch(() => {});
}
function kioskHash() { return WW.hashFor('global', null, { kiosk: KIOSK.sec === 60 ? '1' : String(KIOSK.sec) }); }
function kioskTick() {
  if (!KIOSK.on) return;
  const idle = performance.now() - (S.lastInput || 0) > KIOSK.sec * 1000;
  if (!KIOSK.attract) {
    if (!idle) return;
    if (!active || WW.currentPage() !== 'global') { S.lastInput = performance.now() - KIOSK.sec * 1000 + 3000; location.hash = kioskHash(); return; }
    kioskBegin(); return;
  }
  const k = kioskSeq()[KIOSK.step];
  if (k === 'play' ? S.playing : TOUR) { KIOSK.wait = 0; return; }
  if (++KIOSK.wait >= (k === 'play' ? 8 : 4)) kioskNext();          // 播完停 8 秒、導覽結束停 4 秒再換下一段 · pause between pieces
}
function kioskReset() {
  welcomeHide(); keysShow(false); menuOpen(null, false);
  if (WW.scene && WW.scene.isOpen && WW.scene.isOpen()) WW.scene.close();
  if (ANA.kind) anaClose();
  $('g-modal').classList.remove('show');
  if (TOUR) tourEnd(false);
  closeCard();
  if (KIOSK.lang && WW.lang !== KIOSK.lang) WW.setLang(KIOSK.lang);
}
function kioskBegin() {
  if (!KIOSK.on || !active) return;
  kioskReset();
  KIOSK.attract = true; KIOSK.step = -1; KIOSK.mx = null; host.classList.add('kattract');
  const h = $('g-kiosk'), other = I18N[lang === 'zh' ? 'en' : 'zh'].kioskT;
  h.querySelector('b').textContent = '👆 ' + T('kioskT'); h.querySelector('span').textContent = other; h.hidden = false;
  kioskNext();
}
function setRotate(on) { S.rotate = on; const b = $('g-btnRotate'); b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
function kioskNext() {
  const seq = kioskSeq();
  KIOSK.step = (KIOSK.step + 1) % seq.length; KIOSK.wait = 0;
  let k = seq[KIOSK.step];
  if (k !== 'play' && !farmsReady) { KIOSK.step = 0; k = 'play'; }
  if (k === 'play') {
    if (TOUR) tourEnd(false);
    closeCard();
    if (S.region !== 'WORLD') setRegion('WORLD'); else flyToRegion();
    S.year = Y0; syncYearUI(); setPlaying(true); setRotate(true);
  } else { setRotate(false); tourStart(k); }
}
function kioskStop() {
  if (!KIOSK.attract) return;
  KIOSK.attract = false; $('g-kiosk').hidden = true; host.classList.remove('kattract');
  setRotate(false);
}
function kioskInput(e) {
  if (!KIOSK.attract) return;
  if (e.type === 'pointermove') {                                    // 滑鼠要真的移動才算（畫面變動不算） · only a real mouse move counts
    if (e.pointerType !== 'mouse') return;
    if (!KIOSK.mx) { KIOSK.mx = [e.clientX, e.clientY]; return; }
    if (Math.hypot(e.clientX - KIOSK.mx[0], e.clientY - KIOSK.mx[1]) < 12) return;
  }
  kioskStop();
}
/* ================= 鍵盤快捷鍵說明（按 ?）· the ? shortcut list ================= */
function keysShow(on) {
  const k = $('g-keys'); if (!k) return;
  if (on == null) on = k.hidden;
  if (!on) { if (!k.hidden) { k.hidden = true; canvas.focus(); } return; }
  welcomeHide(); menuOpen(null, false);
  k.innerHTML = '<div class="kbox" role="dialog" aria-modal="true" aria-labelledby="g-keysT"><button type="button" class="kx" aria-label="' + esc(L('關閉', 'Close')) + '">✕</button>' +
    '<h2 id="g-keysT">' + esc(T('keysT')) + '</h2><table>' + T('keys').map(([a, b]) => '<tr><th scope="row"><kbd>' + esc(a) + '</kbd></th><td>' + esc(b) + '</td></tr>').join('') + '</table>' +
    '<p class="gnote">' + esc(T('keysNote')) + '</p></div>';
  k.hidden = false;
  k.querySelector('.kx').onclick = () => keysShow(false);
  k.onclick = e => { if (e.target === k) keysShow(false); };
  k.querySelector('.kx').focus();
}
/* ================= 工具列的統一搜尋 =================
   一個輸入框同時找國家與洲、風場、港口、事件、里程碑與導覽（中英文名稱都可以），↑↓ 選、Enter 打開；最後一列把文字帶進
   「風場」分頁的進階搜尋（依狀態、類型、容量、年份篩選）。風場依名稱開頭相符、營運中、容量排序。
   Unified search: one box for countries and continents, farms, ports, events, milestones and tours (Chinese or English names);
   the last row hands the text to the Wind farms tab's filtered search. Farms rank by a name that starts with the text, then
   operating first, then capacity. */
const QS = { q: '', items: [], act: -1, t: 0 };
function qsOpen() {
  if (TOUR) tourEnd(false);
  keysShow(false);
  menuOpen('g-btnSearch', true);
  const q = $('g-qs'); q.value = QS.q; qsRender(); q.focus(); q.select();
}
function qsFind(text) {
  const toks = fold(text).split(/\s+/).filter(Boolean); if (!toks.length) return [];
  const hit = h => toks.every(t => h.includes(t));
  const pre = (...names) => names.some(n => n && fold(n).startsWith(toks[0]));
  const out = [], ZH = I18N.zh, EN = I18N.en;
  Object.keys(EN.cont).filter(k => hit(fold(ZH.cont[k] + ' | ' + EN.cont[k]))).forEach(k => out.push({ g: 'ctry', label: T('cont')[k], meta: '', go: () => { closeCard(); setRegion('C:' + k); } }));
  C.filter(c => hit(fold([c.name, c.zh, c.iso].join(' | ')))).sort((a, b) => pre(b.name, b.zh) - pre(a.name, a.zh) || capOf(b, Y1).tot - capOf(a, Y1).tot).slice(0, 5)
    .forEach(c => out.push({ g: 'ctry', label: cname(c), meta: (T('cont')[c.cont] || '') + ' · ' + fmtMW(capOf(c, Y1).tot), go: () => { closeCard(); setRegion(c.iso); } }));
  if (farmsReady) {
    const fs = D.farms.filter(f => hit(hayOf(f)));
    fs.sort((a, b) => pre(b.name, b.zh) - pre(a.name, a.zh) || (a.pipe ? 1 : 0) - (b.pipe ? 1 : 0) || b.mw - a.mw);
    fs.slice(0, 6).forEach(f => out.push({ g: 'farm', label: fname(f), meta: [byIso[f.iso] ? cname(byIso[f.iso]) : f.iso, f.pipe ? T('st')[f.st] : (f.yu ? '' : f.year), fmtMW(f.mw), T('type')[f.type]].filter(Boolean).join(' · '), go: () => selectFarm(f) }));
  }
  if (portsReady) PORTS.filter(p => hit(fold([p.name, p.zh, p.iso, byIso[p.iso] && byIso[p.iso].name, byIso[p.iso] && byIso[p.iso].zh].filter(Boolean).join(' | ')))).slice(0, 4)
    .forEach(p => out.push({ g: 'port', label: '⚓ ' + pname(p), meta: (byIso[p.iso] ? cname(byIso[p.iso]) + ' · ' : '') + portRoles(p, 2), go: () => selectPort(p) }));
  if (eventsReady) EVENTS.filter(e => hit(fold([].concat(e.title || [], e.project || [], e.id).join(' | ')))).sort((a, b) => b.year - a.year).slice(0, 4)
    .forEach(e => out.push({ g: 'ev', label: EV_ICON[e.cat] + ' ' + evTitle(e), meta: e.date + (byIso[e.iso] ? ' · ' + cname(byIso[e.iso]) : ''), go: () => selectEvent(e) }));
  D.milestones.filter(m => hit(fold(m.name))).slice(0, 3)
    .forEach(m => out.push({ g: 'ms', label: '★ ' + m.name, meta: m.year + (byIso[m.iso] ? ' · ' + cname(byIso[m.iso]) : ''), go: () => openStop(msStop(m)) }));
  if (!LITE) Object.keys(STORIES).filter(k => hit(fold([ZH.tourStory[k], EN.tourStory[k], '導覽 故事 tour story'].join(' | '))))
    .forEach(k => out.push({ g: 'tour', label: '★ ' + T('tourStory')[k], meta: T('tourStoryT')[k] || '', go: () => tourStart(k) }));
  return out;
}
function qsRender() {
  const q = $('g-qs'), box = $('g-qsList'), foot = $('g-qsFoot'); if (!q) return;
  const text = q.value.trim(); QS.q = text;
  QS.items = qsFind(text); QS.act = QS.items.length ? 0 : -1;
  const G = T('qsGroups'); let html = '';
  ['ctry', 'farm', 'port', 'ev', 'ms', 'tour'].forEach(g => {
    const its = QS.items.map((it, i) => [it, i]).filter(([it]) => it.g === g); if (!its.length) return;
    html += '<div role="group" aria-label="' + esc(G[g]) + '"><div class="qsh" aria-hidden="true">' + esc(G[g]) + '</div>' +
      its.map(([it, i]) => '<div role="option" id="g-qso' + i + '" class="qso' + (i === QS.act ? ' act' : '') + '" data-i="' + i + '" aria-selected="' + (i === QS.act) + '"><b>' + esc(it.label) + '</b>' + (it.meta ? '<span>' + esc(it.meta) + '</span>' : '') + '</div>').join('') + '</div>';
  });
  box.innerHTML = html;
  box.hidden = !html;
  q.setAttribute('aria-expanded', html ? 'true' : 'false');
  if (QS.act >= 0) q.setAttribute('aria-activedescendant', 'g-qso' + QS.act); else q.removeAttribute('aria-activedescendant');
  const note = !text ? T('qsHint') : !QS.items.length ? T('qsNone') : !farmsReady ? T('qsLoading') : '';
  foot.innerHTML = (note ? '<div class="gnote">' + esc(note) + '</div>' : '') + '<button type="button" class="gmt qsall">' + esc(text ? T('qsAll')(text) : T('qsAdv')) + '</button>';
  foot.querySelector('.qsall').onclick = qsAll;
}
function qsMark() {
  const q = $('g-qs');
  $('g-qsList').querySelectorAll('.qso').forEach(o => { const on = +o.dataset.i === QS.act; o.classList.toggle('act', on); o.setAttribute('aria-selected', on ? 'true' : 'false'); if (on) o.scrollIntoView({ block: 'nearest' }); });
  if (QS.act >= 0) q.setAttribute('aria-activedescendant', 'g-qso' + QS.act); else q.removeAttribute('aria-activedescendant');
}
function qsGo(i) { const it = QS.items[i]; if (!it) return; menuOpen(null, false); it.go(); }
function qsAll() { menuOpen(null, false); SQ.q = QS.q; fsChanged(); openSearch(); }
function openSearch() {                        // 「風場」分頁的進階搜尋（統一搜尋的最後一列） · the Wind farms tab's filtered search
  if (TOUR) tourEnd(false);
  if (cardItem && window.innerWidth <= 900) closeCard();            // 手機：資訊卡會蓋住面板
  expandPanel();
  setPanelTab('farms');
  if (PHONE) drawerSet(2);                                            // 手機：鍵盤會占掉下半邊，抽屜全開
  const q = $('g-fq'); if (q) { q.focus(); q.select(); }
}
/* ================= 港口：離岸風電的組裝出港、製造與運維港口（data/global/ports.json，2026-09 整理，每港附出處） =================
   地圖上以 DOM 錨點標示（全球視角縮成小點，拉近才有圖示與名稱標籤）；點選開港口卡片，可搜尋，也有「港口」分頁 */
const PORT_ROLES = ['marshalling', 'foundation', 'tower', 'blade', 'nacelle', 'cable', 'floating', 'om'];
let PORTS = [], portsReady = false, focusPort = null, pendingPort = null, portRendered = '';
const PT_UI = { q: '', role: '' };
S.ports = WW.store.get('ww_globe_ports', '1') === '1';
const pname = p => lang === 'zh' && p.zh ? p.zh : p.name;
const portRoles = (p, n) => p.roles.slice(0, n || 9).map(r => T('role')[r]).join(lang === 'zh' ? '、' : ', ');
function portHay(p) {
  if (p._hay) return p._hay;
  const c = byIso[p.iso];
  return (p._hay = fold([p.name, p.zh, c && c.name, c && c.zh, p.iso, ...p.roles.map(r => I18N.zh.role[r] + ' ' + I18N.en.role[r]), ...(p.farms || []), ...(p.farmsOther || [])].filter(Boolean).join(' | ')));
}
const portMatch = (p, toks) => { const h = portHay(p); return toks.every(t => h.includes(t)); };
function loadPorts() {
  return WW.getJSON(WW.DATA.ports).then(j => {
    const box = $('g-ports');
    PORTS = (j.ports || []).filter(p => isFinite(p.lat) && isFinite(p.lon) && p.id);
    PORTS.forEach(p => {
      p.roles = (p.roles || []).filter(r => PORT_ROLES.includes(r));
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1;          // 鍵盤改用「港口」分頁的清單
      b.className = 'pmk' + (p.status === 'developing' ? ' dev' : p.status === 'former' ? ' old' : ''); b.textContent = '⚓'; b.style.display = 'none';
      b.onclick = e => { e.stopPropagation(); selectPort(p); };
      b.onmouseenter = ev => showTip(ev, tipPort(p), $('g-mapPane'));
      b.onmousemove = ev => moveTip(ev, $('g-mapPane'));
      b.onmouseleave = hideTip;
      p._el = b; p._vis = false; p._ck = 0; box.appendChild(b);
    });
    PORTS.forEach((p, i) => { p._ci = i; });
    layoutPorts(); portsReady = true; farmRendered = '';
    if (panelTab === 'ports') renderPortList(true);
    if (panelTab === 'farms') renderFarmResults(true);
    if (pendingPort) { const id = pendingPort; pendingPort = null; const p = PORTS.find(x => x.id === id); if (p) selectPort(p); }
  }).catch(e => { console.error(e); });
}
function layoutPorts() { PORTS.forEach(p => { p._pos = posAt(p.lon, p.lat, 0, p._pos); }); layGen++; }
function tipPort(p) {
  const st = p.status === 'developing' ? T('portDev') : p.status === 'former' ? T('portOld') : '';
  return '<b>⚓ ' + esc(pname(p)) + '</b>' + (st ? ' <span style="color:var(--ink-2)">(' + esc(st) + ')</span>' : '') +
    '<br>' + esc(portRoles(p)) + '<br><span style="color:var(--ink-2)">' + esc(lang === 'zh' ? p.zhNote || p.en : p.en) + '</span><div class="hint2">' + T('clickMore') + '</div>';
}
/* 每一格：錨點跟著地球轉；背面或畫面外就藏起來。全球視角縮成小點，拉近或被選取時才有圖示與名稱標籤 */
/* 風場符號（大風機）在畫面上的葉輪與塔身範圍：別的名稱標籤不壓在上面；自己的名稱不受影響 · screen boxes of big farm symbols (rotor and tower): other labels keep off them, the farm's own name is exempt */
const symR = [], symG = new Map(), _sb = new THREE.Vector3();          // symG：每座的塔底、輪轂與葉輪半徑，名稱放旁邊時用 · per-farm base, hub and rotor radius for side placement
function symRect(base, up, hw, key) {
  if (!facing(base)) return;
  const b = project(base); if (b.z > 1) return;
  const c = project(_sb.copy(base).addScaledVector(up, hw));                 // 輪轂 · hub
  const len = Math.hypot(c.x - b.x, c.y - b.y); if (len < 12) return;          // 畫面上太小的不算 · too small to matter
  const rr = Math.max(6, len * 0.6);
  if (c.x + rr < 0 || c.x - rr > W || Math.min(b.y, c.y) - rr > H || Math.max(b.y, c.y) + rr < 0) return;
  symR.push([c.x - rr, c.y - rr, c.x + rr, c.y + rr, key], [Math.min(b.x, c.x) - 3, Math.min(b.y, c.y), Math.max(b.x, c.x) + 3, Math.max(b.y, c.y), key]);
  symG.set(key, { bx: b.x, by: b.y, hx: c.x, hy: c.y, rr });
}
/* 畫面上的介面區塊（年份讀數、圖例、側欄、卡片、抽屜、工具列、地圖按鈕）：標籤避開，港口與事件記號在底下時也藏起來 · UI blocks: labels avoid them and port/event markers under them are hidden */
const uiRects = [];
function collectUiRects() {
  uiRects.length = 0;
  const pr = $('g-mapPane').getBoundingClientRect();
  // 手機另有底部抽屜與浮動工具列 · phone: drawer and floating toolbar too
  ['g-hud', 'g-legStack', 'g-msPanel', 'g-infoCard', 'g-drawer', 'g-top', 'g-nav'].forEach(id => { const el = $(id); if (!el || el.offsetParent === null) return; const b = el.getBoundingClientRect(); if (b.width) uiRects.push([b.left - pr.left, b.top - pr.top, b.right - pr.left, b.bottom - pr.top]); });
  viewOffT = viewOffTarget();
  if (attrDock($('g-mapPane')) !== attrDocked) layAttr();       // 面板收起／展開、卡片開關時重排出處列 · re-lay the attribution when the panel folds or a card opens or closes
}
const underUi = q => uiRects.some(r => q.x > r[0] - 6 && q.x < r[2] + 6 && q.y > r[1] - 6 && q.y < r[3] + 6);
let PT_ORDER = null, layGen = 0;
const ptOrder = () => (PT_ORDER && PT_ORDER.length === PORTS.length) ? PT_ORDER : (PT_ORDER = PORTS.slice().sort((a, b) => ((a.status === 'operating') ? 0 : 1) - ((b.status === 'operating') ? 0 : 1) || (b.farms || []).length - (a.farms || []).length));
/* 港口跟著時間軸出現（與風場、事件一致）：啟用年份（since）與「服務過的風場」裡最早出現在地圖上的那一年取較早的；開發中的港口、
   兩者都查不到的在最新年份才出現（與年份不詳的風場、規劃中專案相同）。服務過的風場要等風場資料載入才查得到。選到的港口一律顯示。
   Ports follow the timeline like farms and events: from the earlier of `since` and the first year a farm they served is on the map;
   developing ports and ports with neither appear at the latest year. A selected port always shows. */
function portFrom(p) {
  if (p._from != null && p._fromF === farmsReady) return p._from;
  let y = Infinity;
  if (p.status !== 'developing') {
    if (p.since) y = p.since;
    if (farmsReady) (p.farms || []).forEach(n => { const f = farmNamed(n); if (f && !f.pipe && !f.yu && f.year) y = Math.min(y, f.year - BUILD); });
  }
  p._fromF = farmsReady;
  return (p._from = Math.min(y, Y1 - 0.02));
}
const portShown = p => p === focusPort || S.year >= portFrom(p);
function updatePorts(alt, cands) {
  if (!portsReady) return;
  const show = S.ports && S.view !== 'bars' && !TOUR, far = alt > 60, mid = !far && alt > MID_ALT;
  const scoped = S.region === 'WORLD' || S.region.startsWith('C:');
  // 數字圈開著時（clusOn）：併進數字圈的不畫，單獨一顆的照畫、不必再過格子 · with count bubbles on, merged ports are not drawn and single ones skip the grid
  const occ = clusOn ? null : far ? new Set() : mid ? midOcc : null, cell = far ? OCC : MID_OCC;
  for (const p of ptOrder()) {
    let vis = show && portShown(p) && (scoped ? inScope(p.iso) : (p.iso === S.region || alt < 25 || p === focusPort));
    if (vis && clusOn && p._cl && (!p._cl.vis || (p._cl.host || p._cl).dn > 1)) vis = false;
    if (vis) {
      tmpW.copy(p._pos).applyMatrix4(surfaceRoot.matrixWorld);
      vis = facing(tmpW);
      if (vis) {
        const q = project(tmpW);
        vis = q.z <= 1 && q.x > -12 && q.x < W + 12 && q.y > -12 && q.y < H + 12 && (p === focusPort || !underUi(q));
        if (vis && occ && p !== focusPort) { const k = ((q.x / cell) | 0) + ',' + ((q.y / cell) | 0); if (occ.has(k)) vis = false; else occ.add(k); }
        if (vis) {
          p._el.style.transform = 'translate(' + (q.x | 0) + 'px,' + (q.y | 0) + 'px) translate(-50%,-50%)'; p._qx = q.x; p._qy = q.y;
          // 名稱：拉近時排在風場前面；國家視角只寫範圍內的港口、排在大風場後面（約 100 MW 以上的風場先寫）
          // names: before farms when zoomed in; in the country view only ports of the selected country, after the big farms
          if ((!far && !(mid && !scoped && p.iso !== S.region)) || p === focusPort) cands.push({ cat: 'p', pri: p === focusPort ? 2e9 : mid ? 60 + p.roles.length * 10 : 5e7 + p.roles.length * 1e5, pos: tmpW.clone(), dy: mid && p !== focusPort ? 8 : 12,
            name: '⚓ ' + pname(p), val: portRoles(p, 2), cls: 'port' + (p === focusPort ? ' focus' : ''), key: 'p' + p.id });
        }
      }
    }
    if (p._vis !== vis) { p._vis = vis; p._el.style.display = vis ? '' : 'none'; }
    const small = far && p !== focusPort; if (p._far !== small) { p._far = small; p._el.classList.toggle('far', small); }
    const md = mid && p !== focusPort; if (p._mid !== md) { p._mid = md; p._el.classList.toggle('mid', md); }
    const sel = p === focusPort; if (p._sel !== sel) { p._sel = sel; p._el.classList.toggle('sel', sel); }
  }
}
function togglePorts(on) {
  S.ports = on != null ? on : !S.ports; WW.store.set('ww_globe_ports', S.ports ? '1' : '0');
  const b = $('g-btnPorts'); b.classList.toggle('active', S.ports); b.setAttribute('aria-pressed', S.ports ? 'true' : 'false');
}
const portItem = p => ({ kind: 'port', p, name: p.name, zh: p.zh, lat: p.lat, lon: p.lon, iso: p.iso, year: p.since || null });
function selectPort(p) {
  setPlaying(false); if (TOUR) tourEnd(false);
  if (!S.ports) togglePorts(true);
  if (byIso[p.iso] && S.region !== p.iso) setRegion(p.iso, true);
  focusFarm = null; focusPort = p; focusEvent = null;
  flyToLonLat(p.lon, p.lat, 1.3);
  renderCard(portItem(p));
  syncURL();
}
/* 港口 → 服務過的風場：選取港口時從碼頭畫弧線到每座對得到資料的風場（弧高依距離；球面與平面都重畫）。
   弧線掛在 surfaceRoot 底下，跟著放大與投影切換；港口取消選取或港口層關閉時移除 */
let portArcs = null, portArcsKey = '';
function updatePortArcs() {
  const p = focusPort && S.ports && S.view !== 'bars' && farmsReady ? focusPort : null;
  const key = p ? [p.id, S.modeT.toFixed(3), lang].join('|') : '';
  if (key === portArcsKey) return; portArcsKey = key;
  if (portArcs) { surfaceRoot.remove(portArcs); portArcs.geometry.dispose(); portArcs.material.dispose(); portArcs = null; }
  if (!p) return;
  const farms = (p.farms || []).map(farmNamed).filter(Boolean); if (!farms.length) return;
  const pts = [], a = new THREE.Vector3(), N = 28;
  farms.forEach(f => {
    const dLon = f.lon - p.lon, dLat = f.lat - p.lat, dist = Math.sqrt(dLon * dLon * Math.cos(p.lat * D2R) ** 2 + dLat * dLat);   // 度
    const hMax = clamp(dist * 0.12, 0.02, 0.8);
    for (let i = 0; i <= N; i++) {
      const t = i / N; posAt(p.lon + dLon * t, p.lat + dLat * t, Math.sin(t * Math.PI) * hMax, a);
      if (i > 0 && i < N) pts.push(a.x, a.y, a.z);                 // 每個中間點出現兩次（線段的終點與下一段起點）
      pts.push(a.x, a.y, a.z);
    }
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  portArcs = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: DATA_PAL[GT].ARC, transparent: true, opacity: 0.85 }));
  portArcs.renderOrder = 5; surfaceRoot.add(portArcs);
}
let farmByName = null;
function farmNamed(n) {
  if (!farmsReady) return null;
  if (!farmByName) { farmByName = new Map(); D.farms.forEach(f => farmByName.set(f.name, f)); }
  return farmByName.get(n) || null;
}
/* ================= 海上的船（示意） · vessels at sea (illustrative) =================
   使用者 2026-11-16 決定：地球儀拉近時，在離岸風場畫示意的船，增加趣味；不是即時船位（AIS 需要金鑰，暫不做），圖例一律寫明。
   規則（只用本站已有的資料，不臆造船名或作業內容）：
   - 興建中（時間軸在該場的建造期內、分期還沒全部併網，或「規劃中」裡狀態為興建中）：固定式畫一艘自升式安裝船，浮動式畫拖船；
     ports.json 裡有出處把該場列在某個組裝出港（或浮動式組裝）港口時，另有運輸駁船（浮動式為拖著浮台的拖船）往返該港。
   - 營運中：CTV 往返 ports.json 列該場為「服務過的風場」的運維港（取最近的一個；沒有就在場內巡航），400 MW 以上而運維港遠於 40 km 或不詳的另畫一艘 SOV。
   - 航線是港口到風場的直線；中段穿過陸地（Natural Earth 國界）的不畫往返，改在場內。大小依風場符號（或近看的風機）放大，不是實際比例。
   Vessels are drawn only from data the site already has; they are illustrative, never live positions, and the legend says so. */
S.ships = WW.store.get('ww_globe_ships', '1') === '1';
const SHIP_LEN = { ctv: 0.32, sov: 0.62, jack: 0.72, feeder: 0.55, tow: 0.55, tug: 0.3 }, SHIP_LEN_CL = { ctv: 0.7, sov: 1.1, jack: 1.1, feeder: 1.0, tow: 1.0, tug: 0.6 };
const SHIP_ALT_G = 24, SHIP_ALT_F = 40, SHIP_FARMS = 12, SHIP_SOV_MW = 400, SHIP_SOV_KM = 40;
let shipModels = null, shipPlanT = 0, shipPlanKey = '', shipsShown = 0, shipPortIdx = null, shipPortN = -1;
const SHIPS = new Map();                                            // key → { f, kind, g, route, phase, ... }
const shipRouteOk = new Map();
function toggleShips(on) {
  S.ships = LITE ? false : on != null ? on : !S.ships; WW.store.set('ww_globe_ships', S.ships ? '1' : '0');
  const b = $('g-btnShips'); if (b) { b.classList.toggle('active', S.ships); b.setAttribute('aria-pressed', S.ships ? 'true' : 'false'); }
  shipPlanKey = ''; if (typeof syncLayerMenu === 'function' && D.farms) syncLayerMenu();
}
/* 船的模型：船首朝 +z、長度約 1、原點在水線中央 · bow towards +z, length about 1, origin at the waterline */
function buildShipModels() {
  const mat = c => new THREE.MeshPhongMaterial({ color: c, shininess: 20 });
  const M = { orange: mat(0xf28c28), white: mat(0xf4f6f8), glass: mat(0x1d2a3a), navy: mat(0x1f4e79), yellow: mat(0xf2c230), grey: mat(0x6b7785), red: mat(0xc8372d), steel: mat(0x9aa3ad), hullW: mat(0xdfe4ea) };
  const box = (w, h, d, m, x, y, z, ry) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x || 0, y || 0, z || 0); if (ry) o.rotation.y = ry; return o; };
  const cyl = (r, h, m, x, y, z, seg) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 10), m); o.position.set(x || 0, y || 0, z || 0); return o; };
  const grp = (...a) => { const g = new THREE.Group(); a.forEach(o => g.add(o)); return g; };
  const tug = () => grp(box(0.16, 0.08, 0.26, M.red, 0, 0.04, 0), box(0.113, 0.08, 0.113, M.red, 0, 0.04, 0.13, Math.PI / 4), box(0.11, 0.08, 0.1, M.white, 0, 0.12, 0.02), box(0.112, 0.025, 0.102, M.glass, 0, 0.14, 0.02));
  const floater = () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; g.add(cyl(0.06, 0.16, M.yellow, Math.sin(a) * 0.2, 0.06, Math.cos(a) * 0.2, 12)); const b = box(0.03, 0.03, 0.35, M.yellow, Math.sin(a + Math.PI / 3) * 0.1, 0.0, Math.cos(a + Math.PI / 3) * 0.1); b.rotation.y = a + Math.PI / 3 + Math.PI / 2; g.add(b); } return g; };
  const ctv = grp(box(0.09, 0.08, 1, M.orange, -0.13, 0.03, 0), box(0.09, 0.08, 1, M.orange, 0.13, 0.03, 0), box(0.36, 0.03, 0.72, M.white, 0, 0.085, -0.06),
    box(0.26, 0.12, 0.3, M.white, 0, 0.16, 0.14), box(0.265, 0.04, 0.305, M.glass, 0, 0.19, 0.14), box(0.34, 0.06, 0.06, M.grey, 0, 0.07, 0.52));
  const sov = grp(box(0.2, 0.1, 0.82, M.hullW, 0, 0.04, -0.02), box(0.141, 0.1, 0.141, M.hullW, 0, 0.04, 0.4, Math.PI / 4), box(0.204, 0.03, 0.84, M.navy, 0, 0.0, -0.02),
    box(0.18, 0.16, 0.26, M.white, 0, 0.17, 0.22), box(0.182, 0.035, 0.12, M.glass, 0, 0.23, 0.3), cyl(0.085, 0.012, M.hullW, 0, 0.256, 0.2, 16),
    (() => { const o = box(0.025, 0.025, 0.26, M.orange, 0.09, 0.15, -0.12); o.rotation.x = -0.18; return o; })(), cyl(0.02, 0.1, M.orange, 0.09, 0.13, -0.24));
  const jack = (() => { const g = grp(box(0.46, 0.08, 1, M.hullW, 0, 0.16, 0), box(0.4, 0.012, 0.9, M.grey, 0, 0.205, 0));
    [[-0.19, -0.42], [0.19, -0.42], [-0.19, 0.42], [0.19, 0.42]].forEach(([x, z]) => g.add(cyl(0.032, 0.72, M.yellow, x, 0.3, z, 8)));
    g.add(box(0.16, 0.12, 0.16, M.white, 0, 0.27, 0.36), cyl(0.05, 0.1, M.red, 0.12, 0.25, -0.3));
    const boom = box(0.035, 0.035, 0.75, M.red, 0.12, 0.47, 0.02); boom.rotation.x = -0.62; g.add(boom);
    for (let i = 0; i < 3; i++) { const pile = cyl(0.04, 0.42, M.yellow, -0.1 + i * 0.09, 0.24, -0.1, 10); pile.rotation.x = Math.PI / 2; g.add(pile); }
    return g; })();
  const feeder = (() => { const g = grp(box(0.3, 0.06, 0.62, M.grey, 0, 0.03, -0.18));
    for (let i = 0; i < 2; i++) { const t = cyl(0.045, 0.5, M.white, -0.07 + i * 0.14, 0.11, -0.18, 10); t.rotation.x = Math.PI / 2; g.add(t); }
    const tg = tug(); tg.position.z = 0.36; g.add(tg); g.add(box(0.008, 0.008, 0.14, M.steel, 0, 0.05, 0.17)); return g; })();
  const tow = (() => { const g = new THREE.Group(); const tg = tug(); tg.position.z = 0.36; g.add(tg); const fl = floater(); fl.position.z = -0.12; fl.name = 'cargo'; g.add(fl); g.add(box(0.008, 0.008, 0.2, M.steel, 0, 0.05, 0.14)); return g; })();
  const tugM = (() => { const g = tug(); g.scale.setScalar(1.4); return grp(g); })();
  return { ctv, sov, jack, feeder, tow, tug: tugM };
}
function shipPorts() {                                              // 風場名稱 → 運維港、組裝港（只取有出處列出該場的港口）
  if (shipPortIdx && shipPortN === PORTS.length) return shipPortIdx;
  shipPortN = PORTS.length; shipPortIdx = new Map();
  PORTS.forEach(p => {
    if (p.status === 'developing') return;
    const om = p.roles.includes('om') && p.status !== 'former', mar = p.roles.includes('marshalling') || p.roles.includes('floating');
    (p.farms || []).forEach(n => {
      if (!shipPortIdx.has(n)) shipPortIdx.set(n, { om: [], mar: [] });
      const e = shipPortIdx.get(n); if (om) e.om.push(p); if (mar) e.mar.push(p);
    });
  });
  return shipPortIdx;
}
const shipKm = (lon1, lat1, lon2, lat2) => { const x = (lon2 - lon1) * 111.32 * Math.cos((lat1 + lat2) / 2 * D2R), y = (lat2 - lat1) * 110.574; return Math.hypot(x, y); };
function nearestPort(list, f) { let best = null, bd = Infinity; list.forEach(p => { if (p.since && S.year < p.since) return; const d = shipKm(p.lon, p.lat, f.lon, f.lat); if (d < bd) { bd = d; best = p; } }); return best ? { p: best, km: bd } : null; }
function routeOk(p, f) {                                            // 直線航線的中段（10%–90%）不能落在陸地上 · the middle of the route must stay at sea
  const k = p.id + '|' + f.name; if (shipRouteOk.has(k)) return shipRouteOk.get(k);
  let ok = true; for (let i = 1; i < 12 && ok; i++) { const t = 0.1 + 0.8 * i / 12; if (countryAt(p.lon + (f.lon - p.lon) * t, p.lat + (f.lat - p.lat) * t)) ok = false; }
  shipRouteOk.set(k, ok); return ok;
}
function shipBuilding(f) {
  if (f.pipe) return f.st === 1;
  if (f.yu) return false;
  if (f.ph && f.ph.length > 1 && farmMwAt(f, S.year) < f.mw - 1e-6) return true;
  return fAge(f) < BUILD;
}
function shipNeeds(f) {                                             // 這座風場要畫哪些船 · the vessels a farm gets
  const ix = shipPorts().get(f.name) || { om: [], mar: [] }, out = [], fl = f.type === 'floating';
  if (f.pipe && f.st !== 1) return out;                                // 前期開發與已宣布：還沒有船 · not yet any vessels
  if (shipBuilding(f)) {
    out.push({ kind: fl ? 'tug' : 'jack', mode: 'park' });
    const mp = nearestPort(ix.mar, f);
    if (mp && mp.km < 900 && routeOk(mp.p, f)) out.push({ kind: fl ? 'tow' : 'feeder', mode: 'route', port: mp.p, km: mp.km });
    else if (fl) out.push({ kind: 'tug', mode: 'loop' });
    return out;
  }
  const op = nearestPort(ix.om, f), routed = op && op.km < 250 && routeOk(op.p, f);
  const n = clamp(Math.round(f.mw / 350), 1, 3);
  for (let i = 0; i < n; i++) out.push(routed ? { kind: 'ctv', mode: 'route', port: op.p, km: op.km } : { kind: 'ctv', mode: 'loop' });
  if (f.mw >= SHIP_SOV_MW && (!op || op.km > SHIP_SOV_KM)) out.push({ kind: 'sov', mode: 'loop' });
  return out;
}
function farmRadiusKm(f) { const tb = tbOf(f), sp = turbSpec(f); if (!tb) return sp.extent / 2; let r = 0; tbKm(tb).forEach(([e, n]) => { r = Math.max(r, Math.hypot(e, n)); }); return Math.max(0.4, r); }
function planShips(now, alt) {
  const on = S.ships && !LITE && renderer && farmsReady && S.view !== 'bars' && !modeAnim && alt < (S.mode === 'globe' ? SHIP_ALT_G : SHIP_ALT_F);
  const fc = on ? focusLonLat() : { lon: 0, lat: 0 };
  const key = on ? [S.region, S.pipe, S.layer, Math.floor(S.year * 4), fsRev, PORTS.length, (fc.lon / Math.max(0.5, alt * 0.25)).toFixed(0), (fc.lat / Math.max(0.5, alt * 0.25)).toFixed(0), Math.round(Math.log2(alt) * 2)].join('|') : 'off';
  if (key === shipPlanKey) return; shipPlanKey = key;
  const want = new Map();
  if (on) {
    const cosl = Math.max(0.2, Math.cos(fc.lat * D2R)), rad = clamp(alt * (S.mode === 'globe' ? 0.9 : 0.55), 1.2, 22), fsOn = fsActive(), cands = [];
    const camN = S.mode === 'globe' ? vcam.position.clone().normalize() : null;
    for (const f of D.farms) {
      if (f.type === 'onshore' || f.mw < 10 || f.pseudo || !farmActive(f, S.year) || !showFarm(f) || isAgg(f)) continue;
      if (fsOn && (!inScope(f.iso) || !fsMatch(f))) continue;
      const dl = f.lat - fc.lat, dn = (f.lon - fc.lon) * cosl, d = Math.sqrt(dl * dl + dn * dn);
      if (d > rad) continue;
      if (camN && globePos(f.lon, f.lat, 0, _shV).normalize().dot(camN) < 0.25) continue;
      cands.push([d - (f === focusFarm ? 1e3 : 0), f]);
    }
    cands.sort((a, b) => a[0] - b[0]);
    cands.slice(0, SHIP_FARMS).forEach(([, f]) => shipNeeds(f).forEach((v, i) => want.set(f.name + '#' + i + v.kind + v.mode, Object.assign(v, { f }))));
  }
  SHIPS.forEach((v, k) => { if (!want.has(k)) { shipRoot.remove(v.g); SHIPS.delete(k); } });
  if (want.size && !shipModels) shipModels = buildShipModels();
  want.forEach((v, k) => {
    if (SHIPS.has(k)) return;
    const rnd = seeded(k);
    v.g = shipModels[v.kind].clone(); v.g.visible = false; shipRoot.add(v.g);
    v.rKm = farmRadiusKm(v.f); v.phase = rnd() * 1000; v.ang0 = rnd() * Math.PI * 2; v.spot = [rnd(), rnd()];
    v.cargo = v.g.getObjectByName('cargo') || null;
    SHIPS.set(k, v);
  });
}
const _shV = new THREE.Vector3(), _shQ = new THREE.Quaternion(), _shY = new THREE.Quaternion();
/* 一艘船此刻的位置（相對風場中心的東、北公里數，或港口端的經緯度）與航向 · where a vessel is now */
function shipState(v, t) {
  const f = v.f, c = clusterLL(f), r = v.rKm;
  const inFarm = (a, rr) => [Math.cos(a) * rr, Math.sin(a) * rr];
  if (v.mode === 'park') {                                          // 安裝船：在場內一個機位停 40 秒，再慢慢移到下一個 · jack-up: 40 s on a spot, then moves
    const per = 52, k = Math.floor((t + v.phase) / per), u = ((t + v.phase) % per) / per;
    const sp = i => { const rr = seeded(f.name + i); return inFarm(rr() * 6.283, r * (0.25 + 0.6 * rr())); };
    const a = sp(k), b = sp(k + 1), m = u < 0.8 ? 0 : (u - 0.8) / 0.2, e = m * m * (3 - 2 * m);
    return { e: a[0] + (b[0] - a[0]) * e, n: a[1] + (b[1] - a[1]) * e, hd: Math.atan2(b[0] - a[0], b[1] - a[1]), c, vis: 1 };
  }
  if (v.mode === 'loop') {                                          // 場內巡航 · cruising inside the farm
    const w = v.kind === 'sov' ? 0.035 : 0.09, a = v.ang0 + (t + v.phase) * w, rr = r * (v.kind === 'sov' ? 0.55 : 0.75) * (0.85 + 0.15 * Math.sin(a * 2.3));
    const p = inFarm(a, rr);
    return { e: p[0], n: p[1], hd: Math.atan2(-Math.sin(a), Math.cos(a)), c, vis: 1 };
  }
  // 往返港口：出港 → 進場 → 停在機位旁 → 出場 → 回港 → 在港停靠 · port → farm → turbine → farm edge → port → berth
  const p = v.port, km = Math.max(1, v.km), tr = clamp(km / 4, 5, 26), tin = 3.5, dw = v.kind === 'ctv' ? 7 : 10, dp = 5;
  const per = tr * 2 + tin * 2 + dw + dp, u = (t + v.phase) % per;
  const en = { e: (p.lon - c.lon) * 111.32 * Math.cos(c.lat * D2R), n: (p.lat - c.lat) * 110.574 }, L = Math.hypot(en.e, en.n) || 1;
  const edge = [en.e / L * r * 0.95, en.n / L * r * 0.95], spot = inFarm(v.spot[0] * 6.283, r * (0.2 + 0.6 * v.spot[1]));
  const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], ease = k => k * k * (3 - 2 * k);
  const port = [en.e, en.n];
  let pos, from, to, vis = 1, cargo = true;
  if (u < tr) { const k = ease(u / tr); from = port; to = edge; pos = lerp2(port, edge, k); vis = clamp(k / 0.08, 0, 1); }
  else if (u < tr + tin) { const k = ease((u - tr) / tin); from = edge; to = spot; pos = lerp2(edge, spot, k); }
  else if (u < tr + tin + dw) { from = edge; to = spot; pos = spot; cargo = false; }
  else if (u < tr + tin * 2 + dw) { const k = ease((u - tr - tin - dw) / tin); from = spot; to = edge; pos = lerp2(spot, edge, k); cargo = false; }
  else if (u < tr * 2 + tin * 2 + dw) { const k = ease((u - tr * 2 - tin * 2 - dw) / tr) ; from = edge; to = port; pos = lerp2(edge, port, k); vis = clamp((1 - k) / 0.08, 0, 1); cargo = false; }
  else { from = edge; to = port; pos = port; vis = 0; }
  return { e: pos[0], n: pos[1], hd: Math.atan2(to[0] - from[0], to[1] - from[1]), c, vis, cargo };
}
function updateShips(now, dt, alt, farmScale) {
  if (!shipRoot) return;
  if (now - shipPlanT > 500) { shipPlanT = now; planShips(now, alt); }
  let shown = 0; const t = now / 1000;
  SHIPS.forEach(v => {
    const st = shipState(v, t), f = v.f;
    // 大小不是實際比例：近看時以風機高度為準、小船放大到看得見；其他風場依其風場符號 · not to scale: relative to the close-up turbines (small craft enlarged to stay visible) or to the farm symbol
    const cg = clusters.get(f), len = cg ? cg.userData.h * SHIP_LEN_CL[v.kind] : fHeight(farmMwAt(f, S.year) || f.mw) * farmScale * 0.55 * SHIP_LEN[v.kind];
    if (st.vis <= 0.01 || len < 1e-5) { v.g.visible = false; return; }
    const lat = st.c.lat + st.n / 110.574, lon = st.c.lon + st.e / (111.32 * Math.max(0.2, Math.cos(st.c.lat * D2R)));
    const en = localEN(lon, lat), vx = Math.sin(st.hd) * en.e[0] + Math.cos(st.hd) * en.n[0], vz = Math.sin(st.hd) * en.e[1] + Math.cos(st.hd) * en.n[1];
    posAt(lon, lat, 0, v.g.position); quatAt(lon, lat, _shQ); _shY.setFromAxisAngle(UP, Math.atan2(vx, vz)); v.g.quaternion.copy(_shQ).multiply(_shY);
    v.g.scale.setScalar(len * st.vis); v.g.visible = true; if (v.cargo) v.cargo.visible = st.cargo !== false; shown++;
  });
  shipsShown = shown;
}
/* 圖例只留一行但書（示意、不是即時船位、大小不按比例），規則說明點開才顯示，瀏覽器記住 · one caveat line; the rules open on demand */
let shipLegOpen = WW.store.get('ww_globe_shipleg', '0') === '1';
function renderShipLegend() {
  const lg = $('g-shipLegend'); if (!lg) return;
  const show = shipsShown > 0 && S.ships && S.view !== 'bars';
  if (lg.hidden === !show && lg._lang === lang) return;
  lg.hidden = !show; lg._lang = lang;
  if (show) lg.innerHTML = '<button type="button" class="slt" aria-expanded="' + shipLegOpen + '" aria-controls="g-shipLegB"><b>' + esc(T('shipLegT')) + '</b><i class="gcar"></i></button>' +
    '<span id="g-shipLegB"' + (shipLegOpen ? '' : ' hidden') + '>' + esc(T('shipLegB')) + '</span>';
  lg.onclick = e => { if (!e.target.closest('.slt')) return; shipLegOpen = !shipLegOpen; WW.store.set('ww_globe_shipleg', shipLegOpen ? '1' : '0'); lg._lang = null; renderShipLegend(); };
}
const portStatusTag = p => p.status === 'developing' ? '<span class="gtag p2">' + esc(T('portDev')) + '</span>' : p.status === 'former' ? '<span class="gtag ret">' + esc(T('portOld')) + '</span>' : '';
const portRowHTML = p => '<button type="button" class="msItem port' + (p.status === 'developing' ? ' pipe' : p.status === 'former' ? ' gone' : '') + '" data-port="' + esc(p.id) + '"><span class="y">⚓</span><span class="n">' + esc(pname(p)) + '</span>' +
  '<span class="t">' + (byIso[p.iso] ? esc(cname(byIso[p.iso])) + ' · ' : '') + portStatusTag(p) + esc(portRoles(p)) + '</span></button>';
/* 「港口」分頁：範圍內的港口，可搜尋、依角色篩選 */
function renderPortList() {
  if (panelTab !== 'ports') return;
  const box = $('g-portList');
  if (!portsReady) { box.innerHTML = '<div class="gnote">' + T('farmsLoading') + '</div>'; portRendered = ''; return; }
  box.innerHTML = '<div class="fsx"><input type="search" id="g-pq" placeholder="' + esc(T('fsPh')) + '" aria-label="' + esc(T('portsTab')) + '" value="' + esc(PT_UI.q) + '" autocomplete="off">' +
    '<div class="gchips" role="group">' + [''].concat(PORT_ROLES).map(r => '<button type="button" data-r="' + r + '" aria-pressed="' + (PT_UI.role === r) + '"' + (PT_UI.role === r ? ' class="active"' : '') + '>' + esc(r ? T('role')[r] : T('fAll')) + '</button>').join('') + '</div></div><div class="pres"></div>';
  const q = box.querySelector('#g-pq');
  q.oninput = () => { PT_UI.q = q.value.trim(); renderPortResults(); };
  box.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { PT_UI.role = b.dataset.r; box.querySelectorAll('[data-r]').forEach(x => { const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); renderPortResults(); });
  renderPortResults();
}
function renderPortResults() {
  const box = $('g-portList').querySelector('.pres'); if (!box) return;
  const toks = fold(PT_UI.q).split(/\s+/).filter(Boolean);
  const list = PORTS.filter(p => inScope(p.iso) && (!PT_UI.role || p.roles.includes(PT_UI.role)) && (!toks.length || portMatch(p, toks)));
  const co = new Intl.Collator(lang === 'zh' ? 'zh-Hant-TW' : 'en');
  list.sort((a, b) => co.compare(byIso[a.iso] ? cname(byIso[a.iso]) : a.iso, byIso[b.iso] ? cname(byIso[b.iso]) : b.iso) || co.compare(pname(a), pname(b)));
  box.innerHTML = '<div class="gnote">' + esc(T('portsHead')(list.length)) + ' · ' + esc(T('fsScope')(S.region === 'WORLD' ? L('全球', 'worldwide') : scopeName())) + '<br>' + esc(T('portNote')) + ' ' + esc(T('clusNote')) + '</div>' +
    (list.length ? list.map(portRowHTML).join('') : '<div class="gnote">' + esc(T('portNone')) + '</div>');
  box.querySelectorAll('[data-port]').forEach(b => b.onclick = () => { const p = PORTS.find(x => x.id === b.dataset.port); if (p) { navSet('ports', list, p); selectPort(p); } });
}
/* ================= 重大事件與事故（data/global/events.json，tools/build_events.py 自 2026-09 人工查證的 CSV 產生；每筆附一手來源） =================
   地圖上以 DOM 標記標示：時間軸到達事件年份才出現（2026 年的在最新年份顯示）；沒有座標但對得到風場的用風場位置；「事件」分頁可搜尋、依類型篩選；
   點選開事件卡（摘要、容量口徑、傷亡、出處、照片頁面與權利狀態、相關風場）。風場卡片也列出該場的相關事件。 */
let EVENTS = [], eventsReady = false, focusEvent = null, pendingEvent = null, evRendered = '';
const EV_UI = { q: '', cat: '' };
const EV_CATS = ['ms', 'inc', 'pol'];
const EV_ICON = { ms: '✦', inc: '!', pol: '§' };
S.events = WW.store.get('ww_globe_events', '1') === '1';
const evL = a => Array.isArray(a) ? (lang === 'zh' ? (a[0] || a[1]) : (a[1] || a[0])) : (a || '');
const evTitle = e => evL(e.title);
// 日期只到月或年的事件：date 本身就只寫到月（2026-02）或年（1986）；清單、搜尋結果與地圖標籤直接用 date，卡片與滑鼠提示另外寫明精度
const evDate = e => e.date + (e.prec !== 'd' && T('evDatePrec')[e.prec] ? T('evDatePrec')[e.prec] : '');
const evShown = e => e.year <= Math.floor(S.year) || (e.year > Y1 && S.year >= Y1 - 0.02);   // 時間軸只到 Y1：之後的事件在最新年份顯示
function evHay(e) {
  if (e._hay) return e._hay;
  const c = byIso[e.iso];
  return (e._hay = fold([e.id, e.title[0], e.title[1], e.project[0], e.project[1], e.area[0], e.area[1], e.sub[0], e.sub[1], e.owner, e.turbine, e.org && e.org[0], e.org && e.org[1], c && c.name, c && c.zh, e.iso, ...(e.farms || [])].filter(Boolean).join(' | ')));
}
function evPos(e) {                            // 事件座標；沒有的用第一個對得到的風場（風場資料載入後才有）
  if (e.lat != null && e.lon != null) return { lat: e.lat, lon: e.lon, byFarm: false };
  for (const n of e.farms || []) { const f = farmNamed(n); if (f) return { lat: f.lat0 != null ? f.lat0 : f.lat, lon: f.lon0 != null ? f.lon0 : f.lon, byFarm: true }; }
  return null;
}
function loadEvents() {
  return WW.getJSON(WW.DATA.events).then(j => {
    const box = $('g-events');
    EVENTS = (j.events || []).filter(e => e.id && e.year && EV_CATS.includes(e.cat));
    D.eventsMeta = j.meta || null;
    EVENTS.forEach(e => {
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1;          // 鍵盤改用「事件」分頁的清單
      b.className = 'emk ' + e.cat; b.textContent = EV_ICON[e.cat]; b.style.display = 'none';
      // 疊在一起的記號：先拉近讓它們分開；已經很近（同一點）就選這一筆，其他的在「事件」分頁 · a stack zooms in first; once close (same point) it selects
      b.onclick = ev => { ev.stopPropagation(); const p = e._p || evPos(e), a = curAlt(); if (e._stkShown && p && a > 2.5) flyToLonLat(p.lon, p.lat, Math.max(1.2, a / 3)); else selectEvent(e); };
      b.onmouseenter = ev => { hoverEvent = e; showTip(ev, tipEvent(e) + (e._stkShown ? '<div class="tnote">' + esc(T('evStack')(e._stkShown)) + '</div>' : ''), $('g-mapPane')); };
      b.onmousemove = ev => moveTip(ev, $('g-mapPane'));
      b.onmouseleave = hideTip;
      e._el = b; e._vis = false; box.appendChild(b);
    });
    EVENTS.forEach((e, i) => { e._ci = 4096 + i; e._ck = e.cat === 'inc' ? 1 : e.cat === 'ms' ? 2 : 3; });
    eventsReady = true; layoutEvents();
    if (panelTab === 'events') renderEventList(true);
    if (cardItem && cardItem.kind === 'farm') renderCard(cardItem);          // 風場卡片比事件資料先開：補上相關事件
    if (pendingEvent) { const id = pendingEvent; pendingEvent = null; const e = EVENTS.find(x => x.id === id); if (e) selectEvent(e); }
  }).catch(e => { console.error(e); });
}
function layoutEvents() { EVENTS.forEach(e => { const p = evPos(e); e._p = p; e._pos = p ? posAt(p.lon, p.lat, 0, e._pos || undefined) : null; }); layGen++; }
function tipEvent(e) {
  return '<b>' + esc(EV_ICON[e.cat] + ' ' + evTitle(e)) + '</b><br>' + esc(evDate(e)) + ' · ' + esc(T('evCat')[e.cat]) + ' · ' + esc(evL(e.sub)) +
    '<br><span style="color:var(--ink-2)">' + esc(evL(e.project)) + '</span><div class="hint2">' + T('clickMore') + '</div>';
}
/* 每一格：標記跟著地球轉；背面、畫面外或時間軸還沒到就藏起來。全球視角縮成小點，拉近、剛發生或被選取時才有圖示與標籤 */
let EV_ORDER = null;
const evOrder = () => (EV_ORDER && EV_ORDER.length === EVENTS.length) ? EV_ORDER : (EV_ORDER = EVENTS.slice().sort((a, b) => (a.pri - b.pri) || ((b.cat === 'inc') - (a.cat === 'inc')) || (b.year - a.year)));
const evRecent = e => S.playing && S.year - e.year < 1.5 && S.year < Y1 - 0.02;      // 播放時剛發生：標題會跳出來 · just reached while playing: its title pops up
const OCC = 22;                                                     // 全球視角的小點：同一格只留一個 · far dots: one per 22 px cell
const MID_ALT = 8, MID_OCC = 16, midOcc = new Set();   // 國家視角（鏡頭約 8–60）：港口與事件畫成可點的小點，兩層共用一個 16 px 格子、互不重疊 · country view: clickable dots sharing one grid
const STK = 34;                                                     // 拉近時兩個記號中心相距不到 34 px 就疊成一顆膠囊 · closer than 34 px when zoomed in: one pill
function updateEvents(alt, cands) {
  if (!eventsReady) return;
  const show = S.events && S.view !== 'bars' && !TOUR, far = alt > 60, mid = !far && alt > MID_ALT;
  const scoped = S.region === 'WORLD' || S.region.startsWith('C:');
  const occ = clusOn ? null : far ? new Set() : mid ? midOcc : null, cell = far ? OCC : MID_OCC, near = !far && !mid;
  const shown = [];               // 拉近時重疊的記號只畫一個，其餘數量標在角上 · overlapping markers (not far): draw one, badge the rest
  for (const e of evOrder()) {
    e._stk = 0;
    let vis = show && !!e._pos && evShown(e) && (scoped ? inScope(e.iso) : (e.iso === S.region || alt < 25 || e === focusEvent));
    if (vis && clusOn && e._cl && (!e._cl.vis || (e._cl.host || e._cl).dn > 1)) vis = false;
    if (vis) {
      tmpW.copy(e._pos).applyMatrix4(surfaceRoot.matrixWorld);
      vis = facing(tmpW);
      if (vis) {
        const q = project(tmpW);
        vis = q.z <= 1 && q.x > -12 && q.x < W + 12 && q.y > -12 && q.y < H + 12 && (e === focusEvent || !underUi(q));
        if (vis && occ && e !== focusEvent) { const k = ((q.x / cell) | 0) + ',' + ((q.y / cell) | 0); if (occ.has(k)) vis = false; else occ.add(k); }
        if (vis && near && e !== focusEvent) {
          const top = shown.find(o => Math.abs(o._qx - q.x) < STK && Math.abs(o._qy - q.y) < STK);
          if (top) { top._stk++; vis = false; }
        }
        if (vis && near) {
          // 拉近時蓋在港口記號上就往旁邊挪，兩個都點得到 · zoomed in: step aside from a port marker so both stay clickable
          const pt = portsReady && PORTS.find(o => o._vis && !o._far && !o._mid && Math.abs(o._qx - q.x) < 20 && Math.abs(o._qy - q.y) < 20);
          if (pt) q.x = pt._qx + (q.x >= pt._qx ? 22 : -22);
        }
        if (vis) {
          if (e !== focusEvent) shown.push(e);
          e._el.style.transform = 'translate(' + (q.x | 0) + 'px,' + (q.y | 0) + 'px) translate(-50%,-50%)'; e._qx = q.x; e._qy = q.y;
          // 地球上只畫記號：標題在選到、滑過或播放到那一年時才出現 · shapes only; the title appears when selected, hovered or just reached while playing
          if (e === focusEvent || e === hoverEvent || evRecent(e)) cands.push({ cat: 'e', pri: e === focusEvent ? 2e9 : e === hoverEvent ? 1.5e9 : 9e7 + (3 - e.pri) * 1e6 + (e.cat === 'inc' ? 5e5 : 0), pos: tmpW.clone(), dy: 12,
            name: EV_ICON[e.cat] + ' ' + evTitle(e), val: e.date + ' · ' + evL(e.project), cls: 'ev ' + e.cat + (e === focusEvent ? ' focus' : ''), key: 'e' + e.id });
        }
      }
    }
    if (e._vis !== vis) { e._vis = vis; e._el.style.display = vis ? '' : 'none'; }
    const small = far && e !== focusEvent; if (e._far !== small) { e._far = small; e._el.classList.toggle('far', small); }
    const md = mid && e !== focusEvent; if (e._mid !== md) { e._mid = md; e._el.classList.toggle('mid', md); }
    const sel = e === focusEvent; if (e._sel !== sel) { e._sel = sel; e._el.classList.toggle('sel', sel); }
  }
  for (const e of EVENTS) {
    const n = e._vis && !e._far && !e._mid ? e._stk : 0;
    if (e._stkShown !== n) { e._stkShown = n; e._el.classList.toggle('stk', n > 0); if (n) e._el.dataset.n = '+' + n; else delete e._el.dataset.n; }
  }
}
/* 洲與全世界視角的「數字圈」：鄰近的港口與事件合成一顆，圈上依種類分色、中間寫總數，點一下拉近分開（3.38 起；以前同一格只留一個小點，其餘的不畫也不說）。
   分組只看地理位置：把畫面中心約 40 px 換成地面距離（取 √2 的級距），依重要性排序後每個記號併進最近的一組、太遠就自成一組；不看畫面座標，
   所以地球自轉或拖曳時分組不變，縮放跨過一個級距才重分。靠近地球邊緣被壓在一起、畫面上會碰到的，當下併進先放的那一顆（數字照加），沒有記號會默默不見。
   國家視角（鏡頭 8–60）維持一顆顆小點與港口名稱；選取中的港口／事件與播放時剛發生的事件不併入。
   The count bubbles of continent and world views: nearby ports and events become one bubble, its ring split by kind and the total in the middle, and a click
   zooms in until they separate (since 3.38; before, each grid cell kept one dot and dropped the rest without saying so). Grouping is geographic: about 40 px at
   the view centre turned into a ground distance (in √2 steps); in order of importance each marker joins the nearest group or starts one. Screen positions play
   no part, so groups stay put while the globe turns or is dragged and change only across a zoom step. Near the limb, where groups are squeezed until they
   would touch, the later one is added to the one already placed for that frame (the number adds up), so no marker vanishes silently. Country views (camera
   8–60) keep single dots and port names; the selected port/event and events just reached while playing stay out. */
const CLUS_PX = 40, CLUS_MIN = 24, CLUS_GAP = 7;      // 分組距離（px）；圈上每一種至少 24°、段與段之間留 7° 的底色 · grouping distance; each kind gets at least 24° of the ring, with 7° of surface between segments
let clusOn = false, clusList = [], clusKey = '', clusShown = 0, clusHover = null;
const clusPool = [], clusR = n => n < 10 ? 10 : n < 30 ? 12 : 14;
function clusArcs(dk, dn) {                            // 圈上各段的起訖角度（度，從 12 點鐘順時針）· the ring's segments in degrees, clockwise from 12 o'clock
  const a = dk.map(v => v ? Math.max(CLUS_MIN, v / dn * 360) : 0), kinds = a.filter(Boolean).length;
  if (kinds < 2) return a.map((v, k) => v ? [k, 0, 360] : null).filter(Boolean);
  const over = a.reduce((t, v) => t + v, 0) - 360, room = a.reduce((t, v) => t + Math.max(0, v - CLUS_MIN), 0);
  let a0 = 0; const out = [];
  a.forEach((v, k) => { if (!v) return; const w = v - (over > 0 && room > 0 ? over * Math.max(0, v - CLUS_MIN) / room : 0); out.push([k, a0 + CLUS_GAP / 2, a0 + w - CLUS_GAP / 2]); a0 += w; });
  return out;
}
function tipClus(c) {
  const lab = [T('portTag'), T('evCat').inc, T('evCat').ms, T('evCat').pol];
  return '<b>' + esc(T('clusN')(c.dn)) + '</b><br>' + c.dk.map((v, k) => v ? '<span class="ckd"><i class="ck k' + k + '"></i>' + esc(lab[k]) + ' ' + v + '</span>' : '').filter(Boolean).join(' ') + '<div class="hint2">' + esc(T('clusHint')) + '</div>';
}
function clusEl(i) {
  while (clusPool.length <= i) {
    const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'cmk'; b.style.display = 'none';          // 鍵盤改用「港口」「事件」分頁的清單 · keyboard users have the Ports and Events lists
    b.onclick = ev => {
      ev.stopPropagation(); const c = b._c; if (!c) return;
      hideTip(); const ll = xyzToLonLat(c.pos), a = curAlt();
      // 拉近到這一組的範圍約占畫面四成；同一點的（同一座風場的幾筆事件）拉到最近，改由「+N」膠囊接手 · zoom until the group spans about 40% of the view; same-point groups go right in, where the "+N" pill takes over
      flyToLonLat(ll.lon, ll.lat, clamp(c.dn > c.n ? a / 1.8 : c.rad * 7, 1.3, a / 1.8));
    };
    b.onmouseenter = ev => { if (b._c) { clusHover = b; showTip(ev, tipClus(b._c), $('g-mapPane')); } };
    b.onmousemove = ev => moveTip(ev, $('g-mapPane'));
    b.onmouseleave = () => { clusHover = null; hideTip(); };
    $('g-clus').appendChild(b); clusPool.push(b);
  }
  return clusPool[i];
}
function clusTrim(n) {
  for (let i = n; i < clusShown; i++) { const b = clusPool[i]; b.style.display = 'none'; b._c = null; if (b === clusHover) { clusHover = null; hideTip(); } }
  clusShown = n;
}
function mergeDots(alt) {
  const far = alt > 60, scoped = S.region === 'WORLD' || S.region.startsWith('C:');
  const want = S.view !== 'bars' && !TOUR && (far || (alt > MID_ALT && scoped)), doP = want && S.ports && portsReady, doE = want && S.events && eventsReady;
  clusOn = doP || doE;
  if (!clusOn) {
    if (clusKey) { clusKey = ''; clusList = []; if (portsReady) PORTS.forEach(p => { p._cl = null; }); if (eventsReady) EVENTS.forEach(e => { e._cl = null; }); }
    clusTrim(0); return;
  }
  // 畫面中心每像素的地面長度 → 分組距離的平方（2 的整數次方，即距離取 √2 的級距）· ground length per pixel at the view centre → squared grouping distance (a power of two: √2 steps of distance)
  const st = Math.round(Math.log2(CLUS_PX * 2 * alt * Math.tan(camera.fov / 2 * D2R) / H) * 2), D2 = Math.pow(2, st);
  const el = []; let h = 7;
  if (doP) for (const p of ptOrder()) if (p !== focusPort && p._pos && portShown(p) && (scoped ? inScope(p.iso) : p.iso === S.region)) { el.push(p); h = (h * 31 + p._ci) | 0; }
  if (doE) for (const e of evOrder()) if (e !== focusEvent && e._pos && evShown(e) && !evRecent(e) && (scoped ? inScope(e.iso) : e.iso === S.region)) { el.push(e); h = (h * 31 + e._ci) | 0; }
  const key = st + '|' + layGen + '|' + el.length + '|' + h;
  if (key !== clusKey) {
    clusKey = key; clusList = [];
    if (portsReady) PORTS.forEach(p => { p._cl = null; }); if (eventsReady) EVENTS.forEach(e => { e._cl = null; });
    for (const o of el) {
      const P = o._pos; let best = null, bd = D2;
      for (const c of clusList) { const dx = P.x - c.sx, dy = P.y - c.sy, dz = P.z - c.sz, d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; best = c; } }
      if (!best) { best = { sx: P.x, sy: P.y, sz: P.z, pos: new THREE.Vector3(), n: 0, k: [0, 0, 0, 0], dk: [0, 0, 0, 0], m: [], rad: 0 }; clusList.push(best); }
      best.n++; best.k[o._ck]++; best.pos.add(P); best.m.push(o); o._cl = best;
    }
    for (const c of clusList) {
      c.pos.multiplyScalar(1 / c.n);
      if (S.modeT <= 0 && c.n > 1) c.pos.setLength(c.m[0]._pos.length());          // 球面上的重心在球裡面：拉回球面 · a centroid of points on the sphere lies inside it: back to the surface
      for (const o of c.m) c.rad = Math.max(c.rad, o._pos.distanceTo(c.pos));
    }
    clusList.sort((a, b) => b.n - a.n);
  }
  const placed = [];
  for (const c of clusList) {
    c.host = null; c.dn = 0; c.vis = false;
    tmpW.copy(c.pos).applyMatrix4(surfaceRoot.matrixWorld);
    if (!facing(tmpW)) continue;
    const q = project(tmpW);
    if (q.z > 1 || q.x < -12 || q.x > W + 12 || q.y < -12 || q.y > H + 12 || underUi(q)) continue;
    c.vis = true; c.qx = q.x; c.qy = q.y;
    const r = c.n > 1 ? clusR(c.n) : far ? 3 : 4.5;
    let host = null;
    for (const o of placed) { const rr = o.r + r + 2; if (Math.abs(o.qx - q.x) < rr && Math.abs(o.qy - q.y) < rr && Math.hypot(o.qx - q.x, o.qy - q.y) < rr) { host = o; break; } }
    if (host) { c.host = host; host.dn += c.n; for (let i = 0; i < 4; i++) host.dk[i] += c.k[i]; host.r = clusR(host.dn); }
    else { c.dn = c.n; for (let i = 0; i < 4; i++) c.dk[i] = c.k[i]; c.r = r; placed.push(c); }
  }
  let n = 0;
  for (const c of placed) {
    if (c.dn < 2) continue;
    const b = clusEl(n++), sig = c.dk.join(',');
    b._c = c; b.style.transform = 'translate(' + (c.qx | 0) + 'px,' + (c.qy | 0) + 'px) translate(-50%,-50%)';
    if (b._sig !== sig) {
      b._sig = sig; b.textContent = c.dn > 99 ? '99+' : c.dn; b.className = 'cmk ' + (c.dn < 10 ? 's' : c.dn < 30 ? 'm' : 'l') + (b._cov ? ' cov' : '');
      const S0 = 'var(--cgap)', stops = []; let at = 0;
      clusArcs(c.dk, c.dn).forEach(([k, a0, a1]) => { if (a0 > at) stops.push(S0 + ' ' + at.toFixed(1) + 'deg ' + a0.toFixed(1) + 'deg'); stops.push('var(--c' + k + ') ' + a0.toFixed(1) + 'deg ' + a1.toFixed(1) + 'deg'); at = a1; });
      if (at < 360) stops.push(S0 + ' ' + at.toFixed(1) + 'deg 360deg');
      b.style.setProperty('--cg', 'conic-gradient(' + stops.join(',') + ')');
    }
    if (b.style.display) b.style.display = '';
  }
  clusTrim(n);
}
function toggleEvents(on) {
  S.events = on != null ? on : !S.events; WW.store.set('ww_globe_events', S.events ? '1' : '0');
  const b = $('g-btnEvents'); b.classList.toggle('active', S.events); b.setAttribute('aria-pressed', S.events ? 'true' : 'false');
}
const eventItem = e => { const p = e._p || evPos(e); return { kind: 'event', e, name: e.title[1] || e.title[0], zh: e.title[0], lat: p ? p.lat : null, lon: p ? p.lon : null, byFarm: !!(p && p.byFarm), iso: e.iso, year: e.year }; };
/* 鏡頭飛到事件；對得到風場的把那座風場設為焦點（畫出全部風機） */
function evFocus(e, fly) {
  const p = e._p || (e._p = evPos(e));
  const f = (e.farms || []).map(farmNamed).find(Boolean) || null;
  focusFarm = f; focusPort = null; updateClusters(0, true);
  if (p && fly) flyToLonLat(p.lon, p.lat, f ? farmAlt(f) * 1.25 : 1.3);
  return p;
}
function selectEvent(e) {
  setPlaying(false); if (TOUR) tourEnd(false);
  if (!S.events) toggleEvents(true);
  if (!evShown(e)) { S.year = clamp(e.year + 0.5, Y0, Y1); syncYearUI(); }
  if (byIso[e.iso] && S.region !== e.iso) setRegion(e.iso, true);
  focusEvent = e; if (!evFocus(e, true)) flyToRegion(false);          // 沒有座標也對不到風場：至少飛到該國
  renderCard(eventItem(e));
  syncURL();
}
const evCatTag = e => '<span class="gtag ev ' + e.cat + '">' + esc(T('evCat')[e.cat]) + '</span>';
const evRowHTML = e => '<button type="button" class="msItem ev ' + e.cat + '" data-ev="' + esc(e.id) + '"><span class="y">' + esc(e.date) + '</span><span class="n">' + esc(evTitle(e)) + '</span>' +
  '<span class="t">' + evCatTag(e) + esc((byIso[e.iso] ? cname(byIso[e.iso]) + ' · ' : '') + evL(e.project) + (e.deaths ? ' · ' + T('evDeaths')(e.deaths) : '')) + '</span></button>';
const wireEvRows = root => root.querySelectorAll('[data-ev]').forEach(b => { b.onclick = () => { const e = EVENTS.find(x => x.id === b.dataset.ev); if (e) selectEvent(e); }; });
/* 「事件」分頁：範圍內、時間軸已到的事件，可搜尋、依類型篩選，最新的在上面 */
function renderEventList() {
  if (panelTab !== 'events') return;
  const box = $('g-evList');
  if (!eventsReady) { box.innerHTML = '<div class="gnote">' + T('farmsLoading') + '</div>'; evRendered = ''; return; }
  box.innerHTML = '<div class="fsx"><input type="search" id="g-eq" placeholder="' + esc(T('evPh')) + '" aria-label="' + esc(T('evTab')) + '" value="' + esc(EV_UI.q) + '" autocomplete="off">' +
    '<div class="gchips" role="group">' + [''].concat(EV_CATS).map(c => '<button type="button" data-c="' + c + '" aria-pressed="' + (EV_UI.cat === c) + '"' + (EV_UI.cat === c ? ' class="active"' : '') + '>' + esc(c ? T('evCat')[c] : T('fAll')) + '</button>').join('') + '</div></div><div class="eres"></div>';
  const q = box.querySelector('#g-eq');
  q.oninput = () => { EV_UI.q = q.value.trim(); renderEventResults(true); };
  box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { EV_UI.cat = b.dataset.c; box.querySelectorAll('[data-c]').forEach(x => { const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); renderEventResults(true); });
  evRendered = ''; renderEventResults(true);
}
function renderEventResults(force) {
  const box = $('g-evList').querySelector('.eres'); if (!box || !eventsReady) return;
  const toks = fold(EV_UI.q).split(/\s+/).filter(Boolean);
  const all = EVENTS.filter(e => inScope(e.iso) && (!EV_UI.cat || e.cat === EV_UI.cat) && (!toks.length || toks.every(t => evHay(e).includes(t))));
  const list = all.filter(evShown), later = all.length - list.length;
  const key = [S.region, EV_UI.cat, EV_UI.q, list.length, later, Math.floor(S.year), lang].join('|');
  if (!force && key === evRendered) return;
  evRendered = key;
  list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  box.innerHTML = '<div class="gnote">' + esc(T('evHead')(list.length)) + ' · ' + esc(T('fsScope')(S.region === 'WORLD' ? L('全球', 'worldwide') : scopeName())) +
    (later ? '<br>' + esc(T('evLater')(Math.floor(S.year), later)) + ' <button type="button" class="fslatest">' + esc(T('fsToLatest')) + '</button>' : '') + '<br>' + esc(T('evNote')) + ' ' + esc(T('clusNote')) + '</div>' +
    (list.length ? list.map(evRowHTML).join('') : '<div class="gnote">' + esc(T('evNone')) + (S.region !== 'WORLD' ? ' <button type="button" class="fsworld">' + esc(T('fsWorld')) + '</button>' : '') + '</div>');
  box.querySelectorAll('[data-ev]').forEach(b => { b.onclick = () => { const e = EVENTS.find(x => x.id === b.dataset.ev); if (e) { navSet('events', list, e); selectEvent(e); } }; });
  const ww = box.querySelector('.fsworld'); if (ww) ww.onclick = () => { closeCard(); setRegion('WORLD'); };
  const lt = box.querySelector('.fslatest'); if (lt) lt.onclick = () => { S.year = Y1; syncYearUI(); };
}
const eventsForFarm = f => eventsReady && f && !f.pseudo ? EVENTS.filter(e => e.farms && e.farms.includes(f.name)).sort((a, b) => (a.date < b.date ? 1 : -1)) : [];
/* 風場卡片裡的「相關事件」 */
function evFarmSection(f) {
  const evs = eventsForFarm(f); if (!evs.length) return '';
  return '<details class="frel evrel" data-k="fev"' + (WW.store.get('ww_card_fev', '1') === '1' ? ' open' : '') + '><summary>' + esc(T('evOfFarm')) + '<span class="cnt">' + evs.length + '</span></summary>' + evs.map(evRowHTML).join('') + '</details>';
}
/* 事件卡片的內容（摘要之外的部分）：傷亡、各項註記、相關風場、出處、照片頁面 */
function evCardExtra(it) {
  const e = it.e; let ex = '';
  const cas = [e.deaths != null ? T('evDeaths')(e.deaths) : null, e.injuries != null ? T('evInjured')(e.injuries) : null].filter(Boolean).join(' · ');
  if (cas || e.casNote) ex += '<p class="fnote' + (e.deaths ? ' evcas' : '') + '">' + esc(cas) + (e.casNote ? (cas ? ' — ' : '') + esc(evL(e.casNote)) : '') + '</p>';
  [['capNote', 'evCap'], ['start', 'evStart'], ['cod', 'evCod'], ['note', 'evNoteT'], ['coordNote', 'evCoord']].forEach(([k, t]) => { if (e[k]) ex += '<p class="fnote">' + esc(T(t)) + L('：', ': ') + esc(evL(e[k])) + '</p>'; });
  if (it.byFarm) ex += '<p class="fnote pos">' + esc(T('evPosFarm')) + '</p>'; else if (it.lat == null) ex += '<p class="fnote pos">' + esc(T('evNoPos')) + '</p>';
  const linked = (e.farms || []).map(farmNamed).filter(Boolean);
  if (linked.length) ex += relSection('evfarms', T('evFarms'), linked, { iso: e.iso }, false);
  ex += '<details class="frel" data-k="evsrc"' + (WW.store.get('ww_card_evsrc', '1') === '1' ? ' open' : '') + '><summary>' + esc(T('evSrcT')) + '<span class="cnt">' + e.src.length + '</span></summary><ol class="psrc">' +
    e.src.map(u => '<li><a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(srcLabel(u)) + '</a></li>').join('') + '</ol>' +
    '<div class="gnote">' + esc(T('evOrg') + L('：', ': ') + evL(e.org)) + (e.verify ? ' · ' + esc(evL(e.verify)) : '') + (e.checked ? ' · ' + esc(T('evChecked')(e.checked)) : '') + '</div>' +
    (e.photo ? '<div class="gnote">' + esc(T('evPhoto')) + L('：', ': ') + '<a href="' + esc(e.photo.url) + '" target="_blank" rel="noopener">' + esc(hostOf(e.photo.url)) + '</a> — ' + esc(evL(e.photo.kind)) + (e.photo.rights && e.photo.rights[0] ? L('；', '; ') + esc(evL(e.photo.rights)) : '') + '</div>' : '') + '</details>';
  return ex;
}

/* 規劃中清單（規劃分頁）：範圍內逐案專案，依狀態、預計年份、容量排序；上方是逐案合計與 GEM 2026-02 各國總量 */
const PL_UI = { st: 0, q: '', limit: 150 };
let pipeRendered = '';
function gemTotalsFor(region) {
  const P = D.pipelineTotals; if (!P) return null;
  if (region === 'WORLD') return P.world;
  const out = { operating: 0, construction: 0, preconstruction: 0, announced: 0 };
  C.filter(c => inScope(c.iso, region)).forEach(c => { const g = P.byIso[c.iso]; if (g) for (const k in out) out[k] += g[k] || 0; });
  return out;
}
function pipeBar(g) {
  const parts = [['construction', 1], ['preconstruction', 2], ['announced', 3]];
  const tot = parts.reduce((a, [k]) => a + (g[k] || 0), 0);
  if (!tot) return '';
  return '<div class="pbar" role="img" aria-label="' + esc(parts.map(([k, st]) => T('st')[st] + ' ' + fmtMW(g[k] || 0)).join(', ')) + '">' +
    parts.map(([k, st]) => g[k] ? '<i class="p' + st + '" style="flex:' + g[k] + '"></i>' : '').join('') + '</div>' +
    '<div class="pleg">' + parts.map(([k, st]) => '<span><i class="gsw dash p' + st + '"></i>' + T('st')[st] + ' <b>' + fmtMW(g[k] || 0) + '</b></span>').join('') + '</div>';
}
function renderPipeList(force) {
  if (panelTab !== 'pipe') return;
  const box = $('g-pipeList');
  if (!farmsReady) { box.innerHTML = '<div class="gnote">' + T('farmsLoading') + '</div>'; return; }
  const all = D.farms.filter(f => f.pipe && inScope(f.iso) && layerOk(f.type));
  const cnt = [0, 0, 0, 0], mw = [0, 0, 0, 0];
  all.forEach(f => { cnt[f.st]++; mw[f.st] += f.mw; });
  let list = PL_UI.st ? all.filter(f => f.st === PL_UI.st) : all;
  if (PL_UI.q) { const q = PL_UI.q.toLowerCase(); list = list.filter(f => (f.name + ' ' + (f.zh || '') + ' ' + (f.owner || '')).toLowerCase().includes(q)); }
  const key = [S.region, S.layer, PL_UI.st, PL_UI.q, PL_UI.limit, lang, list.length].join('|');
  if (!force && key === pipeRendered) return; pipeRendered = key;
  list.sort((a, b) => a.st - b.st || (a.year || 9999) - (b.year || 9999) || b.mw - a.mw);
  const g = gemTotalsFor(S.region);
  box.innerHTML = '';
  const head = document.createElement('div'); head.className = 'phead';
  head.innerHTML = '<h3>' + esc(scopeName()) + '</h3><div class="gnote">' + T('pipeHead') + ' · ' + T('pipeInData')(cnt[1] + cnt[2] + cnt[3], fmtMW(mw[1] + mw[2] + mw[3])) + '</div>' +
    pipeBar({ construction: mw[1], preconstruction: mw[2], announced: mw[3] }) +
    (g ? '<div class="pipeh">' + T('gemTotals') + '</div><div class="gnote">' + L('營運中', 'Operating') + ' ' + fmtMW(g.operating) + '</div>' + pipeBar(g) : '') +
    '<div class="gnote" style="margin-top:6px">' + T('pipeCaveat') + '</div>';
  box.appendChild(head);
  const ctl = document.createElement('div'); ctl.style.cssText = 'display:flex;flex-direction:column;gap:6px';
  ctl.innerHTML = '<input type="search" id="g-pq" placeholder="' + esc(T('search')) + '" value="' + esc(PL_UI.q) + '"><div class="gchips">' +
    [0, 1, 2, 3].map(k => '<button type="button" data-ps="' + k + '" class="' + (PL_UI.st === k ? 'active' : '') + '">' + (k ? T('st')[k] + ' ' + cnt[k] : T('fAll')) + '</button>').join('') + '</div>';
  box.appendChild(ctl);
  const q = ctl.querySelector('#g-pq');
  q.oninput = () => { PL_UI.q = q.value.trim(); PL_UI.limit = 150; renderPipeList(true); const nq = $('g-pq'); if (nq) { nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); } };
  ctl.querySelectorAll('[data-ps]').forEach(b => b.onclick = () => { PL_UI.st = +b.dataset.ps; PL_UI.limit = 150; renderPipeList(true); });
  list.slice(0, PL_UI.limit).forEach(f => {
    const d = document.createElement('button'); d.type = 'button'; d.className = 'msItem pipe';
    const c = byIso[f.iso];
    d.innerHTML = '<span class="y">' + (f.year ? esc(String(f.year)) : '—') + '</span><span class="n">' + esc(fname(f)) + '</span>' +
      '<span class="t"><span class="gtag p' + f.st + '">' + T('st')[f.st] + '</span>' + (byIso[S.region] ? '' : esc(c ? cname(c) : f.iso) + ' · ') + fmtMW(f.mw) +
      (f.owner ? ' · ' + esc(ownerTxt(f)) : '') + (f.year ? '' : ' · ' + T('tbd')) + '</span>';
    d.onclick = () => { navSet('pipe', list, f); selectFarm(f); };
    box.appendChild(d);
  });
  if (list.length > PL_UI.limit) {
    const m = document.createElement('button'); m.type = 'button'; m.className = 'gmore'; m.textContent = T('more') + ` (${list.length - PL_UI.limit})`;
    m.onclick = () => { PL_UI.limit += 300; renderPipeList(true); }; box.appendChild(m);
  }
}
/* 國家概況：自動由資料計算＋主要國家的簡介 */
const NOTE = {
  CHN: ['全球最大的風電市場。2005 年《可再生能源法》後快速成長，在甘肅、新疆、內蒙古等地建設大型風電基地；2021 年起也是離岸風電第一大國，江蘇、廣東、福建沿海是主要場址。', "The world's largest wind market. Growth took off after the 2005 Renewable Energy Law, with giant wind bases in Gansu, Xinjiang and Inner Mongolia; since 2021 China is also the largest offshore market, led by Jiangsu, Guangdong and Fujian."],
  USA: ['1980 年代加州風潮的發源地；今日德州、愛荷華、奧克拉荷馬等中部「風帶」州是主力，聯邦生產稅額抵減（PTC）長期影響市場起伏。離岸風電起步較晚（2016 年 Block Island）。', 'Birthplace of the 1980s California wind rush; today the central "wind belt" states such as Texas, Iowa and Oklahoma dominate, and the federal Production Tax Credit has long shaped the market cycle. Offshore wind started late (Block Island, 2016).'],
  DEU: ['1991 年的饋網法與 2000 年《再生能源法》（EEG）帶動風電，1997–2007 年為全球第一；北海與波羅的海另有近 10 GW 離岸風電。', "The 1991 feed-in law and the 2000 Renewable Energy Sources Act (EEG) built the industry; Germany led the world from 1997 to 2007 and has close to 10 GW offshore in the North and Baltic seas."],
  IND: ['1986 年坦米爾納德邦 Muppandal 起步，風場集中在古吉拉特、坦米爾納德、卡納塔克、拉賈斯坦等西部與南部各邦；目前尚無商轉的離岸風場。', 'Started at Muppandal, Tamil Nadu, in 1986; farms are concentrated in western and southern states such as Gujarat, Tamil Nadu, Karnataka and Rajasthan. No offshore farm is operating yet.'],
  BRA: ['東北部（北里約格蘭德、巴伊亞、塞阿拉）風況極佳，2009 年起透過能源拍賣快速成長，陸域容量已進入全球前五。', 'The northeast (Rio Grande do Norte, Bahia, Ceará) has excellent winds; energy auctions since 2009 drove rapid growth into the global top five.'],
  ESP: ['2000 年代歐洲成長最快的風電國之一，以陸域為主；風機製造商 Gamesa（今 Siemens Gamesa）即源自西班牙。', "One of Europe's fastest-growing wind countries in the 2000s, mostly onshore; the turbine maker Gamesa (now Siemens Gamesa) is Spanish."],
  GBR: ['離岸風電的先行者，2008–2020 年離岸容量全球第一；透過差價合約（CfD）競標建成 Hornsea、Dogger Bank 等巨型風場，約一半風電容量在海上。', 'An offshore pioneer that led the world from 2008 to 2020; Contracts for Difference auctions delivered giants such as Hornsea and Dogger Bank, and about half of its wind capacity is at sea.'],
  FRA: ['陸域風電穩定成長，離岸起步較晚：2022 年第一座商轉離岸風場 Saint-Nazaire，並在地中海發展浮動式風場。', 'Steady onshore growth; offshore came later, with the first commercial farm at Saint-Nazaire in 2022 and floating projects in the Mediterranean.'],
  DNK: ['現代風電的發源地之一：Gedser、Tvind、Vindeby（1991 年世界第一座離岸風場）、Horns Rev 都在這裡，Vestas 與 Ørsted 也是丹麥企業；風電占其發電量一半以上。', 'A cradle of modern wind power: Gedser, Tvind, Vindeby (the first offshore farm, 1991) and Horns Rev are all here, as are Vestas and Ørsted; wind supplies more than half of its electricity.'],
  NLD: ['從 IJsselmeer 湖區風場到北海大型離岸風場；2018 年 Hollandse Kust Zuid 以零補貼得標。', 'From lake farms on the IJsselmeer to large North Sea projects; Hollandse Kust Zuid was won with zero subsidy in 2018.'],
  TWN: ['2000 年麥寮示範起步，2017 年第一部離岸風機併網；2025 年底離岸容量名列全球第 5，是中國以外亞洲最大的離岸市場。', "Started with the Mailiao demonstration in 2000 and connected its first offshore turbines in 2017; by the end of 2025 its offshore fleet ranked fifth in the world, Asia's largest outside China."],
  JPN: ['多山、平地少，陸域風場多在北海道與東北沿海；2022–2023 年秋田港、能代港啟動首批商業規模離岸風場，並積極發展浮動式技術。', 'Mountainous with little flat land, Japan builds onshore farms mainly on the coasts of Hokkaido and Tohoku; its first commercial-scale offshore farms at Akita and Noshiro ports started in 2022–2023, and it is investing in floating technology.'],
  KOR: ['陸域風場主要在濟州島與東部山區；政府規劃大規模離岸風電（含蔚山浮動式），多數仍在開發階段。', 'Onshore farms are mainly on Jeju and in the eastern mountains; large offshore plans (including floating wind off Ulsan) are mostly still in development.'],
  VNM: ['湄公河三角洲的潮間帶風場（如 Bac Lieu）是特色，2021 年躉購期限前出現大量搶裝。', 'Known for intertidal farms in the Mekong Delta such as Bac Lieu, with a rush of installations before the 2021 feed-in-tariff deadline.'],
  SWE: ['北部森林與山區有大型陸域風場（如 Markbygden），近十年成長快速。', 'Large onshore farms in the northern forests and uplands, such as Markbygden, have grown quickly over the past decade.'],
  AUS: ['南澳、維多利亞與新南威爾斯為主要市場；2024 年完工的 MacIntyre（923 MW）是最大的陸域風場之一。', 'South Australia, Victoria and New South Wales lead; MacIntyre (923 MW, 2024) is one of the largest onshore farms.'],
  TUR: ['愛琴海與馬爾馬拉海沿岸風況佳，近十年穩定成長。', 'Good winds along the Aegean and Marmara coasts have supported steady growth over the past decade.'],
  CAN: ['安大略、魁北克與亞伯達為主要市場，以陸域風場為主。', 'Ontario, Quebec and Alberta are the main markets, almost entirely onshore.']
};
let profYear = -1;
function sparkSVG(on, off, yi) {
  const n = on.length, w = 280, h = 56, max = Math.max(1, ...on.map((v, i) => v + off[i]));
  const X = i => i / (n - 1) * w, Y = v => h - 2 - v / max * (h - 6);
  const top = on.map((v, i) => `${X(i).toFixed(1)},${Y(v + off[i]).toFixed(1)}`), mid = on.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`);
  const cx = X(yi);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,${h} ${mid.join(' ')} ${w},${h}" fill="#B8892F" fill-opacity=".35"/><polygon points="${mid.join(' ')} ${top.slice().reverse().join(' ')}" fill="#3B8FE0" fill-opacity=".45"/><polyline points="${top.join(' ')}" fill="none" stroke="#eaf1f8" stroke-width="1.5" vector-effect="non-scaling-stroke"/><line x1="${cx}" x2="${cx}" y1="0" y2="${h}" style="stroke:var(--acc)" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`;
}
function renderProfile() {
  if (panelTab !== 'prof' || !D) return;
  const box = $('g-profBody'); profYear = Math.floor(S.year);
  const yi = clamp(profYear - Y0, 0, YEARS.length - 1), y = YEARS[yi];
  const rowsHTML = rows => '<div class="rows">' + rows.map(([k, v]) => `<span>${k}</span><span>${v}</span>`).join('') + '</div>';
  if (!byIso[S.region]) {
    const list = C.filter(inRegion);
    const on = YEARS.map((_, k) => list.reduce((s, c) => s + c.on[k], 0)), off = YEARS.map((_, k) => list.reduce((s, c) => s + c.off[k], 0));
    const top = list.slice().sort((a, b) => (b.on[yi] + b.off[yi]) - (a.on[yi] + a.off[yi])).slice(0, 5);
    box.innerHTML = `<h3>${esc(scopeName())}</h3><div class="sub">${y === (LT && LT.year) ? esc(T('ltYear')(y)) + ' · ' + esc(T('ltCap')) : y + ' · ' + T('worldCap')}</div>${y === (LT && LT.year) ? '<div class="ltbox">' + esc(ltLine(null)) + L('：', ': ') + C.filter(x => x.lt && inRegion(x)).map(x => esc(cname(x)) + ' ' + esc(x.lt.asof)).join(L('、', ', ')) + '</div>' : ''}
      <div class="big">${WW.int(on[yi] + off[yi])}<small>MW</small></div>${sparkSVG(on, off, yi)}
      ${rowsHTML([[T('profOnOff'), `${WW.int(on[yi])} / ${WW.int(off[yi])}`], ...top.map((c, k) => [`#${k + 1} ${esc(cname(c))}`, WW.int(c.on[yi] + c.off[yi])])])}${addsChart(list)}
      ${LITE ? '' : liveWorldBox()}${fdBox(S.region)}${pipeBlock(S.region)}
      <div class="gnote" style="margin-top:8px">${L('在「範圍」選一個國家，可看該國概況、風場與規劃中專案。', 'Pick a country in “Focus” to see its profile, farms and pipeline.')}</div>`;
    const ps0 = box.querySelector('[data-act="pipe"]'); if (ps0) ps0.onclick = e => { e.preventDefault(); setPanelTab('pipe'); };
    box.querySelectorAll('[data-liso]').forEach(a => a.onclick = e => { e.preventDefault(); setRegion(a.dataset.liso); });
    wireFdLink(box);
    return;
  }
  const c = byIso[S.region];
  const rank = C.slice().sort((a, b) => (b.on[yi] + b.off[yi]) - (a.on[yi] + a.off[yi])).indexOf(c) + 1;
  const tot = c.on[yi] + c.off[yi], world = C.reduce((s, x) => s + x.on[yi] + x.off[yi], 0);
  const y10 = Math.max(0, yi - 10), tot10 = c.on[y10] + c.off[y10];
  const rows = [[T('profCap'), `${WW.int(tot)} MW`], [T('profRank'), tot > 0 ? '#' + rank : '—'], [T('profOnOff'), `${WW.int(c.on[yi])} / ${WW.int(c.off[yi])} MW`], [T('profShare'), tot > 0 && world > 0 ? (tot / world * 100).toFixed(2) + '%' : '—']];   // 這一年還沒有容量：不排名（0 之間的名次沒有意義）
  if (tot10 > 0) rows.push([T('profTen') + ` (${YEARS[y10]})`, `${WW.int(tot10)} MW · ×${(tot / tot10).toFixed(1)}`]);
  if (c.off[yi] > 0) { const ro = C.slice().sort((a, b) => b.off[yi] - a.off[yi]).indexOf(c) + 1; rows.push([L('離岸全球排名', 'Offshore rank'), '#' + ro]); }
  rows.push(...indProfileRows(c, y));
  let farmsHTML = '';
  if (farmsReady && farmsByIso[c.iso]) {
    // 年底值：這一年年底前已商轉的風場（不看概況是在年中的哪一刻重畫的；與左上角、逐場覆蓋率的分母同一口徑）
    // year-end basis: farms commissioned by the end of the year shown, whenever the panel happens to be rendered (same basis as the corner and the coverage denominator)
    const fl = farmsByIso[c.iso], op = fl.filter(f => !f.pipe && farmActive(f, y)), opMw = op.reduce((s, f) => s + farmMwAt(f, y), 0);
    // 「最大風場」不取整區彙總列（例：新疆哈密風電基地），那不是單一座風場
    const big = op.filter(f => !AGG_RE.test(f.name)).sort((a, b) => b.mw - a.mw)[0], early = fl.filter(f => !f.pipe && !f.yu).sort((a, b) => a.year - b.year)[0];
    const fr = [[T('profFarms'), L(`${op.length} 座 · ${fmtMW(opMw)}`, `${op.length} · ${fmtMW(opMw)}`)]];
    if (big) fr.push([T('profLargest'), `<a href="#" data-farm="${esc(big.name)}">${esc(fname(big))}</a> · ${fmtMW(big.mw)}`]);
    if (early) fr.push([T('profEarliest'), `<a href="#" data-farm="${esc(early.name)}">${esc(fname(early))}</a> · ${early.year}`]);
    farmsHTML = rowsHTML(fr) + coverageBox(opMw, tot) + fdBox(c.iso);
  } else if (!farmsReady) farmsHTML = '<div class="gnote" style="margin-top:8px">' + T('farmsLoading') + '</div>';
  const note = NOTE[c.iso] ? `<div class="blurb">${esc(NOTE[c.iso][lang === 'en' ? 1 : 0])}</div>` : '';
  let live = intlProfileBox(c.iso);
  if (c.iso === 'TWN' && WW.live) {
    const Tt = WW.live.totals();
    live = `<div class="livebox">🌬 ${T('liveNow')}：<b>${WW.int(Tt.total)} MW</b>（${WW.live.isLive() ? L('台電', 'Taipower') + ' ' + WW.live.fmtSrc(WW.live.srcTime()) : L('模擬', 'simulated')}）· ${T('availability')} ${(Tt.ratio * 100).toFixed(1)}%${Tt.testOut > 0.5 ? L('（不含試運轉機組的 ', ' (excl. ') + WW.int(Tt.testOut) + L(' MW）', ' MW from units in testing)') : ''}</div>`;
  }
  // 這一年還沒有容量、之後才有的國家：寫出統計上第一個有容量的年份，並給一顆跳到最新年份的按鈕（不然只看到 0 MW 與空的地圖）
  const firstYi = YEARS.findIndex((_, k) => c.on[k] + c.off[k] > 0);
  const yrHint = tot <= 0 && firstYi > yi ? `<div class="yrhint">${esc(T('profNone')(cname(c), y, YEARS[firstYi]))} <button type="button" data-act="latest">${esc(T('profToLatest')(Y1))}</button></div>` : '';
  const ltBox = y === (LT && LT.year) ? `<div class="ltbox">${c.lt ? `${esc(T('ltOk')(c.lt.asof, ''))}<a href="${esc(c.lt.url)}" target="_blank" rel="noopener">${esc(c.lt.src[lang === 'zh' ? 0 : 1])}</a>${c.lt.est ? esc(T('ltEst')) : ''}<div class="gnote">${esc(c.lt.note[lang === 'zh' ? 0 : 1])}</div>` : esc(T('ltCarry')(DATA_Y))}</div>` : '';
  box.innerHTML = `<h3>${esc(cname(c))}</h3><div class="sub">${esc(T('cont')[c.cont] || c.cont)} · ${y === (LT && LT.year) ? esc(T('ltYear')(y)) : y}</div>
    <div class="big">${WW.int(tot)}<small>MW</small></div>${sparkSVG(c.on, c.off, yi)}${yrHint}${ltBox}${rowsHTML(rows)}${addsChart([c])}${auditBox(c.iso)}${live}${note}${farmsHTML}${pipeBlock(c.iso)}
    <div class="acts"><button type="button" data-act="tour">${T('tourCountry')}</button><button type="button" data-act="farms">${T('seeFarms')}</button><button type="button" data-act="cmp">${T('btnCmp')}</button><button type="button" data-act="mk">${T('btnMk')}</button>${OUT_ISO.includes(c.iso) ? `<button type="button" data-act="out">${T('outCountry')}</button>` : ''}${c.iso === 'TWN' ? `<a href="#/live">${T('seeLive')}</a>` : ''}</div>`;
  box.querySelectorAll('[data-farm]').forEach(a => a.onclick = e => { e.preventDefault(); const f = D.farms.find(x => x.name === a.dataset.farm && x.iso === c.iso); if (f) selectFarm(f); });
  box.querySelector('[data-act="tour"]').onclick = () => tourStart();
  const lt = box.querySelector('[data-act="latest"]'); if (lt) lt.onclick = () => { setPlaying(false); S.year = Y1; syncYearUI(); syncURL(); };
  box.querySelector('[data-act="farms"]').onclick = () => setPanelTab('farms');
  const ob = box.querySelector('[data-act="out"]'); if (ob) ob.onclick = () => openOutput({ iso: c.iso });
  box.querySelector('[data-act="cmp"]').onclick = () => openCompare([c.iso].concat(CMP.isos.filter(i => i !== c.iso)));
  box.querySelector('[data-act="mk"]').onclick = () => openMk({ sc: c.iso });
  const ps1 = box.querySelector('[data-act="pipe"]'); if (ps1) ps1.onclick = e => { e.preventDefault(); setPanelTab('pipe'); };
  wireFdLink(box);
}
/* 國家概況：各年新增離岸容量依水下基礎分組的堆疊長條（SVG；每根長條有 <title> 列出該年各組容量；時間軸所在年以重點色（--acc）外框標示） */
function fdYearAdds(region, yEnd) {
  const by = new Map();                                           // year -> { group -> MW }
  (farmsReady ? D.farms : []).forEach(f => {
    if (f.pipe || f.type === 'onshore' || !f.year || f.year > yEnd || !inScope(f.iso, region)) return;
    const g = fdGroup(f), last = Math.min(yEnd, f.end ? f.end - 1 : yEnd);
    for (let y = f.year; y <= last; y++) {
      const add = y === f.year ? farmMwAt(f, y) : farmMwAt(f, y) - farmMwAt(f, y - 1);
      if (add <= 0) continue;
      if (!by.has(y)) by.set(y, {}); const o = by.get(y); o[g] = (o[g] || 0) + add;
    }
  });
  return by;
}
function fdYearChart(region) {
  const yEnd = Math.floor(S.year), by = fdYearAdds(region, yEnd);
  if (by.size < 2) return '';
  const y0 = Math.min(...by.keys()), years = []; for (let y = y0; y <= yEnd; y++) years.push(y);
  const W = 280, H = 76, PAD_T = 12, PAD_B = 12, bw = W / years.length, gap = bw > 6 ? 1.5 : 0.5;
  const tot = y => Object.values(by.get(y) || {}).reduce((a, v) => a + v, 0), max = Math.max(1, ...years.map(tot));
  const Y = v => PAD_T + (H - PAD_T - PAD_B) * (1 - v / max), col = { mp: 'var(--fd-mp)', frame: 'var(--fd-frame)', fl: 'var(--fd-fl)', other: 'var(--fd-other)', unk: 'var(--fd-unk)' };
  const P = [];
  years.forEach((y, i) => {
    const o = by.get(y), x = i * bw + gap / 2, w = Math.max(1, bw - gap);
    const tip = y + ' · ' + fmtMW(tot(y)) + (o ? '\n' + FD_GROUPS.filter(g => o[g]).map(g => T('fdGroup')[g] + ' ' + fmtMW(o[g])).join('\n') : '');
    let acc = 0, rects = '';
    if (o) FD_GROUPS.forEach(g => { if (!o[g]) return; const y1 = Y(acc), y2 = Y(acc + o[g]); acc += o[g]; rects += '<rect x="' + x.toFixed(1) + '" y="' + y2.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0.6, y1 - y2).toFixed(1) + '" fill="' + col[g] + '"/>'; });
    P.push('<g' + (y === yEnd ? ' class="cur"' : '') + '><title>' + esc(tip) + '</title><rect x="' + x.toFixed(1) + '" y="' + PAD_T + '" width="' + w.toFixed(1) + '" height="' + (H - PAD_T - PAD_B) + '" fill="transparent"/>' + rects +
      (y === yEnd ? '<rect x="' + (x - 0.75).toFixed(1) + '" y="' + (Y(tot(y)) - 1).toFixed(1) + '" width="' + (w + 1.5).toFixed(1) + '" height="' + (H - PAD_B - Y(tot(y)) + 1).toFixed(1) + '" fill="none" style="stroke:var(--acc)" stroke-width="1.2"/>' : '') + '</g>');
  });
  const step = years.length > 24 ? 10 : years.length > 12 ? 5 : years.length > 6 ? 2 : 1;
  years.forEach((y, i) => { if (y % step === 0 || (i === 0 && (step - y % step) * bw >= 24)) P.push('<text x="' + (i * bw + bw / 2 < 12 ? 1 : i * bw + bw / 2).toFixed(1) + '" y="' + (H - 2) + '" text-anchor="' + (i * bw + bw / 2 < 12 ? 'start' : 'middle') + '" font-size="8.5" fill="currentColor" opacity=".75">' + y + '</text>'); });   // 第一年與下一個整數年太近時省略；貼左緣的靠左對齊
  P.push('<text x="1" y="9" font-size="8.5" fill="currentColor" opacity=".75">' + esc(fmtMW(max)) + '</text>');
  return '<div class="pipeh">' + esc(T('fdYears')) + '</div><svg class="fdyears" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T('fdYears')) + '">' + P.join('') + '</svg>' +
    '<div class="gnote" style="margin-top:2px">' + esc(T('fdYearsNote')) + '</div>';
}
/* 國家概況：營運中離岸風場依水下基礎分組的容量長條（相鄰色塊之間留 2px 間隙；確切數字在圖例） */
function fdBox(region) {
  if (!farmsReady || !FD) return '';
  const st = fdStats(region, Math.floor(S.year));                    // 年底值 · year-end basis
  if (!st.tot) return '';
  const gs = FD_GROUPS.filter(g => st.n[g]);
  return '<div class="pipeh">' + esc(T('fdProf')) + '</div><div class="pbar fdbar" role="img" aria-label="' + esc(gs.map(g => T('fdGroup')[g] + ' ' + fmtMW(st.mw[g])).join(', ')) + '">' +
    gs.map(g => '<i class="fd-' + g + '" style="flex:' + Math.max(st.mw[g], st.totMw * 0.004) + '"></i>').join('') + '</div>' +
    '<div class="pleg">' + gs.map(g => '<span><i class="gsw fd-' + g + '"></i>' + esc(T('fdGroup')[g]) + ' <b>' + st.n[g] + '</b></span>').join('') + '</div>' +
    fdYearChart(region) +
    (st.n.fl ? '<div class="gnote" style="margin-top:4px">' + esc(T('fdFlBy') + L('：', ': ') + FL_SUBS.concat('?').filter(k => st.fls[k])
      .map(k => (k === '?' ? T('fdFloatSub') : fdSubName(k)) + ' ' + st.fls[k]).join(' · ')) + '</div>' : '') +
    '<div class="gnote" style="margin-top:4px">' + esc(T('fdCov')(WW.int(st.known), WW.int(st.tot), fdPct(st.knownMw, st.totMw))) +
    (S.layer !== 'fd' ? ' · <a href="#" data-act="fdlayer">' + esc(T('lFd')) + ' →</a>' : '') + '</div>';
}
function wireFdLink(box) {
  const a = box.querySelector('[data-act="fdlayer"]');
  if (a) a.onclick = e => { e.preventDefault(); const sel = $('g-layerSel'); sel.value = 'fd'; sel.onchange({ target: sel }); renderProfile(); };
}
/* 逐場資料覆蓋率：已逐場標示的營運中容量 ÷ 國家年底統計；差額明白列出，不補虛構風場 */
function coverageBox(mapped, national) {
  if (!national) return '';
  const pct = mapped / national * 100;
  return '<div class="cov"><div class="covh"><span>' + T('coverage') + '</span><b>' + pct.toFixed(0) + '%</b></div>' +
    '<div class="covr" role="img" aria-label="' + T('coverage') + ' ' + pct.toFixed(0) + '%"><i style="width:' + Math.min(100, pct).toFixed(1) + '%"></i></div>' +
    '<div class="covm"><span>' + T('covMapped') + ' ' + fmtMW(mapped) + '</span><span>' + (pct > 100.5 ? T('covOver') : T('covGap') + ' ' + fmtMW(Math.max(0, national - mapped))) + '</span></div></div>';
}
/* 台灣、日本：官方統計稽核標記與來源 */
function auditBox(iso) {
  const a = D.audit && D.audit[iso]; if (!a) return '';
  const zh = lang === 'zh';
  return '<div class="audit"><b>✓ ' + esc(zh ? a.badgeZh : a.badgeEn) + '</b> · ' + esc(zh ? a.periodZh : a.periodEn) +
    '<div class="gnote" style="margin-top:3px">' + esc(zh ? a.methodZh : a.methodEn) + '</div><div class="alinks">' +
    (a.sources || []).map(x => '<a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.name) + '</a>').join('') + '</div></div>';
}
/* 規劃中區塊：逐案資料合計＋GEM 2026-02 總量 */
function pipeBlock(region) {
  if (!farmsReady) return '';
  const fl = D.farms.filter(f => f.pipe && inScope(f.iso, region));
  const n = fl.length, mw = fl.reduce((a, f) => a + f.mw, 0);
  const g = gemTotalsFor(region);
  if (!n && !(g && (g.construction || g.preconstruction || g.announced))) return '';
  return '<div class="pipeh">' + T('gemTotals') + '</div>' + (g ? pipeBar(g) : '') +
    '<div class="gnote" style="margin-top:4px">' + T('pipeInData')(n, fmtMW(mw)) + ' · <a href="#" data-act="pipe">' + T('pipeSee') + '</a></div>';
}

/* ================= bar chart race（MW） ================= */
const rowEls = {}; const NBAR = 15;
function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v || 1))); const m = v / p; const n = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(x => m <= x); return n * p; }
function updateBars(force) {
  if (S.view === 'map' && !force) return;
  const barsEl = $('g-bars'), axisEl = $('g-axis');
  const scoped = S.region === 'WORLD' || !S.region.startsWith('C:') ? C : C.filter(inRegion);
  const ik = S.ind && S.ind !== 'cap' ? S.ind : '';                 // 依指標排名（人均、占比、容量因數、當年新增）：單一長條
  // 長條的數字、長度與名次都是所示年份的年底值（與左上角、概況相同；指標本來就是）；播放時每到新的一年長條滑到新的長度，
  // 滑動時間跟著播放速度（--bw：每秒 1 年＝0.6 秒，每秒 4 年＝0.15 秒），不是每一格內插 · numbers, lengths and ranks are the year-end values of the year shown
  // (as in the corner and the profile; indicators always were); while playing, bars glide to each new year's length for a time that follows the speed (--bw), not by per-frame interpolation
  const yEnd = Math.floor(S.year);
  barsEl.style.setProperty('--bw', (S.playing && !reduced() ? clamp(0.6 / S.speed, 0.15, 0.6) : 0.15) + 's');
  const all = (ik ? scoped.map(c => { const r = indVal(ik, c, S.year); return r && r.v > 0 ? { c, cap: { on: r.v, off: 0, tot: r.v }, iv: r } : null; }).filter(Boolean)
    : scoped.map(c => ({ c, cap: capOf(c, yEnd) })).filter(r => r.cap.tot > 0.5)).sort((a, b) => b.cap.tot - a.cap.tot);
  all.forEach((r, i) => r.rank = i + 1);
  barsEl.classList.toggle('ind', !!ik);
  $('g-barHead').querySelector('h2').textContent = ik ? T('indBars')(indName(ik)) + ' (' + T('indUnit')[ik] + ')' : T('barTitle');
  const NB = clamp(Math.floor((barsEl.clientHeight - 22) / 19) - 2, 5, NBAR);   // 窄螢幕自動減少列數
  $('g-barScope').textContent = (S.region.startsWith('C:') ? T('inRegion') : T('top15'))(NB) + (atLT() ? ' · ' + T('ltHatch') : '') + (ik ? ' · ' + T('indSrc')[ik] : '');
  const rows = all.slice(0, NB);
  const extra = iso => { if (!rows.some(r => r.c.iso === iso)) { const r = all.find(r => r.c.iso === iso); if (r) rows.push(r); } };
  if (byIso[S.region]) extra(S.region);
  extra('TWN');
  const maxV = niceMax(rows.length ? rows[0].cap.tot * 1.05 : 1);
  const nRows = Math.max(NB, rows.length);
  const AX = 18;                                  // 上方留給軸標籤
  const rowH = Math.max(18, Math.min(34, (barsEl.clientHeight - 4 - AX) / (nRows + 1)));
  $('g-barYear').textContent = Math.floor(S.year);
  const fmtA = v => ik === 'share' || ik === 'cf' ? (Math.round(v * 10) / 10) + '%' : fmtAxis(v);
  let ax = ''; for (let i = 1; i <= 4; i++) { ax += '<div style="left:' + (i * 25) + '%">' + fmtA(maxV * i / 4) + '</div>'; }
  axisEl.innerHTML = ax;
  const seen = new Set();
  rows.forEach((r, i) => {
    seen.add(r.c.iso);
    let el = rowEls[r.c.iso];
    if (!el) { el = document.createElement('div'); el.className = 'brow'; el.innerHTML = '<div class="nm"><small></small><span></span></div><div class="bar"><i class="on"></i><i class="off"></i></div><div class="val"></div>';
      el.style.transform = 'translateY(' + (AX + nRows * rowH + 20) + 'px)'; el.style.opacity = 0; barsEl.appendChild(el); rowEls[r.c.iso] = el;
      const c = r.c;
      el.onmouseenter = ev => showTip(ev, tipCountry(c), $('g-barPane')); el.onmousemove = ev => moveTip(ev, $('g-barPane')); el.onmouseleave = hideTip;
      el.onclick = () => { if (S.view === 'bars' && renderer) setView('split'); setRegion(c.iso); }; }
    el.style.height = rowH + 'px';
    el.querySelector('.nm small').textContent = r.rank; el.querySelector('.nm span').textContent = cname(r.c);
    el.querySelector('i.on').style.width = (r.cap.on / maxV * 100) + '%'; el.querySelector('i.off').style.width = (r.cap.off / maxV * 100) + '%';
    el.querySelector('i.off').style.display = r.cap.off > 0.5 ? 'block' : 'none';
    el.querySelector('.val').textContent = ik ? indFmt(ik, r.cap.tot) : fmtMW(r.cap.tot);
    el.classList.toggle('sel', S.region === r.c.iso);
    el.classList.toggle('tw', r.c.iso === 'TWN');
    el.classList.toggle('carry', carried(r.c));
    const slot = i < NB ? i : NB + 0.4 + (i - NB);
    requestAnimationFrame(() => { el.style.transform = 'translateY(' + (AX + slot * rowH) + 'px)'; el.style.opacity = 1; });
  });
  Object.keys(rowEls).forEach(iso => { if (!seen.has(iso)) { const el = rowEls[iso]; el.style.transform = 'translateY(' + (AX + nRows * rowH + 20) + 'px)'; el.style.opacity = 0; } });
}

/* ================= Wikipedia lookup (photo, summary, link) =================
   比對寧可少配：卡片上放錯條目比沒有條目糟（查到過的例子：「福爾摩沙 6 號」配到福爾摩沙高速公路或阿根廷的福爾摩沙市、「海碩（Formosa 5）」配到
   海能（Formosa 2）、風場配到它的事故條目、陸域小風場配到同縣的離岸風場）。條目要全部通過（wikiPageOk）：不是消歧義頁；標題不是事故、事件或爭議；
   標題或定義句（第一句，wikiDef）寫明是風電——沙洲、鄉鎮的條目只在後面的句子提到那裡的風場，不算；名稱相符（wikiNameOk，字要整個相同）；第一句不是把它定義成公司或製造商（wikiIsOrg：名稱帶廠商名字的機型或風場會搜到
   Enercon、Vestas、Goldwind 的公司條目）；名稱裡的編號不衝突（Formosa 6 不配 Formosa 1，標題沒有編號的總條目可以）；標題寫明離岸或陸域時
   與風場的類型一致。幾個條目都通過時取最具體的（wikiScore：Enercon E-126 優先於涵蓋它的總條目）。
   Matching is conservative: a wrong article on a card is worse than none. A page must not be a disambiguation page or an article about an
   accident or dispute; its title or defining first sentence must say it is about wind power (a reef or town article that mentions the farm
   only later does not count); it must match the name word for word, not be defined as a company or
   manufacturer in its first sentence, carry no conflicting number, and agree with the farm when its title says onshore or offshore. Of
   several passing pages the most specific wins (wikiScore). */
const wikiCache = {};
const STOP_EN = new Set(['wind', 'farm', 'farms', 'offshore', 'onshore', 'park', 'windpark', 'project', 'energy', 'power', 'the', 'and', 'phase', 'turbine', 'turbines', 'prototype', 'centre', 'center', 'station', 'parque', 'eolico', 'eólico', 'windfarm', 'demo', 'demonstrator', 'ltd', 'gmbh', 'co', 'kg', 'plant', 'array', 'mw', 'gw', 'floating']);
const TM_STOP = new Set(['wind', 'farm', 'farms', 'offshore', 'onshore', 'park', 'windpark', 'project', 'energy', 'power', 'the', 'and', 'phase', 'turbine', 'turbines', 'prototype', 'centre', 'center', 'station', 'parque', 'eolico', 'eólico', 'windfarm', 'demo', 'demonstrator', 'ltd', 'gmbh', 'co', 'kg', 'plant']);
const WIKI_NUM = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', ii: '2', iii: '3', iv: '4', vi: '6', vii: '7', viii: '8', ix: '9',
  一: '1', 二: '2', 三: '3', 四: '4', 五: '5', 六: '6', 七: '7', 八: '8', 九: '9', 十: '10' };
const WIKI_PHASE = /\b(?:phase|stage)\s*(?:\d+|i{1,3}|iv|v|one|two|three|four|five)\b|第?[一二三四五六七八九十\d]+\s*(?:期|階段|阶段)/gi;
const WIKI_DEMO = /^(demo|demonstrator|demonstration|prototype|pilot|test)$/;
const WIKI_WIND = /\bwind[\s-]?(farm|park|power|turbine|energy|project|mill|plant|station|base)|\bwindpark|\bwindfarm|turbine|windkraft|vindkraft|vindm|[ée]olien|e[óo]lic|風力|风力|風電|风电|風車|风车|風場|风场|風機|风机|風力発電/i;
const WIKI_EVENT = /事故|事件|爭議|争议|抗爭|抗争|accident|incident|disaster|collapse|controvers|protest|scandal/i;
const ZH_GEN = /離岸|离岸|海上|陸域|陆域|浮動式|浮动式|浮式|風力發電|风力发电|風電|风电|風場|风场|發電|发电|計畫|计划|項目|项目|[一二三四五六七八九十]期|第|階段|阶段|示範|示范/g;
const zhCore = s => s.replace(/[（(].*?[)）]/g, '').replace(ZH_GEN, '').replace(/[場场廠厂站區区號号\s]+$/, '');
function wikiNums(s) {                           // 名稱裡的編號：數字、英文數詞、羅馬數字（不含容易誤判的 I、V、X）、中文「第 N／N 號／N 期」
  const out = new Set(s.match(/\d+/g) || []);
  fold(s).split(/[^a-z]+/).forEach(w => { if (WIKI_NUM[w]) out.add(WIKI_NUM[w]); });
  (s.match(/[一二三四五六七八九十](?=[號号期])|第[一二三四五六七八九十]/g) || []).forEach(m => out.add(WIKI_NUM[m.replace('第', '')]));
  return out;
}
const wikiToks = x => fold(x).split(/[^a-z0-9]+/).filter(Boolean), wikiSig = w => w.length >= 2 && !STOP_EN.has(w) && !/^\d/.test(w) && !WIKI_NUM[w];
/* 公司或製造商的條目：第一個「is／was a …」的名詞片語以 manufacturer、company 等結尾（片語不跨過介系詞與逗號，所以
   「…wind farm owned by the energy company X」不算）；中文看第一句第一個「是…」到標點前是否以公司、製造商結尾。 */
const WIKI_ORG_EN = /^(?:an?|the|one of the)\s+(?:(?!(?:by|of|in|on|at|off|near|from|for|with|that|which|owned|operated|developed|located|built|made|manufactured)\b)[^\s,;:()]+\s+){0,6}?(?:manufacturers?|compan(?:y|ies)|corporations?|conglomerates?|subsidiar(?:y|ies)|suppliers?|firms?|makers?|developers?|enterprises?)(?![\w-])/i;
const WIKI_ORG_ZH = /^是[^，。、；,.;]{0,30}(?:公司|製造商|制造商|集團|集团|企業|企业|廠商|厂商)(?=[，。、；,.;]|$)/;
function wikiIsOrg(extract) {
  const i = extract.search(/\b(?:is|was|are|were)\s/);
  if (i >= 0 && WIKI_ORG_EN.test(extract.slice(i).replace(/^\w+\s+/, ''))) return true;
  const first = extract.split('。')[0], z = first.indexOf('是');
  return z >= 0 && WIKI_ORG_ZH.test(first.slice(z));
}
/* 幾個條目都通過時取最具體的：標題寫明是風電的、編號對得上的、對得上的字多的優先；同分照搜尋結果的順序 */
function wikiScore(q, title) {
  let s = WIKI_WIND.test(title) ? 1 : 0;
  const qn = wikiNums(q); wikiNums(title).forEach(n => { if (qn.has(n)) s++; });
  if (/[一-鿿]/.test(q)) { const qc = zhCore(q), tc = zhCore(title); return s + Math.min(qc.length, tc.length) - (tc.length > qc.length ? 0.5 : 0); }
  return s + new Set(wikiToks(title).filter(wikiSig)).size;
}
/* 寬鬆的名稱比對：只給里程碑對風場用（msPseudoFarm，另有位置與年份把關），不用在維基百科條目 */
function titleMatch(q, title) {
  const t = title.toLowerCase();
  if (/[一-鿿]/.test(q)) {
    const core = q.replace(/[（(].*?[)）]/g, '').replace(/離岸|离岸|海上|陸域|陆域|風力發電|风力发电|風電|风电|風場|风场|發電|发电|計畫|计划|項目|项目|[一二三四五]期|第|階段|示範|示范/g, '');
    for (let i = 0; i < core.length - 1; i++) { if (t.includes(core.slice(i, i + 2))) return true; }
    return false;
  }
  const toks = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !TM_STOP.has(w) && !/^\d+$/.test(w));
  if (!toks.length) return false;
  const tt = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const hit = toks.filter(w => tt.includes(w)).length;
  return hit >= Math.max(1, Math.ceil(toks.length * 0.5));
}
function wikiNameOk(q, title) {
  if (/[一-鿿]/.test(q)) {
    // 中文：去掉「離岸、風力發電、計畫、N 期…」後比核心名稱——標題的核心要包含在風場名稱裡（同名或涵蓋它的總條目），或風場名稱（至少 3 個字）包含在標題裡
    const qc = zhCore(q), tc = zhCore(title);
    return tc.length >= 2 && qc.length >= 2 && (qc.includes(tc) || (qc.length >= 3 && tc.includes(qc)));
  }
  // 英文：標題裡有意義的字都要出現在風場名稱裡（標題不能多出名稱沒有的字，例：Hywind Demo 不配 Hywind Scotland、Hollandse Kust Noord 不配 …Zuid）
  // 標題寫明是示範機、原型機或試驗場的（demo、prototype、pilot、test），名稱裡也要有，否則是另一個計畫
  // 字要整個相同，只容許字尾差一個 s：用「包含」比對時，名稱裡的 wind 會配到 Goldwind、energy 配到 Invenergy、Horns 配到 Hornsea
  const qt = wikiToks(q), tk = wikiToks(title).filter(w => wikiSig(w) || WIKI_DEMO.test(w));
  if (!tk.length || !qt.some(wikiSig)) return false;
  return tk.every(w => qt.some(x => x === w || (Math.min(x.length, w.length) >= 4 && (x === w + 's' || w === x + 's'))));
}
/* 條目的定義句：到第一個 is／was 之後的第一個句號為止（中文到第一個「。」）。風電要寫在標題或這一句裡，只在後面的句子提到的不算
   （例：Horns Rev 沙洲的條目第三句才提到風場）。不用 lookbehind：舊版 Safari 不支援，整支程式會載不進來。
   The defining sentence: up to the first full stop after the first is/was (the first 。 in Chinese). No lookbehind (old Safari). */
function wikiDef(extract) {
  const i = Math.max(0, extract.search(/\b(?:is|was|are|were)\s/));
  return extract.slice(0, i) + extract.slice(i).split(/\.(?:\s|$)|。/)[0];
}
function wikiPageOk(q, p, it) {
  const title = p.title || '';
  if (p.pageprops && p.pageprops.disambiguation != null) return false;
  if (WIKI_EVENT.test(title) || !WIKI_WIND.test(title + ' ' + wikiDef(p.extract || ''))) return false;
  if (!wikiNameOk(q, title) || wikiIsOrg(p.extract || '')) return false;
  // 編號要對得上（Formosa 2 不配 Formosa 1）；名稱裡「第 N 期／Phase N」的期數先不算編號（Formosa 1 Phase 2 的編號是 1），拿掉後沒有編號才把期數當編號
  let qn = wikiNums(q.replace(WIKI_PHASE, ' ')); if (!qn.size) qn = wikiNums(q);
  const tn = wikiNums(title);
  if (qn.size && tn.size && ![...qn].some(n => tn.has(n))) return false;
  const f = it && it.kind === 'farm' ? it.f : null;
  if (f) {
    const off = /offshore|離岸|离岸|海上/i.test(title), on = /onshore|陸域|陆域|陸上|陆上/i.test(title);
    if ((off && !on && f.type === 'onshore') || (on && !off && f.type !== 'onshore')) return false;
  }
  return true;
}
async function wikiSearch(hostName, q, it) {
  const clean = q.replace(/\(.*?\)|（.*?）/g, ' ').replace(/\s+/g, ' ').trim();
  const sq = hostName === 'en' && !/wind|turbine|farm|park/i.test(clean) ? clean + ' wind' : clean;
  const url = 'https://' + hostName + '.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=4&gsrsearch=' + encodeURIComponent(sq) +
    '&prop=pageimages%7Cextracts%7Cinfo%7Cpageprops&ppprop=wikibase_item%7Cdisambiguation&piprop=thumbnail%7Cname&pithumbsize=520&exintro=1&explaintext=1&exsentences=3&inprop=url&redirects=1' + (hostName === 'zh' ? '&variant=zh-tw' : '');
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 6000);
  try {
    const res = await fetch(url, { signal: ctl.signal }); const j = await res.json();
    const pages = Object.values((j.query && j.query.pages) || {}).sort((a, b) => a.index - b.index);
    let p = null, ps = -1;
    for (const c of pages) { if (!wikiPageOk(q, c, it)) continue; const sc = wikiScore(q, c.title || ''); if (sc > ps) { p = c; ps = sc; } }
    if (p) return { title: p.title, url: hostName === 'zh' ? 'https://zh.wikipedia.org/zh-tw/' + encodeURIComponent(p.title.replace(/ /g, '_')) : (p.fullurl || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(p.title))), extract: p.extract || '', thumb: p.thumbnail && p.thumbnail.source, file: p.pageimage || null, host: hostName, qid: p.pageprops && p.pageprops.wikibase_item };
  } finally { clearTimeout(to); }
  return null;
}
function wikiLookup(it) {
  const key = lang + '|' + it.name;
  if (wikiCache[key]) return wikiCache[key];
  const tries = [];
  if (lang === 'zh' && it.zh) tries.push(['zh', it.zh]);
  tries.push(['en', it.name.replace(/ · .*$/, '')]);
  if (lang !== 'zh' && it.zh) tries.push(['zh', it.zh]);
  wikiCache[key] = (async () => { let net = false; for (const [h, q] of tries) { try { const r = await wikiSearch(h, q, it); if (r) return r; } catch (e) { net = true; } } if (net) delete wikiCache[key]; return net ? 'ERR' : null; })();
  return wikiCache[key];
}

/* ================= 照片：人工核對的 Commons 照片優先，其次是看得出是風機的維基百科條目圖片 =================
   photos.json 由 tools/build_photos.py 產生（tools/farm_photos.py 的照片都逐張看過、出自該風場的 Commons 分類）。
   沒有核對過的照片時，維基百科條目圖片要在 Commons 上屬於跟風電有關的分類才顯示：很多條目的圖片是當地風景、地圖或標誌，寧可不放。 */
let PHOTOS = null, photosP = null;
function loadPhotos() {
  if (!photosP) photosP = WW.getJSON(WW.DATA.photos).then(j => { PHOTOS = j; }).catch(() => { PHOTOS = { farms: {}, ms: {}, events: {} }; });
  return photosP;
}
function photoOf(it) {
  if (!PHOTOS || !it) return null;
  const pf = f => f && !f.pseudo ? PHOTOS.farms[f.iso + '|' + f.name] : null;
  if (it.kind === 'farm') return pf(it.f) || null;
  if (it.kind === 'ms') return PHOTOS.ms[it.name] || null;
  if (it.kind === 'event') {
    if (PHOTOS.events[it.e.id]) return PHOTOS.events[it.e.id];
    for (const n of it.e.farms || []) { const f = farmNamed(n), p = pf(f); if (p) return Object.assign({ farmOnly: fname(f) }, p); }
  }
  return null;
}
const WIND_CAT = /wind|turbin|windkraft|windpark|vindkraft|vindm|[ée]olien|e[óo]lic|風力|风力|風電|风电|風車|风车|風場|风场|風力発電/i;
const NOT_PHOTO = /\bmaps?\b|locator|location|logo|diagram|chart|graph|\.svg\b|\.pdf\b/i;
const commonsCache = {};
function wikiPhoto(file) {
  if (!file) return Promise.resolve(null);
  if (!commonsCache[file]) commonsCache[file] = fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&prop=categories%7Cimageinfo&clshow=!hidden&cllimit=50' +
    '&iiprop=url%7Cextmetadata&iiurlwidth=500&iiextmetadatafilter=Artist%7CLicenseShortName&titles=' + encodeURIComponent('File:' + file)).then(r => r.json()).then(j => {
    const p = j.query && j.query.pages && j.query.pages[0];
    if (!p || p.missing || !p.imageinfo) return null;           // 維基百科本地的檔案（多為合理使用）不用
    const cats = (p.categories || []).map(c => c.title).join(' | ');
    if (!WIND_CAT.test(cats) || NOT_PHOTO.test(file + ' | ' + cats)) return null;
    const ii = p.imageinfo[0], m = ii.extmetadata || {};
    const txt = v => v && v.value ? String(v.value).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim().slice(0, 120) : '';
    return { src: ii.thumburl, page: ii.descriptionurl, by: txt(m.Artist), lic: txt(m.LicenseShortName), wiki: true };
  }).catch(() => null);
  return commonsCache[file];
}
/* 卡片與滑鼠提示共用：先查核對過的照片，沒有再查維基百科條目圖片（港口、事件不查維基百科） */
function itemPhoto(it) {
  return loadPhotos().then(() => {
    const p = photoOf(it);
    if (p || it.kind === 'port' || it.kind === 'event' || it.kind === 'turb') return p;
    return wikiLookup(it).then(w => w && w !== 'ERR' && w.file ? wikiPhoto(w.file) : null);
  });
}
function setCardPhoto(card, p) {
  const ph = card.querySelector('.gph'); if (!ph || !p || !p.src) return;
  const img = ph.querySelector('img'), cr = ph.querySelector('.cr');
  cr.innerHTML = (p.farmOnly ? esc(T('photoFarmOnly')(p.farmOnly)) + ' · ' : '') + '<a href="' + esc(p.page) + '" target="_blank" rel="noopener">' + esc(T('photoBy')) +
    esc(p.by || 'Wikimedia Commons') + (p.lic ? ' · ' + esc(p.lic) : '') + (p.wiki ? ' · ' + esc(T('photoWiki')) : '') + '</a>';
  img.onload = () => { ph.hidden = false; }; img.onerror = () => { ph.hidden = true; };
  img.src = p.src;
}

/* ================= items (farm / milestone) and info card ================= */
const noteOf = f => f && f.note ? (lang === 'en' ? (f.note[1] || f.note[0]) : (f.note[0] || f.note[1])) : '';
const posNote = f => !f || f.pseudo ? '' : f.nStack ? T('posStack').replace('{n}', f.nStack - 1) : (f.flags & 1) ? T('posApprox') : '';
function farmItem(f, why) { return { kind: 'farm', f, name: f.name, zh: f.zh, lat: f.lat0 != null ? f.lat0 : f.lat, lon: f.lon0 != null ? f.lon0 : f.lon, year: f.year, end: f.end, type: f.type, mw: f.mw, turbine: f.turbine, owner: f.owner, iso: f.iso, why }; }
function msPseudoFarm(m) {
  let best = null, bs = 0;
  for (const f of D.farms) {
    if (f.iso !== m.iso || f.pipe || Math.abs(f.lat - m.lat) > 0.3 || Math.abs(f.lon - m.lon) > 0.3) continue;
    const nm = titleMatch(f.name, m.name) || titleMatch(m.name, f.name);
    const dy = Math.abs(f.year - m.year), dd = Math.hypot(f.lat - m.lat, f.lon - m.lon);
    let sc = 0;
    if (nm && dy <= 3) sc = 10 - dy; else if (dy <= 1 && dd < 0.12) sc = 3 - dy;
    if (f.src === 0) sc += 0.5;
    if (sc > bs) { bs = sc; best = f; }
  }
  if (best) return best;
  if (!m._pf) { const n = (m.farm && m.mw) ? Math.max(1, Math.round(m.farm / m.mw)) : 1;
    m._pf = { name: m.name, iso: m.iso, lat: m.lat, lon: m.lon, mw: m.farm || m.mw || 1, year: Math.max(m.year, Y0 - 1), type: m.type, turbine: (n > 1 ? n + ' x ' : '') + (m.mw ? m.mw + ' MW' : ''), _n: n, _unit: m.mw || null, pseudo: true, st: 0 }; }
  return m._pf;
}
function msStop(m) { return { kind: 'ms', m, name: m.name, zh: null, lat: m.lat, lon: m.lon, year: m.year, type: m.type, iso: m.iso, farm: farmsReady ? msPseudoFarm(m) : null }; }
let cardItem = null;
/* ================= 國外即時出力（intl_wind_scraper.py 約每 30 分鐘更新 data/live/intl_realtime.json）：
   grids＝澳洲、加拿大的電網（有逐場資料）；nat＝英、德、法、丹全國與美國德州、加州電網的風電總量（沒有逐場資料） ================= */
// 超過 LIVE_STALE_MS 的電網資料不再疊到風場上：排程約每 30 分鐘，容許外部排程停擺幾小時（安大略的資料本身還晚約 1 小時）
const INTL_URL = 'data/live/intl_realtime.json', LIVE_STALE_MS = 6 * 3600e3;
const GRID_TZ = { AEMO: 'Australia/Brisbane', AESO: 'America/Edmonton', IESO: 'America/Toronto', GB: 'Europe/London', DE: 'Europe/Berlin', FR: 'Europe/Paris',
  DK: 'Europe/Copenhagen', ERCOT: 'America/Chicago', CAISO: 'America/Los_Angeles', BE: 'Europe/Brussels', PL: 'Europe/Warsaw',
  IE: 'Europe/Dublin', NI: 'Europe/London', KR: 'Asia/Seoul', BR: 'America/Sao_Paulo' };
const GRID_SRC = { AEMO: 'https://nemweb.com.au/Reports/Current/Dispatch_SCADA/', AESO: 'http://ets.aeso.ca/ets_web/ip/Market/Reports/CSDReportServlet',
  IESO: 'https://reports-public.ieso.ca/public/GenOutputCapability/PUB_GenOutputCapability.xml' };
let INTL = null, intlByKey = new Map(), intlTimer = null, liveSeen = false;
function loadIntl() {
  return WW.getLiveJSON(INTL_URL).then(j => {
    if (!j || !j.grids) return;
    INTL = j; intlByKey = new Map((j.farms || []).map(x => [x.iso + '|' + x.name, x]));
    liveChanged();
  }).catch(() => { /* 沒有即時檔或離線：不顯示即時資訊 */ });
}
function liveChanged() {
  farmLayerDirty = true;
  if (CVG) cvgPaint();
  renderCvgLegend();
  if (!active || !farmsReady) return;
  if (panelTab === 'prof' && (!byIso[S.region] || S.region === 'TWN' || liveKeys(S.region).length)) renderProfile();
  if (panelTab === 'farms') renderFarmResults(true);
  refreshLiveBox();
}
const liveOn = () => S.year >= Y1 - 0.02;                                   // 時間軸在最新年份時才疊上「此刻」
const gridFresh = g => !!g && g.ok !== false && Date.now() - Date.parse(g.time) < LIVE_STALE_MS;
const spinOf = x => { const cf = x.cap ? clamp(x.mw / x.cap, 0, 1) : 0; return cf < 0.01 ? 0 : 0.25 + 1.75 * cf; };
/* 一座風場此刻的出力；沒有即時資料時為 null。台灣來自台電，澳洲、加拿大來自各電網 */
function liveFor(f) {
  if (!f) return null;
  if (f.iso === 'TWN') {
    if (!WW.live || !WW.live.isLive()) return null;
    const units = WW.live.unitsForGlobalFarm(f.name); if (!units.length) return null;
    return { mw: units.reduce((s, u) => s + (WW.live.RT[u.id] || 0), 0), cap: units.reduce((s, u) => s + (u.cap || 0), 0), grid: 'TPC' };
  }
  const x = INTL && intlByKey.get(f.iso + '|' + f.name);
  return x && gridFresh(INTL.grids[x.grid]) ? x : null;
}
function gridName(g) {
  return ({ AEMO: L('澳洲東部電網（AEMO）', 'Australia NEM (AEMO)'), AESO: L('亞伯達（AESO）', 'Alberta (AESO)'), IESO: L('安大略（IESO）', 'Ontario (IESO)'),
    GB: L('大不列顛（Elexon）', 'Great Britain (Elexon)'), DE: L('德國（SMARD）', 'Germany (SMARD)'), FR: L('法國（RTE）', 'France (RTE)'), DK: L('丹麥（Energinet）', 'Denmark (Energinet)'),
    ERCOT: L('德州電網（ERCOT）', 'Texas grid (ERCOT)'), CAISO: L('加州（CAISO）', 'California (CAISO)'), BE: L('比利時（Elia）', 'Belgium (Elia)'), PL: L('波蘭（PSE）', 'Poland (PSE)'),
    IE: L('愛爾蘭（EirGrid）', 'Ireland (EirGrid)'), NI: L('北愛爾蘭（SONI）', 'Northern Ireland (SONI)'), KR: L('韓國（KPX）', 'Korea (KPX)'),
    BR: L('巴西（ONS）', 'Brazil (ONS)'), TPC: L('台灣（台電）', 'Taiwan (Taipower)') })[g] || g;
}
function gridRes(g) {
  if (g.h) return ({ '5min': L('每 5 分鐘', 'every 5 min'), '15min': L('每 15 分鐘', 'every 15 min'), '1min': L('每分鐘', 'every minute'), snapshot: L('即時快照', 'live snapshot') })[g.res] || '';
  return ({ '5min': L('每 5 分鐘實測', 'measured every 5 min'), snapshot: L('約 1 分鐘的即時值', 'real-time value (~1 min)'), hourly: L('每小時平均', 'hourly average') })[g.res] || '';
}
/* 某國有哪些即時來源（電網或全國總量）的代碼 */
function liveKeys(iso) {
  if (!INTL) return [];
  return Object.keys(INTL.grids).filter(k => INTL.grids[k].iso === iso).concat(Object.keys(INTL.nat || {}).filter(k => INTL.nat[k].iso === iso));
}
const liveSrc = k => (INTL && INTL.grids[k]) || (INTL && INTL.nat && INTL.nat[k]);
function agoText(time) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(time)) / 60000));
  return mins < 90 ? L(mins + ' 分鐘前', mins + ' min ago') : L(Math.round(mins / 60) + ' 小時前', Math.round(mins / 60) + ' h ago');
}
function gridTime(key, g) {
  const t = new Date(g.time);
  let local = '';
  try { local = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'zh-TW', { timeZone: GRID_TZ[key], month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(t); } catch (e) { local = g.time; }
  const zone = ({ AEMO: L('澳洲東部時間', 'AEST'), AESO: L('亞伯達時間', 'Alberta time'), IESO: L('安大略時間', 'Ontario time'), GB: L('英國時間', 'UK time'),
    DE: L('德國時間', 'German time'), FR: L('法國時間', 'French time'), DK: L('丹麥時間', 'Danish time'), ERCOT: L('德州時間', 'Texas time'), CAISO: L('加州時間', 'California time'),
    BE: L('比利時時間', 'Belgian time'), PL: L('波蘭時間', 'Polish time'), IE: L('愛爾蘭時間', 'Irish time'), NI: L('英國時間', 'UK time'),
    KR: L('韓國時間', 'Korea time'), BR: L('巴西利亞時間', 'Brasília time') })[key] || '';
  const ago = agoText(t);
  return `${local}（${zone}，${ago}）`.replace('（', lang === 'en' ? ' (' : '（').replace('，', lang === 'en' ? ', ' : '，').replace('）', lang === 'en' ? ')' : '）');
}
function gridNotice(key) {
  if (!INTL || !INTL.notice || !INTL.notice[key]) return '';
  const n = INTL.nat && INTL.nat[key];                      // 全國總量另附來源與授權連結
  return '<div class="gnote lic">' + esc(INTL.notice[key]) + (n ? ' · <a href="' + esc(n.url) + '" target="_blank" rel="noopener">' + T('lnkSrc') + ' ↗</a>' +
    (n.lic ? ' · <a href="' + esc(n.lic) + '" target="_blank" rel="noopener">' + L('授權', 'Licence') + ' ↗</a>' : '') : '') + '</div>';
}
function liveSpark(pts, cap) {
  if (!pts || pts.length < 2) return '';
  const W = 250, H = 36, t0 = Date.parse(pts[0][0]), t1 = Date.parse(pts[pts.length - 1][0]) || t0 + 1, ym = Math.max(cap || 0, ...pts.map(p => p[1])) || 1;
  const xy = pts.map(p => [((Date.parse(p[0]) - t0) / (t1 - t0 || 1)) * W, H - 2 - (p[1] / ym) * (H - 4)]);
  const last = xy[xy.length - 1];
  return `<svg class="lspark" viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="${esc(L('過去 48 小時風電出力', 'Wind output, last 48 hours'))}"><polyline fill="none" stroke="var(--live)" stroke-width="1.5" points="${xy.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.5" fill="var(--live)"/></svg>`;
}
/* 全國總量的 48 小時趨勢：每小時平均（h = [起始整點, [MW…]]）；相隔 3 小時以內的點連起來（波蘭今天只有本站抓取時的快照），缺得更久就斷開 */
function natSpark(e) {
  if (!e.h || e.h[1].filter(v => v != null).length < 2) return '';
  const W = 250, H = 36, v = e.h[1], n = v.length, ym = Math.max(e.cap || 0, ...v.filter(x => x != null)) || 1;
  let d = '', prev = -99, last = null;
  v.forEach((x, i) => {
    if (x == null) return;
    last = [(i / (n - 1)) * W, H - 2 - (x / ym) * (H - 4)];
    d += (i - prev <= 3 ? 'L' : 'M') + last[0].toFixed(1) + ',' + last[1].toFixed(1); prev = i;
  });
  return `<svg class="lspark" viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="${esc(L('過去 48 小時風電出力（每小時平均）', 'Wind output, last 48 hours (hourly means)'))}"><path fill="none" stroke="var(--live)" stroke-width="1.5" d="${d}"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.5" fill="var(--live)"/></svg>`;
}
/* 各全國總量的涵蓋範圍（評估與出處見 docs/live-data-sources.md） */
function natScope(k) {
  return ({
    GB: L('大不列顛（不含北愛爾蘭）由電網營運計量的風電；大部分接在配電網的風機沒有計入，所以低於實際的全國風電出力。陸域、離岸不分。',
      'Wind metered by the grid operator in Great Britain (not Northern Ireland); most turbines on the distribution network are not included, so this is below total GB wind output. Onshore and offshore are not split.'),
    DE: L('德國全國，陸域與離岸分開公布；每 15 分鐘的發電量換算成平均功率，之後可能修正。', 'All of Germany, onshore and offshore published separately; 15-minute energy converted to average power, which may be revised later.'),
    FR: L('RTE 的即時資料由遙測值加上估計值組成，之後會換成結算後的數字。', 'RTE’s real-time data is telemetry completed with estimates, later replaced by settled figures.'),
    DK: L('丹麥東、西兩個電網區合計。', 'Western and eastern Denmark (DK1 + DK2) combined.'),
    ERCOT: L('ERCOT 電網約占德州用電的九成；百分比以同一儀表板公布的當月風電容量計算。', 'The ERCOT grid serves about 90% of Texas load; the percentage uses the month’s wind capacity from the same dashboard.'),
    CAISO: L('加州獨立系統營運者約供應加州八成的用電。', 'The California ISO serves about 80% of California’s demand.'),
    BE: L('比利時全國：離岸，加上法蘭德斯與瓦隆的陸域（含接在配電網的風機）；Elia 以有監測的風場實測值推估到全部容量。百分比以 Elia 公布的監測容量計算。',
      'All of Belgium: offshore plus onshore in Flanders and Wallonia (turbines on the distribution network included); Elia scales the measured output of monitored farms up to the whole fleet. The percentage uses the monitored capacity Elia publishes.'),
    PL: L('此刻值是 PSE 首頁「Mapa KSE」地圖的即時快照（網頁小工具的資料，沒有公開文件，可能變動）；48 小時趨勢裡，前一天以前是 PSE 次日公布的每 15 分鐘風電總發電量，今天只有本站約每 30 分鐘取一次的快照。',
      'The current value is the live snapshot on PSE’s homepage map (“Mapa KSE”; the widget’s data, undocumented and subject to change). In the 48-hour trend, earlier days are PSE’s next-day 15-minute total wind generation, and today only has this site’s snapshots, taken about every 30 minutes.'),
    IE: L('愛爾蘭共和國（不含北愛爾蘭）所有風場出力的估計值，每 15 分鐘，取自 EirGrid Smart Grid Dashboard（網頁背後的資料端點，沒有公開文件）；EirGrid 沒說明時間是時段起點、終點還是瞬時值。',
      'An estimate of the output of all wind farms in the Republic of Ireland (Northern Ireland excluded), every 15 minutes, from EirGrid’s Smart Grid Dashboard (the page’s undocumented data endpoint); EirGrid does not say whether a time marks the start or end of the interval or an instant.'),
    NI: L('北愛爾蘭（SONI 區域）所有風場出力的估計值，同樣取自 EirGrid Smart Grid Dashboard；大不列顛的數字不含北愛爾蘭，兩列不重疊。',
      'An estimate of the output of all wind farms in Northern Ireland (the SONI area), also from EirGrid’s Smart Grid Dashboard; the Great Britain figure leaves out Northern Ireland, so the two rows do not overlap.'),
    KR: L('韓國全國每 5 分鐘的瞬時值（KPX 實時電力供需，2024-11-23 起風電單獨列出）。KPX 網頁沒有附授權條款，本站依公共資料入口網站同一數列標示的「使用不受限制」（該數列註明含本土與濟州）與韓國《公共資料法》使用。',
      'Nationwide 5-minute instantaneous values (KPX real-time supply and demand; wind listed separately since 23 Nov 2024). The KPX page carries no licence of its own; the site relies on the same series being listed as “no restriction on use” on Korea’s public data portal (where it is said to include the mainland and Jeju) and on Korea’s Public Data Act.'),
    BR: L('巴西全國互聯電網（SIN）每分鐘的風電出力，大部分在東北部；2021 年 3 月起含 ONS 未監控的電廠。取自 ONS 網站「Energia Agora」頁背後的資料端點（沒有公開文件，也沒有附授權條款），本站依同一數列在 ONS 開放資料入口網站以 CC BY 4.0 公布而使用。端點只有當天（巴西利亞時間）的資料，48 小時趨勢由本站每次取的資料累積。',
      'Wind output of Brazil’s National Interconnected System (SIN) every minute, mostly in the Northeast; since March 2021 it includes plants ONS does not supervise. From the data endpoint behind the “Energia Agora” page on the ONS website (undocumented, with no licence of its own); the site relies on the same series being published under CC BY 4.0 on the ONS open-data portal. The endpoint only holds the current day (Brasília time), so the 48-hour trend is built up from this site’s own fetches.')
  })[k] || '';
}
function natRow(k) {
  const e = INTL.nat[k], fresh = gridFresh(e);
  return `<div class="lrow"><div>${esc(gridName(k))}${L('：', ': ')}<b>${fresh ? WW.int(e.mw) + ' MW' : L('資料延遲', 'delayed')}</b>` +
    (fresh && e.on != null ? ` · ${L('陸域', 'onshore')} ${WW.int(e.on)} / ${L('離岸', 'offshore')} ${WW.int(e.off)} MW` : '') +
    (fresh && e.cap ? ` · ${L('約為' + (k === 'BE' ? '監測容量 ' : '當月風電容量 ') + fmtMW(e.cap) + ' 的 ', 'about ')}${(e.mw / e.cap * 100).toFixed(0)}%${L('', k === 'BE' ? ' of the ' + fmtMW(e.cap) + ' monitored capacity' : ' of the month’s ' + fmtMW(e.cap) + ' wind capacity')}` : '') +
    `</div><div class="gnote">${esc(gridRes(e))} · ${esc(gridTime(k, e))}</div>${natSpark(e)}<div class="gnote">${esc(natScope(k))}</div></div>`;
}
/* 國家概況：此刻的風電出力（澳洲、加拿大各電網；英、德、法、丹全國；美國德州、加州電網）與 48 小時趨勢 */
function intlProfileBox(iso) {
  const keys = liveKeys(iso);
  if (!keys.length) return '';
  const rows = keys.map(k => {
    if (INTL.nat && INTL.nat[k]) return natRow(k);
    const g = INTL.grids[k], fresh = gridFresh(g);
    return `<div class="lrow"><div>${esc(gridName(k))}${L('：', ': ')}<b>${fresh ? WW.int(g.mw) + ' MW' : L('資料延遲', 'delayed')}</b>` +
      (fresh && g.cap_listed ? ` · ${L('約為已登錄容量 ' + fmtMW(g.cap_listed) + ' 的 ', 'about ')}${(g.mw / g.cap_listed * 100).toFixed(0)}%${L('', ' of ' + fmtMW(g.cap_listed) + ' registered')}` : '') +
      `</div><div class="gnote">${esc(gridRes(g))} · ${esc(gridTime(k, g))}</div>${liveSpark(INTL.hist && INTL.hist[k], g.cap_listed)}</div>`;
  }).join('');
  const other = iso === 'AUS' ? L('西澳與北領地不在東部電網，沒有即時資料。', 'Western Australia and the Northern Territory are outside the NEM and have no live data here.')
    : iso === 'CAN' ? L('其他省份沒有公開的即時資料。', 'Other provinces publish no live data.')
    : iso === 'USA' ? L('美國其他地區沒有列入。', 'Other US regions are not included.') : '';
  const ring = INTL.grids && keys.some(k => INTL.grids[k]) ? L('地圖上綠色外圈的風場有即時資料。', 'Farms with a green ring on the map have live data.')
    : L('只有總量，沒有逐場的即時資料。', 'Totals only; there is no live data per farm.');
  return `<div class="livebox intl">🌬 ${T('liveNow')}${rows}<div class="gnote">${other ? other + ' ' : ''}${ring}</div>${keys.map(gridNotice).join('')}</div>`;
}
/* 全球或洲的概況：各地此刻的風電出力清單（範圍與時間各不相同，不加總） */
function liveWorldBox() {
  const items = [];
  if (INTL) [INTL.grids, INTL.nat || {}].forEach(o => Object.keys(o).forEach(k => { const g = o[k]; if (gridFresh(g) && inScope(g.iso)) items.push({ k, iso: g.iso, mw: g.mw, ago: agoText(g.time) }); }));
  if (WW.live && WW.live.isLive() && inScope('TWN')) {
    const st = WW.live.srcTime() || '';                       // 台電的資料時間是台灣時間、沒有時區
    items.push({ k: 'TPC', iso: 'TWN', mw: WW.live.totals().total, ago: st ? agoText(/(Z|[+-]\d\d:?\d\d)$/i.test(st) ? st : st + '+08:00') : '' });
  }
  if (!items.length) return '';
  items.sort((a, b) => b.mw - a.mw);
  return `<div class="livebox intl">🌬 ${L('各地此刻的風電出力', 'Wind output right now')}<div class="rows lnow">` +
    items.map(x => `<span><a href="#" data-liso="${x.iso}">${esc(gridName(x.k))}</a></span><span><b>${WW.int(x.mw)} MW</b><small class="lago">${esc(x.ago)}</small></span>`).join('') +
    `</div><div class="gnote">${L('各來源的範圍與時間不同（有的只是一個電網，英國不含大部分配電網的風機），不能加總成全球數字。點名稱看該國的說明、48 小時趨勢與資料授權。',
      'Sources differ in coverage and timing (some are a single grid, and Great Britain leaves out most turbines on the distribution network), so they do not add up to a world total. Click a name for its notes, 48-hour trend and data licence.')}</div></div>`;
}
function liveBoxFor(f) {
  if (f.iso === 'AUS' || f.iso === 'CAN') {
    const x = liveFor(f);
    if (!x) return INTL && !f.pipe ? '<div class="livebox none" data-live><span class="gnote">' + L('這座風場沒有公開的即時資料（目前只有澳洲東部電網、亞伯達與安大略的風場有）。', 'No live data for this farm (only farms on Australia’s NEM, in Alberta and in Ontario have it).') + '</span></div>' : '';
    const g = INTL.grids[x.grid], pct = x.cap ? (x.mw / x.cap * 100).toFixed(0) : null;
    return `<div class="livebox" data-live>🌬 ${T('liveNow')}${L('：', ': ')}<b>${WW.num(x.mw, x.mw < 100 ? 1 : 0)} MW</b>${pct != null ? ` · ${L('約為裝置容量的 ' + pct + '%', pct + '% of capacity')}` : ''}` +
      `<br><span class="gnote">${esc(gridName(x.grid))} · ${esc(gridRes(g))} · ${esc(gridTime(x.grid, g))}${x.est ? '<br>' + esc(L('一個發電機組涵蓋數座風場，依容量比例估算。', 'One grid unit covers several farms; split by capacity (estimate).')) : ''}</span>` +
      gridNotice(x.grid) + `<div class="links" style="margin-top:6px"><a href="${esc(GRID_SRC[x.grid])}" target="_blank" rel="noopener">${T('lnkSrc')} ↗</a></div></div>`;
  }
  if (!WW.live || f.iso !== 'TWN') return '';
  const units = WW.live.unitsForGlobalFarm(f.name); if (!units.length) return '';
  const out = units.reduce((s, u) => s + (WW.live.RT[u.id] || 0), 0), cap = units.reduce((s, u) => s + (u.cap || 0), 0);
  const when = WW.live.isLive() ? L('台電', 'Taipower') + ' ' + WW.live.fmtSrc(WW.live.srcTime()) : L('模擬', 'simulated');
  return `<div class="livebox" data-live>🌬 ${T('liveNow')}：<b>${out.toFixed(1)} MW</b>${cap ? ` · ${T('availability')} ${(out / cap * 100).toFixed(0)}%` : ''}<br><span class="gnote">${esc(units.map(u => u.tp).join(' + '))} · ${esc(when)}</span>
    <div class="links" style="margin-top:6px"><a href="#/live?farm=${esc(units[0].id)}">${T('liveSee')} →</a></div></div>`;
}
/* ================= 風場詳情：國內地位、分期、附近與同開發商風場、更多連結、回報錯誤、複製連結 ================= */
const REPO_URL = 'https://github.com/dofliu/windfarmTaiwan';
const NEAR_KM = 30, REL_SHOW = 6, REL_CAP = 60;
function kmBetween(la1, lo1, la2, lo2) {
  const s1 = Math.sin((la2 - la1) * D2R / 2), s2 = Math.sin((lo2 - lo1) * D2R / 2);
  return 12742 * Math.asin(Math.min(1, Math.sqrt(s1 * s1 + Math.cos(la1 * D2R) * Math.cos(la2 * D2R) * s2 * s2)));
}
/* 30 km 內的其他風場（跨國也算，依距離排序）；共用代用座標的紀錄位置不實：不替它找附近，也不列進別人的附近 */
function nearbyFarms(f) {
  if (f.pseudo || f.nStack) return null;
  const dLat = NEAR_KM / 111, dLon = dLat / Math.max(0.05, Math.cos(f.lat * D2R)), out = [];
  for (const g of D.farms) {
    if (g === f || g.nStack || Math.abs(g.lat - f.lat) > dLat) continue;
    const dl = Math.abs(g.lon - f.lon); if (Math.min(dl, 360 - dl) > dLon || isAgg(g)) continue;
    const km = kmBetween(f.lat, f.lon, g.lat, g.lon);
    if (km <= NEAR_KM) out.push({ g, km });
  }
  return out.sort((a, b) => a.km - b.km);
}
/* 同開發商：業主欄位（GEM、GPPD、精選清單）寫法不一，比對前先正規化——去重音、括號與公司型態字尾（Co Ltd、A/S…），
   再去掉「能源、電力、國名」這類泛稱字尾，但剩下的字若全是泛稱或地名就停（Shanghai Electric Power 不會縮成 Shanghai）；
   幾個常見集團的不同寫法另外對照（例：China Three Gorges／Three Gorges）。
   build_farms.py 把業主截在 60 字，被截斷的最後一段只比對開頭。寧可少配，不要配錯。 */
const OWN_LEGAL = new Set('co ltd limited inc incorporated llc lp llp plc corp corporation company sa ag se ab as asa ps aps gmbh bv nv spa srl sas sl slu sau oy oyj pty kk group holding holdings jsc pjsc bhd sdn pte tbk ltda sarl kg cv'.split(' '));
const OWN_WEAK = new Set(('energy energia energie power renewable renewables renovables wind windkraft windenergie vindkraft vind eolica eolico eolien eolienne solar offshore onshore ' +
  'green clean new investment investments development generation resources electric electricity capital international global ' +
  'taiwan japan korea china uk usa us america americas north europe germany deutschland france italia italy spain espana portugal polska poland greece hellas ' +
  'sweden sverige norway norge denmark danmark finland netherlands nederland belgium ireland australia canada brasil brazil mexico chile india vietnam philippines turkey romania').split(' '));
const OWN_PLACE = new Set(('state national provincial municipal city county province region inner mongolia anhui beijing chongqing fujian gansu guangdong guangxi guizhou hainan hebei heilongjiang ' +
  'henan hubei hunan jiangsu jiangxi jilin liaoning ningxia qinghai shaanxi shandong shanghai shanxi sichuan tianjin tibet xinjiang yunnan zhejiang hong kong').split(' '));
const OWN_PREFIX = [['taiwan power', 'taipower'], ['copenhagen infrastructure', 'cip'], ['china three gorges', 'three gorges'], ['china resources', 'china resources'], ['huarun', 'china resources'],
  ['state power investment', 'spic'], ['china general nuclear', 'cgn'], ['china guangdong nuclear', 'cgn'], ['china longyuan', 'longyuan'], ['china datang', 'datang'], ['china huadian', 'huadian'],
  ['china huaneng', 'huaneng'], ['china energy investment', 'china energy'], ['dong energy', 'orsted']];
const OWN_ALIAS = { cip: 'cip', dong: 'orsted' };
const ownGeneric = t => OWN_WEAK.has(t) || OWN_PLACE.has(t) || t.length < 3;
/* 業主欄在 GEM 原始資料裡有時被截在半個括號（例：「JERA Co Inc [」）：顯示時去掉沒寫完的括號並加「…」 · trim a dangling bracket left by the source's cut */
function ownerTxt(f) { const s = f.owner || ''; return /\[[^\]]*$/.test(s) ? s.replace(/\s*\[[^\]]*$/, '').replace(/[;,\s]+$/, '') + '…' : s; }
function ownerParts(f) {
  if (f._own) return f._own;
  const raw = f.owner || '', cut = raw.length >= 60 && !raw.endsWith('…'), seen = new Set();
  const segs = raw.replace(/…$/, '').split(/\s*;\s*|\s+\/\s+/).filter(Boolean);
  f._own = segs.map((seg, i) => {
    let w = (/[^\x00-\x7f]/.test(seg) ? seg.normalize('NFD').replace(/[̀-ͯ]/g, '') : seg).toLowerCase().replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ß/g, 'ss').replace(/ł/g, 'l').replace(/đ/g, 'd')
      .replace(/\([^)]*\)?/g, ' ').replace(/\b([a-z])\/([a-z])\b/g, '$1$2').replace(/[.'’]/g, '').replace(/windpower/g, 'wind power').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
    if (w[0] === 'the') w.shift();
    const rawKey = w.join(' ');
    if (!rawKey) { const k = seg.replace(/[^぀-ヿ㐀-鿿가-힯]/g, ''); return k.length >= 2 ? { label: seg.trim(), key: k, raw: k, trunc: false } : null; }
    if (/^(unknown|n a|na|none|other|others|various)$/.test(rawKey)) return null;
    const pre = OWN_PREFIX.find(([x]) => rawKey === x || rawKey.startsWith(x + ' '));
    let key;
    if (pre) key = pre[1];
    else {
      let weak = false;
      while (w.length > 1) {
        const last = w[w.length - 1];
        if (OWN_LEGAL.has(last)) { w.pop(); continue; }
        if (!OWN_WEAK.has(last) || w.slice(0, -1).every(ownGeneric)) break;     // 剩下的字全是泛稱或地名：停
        w.pop(); weak = true;
      }
      if (w[0] === 'china' && w.length > 1 && !ownGeneric(w[1])) w.shift();   // China Longyuan＝Longyuan
      key = w.join(' ');
      if (weak && key.length < 3) key = rawKey;                                   // 去掉泛稱後只剩兩三個字母：不拿來比
      key = OWN_ALIAS[key] || key;
    }
    return { label: seg.trim(), key, raw: rawKey, trunc: cut && i === segs.length - 1 };
  }).filter(p => p && !seen.has(p.key) && seen.add(p.key));
  return f._own;
}
/* 正規化全部業主約需 0.1 秒（手機更久）：風場資料載入後利用瀏覽器空檔先算好，第一次開卡片才不會卡頓 */
function warmOwners() {
  const list = D.farms.filter(f => !f._hay || (f.owner && !f._own));          // 也順便算好搜尋用字串，第一次搜尋不卡頓
  const idle = window.requestIdleCallback ? fn => requestIdleCallback(fn, { timeout: 1000 })      // 繪圖迴圈一直忙時也至少每秒做一小段
    : fn => setTimeout(() => { const t = performance.now(); fn({ timeRemaining: () => 8 - (performance.now() - t) }); }, 60);
  let i = 0;
  const step = dl => {
    do { for (const e = Math.min(list.length, i + (dl.didTimeout ? 1000 : 200)); i < e; i++) { hayOf(list[i]); if (list[i].owner) ownerParts(list[i]); } } while (i < list.length && dl.timeRemaining() > 2);
    if (i < list.length) idle(step);
  };
  idle(step);
}
const ownerMatch = (a, b) => a.key === b.key || (a.trunc && a.raw.length >= 12 && b.raw.startsWith(a.raw)) || (b.trunc && b.raw.length >= 12 && a.raw.startsWith(b.raw));
function sameOwnerLists(f) {
  const res = ownerParts(f).slice(0, 2).map(p => ({ p, list: [] }));
  if (!res.length) return res;
  for (const g of D.farms) {
    if (g === f || !g.owner || isAgg(g)) continue;
    const gp = ownerParts(g);
    for (const r of res) if (gp.some(q => ownerMatch(r.p, q))) r.list.push(g);
  }
  res.forEach(r => r.list.sort((a, b) => (b.iso === f.iso) - (a.iso === f.iso) || b.mw - a.mw));
  return res.filter(r => r.list.length);
}
/* 國內地位：以時間軸年份（年底）計，已除役的以最後運轉的一年；排名只比本站收錄的逐場紀錄（不含整區彙總），
   占比的分母是國家年底累計裝置容量（台灣＝能源署、日本＝JWPA、其他＝IRENA） */
function rankYear(f) {
  let y = Math.min(Y1, Math.floor(S.year + 1e-6));
  if (f.end && y >= f.end) y = f.end - 1;
  return Math.max(y, f.year);
}
const phaseDone = (f, p) => !f.pipe && (!p[0] || p[0] - BUILD <= S.year);
const cardYearKeyOf = f => rankYear(f) + '|' + (f.ph ? f.ph.filter(p => phaseDone(f, p)).length : 0);
function rankHTML(f) {
  if (!farmsReady || f.pseudo || isAgg(f)) return '';
  const c = byIso[f.iso], cn = c ? cname(c) : L('該國', 'this country');     // 沒有國家統計的地區（例：波士尼亞）只列排名
  const all = (farmsByIso[f.iso] || []).filter(g => !isAgg(g));
  const tile = (big, small) => '<div><b>' + esc(big) + '</b><span>' + esc(small) + '</span></div>';
  if (f.pipe) {
    const pl = all.filter(g => g.pipe);
    return pl.length < 2 ? '' : '<div class="fh">' + esc(T('rankHeadPipe')) + '</div><div class="ftiles">' + tile(T('rankNo')(1 + pl.filter(g => g.mw > f.mw).length), T('rankOfPipe')(cn, pl.length)) + '</div>';
  }
  const y = rankYear(f), mw = farmMwAt(f, y), isOff = t => t !== 'onshore';
  const act = all.filter(g => !g.pipe && farmActive(g, y)), same = act.filter(g => isOff(g.type) === isOff(f.type));
  const above = list => list.filter(g => farmMwAt(g, y) > mw).length;
  const tiles = [];
  if (act.length >= 2) {
    let small = T('rankOf')(cn, act.length);
    if (same.length >= 3 && same.length < act.length) small += L('；', ' · ') + T('rankType')(T('type')[isOff(f.type) ? 'offshore' : 'onshore'], 1 + above(same));
    tiles.push(tile(T('rankNo')(1 + above(act)), small));
  }
  const i = y - Y0, nat = c && i >= 0 ? (c.on[i] || 0) + (c.off[i] || 0) : 0;
  if (nat > 0 && mw > 0 && mw <= nat) { const p = mw / nat * 100; tiles.push(tile((p >= 10 ? Math.round(p) : p >= 0.1 ? p.toFixed(1) : '<0.1') + '%', T('shareOf')(cn))); }
  return tiles.length ? '<div class="fh">' + esc(T('rankHead')(y)) + '</div><div class="ftiles">' + tiles.join('') + '</div>' : '';
}
/* 分期時間軸（兩期以上）：每一期一列，長條接在前一期之後（累積到全場容量）；時間軸年份還沒完工的一期畫成虛線框 */
function phaseHTML(f) {
  if (!f.ph || f.ph.length < 2) return '';
  const tot = f.ph.reduce((s, p) => s + p[1], 0) || 1, cls = f.type === 'onshore' ? 'on' : f.type === 'floating' ? 'fl' : 'off';
  let cum = 0;
  const rows = f.ph.map(p => {
    const x = cum / tot * 100, w = p[1] / tot * 100; cum += p[1];
    return '<li' + (phaseDone(f, p) ? '' : ' class="todo"') + '><span class="y">' + (p[0] || '?') + '</span><span class="tr"><i class="' + cls + '" style="left:' + x.toFixed(2) + '%;width:' + Math.max(w, 1.5).toFixed(2) + '%"></i></span><span class="v">+' + esc(fmtMW(p[1])) + '</span></li>';
  }).join('');
  return '<div class="fh">' + esc(T('phTitle')) + '</div><ul class="fphase" role="list">' + rows + '</ul>';
}
let cardYearKey = '';
function refreshCardYear() {                 // 時間軸年份改變：只重畫國內地位與分期（不動卡片其他部分與捲動位置）
  const f = cardItem && cardItem.kind === 'farm' ? cardItem.f : null;
  if (!f || f.pseudo) return;
  const k = cardYearKeyOf(f); if (k === cardYearKey) return; cardYearKey = k;
  const card = $('g-infoCard'), a = card.querySelector('.fstat'), b = card.querySelector('.fphw');
  if (a) a.innerHTML = rankHTML(f);
  if (b) b.innerHTML = phaseHTML(f);
}
/* 可點選的風場清單（附近、同開發商）：連結本身就是深連結，可另開分頁；一般點選則直接切換卡片 */
let relFarms = [];
function relItem(g, f, km) {
  const i = relFarms.push(g) - 1;
  const when = g.pipe ? (g.year ? T('expected') + ' ' + g.year : T('tbd')) : g.yu ? T('yearUnknown') : g.year + (g.end ? '–' + g.end : '');
  const bits = [fmtMW(g.mw), String(when)];
  if (g.iso !== f.iso && byIso[g.iso]) bits.push(cname(byIso[g.iso]));
  if (km != null) bits.push((km < 10 ? km.toFixed(1) : Math.round(km)) + ' km');
  return '<li><a href="' + esc(WW.hashFor('global', null, { r: byIso[g.iso] ? g.iso : null, f: g.name })) + '" data-rel="' + i + '"><span class="n">' + esc(fname(g)) + '</span><span class="m">' +
    '<span class="gtag ' + stCls(g) + '">' + (g.pipe || g.st === 4 ? T('st')[g.st] : T('type')[g.type]) + '</span>' + esc(bits.join(' · ')) + '</span></a></li>';
}
function relSection(key, title, list, f, withKm, note) {
  const shown = list.slice(0, REL_CAP), open = WW.store.get('ww_card_' + key, '1') === '1';
  return '<details class="frel" data-k="' + key + '"' + (open ? ' open' : '') + '><summary>' + esc(title) + '<span class="cnt">' + list.length + '</span></summary>' +
    '<ul' + (shown.length > REL_SHOW ? ' class="clip"' : '') + '>' + shown.map(x => withKm ? relItem(x.g, f, x.km) : relItem(x, f)).join('') + '</ul>' +
    (shown.length > REL_SHOW ? '<button type="button" class="frmore">' + esc(T('relMore')(shown.length)) + '</button>' : '') +
    (list.length > REL_CAP ? '<div class="gnote">' + esc(T('relCap')(list.length - REL_CAP)) + '</div>' : '') + (note ? '<div class="gnote">' + esc(note) + '</div>' : '') + '</details>';
}
/* 深連結（複製連結、回報錯誤用）：單檔版一律指向正式網站 */
function itemLink(it) {
  const p = { r: byIso[it.iso] ? it.iso : null };
  if (it.kind === 'ms') p.ms = it.m.name; else if (it.kind === 'port') p.port = it.p.id; else if (it.kind === 'event') p.ev = it.e.id; else p.f = it.f.name;
  return WW.pageURL(WW.hashFor('global', null, p));
}
/* 「回報資料錯誤」：開一則預填好的 GitHub issue（標題與欄位中英並列，方便維護者與回報者） */
function reportURL(it) {
  const f = it.f, c = byIso[it.iso], Z = I18N.zh, E = I18N.en;
  const both = (z, e) => z === e ? z : z + ' / ' + e;
  const rows = [
    (it.kind === 'ms' ? '里程碑 Milestone' : it.kind === 'port' ? '港口 Port' : it.kind === 'event' ? '事件 Event ' + it.e.id : '風場 Farm') + ': ' + it.name + (it.zh && it.zh !== it.name ? ' / ' + it.zh : ''),
    '國家 Country: ' + (c ? c.zh + ' / ' + c.name : (it.iso || '—')),
    '座標 Coordinates: ' + (it.lat == null ? '—' : (+it.lat).toFixed(4) + ', ' + (+it.lon).toFixed(4)) + (f && f.nStack ? '（共用代用座標 shared placeholder point）' : f && (f.flags & 1) ? '（概略位置 approximate）' : '')
  ];
  if (f && !f.pseudo) {
    rows.push('容量 Capacity: ' + f.mw + ' MW' + (f.ph ? '（' + f.ph.map(p => (p[0] || '?') + ': ' + p[1]).join(', ') + '）' : ''));
    rows.push('狀態 Status: ' + both(Z.st[f.st], E.st[f.st]) + ' · ' + both(Z.type[f.type], E.type[f.type]) + ' · ' + (f.yu ? '年份不詳 year unknown' : (f.pipe ? '預計 expected ' : '') + (f.year || '—') + (f.end ? '–' + f.end : '')));
    if (f.owner) rows.push('業主 Owner: ' + f.owner);
    if (f.turbine) rows.push('機型 Turbines: ' + f.turbine);
    rows.push('資料集 Dataset: ' + (['精選清單 curated list', 'GPPD (WRI)', 'GEM Global Wind Power Tracker', '2026 年整理清單 2026 compilation', '德國 MaStR (Bundesnetzagentur)', '英國 REPD (DESNZ, OGL v3)'][f.src] || '—'));
  } else if (it.kind === 'ms') rows.push('年份 Year: ' + it.m.year);
  else if (it.kind === 'event') { rows.push('日期 Date: ' + it.e.date); rows.push('出處 Sources: ' + it.e.src.join(' ')); }
  else if (it.kind === 'port') {
    const pt = it.p;
    rows.push('角色 Roles: ' + pt.roles.map(r => I18N.zh.role[r] + ' / ' + I18N.en.role[r]).join('; '));
    rows.push('狀態 Status: ' + (pt.status === 'developing' ? '開發中 / in development' : pt.status === 'former' ? '已停止 / no longer active' : '使用中 / in use') + (pt.since ? ' · ' + pt.since : ''));
    if (pt.farms && pt.farms.length) rows.push('服務過的風場 Farms served: ' + pt.farms.join('; '));
    rows.push('出處 Sources: ' + (pt.src || []).join(' '));
  }
  rows.push('連結 Link: ' + itemLink(it));
  const body = rows.map(r => '- ' + r).join('\n') + '\n\n### 哪裡有錯？正確的資料是什麼？ What is wrong, and what is correct?\n\n\n### 出處 Source (URL or document)\n\n';
  const title = '資料錯誤 Data error: ' + it.name + (c ? ' (' + c.name + ')' : '');
  return REPO_URL + '/issues/new?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
}
/* 風場卡片的水下基礎列：有逐場紀錄就一律顯示（附出處）；沒有紀錄的只在水下基礎圖層顯示「型式不詳」 */
function fdHTML(f) {
  if (!f || f.pipe || f.pseudo || f.type === 'onshore' || !FD || (!f.fd && S.layer !== 'fd')) return '';
  const r = f.fd, note = r && (lang === 'zh' ? r.zh : r.en);
  const src = r ? (r.o || []).map(id => '<a href="' + esc(FD.meta.ospar.url) + '" target="_blank" rel="noopener" title="' + esc(FD.meta.ospar.title) + '">OSPAR ' + esc(id) + '</a>')
    .concat(r.u ? ['<a href="' + esc(r.u) + '" target="_blank" rel="noopener" title="' + esc(T(r.o ? 'fdSecond' : 'fdSrc')) + '">' + esc(hostOf(r.u)) + '</a>'] : []) : [];
  return '<div class="ffd"><i class="fdsw fd-' + fdGroup(f) + '"></i><b>' + esc(T('fdLabel')) + '</b>' + esc(L('：', ': ') + fdText(f)) +
    (src.length ? '<span class="fds">' + src.join('') + '</span>' : '') + (note ? '<div class="gnote vn">' + esc(note) + '</div>' : '') +
    (!r && (f.fdx || f.type !== 'floating') ? '<div class="gnote vn">' + esc(f.fdx ? f.fdx[lang === 'zh' ? 0 : 1] : T('fdStep')) + '</div>' : '') +
    (fdDimText(f) ? '<div class="fdim">' + esc(fdDimText(f)) + (r.du ? '<span class="fds"><a href="' + esc(r.du) + '" target="_blank" rel="noopener" title="' + esc(T('fdDimSrc')) + '">' + esc(hostOf(r.du)) + '</a></span>' : '') + (r.dz ? '<div class="gnote vn">' + esc(lang === 'zh' ? r.dz : r.de) + '</div>' : '') + '</div>' : '') +
    fdSVG(f) + '</div>';
}
/* 風場卡片的補充列：USWTDB 的機組與尺寸（美國）、離岸距離（由海岸線計算）、實際年發電量（EIA-923）或估計年發電量（容量 × 該國風電平均容量因數） */
function factsHTML(f) {
  if (!f || f.pipe || f.pseudo) return '';
  const rows = [], row = (label, text, note, link, vn) => '<div class="ffact"><b>' + esc(label) + '</b>' + esc(L('：', ': ') + text) + (link || '') + (note ? '<div class="gnote' + (vn ? ' vn' : '') + '">' + esc(note) + '</div>' : '') + '</div>';
  const tb = tbOf(f);
  if (tb) {
    const rng = v => v[0] === v[1] ? fmtNum(v[0]) : fmtNum(v[0]) + '–' + fmtNum(v[1]), dm = fdDims(f);   // 已有查證過的尺寸（水下基礎列）就不重複列 USWTDB 的
    const txt = [tb.n + ' ' + T('units'), tb.m ? tb.m + (tb.mn > 1 ? L('（', ' (') + T('tbModels')(tb.mn) + L('）', ')') : '') : null,
      tb.hh && !(dm && dm.hub != null) ? T('dimHub') + ' ' + rng(tb.hh) + ' m' : null, tb.rd && !(dm && dm.rotor) ? T('dimRotor') + ' ' + rng(tb.rd) + ' m' : null].filter(Boolean).join(' · ');
    const link = tb.src === 'us' ? '<span class="fds"><a href="' + esc(TB.meta.url) + '" target="_blank" rel="noopener" title="' + esc(T('tbSrcT') + ' ' + (TB.meta.version || '')) + '">USWTDB</a></span>'
      : tb.src === 'de' ? '<span class="fds"><a href="' + esc(TBD.meta.url) + '" target="_blank" rel="noopener" title="' + esc(T('tbDeT')) + '">' + esc(T('tbDeCr')) + '</a></span>'
      : tb.src === 'dk' ? '<span class="fds"><a href="' + esc(TBK.meta.url) + '" target="_blank" rel="noopener" title="' + esc(T('tbDkT') + ' · ' + TBK.meta.credit) + '">' + esc(T('tbDkCr')) + '</a></span>'
      : '<span class="fds"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" title="' + esc(T('tbOsmT')) + '">' + esc(T('tbOsmCr')) + '</a></span>';
    rows.push(row(T('tbLabel'), txt, tb.src === 'us' ? T('tbNote') : tb.src === 'de' ? T('tbDeNote') : tb.src === 'dk' ? T('tbDkNote') : T('tbOsmNote'), link, true));
  }
  const ck = f.type !== 'onshore' && !f.nStack ? coastKm(f) : null;
  if (ck != null) rows.push(row(T('coastLabel'), L('約 ', 'about ') + (ck < 10 ? ck.toFixed(1) : Math.round(ck)) + ' km', T('coastNote'), '', true));
  const ag = genOf(f), cf = STATS && STATS.cf && STATS.cf[f.iso];
  if (ag) {                                                        // 實測值：最近一年＋各年
    const ys = Object.keys(ag.y).sort(), last = ys[ys.length - 1], fy = y => fmtGWh(ag.y[y][0]) + L('（', ' (') + T('actCf') + ' ' + ag.y[y][1].toFixed(1) + '%' + L('）', ')');
    const src = T('actSrc')[f.iso] || ['', '', ''];
    const link = '<span class="fds"><a href="' + esc(GEN.meta.url[f.iso] || '') + '" target="_blank" rel="noopener" title="' + esc(src[2]) + '">' + esc(src[1]) + '</a></span>';
    const rk = outRankOf(f);
    rows.push(row(T('actLabel'), last + L(' 年 ', ': ') + fy(last),
      (ys.length > 1 ? ys.slice(0, -1).map(y => y + L(' 年 ', ': ') + fy(y)).join(L('；', '; ')) + L('。', '. ') : '') + T('actNote')(fmtNum(ag.mw), src[0], f.iso) +
      (rk ? L('。', '. ') + T('outRank')(rk.y, rk.cf, rk.n, rk.gen) : '') + (f.iso === 'DNK' ? L('。', '. ') + T('outCredit')(dkGot()) : f.iso === 'AUS' ? L('。', '. ') + T('outCreditAU') : f.iso === 'GBR' ? L('。', '. ') + T('outCreditGB')(gbCredit()) : ''), link + (rk ? ' <button type="button" class="fout">' + esc(T('outSee')) + '</button>' : '')));
  } else if (cf && f.st === 0 && !(f.end && S.year >= f.end)) {
    const gwh = f.mw * cf.cf * 8.76, c = byIso[f.iso];
    rows.push(row(T('genLabel'), L('約 ', 'about ') + fmtGWh(gwh), T('genNote')(c ? cname(c) : f.iso, (cf.cf * 100).toFixed(1), cf.y[0] + '–' + cf.y[1]) + (f.type !== 'onshore' ? T('genOff') : '')));
  }
  if (f.iso === 'TWN' && !LITE && WW.live && WW.live.unitsForGlobalFarm(f.name).length) {   // 台灣即時取樣（含民營）
    if (!SAMP) needSamp();
    const sp = sampOfFarm(f);
    if (sp) rows.push(row(T('sampLabel'), T('sampVal')(fmtMWv(sp.out), sp.cf.toFixed(1)),
      T('sampNote')(sp.from, sp.to, sp.units.map(k => WW.live.unitName(k)).join(L('、', ', ')), sp.part),
      ' <button type="button" class="fout" data-out="TWS" data-k="' + esc(sp.units[0]) + '">' + esc(T('outSee')) + '</button>'));
  }
  const sc = scaleOf(f);                                           // 風機有多大：熟悉的東西比（core.js WW.scaleHTML）
  if (sc) rows.push(WW.scaleHTML(sc.hub, sc.rotor, { note: sc.mixed ? L('同場有不同機型，以最大的計。', 'Mixed models: the largest is used. ') : '' }));
  return rows.length ? '<div class="ffacts">' + rows.join('') + '</div>' : '';
}
/* 一部風機的輪轂高度與葉輪直徑：本站逐場查證的尺寸優先（只有塔高的不用），其次 USWTDB／MaStR 的機組資料；範圍取最大機型 */
function scaleOf(f) {
  const dm = fdDims(f), tb = tbOf(f), mx = v => Array.isArray(v) ? v[1] : v;
  if (dm && dm.hub != null && dm.rotor && !dm.tower) return { hub: mx(dm.hubRange), rotor: dm.rotor, mixed: Array.isArray(dm.hubRange) && dm.hubRange[0] !== dm.hubRange[1] };
  if (tb && tb.hh && tb.rd) return { hub: tb.hh[1], rotor: tb.rd[1], mixed: tb.hh[0] !== tb.hh[1] || tb.rd[0] !== tb.rd[1] };
  return null;
}
const fmtGWh = v => v >= 1000 ? (v / 1000).toLocaleString('en-US', { maximumFractionDigits: v >= 10000 ? 0 : 1 }) + ' TWh' : (v >= 100 ? Math.round(v) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + ' GWh';
/* 到最近海岸線的距離（公里）：Natural Earth 1:50m 國界多邊形的邊（沿海的邊就是海岸線），只看附近 4 度內的多邊形 */
function coastKm(f) {
  if (f._coast !== undefined) return f._coast;
  const lat = f.lat, lon = f.lon, kx = 111.32 * Math.cos(lat * D2R), ky = 110.574;
  let best = Infinity;
  for (let k = 0; k < RINGS.length; k++) {
    const bx = ringBox[k]; if (bx[2] < lon - 4 || bx[0] > lon + 4 || bx[3] < lat - 4 || bx[1] > lat + 4) continue;
    const r = RINGS[k];
    for (let i = 0; i < r.length - 2; i += 2) {
      const ax = (r[i] - lon) * kx, ay = (r[i + 1] - lat) * ky, bx_ = (r[i + 2] - lon) * kx, by = (r[i + 3] - lat) * ky;
      const dx = bx_ - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = l2 ? clamp(-(ax * dx + ay * dy) / l2, 0, 1) : 0;
      const d = Math.hypot(ax + t * dx, ay + t * dy); if (d < best) best = d;
    }
  }
  return (f._coast = best < Infinity && best < 400 ? best : null);
}
/* 風場的尺寸（公尺）：水深取範圍上限、輪轂高度取範圍平均；沒有值的回傳 null */
function fdDims(f) {
  const r = f && f.fd; if (!r) return null;
  const avg = v => Array.isArray(v) ? (v[0] + v[1]) / 2 : v;
  const o = { depth: r.d ? r.d[1] : null, depthRange: r.d || null, hub: r.h != null ? avg(r.h) : null, hubRange: r.h, rotor: r.r || null, tower: r.hk === 'tower', url: r.du || null };
  return (o.depth != null || o.hub != null || o.rotor != null) ? o : null;
}
const fmtRange = v => Array.isArray(v) ? (v[0] == null ? '≤' + fmtNum(v[1]) : v[0] === v[1] ? fmtNum(v[0]) : fmtNum(v[0]) + '–' + fmtNum(v[1])) : fmtNum(v);   // [null, max]＝來源只寫最大水深
const fmtNum = v => (Math.round(v * 10) / 10).toLocaleString('en-US');
function fdDimText(f) {                                             // 「水深 15–20 m · 輪轂高度 90 m · 葉輪直徑 120 m」
  const d = fdDims(f); if (!d) return '';
  const parts = [];
  if (d.depthRange) parts.push(T('dimDepth') + ' ' + fmtRange(d.depthRange) + ' m');
  if (d.hub != null) parts.push(T(d.tower ? 'dimTower' : 'dimHub') + ' ' + fmtRange(d.hubRange) + ' m');
  if (d.rotor) parts.push(T('dimRotor') + ' ' + fmtNum(d.rotor) + ' m');
  return parts.join(' · ');
}
/* 風場卡片的剖面圖：海面、海床、風機與水下基礎型式。有水深、輪轂高度、葉輪直徑的風場依實際數值等比例畫（三者缺的用示意值補位），
   沒有的維持示意圖（非等比例） */
const SVG_COL = WW.FD_SVG_COL;
function fdSVG(f) {
  const r = f.fd, zh = lang === 'zh';
  const typeKey = t => (t === 'fl' || f.type === 'floating') ? 'fl:' + ((r && r.s) || '') : t;
  let items;                                                     // [{key, label, n}]
  if (!r) items = f.type === 'floating' ? [{ key: 'fl:' }] : null;
  else if (r.t === 'mx') items = (r.p || []).slice(0, 3).map(p => ({ key: typeKey(p[0]), n: p[1], label: fdTypeName(p[0]) }));
  else items = [{ key: typeKey(r.t) }];
  if (!items || !items.length) return '';
  const dm = fdDims(f), scaled = !!dm, k = items.length, W = 320;
  // 等比例：以公尺換算像素；缺的量用示意值補位（水深 25、輪轂 90、葉輪 130 m），並確保海床帶至少 28 px 讓基礎畫得出來
  const depthM = dm && dm.depth != null ? dm.depth : 25, hubM = dm && dm.hub != null ? dm.hub : 90, rotM = dm && dm.rotor ? dm.rotor : 130;
  const H = scaled ? 200 : 168, PAD_T = 8, PAD_B = 20;
  const px = scaled ? (H - PAD_T - PAD_B) / (hubM + rotM / 2 + Math.max(depthM, 8)) : 0;
  const SEA = scaled ? Math.round(PAD_T + (hubM + rotM / 2) * px) : 86, BED = scaled ? Math.min(H - PAD_B + 6, SEA + Math.max(28, Math.round(depthM * px))) : 148, slot = W / k;
  const geom = scaled ? { hubY: Math.round(SEA - hubM * px), rr: Math.max(6, rotM / 2 * px) } : null;
  const L_ = (a, b) => zh ? a : b, P = [];
  P.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="rgba(255,255,255,.04)"/>');
  P.push('<rect x="0" y="' + SEA + '" width="' + W + '" height="' + (BED - SEA) + '" fill="' + SVG_COL.sea + '"/>');
  P.push('<rect x="0" y="' + BED + '" width="' + W + '" height="' + (H - BED) + '" fill="' + SVG_COL.bed + '"/>');
  P.push('<line x1="0" y1="' + SEA + '" x2="' + W + '" y2="' + SEA + '" stroke="' + SVG_COL.seaLine + '" stroke-width="1" stroke-dasharray="4 3"/>');
  P.push('<text x="4" y="' + (SEA - 4) + '" font-size="9" fill="' + SVG_COL.txt + '" opacity=".75">' + L_('海面', 'sea level') + '</text>');
  P.push('<text x="4" y="' + (k > 1 ? BED + 9 : H - 4) + '" font-size="9" fill="' + SVG_COL.txt + '" opacity=".75">' + L_('海床', 'seabed') + '</text>');   // 混合型：底排留給各型式的標籤
  items.forEach((it, i) => {
    const cx = slot * (i + 0.5), [t, sub] = it.key.split(':'), sc = k === 1 ? 1 : 0.8;
    const sh = WW.fdDraw(t, sub, cx, SEA, BED, SVG_COL); P.push(sh.svg); const top = sh.top;   // 基礎本體（與風電知識頁共用 core.js 的繪製）
    P.push(WW.fdTurbine(cx, top, sc, SVG_COL, geom && { hubY: Math.min(geom.hubY, top - 10), rr: geom.rr }));   // 風機：塔、機艙、葉輪（等比例時依實際高度）
    if (k > 1) P.push('<text x="' + cx + '" y="' + (H - 4) + '" text-anchor="middle" font-size="9" fill="' + SVG_COL.txt + '" opacity=".9">' + esc((it.label || '') + (it.n ? ' × ' + it.n : '')) + '</text>');
  });
  let note = L_('剖面示意圖，非等比例；近景的風機基座也依此型式繪製。', 'Schematic cross-section, not to scale; the close-up turbines carry the same base type.');
  if (scaled) {                                                  // 標示實際數值；三個都有才算完整等比例
    const txt = (x, y, t, anchor) => '<text x="' + x + '" y="' + y + '" font-size="9" fill="' + SVG_COL.txt + '" opacity=".85"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + esc(t) + '</text>';
    if (dm.depthRange) P.push(txt(W - 4, BED - 4, T('dimDepth') + ' ' + fmtRange(dm.depthRange) + ' m', 'end'));
    if (dm.hub != null) P.push(txt(W - 4, Math.max(PAD_T + 9, geom.hubY + 3), T(dm.tower ? 'dimTower' : 'dimHub') + ' ' + fmtRange(dm.hubRange) + ' m', 'end'));
    if (dm.rotor) P.push(txt(W - 4, Math.max(PAD_T + 9, geom.hubY - geom.rr + 3), T('dimRotor') + ' ' + fmtNum(dm.rotor) + ' m', 'end'));
    const have = [dm.depthRange && T('dimDepth'), dm.hub != null && T(dm.tower ? 'dimTower' : 'dimHub'), dm.rotor && T('dimRotor')].filter(Boolean);
    note = have.length === 3 ? T('fdScaled') : T('fdPartScaled').replace('{v}', have.join(L_('、', ', ')));
  }
  return '<svg class="fdsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T('fdLabel') + ': ' + fdText(f) + (scaled ? ' · ' + fdDimText(f) : '')) + '">' + P.join('') + '</svg>' +
    '<div class="gnote fdnote">' + note + '</div>';
}
const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
const srcLabel = u => { try { const x = new URL(u), path = decodeURIComponent(x.pathname).replace(/\/$/, ''); return hostOf(u) + (path.length > 38 ? path.slice(0, 36) + '…' : path); } catch (e) { return u; } };
async function copyText(s) {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(s); return true; } } catch (e) { /* 改用下面的舊方法 */ }
  const ta = document.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
  document.body.appendChild(ta); ta.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove(); return ok;
}
function refreshLiveBox() {                  // 即時資料更新：只換卡片裡的即時框
  const slot = cardItem && $('g-infoCard').querySelector('.lvslot'); if (!slot) return;
  const f = cardItem.f || cardItem.farm; slot.innerHTML = f ? liveBoxFor(f) : '';
}
/* ================= 實景視角（assets/js/scene.js，第一次按才載入）：地球儀提供機位、尺寸、基座與即時出力，畫面暫停到按「回到地球儀」 ================= */
const LITE_NO_SCENE = false;                                       // 公開版也有（機位與尺寸都在檔裡；衛星影像要連網）
function sceneHooks() {
  return {
    fname, center: f => clusterLL(f),
    land(lon0, lat0, lon1, lat1) {                                  // 範圍內的陸地多邊形（Natural Earth 1:50m，[lon, lat, …]）· land rings in a box, for the water mask
      const out = []; for (let k = 0; k < RINGS.length; k++) { const bx = ringBox[k]; if (bx[2] < lon0 || bx[0] > lon1 || bx[3] < lat0 || bx[1] > lat1) continue; out.push(RINGS[k]); } return out;
    },
    turbines(f) {                                                   // 公尺（東、北）；實際機位或與近看相同的示意排列
      const tb = tbOf(f), sp = turbSpec(f);
      if (tb) return { P: tbKm(tb).map(p => [p[0] * 1000, p[1] * 1000]), real: true, src: tb.src, n: tb.n || sp.n, credit: tb.src === 'dk' && TBK ? TBK.meta.credit : null };
      const rnd = seeded(f.name + f.lat), r = Math.ceil(Math.sqrt(sp.n)) + 2, pts = [];
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const x = i + (j & 1) * 0.5, z = j * 0.866; pts.push([x, z, x * x + z * z]); }
      pts.sort((a, b) => a[2] - b[2]);
      return { P: pts.slice(0, sp.n).map(p => [(p[0] + (rnd() - 0.5) * 0.25) * sp.spacing * 1000, -(p[1] + (rnd() - 0.5) * 0.25) * sp.spacing * 1000]), real: false, src: null, n: sp.n };
    },
    /* 輪轂高度、葉輪直徑（公尺）與各自的出處。兩項都有（本站逐場查證的一組，或登記檔的一組）就照用；只有一項時，查到的那一項照用、
       另一項才估計並各自標示（estHub／estRotor）——不因為缺一項就把查證過的那一項也換成估計。兩項都沒有才全部估計（est）。
       估計：葉輪直徑依單機容量（沒有就依型式與年份的常見容量）；輪轂高度依葉輪直徑；已知輪轂高度時，估計的葉輪直徑不讓葉尖低於離地（海）面 10 m。
       Hub height and rotor diameter (m) with a source each. A complete pair (the site's checked values, or a register's) is used as is; when only one
       is known it is kept and only the other is estimated, each labelled (estHub / estRotor) — a missing value never turns a checked one into an estimate.
       est means both are estimates. Estimates: rotor from unit size (or the usual size for the type and year), hub from the rotor; with a known hub the
       estimated rotor keeps the blade tip at least 10 m above the ground or sea. */
    dims(f) {
      const sc = scaleOf(f), dm = fdDims(f), tb = tbOf(f), mx = v => Array.isArray(v) ? v[1] : v;
      const site = L('本站逐場查證', 'checked by this site'), reg = tb ? ({ us: 'USWTDB', dk: 'Energistyrelsen', de: 'MaStR', osm: 'OpenStreetMap' })[tb.src] || '' : '';
      if (sc) { const src = dm && dm.hub != null && dm.rotor && !dm.tower ? site : reg; return { hub: sc.hub, rotor: sc.rotor, est: false, estHub: false, estRotor: false, src, srcHub: src, srcRotor: src }; }
      let hub = null, rotor = null, srcHub = '', srcRotor = '';
      if (dm && dm.hub != null && !dm.tower) { hub = mx(dm.hubRange); srcHub = site; } else if (tb && tb.hh) { hub = tb.hh[1]; srcHub = reg; }
      if (dm && dm.rotor) { rotor = dm.rotor; srcRotor = site; } else if (tb && tb.rd) { rotor = tb.rd[1]; srcRotor = reg; }
      const estHub = hub == null, estRotor = rotor == null;
      if (estRotor) { const sp = turbSpec(f), unit = sp.unit || defaultUnit(f.type, f.year); rotor = clamp(Math.sqrt(unit) * 48 + 16, 30, 260); if (!estHub) rotor = Math.max(10, Math.min(rotor, 2 * (hub - 10))); }
      if (estHub) hub = clamp(rotor * 0.62 + 8, 30, 170);
      return { hub, rotor, est: estHub && estRotor, estHub, estRotor, src: estHub ? srcRotor : srcHub, srcHub, srcRotor };
    },
    baseKeys: (f, n) => baseKeys(f, n), baseParts: k => baseParts(k),
    fdName: f => f.fd ? fdText(f) : '',
    live: f => liveOn() ? liveFor(f) : null, spin: lv => spinOf(lv), posNote: f => posNote(f),
    pause: () => stop(), resume: () => { if (active) start(); },
    neighbours(f, km) {                                             // 10 km 內其他營運中的風場（最近的 12 座）：各自的機位、尺寸與中心 · nearby operating farms with their own positions and sizes
      const c = clusterLL(f), cosl = Math.cos(c.lat * D2R), out = [];
      for (const x of D.farms) {
        if (x === f || x.pipe || x.pseudo || x.st !== 0 || x.end || isAgg(x) || !farmActive(x, Y1)) continue;   // 區域合計、代用紀錄不算相鄰風場 · aggregates and placeholders are not neighbours
        const cc = clusterLL(x), d = Math.hypot((cc.lon - c.lon) * 111.32 * cosl, (cc.lat - c.lat) * 110.574); if (d <= km) out.push([d, x, cc]);   // 兩邊都用機位中心 · both centres from the turbine positions where known
      }
      out.sort((a, b) => a[0] - b[0]);
      return out.slice(0, 12).map(([d, x, cc]) => ({ f: x, name: fname(x), lon: cc.lon, lat: cc.lat, km: d, t: this.turbines(x), dims: this.dims(x) }));
    }
  };
}
function openScene(f, btn, at) {                                    // at：連結帶來的站點、視角與視線（svp=站點,視角,朝向,仰角）· the stop, viewpoint and heading from a link
  needTurbines(f);
  const waits = [fdP].concat(Object.values(tbLoad)).filter(Boolean);
  Promise.all([WW.loadScript('assets/js/scene.js')].concat(waits.map(w => w.catch(() => null)))).then(() => { if (active && WW.scene) WW.scene.open(f, sceneHooks(), btn, at); })
    .catch(e => { console.error(e); WW.toast(L('實景視角載入失敗', 'The sea-level view failed to load')); });
}
/* 卡片上的查證與計算說明（水下基礎與尺寸的查證、機位與離岸距離的算法）預設收起，按鈕展開；實測、取樣與估計的但書不收。
   Verification and method notes (foundation and dimension research, how positions and distances are worked out) start folded behind
   one button; the caveats on measured, sampled and estimated output always stay visible. */
function vnWrap(html) {
  const n = (html.match(/class="gnote vn"/g) || []).length;
  return html + (n ? '<button type="button" class="fvn" aria-expanded="false" title="' + esc(T('vnShowT')) + '">' + esc(T('vnShow')) + '<span class="cnt">' + n + '</span></button>' : '');
}
/* 從清單打開卡片時記住那份清單：卡片最上面有「‹ 風場清單 3 / 52 ›」，不必關掉卡片回清單再找下一筆（桌機上卡片會蓋住清單）。
   之後開的卡片若也在那份清單裡（例如卡片裡的「附近的風場」）就沿用並更新位置，不在就收掉；導覽時不顯示。
   A card opened from a list remembers the list and gets previous/next at the top, so the list need not be reopened (on desktop the card
   covers it). Later cards keep it while their item is on that list; anything else, and tours, drop it. */
let cardNav = null;                     // { kind: 'farms' | 'pipe' | 'ports' | 'events', list, i }
const NAV_TAB = { farms: 'farmsTab', pipe: 'pipeTab', ports: 'portsTab', events: 'evTab' };
const navObj = it => it.kind === 'farm' ? it.f : it.kind === 'port' ? it.p : it.kind === 'event' ? it.e : null;
function navSet(kind, list, o) { const i = list.indexOf(o); cardNav = i >= 0 && list.length > 1 ? { kind, list, i } : null; }
function navStep(d) {
  const n = cardNav; if (!n || TOUR || !cardItem) return false;
  const o = n.list[n.i + d]; if (!o) return false;
  n.i += d;
  if (n.kind === 'ports') selectPort(o); else if (n.kind === 'events') selectEvent(o); else selectFarm(o);
  return true;
}
function navSync(card) {
  const n = cardNav, bar = card.querySelector('.cnav'); bar.hidden = !n; if (!n) return;
  bar.setAttribute('aria-label', T('navT'));
  bar.querySelector('.cnl').textContent = T('navOf')(T(NAV_TAB[n.kind]), WW.int(n.i + 1), WW.int(n.list.length));
  [['.cnp', 'navPrev', n.i > 0], ['.cnn', 'navNext', n.i < n.list.length - 1]].forEach(([q, k, ok]) => {
    const b = bar.querySelector(q), had = document.activeElement === b;
    b.disabled = !ok; b.title = T(k); b.setAttribute('aria-label', T(k));
    if (had && !ok) bar.querySelector(q === '.cnp' ? '.cnn' : '.cnp').focus();      // 到頭了：焦點移到另一顆，鍵盤不會掉出卡片
  });
}
function renderCard(it) {
  const same = it === cardItem;               // 同一張卡重畫（換語言）：保留捲動位置
  cardItem = it; relFarms = [];
  if (cardNav) { const j = TOUR ? -1 : cardNav.list.indexOf(navObj(it)); if (j < 0) cardNav = null; else cardNav.i = j; }
  const card = $('g-infoCard');
  const c = byIso[it.iso]; const cn = c ? cname(c) : (it.iso || '');
  let title, sub = '', spec = '', desc = '', tag;
  const f = it.f;
  const real = !!f && !f.pseudo, full = !TOUR;   // 導覽時卡片保持精簡：不列附近／同開發商與動作列
  if (it.kind === 'ms') {
    const m = it.m; title = m.name;
    tag = '<span class="gtag ' + stCls({ type: it.type }) + '">' + T('type')[it.type] + '</span>';
    spec = [m.mw ? T('turbine') + ' ' + (m.mw < 1 ? (m.mw * 1000).toFixed(0) + ' kW' : m.mw + ' MW') : null, m.farm ? T('farm') + ' ' + WW.int(m.farm) + ' MW' : null, m.rotor ? T('rotor') + ' ' + m.rotor + ' m' : null, m.maker ? esc(m.maker) : null].filter(Boolean).join(' · ');
    desc = it.why || (lang === 'zh' ? m.zh : m.en);
  } else if (it.kind === 'event') {
    const e = it.e; title = evTitle(e);
    tag = evCatTag(e) + '<span class="gtag ' + (e.site === 'on' ? 'on' : 'off') + '">' + esc(evL(e.sub)) + '</span>';
    spec = [esc(evL(e.project)), e.stage ? esc(T('evStage') + ' ' + evL(e.stage)) : null, e.mw != null ? esc(T('evMw') + ' ' + fmtMW(e.mw)) : null, e.mwEvent != null ? esc(T('evMwEvent') + ' ' + fmtMW(e.mwEvent)) : null,
      e.turbine ? esc(e.turbine + (e.unitMw ? ' (' + e.unitMw + ' MW)' : '')) : null, e.foundation ? esc(T('evFd') + ' ' + evL(e.foundation)) : null, e.owner ? esc(e.owner) : null].filter(Boolean).join(' · ');
    desc = evL(e.summary);
  } else if (it.kind === 'turb') {                                // 丹麥單部風機（發電表現「丹麥・單部風機」）
    const r = it.r; title = r.v.m || T('turbNoModel'); sub = T('turbMuni')(r.name);
    tag = '<span class="gtag ' + (r.type === 'onshore' ? 'on' : 'off') + '">' + esc(T('turbTag')) + '</span>';
    spec = [fmtUnit(r.v.mw), r.v.rd ? T('dimRotor') + ' ' + r.v.rd + ' m' : null, r.v.hh ? T('dimHub') + ' ' + r.v.hh + ' m' : null].filter(Boolean).map(esc).join(' · ');
  } else if (it.kind === 'port') {
    const pt = it.p; title = pname(pt); if (lang === 'zh' && pt.zh) sub = pt.name;
    tag = '<span class="gtag port">⚓ ' + esc(T('portTag')) + '</span>' + portStatusTag(pt);
    spec = '<div class="proles">' + pt.roles.map(r => '<span>' + esc(T('role')[r]) + '</span>').join('') + '</div>';
    desc = lang === 'zh' ? (pt.zhNote || pt.en) : pt.en;
  } else {
    title = fname(f); if (lang === 'zh' && f.zh) sub = f.name;
    tag = '<span class="gtag ' + stCls(f) + '">' + (f.pipe ? T('st')[f.st] : T('type')[f.type]) + '</span>' + partlyTag(f) + (f.pipe ? '<span class="gtag ' + (f.type === 'onshore' ? 'on' : f.type === 'floating' ? 'floating' : 'off') + '">' + T('type')[f.type] + '</span>' : '');
    needTurbines(f); needGen();
    const sp = turbSpec(f);
    const phases = f.ph && f.ph.length < 2 ? ' · ' + f.ph.map(p => (p[0] || '?') + ': ' + WW.int(p[1])).join(', ') + ' MW' : '';   // 兩期以上另畫分期時間軸
    // 容量、機組、業主排成對齊的三列（原本擠成一句）· capacity, turbines and owner as aligned rows instead of one run-on line
    const kv = [[T('totalCap'), fmtMW(f.mw) + phases], f.turbine ? [T('tbLabel'), esc(f.turbine)] : (sp.n > 1 && !f.pseudo && !f.pipe ? [T('tbLabel'), (sp.real ? '' : '~') + sp.n + ' ' + T('units')] : null), f.owner ? [T('mkOwner'), esc(ownerTxt(f))] : null].filter(Boolean);
    spec = '<dl class="fkv">' + kv.map(([k, v]) => '<dt>' + esc(k) + '</dt><dd>' + v + '</dd>').join('') + '</dl>';
    desc = it.why || '';
  }
  const yrs = it.kind === 'turb' ? (it.year ? T('outConn')(it.year) : '') : it.kind === 'event' ? evDate(it.e) + ' · ' + evL(it.e.area) : it.kind === 'port' ? (it.p.since ? T('portSince')(it.p.since) : '') : f && f.pipe ? (f.year ? T('expected') + ' ' + f.year : '') : (f && f.yu ? T('yearUnknown') : it.year + (it.end ? '–' + it.end + ' (' + T('decom') + ')' : f && f.ph && phEnd(f) > f.year ? '–' + phEnd(f) : ''));   // 分期：首期年–末期年 · phased: first–last phase year
  const bare = it.name.replace(/ · .*$/, ''), la = (+it.lat).toFixed(5), lo = (+it.lon).toFixed(5);
  const q = encodeURIComponent(it.kind === 'port' ? (it.zh && lang === 'zh' ? it.zh + ' 離岸風電' : bare + ' offshore wind')
    : (it.zh && lang === 'zh' ? it.zh : bare) + (/wind|turbine|風/i.test(it.name) ? '' : ' wind farm'));
  const ext = (href, text, cls, tip) => '<a href="' + esc(href) + '" target="_blank" rel="noopener"' + (cls ? ' class="' + cls + '"' : '') + (tip ? ' title="' + esc(tip) + '"' : '') + '>' + esc(text) + '</a>';
  let links = ext('https://www.google.com/maps/@' + it.lat + ',' + it.lon + ',' + (it.kind === 'ms' && !(it.m.farm) ? 14 : 11) + 'z/data=!3m1!1e3', T('lnkMap')) +
    ext('https://www.openstreetmap.org/?mlat=' + la + '&mlon=' + lo + '#map=13/' + la + '/' + lo, T('lnkOsm'));
  // Global Wind Atlas：/shared/ 後接 GeoJSON 點，開啟即拉近到該點並顯示平均風速圖層（2026-09 實測）；共用代用座標的風場不給
  if (it.kind !== 'port' && !(f && f.nStack)) links += ext('https://globalwindatlas.info/' + (lang === 'zh' ? 'zh' : 'en') + '/shared/' + encodeURIComponent(JSON.stringify({ type: 'Feature', properties: { type: 'marker' }, geometry: { type: 'Point', coordinates: [+lo, +la] } })), T('lnkGwa'), '', T('lnkGwaT'));
  links += ext('https://www.google.com/search?tbm=isch&q=' + q, T('lnkPhoto'));
  if (f && f.src === 2) links += ext('https://www.gem.wiki/' + encodeURIComponent(bare.replace(/ /g, '_')), T('lnkGem'));
  if (it.kind !== 'port') links += ext('https://www.wikidata.org/w/index.php?search=' + encodeURIComponent(bare), T('lnkWd'), 'wd');
  if (f && f.url) links += ext(f.url, T('lnkSrc'));
  if (it.kind === 'turb') links = ext('https://www.google.com/maps/@' + la + ',' + lo + ',17z/data=!3m1!1e3', T('lnkMap')) + ext('https://www.openstreetmap.org/?mlat=' + la + '&mlon=' + lo + '#map=17/' + la + '/' + lo, T('lnkOsm')) +
    ext('https://globalwindatlas.info/' + (lang === 'zh' ? 'zh' : 'en') + '/shared/' + encodeURIComponent(JSON.stringify({ type: 'Feature', properties: { type: 'marker' }, geometry: { type: 'Point', coordinates: [+lo, +la] } })), T('lnkGwa'), '', T('lnkGwaT'));
  if (it.kind === 'event') links = it.lat == null ? '' : ext('https://www.google.com/maps/@' + it.lat + ',' + it.lon + ',11z/data=!3m1!1e3', T('lnkMap')) + ext('https://www.openstreetmap.org/?mlat=' + la + '&mlon=' + lo + '#map=12/' + la + '/' + lo, T('lnkOsm'));
  let rel = '';
  if (it.kind === 'event' && full) rel += evCardExtra(it);
  if (it.kind === 'port' && full) {                  // 港口：服務過的風場（對得到資料的可點選），其他專案列文字
    const served = (it.p.farms || []).map(farmNamed).filter(Boolean), other = (it.p.farmsOther || []).join(lang === 'zh' ? '、' : ', ');
    if (served.length) rel += relSection('pserved', T('portFarms'), served, { iso: it.p.iso }, false, (other ? T('portOther') + other + ' · ' : '') + T('portArcs'));
    else if (other) rel += '<p class="gnote fnear0">' + esc(T('portFarms') + L('：', ': ') + other) + '</p>';
    const src = it.p.src || [];                     // 出處可能很多：收成可展開的編號清單（網站＋路徑），不塞在連結列
    if (src.length) rel += '<details class="frel" data-k="psrc"' + (WW.store.get('ww_card_psrc', '1') === '1' ? ' open' : '') + '><summary>' + esc(T('portSrcT')) + '<span class="cnt">' + src.length + '</span></summary><ol class="psrc">' +
      src.map(u => '<li><a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(srcLabel(u)) + '</a></li>').join('') + '</ol></details>';
  }
  if (real && full) {
    const near = nearbyFarms(f);
    if (near) rel += near.length ? relSection('near', T('near'), near, f, true) : '<p class="gnote fnear0">' + esc(T('nearNone')) + '</p>';
    sameOwnerLists(f).forEach(o => { rel += relSection('own', T('sameOwner') + L('：', ': ') + o.p.label, o.list, f, false, T('ownNote')); });
    rel += evFarmSection(f);
  }
  navSync(card);
  card.querySelector('.cb').innerHTML =
    '<div class="gph" hidden><img alt=""><span class="cr"></span></div>' +
    '<div class="kick">' + tag + (yrs !== '' ? esc(String(yrs)) + ' · ' : '') + esc(cn) + '</div>' +
    '<h3>' + esc(title) + '</h3>' + (sub ? '<div class="csub">' + esc(sub) + '</div>' : '') +
    (full && it.kind === 'farm' && real && !f.pipe && !LITE_NO_SCENE ? '<div class="fgo"><button type="button" class="fscene" title="' + esc(T('sceneT')) + '">' + esc(T(f.type === 'onshore' ? 'sceneOn' : 'sceneOff')) + '<span class="ar" aria-hidden="true">→</span></button></div>' : '') +   // 實景視角的入口：放在名稱下面，不必捲到卡片最底 · the way into the sea-level view, right under the name
    (it.story && desc ? '<p class="desc story"><b>' + esc(T('tourStory')[it.story]) + (TOUR ? ' · ' + (TOUR.i + 1) + ' / ' + TOUR.stops.length : '') + '</b>' + esc(desc) + '</p>' : '') +
    (spec ? '<div class="spec">' + spec + '</div>' : '') +
    (real ? vnWrap(fdHTML(f) + factsHTML(f)) : '') + (it.kind === 'turb' ? turbFacts(it.r) : '') +
    (real ? '<div class="fstat">' + rankHTML(f) + '</div><div class="fphw">' + phaseHTML(f) + '</div>' : '') +
    (desc && !it.story ? '<p class="desc">' + esc(desc) + '</p>' : '') +
    (noteOf(f) ? '<p class="fnote">' + esc(noteOf(f)) + '</p>' : '') +
    (posNote(f) ? '<p class="fnote pos">' + esc(posNote(f)) + '</p>' : '') +
    '<div class="lvslot">' + (f ? liveBoxFor(f) : (it.farm ? liveBoxFor(it.farm) : '')) + '</div>' +
    '<p class="wx">' + T('wikiLoading') + '</p><div class="links xl">' + links + '</div>' + rel +
    (full && it.kind !== 'turb' ? '<div class="factions"><button type="button" class="fcopy">🔗 ' + esc(T(it.kind === 'ms' ? 'copyLinkMs' : it.kind === 'port' ? 'copyLinkPort' : it.kind === 'event' ? 'copyLinkEv' : 'copyLink')) + '</button>' +
      '<a class="freport" href="' + esc(reportURL(it)) + '" target="_blank" rel="noopener" title="' + esc(T('reportT')) + '">⚑ ' + esc(T('report')) + '</a></div>' : '');
  card.classList.add('show'); $('g-mapPane').classList.add('carded');
  if (PHONE && !same) drawerSet(TOUR ? 1 : Math.max(1, drawerHv));   // 手機：卡片進抽屜，至少半開（導覽時保持半開，地圖才看得到）
  if (!same) card.scrollTop = 0;
  cardYearKey = real ? cardYearKeyOf(f) : '';
  card.querySelectorAll('[data-rel]').forEach(a => a.onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;       // 另開分頁：交給瀏覽器
    e.preventDefault(); const g = relFarms[+a.dataset.rel]; if (g) selectFarm(g);
  });
  card.classList.toggle('vnOpen', WW.store.get('ww_card_vn', '0') === '1');
  const vb = card.querySelector('.fvn');
  if (vb) { vb.setAttribute('aria-expanded', card.classList.contains('vnOpen') ? 'true' : 'false');
    vb.onclick = () => { const on = card.classList.toggle('vnOpen'); vb.setAttribute('aria-expanded', on ? 'true' : 'false'); WW.store.set('ww_card_vn', on ? '1' : '0'); }; }
  card.querySelectorAll('details.frel').forEach(d => d.addEventListener('toggle', () => WW.store.set('ww_card_' + d.dataset.k, d.open ? '1' : '0')));
  wireEvRows(card);
  card.querySelectorAll('.frmore').forEach(b => b.onclick = () => { b.previousElementSibling.classList.remove('clip'); b.remove(); });
  card.querySelectorAll('.fout').forEach(b => {
    b.onclick = () => b.dataset.out === 'TWS' ? openOutput({ iso: 'TWS', view: 'cf', per: '90', hl: b.dataset.k })
      : b.dataset.out === 'DKT' ? openOutput({ iso: 'DKT', view: 'cf', year: b.dataset.y, hl: b.dataset.k }) : f && openOutput({ iso: f.iso, view: 'cf', hl: f.iso + '|' + f.name });
  });
  const sb = card.querySelector('.fscene'); if (sb) sb.onclick = () => openScene(f, sb);
  const cp = card.querySelector('.fcopy');
  if (cp) cp.onclick = async () => {
    const url = itemLink(it);
    if (await copyText(url)) { WW.toast(T('copied')); return; }
    WW.toast(T('copyFail'));
    const box = card.querySelector('.factions'); let inp = box.querySelector('.flink');
    if (!inp) { inp = document.createElement('input'); inp.className = 'flink'; inp.readOnly = true; inp.setAttribute('aria-label', T('copyLink')); box.appendChild(inp); }
    inp.value = url; inp.focus(); inp.select();
  };
  const myIt = it;
  itemPhoto(it).then(p => { if (cardItem === myIt) setCardPhoto(card, p); });
  if (it.kind === 'port' || it.kind === 'event' || it.kind === 'turb') { card.querySelector('.wx').remove(); return; }      // 港口、事件：維基百科比對容易誤配，改列出處；單部風機沒有條目
  wikiLookup(it).then(w => {
    if (cardItem !== myIt) return;
    const wx = card.querySelector('.wx');
    if (!w || w === 'ERR') { wx.textContent = w === 'ERR' ? T('wikiOffline') : T('wikiNone'); return; }
    wx.textContent = w.extract ? (w.extract.length > 260 ? w.extract.slice(0, 260) + '…' : w.extract) : '';
    const a = document.createElement('a'); a.href = w.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = T('lnkWiki') + ' · ' + w.title;
    card.querySelector('.links.xl').prepend(a);                   // 不是即時框裡的 .links
    const wd = card.querySelector('.links.xl .wd'); if (wd && w.qid) wd.href = 'https://www.wikidata.org/wiki/' + w.qid;   // 找到維基百科條目：直接連到它的 Wikidata 項目
  });
}
function closeCard() { $('g-infoCard').classList.remove('show'); $('g-infoCard').querySelector('.cnav').hidden = true; $('g-mapPane').classList.remove('carded'); if (PHONE && drawerHv === 2) drawerSet(1); cardItem = null; cardNav = null; focusPort = null; focusEvent = null; if (!TOUR) focusFarm = null; updateClusters(0, true); syncURL(); }
/* 📍 我附近：瀏覽器定位 → 最近的營運中風場（不含共用代用點、示意位置與已除役）→ 飛到你與風場之間、打開卡片，地圖上標出你的位置。
   位置只在這台瀏覽器裡用，不送出也不存下來 */
function nearMe() {
  const b = $('g-btnNear'); b.disabled = true; WW.toast(T('nearWait'));
  navigator.geolocation.getCurrentPosition(p => {
    const lat = p.coords.latitude, lon = p.coords.longitude, Y = new Date().getFullYear();
    const go = () => {
      const km = f => { const a = (f.lat - lat) * D2R, c = (f.lon - lon) * D2R, x = Math.sin(a / 2) ** 2 + Math.cos(lat * D2R) * Math.cos(f.lat * D2R) * Math.sin(c / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
      let best = null, bd = Infinity;
      D.farms.forEach(f => { if (f.pipe || f.st !== 0 || f.pseudo || (f.flags & 4) || (f.end && f.end <= Y)) return; const d = km(f); if (d < bd) { bd = d; best = f; } });
      b.disabled = false; if (!best) return;
      S.you = { lon, lat }; setPlaying(false); S.year = Y1; syncYearUI();     // 「此刻」最近的風場：時間軸移到最新年份
      selectFarm(best);
      const ph = W <= 640;                                       // 手機：下半是抽屜，拉遠一點、中心往下移，讓你和風場都落在上半部
      flyToLonLat((lon + best.lon) / 2, (lat + best.lat) / 2 - (ph ? Math.abs(lat - best.lat) * 0.5 + bd / 111 * 0.6 : 0), Math.max(farmAlt(best), Math.min(80, bd * KM * (ph ? 5 : 2.6))));
      WW.toast(T('nearOk')(fname(best), bd < 10 ? bd.toFixed(1) : WW.int(bd)));
    };
    if (farmsReady) go(); else { const t = setInterval(() => { if (farmsReady) { clearInterval(t); go(); } }, 300); }
  }, e => { b.disabled = false; WW.toast(T(e && e.code === 1 ? 'nearDeny' : 'nearErr')); }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
}
function selectFarm(f) {
  setPlaying(false);
  if (f.pipe) { if (!S.pipe) togglePipe(true); S.year = Y1; syncYearUI(); }
  else if (fAge(f) < BUILD) { S.year = Math.min(Y1, f.year + 0.5); syncYearUI(); }
  else if (f.end && S.year >= f.end) { S.year = Math.max(f.year + 0.5, f.end - 0.5); syncYearUI(); }     // 已除役：回到它還在運轉的年份
  if (f.iso && byIso[f.iso] && S.region !== f.iso) setRegion(f.iso, true);
  focusFarm = f; focusPort = null; focusEvent = null; updateClusters(0, true);
  renderCard(farmItem(f));
  flyToFarm(f);
  syncURL();
}
function openStop(st) {
  setPlaying(false);
  S.year = clamp(st.year + 0.7, Y0, Y1); syncYearUI();
  if (st.kind === 'ms' && !st.farm && farmsReady) st.farm = msPseudoFarm(st.m);
  focusFarm = st.farm || st.f || null;
  const tf = (st.farm && !st.farm.pseudo) ? st.farm : st;
  flyToLonLat(tf.lon, tf.lat, stopAlt(st));
  renderCard(st.kind === 'ms' ? st : Object.assign(farmItem(st.f, st.why), { story: st.story || null }));
}
function stopAlt(st) { const f = st.farm || st.f; return f ? farmAlt(f) * 1.25 : 0.5; }

/* ================= tour mode ================= */
let TOUR = null;
function isAgg(f) { return /remainder|placeholder|aggregate|misc|corridor|cluster|\bbase\b|smaller projects|unnamed|其他|合計/i.test(f.name + ' ' + (f.zh || '')); }
function buildTourStops(region) {
  const stops = [];
  D.milestones.forEach(m => { if (inScope(m.iso, region)) stops.push(msStop(m)); });
  const sn = region === 'WORLD' ? L('全球', 'the world') : scopeName(region);
  const add = (f, why) => {
    const dup = stops.find(s => Math.abs(s.lat - f.lat) < 0.3 && Math.abs(s.lon - f.lon) < 0.3 && Math.abs(s.year - f.year) <= 2);
    if (dup) { if (dup.kind === 'ms') { dup.farm = f; } return; }
    stops.push({ kind: 'farm', f, name: f.name, zh: f.zh, lat: f.lat, lon: f.lon, year: f.year, type: f.type, iso: f.iso, why });
  };
  const farms = D.farms.filter(f => inScope(f.iso, region) && !isAgg(f) && !f.pipe && f.st === 0 && !f.yu).sort((a, b) => a.year - b.year || b.mw - a.mw);
  const types = region === 'WORLD' ? ['off'] : ['off', 'on'];
  types.forEach(tp => {
    const list = farms.filter(f => tp === 'off' ? f.type !== 'onshore' : f.type === 'onshore');
    let rec = 0;
    list.forEach((f, i) => {
      if (i === 0 && region !== 'WORLD') { add(f, T(tp === 'off' ? 'whyFirstOff' : 'whyFirstOn')(sn)); rec = f.mw; return; }
      if (f.mw >= rec * 1.3 && f.mw >= (region === 'WORLD' ? 40 : 10)) { add(f, T(tp === 'off' ? 'whyRecOff' : 'whyRecOn')(sn)); rec = f.mw; }
    });
  });
  if (region !== 'WORLD') { farms.slice().sort((a, b) => b.mw - a.mw).slice(0, 3).forEach(f => add(f, T('whyTop')(sn))); }
  stops.sort((a, b) => a.year - b.year || a.lat - b.lat);
  const cap = region === 'WORLD' ? 60 : 20;
  return stops.slice(0, cap);
}
/* 故事導覽：每一站指定一座風場（名稱與 wind_farms.json 完全一致），說明只用本站已查證的資料（風場紀錄、里程碑、事件圖層、實際年發電量、
   tools/latest_wind.py 與 tools/farm_cleanup.py 的出處）；風場改名時要一起改，找不到的站會略過並在主控台警告 */
const STORIES = {
  tw: { region: 'TWN', dwell: 11, stops: [
    ['Formosa 1 Phase 1', '2017 年，海洋風電在苗栗竹南外海立起 2 部 Siemens 4 MW 示範機，是台灣第一批離岸風機。',
      'In 2017 Formosa 1 put up two Siemens 4 MW demonstration turbines off Zhunan, Miaoli: Taiwan\'s first offshore wind turbines.'],
    ['Formosa 1 Phase 2', '2019 年再增 20 部 6 MW，海洋風電成為台灣第一座商業離岸風場（2020 年 1 月正式商轉），也是台灣離岸風電計畫的起點。',
      'Twenty 6 MW turbines followed in 2019, making Formosa 1 Taiwan\'s first commercial offshore wind farm (commercial operation in January 2020) and the starting point of the national programme.'],
    ['Taipower Offshore Phase 1 (Changhua)', '台電第一座離岸風場：21 部日立 5.2 MW、109.2 MW，位在彰化芳苑外海 7.2–8.7 km，2021 年完工；2025 年淨發電 306 GWh、容量因數 31.9%（台電開放資料）。',
      'Taipower\'s first offshore farm: 21 Hitachi 5.2 MW turbines, 109.2 MW, 7.2–8.7 km off Fangyuan, Changhua, completed in 2021; net generation of 306 GWh in 2025, a capacity factor of 31.9% (Taipower open data).'],
    ['Formosa 2', '海能風電 47 部 8 MW、376 MW：2022 年 7 月首度併網、2023 年 9 月全數商轉，台灣從示範計畫邁向公用事業規模。',
      'Formosa 2, 47 × 8 MW and 376 MW: first power in July 2022 and full commercial operation in September 2023, taking Taiwan from demonstration projects to utility scale.'],
    ['Greater Changhua 1 & 2a', '沃旭大彰化東南及西南第一階段 900 MW、111 部機組，2024 年 4 月全面併網；距彰化外海約 35–60 km，完工時是台灣最大的離岸風場。',
      'Ørsted\'s Greater Changhua 1 & 2a, 900 MW with 111 turbines, fully connected in April 2024; 35–60 km off Changhua, it was Taiwan\'s largest offshore farm when completed.'],
    ['Changfang & Xidao', '彰芳暨西島 62 部 Vestas 9.5 MW，2024 年 5 月建置完成。',
      'Changfang & Xidao, 62 Vestas 9.5 MW turbines, construction completed in May 2024.'],
    ['Yunlin', '允能雲林 80 部 8 MW、640 MW，2025 年 8 月 21 日全面商轉。',
      'Yunlin, 80 × 8 MW and 640 MW, in full commercial operation from 21 August 2025.'],
    ['Zhong Neng', '中能 31 部 Vestas 9.5 MW、294.5 MW，2025 年完工。',
      'Zhong Neng, 31 Vestas 9.5 MW turbines and 294.5 MW, completed in 2025.'],
    ['Greater Changhua 2b & 4', '大彰化西南第二階段與西北 920 MW、66 部 14 MW 機組：2026 年 9 月 1 日完工典禮、進入最後試運轉（8 月有一部 14 MW 機組起火）。',
      'Greater Changhua 2b & 4, 920 MW with 66 × 14 MW turbines: completion ceremony on 1 September 2026 and final commissioning under way (one 14 MW turbine caught fire in August).'],
    ['Hai Long 2 & 3', '海龍 73 部 14 MW、1,044 MW：2026 年第二季已裝 71 部、59 部發電，預計 2027 年全面商轉。',
      'Hai Long, 73 × 14 MW and 1,044 MW: by Q2 2026, 71 installed and 59 generating; full commercial operation expected in 2027.'],
    ['Taipower Offshore Phase 2', '台電離岸二期 31 部 Vestas 9.5 MW：2026 年 7 月台電依契約接管風機安裝，30 座待裝，以年底前完成併網為目標（中央社）。到 2026 年 8 月，台灣離岸風電累計 4,984.9 MW（能源署月報表）。',
      'Taipower Offshore Phase 2, 31 Vestas 9.5 MW turbines: in July 2026 Taipower took over turbine installation under the contract, with 30 still to install and grid connection targeted by the end of the year (CNA). By August 2026 Taiwan had 4,984.9 MW of offshore wind (Energy Administration monthly statistics).'],
  ] },
  /* 第 4 欄是國別（與本章 region 不同時）；'ms' 表示這一站是里程碑（名稱與 wind_global.json 一致） */
  eu: { region: 'C:Europe', dwell: 11, stops: [
    ['Vindeby', '1991 年，丹麥 Lolland 外海 11 部 Bonus 450 kW 風機（約 5 MW）組成世界第一座離岸風場，運轉到 2017 年退役。',
      'In 1991 eleven Bonus 450 kW turbines (about 5 MW) off Lolland, Denmark, formed the world\'s first offshore wind farm; it ran until it was decommissioned in 2017.', 'DNK'],
    ['Middelgrunden', '2000 年，哥本哈根外海弧形排列的 20 部 2 MW 風機（40 MW）：建成時是全球最大的離岸風場，也是社區共同持有的典範。',
      'In 2000 twenty 2 MW turbines in a curved row off Copenhagen (40 MW) became the world\'s largest offshore wind farm and a landmark of community co-ownership.', 'DNK'],
    ['Horns Rev 1', '2002 年，北海的 80 部 Vestas V80 2 MW（160 MW）：第一座大型離岸風場，也是第一座真正處於外海環境的風場。',
      'In 2002 eighty Vestas V80 2 MW turbines in the North Sea (160 MW) made Horns Rev 1 the first large-scale offshore wind farm and the first in true open-sea conditions.', 'DNK'],
    ['alpha ventus', '2010 年，德國北海的 alpha ventus：6 部 Areva Multibrid M5000 與 6 部 REpower 5M，共 60 MW，同一座風場裡用了兩種 5 MW 機型。',
      'In 2010 Germany\'s alpha ventus in the North Sea combined six Areva Multibrid M5000 and six REpower 5M turbines, 60 MW with two different 5 MW models in one farm.', 'DEU'],
    ['London Array', '2013 年 7 月正式啟用的 London Array：175 部 Siemens 3.6 MW、630 MW，2013 至 2017 年間是全球最大的離岸風場。',
      'London Array, officially opened in July 2013: 175 Siemens 3.6 MW turbines and 630 MW, the world\'s largest offshore wind farm from 2013 to 2017.', 'GBR'],
    ['Hornsea One', '2019 年 Hornsea One 投運：174 部 Siemens Gamesa 7 MW、1,218 MW，單一風場首度跨過 1 GW。',
      'Hornsea One was commissioned in 2019: 174 Siemens Gamesa 7 MW turbines and 1,218 MW, the first single wind farm past 1 GW.', 'GBR'],
    ['Hornsea Two', '2022 年 8 月 Hornsea Two 全面營運：165 部 Siemens Gamesa 8 MW 級、約 1.3 GW，宣布時是全球最大的營運中離岸風場。',
      'Hornsea Two became fully operational in August 2022: 165 Siemens Gamesa 8 MW-class turbines and about 1.3 GW, the world\'s largest operating offshore wind farm when announced.', 'GBR'],
    ['Hollandse Kust Zuid I & II', '荷蘭 Hollandse Kust Zuid 2018 年以零補貼得標，2023 年 9 月揭幕：I–IV 期共 139 部 Siemens Gamesa 11 MW、約 1.5 GW，第一座不靠價格補貼興建的離岸風場。',
      'The Netherlands\' Hollandse Kust Zuid was won without subsidy in 2018 and inaugurated in September 2023: 139 Siemens Gamesa 11 MW turbines across phases I–IV, about 1.5 GW, the first offshore wind farm built without price support.', 'NLD'],
    ['Seagreen Phase 1', '2023 年 10 月全面營運的 Seagreen：114 部 Vestas V164-10 MW、1,075 MW，最深的基礎在水深 58.7 m，是固定式基礎最深的大型離岸風場。',
      'Seagreen, fully operational in October 2023: 114 Vestas V164-10 MW turbines and 1,075 MW, with its deepest foundation in 58.7 m of water, the deepest large fixed-bottom offshore wind farm.', 'GBR'],
    ['Dogger Bank A', '2023 年 10 月，Dogger Bank A 的 GE Haliade-X 13 MW 首度發電：95 部、1,200 MW；Dogger Bank A、B、C 三期合計 3.6 GW。',
      'Dogger Bank A delivered first power from GE Haliade-X 13 MW turbines in October 2023: 95 units and 1,200 MW; phases A, B and C total 3.6 GW.', 'GBR'],
    ['Moray West', '2025 年完工的 Moray West：60 部 Siemens Gamesa 14 MW、882 MW，單機容量約是 1991 年 Vindeby 的 31 倍。2025 年底，英國離岸累計 16.1 GW、德國 9.9 GW、荷蘭 5.4 GW、丹麥 2.7 GW（本站國家數列）。',
      'Moray West, completed in 2025: 60 Siemens Gamesa 14 MW turbines and 882 MW, each about 31 times Vindeby\'s 1991 units. At the end of 2025 the UK had 16.1 GW offshore, Germany 9.9 GW, the Netherlands 5.4 GW and Denmark 2.7 GW (the site\'s national series).', 'GBR'],
  ] },
  cn: { region: 'CHN', dwell: 11, stops: [
    ['Dabancheng wind farm, Xinjiang', '新疆達坂城：中國第一座大型風場（2000 年超過 100 MW），也是中國先驅風機製造商金風科技的發源地。2000 年中國風電累計 341 MW（本站國家數列）。',
      'Dabancheng, Xinjiang: China\'s first large wind farm (over 100 MW by 2000) and the birthplace of Goldwind, China\'s pioneering turbine maker. China had 341 MW of wind power in 2000 (the site\'s national series).', 'ms'],
    ['Inner Mongolia Chayouzhong Banner Huitengxile (Huadian) wind farm', '內蒙古輝騰錫勒草原：華電 121 MW 風場 2006 年商轉。這一年中國風電累計從 1.06 GW 增加到 2.07 GW，此後連年快速成長。',
      'The Huitengxile grassland in Inner Mongolia: Huadian\'s 121 MW farm started in 2006, the year China\'s wind capacity doubled from 1.06 GW to 2.07 GW and began years of rapid growth.'],
    ['Gansu Guazhou / Jiuquan wind base', '甘肅戈壁的酒泉風電基地自 2009 年起建，成為全球最大的陸域風電基地（本站紀錄 10,450 MW）；2011 年 2 月一次電纜頭故障讓 16 個風場、598 部風機脫網，併網成了下一個課題。',
      'The Jiuquan base in the Gansu Gobi, begun in 2009, became the world\'s largest onshore wind complex (10,450 MW in the site\'s records); in February 2011 one cable-terminal fault disconnected 598 turbines at 16 farms, making grid integration the next challenge.'],
    ['Donghai Bridge', '2010 年 6 月 8 日，上海東海大橋旁 34 部華銳 3 MW 機組全數併網（102 MW），中國第一座商業離岸風場。',
      'On 8 June 2010 all thirty-four Sinovel 3 MW turbines beside Shanghai\'s Donghai Bridge were connected (102 MW): China\'s first commercial offshore wind farm.'],
    ['Longyuan Rudong Intertidal 150 MW Demo', '江蘇如東的潮間帶：龍源 150 MW 示範風場 2012 年完工，混用華銳 3 MW、Siemens 2.38 MW 與金風 2.5 MW 三種機組。',
      'The Rudong tidal flats in Jiangsu: Longyuan\'s 150 MW intertidal demonstration farm was completed in 2012 with three turbine types, Sinovel 3 MW, Siemens 2.38 MW and Goldwind 2.5 MW.'],
    ['CTG Yangjiang Shapa Phase 1', '2021 年是中國離岸風電的搶裝年：離岸累計從 10.0 GW 增加到 26.4 GW，一年新增約 16.4 GW。廣東陽江沙扒一到五期（共 1.8 GW）都在這一年完工。',
      '2021 was China\'s offshore rush year: offshore capacity rose from 10.0 GW to 26.4 GW, about 16.4 GW in one year. All five Shapa phases off Yangjiang, Guangdong (1.8 GW together) were completed that year.'],
    ['Hinggan (Xing\'an) League base', '內蒙古興安盟 3,000 MW 陸域風電基地：中廣核稱 2023 年投入運作，當時是中國最大的營運中陸域風電基地。',
      'The 3,000 MW onshore base in Hinggan League, Inner Mongolia: CGN says it entered operation in 2023, then China\'s largest operating onshore wind base.'],
    ['CTG Zhangpu Liu\'ao Phase 2', '2024 年 6 月，福建漳浦六鰲二期全容量併網：28 部、400.2 MW，其中 6 部 16 MW，是第一個批量使用 16 MW 級機組的風場。',
      'In June 2024 Zhangpu Liu\'ao Phase 2 in Fujian reached full-capacity connection: 28 turbines and 400.2 MW, six of them 16 MW, the first farm to use 16 MW-class turbines in volume.'],
    ['CTG Yangjiang Qingzhou 6', '2024 年 12 月，廣東陽江青洲六全容量併網：74 部海上風機、1,000 MW 的深水離岸風場。',
      'In December 2024 Qingzhou 6 off Yangjiang, Guangdong, reached full-capacity connection: a 1,000 MW deep-water offshore farm with 74 turbines.'],
    ['Mingyang MySE 18.X-20 MW, Hainan', '明陽智能 18–20 MW 平台、260–292 m 葉輪，2024 年在海南安裝，當時是史上功率最大的風力機。',
      'Mingyang\'s 18–20 MW platform with a 260–292 m rotor, installed in Hainan in 2024, was the most powerful wind turbine ever built at the time.', 'ms'],
    ['Dongfang 26 MW offshore turbine, Fujian', '東方電氣 26 MW、310 m 葉輪的風機 2025 年安裝測試，單機容量突破 25 MW。2025 年底，中國風電累計 640.6 GW（離岸 48.4 GW），約占全球 1,288 GW 的一半（本站國家數列）。',
      'Dongfang Electric\'s 26 MW turbine with a 310 m rotor was installed for testing in 2025, taking a single turbine past 25 MW. At the end of 2025 China had 640.6 GW of wind power (48.4 GW offshore), about half of the world\'s 1,288 GW (the site\'s national series).', 'ms'],
  ] },
  fl: { region: 'WORLD', dwell: 11, stops: [
    ['Hywind Demo (Karmøy)', '2009 年，挪威 Karmøy 外海 220 m 水深的單柱浮筒上，Siemens 2.3 MW 成為全球第一部全尺寸浮動式風力機，證明浮動式風電技術可行。',
      'In 2009 a Siemens 2.3 MW turbine on a spar buoy in 220 m of water off Karmøy, Norway, became the world\'s first full-scale floating wind turbine, proving floating wind was technically feasible.', 'NOR'],
    ['WindFloat 1 (Aguçadoura demo)', '2011 年，葡萄牙 Aguçadoura 外海的 WindFloat 1：一部 Vestas V80 2 MW 裝在半潛式浮台上。',
      'In 2011 WindFloat 1 off Aguçadoura, Portugal, put a Vestas V80 2 MW turbine on a semi-submersible platform.', 'PRT'],
    ['Fukushima FORWARD floating demo', '日本福島外海的浮動式實證（2013 年起）：先後裝了日立 2 MW、三菱重工 7 MW、日立 5 MW 三部風機，現已除役。',
      'The floating demonstration off Fukushima, Japan (from 2013) installed a Hitachi 2 MW, an MHI 7 MW and a Hitachi 5 MW turbine in turn; it has since been decommissioned.', 'JPN'],
    ['Hywind Scotland', '2017 年 10 月，蘇格蘭 Peterhead 外海 5 部 6 MW 單柱式浮動風機開始發電：全球第一座商業浮動式風場。',
      'In October 2017 five 6 MW spar-type floating turbines off Peterhead, Scotland, started generating: the world\'s first commercial floating wind farm.', 'GBR'],
    ['Floatgen (SEM-REV)', '法國 SEM-REV 試驗場的 Floatgen（2018 年）：一部 Vestas V80 2 MW 裝在駁船式浮台上。',
      'Floatgen at France\'s SEM-REV test site (2018): a Vestas V80 2 MW turbine on a barge-type floater.', 'FRA'],
    ['WindFloat Atlantic', '2020 年，葡萄牙 WindFloat Atlantic：3 部 MHI Vestas V164-8.4 MW 裝在半潛式浮台上，共 25.2 MW。',
      'WindFloat Atlantic, Portugal, 2020: three MHI Vestas V164-8.4 MW turbines on semi-submersible floaters, 25.2 MW.', 'PRT'],
    ['Kincardine', '2021 年，蘇格蘭 Kincardine：5 部 MHI Vestas V164-9.5 MW 半潛式浮動風機，共 47.5 MW。',
      'Kincardine, Scotland, 2021: five MHI Vestas V164-9.5 MW turbines on semi-submersible floaters, 47.5 MW.', 'GBR'],
    ['Yangjiang Shapa \'Sanxia Yinling\' floating', '中國三峽「引領號」（2021 年）：明陽 5.5 MW 半潛式浮動風機，裝在廣東陽江的沙扒風場。',
      'China Three Gorges\' "Yinling" (2021): a Mingyang 5.5 MW turbine on a semi-submersible floater at the Shapa wind farm off Yangjiang, Guangdong.', 'CHN'],
    ['Hywind Tampen', '2023 年 8 月揭幕的 Hywind Tampen：11 部 8.6 MW 單柱式浮動風機、88 MW，直接供電給北海的油氣平台。',
      'Hywind Tampen, opened in August 2023: eleven 8.6 MW spar-type floating turbines and 88 MW, supplying offshore oil and gas platforms in the North Sea.', 'NOR'],
    ['Provence Grand Large', '法國 Provence Grand Large：3 部 8.4 MW 風機裝在張力腳式浮台上，2025 年 6 月全面商轉，是法國第一座浮動式風場。',
      'Provence Grand Large: three 8.4 MW turbines on tension-leg platforms, in full commercial operation from June 2025, France\'s first floating wind farm.', 'FRA'],
    ['Goto City Offshore floating project', '2026 年 1 月，長崎五島的浮動式風場開始營運：8 部日立 2.1 MW、16.8 MW，鋼與混凝土混合的單柱式浮體（浮體製造缺陷讓商轉從 2024 年延到 2026 年），是日本第一座商業浮動式風場。',
      'In January 2026 the floating farm off Goto, Nagasaki, started operating: eight Hitachi 2.1 MW turbines and 16.8 MW on hybrid steel-concrete spar floaters (floater defects pushed commercial operation from 2024 to 2026), Japan\'s first commercial floating wind farm.', 'JPN'],
  ] },
};
function storyStops(key) {
  const sd = STORIES[key], out = [];
  sd.stops.forEach(([name, zh, en, iso]) => {
    const why = lang === 'zh' ? zh : en;
    if (iso === 'ms') {
      const m = D.milestones.find(x => x.name === name);
      if (!m) { console.warn('story stop not found:', name); return; }
      out.push(Object.assign(msStop(m), { why, story: key })); return;
    }
    const f = D.farms.find(x => x.iso === (iso || sd.region) && x.name === name);
    if (!f) { console.warn('story stop not found:', name); return; }
    out.push({ kind: 'farm', f, name: f.name, zh: f.zh, lat: f.lat, lon: f.lon, year: f.year, type: f.type, iso: f.iso, why, story: key });
  });
  return out;
}
/* 工具列的三個下拉選單（檢視／圖層／分析）：一次只開一個，固定定位貼在按鈕下方（手機的工具列可橫向捲動，會裁掉絕對定位的選單）；
   點外面或按 Esc 關閉。「圖層」按鈕上的數字是目前開著的圖層數，選單裡每個圖層旁是範圍內的筆數。 · Toolbar menus */
const MENUS = [['g-btnSearch', 'g-pSearch'], ['g-mView', 'g-pView'], ['g-mLayers', 'g-pLayers'], ['g-mAna', 'g-pAna'], ['g-tabList', 'g-pList'], ['g-tabAna', 'g-pAna2']];
function menuOpen(id, show) {
  MENUS.forEach(([b, p]) => {
    const btn = $(b), pan = $(p); if (!btn || !pan) return;
    const on = show && b === id;
    pan.hidden = !on; btn.classList.toggle('open', on); btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) {
      const r = btn.getBoundingClientRect();
      pan.style.top = Math.round(r.bottom + 4) + 'px';
      pan.style.maxHeight = Math.max(160, innerHeight - r.bottom - 16) + 'px';
      pan.style.left = Math.round(Math.max(8, Math.min(r.left, innerWidth - pan.offsetWidth - 8))) + 'px';
    }
  });
}
const menuOpenId = () => { const m = MENUS.find(([b, p]) => $(p) && !$(p).hidden); return m ? m[0] : null; };
/* 側欄的麵包屑：全世界 › 洲 › 國家（前面的可以點回去） · panel breadcrumb */
function renderCrumb() {
  const el = $('g-crumb'); if (!el || !D) return;
  const r = S.region, c = byIso[r], cont = c ? c.cont : r.startsWith('C:') ? r.slice(2) : null;
  const parts = [['WORLD', T('crumbWorld')]];
  if (cont) parts.push(['C:' + cont, T('cont')[cont] || cont]);
  if (c) parts.push([r, cname(c)]);
  el.innerHTML = parts.map(([k, n], i) => i === parts.length - 1 ? '<b>' + esc(n) + '</b>' : '<button type="button" data-r="' + esc(k) + '">' + esc(n) + '</button>').join('<i>›</i>');
  el.querySelectorAll('button').forEach(b => { b.onclick = () => { if (TOUR) tourEnd(false); closeCard(); setRegion(b.dataset.r); }; });
}
function syncLayerMenu() {                                 // 「圖層」按鈕的數字與各圖層的筆數（範圍內、到目前年份）
  const vis = id => { const el = $(id); return el && !el.hidden; };            // 單檔公開版藏起的圖層不算
  const n = [[S.pipe, 'g-btnPipe'], [S.ports, 'g-btnPorts'], [S.ships, 'g-btnShips'], [S.events, 'g-btnEvents'], [S.zones, 'g-btnZones'], [S.liveCov, 'g-btnLiveCov'], [S.flow, 'g-btnFlow']].filter(([on, id]) => on && vis(id)).length + (S.layer === 'fd' ? 1 : 0) + (S.ind ? 1 : 0);
  const c = $('g-layerCount'); if (c) { c.textContent = n; c.hidden = !n; }
  const yr = Math.floor(S.year + 1e-6), key = S.region + '|' + yr + '|' + (farmsReady ? 1 : 0) + '|' + PORTS.length + '|' + EVENTS.length + '|' + lang;
  if (key === syncLayerMenu.key) return; syncLayerMenu.key = key;
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v == null ? '' : WW.int(v); };
  set('g-nPipe', farmsReady ? D.farms.filter(f => f.pipe && inScope(f.iso)).length : null);
  set('g-nPorts', PORTS.length ? PORTS.filter(p => inScope(p.iso)).length : null);
  const nEv = EVENTS.length ? EVENTS.filter(e => e.year <= yr && inScope(e.iso)).length : null, nPo = PORTS.length ? PORTS.filter(p => inScope(p.iso)).length : null;
  set('g-nEvents', nEv); set('g-nEventsL', nEv); set('g-nPortsL', nPo);
  set('g-nMs', D ? D.milestones.filter(m => m.year <= yr && inScope(m.iso)).length : null);
  set('g-nFarms', farmsReady ? D.farms.filter(f => !f.pipe && inScope(f.iso) && f.year <= yr && (!f.end || f.end > yr)).length : null);
  set('g-nPipeL', farmsReady ? D.farms.filter(f => f.pipe && inScope(f.iso)).length : null);
}
function tourMenu(show) {
  const m = $('g-tourMenu'); if (!m) return;
  if (show === undefined) show = m.hidden;
  if (show) m.innerHTML = '<button type="button" data-cards="1">' + esc(T('tourCards')) + '</button><button type="button" data-k="">' + esc(T('tourAuto')) + '</button>' +
    Object.keys(STORIES).map(k => '<button type="button" data-k="' + k + '" title="' + esc(T('tourStoryT')[k]) + '">★ ' + esc(T('tourStory')[k]) + '</button>').join('');
  m.hidden = !show;
  if (show) {                       // 工具列在手機上可橫向捲動（會裁掉下拉選單）：選單用固定定位、貼在按鈕下方
    const r = $('g-btnTour').getBoundingClientRect();
    m.style.top = Math.round(r.bottom + 4) + 'px';
    m.style.left = Math.round(Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8))) + 'px';
  }
  if (show) m.querySelectorAll('button').forEach(b => { b.onclick = () => { m.hidden = true; if (b.dataset.cards) welcomeShow(); else tourStart(b.dataset.k || null); }; });
}
function tourStart(story) {
  if (!farmsReady) { notice(T('farmsLoading'), 2000); pendingParams = Object.assign(pendingParams || {}, { tour: story || '1' }); return; }
  if (story && STORIES[story]) { setRegion(STORIES[story].region, true); if (!S.pipe) togglePipe(true); }
  const stops = story && STORIES[story] ? storyStops(story) : buildTourStops(S.region);
  if (!stops.length) return;
  TOUR = { stops, i: -1, phase: 'fly', t: 0, flyDur: 1, dwell: story && STORIES[story] ? STORIES[story].dwell : 9, paused: false, region: S.region, story: story || null, y0: S.year };
  setPlaying(false);
  host.classList.add('touring');
  $('g-btnTour').classList.add('active');
  tourShowStop(0);
}
function tourShowStop(i, keepYear) {
  if (!TOUR) return;
  if (i >= TOUR.stops.length) { tourEnd(true); return; }
  i = Math.max(0, i);
  TOUR.i = i; const st = TOUR.stops[i];
  TOUR.yFrom = S.year; TOUR.yTo = clamp(st.year + 0.75, Y0, Y1);
  if (keepYear) TOUR.yFrom = TOUR.yTo;
  focusFarm = st.farm || st.f || null;
  const tf = (st.farm && !st.farm.pseudo) ? st.farm : st;
  TOUR.flyDur = flyToLonLat(tf.lon, tf.lat, stopAlt(st)) || 1.5;
  TOUR.phase = 'fly'; TOUR.t = 0;
  renderCard(st.kind === 'ms' ? st : Object.assign(farmItem(st.f, st.why), { story: st.story || null }));
  tourPause(false);
  $('g-tourBar').querySelector('.cnt').textContent = (i + 1) + ' / ' + TOUR.stops.length;
}
function tourTick(dt) {
  if (TOUR.paused) return;
  TOUR.t += dt;
  const prog = $('g-tourBar').querySelector('.prog i');
  if (TOUR.phase === 'fly') {
    S.year = lerp(TOUR.yFrom, TOUR.yTo, easeIO(Math.min(1, TOUR.t / TOUR.flyDur))); syncYearUI();
    if (TOUR.t >= TOUR.flyDur) { TOUR.phase = 'dwell'; TOUR.t = 0; }
    prog.style.width = '0%';
  } else {
    prog.style.width = Math.min(100, TOUR.t / TOUR.dwell * 100) + '%';
    if (TOUR.t >= TOUR.dwell) tourShowStop(TOUR.i + 1);
  }
}
function tourPause(p) { if (!TOUR) return; TOUR.paused = p; $('g-tourBar').querySelector('.tp').textContent = p ? '▶' : '❚❚'; }
function tourEnd(finished) {
  const y0 = TOUR && TOUR.y0;
  TOUR = null; host.classList.remove('touring'); $('g-btnTour').classList.remove('active');
  if (y0 != null && !S.playing) { S.year = y0; syncYearUI(); farmLayerDirty = true; }   // 時間軸回到導覽前的年份（不然會停在最後一站，例如 1991 年）
  if (finished) { closeCard(); flyToRegion(false); notice(T('tourEnd'), 2500); }
  else if (cardItem) renderCard(cardItem);     // 中途離開導覽：卡片補上完整內容
}

/* ================= tooltip & picking ================= */
let tipPane = null, hoverKey = null, hoverTimer = null;
let hoverMs = null, hoverEvent = null;            // 滑過的里程碑／事件：地球上只畫形狀，名稱滑過、選到或播放到那一年才顯示 · hovered milestone / event
function tipCountry(c) {
  const yr = Math.floor(S.year), on = valAt(c.on, yr), off = valAt(c.off, yr);     // 所示年份的年底值 · year-end values of the year shown
  return '<b>' + esc(cname(c)) + '</b> · ' + yr + '<br><i class="gsw" style="background:var(--on)"></i>' + T('onshore') + ' ' + fmtMW(on) + '<br><i class="gsw" style="background:var(--off)"></i>' + T('offshore') + ' ' + fmtMW(off) + '<br>' + T('total') + ' <b>' + fmtMW(on + off) + '</b>' +
    (atLT() ? '<br><span style="color:var(--ginkm)">' + esc(ltLine(c)) + '</span>' : '') + indTip(c) + cvgTip(c.iso);
}
function liveTip(f) {
  const x = liveOn() && liveFor(f); if (!x) return '';
  return '<div class="tlive">● ' + T('liveNow') + ' <b>' + WW.num(x.mw, x.mw < 100 ? 1 : 0) + ' MW</b>' + (x.cap ? ' · ' + (x.mw / x.cap * 100).toFixed(0) + '%' : '') + '</div>';
}
function tipFarm(f, p) {
  const sp = turbSpec(f);
  const col = f.pipe ? 'var(--p' + f.st + ')' : 'var(--' + (f.type === 'onshore' ? 'on' : f.type === 'floating' ? 'fl' : 'off') + ')';
  const when = f.pipe ? T('st')[f.st] + (f.year ? ' · ' + T('expected') + ' ' + f.year : '') : (f.yu ? T('yearUnknown') : f.year + (f.end ? '–' + f.end : ''));
  return (p && p.src ? '<img class="tph" src="' + esc(p.src) + '" alt="">' : '') +
    '<b>' + esc(fname(f)) + '</b>' + (f.zh && lang === 'zh' ? '<br><span style="color:var(--ink-2)">' + esc(f.name) + '</span>' : '') +
    '<br><i class="gsw" style="background:' + col + '"></i>' + T('type')[f.type] + ' · ' + esc(String(when)) +
    '<br>' + T('totalCap') + ' <b>' + fmtMW(f.pipe ? f.mw : farmMwAt(f, S.year)) + '</b>' + (f.turbine ? '<br>' + esc(f.turbine) : (sp.n > 1 && !f.pseudo && !f.pipe ? ' · ' + (sp.real ? '' : '~') + sp.n + ' ' + T('units') : '')) + (f.owner ? '<br><span style="color:var(--ink-2)">' + esc(ownerTxt(f)) + '</span>' : '') +
    (S.layer === 'fd' && !f.pipe && f.type !== 'onshore' ? '<br><i class="fdsw fd-' + fdGroup(f) + '"></i>' + esc(T('fdLabel') + L('：', ': ') + fdText(f)) : '') +
    (noteOf(f) ? '<div class="tnote">' + esc(noteOf(f).length > 140 ? noteOf(f).slice(0, 140) + '…' : noteOf(f)) + '</div>' : '') +
    (f.nStack ? '<div class="tnote">' + T('tipStack') + '</div>' : '') +
    liveTip(f) + '<div class="hint2">' + T('clickFarm') + '</div>';
}
function tipMs(m) { return '<b>★ ' + esc(m.name) + '</b><br>' + m.year + ' · ' + T('type')[m.type] + '<br><span style="color:var(--ink-2)">' + esc(lang === 'zh' ? m.zh : m.en) + '</span><div class="hint2">' + T('clickMore') + '</div>'; }
function showTip(ev, html, pane) { const tip = $('g-tip'); tip.style.display = 'block'; tip.innerHTML = html; if (tip.parentElement !== pane) pane.appendChild(tip); tipPane = pane; moveTip(ev, pane); }
function moveTip(ev, pane) {
  const tip = $('g-tip');
  const r = pane.getBoundingClientRect(); const tw = tip.offsetWidth || 200, th = tip.offsetHeight || 100;
  let x = ev.clientX - r.left + 14, y = ev.clientY - r.top + 14; if (x + tw > r.width - 8) x = ev.clientX - r.left - tw - 14; if (y + th > r.height - 8) y = Math.max(8, ev.clientY - r.top - th - 10);
  tip.style.left = x + 'px'; tip.style.top = y + 'px';
}
function hideTip() { $('g-tip').style.display = 'none'; hoverKey = null; hoverMs = null; hoverEvent = null; }
const ray = new THREE.Raycaster(); const mouse = new THREE.Vector2();
function visibleDeep(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
/* 風場層用螢幕座標挑選（上萬個 instance 做射線檢測太慢） */
function pickFarmScreen(ev) {
  const r = canvas.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top;
  let best = null, bd = 1e9;
  [FL.op, FL.pp].forEach(L2 => {
    for (let i = 0; i < L2.list.length; i++) {
      const h = L2.h[i]; if (h < 0.0003) continue;
      tmpW.copy(L2.pos[i]).applyMatrix4(surfaceRoot.matrixWorld);
      if (!facing(tmpW)) continue;
      const p = project(tmpW); if (p.z > 1) continue;
      // 以 ring 半徑換算成螢幕像素當命中範圍（至少 10px）
      _p3.copy(tmpW).addScaledVector(upAt(tmpW), h * surfaceRoot.scale.x * 0.8);
      const pt = project(_p3);
      const rad = Math.max(10, Math.hypot(pt.x - p.x, pt.y - p.y) * 0.9);
      const d = Math.min(Math.hypot(mx - p.x, my - p.y), Math.hypot(mx - pt.x, my - pt.y));
      if (d < rad && d < bd) { bd = d; best = L2.list[i]; }
    }
  });
  return best;
}
function pick(ev) {
  const r = canvas.getBoundingClientRect(); mouse.x = ((ev.clientX - r.left) / r.width) * 2 - 1; mouse.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(mouse, camera);
  const objs = [];
  clusters.forEach(g => { if (g.userData.count > 0) objs.push(g.userData.tower, g.userData.nac, g.userData.rotor, g.userData.disc); });
  msMarkers.forEach(g => { if (g.visible) objs.push(g.userData.pin); });
  countryPicks.forEach(o => { if (visibleDeep(o) && o.userData.anchor.userData.dim > 0.5) objs.push(o); });
  const hit = ray.intersectObjects(objs, false)[0];
  if (hit) { const u = hit.object.userData; if (u.farm) return { farm: u.farm }; if (u.ms) return { ms: u.ms }; if (u.anchor) return { country: u.anchor.userData.c }; }
  const f = pickFarmScreen(ev); if (f) return { farm: f };
  return null;
}
function groundAt(ev) {
  const r = canvas.getBoundingClientRect(); mouse.x = ((ev.clientX - r.left) / r.width) * 2 - 1; mouse.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(mouse, camera); const p = new THREE.Vector3();
  const ok = S.mode === 'globe' ? ray.ray.intersectSphere(new THREE.Sphere(new THREE.Vector3(), R), p) : ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p);
  return ok ? xyzToLonLat(p) : null;
}

/* ================= year / view / misc controls ================= */
function syncYearUI() { if (S.flow) renderFlowLegend(); const sl = $('g-slider'); sl.value = S.year; sl.style.setProperty('--p', ((S.year - Y0) / (Y1 - Y0) * 100) + '%'); $('g-yearNow').textContent = Math.floor(S.year); renderMilestones(false); refreshCardYear(); if (panelTab === 'events') renderEventResults(); }
function setPlaying(p) { if (p && S.year >= Y1) S.year = Y0; if (p && TOUR) tourEnd(false); S.playing = p; $('g-play').textContent = p ? '❚❚' : '▶'; $('g-play').setAttribute('aria-label', p ? T('pause') : T('play')); if (!p) syncURL(); }
function setView(v) {
  if (!renderer) v = 'bars';
  S.view = v; const st = $('g-stage'); st.className = v === 'map' ? 'mapOnly' : v === 'bars' ? 'barOnly' : 'split';
  /* 桌機的分割檢視：概況面板先收合成標題列（右邊的長條圖已有排名與數字，展開的面板會蓋住地圖上方約一半、區域的中央）；回到整頁地圖時，使用者沒動過就展開回來
     desktop split view: the profile panel starts folded to its header (the bars already give the ranking and figures, and the open panel covered the top half
     of the map, the region's middle); back on the full map it opens again unless the user changed it */
  if (!PHONE && window.innerWidth >= 901) {
    const pn = $('g-msPanel');
    if (v === 'split' && !pn.classList.contains('collapsed')) { pn.classList.add('collapsed'); $('g-msToggle').textContent = '+'; S.splitFold = true; }
    else if (v !== 'split' && S.splitFold) { S.splitFold = false; if (pn.classList.contains('collapsed')) { pn.classList.remove('collapsed'); $('g-msToggle').textContent = '–'; } }
  }
  document.querySelectorAll('#g-viewSeg button').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  setTimeout(() => { resize(); updateBars(true); }, 30);
  zonesVisible(); renderZoneLegend(); cvgVisible(); renderCvgLegend(); indVisible(); renderIndLegend();
  syncURL();
}
/* ================= 此刻的風：NOAA GFS 離地 10 m 風場（公有領域，tools/fetch_gfs_wind.py → data/live/wind_now.png）畫成流動的粒子 =================
   粒子畫在一張等距圓柱的畫布上，當成半透明貼圖蓋在地球（或 2.5D 平面）上；每格依雙線性內插取 U、V，往風吹的方向移動，舊軌跡逐格淡出。 */
let FLOW = null;
function flowLoad() {
  if (FLOW && FLOW.p) return FLOW.p;
  FLOW = FLOW || {};
  const metaP = WW.standalone ? Promise.resolve(WW.standalone.json(WW.DATA.windNow)) : WW.getLiveJSON(WW.DATA.windNow);   // 單檔版：用建置當下內嵌的那一份，與內嵌的圖一致
  FLOW.p = metaP.then(meta => new Promise((ok, no) => {
    const img = new Image(); img.onload = () => ok([meta, img]); img.onerror = no;
    img.src = WW.standalone ? WW.asset(WW.DATA.windNowImg) : WW.DATA.windNowImg + '?v=' + encodeURIComponent(meta.run);
  })).then(([meta, img]) => {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0); const px = g.getImageData(0, 0, img.width, img.height).data;
    const n = img.width * img.height, U = new Float32Array(n), V = new Float32Array(n), k = meta.scale;
    for (let i = 0; i < n; i++) { U[i] = px[i * 4] * k + meta.min; V[i] = px[i * 4 + 1] * k + meta.min; }
    Object.assign(FLOW, { meta, U, V, w: img.width, h: img.height });
    flowSetup(); flowWashTex();
  });
  return FLOW.p;
}
function flowAt(lon, lat) {                          // 雙線性內插（m/s）；經度環繞
  const F = FLOW, x = (lon - F.meta.lon0) / F.meta.step, y = (F.meta.lat0 - lat) / F.meta.step;
  const x0 = Math.floor(x), y0 = Math.max(0, Math.min(F.h - 2, Math.floor(y))), fx = x - x0, fy = y - y0;
  const a = ((x0 % F.w) + F.w) % F.w, b = (a + 1) % F.w, i00 = y0 * F.w + a, i10 = y0 * F.w + b, i01 = i00 + F.w, i11 = i10 + F.w;
  const L = (A) => (A[i00] * (1 - fx) + A[i10] * fx) * (1 - fy) + (A[i01] * (1 - fx) + A[i11] * fx) * fy;
  return [L(F.U), L(F.V)];
}
function flowSetup() {
  const F = FLOW;
  F.cv = document.createElement('canvas'); F.cv.width = 2048; F.cv.height = 1024; F.g = F.cv.getContext('2d');
  F.tex = new THREE.CanvasTexture(F.cv); F.tex.generateMipmaps = false; F.tex.minFilter = THREE.LinearFilter;   // 不用 mipmap：畫布可以不是 2 的次方
  F.mat = new THREE.MeshBasicMaterial({ map: F.tex, transparent: true, depthWrite: false });
  F.lon = new Float32Array(9000); F.lat = new Float32Array(9000); F.age = new Float32Array(9000);
  F.win = null;
}
/* 視窗：拉遠時整個地球；拉近時只畫看得到的範圍（與高解析圖磚同一套算法、放大 1.6 倍留邊），畫布解析度才夠 */
function flowWindow(now) {
  const F = FLOW, flat = S.modeT > 0.5, alt = curAlt();
  let w;
  if (alt > (flat ? 160 : 110)) w = { lon0: -180, lat0: -90, lonSpan: 360, latSpan: 180, full: true };
  else {
    const fc = focusLonLat(), latSpan = clamp(alt * 0.6 * 6.5 * 1.15, 2, 120), lonSpan = Math.min(360, latSpan / Math.max(0.25, Math.cos(fc.lat * D2R)));
    w = { lon0: fc.lon - lonSpan / 2, lat0: clamp(fc.lat - latSpan / 2, -89.5, 89.5 - latSpan), lonSpan, latSpan, clon: fc.lon, clat: fc.lat };
  }
  const o = F.win;
  if (o && o.flat === flat && (w.full ? o.full : !o.full && Math.abs(w.clat - o.clat) < o.latSpan * 0.15 && Math.abs(w.clon - o.clon) < o.lonSpan * 0.15
      && w.latSpan / o.latSpan > 0.7 && w.latSpan / o.latSpan < 1.4)) return;
  if (o && now - (F.winT || 0) < 250) return;
  F.winT = now; w.flat = flat; F.win = w;
  let geo;
  if (!flat) geo = new THREE.SphereGeometry(R * 1.002, w.full ? 160 : 72, w.full ? 100 : 72, (w.lon0 + 180) * D2R, w.lonSpan * D2R, (90 - (w.lat0 + w.latSpan)) * D2R, w.latSpan * D2R);
  else { geo = new THREE.PlaneGeometry(w.lonSpan * FS, w.latSpan * FS); geo.rotateX(-Math.PI / 2); geo.translate((w.lon0 + w.lonSpan / 2) * FS, 0.03, -(w.lat0 + w.latSpan / 2) * FS); }
  if (!F.mesh) { F.mesh = new THREE.Mesh(geo, F.mat); F.mesh.renderOrder = 2; scene.add(F.mesh); } else { F.mesh.geometry.dispose(); F.mesh.geometry = geo; }
  F.n = w.full ? 9000 : 3500;
  const side = Math.min(2048, Math.round(innerHeight * Math.min(2, devicePixelRatio || 1) * 2 / 64) * 64);       // 拉近時用方形畫布（經緯跨度相近），邊長約為畫面高的 2 倍，拉近時線條才細
  F.cv.width = w.full ? 2048 : side; F.cv.height = w.full ? 1024 : side;
  F.g = F.cv.getContext('2d'); F.g.clearRect(0, 0, F.cv.width, F.cv.height);
  for (let i = 0; i < F.n; i++) flowSpawn(i, true);
}
/* 底色：整個地球一張 720×360 的貼圖，依風速塗上半透明的顏色，粒子畫在它上面。兩種色階（圖例可切換，網址 fc=t）：
   s＝風速（越強越紫紅）；t＝風機運轉（不到切入風速 3 m/s 灰、3–12 出力上升藍綠、12–25 額定滿載亮綠、超過切出風速 25 m/s 紫紅＝停機保護）。
   以離地 10 m 風速示意，風機輪轂高度的風更強，各機型的切入／額定／切出風速也不同。四段代表色（灰 #4a5262、藍 #2a9fd0、綠 #4fc882、紫紅 #eb2daf）經 dataviz 色盲檢查：相鄰色在色盲與一般視覺下都分得開（灰刻意不帶彩度＝不轉；圖例另有文字）。 */
const WASH = {
  s: [[0, 20, 30, 70, 0], [4, 35, 60, 130, 0.18], [8, 70, 80, 180, 0.34], [12, 130, 75, 195, 0.48], [18, 185, 60, 190, 0.58], [25, 235, 50, 175, 0.68], [35, 255, 125, 220, 0.78]],
  t: [[0, 74, 82, 98, 0.12], [2.95, 74, 82, 98, 0.16], [3, 42, 159, 208, 0.24], [7, 42, 170, 190, 0.32], [11.95, 60, 190, 150, 0.4], [12, 79, 200, 130, 0.46], [24.95, 110, 215, 125, 0.5], [25, 235, 45, 175, 0.62], [35, 255, 110, 215, 0.72]],
};
function rampAt(r, v) {
  if (v <= r[0][0]) return r[0].slice(1);
  for (let k = 1; k < r.length; k++) if (v <= r[k][0]) {
    const a = r[k - 1], b = r[k], t = (v - a[0]) / (b[0] - a[0]);
    return [0, 1, 2, 3].map(j => a[j + 1] + (b[j + 1] - a[j + 1]) * t);
  }
  return r[r.length - 1].slice(1);
}
function flowWashTex() {
  const F = FLOW, ramp = WASH[S.flowC === 't' ? 't' : 's'], W = 720, H = 360;
  const c = F.wcv || (F.wcv = document.createElement('canvas')); c.width = W; c.height = H;
  const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  if (!F.wsp) { F.wsp = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [u, v] = flowAt(-180 + (x + 0.5) / 2, 90 - (y + 0.5) / 2); F.wsp[y * W + x] = Math.hypot(u, v); } }
  for (let i = 0; i < W * H; i++) { const [r, gg, b, a] = rampAt(ramp, F.wsp[i]), o = i * 4; d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = a * 255; }
  g.putImageData(im, 0, 0);
  if (!F.wtex) { F.wtex = new THREE.CanvasTexture(c); F.wtex.minFilter = THREE.LinearFilter; F.wtex.generateMipmaps = false; F.wmat = new THREE.MeshBasicMaterial({ map: F.wtex, transparent: true, depthWrite: false }); }
  else F.wtex.needsUpdate = true;
}
function flowWashMesh(flat) {
  const F = FLOW; if (!F.wmat || F.wflat === flat) return;
  F.wflat = flat;
  let geo;
  if (!flat) geo = new THREE.SphereGeometry(R * 1.0015, 160, 100);
  else { geo = new THREE.PlaneGeometry(360 * FS, 180 * FS); geo.rotateX(-Math.PI / 2); geo.translate(0, 0.02, 0); }
  if (!F.wmesh) { F.wmesh = new THREE.Mesh(geo, F.wmat); F.wmesh.renderOrder = 1; scene.add(F.wmesh); } else { F.wmesh.geometry.dispose(); F.wmesh.geometry = geo; }
}
function setFlowScheme(c) {
  S.flowC = c === 't' ? 't' : 's';
  if (FLOW && FLOW.wtex) flowWashTex();
  renderFlowLegend(); syncURL();
}
function flowSpawn(i, first) {                        // 依面積均勻撒在視窗裡（高緯度不擠在一起）
  const F = FLOW, w = F.win, s0 = Math.sin(Math.max(-85, w.lat0) * D2R), s1 = Math.sin(Math.min(85, w.lat0 + w.latSpan) * D2R);
  F.lon[i] = w.lon0 + Math.random() * w.lonSpan; F.lat[i] = Math.asin(s0 + Math.random() * (s1 - s0)) / D2R;
  F.age[i] = first ? Math.random() * 170 : 0;
}
function flowVisible() {
  if (!FLOW || !FLOW.mesh) return;
  const on = !!S.flow && !modeAnim;
  FLOW.mesh.visible = on;
  if (FLOW.wmesh) FLOW.wmesh.visible = on;
}
/* 粒子：深色主題白色（淺色主題深色，見 GTP）、越強越亮越粗（量化成 24 階分批畫），重疊處用 lighter 疊加微微發光；快的粒子分小步畫（每段不超過約 1.5 個畫素），線條不會斷成一截一截 */
function flowTick(dt, now) {
  const F = FLOW; if (!S.flow || !F || !F.g) return;
  flowWindow(now); flowWashMesh(S.modeT > 0.5); flowVisible();
  if (modeAnim) return;
  const lift = clamp(curAlt() * 0.004, 0.0015, 0.4);   // 拉近時高解析圖磚會抬高 lift（見主迴圈）：底色與粒子跟著抬到它上面、國界（lift × 1.7）之下
  if (S.mode === 'globe') { F.mesh.scale.setScalar((R * 1.002 + lift * 1.3) / (R * 1.002)); F.mesh.position.set(0, 0, 0); if (F.wmesh) { F.wmesh.scale.setScalar((R * 1.0015 + lift * 1.2) / (R * 1.0015)); F.wmesh.position.set(0, 0, 0); } }   // 球面：原本的高度再加上 lift，粗網格的弦也不會沉到圖磚下
  else { F.mesh.scale.setScalar(1); F.mesh.position.y = lift * 1.3; if (F.wmesh) { F.wmesh.scale.setScalar(1); F.wmesh.position.y = lift * 1.2; } }
  const g = F.g, w = F.win, CW = F.cv.width, CH = F.cv.height, sx = CW / w.lonSpan, sy = CH / w.latSpan, top = w.lat0 + w.latSpan;
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = 'rgba(0,0,0,' + Math.pow(0.9, Math.min(4, dt * 60)).toFixed(3) + ')'; g.fillRect(0, 0, CW, CH);   // 舊軌跡淡出（與更新頻率無關）
  g.globalCompositeOperation = GTP[GT].blend; g.lineCap = 'round';
  const step = 0.006 * Math.min(4, dt * 60) * (w.full ? clamp(curAlt() / 110, 1, 3) : clamp(w.latSpan / 60, 0.08, 1));   // 示意速度：畫面上看起來的速度大致固定
  const NB = 24, VMAX = 35, paths = Array.from({ length: NB }, () => []);
  const lw0 = w.full ? 1.1 : 0.9 * CW / 1400, am = w.full ? 0.85 : 0.5;   // 整個地球時畫布較疏：線粗一點、亮一點
  const X = lon => { let d = (lon - w.lon0) % 360; if (d < 0) d += 360; return d * sx; };
  for (let i = 0; i < F.n; i++) {
    if ((F.age[i] += 2) > 180) { flowSpawn(i); continue; }
    let lo = F.lon[i], la = F.lat[i]; const [u0, v0] = flowAt(lo, la), sp = Math.hypot(u0, v0);
    const px = sp * step * Math.max(sx, sy) / Math.max(0.2, Math.cos(la * D2R)), sub = Math.max(1, Math.min(10, Math.ceil(px / 1.5))), bk = Math.min(NB - 1, Math.floor(sp / VMAX * NB));
    let dead = false;
    for (let k = 0; k < sub; k++) {
      const [u, v] = k ? flowAt(lo, la) : [u0, v0];
      let nlo = lo + u * step / sub / Math.max(0.2, Math.cos(la * D2R)), nla = la + v * step / sub;
      if (nla > 85 || nla < -85 || nla < w.lat0 || nla > top) { dead = true; break; }
      if (nlo > 180) nlo -= 360; else if (nlo < -180) nlo += 360;
      const x0 = X(lo), x1 = X(nlo);
      if (!w.full && x1 > CW) { dead = true; break; }
      if (Math.abs(x1 - x0) <= CW / 2) paths[bk].push(x0, (top - la) * sy, x1, (top - nla) * sy);   // 跨過畫布邊緣（換日線）的一段不畫
      lo = nlo; la = nla;
    }
    if (dead) { flowSpawn(i); continue; }
    F.lon[i] = lo; F.lat[i] = la;
  }
  paths.forEach((p, b) => {
    if (!p.length) return;
    const v = (b + 0.5) / NB * VMAX, [r, gg, bb, a] = rampAt(GTP[GT].part, v);
    g.strokeStyle = 'rgba(' + (r | 0) + ',' + (gg | 0) + ',' + (bb | 0) + ',' + (a * am).toFixed(3) + ')';
    g.lineWidth = lw0 * (0.7 + Math.min(1.1, v / 15));
    g.beginPath(); for (let k = 0; k < p.length; k += 4) { g.moveTo(p[k], p[k + 1]); g.lineTo(p[k + 2], p[k + 3]); } g.stroke();
  });
  g.globalCompositeOperation = 'source-over';
  F.tex.needsUpdate = true;
}
function renderFlowLegend() {
  const el = $('g-flowLegend'); if (!el) return;
  if (!S.flow || !FLOW || !FLOW.meta) { el.hidden = true; return; }
  const d = new Date(FLOW.meta.run.replace('Z', ':00Z')), tw = new Date(d.getTime() + 8 * 3600e3);
  const when = (tw.getUTCMonth() + 1) + '/' + tw.getUTCDate() + ' ' + String(tw.getUTCHours()).padStart(2, '0') + ':00';
  const t = S.flowC === 't', col = c => 'rgb(' + c.slice(0, 3).map(x => Math.round(x * Math.min(1, 0.45 + c[3]) + 14 * (1 - Math.min(1, 0.45 + c[3])))).join(',') + ')';
  let bar;
  if (!t) {
    const stops = [0, 3, 6, 9, 12, 16, 20, 25, 30, 35].map(v => col(rampAt(WASH.s, v)) + ' ' + (v / 35 * 100).toFixed(1) + '%').join(',');
    bar = '<div class="wgrad" style="background:linear-gradient(90deg,' + stops + ')"></div><div class="wticks">' +
      [0, 7, 12, 25, 35].map(v => '<em style="left:' + (v / 35 * 100).toFixed(1) + '%">' + (v === 35 ? '35+ m/s' : v) + '</em>').join('') + '</div>';
  } else {
    bar = '<div class="wbands">' + [[1.5, T('flowT0')], [8, T('flowT1')], [18, T('flowT2')], [30, T('flowT3')]].map(([v, l]) => '<span><i style="background:' + col(rampAt(WASH.t, v)) + '"></i><em>' + esc(l) + '</em></span>').join('') + '</div>';
  }
  el.innerHTML = '<div class="wlh"><b>' + esc(T('flowLegT')) + '</b> · ' + esc(T('flowLegSub')) +
    '<span class="wseg" role="group"><button type="button" data-fc="s" class="' + (t ? '' : 'on') + '" aria-pressed="' + !t + '">' + esc(T('flowCS')) + '</button><button type="button" data-fc="t" class="' + (t ? 'on' : '') + '" aria-pressed="' + t + '">' + esc(T('flowCT')) + '</button></span></div>' + bar +
    (t ? '<div class="wln">' + esc(T('flowTNote')) + '</div>' : '') +
    '<div class="wln">' + esc(T('flowTime')(when)) + ' · <a href="' + esc(FLOW.meta.url) + '" target="_blank" rel="noopener">' + esc(T('flowSrc')) + '</a></div>' +
    (Math.floor(S.year) < Y1 ? '<div class="wln fly">' + esc(T('flowYearNote')(Math.floor(S.year))) + '</div>' : '');
  el.querySelectorAll('[data-fc]').forEach(b => { b.onclick = () => setFlowScheme(b.dataset.fc); });
  el.classList.toggle('below', S.base === 'wind');
  el.hidden = false;
}
function toggleFlow(on) {
  S.flow = on != null ? on : !S.flow;
  const b = $('g-btnFlow'); b.classList.toggle('active', S.flow); b.setAttribute('aria-pressed', S.flow ? 'true' : 'false');
  updateAttr();
  if (S.flow) flowLoad().then(() => { flowVisible(); renderFlowLegend(); })
    .catch(e => { console.error(e); FLOW = null; notice(L('此刻的風載入失敗（離線或資料暫時無法取得）', 'Wind now failed to load (offline or data unavailable)')); S.flow = false; b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
  else { flowVisible(); renderFlowLegend(); }
  syncURL();
}
/* ================= 海域圖層：專屬經濟區界線（Marine Regions）＋台灣離岸風電潛力場址（能源署）=================
   tools/build_offshore_zones.py → data/global/offshore_zones.json。線跟國界一樣畫成球面、平面兩份，依投影切換，並跟國界一起抬高；
   預設關閉，網址 zones=1。單檔公開版不提供。顏色依 dataviz 色盲檢查：界線藍、潛力場址玫瑰紅（另有編號標籤）。 */
let ZONES = null, zonesP = null, ZONE_G = null, LIVE_HEX = 0x3fdcb0;
const ZONE_HEX = { eez: 0x3a9fd8, site: 0xd06a9a };
function zonesLoad() {
  if (!zonesP) zonesP = WW.getJSON(WW.DATA.zones).then(j => { ZONES = j; buildZones(); }).catch(e => { zonesP = null; throw e; });
  return zonesP;
}
function zoneLines(flat, rings, color, opacity, dash) {
  const pts = [], a = new THREE.Vector3(), b = new THREE.Vector3(), P = flat ? flatPos : globePos;
  rings.forEach(r => { for (let i = 0; i < r.length - 2; i += 2) { P(r[i], r[i + 1], 0, a); P(r[i + 2], r[i + 3], 0, b); pts.push(a.x, a.y, a.z, b.x, b.y, b.z); } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const mat = dash ? new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize: 0.3, gapSize: 0.22 })
    : new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  const m = new THREE.LineSegments(geo, mat); if (dash) m.computeLineDistances(); m.renderOrder = 4;
  return m;
}
function buildZones() {
  const groups = [[], [], []]; ZONES.eez.forEach(([g, r]) => groups[g].push(r));
  const sites = [], close = p => p.concat(p.slice(0, 2));      // 補上閉合的最後一段
  ZONES.tw.forEach(t => t.polys.forEach(p => sites.push(close(p))));
  (ZONES.areas || []).forEach(a => a.polys.forEach(p => sites.push(a.open ? p : close(p))));     // open：以陸岸為界，只畫公告的連線
  const make = flat => { const g = new THREE.Group();
    g.add(zoneLines(flat, groups[0], ZONE_HEX.eez, 0.85), zoneLines(flat, groups[1], ZONE_HEX.eez, 0.45), zoneLines(flat, groups[2], ZONE_HEX.eez, 0.9, true),
      zoneLines(flat, sites, ZONE_HEX.site, 0.95));
    return g; };
  ZONE_G = { g: make(false), f: make(true) }; scene.add(ZONE_G.g, ZONE_G.f);
  const ctr = t => { const p = t.polys[0]; let x = 0, y = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; y += p[i + 1]; } t._c = [x / (p.length / 2), y / (p.length / 2)]; };
  ZONES.tw.forEach(ctr); (ZONES.areas || []).forEach(ctr);
  zonesVisible();
}
function zonesVisible() {
  if (!ZONE_G) return;
  const flat = S.modeT > 0.5, on = !!S.zones && S.view !== 'bars';
  ZONE_G.g.visible = on && !flat; ZONE_G.f.visible = on && flat;
}
/* 拉近到台灣附近時，潛力場址標出編號與名稱（跟其他標籤一起排版，數量依「標籤」設定） */
function zoneLabels(alt, cands) {
  if (!S.zones || !ZONES || S.view === 'bars' || TOUR || alt > 20) return;
  ZONES.tw.forEach(t => {
    const pos = posAt(t._c[0], t._c[1], 0, new THREE.Vector3()).applyMatrix4(surfaceRoot.matrixWorld);
    cands.push({ cat: 'z', pri: 3e7 + t.area * 1e3, pos, name: T('zSite') + ' #' + t.n, val: (lang === 'zh' ? t.zh : t.en) + ' · ' + t.area + ' km²', cls: 'zone', key: 'z' + t.n });
  });
  (ZONES.areas || []).forEach((a, i) => {
    const pos = posAt(a._c[0], a._c[1], 0, new THREE.Vector3()).applyMatrix4(surfaceRoot.matrixWorld);
    cands.push({ cat: 'z', pri: 3e7 + a.km2 * 1e3, pos, name: lang === 'en' && a.en ? a.en : a.n, val: (byIso[a.c] ? cname(byIso[a.c]) : a.c) + ' · ' + T('zArea') + ' · ' + Math.round(a.km2).toLocaleString() + ' km²', cls: 'zone', key: 'za' + i });
  });
}
function renderZoneLegend() {
  const el = $('g-zoneLegend'); if (!el) return;
  if (!S.zones || !ZONES || S.view === 'bars') { el.hidden = true; return; }
  const sw = (cls, txt) => '<div class="zl"><i class="' + cls + '"></i><span>' + esc(txt) + '</span></div>';
  el.innerHTML = '<div class="wlh"><b>' + esc(T('zoneLegT')) + '</b></div>' + sw('za', T('zEezA')) + sw('zm', T('zEezM')) + sw('zu', T('zEezU')) + sw('zs', T('zSites')) +
    '<div class="wln zn">' + esc(T('zNote')) + (ZONES.meta.tw.skipped.length ? L('；', '; ') + esc(T('zSkip')) : '') + L('。', '.') +
      (ZONES.meta.areas ? ' ' + esc(T('zAreaSrc')) + Object.keys(ZONES.meta.areas).map(c => { const m = ZONES.meta.areas[c];
        return '<a href="' + esc(m.page) + '" target="_blank" rel="noopener">' + esc((byIso[c] ? cname(byIso[c]) : c) + ' ' + m.by) + '</a>' + L('（', ' (') + esc(m.lic) + L('）', ')'); }).join(L('、', ', ')) + L('。', '.') : '') + '</div>' +
    '<div class="wln"><a href="' + esc(ZONES.meta.eez.url) + '" target="_blank" rel="noopener">' + esc(T('zSrcE')) + '</a> · <a href="' + esc(ZONES.meta.tw.url) + '" target="_blank" rel="noopener">' + esc(T('zSrcT')) + '</a>' +
      (ZONES.meta.areas ? ' · ' + esc(T('zSrcA')) : '') + '</div>';
  el.onclick = e => { if (e.target.tagName !== 'A') el.classList.toggle('open'); };   // 手機上說明預設收起，點一下展開
  el.hidden = false;
}
/* 「資料來源」視窗裡各國離岸風電規劃區的出處（與 tools/build_offshore_zones.py 的 AREA_SOURCES 一致） */
const ZONE_AREA_SRC = [
  ['JPN', 'https://www.enecho.meti.go.jp/category/saving_and_new/saiene/yojo_furyoku/kassei_sangyou.html', '出典：資源エネルギー庁ウェブサイトの促進区域指定の公告を加工して作成', 'PDL1.0', '再生能源海域利用法的促進區域（13 處，點位取自各區指定的公告）；以「點位連線與陸岸」為界的 10 處只畫公告的連線、不自行補海岸線，公告面積不含港區、漁港與海岸保全區', 'promotion zones under the Act on Promoting the Utilization of Sea Areas (13, points from each designation notice); the 10 zones bounded by "the lines through the points and the shore" are drawn as the published lines only, without a self-made coastline, and published areas exclude port, fishery port and coastal protection areas'],
  ['NLD', 'https://data.overheid.nl/en/dataset/46780-aangewezen-windgebieden-nwp', 'Rijkswaterstaat, Aangewezen windgebieden (Programma Noordzee 2022–2027)', 'CC0 1.0', '已指定的離岸風電區', 'designated wind energy areas'],
  ['DEU', 'https://gdi.bsh.de/en/mapservice/Site-Development-Plan-in-the-German-Maritime-Area-2025-WFS', 'Quelle: © BSH 2025 (Flächenentwicklungsplan 2025), vereinfacht', 'GeoNutzV', '離岸風電區域發展計畫（FEP 2025）的區域，只限專屬經濟區、不含審查中的區域', 'areas of the Site Development Plan (FEP 2025), EEZ only, areas under review left out'],
  ['BEL', 'https://doi.org/10.24417/bmdc.be:dataset:3121', 'RBINS, Belgian Marine Data Centre: 2026 Belgian MSP – Energy, cable and pipeline zones (doi:10.24417/bmdc.be:dataset:3121)', 'CC BY 4.0', '海洋空間計畫 2026–2034 的再生能源區（含伊莉莎白公主區）', 'renewable energy zones of the 2026–2034 marine spatial plan (including the Princess Elisabeth Zone)'],
  ['DNK', 'https://havplan.dk/', 'Søfartsstyrelsen (Danish Maritime Authority), Danmarks Havplan af 28. juni 2024', 'CC BY 4.0', '海洋空間計畫的再生能源發展區（Ev）與能源島區（Ei），只有編號沒有名稱', 'renewable energy (Ev) and energy island (Ei) development zones of the maritime spatial plan, numbered only'],
  ['GBR', 'https://www.arcgis.com/home/item.html?id=b9c7d514362f40ceb3fe299b47aeb8b3', 'Contains public sector information licensed under the Open Government Licence v3.0, from Crown Estate Scotland', 'OGL v3.0', '只有蘇格蘭（各風場的海床租約與選擇權範圍，不是計畫層級的區域）；英格蘭、威爾斯與北愛爾蘭的 The Crown Estate 資料授權另有限制，不收錄', 'Scotland only (seabed lease and option areas of individual projects, not plan-level zones); England, Wales and Northern Ireland (The Crown Estate) are not included because its licence adds restrictions'],
  ['NOR', 'https://kart.nve.no/enterprise/rest/services/Mapservices/HavvindOnline/MapServer', 'Contains data under the Norwegian licence for Open Government data (NLOD) distributed by NVE', 'NLOD 2.0', '已開放申請的離岸風電區（Utsira Nord、Sørlige Nordsjø II）', 'areas opened for offshore wind (Utsira Nord, Sørlige Nordsjø II)'],
];
function zoneAreaSources(zh) {
  return '<li>' + (zh ? '離岸風電規劃區（粉紅色外框，與台灣潛力場址同色）：各國官方開放圖層，只留風電區、簡化到約 200 m 供地圖顯示：' : 'Offshore wind areas (pink outlines, like Taiwan\'s potential sites): official open layers of each country, wind areas only, simplified to about 200 m for display: ') +
    '<ul>' + ZONE_AREA_SRC.map(([c, url, credit, lic, z, e]) => '<li>' + esc(byIso[c] ? cname(byIso[c]) : c) + (zh ? '：' + z + '。' : ': ' + e + '. ') +
      '<a href="' + url + '" target="_blank" rel="noopener">' + esc(credit) + '</a>' + (zh ? '（' + lic + '）' : ' (' + lic + ')') + '</li>').join('') + '</ul></li>';
}
function toggleZones(on) {
  S.zones = on != null ? on : !S.zones;
  const b = $('g-btnZones'); b.classList.toggle('active', S.zones); b.setAttribute('aria-pressed', S.zones ? 'true' : 'false');
  updateAttr();
  if (S.zones) zonesLoad().then(() => { zonesVisible(); renderZoneLegend(); })
    .catch(e => { console.error(e); notice(T('zErr')); S.zones = false; b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); updateAttr(); });
  else { zonesVisible(); renderZoneLegend(); }
  syncURL();
}
/* ================= 即時資料涵蓋範圍：哪些國家有全國、哪些只有部分地區此刻的風電出力 =================
   依 data/live/intl_realtime.json 實際有的來源（台灣另看台電即時資料）替國家上色，畫在一張等距圓柱畫布上、蓋在地球（或平面）上，跟高解析圖磚一起抬高。
   全國＝實心青綠、部分＝紫色斜線；dataviz 色盲檢查兩色可分，紫色在陸地底色上對比不足，所以另有斜線紋理，圖例與提示框也寫出國家與範圍。
   只涵蓋部分地區的國家，有州界（tools/build_live_regions.py → data/global/live_regions.json）時只塗來源此刻存在的州或省，國界畫虛線；
   州界載入失敗或沒有州界的國家（英國：兩個區域都有資料，但大不列顛不含配電網的風機）整國塗斜線。
   預設關閉，網址 live=1；單檔公開版沒有即時資料，不提供。 */
const CVG_HEX = { full: '#25aa8a', part: '#a072ea' };
const CVG_PART = {                                   // 只涵蓋部分地區的國家與原因（與「概況」的即時資料說明一致）
  GBR: ['大不列顛只有電網營運計量的風電（大部分接在配電網的風機不在內）；北愛爾蘭是全區估計值', 'Great Britain only has wind metered by the grid operator (most turbines on the distribution network are left out); Northern Ireland is an estimate for the whole area'],
  USA: ['只有德州電網（ERCOT）與加州（CAISO）', 'only the Texas grid (ERCOT) and California (CAISO)'],
  AUS: ['只有東部電網（NEM），不含西澳與北領地', 'only the eastern grid (NEM), not Western Australia or the Northern Territory'],
  CAN: ['只有亞伯達（AESO）與安大略（IESO）', 'only Alberta (AESO) and Ontario (IESO)'],
};
const CVG_BOX = { FRA: [-6, 41, 10, 52] };           // 只塗本土：法國的海外省與海外領地是獨立電網，不在 RTE 的範圍
let CVG = null, CVG_REG = null, cvgRegP = null;
function cvgRegLoad() {
  if (!cvgRegP) cvgRegP = WW.getJSON(WW.DATA.liveRegions).then(j => {
    j.regions.forEach(r => { r.box = r.rings.map(ringBBox); });
    CVG_REG = j; cvgPaint(); renderCvgLegend();
  }).catch(e => { console.warn(e); cvgRegP = null; });           // 沒有州界：部分地區的國家整國塗斜線
  return cvgRegP;
}
function ringBBox(r) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < r.length; i += 2) { a = Math.min(a, r[i]); c = Math.max(c, r[i]); b = Math.min(b, r[i + 1]); d = Math.max(d, r[i + 1]); } return [a, b, c, d]; }
function inRing(r, bx, lon, lat) {
  if (lon < bx[0] || lon > bx[2] || lat < bx[1] || lat > bx[3]) return false;
  let inside = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
    if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
/* 部分地區的國家此刻有來源的州或省；沒有州界資料時是空陣列（整國塗斜線） */
const cvgRegions = iso => CVG_REG && CVG_PART[iso] ? CVG_REG.regions.filter(r => r.iso === iso && liveSrc(r.src)) : [];
const cvgRegionAt = (iso, lon, lat) => cvgRegions(iso).find(r => r.rings.some((ring, k) => inRing(ring, r.box[k], lon, lat))) || null;
const regName = r => lang === 'en' ? r.en : r.zh;
function cvgOf(iso) {
  if (iso === 'TWN') return WW.live && !LITE ? 'full' : null;
  if (!liveKeys(iso).length) return null;
  return CVG_PART[iso] ? 'part' : 'full';
}
function cvgSetup() {
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024;
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const mg = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 100), mat);
  const pg = new THREE.PlaneGeometry(360 * FS, 180 * FS); pg.rotateX(-Math.PI / 2);
  const mf = new THREE.Mesh(pg, mat);
  mg.renderOrder = mf.renderOrder = 1; mg.visible = mf.visible = false; scene.add(mg, mf);
  const pc = document.createElement('canvas'); pc.width = pc.height = 16;          // 斜線紋理（45°，約每 2.8 度一條）
  const p = pc.getContext('2d'); p.strokeStyle = CVG_HEX.part; p.globalAlpha = 0.6; p.lineWidth = 3;
  [[-8, 8], [0, 16], [8, 24]].forEach(([a, b]) => { p.beginPath(); p.moveTo(a, 16); p.lineTo(b, 0); p.stroke(); });
  CVG = { cv, g: cv.getContext('2d'), tex, mg, mf, pat: cv.getContext('2d').createPattern(pc, 'repeat'), sig: null };
}
function cvgPaint() {
  if (!CVG) return;
  const isos = Object.keys(isoRings).filter(cvgOf), sig = isos.map(i => i + cvgOf(i) + cvgRegions(i).map(r => r.id).join('+')).join();
  if (sig === CVG.sig) return;
  CVG.sig = sig;
  const g = CVG.g, CW = CVG.cv.width, CH = CVG.cv.height;
  const trace = rings => { g.beginPath(); rings.forEach(r => { for (let i = 0; i < r.length; i += 2) { const x = (r[i] + 180) / 360 * CW, y = (90 - r[i + 1]) / 180 * CH; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.closePath(); }); };
  const hatch = () => { g.globalAlpha = 0.12; g.fillStyle = CVG_HEX.part; g.fill(); g.globalAlpha = 1; g.fillStyle = CVG.pat; g.fill(); };
  g.clearRect(0, 0, CW, CH); g.lineJoin = 'round';
  isos.forEach(iso => {
    const c = cvgOf(iso), b = CVG_BOX[iso], regs = cvgRegions(iso);
    trace(isoRings[iso].filter(k => { const bx = ringBox[k]; return !b || (bx[0] >= b[0] && bx[2] <= b[2] && bx[1] >= b[1] && bx[3] <= b[3]); }).map(k => RINGS[k]));
    if (c === 'full') { g.globalAlpha = 0.5; g.fillStyle = CVG_HEX.full; g.fill(); }
    else if (!regs.length) hatch();
    else {                                           // 只塗有資料的州或省，國界畫虛線
      g.globalAlpha = 0.7; g.strokeStyle = CVG_HEX.part; g.lineWidth = 1.2; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]);
      trace(regs.flatMap(r => r.rings)); hatch();
    }
    g.globalAlpha = 0.95; g.strokeStyle = CVG_HEX[c]; g.lineWidth = 1.5; g.stroke();
  });
  g.globalAlpha = 1;
  CVG.tex.needsUpdate = true;
}
function cvgVisible() {
  if (!CVG) return;
  const flat = S.modeT > 0.5, on = !!S.liveCov && S.view !== 'bars' && !modeAnim;
  CVG.mg.visible = on && !flat; CVG.mf.visible = on && flat;
}
/* 提示框的涵蓋範圍；有經緯度（滑過陸地）時，部分地區的國家另寫出這裡有沒有資料 */
function cvgTip(iso, lon, lat) {
  if (!S.liveCov) return '';
  const c = cvgOf(iso), regs = c === 'part' && lon != null ? cvgRegions(iso) : [], here = regs.length ? cvgRegionAt(iso, lon, lat) : null;
  const txt = !c ? L('本站沒有這個國家此刻的風電出力', 'No live wind output for this country here')
    : c === 'full' ? L('即時資料：全國', 'Live data: whole country') + (iso === 'FRA' ? L('（本土）', ' (mainland)') : '')
    : here ? L('即時資料：有 · ', 'Live data: yes · ') + gridName(here.src)
    : regs.length ? L('這裡沒有即時資料', 'No live data here')
    : L('即時資料：部分地區', 'Live data: part of the country');
  return '<div class="tcvg">' + (c && (c === 'full' || !regs.length || here) ? '<i class="cvsw ' + c + '"></i>' : '') + '<span>' + esc(txt) +
    (c === 'part' ? '<small>' + esc(CVG_PART[iso][lang === 'en' ? 1 : 0]) + (regs.length ? L('；州省界線是近似範圍', '; state and province borders are approximate') : '') + '</small>' : '') + '</span></div>';
}
function renderCvgLegend() {
  const el = $('g-cvgLegend'); if (!el) return;
  if (!S.liveCov || S.view === 'bars') { el.hidden = true; return; }
  const ln = iso => '<a href="#" data-liso="' + iso + '">' + esc(byIso[iso] ? cname(byIso[iso]) : iso) + '</a>';
  const of = c => Object.keys(isoRings).filter(i => cvgOf(i) === c).sort((a, b) => (byIso[a] ? cname(byIso[a]) : a).localeCompare(byIso[b] ? cname(byIso[b]) : b, lang === 'en' ? 'en' : 'zh-Hant'));
  const full = of('full'), part = of('part');
  el.innerHTML = '<div class="wlh"><b>' + esc(L('即時風電出力的涵蓋範圍', 'Live wind output coverage')) + '</b><span class="cvt" role="button" tabindex="0" aria-expanded="' + el.classList.contains('open') + '">' + esc(L('說明', 'Details')) + '</span></div>' +
    (!INTL ? '<div class="wln">' + esc(L('國外即時資料還沒載入（離線或暫時無法取得）', 'Overseas live data has not loaded (offline or unavailable)')) + '</div>' : '') +
    '<div class="zl"><i class="cvsw full"></i><span><b>' + esc(L('全國', 'Whole country')) + '</b>' + L('（', ' (') + full.length + L('）：', '): ') + full.map(ln).join(L('、', ', ')) + '</span></div>' +
    (part.length ? '<div class="zl"><i class="cvsw part"></i><span><b>' + esc(L('部分地區', 'Part of the country')) + '</b>' + L('（', ' (') + part.length + L('）：', '): ') + part.map(ln).join(L('、', ', ')) + '</span></div>' +
      '<ul class="cvp">' + part.map(i => '<li>' + esc(byIso[i] ? cname(byIso[i]) : i) + L('：', ': ') + esc(CVG_PART[i][lang === 'en' ? 1 : 0]) + '</li>').join('') + '</ul>' : '') +
    '<div class="wln cvn">' + esc(L('部分地區的國家只塗有資料的州或省（國界畫虛線）。州省界線是近似範圍：電網範圍與州界、省界不完全相同，例如 ERCOT 約占德州用電的九成、CAISO 約供應加州八成用電；英國的兩個區域都有資料，但大不列顛不含大部分接在配電網的風機，所以整國塗斜線。' +
        '顏色只表示本站有沒有此刻的風電出力、涵蓋多少，不是出力大小；法國只有本土。沒有顏色的國家沒有本站可用的即時資料（例如日本的電網業者要求事先同意）。點國家名稱看此刻的數字、48 小時趨勢與資料授權。州省界線：Natural Earth。',
      'In partly covered countries only the states or provinces with data are coloured (the national border is dashed). State and province borders are approximate, since grids do not follow them exactly: ERCOT, for example, serves about 90% of Texas load and CAISO about 80% of California’s demand. Both parts of the UK have data, but Great Britain leaves out most turbines on the distribution network, so the whole country is hatched. ' +
        'Colours show whether the site has live wind output and how much of the country it covers, not how much is generated; France is mainland only. Countries without colour have no live data the site may use (Japan’s grid operators, for example, require prior consent). Click a name for the current figure, the 48-hour trend and the data licence. State and province borders: Natural Earth.')) + '</div>';
  el.querySelectorAll('[data-liso]').forEach(a => a.onclick = e => { e.preventDefault(); e.stopPropagation(); setRegion(a.dataset.liso); });
  const tg = () => { el.classList.toggle('open'); el.querySelector('.cvt').setAttribute('aria-expanded', el.classList.contains('open')); };   // 原因與說明預設收起，點一下展開
  el.onclick = e => { if (e.target.tagName !== 'A') tg(); };
  el.querySelector('.cvt').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg(); } };
  el.hidden = false;
}
function toggleLiveCov(on) {
  S.liveCov = on != null ? on : !S.liveCov;
  if (S.liveCov && S.ind) setIndicator('', true);           // 與「指標」上色互斥
  const b = $('g-btnLiveCov'); b.classList.toggle('active', S.liveCov); b.setAttribute('aria-pressed', S.liveCov ? 'true' : 'false');
  if (S.liveCov && !CVG) cvgSetup();
  if (S.liveCov) { cvgPaint(); cvgRegLoad(); }
  cvgVisible(); renderCvgLegend(); hoverKey = null;
  syncURL();
}
function togglePipe(on) {
  S.pipe = on != null ? on : !S.pipe; WW.store.set('ww_globe_pipe', S.pipe ? '1' : '0');
  const b = $('g-btnPipe'); b.classList.toggle('active', S.pipe); b.setAttribute('aria-pressed', S.pipe ? 'true' : 'false');
  farmLayerDirty = true; hudCache = ''; updateClusters(0, true);
  if (S.pipe && S.year < Y1 - 0.02 && !S.playing) notice(T('pipeNote'), 3500);
  renderFarmResults(true); renderPipeList(true);
}
function applyI18n() {
  host.querySelectorAll('[data-gi]').forEach(el => { const v = T(el.dataset.gi); if (typeof v === 'string') el.textContent = v; });
  host.querySelector('.gtitle').innerHTML = esc(T('title')) + '<small>' + Y0 + '–' + Y1 + '</small>';
  document.querySelectorAll('#g-speedSel option').forEach(o => { const v = parseFloat(o.value); o.textContent = v < 1 ? (lang === 'zh' ? '1 年 ' + Math.round(1 / v) + ' 秒' : Math.round(1 / v) + ' s / yr') : (lang === 'zh' ? v + ' 年/秒' : v + ' yr/s'); });
  document.querySelectorAll('#g-densSel option').forEach(o => { o.textContent = T('dens')[+o.value]; });
  $('g-hint').textContent = isTouch ? T('hintTouch') : T('hint');
  if (!$('g-welcome').hidden) welcomeShow();
  $('g-btnMore').title = T('more'); $('g-btnMore').setAttribute('aria-label', T('more')); const grip = host.querySelector('.gdgrip'); if (grip) grip.setAttribute('aria-label', T('drawer'));
  buildRegionSelect(); renderCrumb(); setPanelTab(panelTab);
  hudCache = ''; msRendered = -1; renderMilestones(true); renderFarmList(true); renderProfile(); renderPipeList(true); renderPortList(); renderEventList(true); updateAttr();
  $('g-btnSearch').title = T('fsKey'); $('g-btnNear').title = T('nearT');
  $('g-qs').placeholder = T('qsPh'); $('g-qs').setAttribute('aria-label', T('qsLabel')); $('g-qsList').setAttribute('aria-label', T('qsList'));
  $('g-nav').setAttribute('aria-label', T('navG'));
  [['g-zIn', 'zIn'], ['g-zOut', 'zOut'], ['g-zHome', 'zHome'], ['g-zWorld', 'zWorld']].forEach(([id, k]) => { $(id).title = T(k); $(id).setAttribute('aria-label', T(k)); });
  if (!$('g-keys').hidden) keysShow(true);
  renderNightLegend();
  if (!$('g-pSearch').hidden) qsRender();
  $('g-pipeLegend').hidden = true;      // 下一個 HUD 更新時依新語言重畫圖例
  $('g-shipLegend')._lang = null;
  renderWindLegend(); renderZoneLegend(); renderCvgLegend(); renderIndLegend();
  if (ANA.kind) anaOpen(ANA.kind);
  renderOutput(); renderCompare(); renderMk();
  labelPool.forEach(l => { l._key = null; });          // 地圖標籤依語言重畫
  Object.keys(rowEls).forEach(k => { rowEls[k].querySelector('.nm span').textContent = cname(byIso[k]); });
}
/* 資料統計：從已載入的資料即時計算，不寫死數字（資料來源視窗用） */
function dataStats(zh) {
  const n = v => WW.int(v), li = [];
  if (D && D.countries && D.years) li.push(zh ? '國家年度統計：' + n(D.countries.length) + ' 國，' + D.years[0] + '–' + D.years[D.years.length - 1] + ' 年，陸域與離岸分開'
                                           : 'Country statistics: ' + n(D.countries.length) + ' countries, ' + D.years[0] + '–' + D.years[D.years.length - 1] + ', onshore and offshore separately');
  if (LT) li.push(zh ? LT.year + ' 年（最新可得）：' + n(LT.n) + ' 國有今年官方數字（' + C.filter(c => c.lt).map(c => cname(c) + ' ' + c.lt.asof).join('、') + '），其他國家沿用 ' + DATA_Y + ' 年底'
                     : LT.year + ' (latest available): official figures for ' + n(LT.n) + ' countries (' + C.filter(c => c.lt).map(c => cname(c) + ' ' + c.lt.asof).join(', ') + '); the rest carry end-' + DATA_Y);
  if (TB) li.push(zh ? '每部風機的位置與規格：美國 ' + n(TB.meta.farms) + ' 座風場、' + n(TB.meta.turbines) + ' 部（USWTDB ' + (TB.meta.version || '') + '）' : 'Turbine positions and specs: ' + n(TB.meta.turbines) + ' turbines in ' + n(TB.meta.farms) + ' US farms (USWTDB ' + (TB.meta.version || '') + ')');
  if (GEN) li.push(zh ? '實際年發電量：美國 ' + n(GEN.meta.by_iso.USA || 0) + ' 座風場（EIA-923）、台灣 ' + n(GEN.meta.by_iso.TWN || 0) + ' 座台電風場（台電開放資料）、澳洲 ' + n(GEN.meta.by_iso.AUS || 0) + ' 座風場（AEMO）、英國 ' + n(GEN.meta.by_iso.GBR || 0) + ' 座風場（Elexon）、丹麥 ' + n(GEN.meta.by_iso.DNK || 0) + ' 座風場（丹麥能源署）'
    : 'Actual yearly output: ' + n(GEN.meta.by_iso.USA || 0) + ' US farms (EIA-923), ' + n(GEN.meta.by_iso.TWN || 0) + ' Taipower farms in Taiwan (Taipower open data), ' + n(GEN.meta.by_iso.AUS || 0) + ' Australian farms (AEMO), ' + n(GEN.meta.by_iso.GBR || 0) + ' UK farms (Elexon) and ' + n(GEN.meta.by_iso.DNK || 0) + ' Danish farms (Danish Energy Agency)');
  if (TBD) li.push(zh ? '德國每部風機的位置與規格：' + n(TBD.meta.farms) + ' 座風場、' + n(TBD.meta.turbines) + ' 部（MaStR）' : 'German turbine positions and specs: ' + n(TBD.meta.turbines) + ' turbines in ' + n(TBD.meta.farms) + ' farms (MaStR)');
  if (TBK) li.push(zh ? '丹麥每部風機的位置與規格：' + n(TBK.meta.farms) + ' 座風場、' + n(TBK.meta.turbines) + ' 部（丹麥能源署登記檔，取用 ' + TBK.meta.retrieved + '）' : 'Danish turbine positions and specs: ' + n(TBK.meta.turbines) + ' turbines in ' + n(TBK.meta.farms) + ' farms (Danish Energy Agency register, retrieved ' + TBK.meta.retrieved + ')');
  if (TBO) li.push(zh ? '其他國家的風機位置：' + n(TBO.meta.farms) + ' 座風場、' + n(TBO.meta.turbines) + ' 部（© OpenStreetMap 貢獻者，ODbL）' : 'Turbine positions elsewhere: ' + n(TBO.meta.turbines) + ' turbines in ' + n(TBO.meta.farms) + ' farms (© OpenStreetMap contributors, ODbL)');
  if (farmsReady && D.farms) {
    const F = D.farms, isos = new Set(F.map(f => f.iso)), op = F.filter(f => f.st === 0 && !f.end);
    const c = (arr, fn) => arr.filter(fn).length, mw = arr => n(Math.round(arr.reduce((a, f) => a + (f.mw || 0), 0)));
    li.push(zh ? '風場逐筆資料：' + n(F.length) + ' 座、' + n(isos.size) + ' 國——營運中 ' + n(op.length) + ' 座（陸域 ' + n(c(op, f => f.type === 'onshore')) + '、離岸 ' + n(c(op, f => f.type === 'offshore')) + '、浮動式 ' + n(c(op, f => f.type === 'floating')) + '，合計 ' + mw(op) + ' MW）、興建中 ' + n(c(F, f => f.st === 1)) + '、前期開發與已宣布 ' + n(c(F, f => f.st === 2 || f.st === 3)) + '、已除役 ' + n(c(F, f => f.st === 4 || f.end))
               : 'Farm-level records: ' + n(F.length) + ' farms in ' + n(isos.size) + ' countries — ' + n(op.length) + ' operating (' + n(c(op, f => f.type === 'onshore')) + ' onshore, ' + n(c(op, f => f.type === 'offshore')) + ' offshore, ' + n(c(op, f => f.type === 'floating')) + ' floating; ' + mw(op) + ' MW), ' + n(c(F, f => f.st === 1)) + ' under construction, ' + n(c(F, f => f.st === 2 || f.st === 3)) + ' in pre-construction or announced, ' + n(c(F, f => f.st === 4 || f.end)) + ' retired');
    if (FD && FD.farms) {
      const off = op.filter(f => f.type !== 'onshore'), known = off.filter(f => FD.farms[f.name]);
      li.push(zh ? '水下基礎型式：' + n(Object.keys(FD.farms).length) + ' 座離岸風場已查明（營運中離岸風場 ' + n(off.length) + ' 座中 ' + n(known.length) + ' 座，占容量 ' + Math.round(100 * known.reduce((a, f) => a + (f.mw || 0), 0) / Math.max(1, off.reduce((a, f) => a + (f.mw || 0), 0))) + '%；' + n(Object.values(FD.farms).filter(x => x.d || x.h || x.r).length) + ' 座另有水深、輪轂高度或葉輪直徑）'
                 : 'Foundation types: ' + n(Object.keys(FD.farms).length) + ' offshore farms classified (' + n(known.length) + ' of the ' + n(off.length) + ' operating offshore farms, ' + Math.round(100 * known.reduce((a, f) => a + (f.mw || 0), 0) / Math.max(1, off.reduce((a, f) => a + (f.mw || 0), 0))) + '% of their capacity; ' + n(Object.values(FD.farms).filter(x => x.d || x.h || x.r).length) + ' of them also carry water depth, hub height or rotor diameter)');
    }
  }
  if (!LITE && PORTS.length) li.push(zh ? '離岸風電港口：' + n(PORTS.length) + ' 座、' + n(new Set(PORTS.map(p => p.iso)).size) + ' 國，' + n(PORTS.reduce((a, p) => a + (p.farms || []).length, 0)) + ' 條「服務過的風場」連結，每港附出處'
                                       : 'Offshore wind ports: ' + n(PORTS.length) + ' ports in ' + n(new Set(PORTS.map(p => p.iso)).size) + ' countries with ' + n(PORTS.reduce((a, p) => a + (p.farms || []).length, 0)) + ' farm links, each port sourced');
  if (EVENTS.length) li.push(zh ? '重大事件與事故：' + n(EVENTS.length) + ' 筆，每筆附主管機關、業者或媒體出處'
                                : 'Major events and incidents: ' + n(EVENTS.length) + ' entries, each with a regulator, operator or press source');
  if (!LITE) li.push(zh ? '即時出力：台灣台電逐機組（每 10 分鐘，另存歷史存檔）；澳洲 AEMO、亞伯達 AESO、安大略 IESO 三個電網的逐機組與電網總量；大不列顛、北愛爾蘭、愛爾蘭、德國、法國、丹麥、比利時、波蘭、韓國、巴西全國與美國德州（ERCOT）、加州（CAISO）電網的風電總量（只有總量，沒有逐場）'
                        : 'Live output: Taipower unit by unit (every 10 minutes, with a history archive); unit-level and grid totals from AEMO (Australia), AESO (Alberta) and IESO (Ontario); wind totals for Great Britain, Northern Ireland, Ireland, Germany, France, Denmark, Belgium, Poland, Korea and Brazil and the Texas (ERCOT) and California (CAISO) grids (totals only, nothing per farm)');
  if (!li.length) return '';
  return '<h4>' + (zh ? '資料統計（依目前載入的資料即時計算）' : 'Data inventory (computed from the data now loaded)') + '</h4><ul><li>' + li.join('</li><li>') + '</li></ul>';
}

/* 資料的限制與未確認事項：依目前載入的資料即時計算，讓使用者知道哪些是代用、估計或還沒查證的（資料來源視窗最上面） */
function dataLimits(zh) {
  const n = v => WW.int(v), gw = mw => (mw >= 100000 ? n(Math.round(mw / 1000)) : (Math.round(mw / 100) / 10).toFixed(1)) + ' GW';
  const sep = zh ? '、' : ', ', est = [], open = [];
  const byIsoC = {}; (C || []).forEach(c => { byIsoC[c.iso] = c; });
  const cn = iso => byIsoC[iso] ? cname(byIsoC[iso]) : iso;
  if (farmsReady && D.farms) {
    const op = D.farms.filter(f => f.st === 0 && !f.end);
    const stk = op.filter(f => f.nStack), pts = new Set(stk.map(f => f.iso + '|' + f.lat0 + '|' + f.lon0));
    const apx = op.filter(f => !f.nStack && (f.flags & 1)), yu = op.filter(f => f.yu);
    est.push(zh ? '<b>位置</b>：營運中風場有 ' + n(stk.length) + ' 座共用 ' + n(pts.size) + ' 個代用座標點（多為鄉鎮、縣或省的中心），地圖上以該點為中心示意排開，卡片寫「位置示意」；另有 ' + n(apx.length) + ' 座是概略位置（資料來源只標示大概位置，或本站依 GEM 頁面只定位到鄉鎮、縣的中心，見 docs/data-locations.md）。'
                : '<b>Locations</b>: ' + n(stk.length) + ' operating farms share ' + n(pts.size) + ' placeholder points (mostly township, county or province centres); the map fans them out around the point and their cards say the position is schematic. Another ' + n(apx.length) + ' are approximate (the source only gives a rough location, or the site located them only to the township or county centre named on their GEM page; see docs/data-locations.en.md).');
    est.push(zh ? '<b>商轉年</b>：' + n(yu.length) + ' 座、' + gw(yu.reduce((a, f) => a + (f.mw || 0), 0)) + ' 營運中風場查不到商轉年，時間軸只在最新一年顯示它們（卡片寫「商轉年份不詳」），所以早年的地圖會比實際少。'
                : '<b>Start years</b>: ' + n(yu.length) + ' operating farms (' + gw(yu.reduce((a, f) => a + (f.mw || 0), 0)) + ') have no known start year, so the timeline shows them only in the latest year (their cards say so) and maps of earlier years show fewer farms than there were.');
    const yi = YEARS.indexOf(DATA_Y);
    if (yi >= 0) {
      const gaps = C.map(c => {
        const nat = c.on[yi] + c.off[yi], map = (farmsByIso[c.iso] || []).filter(f => !f.pipe && farmActive(f, DATA_Y)).reduce((a, f) => a + farmMwAt(f, DATA_Y), 0);
        return { c, nat, gap: nat - map, pct: nat > 0 ? map / nat * 100 : 100 };
      }).filter(x => x.gap >= 1000).sort((a, b) => b.gap - a.gap).slice(0, 5);
      if (gaps.length) est.push(zh ? '<b>逐場覆蓋</b>：國家總容量用官方統計（IRENA 等），逐場紀錄還沒收齊。以 ' + DATA_Y + ' 年底計，逐場加總比國家統計少最多的是' + gaps.map(x => cname(x.c) + '約 ' + gw(x.gap) + '（已逐場標示 ' + Math.round(x.pct) + '%）').join(sep) + '；差額只算進國家總量，地圖上沒有對應的風場。'
                                   : '<b>Farm-level coverage</b>: country totals come from official statistics (IRENA and others), and the farm records are not complete. At the end of ' + DATA_Y + ' the largest shortfalls of the farm sum against the national figure are ' + gaps.map(x => cname(x.c) + ' about ' + gw(x.gap) + ' (' + Math.round(x.pct) + '% mapped)').join(sep) + '; the difference counts in the country total but has no farm on the map.');
    }
    if (FD && FD.farms) {
      const off = op.filter(f => f.type !== 'onshore'), unk = off.filter(f => !f.fd), noH = off.filter(f => f.fd && !f.fd.h);
      const byC = {}; unk.forEach(f => { byC[f.iso] = (byC[f.iso] || 0) + 1; });
      const top = Object.keys(byC).sort((a, b) => byC[b] - byC[a]).slice(0, 4).map(k => cn(k) + ' ' + n(byC[k]));
      if (unk.length) open.push(zh ? '<b>水下基礎</b>：營運中離岸風場 ' + n(off.length) + ' 座中，' + n(unk.length) + ' 座的型式還沒查證（' + top.join(sep) + '），地圖與卡片寫「型式不詳」；已知型式的風場裡，' + n(noH.length) + ' 座還沒有可引用的輪轂高度。'
                                   : '<b>Foundations</b>: of ' + n(off.length) + ' operating offshore farms, ' + n(unk.length) + ' have no checked type yet (' + top.join(sep) + ') and show “type unknown”; among farms with a known type, ' + n(noH.length) + ' still have no quotable hub height.');
    }
    if (!LITE && PORTS.length) {
      const offC = {}; op.filter(f => f.type !== 'onshore').forEach(f => { offC[f.iso] = (offC[f.iso] || 0) + (f.mw || 0); });
      const hasP = new Set(PORTS.map(p => p.iso)), miss = Object.keys(offC).filter(k => offC[k] >= 500 && !hasP.has(k)).sort((a, b) => offC[b] - offC[a]).map(cn);
      open.push(zh ? '<b>港口</b>：只收錄有出處的港口（' + n(PORTS.length) + ' 座），還沒收齊' + (miss.length ? '；離岸容量 0.5 GW 以上但還沒有收錄任何港口的國家：' + miss.join(sep) : '') + '。'
                   : '<b>Ports</b>: only ports with sources are listed (' + n(PORTS.length) + '), and the list is incomplete' + (miss.length ? '; countries with 0.5 GW or more offshore but no port listed yet: ' + miss.join(sep) : '') + '.');
    }
  }
  est.push(zh ? '<b>估計值</b>：風場卡片的「估計年發電量」用該國平均容量因數推算，不是實測（實測年發電量只有美國、台電自有風場、丹麥與澳洲）；「台灣・即時取樣」是取樣估計；時間軸的「最新可得」有些國家是「前一年底＋今年增量」的估計，其他國家沿用前一年底；1980–1999 年多數國家的容量是估計值。'
              : '<b>Estimates</b>: the “estimated yearly output” on farm cards uses the country’s average capacity factor and is not measured (measured output exists only for the US, Taipower-owned farms, Denmark and Australia); “Taiwan · live samples” are estimates from samples; in the timeline’s “latest available” year some countries are “previous year-end + this year’s growth” estimates and the rest carry the previous year-end; most countries’ 1980–1999 capacities are estimates.');
  est.push(zh ? '<b>風機位置</b>：近景裡的風機，有 USWTDB（美國）、MaStR（德國）、能源署登記檔（丹麥）或 OpenStreetMap 資料的才是實際機位，其餘依機組數示意排列；規劃中專案的狀態與時程變動快，座標多為概略位置。'
              : '<b>Turbine positions</b>: in the close-up, turbines are at their real positions only where USWTDB (US), MaStR (Germany), the Energy Agency\'s register (Denmark) or OpenStreetMap has them; elsewhere they are laid out schematically from the unit count. Pipeline projects change status and timing often, and most of their locations are approximate.');
  if (EVENTS.length) {
    const unl = EVENTS.filter(e => !(e.farms || []).length).length;
    open.push(zh ? '<b>事件</b>：' + n(EVENTS.length) + ' 筆中有 ' + n(unl) + ' 筆還沒對到風場（風場不在資料裡，或報導沒寫風場名）；部分事故的原因與傷亡還在等官方調查，卡片只寫已確認的部分。'
                 : '<b>Events</b>: ' + n(unl) + ' of ' + n(EVENTS.length) + ' are not yet linked to a farm (the farm is not in the data or the reports do not name it); for some incidents the cause and casualties still await official findings, and cards state only what is confirmed.');
  }
  if (PHOTOS && PHOTOS.farms) open.push(zh ? '<b>照片</b>：只有 ' + n(Object.keys(PHOTOS.farms).length) + ' 座風場有人工核對過的自由授權照片；許多重要風場（例如大彰化、Hornsea）還沒有可用的照片。'
                                         : '<b>Photos</b>: only ' + n(Object.keys(PHOTOS.farms).length) + ' farms have a hand-checked free-licence photo; many major farms (Greater Changhua and Hornsea, for example) have none yet.');
  else if (!LITE) open.push(zh ? '<b>照片</b>：只有少數風場有人工核對過的自由授權照片；許多重要風場（例如大彰化、Hornsea）還沒有可用的照片。'
                              : '<b>Photos</b>: only a few farms have a hand-checked free-licence photo; many major farms (Greater Changhua and Hornsea, for example) have none yet.');
  const gh = 'https://github.com/dofliu/windfarmTaiwan/blob/main/docs/', sfx = zh ? '' : '.en';
  const links = zh ? '逐筆修正與理由見<a href="' + gh + 'data-cleanup.md" target="_blank" rel="noopener">資料清理紀錄</a>，各國逐場覆蓋見<a href="' + gh + 'data-coverage.md" target="_blank" rel="noopener">資料涵蓋報告</a>，離岸風場逐場見<a href="' + gh + 'foundations.md" target="_blank" rel="noopener">水下基礎清單</a>。'
                   : 'Each correction and its reason is in the <a href="' + gh + 'data-cleanup' + sfx + '.md" target="_blank" rel="noopener">clean-up log</a>, farm-level coverage by country in the <a href="' + gh + 'data-coverage' + sfx + '.md" target="_blank" rel="noopener">coverage report</a>, and offshore farms one by one in the <a href="' + gh + 'foundations' + sfx + '.md" target="_blank" rel="noopener">foundation list</a>.';
  return '<div class="glim"><h4>' + (zh ? '資料的限制與未確認事項（請先讀）' : 'Limits of the data and open questions (please read first)') + '</h4>' +
    '<p>' + (zh ? '本站整合 GEM、IRENA、各國官方登錄與開放資料，並持續逐筆查證，但資料<b>並非完全準確</b>：有些位置、年份與數值是代用或估計的，有些還沒查證。請以原始出處為準；發現錯誤，請用風場卡片的「回報資料錯誤」。下列數字依目前載入的資料即時計算。'
                : 'This site combines GEM, IRENA, national registers and open data and keeps checking them record by record, but the data is <b>not fully accurate</b>: some locations, years and values are placeholders or estimates, and some are not yet checked. Rely on the original sources; if you find an error, use “Report a data error” on the farm card. The counts below are computed from the data now loaded.') + '</p>' +
    '<h4>' + (zh ? '代用與估計的部分' : 'Placeholders and estimates') + '</h4><ul><li>' + est.join('</li><li>') + '</li></ul>' +
    (open.length ? '<h4>' + (zh ? '還沒查證或還沒收齊' : 'Not yet checked or not yet complete') + '</h4><ul><li>' + open.join('</li><li>') + '</li></ul>' : '') +
    '<p class="gnote">' + links + '</p></div>';
}

function showSources() {
  if (!GEN) {                                                       // 發電量資料（筆數、丹麥能源署的取用月份）還沒載入：載入後若視窗仍開著就重畫
    needGen();
    if (genP) genP.then(() => { if (GEN && $('g-modal').classList.contains('show') && $('g-modalBody').querySelector('.gsrcs')) showSources(); });
  }
  const src = D.sources, n = D.notes;
  const li = arr => (arr || []).map(s => '<li>' + (/^https?:/.test(s) ? '<a href="' + esc(s.split(' ')[0]) + '" target="_blank" rel="noopener">' + esc(s) + '</a>' : esc(s)) + '</li>').join('');
  const zh = lang === 'zh';
  $('g-modal').querySelector('.box').classList.remove('wide');
  $('g-modalBody').innerHTML = '<h2 class="gsrcs">' + T('srcTitle') + '</h2>' + dataLimits(zh) +
    (zh ? '<p>地圖顯示各國<b>年底累計裝置容量</b>（MW），陸域與離岸分開統計，離岸含潮間帶／近岸（GWEC 口徑）。國家層級的風機高度以容量的 0.4 次方縮放；選擇單一國家或放大時改以風場為單位，每座風場以一支風機代表；點選某座風場時，才依它的機組數量與間距畫出全部風機（機組位置為示意排列，非實際座標）。虛線環為規劃中專案（越亮越接近完工；「規劃」分頁有逐案清單與 GEM 2026-02 各國總量，點選專案時以半透明風機顯示預定配置）。台灣與日本的國家數字採官方統計（能源署、JWPA），兩國風場另經逐場稽核。1980–1999 年多數國家的逐年數字為估計值，僅供趨勢觀察。風場照片優先用人工核對過的 Wikimedia Commons 照片（tools/farm_photos.py，逐張看過、出自該風場的 Commons 分類，卡片寫出作者與授權）；沒有的話才用維基百科條目圖片，而且要在 Commons 上屬於風電相關分類才顯示。簡介於瀏覽時即時查詢維基百科，離線時照片與簡介都不會顯示。</p>'
        : '<p>The map shows <b>year-end cumulative installed capacity</b> per country (MW), onshore and offshore separately (offshore includes intertidal/nearshore, GWEC convention). Country turbine height scales with capacity^0.4; with a country selected or when zoomed in the map switches to individual farms, each shown as a single turbine; clicking a farm draws all of its turbines from its unit count and spacing (schematic layout). Dashed rings are pipeline projects (brighter = closer to completion; the Pipeline tab lists them with GEM’s February 2026 country totals, and clicking a project shows its planned layout as translucent turbines). Taiwan’s and Japan’s national figures come from official statistics (Energy Administration, JWPA), and their farms were audited one by one. Most 1980–1999 country series are estimates. Farm photos come first from hand-checked Wikimedia Commons photos (tools/farm_photos.py: each looked at, taken from the farm\'s own Commons category, with author and licence on the card); otherwise a Wikipedia article image is used only if Commons files it under a wind-power category. Summaries are looked up live from Wikipedia; offline, neither is shown.</p>') +
    dataStats(zh) +
    '<h4>' + (zh ? '本站修正' : 'Corrections by this site') + '</h4><ul>' + li((D.meta && D.meta.edits) || []) +
    '<li>' + (zh ? '2026 年 9 月逐筆查證：刪除重複、從未建成或查無此場的風場紀錄，修正座標、容量、年份、分期或狀態；共用省或國家中心代用座標的風場在地圖上示意排開（卡片註明「位置示意」）。逐筆理由見'
      : 'Checked record by record in Sep 2026: duplicate, never-built or non-existent farm records were removed and locations, capacities, years, phases or statuses fixed; farms sharing a province or country centre as a placeholder are fanned out on the map (their cards say the position is schematic). Every record is in the') +
    ' <a href="https://github.com/dofliu/windfarmTaiwan/blob/main/docs/data-cleanup' + (zh ? '' : '.en') + '.md" target="_blank" rel="noopener">' + (zh ? '資料清理紀錄' : 'clean-up log') + '</a>' + (zh ? '。' : '.') + '</li><li>' + (zh ? '國界改以 Natural Earth 1:50m 重建（原資料缺澳洲本土；克里米亞依聯合國大會第 68/262 號決議劃歸烏克蘭）；風場與 GEM 全球風電追蹤（2025-02，CC BY 4.0）合併並加入規劃中專案；GEM 同一場址相距 25 km 以上的分期分開標示，3 筆明顯的座標錯誤已修正。' : 'Borders rebuilt from Natural Earth 1:50m (the original lacked mainland Australia; Crimea shown as part of Ukraine per UN GA resolution 68/262); farms merged with the GEM Global Wind Power Tracker (Feb 2025, CC BY 4.0), adding pipeline projects; GEM phases more than 25 km apart are shown separately and three obvious coordinate errors were corrected.') + '</li></ul>' +
    '<h4>' + (zh ? '總容量 2000–2025' : 'Total capacity 2000–2025') + '</h4><ul><li>Our World in Data — Installed wind energy capacity (IRENA Renewable Capacity Statistics): <a href="https://ourworldindata.org/grapher/cumulative-installed-wind-energy-capacity-gigawatts" target="_blank" rel="noopener">ourworldindata.org</a></li></ul>' +
    '<h4>' + (zh ? '離岸容量 1991–2025' : 'Offshore capacity 1991–2025') + '</h4><ul>' + li(src.offshore) + '</ul>' +
    (LT ? '<h4>' + LT.year + (zh ? ' 年（最新可得）' : ' (latest available)') + '</h4><ul>' + C.filter(c => c.lt).map(c => '<li>' + esc(cname(c)) + (zh ? '（截至 ' : ' (as of ') + esc(c.lt.asof) + (zh ? '）：' : '): ') + '<a href="' + esc(c.lt.url) + '" target="_blank" rel="noopener">' + esc(c.lt.src[zh ? 0 : 1]) + '</a>' + (c.lt.est ? esc(zh ? '；本站 ' + DATA_Y + ' 年底數字＋該來源今年的增量（估計）' : '; the site\'s end-' + DATA_Y + ' figure + this source\'s growth this year (estimate)') : '') + '</li>').join('') +
      '<li>' + esc(zh ? '其他國家沿用 ' + DATA_Y + ' 年底數字（長條圖以斜線標示）。數字與出處寫在 tools/latest_wind.py。' : 'Other countries carry their end-' + DATA_Y + ' figure (hatched bars). Figures and sources are in tools/latest_wind.py.') + '</li></ul>' : '') +
    '<h4>' + (zh ? '風場卡片的實際年發電量' : 'Actual yearly output on farm cards') + '</h4><ul><li><a href="https://www.eia.gov/electricity/data/eia923/" target="_blank" rel="noopener">U.S. Energy Information Administration, Form EIA-923</a>' + (zh ? '（各電廠逐月淨發電量，公有領域）：依 USWTDB 每部風機的 EIA 電廠代碼接到本站的美國風場；電廠跨好幾座風場的不用，只列所有機組全年運轉的年份；容量因數以 EIA-860M 登記的裝置容量計，USWTDB 與 EIA 的容量相差 10% 以上（風場與電廠對不乾淨）的不用（tools/build_generation.py）。' : ' (monthly net generation by plant, public domain): linked to the site\'s US farms through the EIA plant code USWTDB gives each turbine; plants spread over several farms are left out, only years with every turbine in service all year are shown; the capacity factor uses the nameplate capacity in EIA-860M, and farms whose USWTDB and EIA capacities differ by 10% or more (farm and plant do not line up cleanly) are left out (tools/build_generation.py).') + '</li><li><a href="https://data.gov.tw/dataset/17140" target="_blank" rel="noopener">' + (zh ? '台灣電力公司「自建之各類再生能源發電量」' : 'Taiwan Power Company, generation of its own renewable stations') + '</a>' + (zh ? '（政府資料開放平臺 17140，各發電站逐月淨發電量，政府資料開放授權條款）：只有台電自有的風場；台電公布的裝置容量要與本站紀錄相差 15% 以內才用，只列 12 個月都有數字的年份。民營風場沒有逐場的官方發電量，仍顯示估計值。' : ' (data.gov.tw 17140, monthly net generation by station, Open Government Data License): Taipower-owned farms only, used when Taipower\'s stated capacity is within 15% of the site\'s record, full years only. Private farms have no official per-farm figures and keep the estimate.') + '</li>' +
      '<li><a href="https://ens.dk/analyser-og-statistik/data-oversigt-over-energisektoren" target="_blank" rel="noopener">Energistyrelsen, Stamdataregister for vindkraftanlæg</a>' + (zh
        ? '（丹麥能源署的風機登記檔 Vinddata 與 Parkproduktion' + (dkGot() ? '，' + dkGot() + '取用' : '') + '，依能源署的<a href="' + DK_TERMS + '" target="_blank" rel="noopener">資料使用條款</a>標示出處）：每部風機的容量、葉輪、輪轂、機型、座標與逐月計量發電量（約每 2 個月更新）；只有公司持有的風機有公布發電量（個人、獨資與合夥持有的沒有）。整場一起計量的風場與單獨計量的風機依位置歸到本站丹麥風場（陸域 3 km、離岸 12 km 內，併網年不早於風場商轉年的前一年），容量與本站紀錄相差 15% 以內才用；單獨計量的風機另列「丹麥・單部風機」。只列全年運轉、容量因數 5–65% 的年份（tools/dk_output.py）。'
        : ' (the Danish Energy Agency\'s turbine register, Vinddata and Parkproduktion' + (dkGot() ? ', retrieved ' + dkGot() : '') + ', credited under the agency\'s <a href="' + DK_TERMS + '" target="_blank" rel="noopener">terms of use</a>): capacity, rotor, hub height, model, position and monthly metered production of every turbine (updated about every 2 months); production is published for company-owned turbines only (not for private persons, sole proprietors or partnerships). Farms metered as a whole and individually metered turbines are matched to the site\'s Danish farms by location (within 3 km onshore or 12 km offshore, connected no earlier than the year before the farm\'s start), and used when the capacity is within 15% of the site\'s record; individually metered turbines are also listed under "Denmark · single turbines". Full years with a capacity factor of 5–65% only (tools/dk_output.py).') + '</li><li><a href="https://nemweb.com.au/Data_Archive/Wholesale_Electricity/MMSDM/" target="_blank" rel="noopener">AEMO, MMS Data Model</a>' + (zh
        ? '（月檔 DISPATCH_UNIT_SCADA：每個機組每 5 分鐘的 SCADA 實測出力；DUDETAIL：登記容量。資料來源：Australian Energy Market Operator（AEMO），依 <a href="' + AU_TERMS + '" target="_blank" rel="noopener">AEMO 版權許可</a>標示）：只有東部電網（NEM）。出力乘以 5 分鐘加總成年發電量，經機組與風場的對照（與即時出力相同）接到本站澳洲風場；一個機組涵蓋好幾座風場的不用，AEMO 登記容量與本站紀錄相差 15% 以內才用。新風場常分段併網，只列前一年 1 月時已在發電、當年登記容量沒變、5 分鐘資料 98% 以上、容量因數 5–65% 的年份；實測值含限電與負電價時的自主降載（tools/au_output.py）。'
        : ' (monthly DISPATCH_UNIT_SCADA, the 5-minute SCADA output of every unit, and DUDETAIL, registered capacity; source: Australian Energy Market Operator (AEMO), credited under <a href="' + AU_TERMS + '" target="_blank" rel="noopener">AEMO\'s copyright permissions</a>): eastern grid (NEM) only. Output × 5 minutes is summed into yearly output and linked to the site\'s Australian farms through the same unit mapping as the live output; units covering several farms are left out, and farms are used when AEMO\'s registered capacity is within 15% of the site\'s record. New farms often connect in stages, so only years in which the farm was already generating in January of the year before, kept its registered capacity, has 98% of the 5-minute data and a capacity factor of 5–65% are shown; measured output includes curtailment and self-curtailment at negative prices (tools/au_output.py).') + '</li><li><a href="https://bmrs.elexon.co.uk/actual-generation-output-per-generation-unit" target="_blank" rel="noopener">Elexon BMRS, B1610</a>' + (zh
        ? '（Actual Generation Output Per Generation Unit：每個發電單元（BM Unit）每半小時的實際計量電量；' + esc(gbCredit()) + '，依 <a href="' + GB_TERMS + '" target="_blank" rel="noopener">BMRS 資料授權</a>標示）：只有大不列顛、而且在 Elexon 登記了自己的發電單元的風場；發電單元與本站風場的對照表逐筆寫在建置程式裡（登記名稱認得出是哪一座的才列）。Elexon 登記的「發電容量」是申報的結算參數、不是裝置容量，所以容量因數以本站紀錄的裝置容量計，並用計量資料檢查：每月半小時出力的第 99 百分位，一年裡最高的月份要達到本站容量的 90%–105%，前一年也要達到 90%；另要求商轉年早於當年、半小時資料 98% 以上、容量因數 5–65%。實測值含限電（tools/gb_output.py）。'
        : ' (Actual Generation Output Per Generation Unit, the metered volume of every generation unit (BM Unit) per half hour; ' + esc(gbCredit()) + ', credited under the <a href="' + GB_TERMS + '" target="_blank" rel="noopener">BMRS Data Licence</a>): Great Britain only, and only farms with generation units of their own in Elexon\'s register; the table linking units to the site\'s farms is written out row by row in the build tool (only units whose registered names identify the farm). Elexon\'s registered "generation capacity" is a declared settlement parameter, not an installed capacity, so the capacity factor uses the installed capacity in the site\'s record and the metered data must agree with it: the 99th percentile of each month\'s half-hourly output, in the best month of the year, has to reach 90–105% of the site capacity, and 90% in the year before; the start year must be earlier than the year, with 98% of the half-hours present and a capacity factor of 5–65%. Measured output includes curtailment (tools/gb_output.py).') + '</li><li>' +
      (zh ? '台灣即時取樣（發電表現「台灣・即時取樣」與風場卡片）：抓取程式約每 30 分鐘（2026-10-22 以前約每 2 小時）記下台電即時資料（資料集 8931）各併網點的瞬間出力，累積成 data/archive/farm_daily.json（2026-06 起，含民營風場；tools/build_farm_daily.py 可從 git 歷史回補）。平均出力是取樣平均，容量因數只計已列裝置容量的時段；是取樣估計，不是官方發電量。以 2026 年 7 月比對，台電自有 7 座風場與官方月發電量相差 0–2 個百分點。'
        : 'Taiwan live samples (the Output dialog\'s "Taiwan · live samples" and farm cards): the scraper records the instantaneous output of every grid unit in Taipower\'s live data (dataset 8931) about every 30 minutes (about every 2 hours before 22 Oct 2026) into data/archive/farm_daily.json (from June 2026, private farms included; tools/build_farm_daily.py backfills it from the git history). Average output is the mean of the samples and the capacity factor counts only times with a listed capacity: an estimate from samples, not official generation. Against July 2026, Taipower\'s 7 own farms are within 0–2 percentage points of the official monthly generation.') + '</li></ul>' +
    '<h4>' + (zh ? '風機廠牌與業主' : 'Turbine makers and owners') + '</h4><ul><li>' + (zh ? '廠牌：美國 USWTDB（公有領域）、德國 MaStR 與本站風場紀錄的機型欄（不用 OpenStreetMap），品牌依沿革歸併成目前的公司；只涵蓋已知廠牌的容量，不是年度市占統計。' : 'Makers: the US USWTDB (public domain), Germany\'s MaStR and the turbine field of the site\'s farm records (OpenStreetMap is not used), brands folded into today\'s companies; known makers only, not an annual market-share statistic.') + '</li>' +
    '<li>' + (zh ? '業主：' : 'Owners: ') + '<a href="https://globalenergymonitor.org/projects/global-wind-power-tracker/" target="_blank" rel="noopener">Global Energy Monitor, Global Wind Power Tracker</a> ' + (zh ? '2026-02 版（CC BY 4.0）營運中機組的業主，依持股比例分配容量。' : 'February 2026 release (CC BY 4.0), owners of operating units with capacity split by stake.') + '</li></ul>' +
    '<h4>' + (zh ? '各國指標與國家比較' : 'Country indicators and comparison') + '</h4><ul><li><a href="https://ember-energy.org/data/yearly-electricity-data/" target="_blank" rel="noopener">Ember, Yearly Electricity Data</a> (CC BY 4.0)' + (zh ? '：風電占發電比例、風電發電量與全國平均容量因數（發電量 ÷ 前後兩年年底容量的平均 × 當年時數；含限電與新機組的部分年份，只適合粗略比較）' : ': wind share of generation, wind generation and the national average capacity factor (generation ÷ the mean of the two year-end capacities × hours in the year; curtailment and partial years included, for rough comparison only)') + (IND && IND.meta && IND.meta.retrieved ? (zh ? '，' + IND.meta.retrieved + ' 取用' : ', retrieved ' + IND.meta.retrieved) : '') + (zh ? '。' : '.') + '</li>' +
    '<li><a href="https://ourworldindata.org/grapher/population" target="_blank" rel="noopener">Our World in Data, Population</a> (CC BY 4.0' + (zh ? '，依聯合國《世界人口展望》等整理）：人均容量＝本站年底容量 ÷ 當年人口' : ', based on UN World Population Prospects and others): per-capita capacity = the site\'s year-end capacity ÷ the population of the year') + (IND && IND.meta && IND.meta.population ? (zh ? '，人口到 ' + IND.meta.population.last_year + ' 年、之後沿用' : ', population to ' + IND.meta.population.last_year + ' and carried forward') : '') + (zh ? '。當年新增為本站年底累計的逐年差。' : '. Capacity added this year is the year-on-year difference of the site\'s year-end totals.') + '</li></ul>' +
    '<h4>' + (zh ? '風場卡片的估計年發電量' : 'Estimated yearly output on farm cards') + '</h4><ul><li>' + (zh ? '容量 × 該國 2023–2025 年風電平均容量因數，取自 ' : 'Capacity × the country\'s 2023–2025 average wind capacity factor, from ') + '<a href="https://ember-energy.org/data/yearly-electricity-data/" target="_blank" rel="noopener">Ember, Yearly Electricity Data</a> (CC BY 4.0)' + (zh ? '；是估計，不是實測。' : '; an estimate, not a measurement.') + '</li></ul>' +
    '<h4>' + (zh ? '其他國家的風機位置' : 'Turbine positions in other countries') + '</h4><ul><li><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap ' + (zh ? '貢獻者' : 'contributors') + '</a>' + (zh ? '，開放資料庫授權（ODbL）；由 tools/build_turbines_osm.py 依 OSM 的風場範圍（名稱、容量）或空間群聚（單機容量要合理）對到本站的風場，衍生的 data/global/turbines_osm.json 同樣以 ODbL 分享。' : ', Open Database License (ODbL); matched to the site\'s farms by OSM wind-plant areas (name, capacity) or by spatial groups (plausible unit size) in tools/build_turbines_osm.py; the derived data/global/turbines_osm.json is likewise shared under the ODbL.') + '</li></ul>' +
    '<h4>' + (zh ? '丹麥的風機位置' : 'Danish turbine positions') + '</h4><ul><li><a href="https://ens.dk/analyser-og-statistik/data-oversigt-over-energisektoren" target="_blank" rel="noopener">Energistyrelsen, Stamdataregister for vindkraftanlæg (Vinddata)</a>' + (zh ? '，丹麥能源署資料使用條款（須標示能源署、資料集與取用時間）：每部風機的座標、容量、機型、輪轂高度與葉輪直徑。由 tools/build_turbines_dk.py 依位置（海域 12 km、陸域 3 km 內）與容量（±15%）對到本站的丹麥風場，近景與實景視角改畫實際機位；對不到的仍用 OpenStreetMap。取用月份寫在資料檔的 meta。' : ', under the Danish Energy Agency\'s data terms (credit the agency, the dataset and the retrieval date): every turbine\'s position, rating, model, hub height and rotor diameter. tools/build_turbines_dk.py matches them to the site\'s Danish farms by position (within 12 km at sea, 3 km on land) and capacity (±15%), and the close-up and sea-level view then use the real positions; unmatched farms keep OpenStreetMap. The retrieval month is in the file\'s meta.') + '</li></ul>' +
    '<h4>' + (zh ? '德國的風場與風機' : 'German farms and turbines') + '</h4><ul><li><a href="https://www.marktstammdatenregister.de/MaStR/Datendownload" target="_blank" rel="noopener">© Bundesnetzagentur | Marktstammdatenregister (MaStR)</a>' + (zh ? '，Datenlizenz Deutschland – Namensnennung – Version 2.0：每部營運中風機的座標、機型、輪轂高度、葉輪直徑與商轉日。依風場名稱與位置分群後，對到本站已有的德國風場（近景改畫實際機位），其餘 1 MW 以上、附近沒有可能相同之本站紀錄的陸域風場加進風場層（tools/build_mastr.py）。' : ', Data licence Germany – attribution – version 2.0: position, model, hub height, rotor diameter and commissioning date of every operating turbine. Grouped by wind-farm name and location, matched to the site\'s German farms (whose close-ups now use the real positions); onshore groups of 1 MW or more with no possibly identical site record nearby are added to the farm layer (tools/build_mastr.py).') + '</li></ul>' +
    '<h4>' + (zh ? '美國每部風機的位置與規格' : 'US turbine positions and specs') + '</h4><ul><li><a href="https://energy.usgs.gov/uswtdb/" target="_blank" rel="noopener">U.S. Wind Turbine Database (USWTDB)</a>' + (zh ? '，美國地質調查所、勞倫斯柏克萊國家實驗室與美國潔淨電力協會，公有領域；由 tools/build_turbines.py 依名稱、距離與容量（±15%）對到本站的風場，對不上的維持推算的排列。' : ', USGS, Lawrence Berkeley National Laboratory and American Clean Power Association, public domain; matched to the site\'s farms by name, distance and capacity (±15%) in tools/build_turbines.py; unmatched farms keep the estimated layout.') + '</li></ul>' +
    '<h4>' + (zh ? '1980–1999 早期資料' : 'Early data 1980–1999') + '</h4><ul>' + li(src.early) + '</ul>' +
    '<h4>' + (zh ? '風場層級資料' : 'Farm-level data') + '</h4><ul><li>Global Energy Monitor, Global Wind Power Tracker, February 2026 release (CC BY 4.0): <a href="https://globalenergymonitor.org/projects/global-wind-power-tracker/" target="_blank" rel="noopener">globalenergymonitor.org</a></li>' + li(src.farms) + '<li>' + (zh ? '代用座標的風場：依 GEM 專案頁的鄉鎮或縣名稱，取 Wikidata（CC0）該地項目的座標當概略位置（以 OpenStreetMap Nominatim 查索引，不含 OSM 資料），清單見 GitHub 的 docs/data-locations.md。' : 'Farms on placeholder points: the township or county named on the GEM project page is placed at the coordinate of its Wikidata item (CC0), looked up through OpenStreetMap Nominatim (no OSM data included); listed in docs/data-locations.md on GitHub.') + '</li></ul>' +
    (LITE ? '' : '<h4>' + (zh ? '離岸風電港口' : 'Offshore wind ports') + '</h4><ul><li>' + (zh ? '2026 年 9 月人工整理：港務機關、政府、開發商與製造商的公告，以及產業新聞（offshoreWIND.biz、Recharge 等）；每個港口的卡片列出出處，「服務過的風場」只列有出處佐證的。地圖上的港口跟著時間軸出現：從啟用年份，或它服務過的風場最早在地圖上出現的時候起（取較早的）；開發中與年份不詳的在最新年份才出現（選到的港口一律顯示）。' : 'Compiled by hand in Sep 2026 from port authorities, governments, developer and manufacturer announcements and trade press (offshoreWIND.biz, Recharge and others); each port card lists its sources, and “wind farms served” only lists farms a source ties to the port. On the map a port appears with the timeline: from its opening year or from when the first farm it served appears on the map, whichever is earlier; ports in development or with no known year appear at the latest year (a selected port always shows).') + '</li><li>' + (zh ? '海上的船（圖層「船隻（示意）」）是示意，不是即時船位，也不代表真的有哪艘船在哪裡作業：興建中的離岸風場畫施工船（固定式為自升式安裝船，浮動式為拖船），有出處把該場列在組裝出港港口時另有運輸駁船往返；營運中的風場畫 CTV，往返本站列該場為服務過風場的運維港（航線中段穿過陸地或沒有登錄時改在場內巡航），400 MW 以上而運維港遠於 40 km 或不詳的另有一艘 SOV。船的大小放大過，不是實際比例。' : 'The vessels at sea (layer “Vessels (illustrative)”) are illustrative, not live positions, and do not claim that any particular vessel works there: offshore farms under construction get construction vessels (a jack-up installer for fixed-bottom farms, tugs for floating ones), plus a feeder barge to the marshalling port when a source ties the farm to one; operating farms get CTVs shuttling to the O&M port that lists the farm among those it served (cruising inside the farm when none is listed or the straight route would cross land), and farms of 400 MW or more whose O&M port is over 40 km away or unknown also get an SOV. The vessels are enlarged, not to scale.') + '</li></ul>' +
    '<h4>' + (zh ? '水下基礎型式' : 'Foundation types') + '</h4><ul><li>' + (zh ? 'OSPAR Offshore Renewable Energy Developments 2024（CC0，資料時間 2024-01-01）：北海與東北大西洋逐場的基礎型式；逐筆比對本站風場。OSPAR 與建成紀錄不符或沒寫具體型式的（德國每一座、英國 Hornsea One 等），改以德文維基百科或建造新聞為準。歐洲其他風場（波羅的海、地中海、艾瑟爾湖）與 2024 年以後才完工的風場，逐座查開發商、施工廠商、產業新聞或維基百科；全球浮動式風場的細分型式（單柱式、半潛式、駁船式、張力腳）逐座查技術供應商與開發商資料。台灣、日本、韓國、美國逐座查開發商、施工廠商、政府文件或產業新聞（日本港灣內的風場以 NEDO 的支持構造分類為準，「ドルフィン」即高樁承台）。卡片列出每座的出處。中國與越南逐座查開發商、施工廠商、地方政府（含竣工環保驗收報告）或產業新聞，出處原文逐筆核對：2026 年 10 月中國營運中的離岸風場 141 座已查明 106 座（約占容量 77%）、越南 20 座查明 15 座，其餘仍暫列「型式不詳」；逐場清單見 GitHub 的 docs/foundations.md。' : 'OSPAR Offshore Renewable Energy Developments 2024 (CC0, data as of 1 Jan 2024): foundation type per farm for the North Sea and NE Atlantic, matched to this site’s farms one by one. Where OSPAR differs from what was built or gives no specific type (every German farm, the UK’s Hornsea One and a few others), German Wikipedia or construction news is used instead. The rest of Europe (the Baltic, the Mediterranean, the IJsselmeer) and farms finished after 2024 were checked one by one against developers, construction contractors, trade press or Wikipedia, and floating farms worldwide got their sub-type (spar, semi-submersible, barge, tension-leg) from technology providers and developers. Taiwan, Japan, Korea and the USA were checked the same way against developers, contractors, government documents and trade press (farms inside Japanese ports follow NEDO’s classification of support structures, where a “dolphin” is a high-rise pile cap). Each farm card lists its sources. China and Vietnam are checked farm by farm against developers, construction contractors, local governments (including completion environmental acceptance reports) or trade press, with every quoted passage verified: as of October 2026, 106 of China’s 141 operating offshore farms are known (about 77% of the capacity) and 15 of Vietnam’s 20; the rest still show “type unknown”. The farm-by-farm list is docs/foundations.en.md on GitHub.') + '</li></ul>' +
    '<h4>' + (zh ? '重大事件與事故' : 'Major events & incidents') + '</h4><ul><li>' + (zh ? '2026 年 9 月 28 日人工查證的清單（' + (EVENTS.length || 59) + ' 筆）：每筆附主管機關或業主的一手來源（能源署、BSEE、OSHA、METI、韓國氣候能源環境部、AEMO、各業主新聞稿等）；傷亡人數與根因只寫官方已確認的，未確認的留空；照片只記錄頁面網址與權利狀態，本站不轉載。逐筆清單見 GitHub 的 docs/events.md。' : 'A list verified by hand on 28 Sep 2026 (' + (EVENTS.length || 59) + ' events): each with a primary source from a regulator or the owner (Energy Administration, BSEE, OSHA, METI, Korea’s climate and energy ministry, AEMO, owners’ press releases and others); casualties and root causes are recorded only when officially confirmed; photos are recorded as page URLs with their rights status and are not reproduced here. The full list is docs/events.en.md on GitHub.') + '</li></ul>') +
    '<h4>' + (zh ? '備註（離岸）' : 'Notes (offshore)') + '</h4><ul>' + li(n.offshore) + '</ul>' +
    '<h4>' + (zh ? '備註（早期）' : 'Notes (early)') + '</h4><ul>' + li(n.early) + '</ul>' +
    '<h4>' + (zh ? '備註（風場）' : 'Notes (farms)') + '</h4><ul>' + li(n.farms) + '</ul>' +
    '<h4>' + (zh ? '台灣、日本官方統計稽核' : 'Taiwan & Japan official-statistics audit') + '</h4><ul>' + li(src.audit) + li(n.audit) + '</ul>' +
    '<h4>' + (zh ? '規劃中專案' : 'Pipeline projects') + '</h4><ul>' +
      '<li>' + (zh ? '逐案：GEM 全球風電追蹤 2026-02（興建中、前期開發、已宣布）；2026 年 9 月人工整理的 177 個重點專案（' : 'Projects: GEM Global Wind Power Tracker, Feb 2026 (construction, pre-construction, announced); 177 key projects curated in Sep 2026 (') +
      esc(D.pipelineCuratedAsOf || '2026') + (zh ? '），用來更新狀態與預計商轉年，GEM 沒有的才新增；「暫緩」不收錄。' : '), used to update status and expected commissioning year and to add projects GEM lacks; on-hold projects are left out.') + '</li>' +
      (D.pipelineTotals ? '<li>' + (zh ? '各國總量：' : 'Country totals: ') + esc(D.pipelineTotals.source) + ' · ' + esc(D.pipelineTotals.release) + ' — <a href="' + esc(D.pipelineTotals.url) + '" target="_blank" rel="noopener">globalenergymonitor.org</a></li>' : '') +
      '<li>' + (zh ? '日本另補 NEDO 各縣風場清單（1 MW 以上，至 2018 年 3 月）與 windfarm.work／營運商資料中 GEM 未收錄的小型風場，並據以修正 GEM 錯置的座標。' : 'Japan adds small farms missing from GEM from the NEDO prefecture lists (≥1 MW, to March 2018) and windfarm.work / operator pages, which were also used to correct misplaced GEM coordinates.') + '</li></ul>' +
    (LITE ? '' : '<h4>' + (zh ? '即時出力' : 'Live output') + '</h4><ul>' +
      '<li>' + (zh ? '台灣：台電「各機組發電量即時資訊」（政府資料開放平臺資料集 8931）。' : 'Taiwan: Taipower real-time generation by unit (government open data, dataset 8931).') + '</li>' +
      '<li>' + (zh ? '澳洲東部電網：AEMO NEMWeb Dispatch_SCADA（每 5 分鐘）。資料來源：Australian Energy Market Operator (AEMO)。' : 'Australia NEM: AEMO NEMWeb Dispatch_SCADA (every 5 minutes). Source: Australian Energy Market Operator (AEMO).') + '</li>' +
      '<li>' + (zh ? '亞伯達：AESO Current Supply Demand 報表（約 1 分鐘）。© 2026 THE INDEPENDENT SYSTEM OPERATOR ("ISO"). All rights reserved；非商業與教育用途，數值未修改。' : 'Alberta: AESO Current Supply Demand report (about 1 minute). © 2026 THE INDEPENDENT SYSTEM OPERATOR ("ISO"). All rights reserved; non-commercial, educational use, values unmodified.') + '</li>' +
      '<li>' + (zh ? '安大略：IESO Generators Output and Capability 報表（每小時）。' : 'Ontario: IESO Generators Output and Capability report (hourly). ') + 'Copyright © 2004-2022 Independent Electricity System Operator, all rights reserved. This information is subject to the Terms of Use set out in the IESO\'s website (www.ieso.ca).</li>' +
      '<li>' + (zh ? '機組與風場的對照以 AEMO 登錄清單與 IESO「Transmission-Connected Generation」人工核對；對不到的機組只計入電網總量。綠色外圈只在時間軸位於最新年份時顯示。' : 'Units are matched to farms using AEMO’s registration list and IESO’s “Transmission-Connected Generation” page, checked by hand; unmatched units only count toward the grid total. Green rings only show when the timeline is at the latest year.') + '</li>' +
      '<li>' + (zh ? '全國或電網的風電總量（國家概況與全球概況的「此刻」；只有總量，沒有逐場資料，48 小時趨勢是本站算的每小時平均）：' : 'National or grid wind totals (the “now” box in country and world profiles; totals only, nothing per farm; the 48-hour trend is hourly means computed by this site):') + '<ul>' +
        '<li>' + (zh ? '大不列顛：Elexon BMRS「Generation by fuel type」（FUELINST，每 5 分鐘）。只含電網營運計量的風電，大部分接在配電網的風機不在其中。' : 'Great Britain: Elexon BMRS “Generation by fuel type” (FUELINST, every 5 minutes). Only wind metered by the grid operator; most turbines on the distribution network are not in it. ') +
          'Contains BMRS data © Elexon Limited copyright and database right ' + new Date().getFullYear() + (zh ? '；依 ' : '; under the ') + '<a href="https://www.elexon.co.uk/bsc/data/balancing-mechanism-reporting-agent/copyright-licence-bmrs-data/" target="_blank" rel="noopener">' + (zh ? 'BMRS 資料授權' : 'BMRS data licence') + '</a>' + (zh ? '。' : '.') + '</li>' +
        '<li>' + (zh ? '德國：Bundesnetzagentur | SMARD.de，陸域與離岸每 15 分鐘的發電量（' : 'Germany: Bundesnetzagentur | SMARD.de, onshore and offshore generation every 15 minutes (') + '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>' + (zh ? '）；本站換算成平均功率並相加。' : '); converted to average power and summed by this site.') + '</li>' +
        '<li>' + (zh ? '法國：RTE éCO2mix 全國即時資料，經 ODRÉ（Open Data Réseaux Énergies）取得，' : 'France: RTE éCO2mix national real-time data via ODRÉ (Open Data Réseaux Énergies), ') + '<a href="https://www.etalab.gouv.fr/licence-ouverte-open-licence/" target="_blank" rel="noopener">Licence Ouverte v2.0</a>' + (zh ? '；每 15 分鐘，含陸域與離岸。' : '; every 15 minutes, onshore and offshore.') + '</li>' +
        '<li>' + (zh ? '丹麥：Energinet（www.energidataservice.dk）「PowerSystemRightNow」，每分鐘的陸域與離岸風電（' : 'Denmark: Energinet (www.energidataservice.dk) “PowerSystemRightNow”, onshore and offshore wind every minute (') + '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>' + (zh ? '）。' : ').') + '</li>' +
        '<li>' + (zh ? '美國德州：ERCOT「Fuel Mix」儀表板（每 5 分鐘，附當月風電容量）。Source: Electric Reliability Council of Texas (ERCOT)。' : 'Texas: ERCOT “Fuel Mix” dashboard (every 5 minutes, with the month’s wind capacity). Source: Electric Reliability Council of Texas (ERCOT).') + '</li>' +
        '<li>' + (zh ? '美國加州：California ISO「Today’s Outlook」各燃料出力（每 5 分鐘）。Source: California ISO。' : 'California: California ISO “Today’s Outlook” supply by fuel (every 5 minutes). Source: California ISO.') + '</li>' +
        '<li>' + (zh ? '比利時：Elia 開放資料 ods086（近即時）與 ods031（歷史），每 15 分鐘「實測並推估到全部容量」的離岸與陸域風電，附監測容量；依 ' : 'Belgium: Elia Open Data ods086 (near real-time) and ods031 (historical), offshore and onshore wind every 15 minutes, “measured & upscaled” to the whole fleet, with the monitored capacity; under the ') +
          '<a href="https://opendata.elia.be/pages/licence/" target="_blank" rel="noopener">' + (zh ? 'Elia 開放資料授權' : 'Elia Open Data Licence') + '</a>' + (zh ? '（CC BY 4.0）；本站把各區相加並計算每小時平均。' : ' (CC BY 4.0); regions summed and hourly means computed by this site.') + '</li>' +
        '<li>' + (zh ? '波蘭：PSE 首頁「Mapa KSE」地圖的即時快照（陸域、離岸風電；網頁小工具的資料端點，沒有公開文件），趨勢的較早時段用 PSE 報表 API 次日公布的每 15 分鐘風電總發電量（his-wlk-cal）。依 ' : 'Poland: the live snapshot on PSE’s homepage map “Mapa KSE” (onshore and offshore wind; the widget’s undocumented data endpoint), with earlier hours of the trend from the 15-minute total wind generation PSE’s report API publishes the next day (his-wlk-cal). Under ') +
          '<a href="https://www.pse.pl/bip/ponowne-wykorzystanie-informacji-publicznej" target="_blank" rel="noopener">' + (zh ? 'PSE 公共資訊再利用條件' : 'PSE’s conditions for reusing public-sector information') + '</a>' + (zh ? '：' : ': ') + 'Informacja pozyskana ze strony www.pse.pl, przetworzona w części' + (zh ? '（本站計算每小時平均；取用日期寫在數值旁）。' : ' (hourly means computed by this site; the retrieval date is shown next to the values).') + '</li>' +
        '<li>' + (zh ? '愛爾蘭共和國與北愛爾蘭：EirGrid Smart Grid Dashboard 每 15 分鐘的風電估計（網頁背後的資料端點，沒有公開文件）。Supported by EirGrid Group Data；依 ' : 'Republic of Ireland and Northern Ireland: EirGrid Smart Grid Dashboard wind generation estimates every 15 minutes (the page’s undocumented data endpoint). Supported by EirGrid Group Data; under the ') +
          '<a href="https://www.smartgriddashboard.com/all/open-data-license/" target="_blank" rel="noopener">' + (zh ? 'EirGrid 開放資料授權' : 'EirGrid Open Data Licence') + '</a>' + (zh ? '；本站計算每小時平均。' : '; hourly means computed by this site.') + '</li>' +
        '<li>' + (zh ? '韓國：韓國電力交易所（KPX）「실시간 전력수급현황（발전원별）」每 5 分鐘的瞬時值。KPX 網頁沒有附授權條款；公共資料入口網站把同一數列標示為「이용허락범위 제한 없음」（' : 'Korea: Korea Power Exchange (KPX) real-time supply and demand by source, 5-minute instantaneous values. The KPX page carries no licence of its own; Korea’s public data portal lists the same series as “이용허락범위 제한 없음” (no restriction on use; ') +
          '<a href="https://www.data.go.kr/data/15142651/openapi.do" target="_blank" rel="noopener">data.go.kr 15142651</a>' + (zh ? '）。本站計算每小時平均。' : '). Hourly means computed by this site.') + '</li>' +
        '<li>' + (zh ? '巴西：ONS 網站「Energia Agora」頁背後的資料端點，全國互聯電網（SIN）每分鐘的風電（沒有公開文件，也沒有附授權條款）；同一數列在 ' : 'Brazil: the data endpoint behind the “Energia Agora” page on the ONS website, wind output of the National Interconnected System (SIN) every minute (undocumented, with no licence of its own); the same series is published on the ') +
          '<a href="https://dados.ons.org.br/dataset/balanco-energia-subsistema" target="_blank" rel="noopener">' + (zh ? 'ONS 開放資料入口網站' : 'ONS open-data portal') + '</a>' + (zh ? '以 CC BY 4.0 公布，本站據此使用並標示 ONS；每小時平均由本站計算。' : ' under CC BY 4.0, which the site relies on, crediting ONS; hourly means computed by this site.') + '</li>' +
        '<li>' + (zh ? '日本各電力區域也公開每 30 分鐘的風電實績，但各家網站條款都要求轉載前取得同意（九州另禁止程式自動取得），所以沒有收錄。' : 'Japan’s grid operators also publish 30-minute wind output by area, but every operator’s site terms require consent before republishing (Kyushu also bans automated retrieval), so it is not included.') + '</li></ul></li>' +
      '<li>' + (zh ? '工具列「即時資料」依上列來源替國家上色：涵蓋全國的塗實心青綠，只涵蓋部分地區的塗紫色斜線（大不列顛只有電網營運計量的風電、美國只有德州與加州、澳洲只有東部電網、加拿大只有亞伯達與安大略）；美國、加拿大、澳洲只塗有資料的州或省（Natural Earth 1:50m 州省界線，公有領域，tools/build_live_regions.py；電網範圍與州界、省界不完全相同），法國只塗本土。顏色不表示出力大小。'
        : 'The “Live data” toolbar button colours countries by these sources: solid teal where the data covers the whole country, violet hatching where it covers only part (Great Britain only has wind metered by the grid operator, the US only Texas and California, Australia only the eastern grid, Canada only Alberta and Ontario); in the US, Canada and Australia only the covered states or provinces are coloured (Natural Earth 1:50m state and province borders, public domain, tools/build_live_regions.py; grids do not follow them exactly), and France is coloured on the mainland only. The colours do not show how much is generated.') + '</li></ul>') +
    '<h4>' + (zh ? '海域（工具列「海域」）' : 'Sea zones (toolbar “Sea zones”)') + '</h4><ul><li><a href="https://www.marineregions.org/" target="_blank" rel="noopener">Flanders Marine Institute (VLIZ), Marine Regions: Maritime Boundaries Geodatabase v12 (2023)</a>' +
      (zh ? '（CC BY 4.0）的專屬經濟區界線：不畫基線，依類型分成協議或判決、中線與 200 浬外界、未定或有爭議（虛線）三種，簡化到約 2 km 供地圖顯示（tools/build_offshore_zones.py）。界線不具法律效力，也不代表本站對任何爭議海域的立場；完整資料請到 marineregions.org。'
        : ' (CC BY 4.0), exclusive economic zone boundaries: baselines left out, grouped as agreed or ruled, median lines and 200 NM limits, and unsettled or disputed (dashed), simplified to about 2 km for display (tools/build_offshore_zones.py). The lines have no legal value and imply no position on any disputed area; for the data itself, see marineregions.org.') +
      '</li><li><a href="https://data.gov.tw/dataset/36681" target="_blank" rel="noopener">' + (zh ? '經濟部能源署「台灣離岸風電潛力場址地理資訊」' : 'Energy Administration, Taiwan offshore wind potential sites') + '</a>' +
      (zh ? '（政府資料開放平臺 36681，政府資料開放授權條款）：2015 年公告的 36 處潛力場址，TWD97 座標轉成經緯度；檔案只列頂點，每一處都用公告面積核對：先照檔案順序，不合時試依檔案順序分成兩塊或外框加挖空（新竹縣場址是外框扣掉中間一塊），最後才試重排點位，順序無法唯一確定的不畫。'
        : ' (data.gov.tw 36681, Open Government Data License): the 36 potential sites published in 2015, TWD97 coordinates converted to latitude and longitude; the file lists vertices only, so each site is checked against its published area: file order first, then two rings in file order (two parts, or an outer ring with a hole, as for the Hsinchu County site), and only then a reordering, which must be unique; otherwise the site is not drawn.') + '</li>' + zoneAreaSources(zh) + '</ul>' +
    '<h4>' + (zh ? '底圖與元件' : 'Basemaps & libraries') + '</h4><ul><li>Natural Earth 1:50m Admin-0 & Gray Earth shaded relief (public domain) · NASA Blue Marble Next Generation with topography & bathymetry (public domain) · ' + (zh ? '平均風速：' : 'Wind speed: ') + '<a href="https://globalwindatlas.info/" target="_blank" rel="noopener">Global Wind Atlas 3</a> (DTU Wind Energy / World Bank Group, CC BY 4.0)' + (zh ? '，離地 100 m 年平均風速，取 1/32 縮圖層（約 9 km）依 1 m/s 分級（tools/build_wind_resource.py）' : ', mean wind speed at 100 m, 1/32 overview (about 9 km) binned at 1 m/s (tools/build_wind_resource.py)') + (zh ? '；晨昏線與夜間燈光（預設關閉）：太陽位置依瀏覽器的現在時間計算（近似公式，約 1°），城市燈光是 NASA Earth Observatory 的 Black Marble 2016（Suomi NPP VIIRS，美國政府著作；tools/build_night_lights.py），只是背景，不是風電資料' : '; Day/night and city lights (off by default): the sun position from the browser\'s current time (an approximation good to about 1°), city lights from NASA Earth Observatory\'s Black Marble 2016 (Suomi NPP VIIRS, US Government work; tools/build_night_lights.py), background only, not wind data') + '</li><li>Esri World Imagery (Esri, Vantor, Earthstar Geographics) · Esri World Hillshade (Esri, USGS, NASA et al.) — zoomed-in detail</li><li>' + (zh ? '實景視角的地形高程：' : 'Terrain elevation in the sea-level view: ') + '<a href="https://registry.opendata.aws/terrain-tiles" target="_blank" rel="noopener">Terrain Tiles</a>' + (zh ? '（Mapzen 整理，AWS 開放資料，不需帳號；打開實景視角時由瀏覽器即時取用）。地面的起伏、風機與站點的高度由它而來，海面只鋪在高程讀起來是海（不高於海平面而且平滑，或深於 40 m）、寬 160 m 以上、連到外海的地方；格距約 10–150 m，來源資料可能更粗，載不到時地面是平的。畫面右下角標出這一幅實際用到的來源，完整標示：' : ' (compiled by Mapzen, on AWS Open Data, no account needed; fetched by the browser when the view opens). Ground relief and the heights of turbines and stops come from it, and rippled water is laid only where the elevation reads as sea (not above sea level and smooth, or deeper than 40 m), at least 160 m wide and connected to the open sea; it is sampled every 10–150 m, the source data may be coarser, and the ground stays flat when it cannot be loaded. The corner of the view names the sources actually used; the full credits: ') + 'ArcticDEM terrain data DEM(s) were created from DigitalGlobe, Inc., imagery and funded under National Science Foundation awards 1043681, 1559691, and 1542736; Australia terrain data © Commonwealth of Australia (Geoscience Australia) 2017; Austria terrain data © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich; Canada terrain data contains information licensed under the Open Government Licence – Canada; Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers; Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration; Mexico terrain data source: INEGI, Continental relief, 2016; New Zealand terrain data Copyright 2011 Crown copyright (c) Land Information New Zealand and the New Zealand Government (All rights reserved); Norway terrain data © Kartverket; United Kingdom terrain data © Environment Agency copyright and/or database right 2015. All rights reserved; United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.</li><li>three.js r128 (MIT) · Wikimedia Commons ' + (zh ? '照片（各張作者與授權寫在卡片上，連到原檔案頁）' : 'photos (author and licence of each on the card, linked to the file page)') + ' · Wikipedia (live lookup)</li><li>' + (zh ? '此刻的風：' : 'Wind now: ') + '<a href="https://www.ncei.noaa.gov/products/weather-climate-models/global-forecast" target="_blank" rel="noopener">NOAA/NCEP Global Forecast System (GFS)</a>' + (zh ? '（公有領域）離地 10 m 風場，1° 解析度，取最新一次預報的分析場，排程每 6 小時更新（tools/fetch_gfs_wind.py）；粒子的移動速度是示意，亮度對應風速' : ' (public domain) 10 m wind at 1°, the analysis of the newest cycle, refreshed every 6 hours by a schedule (tools/fetch_gfs_wind.py); particle speed is illustrative, brightness follows wind speed') + '</li></ul>' +
    '<h4>' + (zh ? '開發者與版權' : 'Developer & copyright') + '</h4><p>國立勤益科技大學 智慧自動化工程系 劉瑞弘研究室<br>National Chin-Yi University of Technology, Dept. Intelligent Automation Engineering, Dof Lab by Juihung Liu<br>' +
    (zh ? '網站程式、設計與文字 © 2026 劉瑞弘研究室；各項資料依上列來源的授權使用。' : 'Site code, design and text © 2026 Dof Lab; each dataset is used under the licence of its source listed above.') +
    '<br><a href="https://github.com/dofliu/windfarmTaiwan" target="_blank" rel="noopener">GitHub · dofliu/windfarmTaiwan</a> · <a href="https://github.com/dofliu/windfarmTaiwan/releases/download/standalone/windfarmTaiwan-standalone.html">' + (zh ? '下載單檔版 HTML' : 'Download the single-file HTML') + '</a> · <a href="https://github.com/dofliu/windfarmTaiwan/releases/download/standalone/windfarmTaiwan-globe.html">' + (zh ? '下載全球風電地圖公開版（只有地球儀）' : 'Download the public global wind map (globe only)') + '</a>' +
    '<br>' + (zh ? '網站版本 ' : 'Site version ') + '<a href="' + WW.changelogURL() + '" target="_blank" rel="noopener">v' + WW.VERSION + '</a>' + (zh ? '（點版本號看更新紀錄）' : ' (click for the changelog)') + '</p>';
  $('g-modal').classList.add('show');
  $('g-modalClose').focus();
}

/* ================= 發電表現：實測年發電量與容量因數的排名、同機型比較 =================
   兩種資料，不混在同一張排名裡：
   · 官方年資料：generation.json（美國＝EIA-923，台灣＝台電自有風場，丹麥＝丹麥能源署風機登記檔）；國家平均推估的值不排名。
   · 丹麥單部風機：turbine_output.json（同一登記檔裡單獨計量、公司持有的風機；整場計量的風場只有合計，在 generation.json）。
   · 台灣即時取樣：data/archive/farm_daily.json（抓取程式約每 30 分鐘記下台電各併網點的瞬間出力，含民營風場）。
     是取樣估計、不是官方發電量；以台電併網點為單位（沃一風、沃二風…），所屬風場由 live.js 的 GLOBE_FARM 對到地球儀。
   同機型：整座風場只有一種機型（官方年資料用 build_generation.py 寫的 m 欄；即時取樣取地球儀風場紀錄的機型，
   併網點容量超過風場紀錄 3% 以上時不列機型），而且有兩個以上單位有數字的機型。 */
const OUT_ISO = LITE ? ['TWN', 'USA', 'AUS', 'GBR', 'DNK', 'DKT'] : ['TWN', 'TWS', 'USA', 'AUS', 'GBR', 'DNK', 'DKT'], OUT_VIEWS = ['gen', 'cf', 'model'], OUT_PER = ['30', '90', 'all'];
const AU_TERMS = 'https://www.aemo.com.au/privacy-and-legal-notices/copyright-permissions';   // AEMO 版權許可（須標示 AEMO 與資料來源）
const GB_TERMS = 'https://www.elexon.co.uk/bsc/data/balancing-mechanism-reporting-agent/copyright-licence-bmrs-data/';   // BMRS Data Licence（須標示「Contains BMRS data © Elexon Limited …」）
const gbCredit = () => (GEN && GEN.meta.credit && GEN.meta.credit.GBR) || '';   // 標示文字（含年份）由 tools/gb_output.py 寫進資料檔，不寫死
const DK_TERMS = 'https://dataforsyningen.dk/asset/PDF/rettigheder_vilkaar/Energistyrelsen%20-%20Vilk%C3%A5r%20for%20brug%20af%20data.pdf';   // 丹麥能源署資料使用條款
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fmtYM = ym => { const y = ym.slice(0, 4), m = +ym.slice(5, 7); return lang === 'zh' ? y + ' 年 ' + m + ' 月' : MONTHS_EN[m - 1] + ' ' + y; };
/* 丹麥能源署資料的取用月份（條款要求標示）：由 tools/build_generation.py 依下載檔的時間寫進 generation.json 與 turbine_output.json */
const dkGot = () => { const ym = (GEN && GEN.meta.retrieved && GEN.meta.retrieved.DNK) || (TOUT && TOUT.meta && TOUT.meta.retrieved); return ym ? fmtYM(ym) : ''; };
const OUT = { iso: 'TWN', view: 'cf', year: null, per: '90', desc: true, msort: 'n', q: '', all: false, open: null, hl: null };
const OUT_LIMIT = 50;
/* 三個分析（發電表現、國家比較、廠牌與業主）的容器：桌機預設在側欄的「分析」分頁，按「放大」改成蓋住地圖的視窗；
   手機（≤900px）預設就是視窗。網址參數 out／cmp／mk 不變。 · analysis host: side panel by default, modal when maximised */
const ANA = { kind: null, big: window.innerWidth <= 900 }, ANA_CLS = { out: 'oout', cmp: 'ocmp', mk: 'omk' }, ANA_TITLE = { out: 'outTitle', cmp: 'cmpTitle', mk: 'mkTitle' };
const anaEl = () => ANA.big ? $('g-modalBody') : $('g-anaBody');
const anaVisible = () => ANA.big ? $('g-modal').classList.contains('show') : panelTab === 'ana';
function anaOpen(kind) {
  ANA.kind = kind;
  const bar = '<div class="anabar"><button type="button" class="anasz" title="' + esc(T(ANA.big ? 'anaShrink' : 'anaGrow')) + '">' + esc(T(ANA.big ? 'anaShrink' : 'anaGrow')) + '</button>' +
    (ANA.big ? '' : '<button type="button" class="anax" aria-label="close">✕</button>') + '</div><div class="' + ANA_CLS[kind] + '"></div>';
  if (ANA.big) { $('g-modal').querySelector('.box').classList.add('wide'); $('g-modalBody').innerHTML = bar; $('g-modal').classList.add('show'); $('g-modalClose').focus(); }
  else { $('g-modal').classList.remove('show'); $('g-anaBody').innerHTML = bar; if (cardItem && window.innerWidth > 900) closeCard(); expandPanel(); setPanelTab('ana'); }
  const el = anaEl();
  el.querySelector('.anasz').onclick = () => { ANA.big = !ANA.big; ANA.user = true; anaOpen(kind); anaRender(); syncURL(); };     // user：放大是自己點的（網址已有 out= 也記上一頁）
  const x = el.querySelector('.anax'); if (x) x.onclick = anaClose;
}
function anaRender() { if (ANA.kind === 'out') renderOutput(); else if (ANA.kind === 'cmp') renderCompare(); else if (ANA.kind === 'mk') renderMk(); }
function anaClose() { if (!ANA.kind) return; ANA.kind = null; $('g-modal').classList.remove('show'); $('g-anaBody').innerHTML = ''; if (panelTab === 'ana') setPanelTab('prof'); syncURL(); }
const outShown = () => ANA.kind === 'out' && anaVisible() && !!anaEl().querySelector('.oout');
const median = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
const fmtG = v => (v >= 100 ? WW.int(v) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + ' GWh';     // 排名裡同一欄維持 GWh，不混用 TWh
const fmtMWv = v => (v >= 100 ? WW.int(v) : v.toFixed(1)) + ' MW';
const tcls = t => t === 'offshore' ? 'off' : t === 'floating' ? 'fl' : 'on';
const isSamp = () => OUT.iso === 'TWS', isTurb = () => OUT.iso === 'DKT';
const fmtUnit = mw => mw < 1 ? WW.int(mw * 1000) + ' kW' : (Math.round(mw * 1000) / 1000).toLocaleString('en-US') + ' MW';     // 單機容量：3.075 MW、660 kW
let outRowMap = {};                                               // 目前清單的 key → 列（點列飛到風場、點的提示用）
function outFarm(k) {
  const i = k.indexOf('|'), iso = k.slice(0, i), name = k.slice(i + 1);
  return (farmsByIso[iso] || []).find(f => f.name === name && !f.pipe) || null;
}
function outYears(iso) {
  return [...new Set(Object.keys(GEN.farms).filter(k => k.startsWith(iso + '|')).flatMap(k => Object.keys(GEN.farms[k].y)))].sort();
}
function outRows(iso, y) {
  return Object.keys(GEN.farms).filter(k => k.startsWith(iso + '|') && GEN.farms[k].y[y]).map(k => {
    const v = GEN.farms[k], f = outFarm(k);
    return { k, v, f, gwh: v.y[y][0], cf: v.y[y][1], name: f ? fname(f) : k.slice(iso.length + 1), type: f ? f.type : 'onshore' };
  });
}
/* ---- 台灣即時取樣（farm_daily.json）---- */
let SAMP = null, sampP = null;
function needSamp() {
  if (SAMP || sampP || LITE) return sampP;
  sampP = WW.getLiveJSON(WW.DATA.farmDaily).then(j => { SAMP = j; }, e => { console.warn(e); SAMP = { days: {}, err: true }; })
    .then(() => { renderOutput(); if (cardItem && cardItem.kind === 'farm' && cardItem.iso === 'TWN') renderCard(cardItem); });
  return sampP;
}
const SAMP_SKIP = new Set(['tpc-other-on', 'ppa-other-on']);    // 台電把好幾座風場合成一列的彙總，不是單一風場
const SAMP_MIN = 60;                                             // 有裝置容量的取樣少於 60 次（約 5 天）不排名
function sampDays(per) {
  const ds = Object.keys(SAMP.days).sort(); if (per === 'all' || !ds.length) return ds;
  const from = new Date(Date.parse(ds[ds.length - 1] + 'T00:00:00Z') - (+per - 1) * 864e5).toISOString().slice(0, 10);
  return ds.filter(d => d >= from);
}
function unitModel(f, cap) {                                      // 與 tools/build_generation.py 的 tw_model 同一規則
  const t = String((f && f.turbine) || '').trim();
  if (!t || t.includes('+') || (cap && f.mw && cap > f.mw * 1.03)) return null;
  const m = t.replace(/^\d+\s*[x×]\s*/, '').replace(/\s*[x×]\s*\d+.*$/, '').trim();
  return /^[A-Za-z]/.test(m) ? m : null;
}
function sampAgg(ds) {
  const acc = {};
  ds.forEach(d => { const u = SAMP.days[d].u; for (const k in u) { const a = acc[k] || (acc[k] = [0, 0, 0, 0, 0]); for (let i = 0; i < 5; i++) a[i] += u[k][i]; } });
  return acc;
}
function sampRows(per) {
  const ds = sampDays(per), acc = sampAgg(ds), L = WW.live, rows = [], skipped = [];
  for (const k in acc) {
    const a = acc[k];
    if (SAMP_SKIP.has(k)) continue;
    const name = (L && L.unitName(k)) || (SAMP.names && SAMP.names[k]) || k.replace(/^u:/, '');
    if (a[2] < SAMP_MIN || !a[4]) { skipped.push(name); continue; }
    const gname = L && L.GLOBE_FARM[k], f = gname ? (farmsByIso.TWN || []).find(x => x.name === gname && !x.pipe) || null : null;
    const lf = L && L.FARMS.find(x => x.id === k), cap = a[4] / a[2];
    rows.push({ k, f, name, type: f ? f.type : lf && /^off/.test(lf.grp) ? 'offshore' : 'onshore', gwh: a[1] / a[0], cf: a[3] / a[4] * 100, n: a[0],
      v: { mw: cap, m: unitModel(f, cap), proj: L ? L.unitProj(k) : '' } });
  }
  return { rows, skipped, days: ds, samples: ds.reduce((s, d) => s + SAMP.days[d].t.length, 0) };
}
/* 地球儀風場 → 即時取樣（近 90 天，合併該風場的各併網點）；給風場卡片用 */
function sampOfFarm(f) {
  if (!SAMP || SAMP.err || !WW.live || !f || f.iso !== 'TWN') return null;
  const units = WW.live.unitsForGlobalFarm(f.name).map(u => u.id); if (!units.length) return null;
  const ds = sampDays('90'), acc = sampAgg(ds), have = units.filter(k => acc[k] && acc[k][2] >= SAMP_MIN && acc[k][4]);
  if (!have.length) return null;
  const out = have.reduce((s, k) => s + acc[k][1] / acc[k][0], 0), cf = have.reduce((s, k) => s + acc[k][3], 0) / have.reduce((s, k) => s + acc[k][4], 0) * 100;
  const all = sampRows('90').rows, rank = all.filter(r => r.cf > cf).length + 1;
  return { out, cf, from: ds[0], to: ds[ds.length - 1], units: have, part: have.length < units.length, rank, n: all.length };
}
/* ---- 丹麥單部風機（turbine_output.json：丹麥能源署登記檔裡單獨計量、公司持有的風機）---- */
let TOUT = null, toutP = null;
function needTout() {
  if (TOUT || toutP) return toutP;
  toutP = WW.getJSON(WW.DATA.turbineOutput).then(j => { TOUT = j; }, e => { console.warn(e); TOUT = { err: true }; }).then(renderOutput);
  return toutP;
}
function turbRows(y) {
  const D = TOUT && TOUT.DNK, out = []; if (!D) return out;
  D.rows.forEach((r, i) => {                                       // [lat, lon, kW, 葉輪, 輪轂, 機型組, 離岸, 自治市, 併網年, {年: [GWh, 容量因數]}]
    const v = r[9][y]; if (!v) return;
    const g = r[5] >= 0 ? r[5] : -1;
    out.push({ k: 'DKT|' + i, t: 1, f: null, ll: [r[0], r[1]], name: r[7] >= 0 ? D.munis[r[7]] : '—', type: r[6] ? 'offshore' : 'onshore', gwh: v[0], cf: v[1],
      v: { mw: r[2] / 1000, m: g >= 0 ? D.models[g] : null, mk: g >= 0 ? D.mkeys[g] : null, hh: r[4] ? Math.round(r[4]) : null, rd: r[3] ? Math.round(r[3]) : null, yr: r[8], y: r[9] } });
  });
  return out;
}
const curRows = () => isSamp() ? sampRows(OUT.per).rows : isTurb() ? turbRows(OUT.year) : outRows(OUT.iso, OUT.year);
/* 某國某年：全部風場的一列名次（容量因數或年發電量），給風場卡片用 */
function outRankOf(f) {
  if (!GEN || !f || !OUT_ISO.includes(f.iso)) return null;
  const k = f.iso + '|' + f.name, g = GEN.farms[k]; if (!g) return null;
  const ys = Object.keys(g.y).sort(), y = ys[ys.length - 1], rows = outRows(f.iso, y);
  return { y, n: rows.length, cf: rows.filter(r => r.cf > g.y[y][1]).length + 1, gen: rows.filter(r => r.gwh > g.y[y][0]).length + 1 };
}
function openOutput(o) {
  Object.assign(OUT, { q: '', all: false, open: null, hl: null }, o || {});
  if (!OUT_ISO.includes(OUT.iso)) OUT.iso = 'TWN';
  if (!OUT_VIEWS.includes(OUT.view)) OUT.view = 'cf';
  if (!OUT_PER.includes(OUT.per)) OUT.per = '90';
  // 從風場或風機卡片來（OUT.hl）：清單會延伸到那一列（fillOutList），開啟後捲過去
  anaOpen('out');
  renderOutput();
  const sel = anaEl().querySelector('.orow.sel'); if (sel) sel.scrollIntoView({ block: 'center' });
  syncURL();
}
function renderOutput() {
  if (!outShown()) return;
  const el = anaEl().querySelector('.oout');
  const wait = () => { el.innerHTML = '<h2>' + esc(T('outTitle')) + '</h2><div class="gnote">' + esc(T('farmsLoading')) + '</div>'; };
  if (!GEN || !farmsReady) {
    wait();
    if (!GEN) { needGen(); if (genP) genP.then(renderOutput); }
    return;                                                       // 風場資料載入後由 loadFarms 再呼叫一次
  }
  if (isSamp() && !SAMP) { wait(); needSamp(); return; }
  if (isTurb() && !TOUT) { wait(); needTout(); return; }
  const iso = OUT.iso, samp = isSamp(), turb = isTurb();
  const yearPick = ys => '<label class="oyl">' + esc(T('outYear')) + ' <select class="oyear">' + ys.map(v => `<option${v === OUT.year ? ' selected' : ''}>${v}</option>`).join('') + '</select></label>';
  const seg = (name, items, cur) => '<span class="gseg" role="group">' + items.map(([v, lab]) => `<button type="button" data-${name}="${v}" aria-pressed="${v === cur}"${v === cur ? ' class="active"' : ''}>${esc(lab)}</button>`).join('') + '</span>';
  let rows, sum, cov, pick;
  if (samp) {
    const S = SAMP.err ? null : sampRows(OUT.per);
    rows = S ? S.rows : [];
    const first = Object.keys(SAMP.days).sort()[0] || '';
    pick = '<label class="oyl">' + esc(T('outPer')) + ' <select class="oper">' + OUT_PER.map(v => `<option value="${v}"${v === OUT.per ? ' selected' : ''}>${esc(T('outPerOpt')(v, first))}</option>`).join('') + '</select></label>';
    sum = S && rows.length ? `<div class="osum">${esc(T('outSumS')(S.days[0], S.days[S.days.length - 1], WW.int(S.samples), rows.length, median(rows.map(r => r.cf)).toFixed(1)))} · <a href="https://data.gov.tw/dataset/8931" target="_blank" rel="noopener" title="${esc(T('outSrcS')[1])}">${esc(T('outSrcS')[0])}</a></div>` : '';
    cov = S ? T('outCovS')(S.skipped) : T('outSampErr');
  } else if (turb) {
    const ys = TOUT.err ? [] : TOUT.meta.years;
    if (!ys.includes(String(OUT.year))) OUT.year = ys[ys.length - 1];
    rows = turbRows(OUT.year);
    pick = ys.length ? yearPick(ys) : '';
    sum = rows.length ? `<div class="osum">${esc(T('outSumT')(OUT.year, WW.int(rows.length), fmtGWh(rows.reduce((s, r) => s + r.gwh, 0)), median(rows.map(r => r.cf)).toFixed(1)))} · <a href="${esc(TOUT.meta.url)}" target="_blank" rel="noopener" title="${esc(T('actSrc').DNK[2])}">Energistyrelsen</a></div>` : '';
    cov = TOUT.err ? T('outTurbErr') : T('outCovT')(OUT.year, WW.int(rows.length));
  } else {
    const ys = outYears(iso);
    if (!ys.includes(String(OUT.year))) OUT.year = ys[ys.length - 1];
    rows = outRows(iso, OUT.year);
    const src = T('actSrc')[iso], tot = rows.reduce((s, r) => s + r.gwh, 0);
    pick = yearPick(ys);
    sum = `<div class="osum">${esc(T('outSum')(OUT.year, WW.int(rows.length), fmtGWh(tot), median(rows.map(r => r.cf)).toFixed(1)))} · <a href="${esc(GEN.meta.url[iso] || '')}" target="_blank" rel="noopener" title="${esc(src[2])}">${esc(src[1])}</a></div>`;
    cov = outCoverage(iso, +OUT.year, rows);
  }
  const med = median(rows.map(r => r.cf));
  const credit = iso === 'DNK' || turb ? `<div class="ocov">${esc(T('outCredit')(dkGot()) + L('；', '; '))}<a href="${DK_TERMS}" target="_blank" rel="noopener">${esc(T('outTerms'))}</a></div>`
    : iso === 'AUS' ? `<div class="ocov">${esc(T('outCreditAU') + L('；', '; '))}<a href="${AU_TERMS}" target="_blank" rel="noopener">${esc(T('outTermsAU'))}</a></div>`
    : iso === 'GBR' ? `<div class="ocov">${esc(T('outCreditGB')(gbCredit()) + L('；', '; '))}<a href="${GB_TERMS}" target="_blank" rel="noopener">${esc(T('outTermsGB'))}</a></div>` : '';   // 丹麥能源署要求標示機關、資料集與取用時間
  el.innerHTML = '<h2>' + esc(T('outTitle')) + '</h2><div class="otop">' +
    '<label class="oyl">' + esc(T('outData')) + ' <select class="oiso">' + OUT_ISO.map(c => `<option value="${c}"${c === iso ? ' selected' : ''}>${esc(T('outIso')[c] || (byIso[c] ? cname(byIso[c]) : c))}</option>`).join('') + '</select></label>' +
    seg('view', [['gen', T(samp ? 'outGenS' : 'outGen')], ['cf', T('outCf')], ['model', T('outModel')]], OUT.view) + pick +
    (OUT.view === 'model' ? seg('msort', [['n', T('outByN')], ['med', T('outByMed')]], OUT.msort) : seg('dir', [['1', T('outHigh')], ['0', T('outLow')]], OUT.desc ? '1' : '0')) +
    (OUT.view !== 'model' && rows.length > 20 ? `<input type="search" class="oq" placeholder="${esc(T(turb ? 'outPhT' : 'outPh'))}" aria-label="${esc(T(turb ? 'outPhT' : 'outPh'))}" value="${esc(OUT.q)}" autocomplete="off">` : '') + '</div>' +
    sum + `<div class="ocov">${esc(cov)}</div>` + credit + '<div class="olist"></div>' +
    `<div class="onote">${esc((samp ? T('outNoteS') : turb ? T('outNoteT') : T('outNote'))[OUT.view](iso))}</div><div class="otip" role="tooltip"></div>`;
  fillOutList(el, rows, med);
  const is = el.querySelector('.oiso'); if (is) is.onchange = e => { OUT.iso = e.target.value; OUT.q = ''; OUT.all = false; OUT.open = null; OUT.hl = null; renderOutput(); syncURL(); };
  el.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { OUT.view = b.dataset.view; OUT.all = false; renderOutput(); syncURL(); });
  el.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => { OUT.desc = b.dataset.dir === '1'; renderOutput(); });
  el.querySelectorAll('[data-msort]').forEach(b => b.onclick = () => { OUT.msort = b.dataset.msort; renderOutput(); });
  const ys = el.querySelector('.oyear'); if (ys) ys.onchange = e => { OUT.year = e.target.value; renderOutput(); };
  const ps = el.querySelector('.oper'); if (ps) ps.onchange = e => { OUT.per = e.target.value; renderOutput(); syncURL(); };
  const q = el.querySelector('.oq'); if (q) q.oninput = () => { OUT.q = q.value.slice(0, 60); fillOutList(el, rows, med); };
}
function outCoverage(iso, y, rows) {
  // 那一年年底前已商轉的風場：時間軸的 Y.0 就是 Y 年底，直接用 y（寫成 y + 0.99 的話，加上建造期 BUILD 會把隔年商轉的也算進來）
  // farms commissioned by the end of that year: Y.0 on the timeline is the end of year Y, so y itself (y + 0.99 plus the build period BUILD would also count the next year's farms)
  const op = (farmsByIso[iso] || []).filter(f => !f.pipe && !AGG_RE.test(f.name) && farmActive(f, y));
  const opMw = op.reduce((s, f) => s + farmMwAt(f, y), 0), haveMw = rows.reduce((s, r) => s + r.v.mw, 0);
  return T('outCov')(iso, y, WW.int(op.length), fmtMW(opMw), WW.int(rows.length), fmtMW(haveMw), opMw ? Math.round(haveMw / opMw * 100) : 0);
}
function outSub(r) {
  return [r.v.proj || null, (r.t ? fmtUnit : fmtMW)(r.v.mw), r.v.m || (r.t ? T('turbNoModel') : null), r.v.hh ? T('dimHub') + ' ' + r.v.hh + ' m' : null, r.n ? T('outSmp')(WW.int(r.n)) : null,
    r.v.yr ? T('outConn')(r.v.yr) : null].filter(Boolean).join(' · ');
}
const outGenTxt = r => isSamp() ? fmtMWv(r.gwh) : fmtG(r.gwh);
function outRow(r, key, mx, med) {
  const w = mx ? r[key] / mx * 100 : 0;
  return `<button type="button" class="orow${r.k === OUT.hl ? ' sel' : ''}" data-k="${esc(r.k)}"><span class="ork">#${r.rank}</span>` +
    `<span class="onm"><b>${esc(r.name)}</b><small>${esc(outSub(r))}</small></span>` +
    `<span class="obar"><i class="${tcls(r.type)}" style="width:${w.toFixed(1)}%"></i>${med != null ? `<s style="left:${(med / mx * 100).toFixed(1)}%"></s>` : ''}</span>` +
    `<span class="oval">${key === 'gwh' ? outGenTxt(r) : r.cf.toFixed(1) + '%'}<small>${key === 'gwh' ? T('actCf') + ' ' + r.cf.toFixed(1) + '%' : outGenTxt(r)}</small></span></button>`;
}
function fillOutList(el, rows, med) {
  const box = el.querySelector('.olist');
  outRowMap = {}; rows.forEach(r => { outRowMap[r.k] = r; });
  if (!rows.length) { box.innerHTML = '<div class="gnote">' + esc(T('fsNone')) + '</div>'; return; }
  const types = new Set(rows.map(r => tcls(r.type)));
  const legend = '<div class="olegend">' + (types.size > 1 ? [...types].map(t => `<span><i class="osw ${t}"></i>${esc(T(t === 'on' ? 'onshore' : t === 'off' ? 'offshore' : 'floating'))}</span>`).join('') : '') +
    (OUT.view === 'cf' ? `<span><i class="omed"></i>${esc(T('outMed'))} ${med.toFixed(1)}%</span>` : OUT.view === 'model' ? `<span><i class="omed"></i>${esc(T('outMedM'))}</span>` : '') + '</div>';
  if (OUT.view === 'model') { box.innerHTML = legend + outModels(rows, med); wireOutList(el); return; }
  const key = OUT.view === 'gen' ? 'gwh' : 'cf';
  const list = rows.slice().sort((a, b) => b[key] - a[key]);
  list.forEach((r, i) => { r.rank = i + 1; });
  if (!OUT.desc) list.reverse();
  const toks = fold(OUT.q).split(/\s+/).filter(Boolean);
  const hit = toks.length ? list.filter(r => { const s = fold(r.name + ' ' + r.k + ' ' + (r.v.m || '') + ' ' + (r.v.proj || '')); return toks.every(t => s.includes(t)); }) : list;
  const need = OUT.hl ? hit.findIndex(r => r.k === OUT.hl) + 6 : 0;           // 從卡片來：延伸到那一列
  const lim = OUT.all || toks.length ? hit : hit.slice(0, Math.max(OUT_LIMIT, need));
  const mx = Math.max(...rows.map(r => r[key]));
  box.innerHTML = legend + (hit.length ? lim.map(r => outRow(r, key, mx, key === 'cf' ? med : null)).join('') : '<div class="gnote">' + esc(T('fsNone')) + '</div>') +
    (lim.length < hit.length ? `<button type="button" class="omore">${esc(T(isTurb() ? 'relMoreT' : 'relMore')(WW.int(hit.length)))}</button>` : '');
  wireOutList(el);
}
const topName = a => { const c = new Map(); a.forEach(r => c.set(r.v.m, (c.get(r.v.m) || 0) + 1)); return [...c].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1))[0][0]; };   // 組內最常見的寫法
const mkSpec = k => { const p = String(k).split('|'); return p.length === 3 ? T('outSpec')(p[1], fmtUnit(+p[2] / 1000)) : ''; };              // 丹麥：廠牌|葉輪|單機 kW
function outModels(rows, med) {
  const by = new Map(), turb = isTurb(), min = turb ? 5 : 2;      // 單部風機：5 部以上才成一組
  rows.forEach(r => { const k = r.v.m && (r.v.mk || r.v.m); if (k) { if (!by.has(k)) by.set(k, []); by.get(k).push(r); } });
  const gs = [...by].filter(([, a]) => a.length >= min).map(([k, a]) => ({ k, m: topName(a), a: a.sort((x, z) => z.cf - x.cf), med: median(a.map(r => r.cf)) }));
  if (!gs.length) return '<div class="gnote">' + esc(T('outNoModel')) + '</div>';
  gs.sort(OUT.msort === 'med' ? (a, b) => b.med - a.med || b.a.length - a.a.length : (a, b) => b.a.length - a.a.length || b.med - a.med);
  const mx = Math.max(10, Math.ceil(Math.max(...rows.map(r => r.cf)) / 10) * 10), X = v => (v / mx * 100).toFixed(1) + '%';
  const ticks = []; for (let v = 0; v <= mx; v += 10) ticks.push(`<span style="left:${X(v)}">${v}%</span>`);
  const hist = g => {                                             // 數量多（單部風機）：改畫分布，每格 1 個百分點，顏色依格內多數的類型
    const bins = new Map(); g.a.forEach(r => { const b = Math.floor(r.cf), e = bins.get(b) || { n: 0, off: 0 }; e.n++; if (r.type !== 'onshore') e.off++; bins.set(b, e); });
    const hm = Math.max(...[...bins.values()].map(e => e.n));
    return [...bins].map(([b, e]) => `<i class="ohist ${e.off * 2 > e.n ? 'off' : 'on'}" data-b="${b}" data-n="${e.n}" style="left:${X(b)};width:calc(${(100 / mx).toFixed(2)}% - 1px);height:${Math.max(8, e.n / hm * 92).toFixed(0)}%"></i>`).join('') + `<s style="left:${X(g.med)}"></s>`;
  };
  const dots = g => {                                             // 數值相近的點錯開成三排，避免整個疊住
    if (g.a.length > 40) return hist(g);
    const lanes = [-1e9, -1e9, -1e9];
    return g.a.slice().sort((p, q) => p.cf - q.cf).map(r => {
      const x = r.cf / mx * 100; let li = lanes.findIndex(v => x - v >= 2.2); if (li < 0) li = lanes.indexOf(Math.min(...lanes)); lanes[li] = x;
      return `<button type="button" class="odot ${tcls(r.type)}" data-k="${esc(r.k)}" style="left:${x.toFixed(1)}%;top:${25 + li * 25}%" aria-label="${esc(r.name + ' ' + r.cf.toFixed(1) + '%')}"></button>`;
    }).join('') + `<s style="left:${X(g.med)}"></s>`;
  };
  return `<div class="oaxis"><span></span><span class="oticks">${ticks.join('')}</span><span></span></div>` + gs.map(g => {
    const open = OUT.open === g.k, lo = g.a[g.a.length - 1].cf, hi = g.a[0].cf, hh = g.a.map(r => r.v.hh).filter(Boolean), sp = mkSpec(g.k);
    const sub = T(isSamp() ? 'outGrpS' : turb ? 'outGrpT' : 'outGrp')(g.a.length, g.med.toFixed(1), lo.toFixed(1), hi.toFixed(1)) + (sp ? ' · ' + sp : '') + (hh.length ? ' · ' + T('dimHub') + ' ' + (Math.min(...hh) === Math.max(...hh) ? hh[0] : Math.min(...hh) + '–' + Math.max(...hh)) + ' m' : '');
    const gmx = Math.max(...g.a.map(r => r.cf));
    g.a.forEach((r, i) => { r.rank = i + 1; });
    const shown = open ? (OUT.all ? g.a : g.a.slice(0, OUT_LIMIT)) : [];
    return `<div class="omod${open ? ' open' : ''}" data-m="${esc(g.k)}"><div class="omh"><span class="onm"><b>${esc(g.m)}</b><small>${esc(sub)}</small></span>` +
      `<span class="odots${g.a.length > 40 ? ' oh' : ''}">${dots(g)}</span><button type="button" class="oexp" aria-expanded="${open}" aria-label="${esc(T(turb ? 'outExpandT' : 'outExpand'))}">${open ? '▴' : '▾'}</button></div>` +
      (open ? '<div class="omb">' + shown.map(r => outRow(r, 'cf', gmx, g.med)).join('') + (shown.length < g.a.length ? `<button type="button" class="omore">${esc(T(turb ? 'relMoreT' : 'relMore')(WW.int(g.a.length)))}</button>` : '') + '</div>' : '') + '</div>';
  }).join('');
}
function wireOutList(el) {
  const go = k => {
    const r = outRowMap[k]; if (!r) return;
    if (r.t) { if (ANA.big) $('g-modal').classList.remove('show'); selectTurb(r); return; }      // 丹麥單部風機：飛到那部風機
    if (!r.f) return; if (ANA.big) $('g-modal').classList.remove('show'); selectFarm(r.f);
  };
  el.querySelectorAll('.orow').forEach(b => b.onclick = () => go(b.dataset.k));
  const refill = () => { const rows = curRows(); fillOutList(el, rows, median(rows.map(r => r.cf))); };
  const more = el.querySelector('.omore'); if (more) more.onclick = () => { OUT.all = true; refill(); };
  el.querySelectorAll('.omh').forEach(h => h.onclick = e => {
    if (e.target.closest('.odot')) return;
    const m = h.parentNode.dataset.m; OUT.open = OUT.open === m ? null : m; OUT.all = false;
    refill();
    const g = el.querySelector('.omod.open'); if (g) g.scrollIntoView({ block: 'nearest' });
  });
  const tip = el.querySelector('.otip');
  el.querySelectorAll('.odot').forEach(d => {
    d.onclick = e => { e.stopPropagation(); go(d.dataset.k); };
    const show = () => {
      const r = outRowMap[d.dataset.k]; if (!r) return;
      tip.innerHTML = '<b>' + esc(r.name) + '</b> · ' + r.cf.toFixed(1) + '% · ' + esc(outGenTxt(r)) + '<br><small>' + esc([r.v.proj || null, fmtMW(r.v.mw), r.v.hh ? T('dimHub') + ' ' + r.v.hh + ' m' : null].filter(Boolean).join(' · ')) + '</small>';
      const a = d.getBoundingClientRect(), b = el.getBoundingClientRect();
      tip.style.display = 'block';
      tip.style.left = clamp(a.left + a.width / 2 - b.left - tip.offsetWidth / 2, 0, b.width - tip.offsetWidth) + 'px';
      tip.style.top = (a.top - b.top - tip.offsetHeight - 6) + 'px';
    };
    d.onpointerenter = show; d.onfocus = show;
    d.onpointerleave = d.onblur = () => { tip.style.display = 'none'; };
  });
  el.querySelectorAll('.ohist').forEach(d => {                    // 分布的格子：滑過顯示區間與部數
    d.onpointerenter = () => {
      tip.innerHTML = esc(T('outBin')(+d.dataset.b, +d.dataset.n));
      const a = d.getBoundingClientRect(), b = el.getBoundingClientRect();
      tip.style.display = 'block';
      tip.style.left = clamp(a.left + a.width / 2 - b.left - tip.offsetWidth / 2, 0, b.width - tip.offsetWidth) + 'px';
      tip.style.top = (a.top - b.top - tip.offsetHeight - 6) + 'px';
    };
    d.onpointerleave = () => { tip.style.display = 'none'; };
  });
}
/* 丹麥單部風機：飛到那部風機，卡片列出規格與各年實測（沒有對應的本站風場紀錄，不畫標記） */
function selectTurb(r) {
  setPlaying(false); if (TOUR) tourEnd(false);
  if (byIso.DNK && S.region !== 'DNK') setRegion('DNK', true);
  focusFarm = null; focusPort = null; focusEvent = null; updateClusters(0, true);
  flyToLonLat(r.ll[1], r.ll[0], 0.2);
  renderCard({ kind: 'turb', r, name: r.v.m || T('turbNoModel'), iso: 'DNK', lat: r.ll[0], lon: r.ll[1], year: r.v.yr, type: r.type });
  syncURL();
}
function turbFacts(r) {
  const ys = Object.keys(r.v.y).sort(), last = ys[ys.length - 1], fy = y => fmtGWh(r.v.y[y][0]) + L('（', ' (') + T('actCf') + ' ' + r.v.y[y][1].toFixed(1) + '%' + L('）', ')');
  const all = turbRows(last), rank = all.filter(x => x.cf > r.v.y[last][1]).length + 1;
  const link = '<span class="fds"><a href="' + esc(TOUT.meta.url) + '" target="_blank" rel="noopener" title="' + esc(T('actSrc').DNK[2]) + '">Energistyrelsen</a></span>';
  const note = (ys.length > 1 ? ys.slice(0, -1).map(y => y + L(' 年 ', ': ') + fy(y)).join(L('；', '; ')) + L('。', '. ') : '') + T('turbNote')(fmtUnit(r.v.mw)) + ' ' + T('turbRank')(last, rank, WW.int(all.length));
  return '<div class="ffacts"><div class="ffact"><b>' + esc(T('actLabel')) + '</b>' + esc(L('：', ': ') + last + L(' 年 ', ': ') + fy(last)) + link +
    ' <button type="button" class="fout" data-out="DKT" data-y="' + last + '" data-k="' + esc(r.k) + '">' + esc(T('outSee')) + '</button><div class="gnote">' + esc(note) + ' ' + esc(T('outCredit')(dkGot()) + L('；', '; ')) +
    '<a href="' + DK_TERMS + '" target="_blank" rel="noopener">' + esc(T('outTerms')) + '</a></div></div></div>';
}

/* ================= URL state (shareable deep links) ================= */
let urlT = 0;
/* ================= 指標上色、各年新增量與國家比較 · indicator colouring, yearly additions, country comparison =================
   指標（S.ind）：cap 年底容量（本站）、pc 人均容量（本站容量 ÷ OWID 人口）、share 風電占發電比例（Ember）、cf 全國容量因數（Ember）、add 當年新增（本站累計的逐年差）。
   地圖依指標把國家塗成單色系六級（深→亮）；沒有資料的國家不上色。長條排名也可依指標排。人口與 Ember 只到各自最新的年份，之後沿用並在圖例註明。 */
const IND_KEYS = ['cap', 'pc', 'share', 'cf', 'add'];
const IND_RAMP = ['#0f3d4a', '#155f6e', '#1f8390', '#3aa6ab', '#6fc9c0', '#b6ead9'];      // 同一色相、亮度遞增（dataviz：順序量表用單色系）
const IND_BREAKS = { cap: [100, 1000, 5000, 20000, 50000], pc: [50, 150, 300, 600, 1000], share: [2, 5, 10, 20, 35], cf: [20, 25, 30, 35, 40], add: [50, 300, 1000, 3000, 10000] };
let INDL = null, indYearPainted = -1;
function indRow(iso) { return IND && IND.c[iso]; }
function indLastYear(key) {                                        // 這個指標資料的最後一年（Ember 或人口）
  if (!IND) return null;
  if (key === 'pc') return IND.meta.population.last_year;
  let last = IND.years[0];
  Object.values(IND.c).forEach(r => { const a = r[key]; for (let i = a.length - 1; i >= 0; i--) if (a[i] != null) { if (IND.years[i] > last) last = IND.years[i]; break; } });
  return last;
}
function popOf(iso, y) {                                           // 當年人口，之後沿用最後一年；回 [人口, 資料年]
  const r = indRow(iso); if (!r) return null;
  const ys = IND.years;
  for (let i = Math.min(ys.length - 1, Math.floor(y) - ys[0]); i >= 0; i--) if (r.pop[i] != null) return [r.pop[i], ys[i]];
  return null;
}
function emberOf(iso, key, y) {                                    // Ember 的值（share、cf），之後的年份沿用最後有值的年；回 [值, 資料年]
  const r = indRow(iso); if (!r) return null;
  const ys = IND.years;
  for (let i = Math.min(ys.length - 1, Math.floor(y) - ys[0]); i >= 0; i--) if (r[key][i] != null) return [r[key][i], ys[i]];
  return null;
}
function capYear(c, y) { return { on: valAt(c.on, Math.floor(y)), off: valAt(c.off, Math.floor(y)) }; }
function addOf(c, y) {                                             // 當年新增＝年底累計 − 去年底（陸域、離岸分開；可為負）
  y = Math.floor(y); if (y <= Y0) return null;
  const a = capYear(c, y), b = capYear(c, y - 1);
  return { on: a.on - b.on, off: a.off - b.off, tot: a.on + a.off - b.on - b.off };
}
/* 指標值：{ v, y（資料年）, note } 或 null */
function indVal(key, c, y) {
  y = Math.floor(y);
  if (key === 'cap') return { v: capYear(c, y).on + capYear(c, y).off, y };
  if (key === 'add') { const a = addOf(c, y); return a ? { v: a.tot, y } : null; }
  if (key === 'pc') { const p = popOf(c.iso, y); if (!p) return null; const t = capYear(c, y); return { v: (t.on + t.off) * 1e6 / p[0], y: p[1] }; }
  const e = emberOf(c.iso, key, y); if (!e) return null;
  return { v: key === 'cf' ? e[0] * 100 : e[0], y: e[1] };
}
function indFmt(key, v) {
  if (v == null) return '—';
  if (key === 'cap' || key === 'add') return fmtMW(v);
  if (key === 'pc') return WW.int(v) + ' ' + T('indUnit').pc;
  return (key === 'cf' ? v.toFixed(1) : v < 10 ? v.toFixed(2) : v.toFixed(1)) + '%';
}
function indClass(key, v) { const b = IND_BREAKS[key]; let i = 0; while (i < b.length && v >= b[i]) i++; return i; }
function indName(key) { return T({ cap: 'indCap', pc: 'indPc', share: 'indShare', cf: 'indCf', add: 'indAdd' }[key]); }
function indSetup() {
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024;
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const mg = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 100), mat);
  const pg = new THREE.PlaneGeometry(360 * FS, 180 * FS); pg.rotateX(-Math.PI / 2);
  const mf = new THREE.Mesh(pg, mat);
  mg.renderOrder = mf.renderOrder = 1; mg.visible = mf.visible = false; scene.add(mg, mf);
  INDL = { cv, g: cv.getContext('2d'), tex, mg, mf, sig: null };
}
function indPaint() {
  if (!INDL || !S.ind) return;
  const y = Math.floor(S.year), sig = S.ind + '|' + y + '|' + S.layer;
  if (sig === INDL.sig) return;
  INDL.sig = sig; indYearPainted = y;
  const g = INDL.g, CW = INDL.cv.width, CH = INDL.cv.height;
  g.clearRect(0, 0, CW, CH); g.lineJoin = 'round';
  Object.keys(isoRings).forEach(iso => {
    const c = byIso[iso]; if (!c) return;
    const r = indVal(S.ind, c, y); if (!r || r.v == null || (S.ind !== 'add' && r.v <= 0) || (S.ind === 'add' && r.v <= 0)) return;
    g.beginPath();
    isoRings[iso].forEach(k => { const rg = RINGS[k]; for (let i = 0; i < rg.length; i += 2) { const x = (rg[i] + 180) / 360 * CW, yy = (90 - rg[i + 1]) / 180 * CH; if (i === 0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.closePath(); });
    g.globalAlpha = 0.82; g.fillStyle = IND_RAMP[indClass(S.ind, r.v)]; g.fill();
    g.globalAlpha = 0.9; g.strokeStyle = '#0a1522'; g.lineWidth = 1; g.stroke();
  });
  g.globalAlpha = 1; INDL.tex.needsUpdate = true;
}
function indVisible() {
  if (!INDL) return;
  const flat = S.modeT > 0.5, on = !!S.ind && S.view !== 'bars' && !modeAnim;
  INDL.mg.visible = on && !flat; INDL.mf.visible = on && flat;
}
function indTip(c) {
  if (!S.ind) return '';
  const r = indVal(S.ind, c, S.year);
  return '<br><i class="gsw" style="background:' + (r && r.v > 0 ? IND_RAMP[indClass(S.ind, r.v)] : 'transparent') + ';border:1px solid #6fc9c0"></i>' + esc(indName(S.ind)) + ' <b>' + (r ? esc(indFmt(S.ind, r.v)) : esc(T('indNA'))) + '</b>' +
    (r && r.y !== Math.floor(S.year) ? '<small style="color:var(--ginkm)">' + esc(T('indDataYear')(r.y)) + '</small>' : '');
}
function renderIndLegend() {
  const el = $('g-indLegend'); if (!el) return;
  if (!S.ind || S.view === 'bars') { el.hidden = true; return; }
  const k = S.ind, b = IND_BREAKS[k], u = T('indUnit')[k], y = Math.floor(S.year);
  const fmtB = v => k === 'cap' || k === 'add' ? WW.int(v) : k === 'pc' ? WW.int(v) : String(v);
  const lab = i => i === 0 ? '< ' + fmtB(b[0]) : i === b.length ? '≥ ' + fmtB(b[b.length - 1]) : fmtB(b[i - 1]) + '–' + fmtB(b[i]);
  const last = indLastYear(k), note = T('indNote')[k];
  const noteTxt = typeof note === 'function' ? note(last) : note;
  el.innerHTML = '<div class="wlh"><b>' + esc(indName(k)) + ' · ' + esc(T('indYear')(y)) + '</b><span class="ilu">' + esc(u) + '</span></div>' +
    '<div class="ilt">' + esc(T('indLegT')[k]) + '</div>' +
    '<div class="ilr">' + IND_RAMP.map((col, i) => '<span><i style="background:' + col + '"></i>' + esc(lab(i)) + '</span>').join('') + '</div>' +
    '<div class="wln">' + esc(L('資料：', 'Data: ') + T('indSrc')[k]) + (noteTxt ? L('；', '; ') + esc(noteTxt) : '') + L('。沒有資料的國家不上色。', '. Countries without data stay uncoloured.') + '</div>';
  el.hidden = false;
}
function setIndicator(k, silent) {
  S.ind = IND_KEYS.includes(k) ? k : '';
  const sel = $('g-indSel'); if (sel && sel.value !== S.ind) sel.value = S.ind;
  if (S.ind && S.liveCov) toggleLiveCov(false);                  // 與「即時資料」圖層互斥
  if (S.ind && !INDL) indSetup();
  if (INDL) INDL.sig = null;
  if (S.ind) indPaint();
  indVisible(); renderIndLegend(); updateBars(true); hoverKey = null; hudCache = '';
  if (!silent) syncURL();
}
/* 國家概況：各年新增容量的長條（陸域＋離岸堆疊；負值畫在基線下） */
function addsChart(list) {
  const yEnd = Math.floor(S.year), y0 = Math.max(Y0 + 1, yEnd - 25), years = []; for (let y = y0; y <= yEnd; y++) years.push(y);
  const vals = years.map(y => list.reduce((a, c) => { const d = addOf(c, y); return d ? [a[0] + d.on, a[1] + d.off] : a; }, [0, 0]));
  const max = Math.max(1, ...vals.map(v => Math.max(v[0] + v[1], 0))), min = Math.min(0, ...vals.map(v => Math.min(v[0], 0) + Math.min(v[1], 0)));
  if (vals.every(v => Math.abs(v[0]) + Math.abs(v[1]) < 0.5)) return '';
  const W = 280, H = 76, PT = 12, PB = 12, span = max - min || 1, bw = W / years.length, gap = bw > 6 ? 1.5 : 0.5;
  const Y = v => PT + (H - PT - PB) * (1 - (v - min) / span), base = Y(0);
  const P = [];
  years.forEach((y, i) => {
    const [on, off] = vals[i], x = i * bw + gap / 2, w = Math.max(1, bw - gap);
    const seg = (v, acc, col) => { if (!v) return ''; const y1 = Y(acc), y2 = Y(acc + v); return '<rect x="' + x.toFixed(1) + '" y="' + Math.min(y1, y2).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0.6, Math.abs(y1 - y2)).toFixed(1) + '" fill="' + col + '"/>'; };
    const tip = y + ' · ' + fmtMW(on + off) + '\n' + T('onshore') + ' ' + fmtMW(on) + '\n' + T('offshore') + ' ' + fmtMW(off);
    P.push('<g><title>' + esc(tip) + '</title><rect x="' + x.toFixed(1) + '" y="' + PT + '" width="' + w.toFixed(1) + '" height="' + (H - PT - PB) + '" fill="transparent"/>' + seg(on, 0, 'var(--on)') + seg(off, on >= 0 ? Math.max(on, 0) : 0, 'var(--off)') +
      (y === yEnd ? '<rect x="' + (x - 0.75).toFixed(1) + '" y="' + (Math.min(Y(Math.max(on + off, 0)), base) - 1).toFixed(1) + '" width="' + (w + 1.5).toFixed(1) + '" height="' + (Math.abs(base - Y(on + off)) + 2).toFixed(1) + '" fill="none" style="stroke:var(--acc)" stroke-width="1.2"/>' : '') + '</g>');
  });
  P.push('<line x1="0" x2="' + W + '" y1="' + base.toFixed(1) + '" y2="' + base.toFixed(1) + '" stroke="currentColor" stroke-opacity=".35" stroke-width=".8"/>');
  const step = years.length > 12 ? 5 : 2;
  years.forEach((y, i) => { if (y % step === 0) P.push('<text x="' + (i * bw + bw / 2).toFixed(1) + '" y="' + (H - 2) + '" text-anchor="middle" font-size="8.5" fill="currentColor" opacity=".75">' + y + '</text>'); });
  P.push('<text x="1" y="9" font-size="8.5" fill="currentColor" opacity=".75">' + esc(fmtMW(max)) + '</text>');
  return '<div class="pipeh">' + esc(T('addYears')) + '</div><svg class="fdyears" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T('addYears')) + '">' + P.join('') + '</svg><div class="gnote" style="margin-top:2px">' + esc(T('addYearsNote')) + '</div>';
}
/* 國家概況裡的指標列（人均容量、風電占比、容量因數、當年新增） */
function indProfileRows(c, y) {
  const rows = [], a = addOf(c, y);
  if (a) rows.push([T('profAdd'), (a.tot < 0 ? '−' : '+') + fmtMW(Math.abs(a.tot)) + (a.on || a.off ? ' <small>' + L('陸域 ', 'onshore ') + fmtMW(a.on) + ' · ' + L('離岸 ', 'offshore ') + fmtMW(a.off) + '</small>' : '')]);
  const pc = indVal('pc', c, y); if (pc) rows.push([T('profPc') + (pc.y !== Math.floor(y) ? ' <small>' + esc(T('indDataYear')(pc.y)) + '</small>' : ''), esc(indFmt('pc', pc.v))]);
  const sh = indVal('share', c, y); if (sh) rows.push([T('profWShare') + ' <small>' + esc(T('indDataYear')(sh.y)) + '</small>', esc(indFmt('share', sh.v))]);
  const cf = indVal('cf', c, y); if (cf) rows.push([T('profCf') + ' <small>' + esc(T('indDataYear')(cf.y)) + '</small>', esc(indFmt('cf', cf.v))]);
  return rows;
}

/* ---- 國家比較 · country comparison dialog ---- */
const CMP = { isos: [], open: false };
let cmpYear = -1;
const CMP_COL = ['#3d8fe0', '#a97f28', '#2a9f7a', '#c06ebd'];      // 四色固定順序（dataviz 色盲檢查通過，深色底）
const cmpShown = () => ANA.kind === 'cmp' && anaVisible() && !!anaEl().querySelector('.ocmp');
function openCompare(isos) {
  let list = (isos || []).filter(i => byIso[i]);
  if (!list.length) list = [byIso[S.region] ? S.region : 'TWN'];
  if (list.length < 2) ['TWN', 'DNK', 'DEU'].forEach(i => { if (list.length < 3 && !list.includes(i)) list.push(i); });
  CMP.isos = [...new Set(list)].slice(0, 4); CMP.open = true;
  anaOpen('cmp');
  renderCompare();
  syncURL();
}
function cmpLine(list, y, Wc) {
  // 線尾直接標國名（3.37 起；之前只有上方選單與表頭的小色塊，台灣與丹麥的線貼在一起時分不出來）：文字用內文色，旁邊一小段同色線表示是哪一條；
  // 標籤由上往下排、至少相隔 11 px · each line is named at its end (since 3.37; before, only the small swatches above and in the table told the lines apart):
  // ink-coloured text with a short stroke in the series colour, stacked top to bottom at least 11 px apart
  const lab = list.map(c => cname(c)), PRL = Math.min(120, Math.max(...lab.map(s => textW(s, 10))) + 22);
  // 圖的座標寬度跟著容器（側欄約 310 px、放大後約 600 px），字級才會是實際的 9–10 px；以前固定 560，側欄裡的字縮成 5 px · the drawing width follows the container (about 310 px in the side panel, 600 enlarged) so the 9–10 px text stays that size; a fixed 560 shrank it to 5 px in the side panel
  const W = Wc ? clamp(Math.round(Wc), 280, 640) : 560, H = clamp(Math.round(W * 0.34), 120, 190), PL = 40, PR = PRL, PT = 8, PB = 18, n = YEARS.length;
  const max = Math.max(1, ...list.map(c => Math.max(...c.on.map((v, i) => v + c.off[i]))));
  const X = i => PL + i / (n - 1) * (W - PL - PR), Yv = v => PT + (H - PT - PB) * (1 - v / max);
  const ends = list.map((c, k) => ({ k, y: Yv(c.on[n - 1] + c.off[n - 1]) })).sort((a, b) => a.y - b.y);
  ends.forEach((e, i) => { e.ly = i ? Math.max(e.y, ends[i - 1].ly + 11) : Math.max(PT + 4, e.y); });
  const over = ends.length ? ends[ends.length - 1].ly - (H - PB) : 0;
  if (over > 0) ends.forEach(e => { e.ly -= over; });
  const xe = X(n - 1);
  const names = ends.map(e => '<line x1="' + (xe + 4) + '" x2="' + (xe + 12) + '" y1="' + e.ly.toFixed(1) + '" y2="' + e.ly.toFixed(1) + '" stroke="' + CMP_COL[e.k] + '" stroke-width="2" stroke-linecap="round"/>' +
    '<text x="' + (xe + 15) + '" y="' + (e.ly + 3.5).toFixed(1) + '" font-size="10" fill="currentColor">' + esc(lab[e.k]) + '</text>').join('');
  const ticks = [0, 0.5, 1].map(f => '<line x1="' + PL + '" x2="' + (W - PR) + '" y1="' + Yv(max * f).toFixed(1) + '" y2="' + Yv(max * f).toFixed(1) + '" stroke="currentColor" stroke-opacity=".18"/><text x="' + (PL - 4) + '" y="' + (Yv(max * f) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="currentColor" opacity=".75">' + esc(fmtAxis(max * f)) + '</text>').join('');
  const lines = list.map((c, k) => '<polyline points="' + c.on.map((v, i) => X(i).toFixed(1) + ',' + Yv(v + c.off[i]).toFixed(1)).join(' ') + '" fill="none" stroke="' + CMP_COL[k] + '" stroke-width="2" stroke-linejoin="round"/>' +
    '<circle cx="' + X(clamp(y - Y0, 0, n - 1)).toFixed(1) + '" cy="' + Yv(c.on[clamp(y - Y0, 0, n - 1)] + c.off[clamp(y - Y0, 0, n - 1)]).toFixed(1) + '" r="3.5" fill="' + CMP_COL[k] + '" stroke="#101a2d" stroke-width="1.5"/>').join('');
  const yrs = YEARS.filter(v => v === Y1 || (v % 10 === 0 && X(Y1 - Y0) - X(v - Y0) > 30)).map(v => '<text x="' + X(v - Y0).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="9" fill="currentColor" opacity=".75">' + v + '</text>').join('');
  const cur = '<line x1="' + X(clamp(y - Y0, 0, n - 1)).toFixed(1) + '" x2="' + X(clamp(y - Y0, 0, n - 1)).toFixed(1) + '" y1="' + PT + '" y2="' + (H - PB) + '" style="stroke:var(--acc)" stroke-width="1" stroke-dasharray="3 3"/>';
  return '<svg class="cmpchart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T('cmpChart') + ' · ' + lab.join(lang === 'en' ? ', ' : '、')) + '">' + ticks + cur + lines + names + yrs + '</svg>';
}
function renderCompare() {
  if (!cmpShown()) return;
  const el = anaEl().querySelector('.ocmp'), y = Math.floor(S.year), yi = clamp(y - Y0, 0, YEARS.length - 1);
  const list = CMP.isos.map(i => byIso[i]).filter(Boolean);
  const all = C.map(c => ({ c, t: c.on[yi] + c.off[yi] })).sort((a, b) => b.t - a.t), world = all.reduce((s, r) => s + r.t, 0);
  const rankOf = c => all.findIndex(r => r.c === c) + 1;
  const opts = sel => '<option value="">' + esc(T('cmpNone')) + '</option>' + C.slice().sort((a, b) => cname(a).localeCompare(cname(b), lang === 'en' ? 'en' : 'zh-Hant')).map(c => '<option value="' + c.iso + '"' + (c.iso === sel ? ' selected' : '') + '>' + esc(cname(c)) + '</option>').join('');
  const picks = [0, 1, 2, 3].map(k => '<label class="oyl"><i class="gsw" style="background:' + CMP_COL[k] + '"></i><select class="cmpsel" data-k="' + k + '" aria-label="' + esc(T('cmpPick')) + ' ' + (k + 1) + '">' + opts(CMP.isos[k] || '') + '</select></label>').join('');
  const yrSel = '<label class="oyl">' + esc(T('cmpYear')) + ' <select class="cmpyear">' + YEARS.map(v => '<option' + (v === y ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></label>';
  // 單位寫在列名、格子裡只放數字：側欄只有三百多 px 寬，每格都帶「MW」時第三、四個國家會被切掉
  // units live in the row labels and cells hold numbers only, so three or four countries fit the side panel
  const R = T('cmpRows'), mwN = v => fmtMW(v).slice(0, -3);
  const row = (lab, fn, cls) => '<tr' + (cls ? ' class="' + cls + '"' : '') + '><th scope="row">' + esc(lab) + '</th>' + list.map(c => '<td>' + fn(c) + '</td>').join('') + '</tr>';
  // 指標列（人口、Ember）：各國的資料年份相同就寫在列名，不同才各自寫在數字下面
  const indRow = (lab, k, fmt) => {
    const rs = list.map(c => indVal(k, c, y)), ys = [...new Set(rs.filter(Boolean).map(r => r.y))], same = ys.length === 1;
    return '<tr><th scope="row">' + esc(lab) + (same && ys[0] !== y ? ' <small>' + esc(T('indDataYear')(ys[0])) + '</small>' : '') + '</th>' +
      rs.map(r => '<td>' + (r ? fmt(r.v) + (!same && r.y !== y ? '<small class="dy">' + r.y + '</small>' : '') : '—') + '</td>').join('') + '</tr>';
  };
  const opOf = c => farmsReady && farmsByIso[c.iso] ? farmsByIso[c.iso].filter(x => !x.pipe && farmActive(x, y)) : null;     // 那一年年底前已商轉 · commissioned by that year-end
  const bigOf = c => { const op = opOf(c); if (!op) return '—'; const f = op.filter(x => !AGG_RE.test(x.name)).sort((a, b) => b.mw - a.mw)[0]; return f ? esc(fname(f)) + '<small class="dy">' + fmtMW(f.mw) + '</small>' : '—'; };
  const i10 = Math.max(0, yi - 10);
  const table = list.length ? '<table class="cmptab"><thead><tr><th><span class="sr-only">' + esc(T('cmpTitle')) + '</span></th>' + list.map((c, k) => '<th scope="col"><i class="gsw" style="background:' + CMP_COL[k] + '"></i> ' + esc(cname(c)) + (c.lt && y === LT.year ? ' <small>' + esc(c.lt.asof) + '</small>' : '') + '</th>').join('') + '</tr></thead><tbody>' +
    row(R.cap, c => '<b>' + mwN(c.on[yi] + c.off[yi]) + '</b>') + row(R.on, c => mwN(c.on[yi])) + row(R.off, c => mwN(c.off[yi])) +
    row(R.rank, c => c.on[yi] + c.off[yi] > 0 ? '#' + rankOf(c) : '—') + row(R.share, c => world && c.on[yi] + c.off[yi] > 0 ? ((c.on[yi] + c.off[yi]) / world * 100).toFixed(2) + '%' : '—') +
    row(R.add, c => { const a = addOf(c, y); return a ? (a.tot < 0 ? '−' : '+') + mwN(Math.abs(a.tot)) : '—'; }) +
    row(R.add5, c => { const i5 = Math.max(0, yi - 5); return '+' + mwN(Math.max(0, c.on[yi] + c.off[yi] - c.on[i5] - c.off[i5])); }) +
    row(R.x10(YEARS[i10]), c => { const t0 = c.on[i10] + c.off[i10]; return t0 > 0 ? '×' + ((c.on[yi] + c.off[yi]) / t0).toFixed(1) : '—'; }) +
    indRow(R.pc, 'pc', v => WW.int(v)) + indRow(R.wshare, 'share', v => indFmt('share', v)) + indRow(R.cf, 'cf', v => indFmt('cf', v)) +
    row(R.farms, c => { const op = opOf(c); return op ? WW.int(op.length) : '—'; }) + row(R.farmsMw, c => { const op = opOf(c); return op ? mwN(op.reduce((s, f) => s + farmMwAt(f, y), 0)) : '—'; }) +
    row(R.big, bigOf, 'wr') + '</tbody></table>' : '';
  el.innerHTML = '<h2>' + esc(T('cmpTitle')) + '</h2><div class="otop"><span class="oyl">' + esc(T('cmpPick')) + '</span>' + picks + yrSel +
    (!CMP.isos.includes('TWN') && CMP.isos.length < 4 ? '<button type="button" class="cmptw">' + esc(T('cmpAddTw')) + '</button>' : '') +
    '<button type="button" class="cmplink">' + esc(T('cmpLink')) + '</button></div>' +
    (list.length >= 2 ? '<div class="ocov">' + esc(T('cmpChart')) + ' · ' + y + '</div>' + cmpLine(list, y, el.clientWidth) + table : '<div class="gnote">' + esc(T('cmpPick')) + '</div>') +
    '<div class="onote">' + esc(T('cmpNote')) + '</div>';
  el.querySelectorAll('.cmpsel').forEach(sel => sel.onchange = () => {
    const k = +sel.dataset.k, v = sel.value, next = CMP.isos.slice(); next[k] = v;
    CMP.isos = [...new Set(next.filter(Boolean))].slice(0, 4); renderCompare(); syncURL();
  });
  el.querySelector('.cmpyear').onchange = e => { S.year = clamp(+e.target.value, Y0, Y1); syncYearUI(); renderCompare(); syncURL(); };
  const tw = el.querySelector('.cmptw'); if (tw) tw.onclick = () => { CMP.isos.push('TWN'); renderCompare(); syncURL(); };
  const lk = el.querySelector('.cmplink'); if (lk) lk.onclick = () => { copyText(location.href).then(() => { lk.textContent = T('cmpCopied'); setTimeout(() => { lk.textContent = T('cmpLink'); }, 1500); }); };
}

/* ---- 風機廠牌與業主（data/global/market_shares.json，tools/build_market_shares.py）----
   廠牌：本站逐場資料（營運中與已除役）依商轉年累計，年份跟著時間軸；業主：GEM 營運中機組的業主與持股比例（目前的持有狀況）。
   兩者都寫出覆蓋率；已知部分不到一半時加警語，不把它說成市占。 */
let MS = null, msP = null;
const MK = { sc: 'WORLD', view: 'maker', t: 'all' };
let mkYear = -1;
const MK_COL = ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181'], MK_OTHER = '#7a8494';   // dataviz 色盲檢查（dark、#101a2d）通過
const mkShown = () => ANA.kind === 'mk' && anaVisible() && !!anaEl().querySelector('.omk');
function mkIsos(sc) {
  if (sc === 'WORLD') return C.map(c => c.iso);
  if (sc.startsWith('C:')) return C.filter(c => c.cont === sc.slice(2)).map(c => c.iso);
  return [sc];
}
function mkScopeName(sc) { return sc === 'WORLD' ? T('world') : sc.startsWith('C:') ? T('cont')[sc.slice(2)] : byIso[sc] ? cname(byIso[sc]) : sc; }
function openMk(o) {
  o = o || {};
  const sc = o.sc && (o.sc === 'WORLD' || /^C:/.test(o.sc) || byIso[o.sc]) ? o.sc : (S.region || 'WORLD');
  MK.sc = sc; if (o.view === 'owner' || o.view === 'maker') MK.view = o.view; if (['all', 'on', 'off'].includes(o.t)) MK.t = o.t;
  anaOpen('mk');
  if (!msP) msP = WW.getJSON(WW.DATA.shares).then(j => { MS = j; }).catch(() => { MS = { makers: [], m: {}, owners: {} }; });
  renderMk(); msP.then(() => renderMk());
  syncURL();
}
function mkMakerAgg(isos, y, t) {
  const by = new Map(); let tot = 0, unk = 0; const adds = new Map();
  isos.forEach(iso => (MS.m[iso] || []).forEach(([yy, end, off, mi, mw]) => {
    if ((t === 'on' && off) || (t === 'off' && !off)) return;
    const live = (yy ? yy <= y : y >= DATA_Y) && (!end || end > y);
    if (live) { tot += mw; if (mi < 0) unk += mw; else by.set(mi, (by.get(mi) || 0) + mw); }
    if (yy && yy <= y && yy > y - 25) { const a = adds.get(yy) || new Map(); a.set(mi, (a.get(mi) || 0) + mw); adds.set(yy, a); }
  }));
  return { by: [...by.entries()].sort((a, b) => b[1] - a[1]), tot, unk, adds };
}
function mkBarList(rows, known, other, otherLab) {
  const max = Math.max(1, ...rows.map(r => r[1]));
  return '<div class="mklist">' + rows.map(([n, v]) => '<div class="mkrow"><span class="mkn">' + esc(n) + '</span><span class="mkb"><i style="width:' + (100 * v / max).toFixed(1) + '%"></i></span><span class="mkv">' + fmtMW(v) + '</span><span class="mkp">' + (known ? (100 * v / known).toFixed(1) + '%' : '—') + '</span></div>').join('') +
    (other > 0.5 ? '<div class="mkrow mko"><span class="mkn">' + esc(otherLab) + '</span><span class="mkb"></span><span class="mkv">' + fmtMW(other) + '</span><span class="mkp">' + (100 * other / known).toFixed(1) + '%</span></div>' : '') + '</div>';
}
function mkAddsChart(adds, topIdx, y) {
  const yrs = []; for (let k = y - 24; k <= y; k++) yrs.push(k);
  const W = 560, H = 150, PL = 44, PR = 8, PT = 8, PB = 18, bw = (W - PL - PR) / yrs.length;
  const stacks = yrs.map(k => {
    const a = adds.get(k) || new Map(), seg = [];
    topIdx.forEach((mi, j) => seg.push([MK_COL[j], a.get(mi) || 0, 1]));
    let oth = 0, unk = 0; a.forEach((v, mi) => { if (mi < 0) unk += v; else if (!topIdx.includes(mi)) oth += v; });
    seg.push([MK_OTHER, oth, 1]); seg.push([MK_OTHER, unk, 0.35]);
    return seg;
  });
  const max = Math.max(1, ...stacks.map(s => s.reduce((t, x) => t + x[1], 0)));
  const Yv = v => (H - PB) - (H - PT - PB) * v / max;
  let bars = '';
  stacks.forEach((s, i) => {
    let acc = 0; const x = PL + i * bw + 1;
    s.forEach(([col, v, op]) => { if (v <= 0) return; const y0 = Yv(acc), y1 = Yv(acc + v); acc += v;
      bars += '<rect x="' + x.toFixed(1) + '" y="' + y1.toFixed(1) + '" width="' + Math.max(1, bw - 2).toFixed(1) + '" height="' + Math.max(0.5, y0 - y1 - 0.6).toFixed(1) + '" fill="' + col + '" fill-opacity="' + op + '"><title>' + yrs[i] + ' · ' + fmtMW(v) + '</title></rect>'; });
  });
  const ticks = [0, 0.5, 1].map(f => '<line x1="' + PL + '" x2="' + (W - PR) + '" y1="' + Yv(max * f).toFixed(1) + '" y2="' + Yv(max * f).toFixed(1) + '" stroke="currentColor" stroke-opacity=".15"/><text x="' + (PL - 4) + '" y="' + (Yv(max * f) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="currentColor" opacity=".75">' + esc(fmtAxis(max * f)) + '</text>').join('');
  const lab = yrs.map((k, i) => (k % 5 === 0 || i === yrs.length - 1) ? '<text x="' + (PL + (i + 0.5) * bw).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="9" fill="currentColor" opacity=".75">' + k + '</text>' : '').join('');
  return '<svg class="cmpchart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T('mkAdds')) + '">' + ticks + bars + lab + '</svg>';
}
function renderMk() {
  if (!mkShown()) return;
  const el = anaEl().querySelector('.omk'), y = Math.floor(S.year);
  mkYear = y;
  const scs = ['WORLD'].concat(['Asia', 'Europe', 'North America', 'South America', 'Africa', 'Oceania'].map(k => 'C:' + k));
  const ctry = C.slice().sort((a, b) => cname(a).localeCompare(cname(b), lang === 'en' ? 'en' : 'zh-Hant'));
  const scSel = '<label class="oyl">' + esc(T('mkScope')) + ' <select class="mksc">' + scs.map(s => '<option value="' + esc(s) + '"' + (s === MK.sc ? ' selected' : '') + '>' + esc(mkScopeName(s)) + '</option>').join('') +
    '<option disabled>──────</option>' + ctry.map(c => '<option value="' + c.iso + '"' + (c.iso === MK.sc ? ' selected' : '') + '>' + esc(cname(c)) + '</option>').join('') + '</select></label>';
  const seg = (cls, opts, cur) => '<span class="gseg ' + cls + '" role="group">' + opts.map(([v, lab]) => '<button type="button" data-v="' + v + '" aria-pressed="' + (v === cur) + '"' + (v === cur ? ' class="active"' : '') + '>' + esc(lab) + '</button>').join('') + '</span>';
  const yrSel = MK.view === 'maker' ? '<label class="oyl">' + esc(T('mkYear')) + ' <select class="mkyear">' + YEARS.filter(v => v >= 1990).map(v => '<option' + (v === y ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></label>' : '';
  let body;
  if (!MS) body = '<div class="gnote">' + esc(T('mkLoading')) + '</div>';
  else if (MK.view === 'maker') {
    const a = mkMakerAgg(mkIsos(MK.sc), y, MK.t), known = a.tot - a.unk;
    if (!a.tot) body = '<div class="gnote">' + esc(T('mkNone')) + '</div>';
    else {
      const top = a.by.slice(0, 10).map(([mi, v]) => [MS.makers[mi] === 'Other' ? T('mkOther') : MS.makers[mi], v]);
      const other = a.by.slice(10).reduce((t, x) => t + x[1], 0), pct = known / a.tot * 100;
      const addTop = (() => { const s = new Map(); a.adds.forEach(m => m.forEach((v, mi) => { if (mi >= 0 && MS.makers[mi] !== 'Other') s.set(mi, (s.get(mi) || 0) + v); })); return [...s.entries()].sort((p, q) => q[1] - p[1]).slice(0, 5).map(x => x[0]); })();
      const leg = addTop.map((mi, j) => '<span><i style="background:' + MK_COL[j] + '"></i>' + esc(MS.makers[mi]) + '</span>').join('') + '<span><i style="background:' + MK_OTHER + '"></i>' + esc(T('mkOther')) + '</span><span><i style="background:' + MK_OTHER + ';opacity:.35"></i>' + esc(T('mkUnknown')) + '</span>';
      body = '<div class="ocov">' + esc(T('mkCov')(fmtMW(known), fmtMW(a.tot), pct.toFixed(pct < 10 ? 1 : 0), y)) + '</div>' +
        (pct < 50 ? '<div class="mkwarn">⚠ ' + esc(T('mkLow')) + '</div>' : '') +
        (known ? '<div class="mkhd"><span></span><span>' + esc(T('mkShare')) + '</span></div>' + mkBarList(top, known, other, T('mkOther')) : '') +
        (a.adds.size ? '<div class="ocov">' + esc(T('mkAdds')) + '</div>' + mkAddsChart(a.adds, addTop, y) + '<div class="mkleg">' + leg + '</div><div class="onote" style="margin-top:2px">' + esc(T('mkAddsNote')) + '</div>' : '') +
        '<div class="onote">' + esc(T('mkNoteM')) + '</div>';
    }
  } else {
    const kind = MK.t === 'off' ? 'off' : 'all', o = (MS.owners[MK.sc] || {})[kind];
    if (!o || !o.t) body = '<div class="gnote">' + esc(T('mkNone')) + '</div>';
    else {
      const top = o.top.slice(0, 15), shown = top.reduce((t, x) => t + x[1], 0), pct = o.k / o.t * 100;
      body = '<div class="ocov">' + esc(T('mkCovO')(fmtMW(o.k), fmtMW(o.t), pct.toFixed(pct < 10 ? 1 : 0))) + (MK.t === 'on' ? ' · ' + esc(T('mkOffOnly')) : '') + '</div>' +
        (pct < 50 ? '<div class="mkwarn">⚠ ' + esc(T('mkLowO')) + '</div>' : '') +
        '<div class="mkhd"><span></span><span>' + esc(T('mkShareO')) + '</span></div>' + mkBarList(top, o.k, o.k - shown, T('mkOtherOwn')) +
        '<div class="onote">' + esc(T('mkNoteO')) + '</div>';
    }
  }
  el.innerHTML = '<h2>' + esc(T('mkTitle')) + ' · ' + esc(mkScopeName(MK.sc)) + '</h2><div class="otop">' + scSel +
    seg('mkview', [['maker', T('mkMaker')], ['owner', T('mkOwner')]], MK.view) + seg('mkt', [['all', T('mkAll')], ['on', T('mkOn')], ['off', T('mkOff')]], MK.t) + yrSel +
    '<button type="button" class="cmplink">' + esc(T('cmpLink')) + '</button></div>' + body;
  el.querySelector('.mksc').onchange = e => { MK.sc = e.target.value; renderMk(); syncURL(); };
  el.querySelectorAll('.mkview button').forEach(b => b.onclick = () => { MK.view = b.dataset.v; renderMk(); syncURL(); });
  el.querySelectorAll('.mkt button').forEach(b => b.onclick = () => { MK.t = b.dataset.v; renderMk(); syncURL(); });
  const ys = el.querySelector('.mkyear'); if (ys) ys.onchange = e => { S.year = clamp(+e.target.value, Y0, Y1); syncYearUI(); renderMk(); syncURL(); };
  const lk = el.querySelector('.cmplink'); if (lk) lk.onclick = () => { copyText(location.href).then(() => { lk.textContent = T('cmpCopied'); setTimeout(() => { lk.textContent = T('cmpLink'); }, 1500); }); };
}

function stateParams() {
  const p = {};
  if (KIOSK.on) p.kiosk = KIOSK.sec === 60 ? '1' : String(KIOSK.sec);
  if (S.region !== 'WORLD') p.r = S.region;
  if (!S.playing && Math.floor(S.year) !== Y1) p.y = Math.floor(S.year);
  if (S.view !== 'map') p.v = S.view;
  if (S.mode !== 'globe') p.mode = S.mode;
  if (S.layer !== 'both') p.layer = S.layer;
  if (gtUrl) p.gt = gtUrl;
  if (S.flow) p.flow = '1';
  if (S.flow && S.flowC === 't') p.fc = 't';
  if (S.zones) p.zones = '1';
  if (S.liveCov) p.live = '1';
  if (S.ind) p.ind = S.ind;
  if (cmpShown()) p.cmp = CMP.isos.join(',');
  if (mkShown()) { p.mk = MK.sc; if (MK.view !== 'maker') p.mkv = MK.view; if (MK.t !== 'all') p.mkt = MK.t; }
  if (outShown()) { p.out = OUT.iso + '.' + OUT.view; if (isSamp() && OUT.per !== '90') p.op = OUT.per; }
  if (S.layer === 'fd' && S.fdOnly) p.fdg = S.fdOnly;
  if (focusFarm && !focusFarm.pseudo && cardItem && cardItem.kind === 'farm') p.f = focusFarm.name;
  if (cardItem && cardItem.kind === 'ms') p.ms = cardItem.m.name;
  if (focusPort && cardItem && cardItem.kind === 'port') p.port = focusPort.id;
  if (focusEvent && cardItem && cardItem.kind === 'event') p.ev = focusEvent.id;
  if (SQ.q) p.q = SQ.q;                              // 搜尋與篩選也寫進網址，可分享
  if (SQ.st.length) p.fst = SQ.st.join(',');
  if (SQ.ty.length) p.fty = SQ.ty.join(',');
  if (SQ.min) p.fmin = SQ.min;
  if (SQ.y0 || SQ.y1) p.fy = (SQ.y0 || '') + '-' + (SQ.y1 || '');
  return p;
}
function syncURL() {
  if (!active || WW.currentPage() !== 'global') return;
  clearTimeout(urlT);
  const at = location.hash;
  urlT = setTimeout(() => {
    if (!active || WW.currentPage() !== 'global' || location.hash !== at) return;     // 250 ms 內已換頁或開了別的深連結：不可覆寫
    const h = WW.hashFor('global', null, stateParams()); if (location.hash !== h) history.replaceState(history.state, '', h);     // 保留返回鍵的記號（WW.layerOpen）
  }, 250);
}
let pendingParams = null;
function applyParams(p, fromFarms) {
  if (!p) return;
  if (p.kiosk != null) kioskSet(p.kiosk);
  if (TOUR && p.tour !== '1' && !STORIES[p.tour]) tourEnd(false);     // 導覽中打開分享連結（或按上一頁）：結束導覽，與點地球、換範圍、搜尋一致
  if (p.base && ['relief', 'sat', 'plain', 'wind'].includes(p.base)) setBase(p.base);
  if (p.night != null) setNight(p.night === '1', true);      // 網址只影響這次，不改瀏覽器記住的選擇 · the URL applies to this visit only
  if ('gt' in p) { gtUrl = GT_OK.includes(p.gt) ? p.gt : null; applyTheme(); }      // 風場資料載入後的第二次套用不帶 gt，不能因此清掉 · the second pass after farms load has no gt
  if (p.mode === 'flat' || p.mode === 'globe') setMode(p.mode);
  if (p.v && ['map', 'split', 'bars'].includes(p.v)) setView(p.v);
  if (p.layer && ['both', 'on', 'off', 'fd'].includes(p.layer)) { S.layer = p.layer; $('g-layerSel').value = p.layer; layerChanged(); updateBars(true); farmLayerDirty = true; }
  S.fdOnly = S.layer === 'fd' && FD_GROUPS.includes(p.fdg) ? p.fdg : null;
  if (p.pipe != null) togglePipe(p.pipe !== '0');
  if (p.fc != null || p.flow != null) { const fc = p.fc === 't' ? 't' : 's'; if (fc !== S.flowC) { S.flowC = fc; if (FLOW && FLOW.wtex) { flowWashTex(); renderFlowLegend(); } } }
  if (p.flow != null && (p.flow === '1') !== !!S.flow) toggleFlow(p.flow === '1');
  if ((p.zones === '1') !== !!S.zones && !LITE) toggleZones(p.zones === '1');
  if (p.ships != null && (p.ships !== '0') !== !!S.ships && !LITE) toggleShips(p.ships !== '0');
  if ((p.live === '1') !== !!S.liveCov && !LITE) toggleLiveCov(p.live === '1');
  if ((p.ind || '') !== S.ind) setIndicator(p.ind || '', true);
  if (p.r && !fromFarms) setRegion(p.r);
  if (p.y && !isNaN(+p.y)) { S.year = clamp(+p.y, Y0, Y1); syncYearUI(); }
  else if (!fromFarms && p.play !== '1') { S.year = Y1; syncYearUI(); }     // 連結省略 y ＝ 最新年份（見 stateParams）
  if (p.ms) {
    const m = D.milestones.find(x => x.name === p.ms) || D.milestones.find(x => x.name.toLowerCase().startsWith(String(p.ms).toLowerCase()));
    if (m) { if (!farmsReady) { pendingParams = { ms: p.ms }; } openStop(msStop(m)); }
  }
  if (p.f) {
    if (!farmsReady) { pendingParams = Object.assign(pendingParams || {}, { f: p.f, sv: p.sv, svp: p.svp }); }
    else { const f = D.farms.find(x => x.name === p.f && x.src === 0) || D.farms.find(x => x.name === p.f) || D.farms.find(x => x.name.toLowerCase().startsWith(String(p.f).toLowerCase())); if (f) { selectFarm(f); if (p.sv === '1' && !f.pseudo && !f.pipe) openScene(f, null, p.svp); } }
  }
  if (!fromFarms) {                          // 網址即狀態：套用連結裡的搜尋條件，連結沒有就清空
    const had = fsActive();
    SQ.q = String(p.q || '').slice(0, 100);
    SQ.st = String(p.fst || '').split(',').filter(k => SQ_ST.includes(k));
    SQ.ty = String(p.fty || '').split(',').filter(k => SQ_TY.includes(k));
    SQ.min = SQ_MIN.includes(+p.fmin) ? +p.fmin : 0;
    const fy = String(p.fy || '').split('-'); SQ.y0 = clamp(+fy[0] || 0, 0, 2100); SQ.y1 = clamp(+fy[1] || 0, 0, 2100);
    if (had || fsActive()) {
      fsRev++; fsTokens = fold(SQ.q).split(/\s+/).filter(Boolean); SQ.limit = 200; farmLayerDirty = true; hudCache = '';
      if (fsActive() && !p.f && !p.ms && !p.port && !p.ev) { expandPanel(); setPanelTab('farms'); } else renderFarmList();   // 分享的搜尋連結：直接看到結果
    }
  }
  if (!fromFarms && !p.tour) {                // 網址沒有卡片或分析（例如按上一頁回到開卡片前）：關掉 · a URL without a card or analysis closes it (e.g. Back)
    if (cardItem && !p.f && !p.ms && !p.port && !p.ev) closeCard();
    if (ANA.kind && !p.out && !p.cmp && !p.mk) anaClose();
  }
  if (p.port) { if (!portsReady) pendingPort = p.port; else { const pt = PORTS.find(x => x.id === p.port); if (pt) selectPort(pt); } }
  if (p.ev) { if (!eventsReady) pendingEvent = p.ev; else { const e = EVENTS.find(x => x.id === p.ev); if (e) selectEvent(e); } }
  if (p.out) { const [oi, ov] = String(p.out).split('.'); openOutput({ iso: oi, view: ov, per: OUT_PER.includes(p.op) ? p.op : '90' }); }
  if (p.cmp) openCompare(String(p.cmp).split(',').map(x => x.trim().toUpperCase()));
  if (p.mk) openMk({ sc: /^C:|^WORLD$/.test(p.mk) ? p.mk : String(p.mk).toUpperCase(), view: p.mkv === 'owner' ? 'owner' : 'maker', t: p.mkt });
  if (p.play === '1') { if (!p.y) S.year = Y0; setPlaying(true); }
  if (p.tour === '1' || STORIES[p.tour]) { const k = STORIES[p.tour] ? p.tour : null; if (farmsReady) tourStart(k); else pendingParams = Object.assign(pendingParams || {}, { tour: p.tour }); }
}

/* ================= UI wiring ================= */
function wireUI() {
  labelsEl = $('g-labels');
  controls.addEventListener('start', () => { S.dragging = true; camTween = null; framedFarm = null; if (TOUR && !TOUR.paused) tourPause(true); });
  controls.addEventListener('end', () => { S.dragging = false; });
  canvas.addEventListener('mousemove', ev => {
    if (ev.buttons) { hideTip(); return; }
    const h = pick(ev), pane = $('g-mapPane');
    hoverMs = h && h.ms ? h.ms : null;
    if (!h) {
      const g = S.liveCov && S.view !== 'bars' && groundAt(ev), iso = g && countryAt(g.lon, g.lat);      // 涵蓋範圍圖層：滑過陸地也顯示該國的涵蓋範圍
      if (iso && byIso[iso]) {
        canvas.style.cursor = 'pointer';
        const reg = cvgRegions(iso).length ? cvgRegionAt(iso, g.lon, g.lat) : null, key = 'v' + iso + (reg ? reg.id : '');
        if (hoverKey === key) { moveTip(ev, pane); return; }
        hoverKey = key; showTip(ev, '<b>' + esc(cname(byIso[iso])) + (reg ? ' · ' + esc(regName(reg)) : '') + '</b>' + cvgTip(iso, g.lon, g.lat), pane); return;
      }
      hideTip(); canvas.style.cursor = 'grab'; return;
    }
    canvas.style.cursor = 'pointer';
    const key = h.farm ? 'f' + h.farm.name + h.farm.lat : h.ms ? 'm' + h.ms.name : 'c' + h.country.iso;
    if (key === hoverKey) { moveTip(ev, pane); return; }
    hoverKey = key; clearTimeout(hoverTimer);
    if (h.farm) {
      showTip(ev, tipFarm(h.farm), pane);
      const f = h.farm;
      hoverTimer = setTimeout(() => { itemPhoto(farmItem(f)).then(p => { if (hoverKey === key && p) { $('g-tip').innerHTML = tipFarm(f, p); } }); }, 350);
    } else if (h.ms) showTip(ev, tipMs(h.ms), pane);
    else showTip(ev, tipCountry(h.country), pane);
  });
  canvas.addEventListener('mouseleave', hideTip);
  const woke = () => { S.lastInput = performance.now(); };
  ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart'].forEach(t => window.addEventListener(t, woke, { passive: true }));
  let downAt = null;
  canvas.tabIndex = 0;              // 點過地圖後，空白鍵／方向鍵等快捷鍵即可使用
  canvas.addEventListener('pointerdown', ev => { downAt = { x: ev.clientX, y: ev.clientY, t: performance.now() }; canvas.focus({ preventScroll: true }); });
  canvas.addEventListener('pointerup', ev => {
    if (!downAt) return; const d = Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y), dtm = performance.now() - downAt.t; downAt = null;
    if (d > 6 || dtm > 600) return;
    hideTip();
    if (TOUR) { tourEnd(false); }
    const h = pick(ev);
    if (h && h.farm) { selectFarm(h.farm); return; }
    if (h && h.ms) { openStop(msStop(h.ms)); return; }
    if (h && h.country) { closeCard(); setRegion(h.country.iso); return; }
    const g = groundAt(ev); if (!g) return;
    const iso = countryAt(g.lon, g.lat);
    if (iso && iso !== S.region && byIso[iso]) { closeCard(); setRegion(iso); return; }
    const alt = curAlt(); flyToLonLat(g.lon, g.lat, Math.max(S.mode === 'globe' ? G_MIN_ALT : 0.2, alt * 0.45), 1.1);
  });
  $('g-infoCard').querySelector('.gx').onclick = () => { if (TOUR) tourEnd(); closeCard(); };
  $('g-infoCard').querySelector('.cnp').onclick = () => navStep(-1); $('g-infoCard').querySelector('.cnn').onclick = () => navStep(1);
  const tb = $('g-tourBar');
  tb.querySelector('.tprev').onclick = () => TOUR && tourShowStop(TOUR.i - 1);
  tb.querySelector('.tnext').onclick = () => TOUR && tourShowStop(TOUR.i + 1);
  tb.querySelector('.tp').onclick = () => TOUR && tourPause(!TOUR.paused);
  tb.querySelector('.tx').onclick = () => { tourEnd(false); closeCard(); };
  $('g-btnTour').onclick = e => { e.stopPropagation(); if (TOUR) { tourEnd(false); closeCard(); } else tourMenu(); };
  document.addEventListener('click', e => { const m = $('g-tourMenu'); if (m && !m.hidden && !m.contains(e.target)) m.hidden = true; });
  host.appendChild($('g-pList')); host.appendChild($('g-pAna2'));                       // 側欄有 backdrop-filter，會把固定定位的選單關在裡面：搬到 #globe 下
  MENUS.forEach(([b]) => { $(b).onclick = e => { e.stopPropagation(); menuOpen(b, menuOpenId() !== b); }; });
  document.addEventListener('click', e => { if (menuOpenId() && !e.target.closest('.gmenu')) menuOpen(null, false); });
  $('g-pAna').addEventListener('click', e => { if (e.target.closest('button')) menuOpen(null, false); });
  $('g-pList').addEventListener('click', e => { if (e.target.closest('button')) menuOpen(null, false); });
  $('g-pAna2').addEventListener('click', e => { if (e.target.closest('button')) menuOpen(null, false); });
  $('g-pnOut').onclick = () => $('g-btnOut').onclick(); $('g-pnCmp').onclick = () => $('g-btnCmp').onclick(); $('g-pnMk').onclick = () => $('g-btnMk').onclick();
  window.addEventListener('resize', () => { if (menuOpenId()) menuOpen(null, false); });
  $('g-tabProf').onclick = () => setPanelTab('prof'); $('g-tabMs').onclick = () => setPanelTab('ms'); $('g-tabFarms').onclick = () => setPanelTab('farms'); $('g-tabPipe').onclick = () => setPanelTab('pipe'); $('g-tabPorts').onclick = () => setPanelTab('ports'); $('g-tabEvents').onclick = () => setPanelTab('events');
  if (LITE) setPanelTab('farms');
  $('g-msToggle').onclick = e => { const p = $('g-msPanel'); S.splitFold = false; p.classList.toggle('collapsed'); e.currentTarget.textContent = p.classList.contains('collapsed') ? '+' : '–'; };
  if (!PHONE && window.innerWidth < 700) { $('g-msPanel').classList.add('collapsed'); $('g-msToggle').textContent = '+'; }
  if (PHONE) phoneSetup();
  $('g-play').onclick = () => setPlaying(!S.playing);
  $('g-slider').oninput = () => { if (TOUR) tourPause(true); S.year = parseFloat($('g-slider').value); syncYearUI(); };
  $('g-slider').onchange = () => syncURL();
  $('g-speedSel').onchange = e => { S.speed = parseFloat(e.target.value); };
  $('g-layerSel').onchange = e => { S.layer = e.target.value; if (S.layer !== 'fd') S.fdOnly = null; layerChanged(); updateBars(true); updateClusters(0, true); farmLayerDirty = true; renderPipeList(true); if (cardItem && cardItem.kind === 'farm') renderCard(cardItem); syncURL(); };
  $('g-densSel').onchange = e => { S.density = +e.target.value; };
  $('g-regionSel').onchange = e => { if (TOUR) tourEnd(false); closeCard(); setRegion(e.target.value); };
  $('g-baseSel').onchange = e => setBase(e.target.value);
  $('g-themeSel').onchange = e => setThemePref(e.target.value);
  $('g-btnFlow').onclick = () => toggleFlow();
  $('g-btnZones').onclick = () => toggleZones();
  $('g-btnLiveCov').onclick = () => toggleLiveCov();
  $('g-btnOut').onclick = () => openOutput({ iso: OUT_ISO.includes(S.region) ? S.region : OUT.iso });
  $('g-btnCmp').onclick = () => openCompare(CMP.isos.length ? CMP.isos : [byIso[S.region] ? S.region : 'TWN']);
  $('g-btnMk').onclick = () => openMk({ sc: S.region });
  $('g-indSel').onchange = e => setIndicator(e.target.value);
  $('g-btnPipe').onclick = () => { togglePipe(); if (S.pipe && S.year < Y1 - 0.02 && !S.playing) { S.year = Y1; syncYearUI(); } if (S.pipe) setPanelTab('pipe'); };
  $('g-btnPipe').classList.toggle('active', S.pipe); $('g-btnPipe').setAttribute('aria-pressed', S.pipe ? 'true' : 'false');
  $('g-btnPorts').onclick = () => { togglePorts(); if (S.ports) setPanelTab('ports'); };
  togglePorts(S.ports);
  $('g-btnShips').onclick = () => toggleShips();
  toggleShips(S.ships);
  $('g-btnEvents').onclick = () => { toggleEvents(); if (S.events) setPanelTab('events'); };
  toggleEvents(S.events);
  $('g-btnSearch').onclick = () => { if (!$('g-pSearch').hidden) menuOpen(null, false); else qsOpen(); };
  $('g-qs').oninput = () => { clearTimeout(QS.t); QS.t = setTimeout(qsRender, 90); };
  $('g-qs').onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (QS.items.length) { QS.act = (QS.act + (e.key === 'ArrowDown' ? 1 : -1) + QS.items.length) % QS.items.length; qsMark(); } }
    else if (e.key === 'Enter') { e.preventDefault(); clearTimeout(QS.t); if ($('g-qs').value.trim() !== QS.q || !QS.items.length) qsRender(); if (QS.act >= 0) qsGo(QS.act); else if (QS.q) qsAll(); }
  };
  $('g-qsList').onclick = e => { const o = e.target.closest('.qso'); if (o) qsGo(+o.dataset.i); };
  $('g-qsList').onmousemove = e => { const o = e.target.closest('.qso'); if (o && +o.dataset.i !== QS.act) { QS.act = +o.dataset.i; qsMark(); } };
  $('g-btnShot').onclick = () => shotStart();
  $('g-btnNight').onclick = () => setNight(!NIGHT.on);
  setNight(WW.store.get('ww_globe_night', '0') === '1', true);
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(t => window.addEventListener(t, kioskInput, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', kioskWake);
  $('g-zIn').onclick = () => zoomBy(0.5); $('g-zOut').onclick = () => zoomBy(2); $('g-zHome').onclick = recentre; $('g-zWorld').onclick = goWorld;
  if (navigator.geolocation) { $('g-btnNear').hidden = false; $('g-btnNear').onclick = nearMe; }
  document.querySelectorAll('#g-viewSeg button').forEach(b => b.onclick = () => setView(b.dataset.view));
  document.querySelectorAll('#g-modeSeg button').forEach(b => b.onclick = () => setMode(b.dataset.mode));
  $('g-btnRotate').onclick = () => setRotate(!S.rotate);
  $('g-btnSources').onclick = showSources;
  $('g-modalClose').onclick = () => { $('g-modal').classList.remove('show'); if (ANA.big) ANA.kind = null; syncURL(); };
  /* 返回鍵先關掉資訊卡與視窗：自己點開的才記一筆上一頁（導覽中、或由網址打開的不記）；用 ✕／Esc 關掉時退掉那一筆
     Back closes the info card or dialog first: only ones you open yourself add a history entry (not during a tour or from a URL); ✕/Esc drops it again */
  [['g-infoCard', /[?&](f|ms|port|ev)=/, closeCard], ['g-modal', /[?&](out|cmp|mk)=/, () => $('g-modalClose').click()]].forEach(([id, re, close]) => {
    const el = $(id); let on = el.classList.contains('show');
    new MutationObserver(() => {
      const now = el.classList.contains('show'); if (now === on) return; on = now;
      const user = id === 'g-modal' && ANA.user; if (id === 'g-modal') ANA.user = false;
      if (now) { if (active && !TOUR && (user || !re.test(location.hash))) WW.layerOpen(id, close); }
      else WW.layerClosed(id);
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
  });
  window.addEventListener('popstate', () => { if (active) syncURL(); });     // 回到記號前的那一筆：網址換成目前的狀態
  $('g-modal').onclick = e => { if (e.target.id === 'g-modal') { e.target.classList.remove('show'); if (ANA.big) ANA.kind = null; syncURL(); } };
  window.addEventListener('keydown', e => {
    if (!active || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape') {        // Esc 不論焦點在哪都有效：先關任務卡與快捷鍵說明，再關工具列選單，再關來源說明，再關資訊卡／導覽
      if (welcomeSkip()) return;
      if (!$('g-keys').hidden) { keysShow(false); return; }
      if (menuOpenId()) { const b = menuOpenId(); menuOpen(null, false); $(b).focus(); return; }
      if ($('g-modal').classList.contains('show')) { const wasOut = outShown(), wasCmp = cmpShown(), wasMk = mkShown(); $('g-modal').classList.remove('show'); if (ANA.big) ANA.kind = null; $('g-' + (wasOut ? 'btnOut' : wasCmp ? 'btnCmp' : wasMk ? 'btnMk' : 'btnSources')).focus(); syncURL(); return; }
      if (ANA.kind && !ANA.big && panelTab === 'ana') { anaClose(); return; }
      if (TOUR) tourEnd(false); if (cardItem) closeCard(); return;
    }
    const tg = e.target.tagName;
    if ((e.key === '[' || e.key === ']') && cardNav && tg !== 'INPUT' && tg !== 'SELECT' && tg !== 'TEXTAREA' && !$('g-modal').classList.contains('show') && $('g-keys').hidden) {   // 焦點在按鈕上也有效
      e.preventDefault(); navStep(e.key === ']' ? 1 : -1); return;
    }
    if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA' || tg === 'BUTTON' || tg === 'A') return;
    if (e.key === '/') { e.preventDefault(); qsOpen(); return; }
    if (e.key === '?') { e.preventDefault(); keysShow(); return; }
    if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomBy(0.5); return; }
    if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomBy(2); return; }
    if (e.key === 'Home') { e.preventDefault(); goWorld(); return; }
    if (e.code === 'Space') { e.preventDefault(); if (TOUR) tourPause(!TOUR.paused); else setPlaying(!S.playing); }
    if (e.key === 'ArrowRight') { if (TOUR) tourShowStop(TOUR.i + 1); else { S.year = Math.min(Y1, Math.floor(S.year) + 1); syncYearUI(); } }
    if (e.key === 'ArrowLeft') { if (TOUR) tourShowStop(TOUR.i - 1); else { S.year = Math.max(Y0, Math.ceil(S.year) - 1); syncYearUI(); } }
  });
}

/* ================= 首次進入的任務卡 =================
   沒帶網址參數第一次打開時，先給四個起點（探索、比較、即時、故事）取代 1980 年自動播放；看過一次就記在 localStorage，
   之後沒帶參數照舊自動播放，「導覽」選單的「任務卡」可再打開。單檔公開版沒有（沒有導覽與即時）。
   First-visit task cards: with no URL parameters the first visit shows four starting points instead of the 1980 autoplay; the choice is
   remembered, later visits autoplay as before, and "Start cards" in the Tour menu reopens them. Not in the public single-file copy. */
const WELCOME_KEY = 'ww_globe_seen';
function welcomeShow() {
  const w = $('g-welcome'); if (!w || LITE) return;
  const card = (k, icon, t, s) => '<button type="button" class="wcard" data-k="' + k + '"><i>' + icon + '</i><b>' + esc(T(t)) + '</b><span>' + esc(T(s)) + '</span></button>';
  const chips = Object.keys(STORIES).map(k => '<button type="button" class="wchip" data-story="' + k + '" title="' + esc(T('tourStoryT')[k]) + '">★ ' + esc(T('tourStory')[k]) + '</button>').join('') +
    '<button type="button" class="wchip" data-story="">' + esc(T('tourAuto')) + '</button>';
  w.innerHTML = '<div class="wbox" role="dialog" aria-modal="true" aria-labelledby="g-wTitle"><button type="button" class="gx wx" aria-label="close">✕</button>' +
    '<h2 id="g-wTitle">' + esc(T('wTitle')) + '</h2><p class="wsub">' + esc(T('wSub')) + '</p><div class="wgrid">' +
    card('explore', '▶', 'wExplore', 'wExploreS') + card('cmp', '⚖', 'wCmp', 'wCmpS') + card('live', '●', 'wLive', 'wLiveS') +
    '<div class="wcard wstory"><i>★</i><b>' + esc(T('wStory')) + '</b><span>' + esc(T('wStoryS')) + '</span><div class="wchips">' + chips + '</div></div>' +
    '</div><div class="wfoot"><button type="button" class="wskip">' + esc(T('wSkip')) + '</button><span class="gnote">' + esc(T('wAgain')) + '</span></div></div>';
  w.hidden = false;
  WW.store.set(WELCOME_KEY, '1');
  w.querySelector('.wx').onclick = welcomeSkip; w.querySelector('.wskip').onclick = welcomeSkip;
  w.onclick = e => { if (e.target === w) welcomeSkip(); };
  w.querySelectorAll('.wcard[data-k]').forEach(b => { b.onclick = () => { welcomeHide(); welcomeDo(b.dataset.k); }; });
  w.querySelectorAll('.wchip').forEach(b => { b.onclick = () => { welcomeHide(); tourStart(b.dataset.story || null); }; });
  w.querySelector('.wcard').focus();
}
function welcomeHide() { const w = $('g-welcome'); if (!w || w.hidden) return false; w.hidden = true; w.innerHTML = ''; return true; }
/* 沒選起點就關掉（✕、Esc、點背景、「直接看現在的地圖」）：時間軸還停在 1980 年時跳到最新年份，否則地圖是空的、選了國家也只看到 0 MW；
   已經在別的年份或正在播放（從「導覽」選單再打開任務卡）就不動。
   Closing the cards without picking one jumps from a paused 1980 to the latest year, so the map is not empty; any other state is left alone. */
function welcomeSkip() {
  if (!welcomeHide()) return false;
  if (S.year === Y0 && !S.playing && !TOUR) { S.year = Y1; syncYearUI(); syncURL(); }
  return true;
}
function welcomeDo(k) {
  if (k === 'explore') { if (TOUR) tourEnd(false); closeCard(); if (S.region !== 'WORLD') setRegion('WORLD'); S.year = Y0; syncYearUI(); setPlaying(true); }
  else if (k === 'cmp') { S.year = Y1; syncYearUI(); openCompare(['TWN', 'CHN', 'USA', 'DNK']); }
  else if (k === 'live') { closeCard(); S.year = Y1; syncYearUI(); if (S.region !== 'WORLD') setRegion('WORLD'); if (!S.liveCov) toggleLiveCov(true); expandPanel(); setPanelTab('prof'); syncURL(); }
}

/* ================= 手機底部抽屜（≤640px） =================
   地圖永遠全螢幕；工具列浮在上緣只留範圍、搜尋、圖層與「⋯」（其餘收在 ⋯ 裡）；時間軸、讀數、側欄與卡片都搬進底部抽屜，
   三段高度：0 只有把手列（播放鍵、年份、數字、滑桿）、1 半開（側欄或卡片）、2 全開。拖把手或側欄標題列換段，點把手在 0／1 之間切換。
   Phone bottom drawer: the map stays full screen, the toolbar floats at the top edge, and the timeline, readout, panel and card live in a
   drawer with three heights (handle only / half / full). Drag the handle or the panel header, or tap the grip. */
let drawerHv = 0;
function drawerSet(h) {
  const dr = $('g-drawer'); if (!dr) return;
  drawerHv = clamp(h, 0, 2);
  dr.classList.remove('dh0', 'dh1', 'dh2'); dr.classList.add('dh' + drawerHv);     // 不用 h0–h2：網站的 .h1／.h2 是標題樣式（粗體大字），會讓抽屜裡的字全變粗 · not h0–h2: the site's .h1/.h2 are heading styles
  dr.querySelector('.gdgrip').setAttribute('aria-expanded', drawerHv ? 'true' : 'false');
  if (drawerHv === 0) menuOpen(null, false);
}
function phoneSetup() {
  const dr = document.createElement('div'); dr.id = 'g-drawer'; dr.className = 'dh0';
  dr.innerHTML = '<div class="gdh"><button type="button" class="gdgrip" aria-expanded="false" aria-label="' + esc(T('drawer')) + '"><i></i></button><div class="gdrow"></div></div>';
  const hd = dr.querySelector('.gdh'), row = dr.querySelector('.gdrow');
  row.append($('g-play'), $('g-yearNow'), $('g-worldStat'));
  hd.appendChild($('g-slider'));
  const at = $('g-attr'); hd.appendChild(at); at.onclick = () => at.classList.toggle('open');     // 出處列放進把手列（不再壓在地圖上緣的記號上），點一下看全文
  dr.append($('g-msPanel'), $('g-infoCard'));
  $('g-stage').appendChild(dr);
  $('g-bottom').hidden = true;
  const top = $('g-top'), sp = $('g-speedSel').parentNode; sp.classList.add('gphx'); top.insertBefore(sp, $('g-btnSources'));   // 速度選單收進 ⋯
  $('g-btnMore').onclick = e => { const on = top.classList.toggle('more'); e.currentTarget.setAttribute('aria-expanded', on ? 'true' : 'false'); menuOpen(null, false); };
  // 圖例與提示放在浮動工具列下面：工具列換行或展開 ⋯ 時跟著往下 · legends and notices sit below the floating toolbar, whatever its height
  const topH = () => $('globe').style.setProperty('--gtopH', top.offsetHeight + 'px');
  if (window.ResizeObserver) new ResizeObserver(topH).observe(top); topH();
  let y0 = null, h0 = 0, dragT = 0;
  const toggle = () => { if (Date.now() - dragT < 400) return; drawerSet(drawerHv ? 0 : 1); };   // 拖完接著的 click 不算
  dr.querySelector('.gdgrip').onclick = toggle;
  $('g-worldStat').onclick = toggle;
  // 拖曳：把手列（滑桿與播放鍵除外）或側欄標題列，上下超過 30px 就換一段 · drag to change height
  const down = e => { if (e.target.closest('#g-slider,#g-play,select,input')) return; y0 = e.clientY; h0 = drawerHv; };
  const up = e => { if (y0 === null) return; const dy = y0 - e.clientY; y0 = null; if (Math.abs(dy) > 30) { dragT = Date.now(); drawerSet(h0 + (dy > 0 ? 1 : -1)); } };
  [hd, $('g-msPanel').querySelector('.ph')].forEach(el => { el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { y0 = null; }); });
}

/* ================= page lifecycle ================= */
WW.globe = {
  ready,
  enter(r) {
    active = true;
    ready.then(() => {
      if (!active) return;
      if (loadingEl && loadingEl.parentNode) loadingEl.remove();
      resize(); start();
      clearInterval(intlTimer);
      if (!LITE) { loadIntl(); intlTimer = setInterval(() => { if (active) loadIntl(); }, 5 * 60e3); }   // 每 5 分鐘重抓澳洲、加拿大即時資料
      const p = r && r.params ? r.params : {};
      const hasParams = Object.keys(p).length > 0;
      if (hasParams) applyParams(p);
      else if (firstEnter && !LITE && !WW.store.get(WELCOME_KEY)) welcomeShow();                        // 第一次來：任務卡取代自動播放
      else if (firstEnter) setTimeout(() => { if (active && !TOUR && S.year === Y0 && !S.playing) setPlaying(true); }, 900);
      if (!hasParams && fsActive()) syncURL();          // 回到本頁時網址補上仍有效的搜尋條件
      firstEnter = false;
      if (lang !== WW.lang) { lang = WW.lang; applyI18n(); }
    }, e => {
      console.error(e);
      if (loadingEl) loadingEl.textContent = L('全球資料載入失敗，請檢查網路後重新整理。', 'Global data failed to load. Check your connection and reload.');
    });
  },
  leave() { if (WW.scene && WW.scene.isOpen()) WW.scene.close(); active = false; clearTimeout(urlT); clearInterval(intlTimer); intlTimer = null; stop(); setPlaying(false); if (TOUR) tourPause(true); hideTip(); },
  api: () => ({ S, D, setRegion, selectFarm, tourStart, setMode, setBase, drawerSet, welcomeShow, flyToLonLat, curAlt, FL, clusters, wikiPageOk, wikiScore, get portArcs() { return portArcs; }, get TOUR() { return TOUR; },
    cam: () => { const f = focusLonLat(); return { lon: +f.lon.toFixed(3), lat: +f.lat.toFixed(3), alt: +curAlt().toFixed(1), frames: S.frames || 0, rotate: S.rotate }; },
    night: () => ({ on: NIGHT.on, k: NIGHT_U.uNight.value, sun: NIGHT.sun, lights: !!NIGHT.tex }), setNight, growYear, sceneDims: f => sceneHooks().dims(f), grow: () => ({ ripples: GROW.live.length, cap: $('g-cap').classList.contains('show') ? $('g-cap').textContent : '' }),
    shot: () => new Promise(res => { if (!shotStart(res)) res(null); }), shotCredits, kiosk: () => ({ on: KIOSK.on, sec: KIOSK.sec, attract: KIOSK.attract, step: KIOSK.step }), kioskBegin, kioskSet,
    // 數字圈的狀態（冒煙測試用）：畫出的每一顆的總數、併進數字圈卻還畫著自己記號的數目（應為 0）· count-bubble state for the smoke test: each drawn bubble's total and the merged markers still drawn on their own (must be 0)
    dots: () => ({ on: clusOn, bubbles: clusPool.slice(0, clusShown).map(b => ({ n: b._c.dn, k: b._c.dk.slice(), text: b.textContent })), stray: PORTS.concat(EVENTS).filter(o => o._vis && o._cl && (o._cl.host || o._cl).dn > 1).length }),
    light: () => ({ theme: GT, amb: ambL.intensity, sun: sunL.intensity, fill: fillL.intensity, shade: SHADE[GT][3] }),
    patchState: () => ({ info: patchInfo, tiles: tileAttrOn, visible: !!(patch && patch.visible), shift: patch ? patch.position.length() : 0, cache: tileCache.size, ok: [...tileCache.values()].filter(t => t.ok).length }) })
};
WW.onLang(l => { lang = l; if (D) { applyI18n(); updateBars(true); if (cardItem) renderCard(cardItem); } });
if (WW.live) WW.live.onUpdate(() => { farmLayerDirty = true; if (active && panelTab === 'prof' && S.region === 'TWN') renderProfile(); if (active && cardItem && cardItem.iso === 'TWN') refreshLiveBox(); });
})();
