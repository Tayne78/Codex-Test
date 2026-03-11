export type ForecastDay = {
  date: string;
  min_temp: number;
  max_temp: number;
  condition: string;
  icon: string;
};

export type WeatherData = {
  city: string;
  country: string;
  temperature: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  condition: string;
  icon: string;
  forecast: ForecastDay[];
};
