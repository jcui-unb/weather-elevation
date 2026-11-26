# Plan: Weather & Elevation Here

## What the screen looks like
- Title: "Weather & Elevation Here"
- A search box with a "Search" button for typing a city name
- A list of up to 5 matching places to click (e.g. "Paris, France" and "Paris, Texas, United States")
- 4 columns side by side to compare cities, each showing:
  - place name and coordinates
  - elevation in meters
  - current weather: temperature in °C and °F (e.g. "3 °C / 37 °F"), a short description, and wind speed in km/h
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
- Fahrenheit is calculated in `app.js`: °F = °C × 9 ÷ 5 + 32.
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
- [x] **5. Loading and error messages:** "Loading…", "No places found" and "No internet connection".
  *Test:* search "xyzxyz", then try with Wi-Fi off.
- [ ] **6. GPS location:** a "Use my location" button with coordinates rounded to about 1 km.
  *Test:* allow the permission once, and deny it once.

## Later
- [ ] Offline mode
