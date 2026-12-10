# Wind Watch (風電風情) — Deployment

English (this page) ｜ [中文](./DEPLOY.md)

## Option A: GitHub Pages + GitHub Actions (free, no maintenance — what this repo uses)

GitHub Pages only serves static files. The Python scripts run on a GitHub Actions schedule; the JSON
they produce is committed back to the repo and served by Pages alongside the site. The HTML and the
JSON share one origin, so there is **no CORS issue**.

### Repo layout

```
windfarmTaiwan/
├─ index.html                       # site shell (four pages: Home / Taiwan live / Global / Learn)
├─ assets/
│  ├─ css/                          # site.css (design system), globe.css (globe)
│  ├─ js/                           # core / live / charts / home / learn / globe (lazy-loaded per page)
│  ├─ vendor/                       # three.js r128 + OrbitControls (loaded only on the Global page)
│  └─ img/globe/                    # relief / satellite basemaps
├─ data/global/                     # global data: country capacity by year, farm layer, borders (built by tools/, not scheduled)
├─ tools/                           # generators for the global data, basemaps, the single-file HTML and the coverage report
├─ standalone/                      # where the single-file HTML is written locally (not in git; the official files are in the GitHub Release "standalone")
├─ data/archive/                    # long-term archive of Taipower's official retrospective data (one file per month) and daily samples of every grid unit (farm_daily.json)
├─ docs/                            # user guide, data coverage report, data clean-up log, per-farm foundation list, events list, live-data source assessment (one Chinese and one English copy each)
├─ data/live/                       # live output in Australia and Canada (intl_realtime.json, scheduled) and the unit mapping (units.json)
├─ taipower_wind_scraper.py         # about every 30 minutes: live wind + live supply/demand
├─ intl_wind_scraper.py             # about every 30 minutes: live wind farm output in Australia's NEM, Alberta and Ontario → data/live/
├─ backfill_history.py              # every Monday: official retrospective history backfill
├─ wind_realtime.json               # live wind data (auto-updated by Actions)
├─ wind_history.json                # rolling 7-day wind history
├─ wind_archive_daily.json          # daily digest of the archive (read by the long-term trend chart)
├─ grid_status.json                 # live power supply/demand report
├─ data/archive/grid_daily.json     # daily supply-and-demand archive (rows of dataset 19995; read by Charts → Supply & demand)
└─ .github/workflows/
   ├─ scrape.yml                    # runs taipower_wind_scraper.py and intl_wind_scraper.py about every 30 minutes
   ├─ backfill.yml                  # runs backfill_history.py every Monday
   ├─ wind-now.yml                  # runs tools/fetch_gfs_wind.py every 6 hours (the globe's "Wind now", NOAA GFS)
   ├─ standalone.yml                # rebuilds the single-file HTML when site code or global data change and uploads it to the "standalone" Release
   ├─ keepalive.yml                 # on the 1st of each month, re-enables the schedules so they are not disabled after 60 days
   └─ pr-check.yml                  # checks on every PR: Playwright smoke test, syntax, coordinates, generated documents, version (optional)
```

To set up a new project from scratch (instead of using this repo directly):

### Steps

1. Create a **public** repo (public repos get unlimited free Actions minutes; private repos get
   2,000 minutes a month; the current schedule, about every 30 minutes or roughly 1,400 runs a month, would
   exceed that).
2. Put `index.html`, `assets/`, `data/`, `taipower_wind_scraper.py`, `intl_wind_scraper.py` and
   `backfill_history.py` in the repo root (`tools/` is only needed to update the global data).
3. Put `.github/workflows/scrape.yml`, `backfill.yml`, `wind-now.yml`, `standalone.yml` and `keepalive.yml` in place (`pr-check.yml` only checks pull requests and is optional).
4. Make sure `DATA_ENDPOINT` and the other constants at the top of `assets/js/live.js` point to
   relative paths on the same origin (e.g. `./wind_realtime.json`). No change is needed if you fork
   or clone this repo.
