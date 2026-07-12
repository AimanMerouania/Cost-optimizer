import axios from 'axios';

// Types pour les données météorologiques (Simplifiés pour Open-Meteo)
export interface SimpleWeather {
    temp: number;
    feelsLike: number;
    tempMin: number;
    tempMax: number;
    humidity: number;
    description: string;
    icon: string;
    windSpeed: number;
    city: string;
    country: string;
    timestamp: number;
    et0?: number;
}

export interface DailyForecast {
    date: string;
    dayName: string;
    tempMin: number;
    tempMax: number;
    description: string;
    icon: string;
    pop: number; // Probability of precipitation
    humidity: number;
}

export interface WeatherAlert {
    type: 'frost' | 'heat' | 'rain' | 'wind' | 'storm';
    severity: 'low' | 'medium' | 'high';
    message: string;
    timestamp: number;
}

// Codes WMO (World Meteorological Organization) vers descriptions/icônes
// https://open-meteo.com/en/docs
const WMO_CODES: { [key: number]: { desc: string, icon: string } } = {
    0: { desc: 'Ciel dégagé', icon: '01d' },
    1: { desc: 'Principalement dégagé', icon: '02d' },
    2: { desc: 'Partiellement nuageux', icon: '03d' },
    3: { desc: 'Couvert', icon: '04d' },
    45: { desc: 'Brouillard', icon: '50d' },
    48: { desc: 'Brouillard givrant', icon: '50d' },
    51: { desc: 'Bruine légère', icon: '09d' },
    53: { desc: 'Bruine modérée', icon: '09d' },
    55: { desc: 'Bruine dense', icon: '09d' },
    61: { desc: 'Pluie faible', icon: '10d' },
    63: { desc: 'Pluie modérée', icon: '10d' },
    65: { desc: 'Pluie forte', icon: '10d' },
    71: { desc: 'Neige faible', icon: '13d' },
    73: { desc: 'Neige modérée', icon: '13d' },
    75: { desc: 'Neige forte', icon: '13d' },
    80: { desc: 'Averses de pluie légères', icon: '09d' },
    81: { desc: 'Averses de pluie modérées', icon: '09d' },
    82: { desc: 'Averses de pluie violentes', icon: '09d' },
    95: { desc: 'Orage', icon: '11d' },
    96: { desc: 'Orage avec grêle légère', icon: '11d' },
    99: { desc: 'Orage avec grêle forte', icon: '11d' },
};

class WeatherService {

    // API Open-Meteo (Gratuite, pas de clé API)
    private readonly GEO_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
    private readonly METEO_API_URL = 'https://api.open-meteo.com/v1/forecast';

    /**
     * Récupère les coordonnées lat/lon d'une ville
     */
    async getCoordinates(city: string): Promise<{ lat: number, lon: number, name: string, country: string }> {
        try {
            const response = await axios.get(this.GEO_API_URL, {
                params: {
                    name: city,
                    count: 1,
                    language: 'fr',
                    format: 'json'
                }
            });

            if (!response.data.results || response.data.results.length === 0) {
                // Return default (Marrakech) if not found
                return { lat: 31.63, lon: -8.00, name: 'Marrakech', country: 'MA' };
            }

            const result = response.data.results[0];
            return {
                lat: result.latitude,
                lon: result.longitude,
                name: result.name,
                country: result.country_code.toUpperCase()
            };
        } catch (error) {
            console.error('Erreur Geocoding:', error);
            return { lat: 31.63, lon: -8.00, name: 'Marrakech', country: 'MA' };
        }
    }

    /**
     * Récupère la météo actuelle
     */
    async getCurrentWeather(city: string, _countryCode?: string): Promise<SimpleWeather> {
        const coords = await this.getCoordinates(city);
        return this.getCurrentWeatherByCoords(coords.lat, coords.lon, coords.name, coords.country);
    }

    /**
     * Récupère la météo actuelle par coordonnées
     */
    async getCurrentWeatherByCoords(lat: number, lon: number, cityName?: string, countryCode?: string): Promise<SimpleWeather> {
        try {
            const response = await axios.get(this.METEO_API_URL, {
                params: {
                    latitude: lat,
                    longitude: lon,
                    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
                    daily: 'temperature_2m_max,temperature_2m_min',
                    timezone: 'auto'
                }
            });

            const current = response.data.current;
            const daily = response.data.daily;
            const wmo = WMO_CODES[current.weather_code] || { desc: 'Inconnu', icon: '03d' };

            const weather: SimpleWeather = {
                temp: Math.round(current.temperature_2m),
                feelsLike: Math.round(current.apparent_temperature),
                tempMin: Math.round(daily.temperature_2m_min[0]),
                tempMax: Math.round(daily.temperature_2m_max[0]),
                humidity: current.relative_humidity_2m,
                description: wmo.desc,
                icon: wmo.icon,
                windSpeed: current.wind_speed_10m / 3.6,
                city: cityName || 'Ma Position',
                country: countryCode || '',
                timestamp: Date.now() / 1000,
            };

            weather.et0 = this.calculateET0(weather.temp, weather.humidity, weather.windSpeed);
            return weather;
        } catch (error) {
            console.error('Erreur Météo Coords:', error);
            return this.getMockWeather(cityName || 'Localisation');
        }
    }

