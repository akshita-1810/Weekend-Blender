import axios from 'axios';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const WMO_WEATHER_MAP = {
  0: { label: 'Clear Sky', conditionType: 'clear', icon: 'sun' },
  1: { label: 'Mainly Clear', conditionType: 'clear', icon: 'sun' },
  2: { label: 'Partly Cloudy', conditionType: 'cloudy', icon: 'cloud-sun' },
  3: { label: 'Overcast', conditionType: 'cloudy', icon: 'cloud' },
  45: { label: 'Foggy', conditionType: 'fog', icon: 'fog' },
  48: { label: 'Rime Fog', conditionType: 'fog', icon: 'fog' },
  51: { label: 'Light Drizzle', conditionType: 'rain', icon: 'rain' },
  53: { label: 'Moderate Drizzle', conditionType: 'rain', icon: 'rain' },
  55: { label: 'Dense Drizzle', conditionType: 'rain', icon: 'rain' },
  56: { label: 'Freezing Drizzle', conditionType: 'rain', icon: 'rain' },
  57: { label: 'Heavy Freezing Drizzle', conditionType: 'rain', icon: 'rain' },
  61: { label: 'Slight Rain', conditionType: 'rain', icon: 'rain' },
  63: { label: 'Moderate Rain', conditionType: 'rain', icon: 'rain' },
  65: { label: 'Heavy Rain', conditionType: 'rain', icon: 'rain' },
  66: { label: 'Freezing Rain', conditionType: 'rain', icon: 'rain' },
  67: { label: 'Heavy Freezing Rain', conditionType: 'rain', icon: 'rain' },
  71: { label: 'Light Snowfall', conditionType: 'snow', icon: 'snow' },
  73: { label: 'Moderate Snowfall', conditionType: 'snow', icon: 'snow' },
  75: { label: 'Heavy Snowfall', conditionType: 'snow', icon: 'snow' },
  77: { label: 'Snow Grains', conditionType: 'snow', icon: 'snow' },
  80: { label: 'Light Rain Showers', conditionType: 'rain', icon: 'rain' },
  81: { label: 'Moderate Rain Showers', conditionType: 'rain', icon: 'rain' },
  82: { label: 'Violent Rain Showers', conditionType: 'rain', icon: 'rain' },
  85: { label: 'Light Snow Showers', conditionType: 'snow', icon: 'snow' },
  86: { label: 'Heavy Snow Showers', conditionType: 'snow', icon: 'snow' },
  95: { label: 'Thunderstorm', conditionType: 'storm', icon: 'storm' },
  96: { label: 'Thunderstorm with Hail', conditionType: 'storm', icon: 'storm' },
  99: { label: 'Severe Thunderstorm', conditionType: 'storm', icon: 'storm' },
};

export function describeWeatherCode(code) {
  return (
    WMO_WEATHER_MAP[code] || {
      label: 'Variable Weather',
      conditionType: 'cloudy',
      icon: 'cloud-sun',
    }
  );
}

/**
 * Evaluates a daily forecast to recommend whether Outdoor or Indoor plans fit best.
 */
export function evaluateDaySuitability(dayForecast) {
  const { conditionType } = describeWeatherCode(dayForecast.weatherCode);
  const rainProb = dayForecast.precipitationProbability ?? 0;
  const rainMm = dayForecast.precipitationSum ?? 0;
  const tempMax = dayForecast.tempMax;
  const windMax = dayForecast.windSpeedMax ?? 0;

  if (
    conditionType === 'storm' ||
    conditionType === 'rain' ||
    conditionType === 'snow' ||
    rainProb >= 55 ||
    rainMm >= 3 ||
    tempMax >= 38 ||
    windMax >= 35
  ) {
    return {
      status: 'indoor_recommended',
      recommendedEnvironment: 'Indoor',
      badge: 'Indoor Recommended',
      reason:
        conditionType === 'storm' || conditionType === 'rain' || rainProb >= 55
          ? `High chance of rain (${rainProb}%) — indoor spots will keep your weekend stress-free.`
          : tempMax >= 38
            ? `Very hot daytime peak (${Math.round(tempMax)}°C) — shaded or air-conditioned indoor venues are safer.`
            : `Harsh weather conditions expected — indoor activities are recommended.`,
    };
  }

  if (rainProb >= 30 || tempMax >= 34 || tempMax <= 10 || windMax >= 25) {
    return {
      status: 'caution',
      recommendedEnvironment: 'Both',
      badge: 'Mixed / Flexible',
      reason:
        rainProb >= 30
          ? `Moderate rain chance (${rainProb}%) — keep an indoor backup handy for outdoor slots.`
          : `Mild temperature or breeze extremes (${Math.round(tempMax)}°C peak) — balance indoor breaks with outdoor stops.`,
    };
  }

  return {
    status: 'ideal',
    recommendedEnvironment: 'Outdoor',
    badge: 'Great for Outdoors',
    reason: `Pleasant conditions (${Math.round(dayForecast.tempMin)}°–${Math.round(tempMax)}°C, ${rainProb}% rain chance) — great window for outdoor plans.`,
  };
}

