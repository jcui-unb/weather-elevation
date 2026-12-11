// Find the parts of the page we need (by their id in index.html)
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const matchesList = document.getElementById("matches");
const compareArea = document.getElementById("compare");
const statusText = document.getElementById("status");

// The message shown when an internet request fails
const OFFLINE_MESSAGE = "Could not reach the weather service. Check your internet and try again.";

// Open-Meteo sends the weather as a code number. This table turns it into words.
const weatherWords = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Freezing fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  56: "Light freezing drizzle",
  57: "Freezing drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  66: "Light freezing rain",
  67: "Freezing rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Light rain showers",
  81: "Rain showers",
  82: "Heavy rain showers",
  85: "Light snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with light hail",
  99: "Thunderstorm with heavy hail",
};

// The 4 comparison columns. "null" means the column is empty.
const columns = [null, null, null, null];
let addCounter = 0; // goes up by 1 for each city added, so we know which is oldest

// The name under which the 4 cities are saved in the browser's storage
const STORAGE_KEY = "weather-elevation-cities";

// Flag images for the default cities, found by "name|region".
// Edmonton uses Alberta's provincial flag. Credits are at the bottom of index.html.
const FLAGS = {
  "Vancouver|British Columbia, Canada": { src: "flags/vancouver.svg", alt: "Flag of Vancouver" },
  "Edmonton|Alberta, Canada": { src: "flags/alberta.svg", alt: "Flag of Alberta" },
  "London|Ontario, Canada": { src: "flags/london-on.svg", alt: "Flag of London, Ontario" },
  "Fredericton|New Brunswick, Canada": { src: "flags/fredericton.png", alt: "Flag of Fredericton" },
};

// Cities shown when nothing is saved yet, or after "Reset to default cities"
// (coordinates rounded to 2 decimals, from Open-Meteo's city search)
const DEFAULT_CITIES = [
  { name: "Vancouver", region: "British Columbia, Canada", lat: "49.25", lon: "-123.12", timeZone: "America/Vancouver" },
  { name: "Edmonton", region: "Alberta, Canada", lat: "53.55", lon: "-113.47", timeZone: "America/Edmonton" },
  { name: "London", region: "Ontario, Canada", lat: "42.98", lon: "-81.23", timeZone: "America/Toronto" },
  { name: "Fredericton", region: "New Brunswick, Canada", lat: "45.95", lon: "-66.67", timeZone: "America/Moncton" },
];

// Ask Open-Meteo for places that match the typed name
async function searchCity() {
  const name = cityInput.value.trim();
  if (name === "") {
    return; // nothing typed, so do nothing
  }

  const url =
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
    encodeURIComponent(name) +
    "&count=5&language=en&format=json";

  statusText.textContent = "Searching…";

  // "try" the request; if anything goes wrong, the "catch" part runs instead
  try {
    const response = await fetch(url); // send the request and wait
    if (!response.ok) {
      throw new Error("Search service answered with an error");
    }
    const data = await response.json(); // read the answer as data
    const places = data.results || []; // no matches means no "results"

    showMatches(places);

    if (places.length === 0) {
      statusText.textContent = 'No places found for "' + name + '". Try another name.';
    } else {
      statusText.textContent = "Click a place to add it.";
    }
  } catch (error) {
    matchesList.innerHTML = "";
    statusText.textContent = OFFLINE_MESSAGE;
  }
}

// Put each matching place in the list on the page
function showMatches(places) {
  matchesList.innerHTML = ""; // clear the old list first

  for (const place of places) {
    // Build a label like "Paris, Île-de-France, France", skipping empty parts
    const parts = [place.name, place.admin1, place.country];
    const label = parts.filter(Boolean).join(", ");

    const item = document.createElement("li");
    item.textContent = label;

    // When this place is clicked, add it to the comparison
    item.addEventListener("click", function () {
      addCity(place);
    });

    matchesList.appendChild(item);
  }
}

// Add a city to the first empty column (or replace the oldest one)
async function addCity(place) {
  // Round to 2 decimals (about 1 km)
  const lat = place.latitude.toFixed(2);
  const lon = place.longitude.toFixed(2);

  // Skip it if this city is already shown
  for (const city of columns) {
    if (city !== null && city.lat === lat && city.lon === lon) {
      return;
    }
  }

  // Pick a column: the first empty one, or else the oldest city
  let index = columns.indexOf(null);
  if (index === -1) {
    index = 0;
    for (let i = 1; i < columns.length; i++) {
      if (columns[i].order < columns[index].order) {
        index = i;
      }
    }
  }

  addCounter = addCounter + 1;
  const city = {
    name: place.name,
    region: [place.admin1, place.country].filter(Boolean).join(", "),
    lat: lat,
    lon: lon,
    order: addCounter,
    elevation: null, // null means "still loading"
    weather: null,
  };
  columns[index] = city;
  saveColumns();
  showColumns(); // show the new column right away, with "..." while loading

  await loadCityData(city);
}