    /**
     * Récupère les prévisions sur 5 jours
     */
    async getForecast(city: string, _countryCode?: string): Promise<DailyForecast[]> {
        const coords = await this.getCoordinates(city);
        return this.getForecastByCoords(coords.lat, coords.lon);
    }

    /**
     * Récupère les prévisions par coordonnées
     */
    async getForecastByCoords(lat: number, lon: number): Promise<DailyForecast[]> {
        try {
            const response = await axios.get(this.METEO_API_URL, {
                params: {
                    latitude: lat,
                    longitude: lon,
                    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
                    timezone: 'auto'
                }
            });

            const daily = response.data.daily;
            const forecasts: DailyForecast[] = [];

            // Open-Meteo returns arrays for each property
            for (let i = 0; i < Math.min(daily.time.length, 5); i++) {
                const dateStr = daily.time[i];
                const date = new Date(dateStr);
                const dayName = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' }).format(date);
                const wmo = WMO_CODES[daily.weather_code[i]] || { desc: 'Inconnu', icon: '03d' };

                forecasts.push({
                    date: dateStr,
                    dayName: dayName.charAt(0).toUpperCase() + dayName.slice(1),
                    tempMin: Math.round(daily.temperature_2m_min[i]),
                    tempMax: Math.round(daily.temperature_2m_max[i]),
                    description: wmo.desc,
                    icon: wmo.icon,
                    pop: daily.precipitation_probability_max[i],
                    humidity: 50 // Not provided in daily summary by Open-Meteo easily, using avg
                });
            }

            return forecasts;

        } catch (error) {
            console.error('Erreur Prévisions:', error);
            return this.getMockForecast();
        }
    }

    calculateET0(temp: number, humidity: number, windSpeedMs: number): number {
        const Ra = 30; // Radiation approx
        const humidFactor = (100 - humidity) / 100;
        const windFactor = 1 + (windSpeedMs / 5);
        let et0 = 0.0023 * Ra * (temp + 17.8) * Math.sqrt(10) * humidFactor * windFactor;
        return Math.min(Math.max(et0 / 4, 1.5), 12.0);
    }

    generateAlerts(weather: SimpleWeather, forecasts: DailyForecast[]): WeatherAlert[] {
        const alerts: WeatherAlert[] = [];

        if (weather.temp < 3) {
            alerts.push({ type: 'frost', severity: 'high', message: `Gel possible (${weather.temp}°C).`, timestamp: Date.now() });
        }
        if (weather.temp > 35) {
            alerts.push({ type: 'heat', severity: 'high', message: `Canicule (${weather.temp}°C).`, timestamp: Date.now() });
        }
        if (weather.windSpeed > 10) { // > 36km/h
            alerts.push({ type: 'wind', severity: 'medium', message: `Vent fort.`, timestamp: Date.now() });
        }
        const rainAlert = forecasts.slice(0, 2).find(f => f.pop > 70);
        if (rainAlert) {
            alerts.push({ type: 'rain', severity: 'medium', message: `Pluie prévue ${rainAlert.dayName}.`, timestamp: Date.now() });
        }

        return alerts;
    }

    msToKmh(speedMs: number): number {
        return Math.round(speedMs * 3.6);
    }

    getMockWeather(city: string = 'Marrakech'): SimpleWeather {
        return {
            temp: 25, feelsLike: 26, tempMin: 15, tempMax: 28, humidity: 40,
            description: 'Ensoleillé (Mock)', icon: '01d', windSpeed: 3.5,
            city: city, country: 'MA', timestamp: Date.now() / 1000,
            et0: 4.5
        };
    }

    getMockForecast(): DailyForecast[] {
        return [
            { date: '2024-01-01', dayName: 'Demain', tempMin: 14, tempMax: 24, description: 'Beau', icon: '01d', pop: 0, humidity: 40 },
            { date: '2024-01-02', dayName: 'Après-demain', tempMin: 13, tempMax: 23, description: 'Nuageux', icon: '03d', pop: 10, humidity: 45 }
        ];
    }
}

export const weatherService = new WeatherService();
