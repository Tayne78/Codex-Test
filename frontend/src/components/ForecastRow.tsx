import type { ForecastDay } from "../types";

type ForecastRowProps = {
  forecast: ForecastDay[];
};

export function ForecastRow({ forecast }: ForecastRowProps) {
  return (
    <div className="mt-6">
      <p className="mb-3 text-sm uppercase tracking-[0.25em] text-mist/70">3-day forecast</p>
      <div className="grid gap-3 md:grid-cols-3">
        {forecast.map((day) => (
          <div
            key={day.date}
            className="rounded-2xl border border-white/8 bg-gradient-to-br from-white/8 to-white/3 p-4"
          >
            <div className="flex items-center justify-between">
              <p className="font-medium text-white">
                {new Date(day.date).toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </p>
              <span className="text-2xl">{day.icon}</span>
            </div>
            <p className="mt-3 text-sm text-mist">{day.condition}</p>
            <p className="mt-4 text-lg font-semibold text-white">
              {Math.round(day.max_temp)}° / {Math.round(day.min_temp)}°
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
