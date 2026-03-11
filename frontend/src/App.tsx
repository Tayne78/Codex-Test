import { useEffect, useState } from "react";
import { ErrorBanner } from "./components/ErrorBanner";
import { LoadingSkeleton } from "./components/LoadingSkeleton";
import { SearchBar } from "./components/SearchBar";
import { WeatherCard } from "./components/WeatherCard";
import type { WeatherData } from "./types";

const API_BASE = "http://localhost:8000";
const REFRESH_MS = 60_000;

type Mode = "single" | "compare";

type CompareResponse = {
  cities: WeatherData[];
};

export default function App() {
  const [mode, setMode] = useState<Mode>("single");
  const [city, setCity] = useState("Vienna");
  const [city1, setCity1] = useState("Vienna");
  const [city2, setCity2] = useState("London");
  const [history, setHistory] = useState<string[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [comparison, setComparison] = useState<WeatherData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function readJson<T>(url: string): Promise<T> {
    const response = await fetch(url);
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.detail || "Something went wrong while loading weather data.");
    }
    return payload as T;
  }

  async function loadHistory() {
    try {
      const payload = await readJson<{ history: string[] }>(`${API_BASE}/weather/history`);
      setHistory(payload.history);
    } catch {
      // History is non-critical, so the UI should stay usable if it fails.
    }
  }

  async function fetchSingle(targetCity = city) {
    setLoading(true);
    setError("");
    try {
      const payload = await readJson<WeatherData>(
        `${API_BASE}/weather?city=${encodeURIComponent(targetCity)}`,
      );
      setWeather(payload);
      setComparison([]);
      setCity(payload.city);
      await loadHistory();
    } catch (fetchError) {
      setWeather(null);
      setError(fetchError instanceof Error ? fetchError.message : "Unable to load weather.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchCompare(firstCity = city1, secondCity = city2) {
    setLoading(true);
    setError("");
    try {
      const payload = await readJson<CompareResponse>(
        `${API_BASE}/weather/compare?city1=${encodeURIComponent(firstCity)}&city2=${encodeURIComponent(secondCity)}`,
      );
      setComparison(payload.cities);
      setWeather(null);
      setCity1(payload.cities[0]?.city ?? firstCity);
      setCity2(payload.cities[1]?.city ?? secondCity);
      await loadHistory();
    } catch (fetchError) {
      setComparison([]);
      setError(fetchError instanceof Error ? fetchError.message : "Unable to compare weather.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    if (mode === "single") {
      fetchSingle();
      return;
    }
    fetchCompare();
  }, [mode]);

  useEffect(() => {
    // The UI stays current without manual refresh, but only ever talks to the backend.
    const interval = window.setInterval(() => {
      if (mode === "single") {
        void fetchSingle();
      } else {
        void fetchCompare();
      }
    }, REFRESH_MS);

    return () => window.clearInterval(interval);
  }, [mode, city, city1, city2]);

  return (
    <main className="min-h-screen px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="text-sm uppercase tracking-[0.35em] text-sky/80">Weather Scope</p>
          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
                Live weather, cleaner comparisons.
              </h1>
              <p className="mt-3 max-w-2xl text-base text-mist">
                Search a city, compare two places side by side, and keep the latest weather synced every 60 seconds.
              </p>
            </div>
            <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
              <ModeButton active={mode === "single"} onClick={() => setMode("single")}>
                Single City
              </ModeButton>
              <ModeButton active={mode === "compare"} onClick={() => setMode("compare")}>
                Compare
              </ModeButton>
            </div>
          </div>
        </header>

        <section className="mb-6 rounded-[28px] border border-white/10 bg-white/[0.06] p-6 backdrop-blur">
          {mode === "single" ? (
            <SearchBar
              label="Find current weather"
              value={city}
              onChange={setCity}
              onSubmit={() => void fetchSingle()}
              history={history}
              loading={loading}
            />
          ) : (
            <div className="grid gap-6 xl:grid-cols-2">
              <SearchBar
                label="First city"
                value={city1}
                onChange={setCity1}
                onSubmit={() => void fetchCompare()}
                history={history}
                loading={loading}
              />
              <SearchBar
                label="Second city"
                value={city2}
                onChange={setCity2}
                onSubmit={() => void fetchCompare()}
                history={history}
                loading={loading}
              />
            </div>
          )}
        </section>

        {error && <div className="mb-6"><ErrorBanner message={error} /></div>}

        {loading ? (
          <LoadingSkeleton compare={mode === "compare"} />
        ) : mode === "single" && weather ? (
          <WeatherCard title="Current conditions" weather={weather} />
        ) : comparison.length === 2 ? (
          <div className="grid gap-6 xl:grid-cols-2">
            <WeatherCard title="City one" weather={comparison[0]} />
            <WeatherCard title="City two" weather={comparison[1]} />
          </div>
        ) : null}
      </div>
    </main>
  );
}

function ModeButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: string;
  onClick: () => void;
}) {
  return (
    <button
      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
        active ? "bg-sky text-ink" : "text-mist hover:text-white"
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
