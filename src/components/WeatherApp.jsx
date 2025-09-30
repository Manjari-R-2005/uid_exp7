import React, { useState } from "react";
import { searchLocation, getWeather, describeWeatherCode } from "../services/weatherApi";

export default function WeatherApp() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState(null); // { name, country, latitude, longitude }
  const [weather, setWeather] = useState(null); // Open-Meteo response
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(e) {
    e.preventDefault();
    setError("");
    setWeather(null);

    const q = query.trim();
    if (!q) {
      setError("Please enter a city or place name");
      return;
    }

    try {
      setLoading(true);
      const results = await searchLocation(q, 5);
      if (!results.length) {
        setError("No results found for that location");
        return;
      }
      // Pick the first match for simplicity. Could present a list if desired.
      const picked = results[0];
      setLocation(picked);

      const data = await getWeather(picked.latitude, picked.longitude);
      setWeather(data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch weather. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function renderCurrent() {
    if (!weather?.current) return null;
    const c = weather.current;
    const units = weather.current_units || {};
    return (
      <div className="card">
        <h3>Current Conditions</h3>
        <div className="grid">
          <div>
            <div className="label">Temperature</div>
            <div className="value">{c.temperature_2m}{units.temperature_2m || "°C"}</div>
          </div>
          <div>
            <div className="label">Feels Like</div>
            <div className="value">{c.apparent_temperature}{units.apparent_temperature || "°C"}</div>
          </div>
          <div>
            <div className="label">Humidity</div>
            <div className="value">{c.relative_humidity_2m}{units.relative_humidity_2m || "%"}</div>
          </div>
          <div>
            <div className="label">Wind</div>
            <div className="value">{c.wind_speed_10m}{units.wind_speed_10m || " km/h"}</div>
          </div>
        </div>
        {typeof c.weather_code !== "undefined" && (
          <div className="desc">{describeWeatherCode(c.weather_code)}</div>
        )}
      </div>
    );
  }

  function renderDaily() {
    const d = weather?.daily;
    if (!d?.time?.length) return null;

    return (
      <div className="card">
        <h3>7-Day Forecast</h3>
        <div className="days">
          {d.time.map((dateStr, idx) => (
            <div className="day" key={dateStr}>
              <div className="date">{new Date(dateStr).toLocaleDateString()}</div>
              <div className="cond">{describeWeatherCode(d.weather_code[idx])}</div>
              <div className="temps">
                <span className="max">↑ {Math.round(d.temperature_2m_max[idx])}°</span>
                <span className="min">↓ {Math.round(d.temperature_2m_min[idx])}°</span>
              </div>
              {typeof d.precipitation_probability_max?.[idx] !== "undefined" && (
                <div className="precip">Rain: {d.precipitation_probability_max[idx]}%</div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="weather-container">
      <h2 className="title">Weather Forecast</h2>

      <form className="search" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Enter city (e.g., Delhi, London)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {location && (
        <div className="location">
          <h3>
            {location.name}
            {location.admin1 ? `, ${location.admin1}` : ""}
            {location.country ? `, ${location.country}` : ""}
          </h3>
          <div className="coords">
            Lat: {location.latitude.toFixed(2)}, Lon: {location.longitude.toFixed(2)}
          </div>
        </div>
      )}

      {renderCurrent()}

      {renderDaily()}
    </div>
  );
}
