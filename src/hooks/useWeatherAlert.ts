import { useState, useEffect } from 'react';
import { readWeatherLocation, type WeatherLocation } from '@/lib/stateFromCoordinates';

/**
 * WEATHER-ADAPTIVE PHASE ALERT
 * Fetches weather data from Open-Meteo (free, no API key) for the family's rounded area.
 * With no area it asks for nothing, so one place's weather is never shown as another's.
 * Detects frost warnings (<= 34°F / 1.1°C) and extreme heat (>= 100°F / 37.8°C).
 * Includes precipitation, humidity, and water recommendations.
 */

/** The only address the weather is read from. It carries rounded coordinates and nothing else about the family. */
export const weatherUrl = (location: WeatherLocation) =>
  `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=temperature_2m_min,temperature_2m_max,precipitation_sum,precipitation_probability_max&temperature_unit=celsius&timezone=auto&forecast_days=3`;

export interface WeatherAlert {
  type: 'frost' | 'heat' | 'storm';
  currentTempF: number;
  minTempF: number;
  maxTempF: number;
  message: string;
  actionNote: string;
}

export interface WaterRecommendation {
  level: 'low' | 'moderate' | 'high' | 'none';
  message: string;
  icon: string;
}

export interface WeatherData {
  currentTempF: number;
  minTempF: number;
  maxTempF: number;
  humidity: number;
  precipitationMm: number;
  precipitationChance: number;
  windMph: number;
  alerts: WeatherAlert[];
  waterRec: WaterRecommendation;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  /** False until a family has allowed a location; no weather is shown then. */
  hasLocation: boolean;
}

const celsiusToFahrenheit = (c: number): number => Math.round((c * 9 / 5) + 32);
const kmhToMph = (k: number): number => Math.round(k * 0.621371);

const getWaterRecommendation = (tempF: number, humidity: number, precipMm: number, precipChance: number): WaterRecommendation => {
  // Rain expected — skip watering
  if (precipMm > 5 || precipChance > 70) {
    return { level: 'none', message: 'Rain incoming — hold irrigation', icon: '🌧️' };
  }
  // Hot & dry — heavy water
  if (tempF >= 90 && humidity < 50) {
    return { level: 'high', message: 'Deep water early AM & mulch beds', icon: '💧💧' };
  }
  // Warm — standard water
  if (tempF >= 75) {
    return { level: 'moderate', message: 'Standard morning irrigation', icon: '💧' };
  }
  // Cool — light water
  if (tempF >= 50) {
    return { level: 'low', message: 'Light watering if soil is dry', icon: '🌱' };
  }
  // Cold — minimal
  return { level: 'none', message: 'Dormant phase — minimal water', icon: '❄️' };
};

const emptyWeather = (hasLocation: boolean): WeatherData => ({
  currentTempF: 0, minTempF: 0, maxTempF: 0, humidity: 0, precipitationMm: 0, precipitationChance: 0, windMph: 0,
  alerts: [], waterRec: { level: 'moderate', message: 'Loading...', icon: '💧' },
  isLoading: hasLocation, error: null, lastUpdated: null, hasLocation,
});

export const useWeatherAlert = (location: WeatherLocation | null): WeatherData => {
  // Only an already-rounded area is ever used; anything else counts as no location.
  const area = readWeatherLocation(location);
  const lat = area?.lat ?? null;
  const lon = area?.lon ?? null;
  const [data, setData] = useState<WeatherData>(() => emptyWeather(lat !== null));

  useEffect(() => {
    if (lat === null || lon === null) { setData(emptyWeather(false)); return; }
    let current = true;
    setData(emptyWeather(true));
    const fetchWeather = async () => {
      try {
        const res = await fetch(weatherUrl({ lat, lon }));
        
        if (!res.ok) throw new Error('Weather API unavailable');
        
        const json = await res.json();
        
        const currentC = json.current?.temperature_2m ?? 0;
        const humidity = json.current?.relative_humidity_2m ?? 50;
        const currentPrecipMm = json.current?.precipitation ?? 0;
        const windKmh = json.current?.wind_speed_10m ?? 0;
        const minCs: number[] = json.daily?.temperature_2m_min ?? [];
        const maxCs: number[] = json.daily?.temperature_2m_max ?? [];
        const dailyPrecipSums: number[] = json.daily?.precipitation_sum ?? [];
        const dailyPrecipChance: number[] = json.daily?.precipitation_probability_max ?? [];
        
        const currentF = celsiusToFahrenheit(currentC);
        const minF = minCs.length > 0 ? celsiusToFahrenheit(Math.min(...minCs)) : currentF;
        const maxF = maxCs.length > 0 ? celsiusToFahrenheit(Math.max(...maxCs)) : currentF;
        const totalPrecipMm = dailyPrecipSums.length > 0 ? dailyPrecipSums[0] : currentPrecipMm;
        const precipChance = dailyPrecipChance.length > 0 ? dailyPrecipChance[0] : 0;
        const windMph = kmhToMph(windKmh);
        
        const alerts: WeatherAlert[] = [];
        
        if (minF <= 34) {
          alerts.push({
            type: 'frost',
            currentTempF: currentF,
            minTempF: minF,
            maxTempF: maxF,
            message: `Atmospheric Dissonance: Frost Warning (${minF}°F expected).`,
            actionNote: 'Deploy occultation tarps or row covers over Zone 4 Heart Chords immediately.',
          });
        }
        
        if (maxF >= 100) {
          alerts.push({
            type: 'heat',
            currentTempF: currentF,
            minTempF: minF,
            maxTempF: maxF,
            message: `Solar Overdrive: Extreme Heat Warning (${maxF}°F expected).`,
            actionNote: 'Increase Zone 2 Flow irrigation. Deploy shade cloth over Zone 3 Solar beds.',
          });
        }

        const waterRec = getWaterRecommendation(currentF, humidity, totalPrecipMm, precipChance);
        
        if (!current) return;
        setData({
          currentTempF: currentF,
          minTempF: minF,
          maxTempF: maxF,
          humidity,
          precipitationMm: totalPrecipMm,
          precipitationChance: precipChance,
          windMph,
          alerts,
          waterRec,
          isLoading: false,
          error: null,
          lastUpdated: new Date(),
          hasLocation: true,
        });
      } catch (err) {
        if (!current) return;
        setData(prev => ({
          ...prev,
          isLoading: false,
          error: err instanceof Error ? err.message : 'Failed to fetch weather',
        }));
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 30 * 60 * 1000);
    return () => { current = false; clearInterval(interval); };
  }, [lat, lon]);

  return data;
};
