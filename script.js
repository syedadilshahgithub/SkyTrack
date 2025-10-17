const API_KEY = "b0cc03767debf5ca34e9034de9eea135";
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

let map;

// 🌍 Initialize map
function initMap(lat = 30.3753, lon = 69.3451) {
  if (map) map.remove();
  map = L.map("map").setView([lat, lon], 6);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);

  L.marker([lat, lon]).addTo(map);
}

// 🌦 Fetch weather data
async function getWeather(city) {
  try {
    console.log("Searching city:", city);

    // 🧭 Step 1: Get coordinates
    const geoRes = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`
    );
    const geoData = await geoRes.json();
    console.log("GeoData:", geoData);

    if (!geoData.length) {
      alert("City not found!");
      return;
    }

    const { lat, lon, name } = geoData[0];
    console.log("Lat:", lat, "Lon:", lon);

    // 🌤 Step 2: Current weather
    const currentRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
    );
    const currentData = await currentRes.json();
    console.log("Current Weather:", currentData);

    // 🌡 Step 3: 5-day forecast
    const forecastRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
    );
    const forecastData = await forecastRes.json();
    console.log("Forecast:", forecastData);

    // 🧾 Update UI
    cityName.textContent = name;
    temperature.textContent = `${currentData.main.temp.toFixed(1)} °C`;
    condition.textContent = currentData.weather[0].description;
    humidity.textContent = `${currentData.main.humidity}%`;
    wind.textContent = `${currentData.wind.speed} m/s`;

    initMap(lat, lon);
    updateChart(currentData.main.temp);
    renderForecast(forecastData.list);
    getAirQuality(lat, lon);

  } catch (error) {
    console.error("Error:", error);
    alert("Error fetching data");
  }
}

// 📅 Render 5-day forecast
function renderForecast(list) {
  const container = document.getElementById("forecastContainer");
  container.innerHTML = "";

  const daily = list.filter((_, i) => i % 8 === 0).slice(0, 5);

  daily.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
    const icon = item.weather[0].icon;
    const max = item.main.temp_max.toFixed(0);
    const min = item.main.temp_min.toFixed(0);

    const card = document.createElement("div");
    card.className = "p-3 rounded-xl text-center flex flex-col items-center font-semibold";

    card.innerHTML = `
      <p class="font-semibold">${dayName}</p>
      <img src="https://openweathermap.org/img/wn/${icon}.png" alt="${dayName}" class="w-10 h-10"/>
      <p>${max}° / ${min}°</p>
    `;
    container.appendChild(card);
  });
}

// 🌫 Air quality
async function getAirQuality(lat, lon) {
  const airRes = await fetch(
    `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
  );
  const airData = await airRes.json();
  console.log("Air Quality:", airData);

  if (!airData.list || !airData.list[0]) return;

  const a = airData.list[0];
  const aqiVal = a.main.aqi;
  const scale = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];
  const color = ["#16a34a", "#84cc16", "#eab308", "#f97316", "#dc2626"];

  const aqiElem = document.getElementById("aqi");
aqiElem.textContent = `${aqiVal} (${scale[aqiVal - 1]})`;
aqiElem.className = scale[aqiVal - 1].toLowerCase().replace(" ", "");

  document.getElementById("pm25").textContent = a.components.pm2_5;
  document.getElementById("pm10").textContent = a.components.pm10;
  document.getElementById("co").textContent = a.components.co;
}

// 📊 Temperature chart
let chart;
function updateChart(temp) {
  const ctx = document.getElementById("tempChart").getContext("2d");
  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Now"],
      datasets: [
        {
          label: "Temperature °C",
          data: [temp],
          backgroundColor: ["#60a5fa"],
        },
      ],
    },
    options: {
      scales: {
        y: { beginAtZero: true },
      },
    },
  });
}

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) getWeather(city);
});

// 🔎 Press Enter to search
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    const city = cityInput.value.trim();
    if (city) getWeather(city);
  }
});


initMap();

// 🌗 Theme toggle
const themeToggle = document.getElementById("themeToggle");

function setTheme(mode) {
  document.body.classList.remove("light", "dark");
  document.body.classList.add(mode);
  localStorage.setItem("theme", mode);
  themeToggle.textContent = mode === "dark" ? "🌙" : "☀️";
}

themeToggle.addEventListener("click", () => {
  const current = localStorage.getItem("theme") || "dark";
  const next = current === "dark" ? "light" : "dark";
  setTheme(next);
});

window.addEventListener("load", () => {
  const saved = localStorage.getItem("theme") || "dark";
  setTheme(saved);
});