5. Settings → Pages → Source: branch `main`, folder `/ (root)`, and save.
6. On the Actions page, run `scrape-taipower-wind` once by hand (workflow_dispatch) and check that
   `wind_realtime.json` gets committed; then run `backfill-taipower-wind-history` once and check that
   the long-term archive files are created.
7. Open `https://<account>.github.io/<repo>/` — the top-right indicator changes from "Simulated" to a
   green "Live" dot.
8. Set up the external trigger (next section) so the live data updates about every 30 minutes; without it only GitHub's
   schedule runs, which in practice means one update every 3–6 hours.

### External trigger: an update about every 30 minutes

GitHub's `schedule` is often late or skipped (measured in Oct 2026: `scrape.yml` was set to every 2 hours but ran only 3–6
times a day, up to 6 hours apart), and Taipower's live data does not allow cross-site reads (no CORS header), so the page cannot
fetch it directly. A free external cron service therefore calls the GitHub API every 30 minutes to start `scrape.yml`
(`workflow_dispatch`). The 2-hourly schedule in `scrape.yml` stays as a fallback.

1. **Create a token**: GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
   Repository access: **Only select repositories** → `dofliu/windfarmTaiwan`; Permissions → Repository permissions → **Actions: Read and write**
   (nothing else). Tokens last at most a year: note the expiry date and replace the token before it.
