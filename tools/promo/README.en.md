# Promo video: the global wind power globe

English (this page) ｜ [中文](./README.md)

Scripts for the roughly three-minute introduction video made in October 2026 (Chinese and English versions, 1920×1080, 30 fps).
The finished files are about 70 MB (about 27 MB for the shareable copies) and are not kept in git; rebuild them with these scripts when needed.

## Content rules

- For now the video does not say "open source" and shows no URL (the owner's decision in October 2026; this may change later).
- The themed exhibition videos (offshore wind from seabed to sea surface, ports and supply chain, events and lessons, key farms and milestones, Taiwan, the globe tour; one Chinese and one English edition each) may end with a QR code to the site (approved by the owner on 16 Nov 2026); the events video leaves out events from the three years before production and covers all countries without singling out Taiwan.
- The figures on the captions (countries, farms, turbines, events, milestones and so on) are from the time of making. Before rebuilding,
  check them against the site and update the captions in `capture.py` (`SCENES` and `CAP_EN`) and the content of `make_scenes.py` and `make_scenes_en.py`.
- The background music is the intro-video skill's default track and is not in the repo.

## Requirements

- Python 3, Playwright (Chromium) and ffmpeg.
- The intro-video skill, which provides the scene template, the virtual clock and the render and assemble scripts. Point `INTRO_VIDEO_DIR`
  at the skill's folder, or keep it under `~/.claude/skills/` or `~/.claude/plugins/` so `skill_path.py` finds it (old copies in `.trash` do not count).
- Optional environment variables: `PROMO_BASE` (the site to record, default `http://localhost:8765/`) and `CHROMIUM_PATH` (Playwright's own Chromium when unset).

## Files

| File | Purpose |
|---|---|
| `capture.py` | Records the globe (12 clips): captures the real site frame by frame on a virtual clock and overlays the captions, into `work/` (English: `work_en/`); the page's date and time are the real time of the recording, so every "N min ago" on screen is true |
| `hero.py` | The full-screen hero image for the opening and closing, `assets/hero_globe.png` |
| `make_scenes.py`, `make_scenes_en.py` | HTML for the 6 designed scenes (opening, why, claim, scale, portable, closing) |
| `storyboard.json`, `storyboard_en.json` | Order, length and transitions of all 18 scenes |
| `storyboard_design.json`, `storyboard_design_en.json` | The 6 designed scenes only, for the renderer |
| `skill_path.py` | Finds the intro-video skill |
| `themes.py` | Themed tour videos for exhibitions (see "Themed tour videos" below): each theme's recorded clips, title and end cards (with the QR code) and assembly |
| `history_film.py` | Exhibition cut of the wind-milestones film: a 4-second clip of the real globe after every chapter and a QR end card (see "Wind milestones film" below) |

## Steps

```bash
# 1. Serve the repo root locally (capture.py records this by default)
python3 -m http.server 8765 &

# 2. Hero image, globe clips, designed scenes
cd tools/promo
S=$(python3 -c "from skill_path import intro_video_dir; print(intro_video_dir())")/scripts
python3 hero.py
python3 capture.py                    # English: --lang en; one clip: --only s05_taiwan; a few test frames: --preview
python3 make_scenes.py && python3 make_scenes_en.py
python3 $S/render_scenes.py storyboard_design.json --workdir work           # English: storyboard_design_en.json --workdir work_en

# 3. Assemble (with the default music)
python3 $S/assemble_video.py storyboard.json --workdir work --out windfarmTaiwan_globe_promo.mp4 --music default
python3 $S/assemble_video.py storyboard_en.json --workdir work_en --out windfarmTaiwan_globe_promo_en.mp4 --music default

# 4. Shareable copy (about 27 MB: two-pass encode, 1,150 kbps video)
ffmpeg -y -i windfarmTaiwan_globe_promo.mp4 -c:v libx264 -preset slow -b:v 1150k -pass 1 -passlogfile zh -an -f null /dev/null
ffmpeg -y -i windfarmTaiwan_globe_promo.mp4 -c:v libx264 -preset slow -b:v 1150k -pass 2 -passlogfile zh \
  -c:a aac -b:a 96k -movflags +faststart windfarmTaiwan_globe_promo_share.mp4
```

The globe clips are captured with SwiftShader software rendering, about 5–12 minutes per clip and about 1.5 hours for all 12.
After each clip, `work/check_<clip>.png` holds a frame near its end for checking that captions and content do not overlap.
Intermediate files (`work*/`, `assets/`, the generated `s*.html`) and the videos are in `.gitignore` and stay out of git.

## Themed tour videos (for exhibitions)

The owner approved five on 16 Nov 2026, each 60–90 seconds in a Chinese and an English edition: ① offshore wind from seabed to sea surface, ② ports and the supply chain, ③ events and lessons, ④ key farms and milestones, ⑤ Taiwan.
The weekly schedule makes one at a time, in that order; finished themes live in `THEMES` in `themes.py`. On 11 Dec 2026 the owner asked for one more, a 90-second "globe tour" (⑥, one pass through the globe's main features).

- No voice-over; captions larger than in the introduction video; the film fades in from and out to the same dark background so it can loop.
- The end card carries a QR code to the site (an SVG made with the `qrcode` package, no Pillow needed, pointing at `https://dofliu.github.io/windfarmTaiwan/`).
- Captions avoid figures that go stale; when one is needed it is computed from the site's data, never hard-coded. Vessel shots always say "illustrative, not live positions, not to scale".
- The events video leaves out events from the three years before production and covers all countries without singling out Taiwan: `EV_Y` in `themes.py` holds the timeline at an earlier year (events filter by whole year), and the captions say only what the event summaries say.
- The milestones film uses only milestones from `wind_global.json` (exact names), and its captions give only the years, ratings and rotor sizes their summaries state.
- A clip may set `ls`: layer toggles written to browser storage before the page opens (e.g. `QUIET` turns events and vessels off in the ports film), for layers the URL parameters do not control.
- A clip may set `pos` to place the caption: top centre by default, `'bl'` bottom left, `'b'` bottom centre (clear of the credit line at the bottom), `'l'` on the left (for world views, clear of the globe and of the milestone captions the timeline shows at the top); `\n` breaks the title and the subline in every position. `pad=[left, right]` gives the bounds the caption is centred in (with `'l'`, `pad[0]` is the maximum width): use it to centre the caption on the map when a card or the side panel is on the right. `zoom` (e.g. `.85`) shrinks the whole caption.
- Move the camera with `fly(longitude, latitude, altitude, seconds)` (the site's own flight, smoother than the wheel; the altitude stays as it is when omitted). A card's Wikipedia summary needs Wikipedia to be reachable: where the recording environment cannot reach it or is rate-limited (HTTP 429), the card shows a "cannot reach Wikipedia" line near its end, and on a short card (milestones, small farms such as Vindeby) that line is in view, so never rest on such a card — use the milestone captions that appear by themselves while the timeline plays, and start a story tour at a stop with a longer card with `tour(name, stops to skip)`. From 16 Dec 2026 the recording hides that line (the caption script in `capture.py`: it comes from the recording environment, not from what visitors see) and a summary still shows when the lookup works; when rate-limited the card simply has no summary, so a short card still looks empty.
- While recording, the page's date and time are real (animation still runs on the virtual clock), so the "N min ago" under "Wind output right now" and the freshness of live data are shown as they are; refresh the live data first when it is old (`git pull`, or fetch it locally as in the next point).
- Sea-level clips (`o4_sea`, `p5_sail`, `t4_sea`, `g3_sea`) take `**SV` and set their acts with `sv(time of "On deck", start of the look-around, its seconds, degrees, time of "Nacelle top")`: open on the overview → on deck → drag the picture to look around (`look()` in `capture.py`, a real mouse drag; positive degrees look right) → nacelle top. `ready` in `SV` makes the recording wait until imagery and terrain have loaded (120 s at most), and `info` prints the ground state on the line after the take: only `"ground":"ok"` counts, `"flat"` means the elevation did not load and the take must be redone; `"real":true` means the turbines stand at real positions (the condition for a caption saying so). The caption sits bottom right (`pos='b', pad=[1090, 90], zoom=.85`, one-line Chinese titles, English titles of two lines at most): clear of the move pad at the bottom centre, the mini-map bottom left, the compass and credit line bottom right, and the tower bases on the horizon at deck level. The direction and angle of the look were chosen farm by farm (towards the inside of the farm, the turbine beside you staying in frame); when the farm or its entry stop changes, look first with `--preview` (`pv=[seconds…]` sets the moments a preview captures).
- A clip may set `route` to record a page other than the globe (e.g. `live/dash` in the Taiwan film). Record live screens only while Taipower's data is fresh; if the `scrape.yml` schedule is stopped, run `python3 taipower_wind_scraper.py` locally first and afterwards restore `wind_realtime.json`, `wind_history.json`, `grid_status.json` and `data/archive/` with `git checkout` — never commit them.

| Theme | `THEMES` key | Clips | Status |
|---|---|---|---|
| ① Offshore wind: from seabed to sea surface | `offshore` | Title card, foundation colours (Europe → Gemini), to-scale profile (Hywind Scotland), floating-wind story tour, sea-level view (Hornsea Two: overview → dragged look-around on deck → nacelle top), illustrative vessels (Hornsea Two), QR end card | Done 16 Nov 2026; whole film re-recorded 16 Dec 2026 (new sea-level view) |
| ② Ports and the supply chain | `ports` | Title card, overview of European ports, a marshalling port with arcs to the farms it served (Esbjerg), manufacturing at the quay (Cuxhaven nacelle plant → Le Havre blade and nacelle plant), Asia (Fuqing Jiangyin industrial park → Port of Taichung), sea-level view (Horns Rev 3: overview → dragged look-around on deck → nacelle top), QR end card | Done 17 Nov 2026; whole film re-recorded 16 Dec 2026 (new sea-level view) |
| ③ Events and lessons | `events` | Title card, the European events list (filtered to "Incident / failure"), typhoons (Miyakojima 2003 → Wakayama 2018), nacelle fires (Ardrossan 2011 → Michigan 2019), foundation failures at sea (Robin Rigg 2010 → Nysted 2022), grid disturbances (South Australia 2016 → Great Britain 2019), QR end card; the timeline is held at 2022 (`EV_Y`) so the map and the list show nothing later | Done 17 Nov 2026 |
| ④ Key farms and milestones | `milestones` | Title card, the timeline playing so milestones appear (from 1980), pioneers (Brush, Cleveland 1888 → Gedser 1957), wind farms on land (Altamont Pass 1981 → Dabancheng 1997), out to sea (Vindeby 1991 → London Array 2013), giant turbines (Østerild V236 2023 → Mingyang 18–20 MW, Hainan 2024), QR end card; captions say only what the milestone summaries say, and Dongfang 26 MW is left out until its location is checked | Done 18 Nov 2026 |
| ⑤ Taiwan | `taiwan` | Title card, the "Taiwan's offshore journey" tour (`tour=tw`: Formosa 1 demonstrators 2017 → phase 2 2019), large farms (Greater Changhua 1 & 2a → Yunlin), the Port of Taichung with arcs to the farms it served, sea-level view (Formosa 2: overview → dragged look-around on deck → nacelle top), Taiwan live (dashboard → farm wall), QR end card; captions carry no figures (the live figures are on screen with their data time) | Done 19 Nov 2026; whole film re-recorded 16 Dec 2026 (new sea-level view) |
| ⑥ The globe tour (90 s) | `globe` | Title card, the timeline playing (from 1980, the camera moving from the US through Europe to Asia under the milestone captions), Taiwan's farm list and cards (Greater Changhua 1 & 2a → next, Yunlin), sea-level view (Yunlin: overview → dragged look-around on deck → nacelle top), foundation colours (North Sea) and the to-scale profile (Hywind Scotland), a story tour (stops 2 and 3 of `tour=eu`: Middelgrunden 2000 → Horns Rev 1 2002), a port with arcs to the farms it served (Esbjerg, the camera resting over the German Bight), wind-share colouring with the country comparison (Taiwan, Denmark, Germany) → measured output (Taiwan), wind now, QR end card; the eight clips add up to 81.4 s, exactly 90 s with the cards and transitions; captions carry no figures, and the events and vessels layers stay off throughout | Done 11 Dec 2026; whole film re-recorded 16 Dec 2026 (new sea-level view, same length) |

**Re-recorded on 16 Dec 2026**: after v3.34.0–v3.36.0 made the sea-level view street-view-like (no departure from the port; imagery draped on terrain, redrawn turbines, sky and shadows), the four films with a sea-level clip (①②⑤⑥) were re-recorded on the v3.36.0 site: all four as whole films (their other clips now show the current site too, e.g. the sea-level entry button right under the name on cards); the title and end cards keep their design, and ⑥ reuses the cards made on 11 Dec. All four sea-level takes ended with `"ground":"ok"` and `"real":true` in `info` (Hornsea Two, Horns Rev 3, Formosa 2 and Yunlin are drawn at real positions). Lengths: ① 71.4 s, ② 69.4 s, ⑤ 75.4 s, ⑥ 90.0 s. ③ and ④ have no sea-level clip and are still the November versions.

```bash
python3 -m http.server 8765 &                            # repo root
cd tools/promo
python3 themes.py offshore --preview                     # 5 frames per clip first (work_t_offshore/pv_*.png)
python3 themes.py offshore                               # record + cards + assemble → theme_offshore.mp4, theme_offshore_share.mp4
python3 themes.py offshore --lang en                     # English → theme_offshore_en.mp4
python3 themes.py offshore --only o4_sea                 # re-record one clip; --cards or --assemble for cards or assembly only
```

Recording uses SwiftShader software rendering: an ordinary clip takes about 3–7 minutes; a sea-level frame takes about 4 seconds, so a clip of 11–14 s takes about 25–30 minutes. One Chromium uses one core, so several clips can be recorded at once (separate runs with `--only`): on 16 Dec 2026 a four-core machine recording four at a time took about 1 h 50 min for the four whole films, 46 clips in the two languages. `--preview` renders one frame in three, for a first look at the acts and the caption position.

## Wind milestones film (for exhibitions, trial)

After seeing the trial on 17 Nov 2026 the owner asked for "an English edition, joined up with the globe". The film itself is made with the history-timeline-film skill: 10 chapters (James Blyth's cloth-sailed windmill of 1887 → a 26 MW-class turbine in 2025), each in an art medium of its period, with a soundtrack synthesised in the browser; the chapter facts come from the site's verified events and milestones (new quotes checked with `check_quotes.py`).

- Sources are kept in `history/` (the Chinese project, with the skill's film engine, the 10 scenes and the `research/fact-sheet.md` fact sheet) and `history/en/` (the English edition differs in only 12 files: chapter text, config, fact sheet, glyph table and 8 scenes); `history/README.md` and `SCENE_GUIDE.md` are the engine template's own English notes. `python3 history_film.py setup [--lang en]` restores a renderable project (and installs esbuild).
- Projects: `work_t_history/` (Chinese) and `work_t_history_en/` (English), not in git; to change a scene, edit `history/` (English: `history/en/`) and set up again, or edit in the project and copy the files back; check them with the skill's `check_film.mjs` and render with `tools/render-audio.mjs` + `tools/render.mjs --audio out/soundtrack.wav --jpeg --out out/film_zh.mp4` (English: `film_en.mp4`).
- Exhibition cut: `history_film.py globe [--lang en]` records 10 globe clips (opening the chapter's milestone or event card), and `history_film.py assemble [--lang en]` inserts them after each chapter (repeating the chapter's last two bars of music, so the beat holds) and ends with a 6-second QR card (the intro's wind chimes fading out, so it loops), writing `history_milestones_globe_zh.mp4` / `_en.mp4` and share copies.
- The 1887 and 26 MW-class chapters open event cards: those events have no coordinates, and the 26 MW milestone's position (Fujian) disagrees with the event (Dongying, Shandong) — to be verified.
