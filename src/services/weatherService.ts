import { WeatherData } from '../types';
import { calculateTHI, getHeatStressCategory } from './thiCalculator';

export interface LocationPreset {
  name: string;
  taluka: string;
  district: string;
  latitude: number;
  longitude: number;
}

export const KATHABODI_LOCATION: LocationPreset = {
  name: 'Kathabodi',
  taluka: 'Katol',
  district: 'Nagpur',
  latitude: 21.1667,
  longitude: 78.7167
};

export const VIDARBHA_LOCATIONS: LocationPreset[] = [
  KATHABODI_LOCATION,
  { name: 'Pardi (Nagpur Rural)', taluka: 'Nagpur Rural', district: 'Nagpur', latitude: 21.1458, longitude: 79.0882 },
  { name: 'Khursapar', taluka: 'Katol', district: 'Nagpur', latitude: 21.2747, longitude: 78.5867 },
  { name: 'Mansar', taluka: 'Ramtek', district: 'Nagpur', latitude: 21.3986, longitude: 79.3297 },
  { name: 'Mohpa', taluka: 'Kalmeshwar', district: 'Nagpur', latitude: 21.3197, longitude: 78.8350 },
  { name: 'Sukli', taluka: 'Hingna', district: 'Nagpur', latitude: 21.0594, longitude: 78.9669 },
  { name: 'Bori', taluka: 'Nagpur Rural', district: 'Nagpur', latitude: 20.9123, longitude: 78.9867 },
  { name: 'Bhiwapur', taluka: 'Umred', district: 'Nagpur', latitude: 20.7644, longitude: 79.5218 },
  { name: 'Ashti', taluka: 'Ashti', district: 'Wardha', latitude: 21.2056, longitude: 78.2250 },
];

/**
  * Official Open-Meteo WMO Weather Interpretation Codes
  */
export function getWeatherConditionFromCode(code: number): string {
  switch (code) {
    case 0:
      return 'Clear Sky';
    case 1:
      return 'Mainly Clear';
    case 2:
      return 'Partly Cloudy';
    case 3:
      return 'Overcast';
    case 45:
      return 'Foggy';
    case 48:
      return 'Depositing Rime Fog';
    case 51:
      return 'Light Drizzle';
    case 53:
      return 'Moderate Drizzle';
    case 55:
      return 'Dense Drizzle';
    case 56:
      return 'Light Freezing Drizzle';
    case 57:
      return 'Dense Freezing Drizzle';
    case 61:
      return 'Slight Rain';
    case 63:
      return 'Moderate Rain';
    case 65:
      return 'Heavy Rain';
    case 66:
      return 'Light Freezing Rain';
    case 67:
      return 'Heavy Freezing Rain';
    case 71:
      return 'Slight Snow Fall';
    case 73:
      return 'Moderate Snow Fall';
    case 75:
      return 'Heavy Snow Fall';
    case 77:
      return 'Snow Grains';
    case 80:
      return 'Slight Rain Showers';
    case 81:
      return 'Moderate Rain Showers';
    case 82:
      return 'Violent Rain Showers';
    case 85:
      return 'Slight Snow Showers';
    case 86:
      return 'Heavy Snow Showers';
    case 95:
      return 'Thunderstorm';
    case 96:
      return 'Thunderstorm with Slight Hail';
    case 99:
      return 'Thunderstorm with Heavy Hail';
    default:
      return 'Partly Cloudy';
  }
}

/**
 * Fetch real-time weather from Open-Meteo API (https://open-meteo.com)
 * Uses high-resolution ECMWF / GFS meteorological forecasting
 */