// Fetch a city's elevation and weather, and redraw after each answer
// If a request fails, that value becomes "error" and the column shows "Not available"
async function loadCityData(city) {
  try {
    city.elevation = await getElevation(city.lat, city.lon);
  } catch (error) {
    city.elevation = "error";
    statusText.textContent = OFFLINE_MESSAGE;
  }
  showColumns();

  try {
    city.weather = await getWeather(city.lat, city.lon);
    city.timeZone = city.weather.timeZone; // e.g. "Asia/Tokyo", used for the local time
    saveColumns(); // remember the time zone, so local time shows right away next visit
  } catch (error) {
    city.weather = "error";
    statusText.textContent = OFFLINE_MESSAGE;
  }
  showColumns();
}

// Save the 4 cities (name, coordinates and time zone only) in the browser's storage
function saveColumns() {
  const toSave = columns.map(function (city) {
    if (city === null) {
      return null;
    }
    return {
      name: city.name,
      region: city.region,
      lat: city.lat,
      lon: city.lon,
      order: city.order,
      timeZone: city.timeZone,
    };
  });

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (error) {
    // Storage can be blocked (e.g. private windows). The page still works, it just won't remember.
  }
}

// Fill the 4 columns with the default cities, save them, and fetch their data
function useDefaultCities() {
  for (let i = 0; i < columns.length; i++) {
    const city = Object.assign({}, DEFAULT_CITIES[i]); // a copy, so the defaults stay unchanged
    city.order = i + 1; // Vancouver counts as the oldest, so it is replaced first
    city.elevation = null;
    city.weather = null;
    columns[i] = city;
  }
  addCounter = columns.length;

  saveColumns();
  showColumns();
  for (const city of columns) {
    loadCityData(city);
  }
}

// When the page opens, bring back the saved cities and fetch fresh data for them.
// If nothing is saved yet (first visit), show the default cities instead.
function loadSavedColumns() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (error) {
    saved = null; // storage blocked or unreadable
  }

  if (!Array.isArray(saved) || saved.length !== columns.length) {
    useDefaultCities();
    return;
  }

  for (let i = 0; i < columns.length; i++) {
    const city = saved[i];
    if (city !== null) {
      city.elevation = null; // "..." until fresh data arrives
      city.weather = null;
      columns[i] = city;
      addCounter = Math.max(addCounter, city.order); // keep "oldest" working
    }
  }

  showColumns();
  for (const city of columns) {
    if (city !== null) {
      loadCityData(city);
    }
  }
}

// Ask Open-Meteo for the elevation, in whole meters
async function getElevation(lat, lon) {
  const url =
    "https://api.open-meteo.com/v1/elevation?latitude=" + lat +
    "&longitude=" + lon;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Elevation service answered with an error");
  }
  const data = await response.json(); // looks like {"elevation":[1608.0]}
  if (!data.elevation || typeof data.elevation[0] !== "number") {
    throw new Error("No elevation in the answer");
  }
  return Math.round(data.elevation[0]);
}

// Ask Open-Meteo for the current weather, plus today's low and high
async function getWeather(lat, lon) {
  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=" + lat +
    "&longitude=" + lon +
    "&current=temperature_2m,weather_code,wind_speed_10m" +
    "&daily=temperature_2m_max,temperature_2m_min&forecast_days=1" +
    "&timezone=auto"; // "auto" = use the city's own time zone, so "today" is the city's day

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Weather service answered with an error");
  }
  const data = await response.json();
  const now = data.current;
  if (!now || typeof now.temperature_2m !== "number") {
    throw new Error("No weather in the answer");
  } // e.g. {"temperature_2m":3.2, "weather_code":61, "wind_speed_10m":12.4}

  // Today's low and high, e.g. "daily": {"temperature_2m_min":[8.3], "temperature_2m_max":[18.8]}
  const daily = data.daily || {};
  const lows = daily.temperature_2m_min || [];
  const highs = daily.temperature_2m_max || [];

  return {
    celsius: Math.round(now.temperature_2m),
    low: typeof lows[0] === "number" ? Math.round(lows[0]) : null,
    high: typeof highs[0] === "number" ? Math.round(highs[0]) : null,
    description: weatherWords[now.weather_code] || "Unknown weather",
    wind: Math.round(now.wind_speed_10m),
    timeZone: data.timezone, // e.g. "Asia/Tokyo"
  };
}

// The current time in a city's time zone, e.g. "Thu 21:05"
function localTime(timeZone) {
  if (!timeZone) {
    return null;
  }
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: timeZone,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch (error) {
    return null; // unknown time zone name
  }
}

