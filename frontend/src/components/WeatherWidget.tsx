import React, { useState, useEffect } from 'react';
import { Card } from './Common';
import { weatherService } from '../services/weatherService';
import type { SimpleWeather, DailyForecast, WeatherAlert } from '../types/weather';
import {
    Cloud,
    CloudRain,
    Sun,
    Wind,
    Droplets,
    AlertTriangle,
    Thermometer,
    ChevronDown,
    ChevronUp
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

interface WeatherWidgetProps {
    city?: string;
    countryCode?: string;
    compact?: boolean;
}

const WeatherWidget: React.FC<WeatherWidgetProps> = ({
    city,
    countryCode = 'ma',
    compact = false
}) => {
    const { preferences } = useSettings();
    const [weather, setWeather] = useState<SimpleWeather | null>(null);
    const [forecast, setForecast] = useState<DailyForecast[]>([]);
    const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expanded, setExpanded] = useState(false);

    const [targetCity, setTargetCity] = useState(city || preferences.city || 'Marrakech');

    useEffect(() => {
        if (!city && preferences.city) {
            setTargetCity(preferences.city);
        }
    }, [city, preferences.city]);

    useEffect(() => {
        loadWeatherData();
        // Rafraîchir toutes les 30 minutes
        const interval = setInterval(loadWeatherData, 30 * 60 * 1000);
        return () => clearInterval(interval);
    }, [targetCity, countryCode]); // Changed dependency from city to targetCity

    const loadWeatherData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Tenter d'obtenir la position réelle si aucune ville n'est forcée
            if (!city && navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    async (position) => {
                        const { latitude, longitude } = position.coords;
                        try {
                            const weatherData = await weatherService.getCurrentWeatherByCoords(latitude, longitude);
                            const forecastData = await weatherService.getForecastByCoords(latitude, longitude);
                            setWeather(weatherData);
                            setForecast(forecastData);
                            const weatherAlerts = weatherService.generateAlerts(weatherData, forecastData);
                            setAlerts(weatherAlerts);
                            setLoading(false);
                        } catch (err) {
                            console.error('Erreur météo par coords:', err);
                            fetchByCity();
                        }
                    },
                    () => {
                        // Erreur ou refus de géolocalisation -> fallback ville
                        fetchByCity();
                    },
                    { timeout: 5000 }
                );
            } else {
                fetchByCity();
            }

        } catch (err) {
            console.error('Erreur chargement météo:', err);
            setError('Météo indisponible pour le moment');
            setLoading(false);
        }
    };

    const fetchByCity = async () => {
        try {
            const weatherData = await weatherService.getCurrentWeather(targetCity, countryCode);
            const forecastData = await weatherService.getForecast(targetCity, countryCode);

            setWeather(weatherData);
            setForecast(forecastData);

            const weatherAlerts = weatherService.generateAlerts(weatherData, forecastData);
            setAlerts(weatherAlerts);
        } catch (err) {
            console.error('Erreur météo par ville:', err);
            setError('Météo indisponible pour le moment');
        } finally {
            setLoading(false);
        }
    };

    const getWeatherIcon = (_description: string, iconCode: string) => {
        if (iconCode.includes('01')) return <Sun className="w-12 h-12 text-yellow-400" />;
        if (iconCode.includes('02') || iconCode.includes('03')) return <Cloud className="w-12 h-12 text-slate-400" />;
        if (iconCode.includes('09') || iconCode.includes('10')) return <CloudRain className="w-12 h-12 text-blue-400" />;
        return <Cloud className="w-12 h-12 text-slate-400" />;
    };

    const getAlertIcon = (_type: WeatherAlert['type']) => {
        return <AlertTriangle className="w-5 h-5" />;
    };

    const getAlertColor = (severity: WeatherAlert['severity']) => {
        switch (severity) {
            case 'high': return 'bg-red-500/10 border-red-500/30 text-red-400';
            case 'medium': return 'bg-orange-500/10 border-orange-500/30 text-orange-400';
            case 'low': return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400';
        }
    };

    if (loading) {
        return (
            <Card className={compact ? 'p-4' : ''}>
                <div className="flex items-center justify-center py-8">
                    <div className="w-8 h-8 border-4 border-[#00DDAA]/30 border-t-[#00DDAA] rounded-full animate-spin" />
                </div>
            </Card>
        );
    }

    if (error || !weather) {
        return (
            <Card className={compact ? 'p-4' : ''}>
                <div className="text-center py-4 text-slate-400">
                    {error || 'Données météo indisponibles'}
                </div>
            </Card>
        );
    }

    if (compact) {
        return (
            <Card className="p-4 hover:border-[#00DDAA]/30 transition-all cursor-pointer" onClick={() => setExpanded(!expanded)}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {getWeatherIcon(weather.description, weather.icon)}
                        <div>
                            <div className="text-3xl font-bold text-white">{weather.temp}°</div>
                            <div className="text-sm text-slate-400">{weather.city}</div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-sm text-slate-400 capitalize">{weather.description}</div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                            <Droplets className="w-3 h-3" />
                            {weather.humidity}%
                            <Wind className="w-3 h-3 ml-2" />
                            {weatherService.msToKmh(weather.windSpeed)} km/h
                        </div>
                    </div>
                    {expanded ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </div>

                {/* Expanded view */}
                {expanded && (
                    <div className="mt-4 pt-4 border-t border-white/10 space-y-4 animate-slide-up">
                        {/* Alertes */}
                        {alerts.length > 0 && (
                            <div className="space-y-2">
                                {alerts.map((alert, index) => (
                                    <div key={index} className={`p-3 rounded-lg border flex items-start gap-2 ${getAlertColor(alert.severity)}`}>
                                        {getAlertIcon(alert.type)}
                                        <p className="text-sm flex-1">{alert.message}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Prévisions 3 jours */}
                        <div>
                            <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Prévisions</h4>
                            <div className="grid grid-cols-3 gap-2">
                                {forecast.slice(0, 3).map((day, index) => (
                                    <div key={index} className="bg-white/5 p-2 rounded-lg text-center">
                                        <div className="text-xs text-slate-400">{day.dayName.slice(0, 3)}</div>
                                        <div className="my-1">
                                            {getWeatherIcon(day.description, day.icon)}
                                        </div>
                                        <div className="text-sm font-bold text-white">
                                            {day.tempMax}° / {day.tempMin}°
                                        </div>
                                        {day.pop > 50 && (
                                            <div className="text-xs text-blue-400 mt-1">
                                                <CloudRain className="w-3 h-3 inline" /> {day.pop}%
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </Card>
        );
    }

    // Full view (dashboard)
    return (
        <Card>
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/10">
                <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
                    <Cloud size={20} />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">Météo</h3>
                    <p className="text-xs text-slate-500">{weather.city}, {weather.country}</p>
                </div>
            </div>

            {/* Météo actuelle */}
            <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                    {getWeatherIcon(weather.description, weather.icon)}
                    <div>
                        <div className="text-5xl font-bold text-white">{weather.temp}°</div>
                        <div className="text-slate-400 capitalize">{weather.description}</div>
                        <div className="text-xs text-slate-500 mt-1">
                            Ressentie: {weather.feelsLike}°
                        </div>
                    </div>
                </div>

                <div className="text-right space-y-2">
                    <div className="flex items-center justify-end gap-2 text-sm">
                        <Thermometer className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-300">{weather.tempMin}° / {weather.tempMax}°</span>
                    </div>
                    <div className="flex items-center justify-end gap-2 text-sm">
                        <Droplets className="w-4 h-4 text-blue-400" />
                        <span className="text-slate-300">{weather.humidity}%</span>
                    </div>
                    <div className="flex items-center justify-end gap-2 text-sm">
                        <Wind className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-300">{weatherService.msToKmh(weather.windSpeed)} km/h</span>
                    </div>
                    {weather.et0 && (
                        <div className="flex items-center justify-end gap-2 text-sm font-bold text-orange-400">
                            <span className="text-[10px] uppercase tracking-wider opacity-60">Estimation ET0</span>
                            <span>{weather.et0.toFixed(1)} mm/j</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Alertes */}
            {alerts.length > 0 && (
                <div className="space-y-2 mb-6">
                    {alerts.map((alert, index) => (
                        <div key={index} className={`p-3 rounded-lg border flex items-start gap-2 ${getAlertColor(alert.severity)}`}>
                            {getAlertIcon(alert.type)}
                            <p className="text-sm flex-1">{alert.message}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Prévisions 5 jours */}
            <div>
                <h4 className="text-sm font-bold text-slate-400 mb-3">Prévisions 5 jours</h4>
                <div className="space-y-2">
                    {forecast.map((day, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                            <div className="flex items-center gap-3 flex-1">
                                <div className="w-16 text-sm font-medium text-slate-300">{day.dayName}</div>
                                {getWeatherIcon(day.description, day.icon)}
                                <div className="text-sm text-slate-400 capitalize flex-1">{day.description}</div>
                            </div>
                            <div className="flex items-center gap-4">
                                {day.pop > 50 && (
                                    <div className="flex items-center gap-1 text-xs text-blue-400">
                                        <CloudRain className="w-4 h-4" />
                                        {day.pop}%
                                    </div>
                                )}
                                <div className="text-sm font-bold text-white w-24 text-right">
                                    {day.tempMax}° / <span className="text-slate-400">{day.tempMin}°</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Dernière mise à jour */}
            <div className="mt-4 pt-4 border-t border-white/10 text-xs text-slate-500 text-center">
                Mise à jour {new Date(weather.timestamp * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </div>
        </Card>
    );
};

export default WeatherWidget;
