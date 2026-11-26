# Plan: Weather & Elevation Here

## What the screen looks like
- Title: "Weather & Elevation Here"
- A search box with a "Search" button for typing a city name
- A list of up to 5 matching places to click (e.g. "Paris, France" and "Paris, Texas, United States")
- The chosen place name and coordinates
- Elevation, e.g. "Elevation: 38 m above sea level"
- Current weather: temperature in °C and °F (e.g. "3 °C / 37 °F"), a short description, and wind speed in km/h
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
- [ ] **2. City search:** type a name, click Search, see a list of matches.
  *Test:* searching "Paris" shows more than one Paris.
- [ ] **3. Pick a place and show its elevation:** clicking a match shows its name, coordinates and elevation.
  *Test:* "Zermatt" shows a high elevation.
- [ ] **4. Current weather in °C and °F:** temperature, description and wind.
  *Test:* 0 °C shows as 32 °F, and the values match a weather site.
- [ ] **5. Loading and error messages:** "Loading…", "No places found" and "No internet connection".
  *Test:* search "xyzxyz", then try with Wi-Fi off.
- [ ] **6. GPS location:** a "Use my location" button with coordinates rounded to about 1 km.
  *Test:* allow the permission once, and deny it once.

## Later
- [ ] Offline mode
