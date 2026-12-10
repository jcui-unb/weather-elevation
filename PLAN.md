# Plan: Weather & Elevation Here

## What the screen looks like
- Title: "Weather & Elevation Here"
- A search box with a "Search" button for typing a city name
- A list of up to 5 matching places to click (e.g. "Paris, France" and "Paris, Texas, United States")
- 4 columns side by side to compare cities, each showing:
  - place name and region
  - temperature with today's low and high, e.g. "0 °C (Low −3 °C · High 4 °C)"
  - weather and wind, e.g. "Partly cloudy · Wind 2 km/h"
  - coordinates and elevation, e.g. "46.02, 7.75 · 1608 m"
  - local time, e.g. "Local time: Thu 21:05"
- A status line for "Loading…", the update time, or a friendly error message
- Later: a "Use my location" button (shows coordinates instead of a city name)

## Files
| File | What it's for |
|---|---|
| `index.html` | Page structure |
| `style.css` | Look and layout |
| `app.js` | Behavior: search, API calls, filling in the page |

## Open-Meteo API calls (free, no API key)
**City search**
```
https://geocoding-api.open-meteo.com/v1/search?name=Berlin&count=5&language=en&format=json
```

**Elevation**
```
https://api.open-meteo.com/v1/elevation?latitude=52.52&longitude=13.41
```

**Current weather**
```
https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto
```

Notes:
- The weather call also asks for today's low and high (`&daily=temperature_2m_max,temperature_2m_min&forecast_days=1`). Its answer includes the city's time zone (e.g. "Asia/Tokyo"), which the browser uses to show local time.
- Fahrenheit was shown in step 4 and removed in step 4d.
- `weather_code` is a number that `app.js` turns into words (e.g. 61 → "Light rain").
- GPS coordinates are rounded to 2 decimal places (about 1 km) before sending, for privacy.

## Build steps
Test each step in the browser, then commit it to Git.

- [x] **1. Page layout:** HTML and CSS with placeholder text.
  *Test:* open `index.html` and check how it looks.
- [x] **2. City search:** type a name, click Search, see a list of matches.
  *Test:* searching "Paris" shows more than one Paris.
- [x] **3. Pick a place and show its elevation:** clicking a match shows its name, coordinates and elevation.
  *Test:* "Zermatt" shows a high elevation.
- [x] **4. Current weather in °C and °F:** temperature, description and wind.
  *Test:* 0 °C shows as 32 °F, and the values match a weather site.
- [x] **4b. Compare 4 cities side by side:** 4 columns always on screen; a clicked city fills the first empty column, or replaces the oldest when all 4 are full; no duplicates; × empties a column. On screens 760 px or narrower (phones), cities are listed top to bottom.
  *Test:* add 4 cities, add a 5th (the oldest is replaced), click ×, check phone view (F12, then Ctrl+Shift+M).
- [x] **4c. Remember the 4 cities:** save each city's name and coordinates in the browser's storage (localStorage) whenever a city is added or removed. When the page opens, bring the cities back and fetch fresh elevation and weather.
  *Test:* add cities, reload the page, and check that they come back with current weather.
- [x] **4d. Simpler, richer columns:** remove °F; add today's low and high next to the temperature; put weather + wind on one row and coordinates + elevation on one row; add the city's local time (24-hour, with weekday, kept up to date).
  *Test:* add Zermatt, Tokyo, New York and Sydney; check low ≤ current ≤ high, different local times, and that times change after a minute.
- [x] **4e. Default cities:** when nothing is saved, show Vancouver (BC), Edmonton (AB), London (ON) and Fredericton (NB). A "Reset to default cities" button puts them back at any time. Once the user changes the list, their own list is kept.
  *Test:* click Reset; change a city and reload (change is kept); open a private window (defaults appear).
- [x] **4f. City flags:** small flag before the name of the 4 default cities (Edmonton uses Alberta's provincial flag). Images are in `flags/`, from Wikimedia Commons, with credits at the bottom of the page. Other cities show no flag.
  *Test:* click Reset; each default city shows its flag; add another city (no flag); check the credits line.
- [x] **5. Loading and error messages:** "Loading…", "No places found" and "No internet connection".
  *Test:* search "xyzxyz", then try with Wi-Fi off.
- [ ] **6. GPS location:** a "Use my location" button with coordinates rounded to about 1 km.
  *Test:* allow the permission once, and deny it once.

## Later
- [ ] Offline mode
