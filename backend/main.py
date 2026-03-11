from collections import deque
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware


GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"

WEATHER_CODE_MAP = {
    0: ("Clear", "☀️"),
    1: ("Mostly clear", "🌤️"),
    2: ("Partly cloudy", "⛅"),
    3: ("Overcast", "☁️"),
    45: ("Fog", "🌫️"),
    48: ("Rime fog", "🌫️"),
    51: ("Light drizzle", "🌦️"),
    53: ("Drizzle", "🌦️"),
    55: ("Dense drizzle", "🌧️"),
    56: ("Freezing drizzle", "🌧️"),
    57: ("Dense freezing drizzle", "🌧️"),
    61: ("Light rain", "🌦️"),
    63: ("Rain", "🌧️"),
    65: ("Heavy rain", "🌧️"),
    66: ("Freezing rain", "🌧️"),
    67: ("Heavy freezing rain", "🌧️"),
    71: ("Light snow", "🌨️"),
    73: ("Snow", "❄️"),
    75: ("Heavy snow", "❄️"),
    77: ("Snow grains", "🌨️"),
    80: ("Rain showers", "🌦️"),
    81: ("Rain showers", "🌧️"),
    82: ("Heavy showers", "⛈️"),
    85: ("Snow showers", "🌨️"),
    86: ("Heavy snow showers", "❄️"),
    95: ("Thunderstorm", "⛈️"),
    96: ("Thunderstorm with hail", "⛈️"),
    99: ("Severe thunderstorm", "⛈️"),
}

history: deque[str] = deque(maxlen=5)

app = FastAPI(title="Weather App API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def describe_weather(code: int) -> dict[str, str]:
    condition, icon = WEATHER_CODE_MAP.get(code, ("Unknown", "🌍"))
    return {"condition": condition, "icon": icon}


def remember_city(city: str) -> None:
    normalized = city.strip()
    # Keep history deduplicated while still surfacing the most recent successful lookup first.
    existing = [item for item in history if item.lower() != normalized.lower()]
    history.clear()
    history.extend(existing)
    history.appendleft(normalized)


async def geocode_city(client: httpx.AsyncClient, city: str) -> dict[str, Any]:
    city = city.strip()
    if not city:
        raise HTTPException(status_code=422, detail="City must not be empty.")

    try:
        response = await client.get(
            GEOCODING_URL,
            params={"name": city, "count": 1, "language": "en", "format": "json"},
        )
        response.raise_for_status()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Failed to reach geocoding service.") from exc

    payload = response.json()
    results = payload.get("results") or []
    if not results:
        raise HTTPException(status_code=404, detail=f'City "{city}" was not found.')

    return results[0]


async def fetch_weather(client: httpx.AsyncClient, city: str) -> dict[str, Any]:
    location = await geocode_city(client, city)

    try:
        response = await client.get(
            FORECAST_URL,
            params={
                "latitude": location["latitude"],
                "longitude": location["longitude"],
                "current": ",".join(
                    [
                        "temperature_2m",
                        "apparent_temperature",
                        "relative_humidity_2m",
                        "wind_speed_10m",
                        "weather_code",
                    ]
                ),
                "daily": ",".join(
                    [
                        "weather_code",
                        "temperature_2m_max",
                        "temperature_2m_min",
                    ]
                ),
                "forecast_days": 3,
                "timezone": "auto",
            },
        )
        response.raise_for_status()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Failed to reach weather service.") from exc

    payload = response.json()
    current = payload.get("current")
    daily = payload.get("daily")
    if not current or not daily:
        raise HTTPException(status_code=502, detail="Weather service returned incomplete data.")

    weather = describe_weather(current["weather_code"])
    forecast = []
    for index, date in enumerate(daily["time"][:3]):
        daily_weather = describe_weather(daily["weather_code"][index])
        forecast.append(
            {
                "date": date,
                "min_temp": daily["temperature_2m_min"][index],
                "max_temp": daily["temperature_2m_max"][index],
                "condition": daily_weather["condition"],
                "icon": daily_weather["icon"],
            }
        )

    result = {
        "city": location["name"],
        "country": location.get("country", ""),
        "temperature": current["temperature_2m"],
        "feels_like": current["apparent_temperature"],
        "humidity": current["relative_humidity_2m"],
        "wind_speed": current["wind_speed_10m"],
        "condition": weather["condition"],
        "icon": weather["icon"],
        "forecast": forecast,
    }
    remember_city(result["city"])
    return result


@app.get("/weather")
async def get_weather(city: str = Query(..., min_length=1)) -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=10.0) as client:
        return await fetch_weather(client, city)


@app.get("/weather/compare")
async def compare_weather(
    city1: str = Query(..., min_length=1),
    city2: str = Query(..., min_length=1),
) -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=10.0) as client:
        first = await fetch_weather(client, city1)
        second = await fetch_weather(client, city2)
        return {"cities": [first, second]}


@app.get("/weather/history")
async def get_history() -> dict[str, list[str]]:
    return {"history": list(history)}