export async function fetchLiveWeather(
  lat: number, 
  lon: number, 
  species: 'Cattle' | 'Buffalo' | 'Other' = 'Cattle',
  locationName?: string
): Promise<WeatherData> {
  // Step 1: Direct Open-Meteo REST API call
  try {
    const openMeteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(openMeteoUrl, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const current = data.current;
      
      const tempC = Math.round(Number(current.temperature_2m) * 10) / 10;
      const humidityPercent = Math.round(Number(current.relative_humidity_2m));
      const apparentTemp = current.apparent_temperature ? Math.round(Number(current.apparent_temperature) * 10) / 10 : tempC;
      const windSpeed = Math.round(Number(current.wind_speed_10m) * 10) / 10;
      const windDirection = current.wind_direction_10m ? Math.round(Number(current.wind_direction_10m)) : undefined;
      const rainfall = Math.round(Number(current.precipitation || current.rain || 0) * 10) / 10;
      const pressure = current.surface_pressure ? Math.round(Number(current.surface_pressure)) : undefined;
      const weatherCode = Number(current.weather_code ?? 0);
      
      const thi = calculateTHI(tempC, humidityPercent);
      const heatStressCategory = getHeatStressCategory(thi, species);
      
      return {
        tempC,
        humidityPercent,
        thi,
        heatStressCategory,
        condition: getWeatherConditionFromCode(weatherCode),
        weatherCode,
        windSpeedKmH: windSpeed,
        windDirectionDeg: windDirection,
        rainfallMm: rainfall,
        apparentTemperatureC: apparentTemp,
        surfacePressureHpa: pressure,
        isSimulatedFallback: false,
        source: 'Open-Meteo Weather API',
        locationName: locationName || `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}`,
        latitude: lat,
        longitude: lon,
        fetchedAt: new Date().toISOString()
      };
    }
  } catch (directErr) {
    console.warn('Direct Open-Meteo client fetch error, trying backend proxy:', directErr);
  }

  // Step 2: Fallback to server-side Open-Meteo proxy endpoint
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}`, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      return {
        ...data,
        source: data.source || 'Open-Meteo API (Server)',
        locationName: locationName || data.locationName || `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}`,
        latitude: lat,
        longitude: lon
      };
    }
  } catch (proxyErr) {
    console.warn('Backend weather proxy unavailable:', proxyErr);
  }

  // Step 3: Realistic Vidarbha climate seasonal baseline if completely offline
  const currentMonth = new Date().getMonth(); // 0 to 11
  let baseTemp = 36.5;
  let baseHumidity = 45;

  if (currentMonth >= 2 && currentMonth <= 5) { // Summer (Mar - Jun)
    baseTemp = 40.5;
    baseHumidity = 38;
  } else if (currentMonth >= 6 && currentMonth <= 9) { // Monsoon (Jul - Oct)
    baseTemp = 31.5;
    baseHumidity = 78;
  } else { // Winter (Nov - Feb)
    baseTemp = 28.0;
    baseHumidity = 48;
  }

  const thi = calculateTHI(baseTemp, baseHumidity);
  const heatStressCategory = getHeatStressCategory(thi, species);

  return {
    tempC: baseTemp,
    humidityPercent: baseHumidity,
    thi,
    heatStressCategory,
    condition: 'Mainly Clear (Vidarbha Baseline)',
    weatherCode: 1,
    windSpeedKmH: 12.0,
    rainfallMm: 0,
    apparentTemperatureC: baseTemp + 2,
    isSimulatedFallback: true,
    source: 'Vidarbha Agro-Climatic Baseline',
    locationName: locationName || 'Vidarbha Region',
    latitude: lat,
    longitude: lon,
    fetchedAt: new Date().toISOString()
  };
}

/**
 * Fetch live Open-Meteo weather specifically for Village Kathabodi (Katol, Nagpur)
 * Coordinates: Lat 21.1667° N, Lon 78.7167° E
 */
export async function fetchKathabodiWeather(species: 'Cattle' | 'Buffalo' | 'Other' = 'Cattle'): Promise<WeatherData> {
  return fetchLiveWeather(KATHABODI_LOCATION.latitude, KATHABODI_LOCATION.longitude, species, 'Kathabodi (Katol)');
}
