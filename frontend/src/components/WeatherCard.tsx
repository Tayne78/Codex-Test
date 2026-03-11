import type { WeatherData } from "../types";
import { ForecastRow } from "./ForecastRow";

type WeatherCardProps = {
  title: string;
  weather: WeatherData;
};

export function WeatherCard({ title, weather }: WeatherCardProps) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-white/[0.08] p-6 shadow-glow backdrop-blur">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-mist/70">{title}</p>
          <h2 className="mt-2 text-3xl font-bold text-white">
            {weather.city}, {weather.country}
          </h2>
          <p className="mt-2 text-mist">{weather.condition}</p>
        </div>
        <div className="animate-float text-5xl">{weather.icon}</div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Temperature" value={`${Math.round(weather.temperature)}°C`} />
        <Stat label="Feels like" value={`${Math.round(weather.feels_like)}°C`} />
        <Stat label="Humidity" value={`${weather.humidity}%`} />
        <Stat label="Wind" value={`${Math.round(weather.wind_speed)} km/h`} />
      </div>

      <ForecastRow forecast={weather.forecast} />
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-slateNight/70 p-4">
      <p className="text-sm text-mist/80">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}
