import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import api from '../api/api';
import { useAuth } from './AuthContext';

interface Preferences {
    language: string;
    currency: string;
    dateFormat: string;
    city: string;
    theme: 'light' | 'dark' | 'auto';
}

interface BusinessSettings {
    cnssRate: number;
    defaultDailyWage: number;
    annualBudget: number; // 0 = non renseigné
}

interface SettingsContextType {
    preferences: Preferences;
    updatePreferences: (newPrefs: Partial<Preferences>) => void;
    businessSettings: BusinessSettings;
    updateBusinessSettings: (newSettings: Partial<BusinessSettings>) => Promise<void>;
    currencySymbol: string;
    currentTheme: 'light' | 'dark';
    loading: boolean;
    refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error('useSettings must be used within SettingsProvider');
    }
    return context;
};

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [preferences, setPreferences] = useState<Preferences>(() => {
        const saved = localStorage.getItem('app_preferences');
        if (saved) {
            return JSON.parse(saved);
        }
        return {
            language: 'fr',
            currency: 'MAD',
            dateFormat: 'DD/MM/YYYY',
            city: 'Marrakech',
            theme: 'auto'
        };
    });

    const [businessSettings, setBusinessSettings] = useState<BusinessSettings>({
        cnssRate: 26.0,
        defaultDailyWage: 150.0,
        annualBudget: 0
    });

    const { token } = useAuth();
    const [loading, setLoading] = useState(false);
    const [currentTheme, setCurrentTheme] = useState<'light' | 'dark'>('dark');

    const refreshSettings = async () => {
        try {
            setLoading(true);
            const response = await api.get('/users/me');
            if (response.data) {
                setBusinessSettings({
                    cnssRate: response.data.cnssRate || 26.0,
                    defaultDailyWage: response.data.defaultDailyWage || 150.0,
                    annualBudget: response.data.annualBudget ?? 0
                });
            }
        } catch (error) {
            console.error('Failed to fetch user settings:', error);
        } finally {
            setLoading(false);
        }
    };

    // Recharge les réglages à chaque connexion : avant, l'utilisateur n'est pas encore connu
    useEffect(() => {
        if (token) refreshSettings();
    }, [token]);

    useEffect(() => {
        const updateTheme = () => {
            if (preferences.theme === 'auto') {
                const hour = new Date().getHours();
                const isNight = hour < 7 || hour > 19;
                setCurrentTheme(isNight ? 'dark' : 'light');
            } else {
                setCurrentTheme(preferences.theme as 'light' | 'dark');
            }
        };

        updateTheme();
        const interval = setInterval(updateTheme, 60000);
        return () => clearInterval(interval);
    }, [preferences.theme]);

    useEffect(() => {
        if (currentTheme === 'dark') {
            document.documentElement.classList.add('dark');
            document.body.style.backgroundColor = '#0F1115';
            document.body.style.color = '#ffffff';
        } else {
            document.documentElement.classList.remove('dark');
            document.body.style.backgroundColor = '#f8fafc';
            document.body.style.color = '#0f172a';
        }
    }, [currentTheme]);

    const updatePreferences = (newPrefs: Partial<Preferences>) => {
        const updated = { ...preferences, ...newPrefs };
        setPreferences(updated);
        localStorage.setItem('app_preferences', JSON.stringify(updated));
    };

    const updateBusinessSettings = async (newSettings: Partial<BusinessSettings>) => {
        try {
            const response = await api.put('/users/me', newSettings);
            if (response.data) {
                setBusinessSettings({
                    cnssRate: response.data.cnssRate,
                    defaultDailyWage: response.data.defaultDailyWage,
                    annualBudget: response.data.annualBudget ?? 0
                });
            }
        } catch (error) {
            console.error('Failed to update business settings:', error);
            throw error;
        }
    };

    const currencySymbol = preferences.currency === 'MAD' ? 'MAD' : preferences.currency === 'EUR' ? '€' : '$';

    return (
        <SettingsContext.Provider value={{
            preferences,
            updatePreferences,
            businessSettings,
            updateBusinessSettings,
            currencySymbol,
            currentTheme,
            loading,
            refreshSettings
        }}>
            {children}
        </SettingsContext.Provider>
    );
};
