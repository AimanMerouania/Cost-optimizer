import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import api from '../api/api';
import type { InventoryItem } from '../types';
import { useAuth } from './AuthContext';
import { useSettings } from './SettingsContext';

export interface Alert {
    id: string;
    type: 'budget' | 'lowStock' | 'expiring' | 'weather' | 'info';
    severity: 'low' | 'medium' | 'high';
    title: string;
    message: string;
    timestamp: number;
    read: boolean;
    actionUrl?: string;
}

interface AlertsContextType {
    alerts: Alert[];
    unreadCount: number;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    clearAlert: (id: string) => void;
    refreshAlerts: () => void;
}

const AlertsContext = createContext<AlertsContextType | undefined>(undefined);

export const useAlerts = () => {
    const context = useContext(AlertsContext);
    if (!context) {
        throw new Error('useAlerts must be used within AlertsProvider');
    }
    return context;
};

export const AlertsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { currencySymbol, businessSettings } = useSettings();
    const { token } = useAuth();
    const [alerts, setAlerts] = useState<Alert[]>([]);

    useEffect(() => {
        // Sans connexion, rien à charger ; à la déconnexion, on efface les alertes du compte précédent
        if (!token) {
            setAlerts([]);
            return;
        }
        loadAlerts();
        // Rafraîchir les alertes toutes les 5 minutes
        const interval = setInterval(loadAlerts, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, [token, businessSettings.annualBudget]);

    const loadAlerts = async () => {
        try {
            const newAlerts: Alert[] = [];

            // 1. Alertes budget dépassé
            try {
                // Budget de l'année et dépenses de l'année, calculés par le serveur. Sans budget renseigné : pas d'alerte.
                const { data } = await api.get<{ annualBudget: number | null, spentThisYear: number }>('/stats/summary');
                const budget = data.annualBudget ?? 0;
                const spent = data.spentThisYear;

                if (budget > 0 && spent > budget * 0.9) {
                    newAlerts.push({
                        id: 'budget-alert',
                        type: 'budget',
                        severity: spent > budget ? 'high' : 'medium',
                        title: spent > budget ? 'Budget Dépassé' : 'Budget Presque Atteint',
                        message: `Vous avez dépensé ${spent.toFixed(2)} ${currencySymbol} cette année sur un budget de ${budget} ${currencySymbol} (${((spent / budget) * 100).toFixed(0)}%)`,
                        timestamp: Date.now(),
                        read: false,
                        actionUrl: '/costs'
                    });
                }
            } catch (error) {
                console.error('Erreur chargement alertes budget:', error);
            }

            // 2. Alertes stock bas
            try {
                const inventoryResponse = await api.get<InventoryItem[]>('/inventory/alerts/low-stock');
                const lowStockItems: InventoryItem[] = inventoryResponse.data as InventoryItem[];

                if (lowStockItems.length > 0) {
                    lowStockItems.forEach((item: InventoryItem) => {
                        newAlerts.push({
                            id: `low-stock-${item.id}`,
                            type: 'lowStock',
                            severity: 'medium',
                            title: 'Stock Bas',
                            message: `${item.name}: ${item.quantity} ${item.unit} restant${item.quantity > 1 ? 's' : ''} (seuil: ${item.minThreshold} ${item.unit})`,
                            timestamp: Date.now(),
                            read: false,
                            actionUrl: '/inventory'
                        });
                    });
                }
            } catch (error) {
                console.error('Erreur chargement alertes stock:', error);
            }

            // 3. Alertes expiration proche
            try {
                const expiringResponse = await api.get<InventoryItem[]>('/inventory/alerts/expiring');
                const expiringItems: InventoryItem[] = expiringResponse.data as InventoryItem[];

                if (expiringItems.length > 0) {
                    expiringItems.forEach((item: InventoryItem) => {
                        const daysUntilExpiry = item.expiryDate
                            ? Math.ceil((new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                            : 0;

                        newAlerts.push({
                            id: `expiring-${item.id}`,
                            type: 'expiring',
                            severity: daysUntilExpiry <= 7 ? 'high' : 'medium',
                            title: 'Expiration Proche',
                            message: `${item.name} expire ${daysUntilExpiry <= 0 ? 'aujourd\'hui' : `dans ${daysUntilExpiry} jour${daysUntilExpiry > 1 ? 's' : ''}`}`,
                            timestamp: Date.now(),
                            read: false,
                            actionUrl: '/inventory'
                        });
                    });
                }
            } catch (error) {
                console.error('Erreur chargement alertes expiration:', error);
            }

            setAlerts(newAlerts);
        } catch (error) {
            console.error('Erreur chargement alertes:', error);
        }
    };

    const markAsRead = (id: string) => {
        setAlerts(prev => prev.map(alert =>
            alert.id === id ? { ...alert, read: true } : alert
        ));
    };

    const markAllAsRead = () => {
        setAlerts(prev => prev.map(alert => ({ ...alert, read: true })));
    };

    const clearAlert = (id: string) => {
        setAlerts(prev => prev.filter(alert => alert.id !== id));
    };

    const unreadCount = alerts.filter(alert => !alert.read).length;

    return (
        <AlertsContext.Provider value={{
            alerts,
            unreadCount,
            markAsRead,
            markAllAsRead,
            clearAlert,
            refreshAlerts: loadAlerts
        }}>
            {children}
        </AlertsContext.Provider>
    );
};
