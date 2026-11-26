// Find the parts of the page we need (by their id in index.html)
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const matchesList = document.getElementById("matches");
const placeNameText = document.getElementById("place-name");
const coordinatesText = document.getElementById("coordinates");
const elevationText = document.getElementById("elevation");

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
}

// Run the search when the button is clicked...
searchButton.addEventListener("click", searchCity);

// ...or when Enter is pressed in the search box
cityInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    searchCity();
  }
});
