// Find the parts of the page we need (by their id in index.html)
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const matchesList = document.getElementById("matches");
const placeNameText = document.getElementById("place-name");
const coordinatesText = document.getElementById("coordinates");
const elevationText = document.getElementById("elevation");
const temperatureText = document.getElementById("temperature");
const descriptionText = document.getElementById("description");
const windText = document.getElementById("wind");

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

  const response = await fetch(url); // send the request and wait
  const data = await response.json(); // read the answer as data
  const places = data.results || []; // no matches means no "results"

  showMatches(places);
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

    // When this place is clicked, show its details
    item.addEventListener("click", function () {
      choosePlace(label, place.latitude, place.longitude);
    });

    matchesList.appendChild(item);
  }
}

// Show the chosen place's name, coordinates and elevation
async function choosePlace(label, latitude, longitude) {
  // Round to 2 decimals (about 1 km)
  const lat = latitude.toFixed(2);
  const lon = longitude.toFixed(2);

  placeNameText.textContent = label;
  coordinatesText.textContent = "Coordinates: " + lat + ", " + lon;
  elevationText.textContent = "Elevation: ... m above sea level";

  const url =
    "https://api.open-meteo.com/v1/elevation?latitude=" + lat +
    "&longitude=" + lon;

  const response = await fetch(url);
  const data = await response.json();
  const meters = Math.round(data.elevation[0]); // answer looks like {"elevation":[1608.0]}

  elevationText.textContent = "Elevation: " + meters + " m above sea level";

  await showWeather(lat, lon);
}

// Ask Open-Meteo for the current weather and show it
async function showWeather(lat, lon) {
  temperatureText.textContent = "... °C / ... °F";
  descriptionText.textContent = "...";
  windText.textContent = "Wind: ... km/h";

  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=" + lat +
    "&longitude=" + lon +
    "&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto";

  const response = await fetch(url);
  const data = await response.json();
  const now = data.current; // e.g. {"temperature_2m":3.2, "weather_code":61, "wind_speed_10m":12.4}

  const celsius = Math.round(now.temperature_2m);
  const fahrenheit = Math.round(now.temperature_2m * 9 / 5 + 32);

  temperatureText.textContent = celsius + " °C / " + fahrenheit + " °F";
  descriptionText.textContent = weatherWords[now.weather_code] || "Unknown weather";
  windText.textContent = "Wind: " + Math.round(now.wind_speed_10m) + " km/h";
}

// Run the search when the button is clicked...
searchButton.addEventListener("click", searchCity);

// ...or when Enter is pressed in the search box
cityInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    searchCity();
  }
});
