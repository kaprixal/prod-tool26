# Proddr

A browser-based production tool for live esports broadcasts. One dashboard controls every on-screen graphic, so the person running the stream can change teams, scores, maps and casters without editing text fields in OBS by hand.

Built for UofT Esports and the Canadian Intercollegiate Exhibition (CIE).

![A map overlay for a best-of-five Overwatch match](docs/maps.png)

## How it works

1. Open the dashboard and fill in the stream title, casters and matches.
2. Add the overlay pages you need (such as `/live/overlay` or `/live/maps`) to your streaming software as browser sources.
3. Press **Apply** on the dashboard. Overlays pick up the change within about a second.

The dashboard and overlays share state through the browser's `localStorage`, so they need to run in the same browser profile. In OBS, that means opening the dashboard as a custom browser dock. There are no accounts and no database to set up.

| Dashboard | Team roster overlay |
|---|---|
| ![Dashboard with match details](docs/dashboard.png) | ![Roster overlay](docs/team.png) |

## Features

- **Seven games:** Overwatch 2, League of Legends, Valorant, Marvel Rivals, Deadlock, CS2 and Teamfight Tactics
- **Up to three matches per stream**, each with its own game, so the next one can be set up while the current one is live
- **Automatic series scoring** for first to 1, 2 or 3, including which map is up next
- **Overlays** for in-game scores, maps, rosters, Overwatch bans, schedules, casters, guests and panels of two to six people
- **Style presets** that switch fonts and artwork between events
- **TFT player lookup** for rank, average placement and recent lobbies
- **Scheduled asset check:** a GitHub Action compares the map and hero lists with live game data every two weeks and opens an issue when something is missing

## Tech stack

- **Frontend:** React 18, React Router, Vite, Tailwind CSS
- **Backend:** Python, FastAPI
- **Hosting:** Railway

## Run it locally

You need Node.js 20.19 or newer and Python 3.12.

```bash
# Terminal 1: API on http://localhost:8000
cd backend
pip install -r requirements.txt
python main.py

# Terminal 2: dashboard on http://localhost:8080
cd frontend
npm install
npm run dev
```

Open <http://localhost:8080> for the dashboard.

## Main pages

| Path | What it shows |
|---|---|
| `/` | Dashboard |
| `/live/overlay` | In-game team names, logos and scores |
| `/live/maps` | Map set and results |
| `/live/team1`, `/live/team2` | Team rosters |
| `/live/owban` | Overwatch hero bans |
| `/live/tft-teams` | Teamfight Tactics teams |
| `/general/schedule` | Schedule |
| `/general/2casters`, `/general/1guest`, `/general/2guests` | Caster and guest screens |
| `/panels/2panel` to `/panels/6panel` | Panel screens |

## Project layout

```
backend/    FastAPI app: game data, style presets and TFT lookups
frontend/   React dashboard and overlays
scripts/    Tools for checking and building game assets
```

Game art, logos and fonts belong to their respective owners.
