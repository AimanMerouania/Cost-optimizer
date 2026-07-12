import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAlerts } from '../context/AlertsContext';
import { Bell, X, AlertTriangle, DollarSign, Package, Cloud, Info } from 'lucide-react';

const NotificationBell: React.FC = () => {
    const { alerts, unreadCount, markAsRead, markAllAsRead, clearAlert } = useAlerts();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const getIcon = (type: string) => {
        switch (type) {
            case 'budget': return DollarSign;
            case 'lowStock': return Package;
            case 'expiring': return AlertTriangle;
            case 'weather': return Cloud;
            default: return Info;
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'high': return 'border-red-500/30 bg-red-500/10';
            case 'medium': return 'border-orange-500/30 bg-orange-500/10';
            case 'low': return 'border-yellow-500/30 bg-yellow-500/10';
            default: return 'border-slate-500/30 bg-slate-500/10';
        }
    };

    const getIconColor = (type: string) => {
        switch (type) {
            case 'budget': return 'text-red-400';
            case 'lowStock': return 'text-orange-400';
            case 'expiring': return 'text-red-400';
            case 'weather': return 'text-blue-400';
            default: return 'text-slate-400';
        }
    };

    const handleAlertClick = (alert: any) => {
        markAsRead(alert.id);
        if (alert.actionUrl) {
            navigate(alert.actionUrl);
            setIsOpen(false);
        }
    };

    const formatTimestamp = (timestamp: number) => {
        const diff = Date.now() - timestamp;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
        if (hours > 0) return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
        if (minutes > 0) return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`;
        return 'À l\'instant';
    };

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Bell Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-white/5"
            >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            {isOpen && (
                <div className="absolute right-0 mt-2 w-96 bg-[#1A1D23] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 animate-scale-in">
                    {/* Header */}
                    <div className="p-4 border-b border-white/10 flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-white">Notifications</h3>
                            <p className="text-xs text-slate-500">{unreadCount} non lue{unreadCount > 1 ? 's' : ''}</p>
                        </div>
                        {alerts.length > 0 && (
                            <button
                                onClick={markAllAsRead}
                                className="text-xs text-[#00DDAA] hover:text-[#00DDAA]/80 font-medium"
                            >
                                Tout marquer comme lu
                            </button>
                        )}
                    </div>

                    {/* Alerts List */}
                    <div className="max-h-96 overflow-y-auto">
                        {alerts.length === 0 ? (
                            <div className="p-8 text-center text-slate-500">
                                <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p>Aucune notification</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-white/5">
                                {alerts.map(alert => {
                                    const Icon = getIcon(alert.type);
                                    return (
                                        <div
                                            key={alert.id}
                                            className={`p-4 hover:bg-white/5 transition-colors cursor-pointer group ${!alert.read ? 'bg-white/5' : ''}`}
                                            onClick={() => handleAlertClick(alert)}
                                        >
                                            <div className="flex gap-3">
                                                <div className={`p-2 rounded-lg ${getSeverityColor(alert.severity)} h-fit`}>
                                                    <Icon className={`w-5 h-5 ${getIconColor(alert.type)}`} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <h4 className="font-bold text-white text-sm">{alert.title}</h4>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                clearAlert(alert.id);
                                                            }}
                                                            className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-400"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                    <p className="text-sm text-slate-400 mt-1">{alert.message}</p>
                                                    <p className="text-xs text-slate-600 mt-2">{formatTimestamp(alert.timestamp)}</p>
                                                    {!alert.read && (
                                                        <div className="w-2 h-2 bg-[#00DDAA] rounded-full absolute right-4 top-1/2 -translate-y-1/2" />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