/**
 * Formats a Date object as YYYY-MM-DD in local time.
 */
export function toLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns the upcoming Saturday (or today if today is Saturday) as YYYY-MM-DD.
 */
export function getUpcomingSaturdayDate(referenceDate = new Date()) {
  const d = new Date(referenceDate);
  d.setHours(0, 0, 0, 0);
  const dayOfWeek = d.getDay(); // 0 = Sun, 6 = Sat
  const daysUntilSat = dayOfWeek === 6 ? 0 : (6 - dayOfWeek + 7) % 7;
  d.setDate(d.getDate() + daysUntilSat);
  return toLocalDateString(d);
}

/**
 * Adds N days to a YYYY-MM-DD string and returns YYYY-MM-DD.
 */
export function addDaysToDateString(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return toLocalDateString(date);
}

/**
 * Resolves a city string to latitude/longitude using Open-Meteo Geocoding API.
 */
export async function geocodeCity(cityName) {
  const trimmed = cityName?.trim();
  if (!trimmed) {
    throw new Error('Please enter a city or location name.');
  }

  const response = await axios.get(GEOCODING_URL, {
    params: {
      name: trimmed,
      count: 5,
      language: 'en',
      format: 'json',
    },
    timeout: 10000,
  });

  const results = response.data?.results;
  if (!Array.isArray(results) || results.length === 0) {
    throw new Error(
      `No location found for "${trimmed}". Try a nearby major city name.`
    );
  }

  const top = results[0];
  return {
    name: top.name,
    region: top.admin1 || '',
    country: top.country || '',
    latitude: top.latitude,
    longitude: top.longitude,
    timezone: top.timezone || 'auto',
  };
}

/**
 * Fetches live current weather + 16-day daily forecast from Open-Meteo Forecast API.
 */
export async function fetchWeatherForCity(cityName) {
  const location = await geocodeCity(cityName);

  const response = await axios.get(FORECAST_URL, {
    params: {
      latitude: location.latitude,
      longitude: location.longitude,
      current:
        'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,precipitation',
      daily:
        'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max',
      timezone: 'auto',
      forecast_days: 16,
    },
    timeout: 10000,
  });

  const data = response.data;
  const currentRaw = data.current || {};
  const dailyRaw = data.daily || {};

  const currentInfo = describeWeatherCode(currentRaw.weather_code);
  const current = {
    time: currentRaw.time,
    temperature: currentRaw.temperature_2m,
    apparentTemperature: currentRaw.apparent_temperature,
    humidity: currentRaw.relative_humidity_2m,
    windSpeed: currentRaw.wind_speed_10m,
    precipitation: currentRaw.precipitation,
    weatherCode: currentRaw.weather_code,
    conditionLabel: currentInfo.label,
    icon: currentInfo.icon,
  };

  const dailyList = (dailyRaw.time || []).map((dateStr, index) => {
    const weatherCode = dailyRaw.weather_code?.[index];
    const info = describeWeatherCode(weatherCode);
    const entry = {
      date: dateStr,
      weatherCode,
      conditionLabel: info.label,
      icon: info.icon,
      tempMax: dailyRaw.temperature_2m_max?.[index],
      tempMin: dailyRaw.temperature_2m_min?.[index],
      precipitationProbability:
        dailyRaw.precipitation_probability_max?.[index] ?? 0,
      precipitationSum: dailyRaw.precipitation_sum?.[index] ?? 0,
      windSpeedMax: dailyRaw.wind_speed_10m_max?.[index] ?? 0,
    };

    return {
      ...entry,
      suitability: evaluateDaySuitability(entry),
    };
  });

  return {
    location,
    timezone: data.timezone,
    fetchedAt: new Date().toISOString(),
    current,
    daily: dailyList,
  };
}
