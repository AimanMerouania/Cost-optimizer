// Types pour les données météorologiques
export interface WeatherCondition {
    id: number;
    main: string; // "Rain", "Clear", "Clouds", etc.
    description: string; // "light rain", "clear sky", etc.
    icon: string; // Code icône OpenWeather
}

export interface WeatherMain {
    temp: number; // Température actuelle (Celsius)
    feels_like: number; // Température ressentie
    temp_min: number; // Température min du jour
    temp_max: number; // Température max du jour
    pressure: number; // Pression atmosphérique (hPa)
    humidity: number; // Humidité (%)
}

export interface WeatherWind {
    speed: number; // Vitesse du vent (m/s)
    deg: number; // Direction du vent (degrés)
    gust?: number; // Rafales
}

export interface WeatherClouds {
    all: number; // Couverture nuageuse (%)
}

export interface WeatherRain {
    '1h'?: number; // Précipitations dernière heure (mm)
    '3h'?: number; // Précipitations 3 dernières heures (mm)
}

export interface WeatherSys {
    country: string;
    sunrise: number; // Timestamp lever du soleil
    sunset: number; // Timestamp coucher du soleil
}

// Données météo actuelles
export interface CurrentWeather {
    coord: {
        lon: number;
        lat: number;
    };
    weather: WeatherCondition[];
    base: string;
    main: WeatherMain;
    visibility: number;
    wind: WeatherWind;
    clouds: WeatherClouds;
    rain?: WeatherRain;
    dt: number; // Timestamp de la donnée
    sys: WeatherSys;
    timezone: number;
    id: number;
    name: string; // Nom de la ville
    cod: number;
}

// Prévision pour une période (3h)
export interface ForecastItem {
    dt: number; // Timestamp
    main: WeatherMain;
    weather: WeatherCondition[];
    clouds: WeatherClouds;
    wind: WeatherWind;
    visibility: number;
    pop: number; // Probabilité de précipitations (0-1)
    rain?: WeatherRain;
    sys: {
        pod: string; // "d" = day, "n" = night
    };
    dt_txt: string; // Date/heure format texte
}

// Prévisions sur plusieurs jours
export interface WeatherForecast {
    cod: string;
    message: number;
    cnt: number; // Nombre de timestamps
    list: ForecastItem[];
    city: {
        id: number;
        name: string;
        coord: {
            lat: number;
            lon: number;
        };
        country: string;
        population: number;
        timezone: number;
        sunrise: number;
        sunset: number;
    };
}

// Données météo simplifiées pour l'affichage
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

// Prévision journalière simplifiée
export interface DailyForecast {
    date: string; // Format: "2024-02-01"
    dayName: string; // "Lundi", "Mardi"
    tempMin: number;
    tempMax: number;
    description: string;
    icon: string;
    pop: number; // Probabilité de pluie
    humidity: number;
}

// Alerte météo
export interface WeatherAlert {
    type: 'frost' | 'heat' | 'rain' | 'wind' | 'storm';
    severity: 'low' | 'medium' | 'high';
    message: string;
    timestamp: number;
}