2. **Create the job** (for example on [cron-job.org](https://cron-job.org), free, needs an account): Create cronjob →
   - URL: `https://api.github.com/repos/dofliu/windfarmTaiwan/actions/workflows/scrape.yml/dispatches`
   - Schedule: Every 30 minutes
   - Headers (four rows): `Authorization: Bearer <token>`, `Accept: application/vnd.github+json`, `X-GitHub-Api-Version: 2022-11-28`,
     `Content-Type: application/json` (the blue "Add Content-Type header now" hint under Advanced adds it in one click)
   - Advanced → Request method: **POST**; Request body: `{"ref":"main"}`
   - Without `Authorization`, or with a token that cannot reach this repo, GitHub answers **404** (not 401); a GET also gets 404.
   - API version `2022-11-28` is deprecated and **stops working on 10 Mar 2028**; before then, change `X-GitHub-Api-Version` to a version GitHub supports (the response's `Sunset` header gives the date).
3. Press **Test run**: a `204 No Content` response means it worked, and the Actions tab shows a `scrape-taipower-wind` run triggered by `workflow_dispatch`.
4. Keep the token only in the cron service, never in the repo or anywhere else; if it leaks, revoke it on GitHub and make a new one.

The international job and the Taipower job queue separately, so one does not hold the other up. The Taipower job shares a queue with the weekly backfill (`scrape-wind`), so they do not edit `wind_history.json` at the same time. The trend file gains only about one point an hour (`HISTORY_GAP_MIN`), so it does not grow with the more frequent fetching.

### Limits to know about

- **GitHub's schedule is not precise**: `scrape.yml`'s own schedule is every 2 hours (minute 18 of even hours, UTC), but GitHub's
  `schedule` is not guaranteed to run on time; runs are often late and often skipped at peak times, so it actually runs 3–6 times a day.
  The external trigger in the previous section (about every 30 minutes) is therefore the main schedule and GitHub's is only a fallback;
  if the external trigger stops, updates fall back to one every few hours.
- **Disabled after 60 days**: if a repo has no activity for 60 days, its scheduled workflows are
  disabled automatically, and bot commits made with the default `GITHUB_TOKEN` do not always count as
  activity. This repo's `keepalive.yml` handles it: on the 1st of each month it re-enables `scrape.yml`, `backfill.yml`, `wind-now.yml` and
  itself through the GitHub API (`PUT /repos/{owner}/{repo}/actions/workflows/{workflow}/enable`, permission `actions: write`),
  which resets the timer without making a commit. It is itself scheduled, so it has to keep running; if every schedule in the
  repo has already been disabled, press **Enable workflow** on the Actions tab by hand.
- **Commits pile up**: one commit about every 30 minutes means about 17,000 a year (about 6 KB each once packed, about 100 MB a year). It works fine, but
  the repo grows. The long-term archive is now split by month (`data/archive/`), so the weekly backfill only
  rewrites the current month (about 0.6 MB), and the single-file builds go to a Release instead of git; what remains
  is the small live-data commits. Accept it, squash history now and then, or switch to option B.
- **The live supply/demand source is blocked by a WAF**: the primary source for `grid_status.json`
  returns 403 from GitHub Actions (see "Known limitations" in `ROADMAP.en.md`), so the daily fallback
  is used. Truly live figures need a non-cloud-CI host (see option C).
- **Since 09:30 UTC on 27 Nov 2026, overseas GitHub runners get no Taipower live generation** (the connection finishes TLS and then no bytes come back; `www.taipower.com.tw` answers CloudFront 403). This is not CORS. A self-hosted runner in Taiwan is required; see the next section. The international sources are unaffected.

### A self-hosted runner in Taiwan (Taipower live data)

From 09:30 UTC on 27 Nov 2026 every Taipower step of `scrape-taipower-wind` has failed, and `wind_realtime.json` is still the 16:50 Taipei snapshot from that day. It did not start on 2 December, and there were no runs that "succeeded" without writing Taiwan data: the last success is [the 09:00 UTC run](https://github.com/dofliu/windfarmTaiwan/actions/runs/45970121377), the 09:30 UTC run is already the same timeout plus 403, and the last git change to `wind_realtime.json` is the 09:01 UTC commit.

Checked on 4 Dec 2026 from a machine on AWS in Virginia (US), matching the GitHub-hosted runner logs (Azure `westus2`):

- `https://service.taipower.com.tw/data/opendata/apply/file/d006001/001.json` (the only download URL listed for government open dataset [8931](https://data.gov.tw/dataset/8931)): TCP and TLS 1.3 both succeed, then HTTP/1.1 and HTTP/2, with the scraper's own User-Agent and with browser headers, all return 0 bytes until the timeout. Other open-data files (d006005, d693002) behave the same way. Plain HTTP also returns nothing.
- `https://www.taipower.com.tw/.../genary.json` and the site home page: CloudFront answers 403 immediately, body "Request blocked", POP `IAD12-P1`. A browser User-Agent and Referer make no difference.
- Dataset metadata on `data.gov.tw` is reachable (quality-check time 2026-12-01 08:51:07). The download URL has not moved to another host.

Inference, not reproduced from Taiwan in this check: Taipower, or something in front of it, does not answer overseas cloud clients, and CloudFront blocks them outright. The owner fetched the open-data file from a machine in Taiwan the same day (13:00 data), which fits, but this investigation did not repeat that fetch. Longer timeouts, more retries and different headers will not make an overseas runner receive the file.

The scraper therefore waits at most 12 seconds to read, tries an open-data URL 3 times, uses browser headers and a single try for `www.taipower.com.tw`, and reads dataset 8931's download URL first so a new official URL is followed. If the data time is more than 3 hours behind now, older than the time already in the file, or unreadable, it exits with a failure and **does not change** `wind_realtime.json` (it will not commit an old snapshot with `updated` set to now).

**What the owner has to do (Taiwan data stays stale until this is done, after the change is merged):**

1. A **Linux** machine in Taiwan that stays on (a small PC or a VM is enough; for a Windows PC use option C's Task Scheduler, not this runner). It needs outbound HTTPS.
2. In the repo, **Settings → Actions → Runners → New self-hosted runner**, and follow the Linux steps GitHub shows. Keep the automatic `self-hosted` label and add `linux` and `taipower`. Install it as a service so it keeps running after logout. The machine must be trusted: this job receives the Actions secret `CWA_API_KEY` and a `GITHUB_TOKEN` that can push to `main`.
3. **Settings → Secrets and variables → Actions → Variables**: add `TAIPOWER_RUNS_ON` with this exact value:

   `["self-hosted","linux","taipower"]`

   The Taipower job in `scrape.yml` and `backfill.yml` both read it. With the variable unset, the job stays on a GitHub-hosted runner (the Taipower step fails, the run is red, and the international sources still commit).
4. Save the variable only once the runner shows Idle. On the Actions tab, **Run workflow** on `scrape-taipower-wind`. The `taipower` job should be green and `source_time` in `wind_realtime.json` should move forward.

Do not leave the variable set while the runner is not connected or is switched off. Time spent waiting for a runner does **not** count toward the job's 20-minute limit, so the run stays "in progress" and the status page treats it as still running rather than failed. Delete the variable before switching the runner off; the job then goes back to failing quickly on the overseas runner.

This workflow is only `schedule` and `workflow_dispatch`. It has no `pull_request` trigger. Do not add one while a self-hosted runner is attached: someone else's pull request would run on your machine.

### Maintenance

The project has been in maintenance since 27 Sep 2026 (v2.11.1), with improvements made since as the owner asks (see the CHANGELOG). All of the following runs by itself:

- `scrape-taipower-wind`: about every 30 minutes (started through the API by the external trigger, with GitHub's 2-hourly schedule as a fallback; replace the token before it expires, see "External trigger"). Taipower's live wind output and the supply/demand report run in the `taipower` job (the runner in Taiwan, see the previous section); per-farm live output in Australia and Canada, and the national wind totals of the UK, Ireland, Germany, France, Denmark, Belgium, Poland, Korea and Brazil and the Texas and California grids, run in the `international` job (sources in [docs/live-data-sources.en.md](./docs/live-data-sources.en.md)). Either job commits when its files change. They do not block each other: a foreign failure does not stop Taiwan, and a Taipower failure does not stop the foreign sources, but a Taipower failure still makes the whole run red.
- `backfill-taipower-wind-history`: every Monday (early Tuesday in Taipei), adds to Taipower's official retrospective archive.
- `wind-now`: every 6 hours (05:37, 11:37, 17:37, 23:37 UTC) fetches the newest NOAA GFS 10 m wind field (public domain; needs `eccodes` to read GRIB2), writes `data/live/wind_now.webp` (about 50 KB) and `wind_now.json` and commits them; the globe's "Wind now" reads them.
- `build-standalone`: rebuilds the single-file edition when site code or global data change on `main` and uploads it to the GitHub Release "standalone" (a fixed tag whose files are overwritten; nothing is committed). Scheduled live-data commits
  do not trigger it, so the single-file edition's offline snapshot stays at the time of its last rebuild.
- `keepalive`: at 04:41 UTC on the 1st of each month, re-enables the three schedules above (`scrape`, `backfill`, `wind-now`) and itself through the GitHub API, so
  GitHub does not disable them after 60 days without activity; it makes no commits.

**Check once a month (about 1 minute)**: open the site's **schedule status** page (`#/status`, linked under "Project" in the footer): the last data time of every source and the latest run of every schedule are on one page, with a one-line summary at the top ("All running normally", or the late and failing items; thresholds follow each source's cadence). `keepalive` takes care of the 60-day rule, so this check is mainly for problems with the
data sources (for example Taipower changing its format). Only when something is amber or red, go through the steps below:

1. Open the site and look at the data time in the header ("Live · Taipower MM/DD HH:MM"). It is normally less than an hour behind; several hours
   behind usually means the external trigger has stopped (expired token or a paused job), so check the cron service's latest responses (401 means the token no longer works). If it has not moved for more than half a
   day, the schedule has stopped or fetching is failing; the site shows no error, it just keeps showing the last data it got. The "now" box of a globe country profile and the world list "Wind output right now" also show each source's data time.
2. On GitHub's **Actions** tab, check that the latest run of each scheduled workflow is green (`keepalive` runs monthly; `pr-check` only runs when there is a pull request; `build-standalone` only when site code or global data change on `main`). If a
   workflow says "This scheduled workflow is disabled…" (GitHub disables schedules after 60 days without activity), press **Enable workflow**.
3. If the data time has stopped, press **Run workflow** on `scrape-taipower-wind` to run it by hand and check that `wind_realtime.json`
   gets a new commit; if it fails, read the run log.

**Common situations**:

- `scrape-taipower-wind` fails (red): read the `taipower` job log first. If the overseas runner cannot reach Taipower, attach the runner in Taiwan as in the previous section. If Taipower changed its endpoint format, the parsing in `taipower_wind_scraper.py` needs updating. The international sources are a separate job: a failure there does not affect Taiwan's data, and the site marks that grid as not updated; a Taipower failure no longer stops the international commit.
- Wind speeds disappear from farm cards: the Central Weather Administration key (the repo's Actions secret `CWA_API_KEY`) has expired
  or stopped working; update it under Settings → Secrets and variables → Actions. Without a key only the wind speeds are skipped.
- Supply/demand keeps showing a date weeks ago: a known limitation (the primary source blocks cloud CI, so only the government
  open-data daily fallback is available), not a fault. The fallback, dataset 19995, has one row per day but is **published monthly**
  (around the 5th, up to the end of the previous month; the dataset says "this year up to last month"), so it can lag by up to about five weeks.
- The yearly global data update (country capacity, farm layer) is not scheduled; see "Updating the global data" in the README and
  "Global data" in TODO.

---

## Option B: Cloudflare Pages + Worker Cron (more reliable, no commit pile-up; you already use Cloudflare)

- **Cloudflare Pages** hosts the static site (`index.html`, `assets/`, `data/`).
- A **Cloudflare Worker + Cron Trigger** (every 10 minutes, more punctual than GitHub) fetches
  Taipower's open data, writes the result to **KV** or **R2**, and serves it as JSON from a Worker
  endpoint (adding CORS headers itself).
- Point `DATA_ENDPOINT` at the Worker URL.

Pros: punctual cron, no git history growth, generous free tier, consistent with your existing
Cloudflare Tunnel setup. Cost: Workers run JS/TS, so the `parse_wind` parsing logic (about 30 lines)
has to be ported to JavaScript (a small job).

---

## Option C: your RTX 4080 Windows 11 machine + Cloudflare Tunnel

- Windows Task Scheduler runs `taipower_wind_scraper.py` every 10 minutes → `wind_realtime.json`
  is produced locally
- Serve that JSON publicly through a Cloudflare Tunnel (the same approach as CloudDataProduction)
- Drawback: the machine must stay on 24 hours a day, which is less reliable for a public-information
  site.
- **Extra benefit**: requests come from a non-cloud-CI IP, which should get past the block on the
  live supply/demand source (`sys_dem_sup.csv`). The runner in Taiwan in the section above is the
  other way to do the same thing for Taipower's live generation. The 403 on `sys_dem_sup.csv` has
  only been reproduced from overseas cloud addresses; a machine in Taiwan was not retested for that
  file in this check (see `ROADMAP.en.md`).

---

## Data source & licence

- Endpoint: `https://service.taipower.com.tw/data/opendata/apply/file/d006001/001.json`
- Source: Government open data platform, "Taiwan Power Company real-time generation by unit",
  updated every 10 minutes
- Licence: Open Government Data License, version 1.0 (attribution is enough; suitable for a public site)
- The other sources (history backfill, supply/demand, wind-speed reference) are listed under
  "Data sources & license" in `README.en.md`.