// Redraw all 4 columns from the "columns" list
function showColumns() {
  compareArea.innerHTML = ""; // clear, then build each column again

  for (let i = 0; i < columns.length; i++) {
    const city = columns[i];
    const box = document.createElement("div");

    if (city === null) {
      box.className = "column empty";
      box.textContent = "Search to add a city";
    } else {
      box.className = "column";

      // Remove button (×) empties this column
      const removeButton = document.createElement("button");
      removeButton.className = "remove";
      removeButton.textContent = "×";
      removeButton.title = "Remove this city";
      removeButton.addEventListener("click", function () {
        columns[i] = null;
        saveColumns();
        showColumns();
      });
      box.appendChild(removeButton);

      // Lines in the same order in every column, so they line up for comparing
      // City name, with a small flag in front if we have one for this city
      const nameLine = addLine(box, "name", city.name);
      const flag = FLAGS[city.name + "|" + city.region];
      if (flag) {
        const img = document.createElement("img");
        img.className = "flag";
        img.src = flag.src;
        img.alt = flag.alt;
        nameLine.prepend(img);
      }
      addLine(box, "region", city.region);

      // Row: temperature (big) + today's low and high (small), e.g. "0 °C (Low -3 °C · High 4 °C)"
      // Row: weather and wind, e.g. "Partly cloudy · Wind 2 km/h"
      const w = city.weather;
      if (w === null) {
        // still loading
        addLine(box, "temp", "...");
        addLine(box, "", "... · Wind ... km/h");
      } else if (w === "error") {
        addLine(box, "temp", "Not available");
        addLine(box, "", "Weather not available");
      } else {
        const tempLine = addLine(box, "temp", w.celsius + " °C");
        if (w.low !== null && w.high !== null) {
          const lowHigh = document.createElement("span");
          lowHigh.className = "low-high";
          lowHigh.textContent = " (Low " + w.low + " °C · High " + w.high + " °C)";
          tempLine.appendChild(lowHigh);
        }
        addLine(box, "", w.description + " · Wind " + w.wind + " km/h");
      }

      // Row: coordinates and elevation, e.g. "46.02, 7.75 · 1608 m"
      let elevation = city.elevation + " m";
      if (city.elevation === null) {
        elevation = "... m";
      } else if (city.elevation === "error") {
        elevation = "elevation not available";
      }
      addLine(box, "", city.lat + ", " + city.lon + " · " + elevation);

      // Row: local time, e.g. "Local time: Thu 21:05"
      const time = localTime(city.timeZone);
      if (time !== null) {
        addLine(box, "", "Local time: " + time);
      } else if (w === null) {
        addLine(box, "", "Local time: ...");
      } else {
        addLine(box, "", "Local time not available");
      }
    }

    compareArea.appendChild(box);
  }
}

// Add one line of text to a column (and give it back, in case more is added to it)
function addLine(box, className, text) {
  const line = document.createElement("p");
  line.className = className;
  line.textContent = text;
  box.appendChild(line);
  return line;
}

// The name used for the column that shows where you are
const MY_LOCATION = "My location";

// Ask the browser where we are, then add (or update) the "My location" column
function useMyLocation() {
  if (!navigator.geolocation) {
    statusText.textContent = "This browser cannot share your location.";
    return;
  }

  statusText.textContent = "Finding your location…";

  navigator.geolocation.getCurrentPosition(
    // Success: we got a position
    function (position) {
      // Remove an older "My location" column, so there is only ever one
      for (let i = 0; i < columns.length; i++) {
        if (columns[i] !== null && columns[i].name === MY_LOCATION) {
          columns[i] = null;
        }
      }

      // addCity rounds the coordinates to 2 decimals (about 1 km) before anything is sent
      addCity({
        name: MY_LOCATION,
        admin1: "Near you (about 1 km)",
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      statusText.textContent = "Added your location (rounded to about 1 km).";
    },

    // Failure: explain why in simple words
    function (error) {
      if (error.code === error.PERMISSION_DENIED) {
        statusText.textContent =
          "Location permission was denied. You can allow it in your browser settings.";
      } else if (error.code === error.TIMEOUT) {
        statusText.textContent = "Finding your location took too long. Please try again.";
      } else {
        statusText.textContent = "Your location could not be found. Please try again.";
      }
    },

    // Options: give up after 15 seconds; a position up to 5 minutes old is fine
    { timeout: 15000, maximumAge: 300000 }
  );
}

document.getElementById("location-button").addEventListener("click", useMyLocation);

// "Reset to default cities" button
document.getElementById("reset-button").addEventListener("click", useDefaultCities);

// Run the search when the button is clicked...
searchButton.addEventListener("click", searchCity);

// ...or when Enter is pressed in the search box
cityInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    searchCity();
  }
});

// When the page first opens: show the 4 columns, then bring back any saved cities
showColumns();
loadSavedColumns();

// Redraw every 10 seconds so the local times stay current (no new internet requests)
setInterval(showColumns, 10000);
