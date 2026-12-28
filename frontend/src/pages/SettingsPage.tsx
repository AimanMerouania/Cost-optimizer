import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/Common';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import api from '../api/api';
import {
    User,
    Lock,
    Globe,
    DollarSign,
    Bell,
    Trash2,
    Save,
    Settings as SettingsIcon,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Smartphone,
    Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import type { User as UserType } from '../types';

const SettingsPage: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const {
        preferences,
        updatePreferences,
        businessSettings,
        updateBusinessSettings,
    } = useSettings();

    const [activeTab, setActiveTab] = useState<'profile' | 'users' | 'preferences' | 'business' | 'account'>('profile');
    const [isSaving, setIsSaving] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    // Profile State
    const [profileData, setProfileData] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        phoneNumber: user?.phoneNumber || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    // Users Management State
    const [allUsers, setAllUsers] = useState<UserType[]>([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(false);

    // Business Settings local state (to allow editing before saving)
    const [localBusinessSettings, setLocalBusinessSettings] = useState(businessSettings);

    useEffect(() => {
        if (user) {
            setProfileData(prev => ({
                ...prev,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phoneNumber: user.phoneNumber || ''
            }));
        }
    }, [user]);

    useEffect(() => {
        setLocalBusinessSettings(businessSettings);
    }, [businessSettings]);

    useEffect(() => {
        if (activeTab === 'users' && user?.roles.includes('ADMIN')) {
            fetchUsers();
        }
    }, [activeTab, user]);

    const fetchUsers = async () => {
        setIsLoadingUsers(true);
        try {
            const response = await api.get('/users');
            const data = response.data;
            setAllUsers(Array.isArray(data) ? data : (data?.content || []));
        } catch (error) {
            showStatus('error', 'Erreur lors du chargement des utilisateurs.');
        } finally {
            setIsLoadingUsers(false);
        }
    };

    const toggleAdminRole = async (targetUser: UserType) => {
        const isAdmin = targetUser.roles.includes('ADMIN');
        const newRoles = isAdmin 
            ? targetUser.roles.filter(r => r !== 'ADMIN') 
            : [...targetUser.roles, 'ADMIN'];

        if (!newRoles.includes('WORKER')) {
            newRoles.push('WORKER');
        }

        try {
            await api.put(`/users/${targetUser.id}/roles`, { roles: newRoles });
            setAllUsers(allUsers.map(u => 
                u.id === targetUser.id ? { ...u, roles: newRoles } : u
            ));
            showStatus('success', `Rôles de ${targetUser.firstName} mis à jour.`);
        } catch (error) {
            showStatus('error', 'Erreur lors de la mise à jour des rôles.');
        }
    };

    const showStatus = (type: 'success' | 'error', message: string) => {
        setStatus({ type, message });
        setTimeout(() => setStatus(null), 5000);
    };

    const handleSaveProfile = async () => {
        if (profileData.newPassword && profileData.newPassword !== profileData.confirmPassword) {
            showStatus('error', 'Les nouveaux mots de passe ne correspondent pas.');
            return;
        }

        try {
            setIsSaving(true);
            await api.put('/users/me', {
                firstName: profileData.firstName,
                lastName: profileData.lastName,
                email: profileData.email,
                phoneNumber: profileData.phoneNumber,
                currentPassword: profileData.currentPassword || undefined,
                newPassword: profileData.newPassword || undefined
            });
            await refreshUser();
            showStatus('success', 'Profil mis à jour avec succès !');
            setProfileData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
        } catch (error: any) {
            showStatus('error', error.response?.data?.message || 'Erreur lors de la mise à jour du profil.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveBusinessSettings = async () => {
        try {
            setIsSaving(true);
            await updateBusinessSettings(localBusinessSettings);
            showStatus('success', 'Paramètres métier enregistrés !');
        } catch (error) {
            showStatus('error', 'Erreur lors de l\'enregistrement des paramètres métiers.');
        } finally {
            setIsSaving(false);
        }
    };

    const tabs = [
        { id: 'profile', label: 'Profil', icon: User, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        ...(user?.roles.includes('ADMIN') ? [{ id: 'users', label: 'Utilisateurs', icon: Users, color: 'text-indigo-400', bg: 'bg-indigo-500/10' }] : []),
        { id: 'preferences', label: 'Affichage', icon: Globe, color: 'text-purple-400', bg: 'bg-purple-500/10' },
        { id: 'business', label: 'Métier', icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        { id: 'account', label: 'Compte', icon: SettingsIcon, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    ] as const;

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-4xl font-black text-white tracking-tighter flex items-center gap-4">
                        <div className="p-3 bg-gradient-to-br from-[#00DDAA] to-[#00A0CC] rounded-2xl shadow-lg shadow-[#00DDAA]/20">
                            <SettingsIcon className="text-white" size={32} />
                        </div>
                        Paramètres
                    </h2>
                    <p className="text-slate-500 font-bold text-sm uppercase tracking-widest mt-2 ml-1">
                        Configuration de votre espace de travail
                    </p>
                </div>

                <AnimatePresence>
                    {status && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className={clsx(
                                "flex items-center gap-3 px-6 py-3 rounded-2xl border backdrop-blur-md font-bold text-sm",
                                status.type === 'success'
                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                    : "bg-red-500/10 border-red-500/20 text-red-400"
                            )}
                        >
                            {status.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                            {status.message}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Sidebar Navigation */}
                <div className="lg:col-span-3 space-y-2">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as 'profile' | 'users' | 'preferences' | 'business' | 'account')}
                            className={clsx(
                                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold transition-all duration-300 group",
                                activeTab === tab.id
                                    ? "bg-white/10 text-white shadow-xl border border-white/5"
                                    : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
                            )}
                        >
                            <div className={clsx(
                                "p-2 rounded-xl transition-colors",
                                activeTab === tab.id ? tab.bg : "bg-slate-800/50 group-hover:bg-slate-800"
                            )}>
                                <tab.icon size={18} className={activeTab === tab.id ? tab.color : "text-slate-600"} />
                            </div>
                            {tab.label}
                            {activeTab === tab.id && (
                                <motion.div layoutId="activeTab" className="ml-auto w-1.5 h-1.5 rounded-full bg-[#00DDAA]" />
                            )}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="lg:col-span-9">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {/* Profile Section */}
                            {activeTab === 'profile' && (
                                <Card className="bg-[#1A1D23]/50 backdrop-blur-xl border-white/5 p-8 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

                                    <div className="relative z-10 space-y-8">
                                        <div className="flex items-center gap-4 mb-2">
                                            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/10">
                                                <User className="text-blue-400" size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-black text-white tracking-tight">Informations de Profil</h3>
                                                <p className="text-slate-500 text-sm font-medium italic">Gérez vos coordonnées personnelles vers lesquelles l'app communique.</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <Input
                                                label="Prénom"
                                                value={profileData.firstName}
                                                onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                                                placeholder="Jean"
                                                className="bg-white/5 border-white/10"
                                            />
                                            <Input
                                                label="Nom"
                                                value={profileData.lastName}
                                                onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                                                placeholder="Dupont"
                                                className="bg-white/5 border-white/10"
                                            />
                                            <Input
                                                label="Addresse Email"
                                                type="email"
                                                value={profileData.email}
                                                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                                                placeholder="jean.dupont@agri.com"
                                                className="bg-white/5 border-white/10"
                                            />
                                            <Input
                                                label="Numéro de Téléphone"
                                                value={profileData.phoneNumber}
                                                onChange={(e) => setProfileData({ ...profileData, phoneNumber: e.target.value })}
                                                placeholder="+212 6 00 00 00 00"
                                                icon={<Smartphone size={16} />}
                                                className="bg-white/5 border-white/10"
                                            />
                                        </div>

                                        <div className="pt-8 border-t border-white/10 mt-4">
                                            <h4 className="text-white font-bold mb-6 flex items-center gap-3">
                                                <Lock size={18} className="text-[#00DDAA]" />
                                                Sécurité & Mot de Passe
                                            </h4>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <Input
                                                    label="Mot de passe actuel"
                                                    type="password"
                                                    value={profileData.currentPassword}
                                                    onChange={(e) => setProfileData({ ...profileData, currentPassword: e.target.value })}
                                                    placeholder="••••••••"
                                                    className="bg-white/5 border-white/10"
                                                />
                                                <Input
                                                    label="Nouveau mot de passe"
                                                    type="password"
                                                    value={profileData.newPassword}
                                                    onChange={(e) => setProfileData({ ...profileData, newPassword: e.target.value })}
                                                    placeholder="••••••••"
                                                    className="bg-white/5 border-white/10"
                                                />
                                                <Input
                                                    label="Confirmation"
                                                    type="password"
                                                    value={profileData.confirmPassword}
                                                    onChange={(e) => setProfileData({ ...profileData, confirmPassword: e.target.value })}
                                                    placeholder="••••••••"
                                                    className="bg-white/5 border-white/10"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex justify-end pt-4">
                                            <Button onClick={handleSaveProfile} disabled={isSaving}>
                                                {isSaving ? <Loader2 className="animate-spin mr-2" size={18} /> : <Save className="mr-2" size={18} />}
                                                Sauvegarder les modifications
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            )}

                            {/* Users Management Section (Admin Only) */}
                            {activeTab === 'users' && user?.roles.includes('ADMIN') && (
                                <Card className="bg-[#1A1D23]/50 backdrop-blur-xl border-white/5 p-8 relative overflow-hidden min-h-[500px]">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

                                    <div className="relative z-10 space-y-8">
                                        <div className="flex items-center justify-between gap-4 mb-2">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/10">
                                                    <Users className="text-indigo-400" size={24} />
                                                </div>
                                                <div>
                                                    <h3 className="text-2xl font-black text-white tracking-tight">Gestion des Utilisateurs</h3>
                                                    <p className="text-slate-500 text-sm font-medium italic">Attribuez les rôles Admin et Worker à votre équipe.</p>
                                                </div>
                                            </div>
                                            <button onClick={fetchUsers} className="p-2 bg-white/5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
                                                <Loader2 className={clsx("w-5 h-5", isLoadingUsers && "animate-spin text-[#00DDAA]")} />
                                            </button>
                                        </div>

                                        <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden mt-6">
                                            {isLoadingUsers && allUsers.length === 0 ? (
                                                <div className="p-12 text-center text-slate-400 flex flex-col items-center">
                                                    <Loader2 className="w-8 h-8 animate-spin text-[#00DDAA] mb-4" />
                                                    <p>Chargement des utilisateurs...</p>
                                                </div>
                                            ) : (
                                                <div className="divide-y divide-white/5">
                                                    {allUsers.map((u) => {
                                                        const isUserAdmin = u.roles.includes('ADMIN');
                                                        const isCurrentUser = u.id === user.id;

                                                        return (
                                                            <div key={u.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                                                                <div className="flex items-center gap-4">
                                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-white font-bold border border-white/10 shadow-inner">
                                                                        {u.firstName?.[0] || ''}{u.lastName?.[0] || ''}
                                                                    </div>
                                                                    <div>
                                                                        <h4 className="text-white font-bold text-sm flex items-center gap-2">
                                                                            {u.firstName} {u.lastName}
                                                                            {isCurrentUser && <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-400 text-[10px] uppercase tracking-widest font-black">Vous</span>}
                                                                        </h4>
                                                                        <p className="text-slate-400 text-xs">{u.email}</p>
                                                                    </div>
                                                                </div>
                                                                
                                                                <div className="flex items-center gap-3">
                                                                    <div className={clsx(
                                                                        "px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest border",
                                                                        isUserAdmin ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" : "bg-white/5 text-slate-400 border-white/10"
                                                                    )}>
                                                                        {isUserAdmin ? 'Admin' : 'Worker'}
                                                                    </div>
                                                                    
                                                                    <label className="relative inline-flex items-center cursor-pointer ml-2">
                                                                        <input 
                                                                            type="checkbox" 
                                                                            className="sr-only peer" 
                                                                            checked={isUserAdmin}
                                                                            onChange={() => toggleAdminRole(u)}
                                                                            disabled={isCurrentUser}
                                                                        />
                                                                        <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#00DDAA] opacity-80 peer-disabled:opacity-40 peer-disabled:cursor-not-allowed"></div>
                                                                    </label>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            )}

                            {/* Preferences Section */}
                            {activeTab === 'preferences' && (
                                <Card className="bg-[#1A1D23]/50 backdrop-blur-xl border-white/5 p-8 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

                                    <div className="relative z-10 space-y-8">
                                        <div className="flex items-center gap-4 mb-2">
                                            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center border border-purple-500/10">
                                                <Globe className="text-purple-400" size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-black text-white tracking-tight">Affichage & Localisation</h3>
                                                <p className="text-slate-500 text-sm font-medium italic">Personnalisez votre expérience visuelle.</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1 block">
                                                    Langue de l'interface
                                                </label>
                                                <select
                                                    className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] outline-none text-white font-bold transition-all"
                                                    value={preferences.language}
                                                    onChange={(e) => updatePreferences({ language: e.target.value })}
                                                >
                                                    <option value="fr" className="bg-[#1A1D23]">Français (FR)</option>
                                                    <option value="ar" className="bg-[#1A1D23]">العربية (AR)</option>
                                                    <option value="en" className="bg-[#1A1D23]">English (EN)</option>
                                                </select>
                                            </div>

                                            <div className="space-y-4">
                                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1 block">
                                                    Devise d'affichage
                                                </label>
                                                <select
                                                    className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] outline-none text-white font-bold transition-all"
                                                    value={preferences.currency}
                                                    onChange={(e) => updatePreferences({ currency: e.target.value })}
                                                >
                                                    <option value="MAD" className="bg-[#1A1D23]">MAD (Dirham marocain)</option>
                                                    <option value="EUR" className="bg-[#1A1D23]">EUR (Euro)</option>
                                                    <option value="USD" className="bg-[#1A1D23]">USD (Dollar américain)</option>
                                                </select>
                                            </div>

                                            <div className="space-y-4">
                                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1 block">
                                                    Thème visuel
                                                </label>
                                                <div className="grid grid-cols-3 gap-3">
                                                    {(['light', 'dark', 'auto'] as const).map(t => (
                                                        <button
                                                            key={t}
                                                            onClick={() => updatePreferences({ theme: t })}
                                                            className={clsx(
                                                                "px-3 py-3 rounded-xl border font-bold text-xs uppercase tracking-tighter transition-all",
                                                                preferences.theme === t
                                                                    ? "bg-[#00DDAA]/10 border-[#00DDAA] text-[#00DDAA]"
                                                                    : "bg-white/5 border-white/5 text-slate-500 hover:border-white/20"
                                                            )}
                                                        >
                                                            {t === 'light' ? 'Clair' : t === 'dark' ? 'Sombre' : 'Auto'}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <Input
                                                    label="Ville de l'exploitation"
                                                    value={preferences.city}
                                                    onChange={(e) => updatePreferences({ city: e.target.value })}
                                                    placeholder="Ex: Kenitra"
                                                    className="bg-white/5 border-white/10"
                                                />
                                                <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest ml-2 flex items-center gap-2">
                                                    <AlertCircle size={10} />
                                                    Utilisé pour la météo
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            )}

                            {/* Business Section */}
                            {activeTab === 'business' && (
                                <Card className="bg-[#1A1D23]/50 backdrop-blur-xl border-white/5 p-8 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

                                    <div className="relative z-10 space-y-8">
                                        <div className="flex items-center gap-4 mb-2">
                                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/10">
                                                <DollarSign className="text-emerald-400" size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-black text-white tracking-tight">Paramètres d'Exploitation</h3>
                                                <p className="text-slate-500 text-sm font-medium italic">Valeurs par défaut pour vos calculs de coûts.</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <Input
                                                label="Taux CNSS (%)"
                                                type="number"
                                                value={localBusinessSettings.cnssRate}
                                                onChange={(e) => setLocalBusinessSettings({ ...localBusinessSettings, cnssRate: parseFloat(e.target.value) })}
                                                placeholder="26"
                                                className="bg-white/5 border-white/10 text-xl font-black"
                                                step="0.1"
                                            />

                                            <Input
                                                label="Salaire journalier (MAD)"
                                                type="number"
                                                value={localBusinessSettings.defaultDailyWage}
                                                onChange={(e) => setLocalBusinessSettings({ ...localBusinessSettings, defaultDailyWage: parseFloat(e.target.value) })}
                                                placeholder="150"
                                                className="bg-white/5 border-white/10 text-xl font-black"
                                            />

                                            <div className="md:col-span-2">
                                                <Input
                                                    label="Budget annuel prévisionnel (MAD)"
                                                    type="number"
                                                    value={localBusinessSettings.annualBudget || ''}
                                                    onChange={(e) => setLocalBusinessSettings({ ...localBusinessSettings, annualBudget: parseFloat(e.target.value) || 0 })}
                                                    placeholder="Non renseigné"
                                                    className="bg-white/5 border-white/10 text-xl font-black"
                                                />
                                            </div>
                                        </div>

                                        <div className="p-5 bg-[#00DDAA]/5 border border-[#00DDAA]/10 rounded-2xl">
                                            <p className="text-sm text-[#00DDAA] font-medium leading-relaxed">
                                                💡 Ces paramètres sont intelligents : ils seront pré-remplis automatiquement lors de la création de nouvelles cultures ou charges, vous faisant gagner un temps précieux.
                                            </p>
                                        </div>

                                        <div className="flex justify-end pt-4">
                                            <Button onClick={handleSaveBusinessSettings} disabled={isSaving}>
                                                {isSaving ? <Loader2 className="animate-spin mr-2" size={18} /> : <Save className="mr-2" size={18} />}
                                                Sauvegarder les paramètres métier
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            )}

                            {/* Account Section */}
                            {activeTab === 'account' && (
                                <Card className="bg-[#1A1D23]/50 backdrop-blur-xl border-white/5 p-8 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

                                    <div className="relative z-10 space-y-8">
                                        <div className="flex items-center gap-4 mb-2">
                                            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/10">
                                                <Bell className="text-amber-400" size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-black text-white tracking-tight">Gestion du Compte</h3>
                                                <p className="text-slate-500 text-sm font-medium italic">Notifications et sécurité du compte.</p>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="p-6 bg-slate-800/20 border border-white/5 rounded-2xl">
                                                <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                                                    <Bell size={18} className="text-[#00DDAA]" />
                                                    Préférences de Notifications
                                                </h4>
                                                <div className="space-y-4">
                                                    <label className="flex items-center gap-4 p-4 bg-white/5 rounded-xl cursor-pointer hover:bg-white/10 transition-colors border border-transparent hover:border-white/5">
                                                        <input type="checkbox" className="w-6 h-6 rounded-lg bg-slate-800 border-none text-[#00DDAA] focus:ring-offset-0 focus:ring-0" defaultChecked />
                                                        <div>
                                                            <p className="text-sm text-white font-bold">Alertes Budgétaires</p>
                                                            <p className="text-xs text-slate-500">Être notifié quand les coûts dépassent 80% du budget.</p>
                                                        </div>
                                                    </label>
                                                    <label className="flex items-center gap-4 p-4 bg-white/5 rounded-xl cursor-pointer hover:bg-white/10 transition-colors border border-transparent hover:border-white/5">
                                                        <input type="checkbox" className="w-6 h-6 rounded-lg bg-slate-800 border-none text-[#00DDAA] focus:ring-offset-0 focus:ring-0" />
                                                        <div>
                                                            <p className="text-sm text-white font-bold">Rappels de rapports</p>
                                                            <p className="text-xs text-slate-500">Recevoir le récapitulatif hebdomadaire par mail.</p>
                                                        </div>
                                                    </label>
                                                </div>
                                            </div>

                                            <div className="p-6 bg-red-500/5 border border-red-500/10 rounded-2xl">
                                                <h4 className="text-red-400 font-bold mb-2 flex items-center gap-2">
                                                    <Trash2 size={18} />
                                                    Zone de danger
                                                </h4>
                                                <p className="text-xs text-red-500/60 font-medium mb-6 uppercase tracking-widest">Action Irréversible</p>
                                                <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                                                    La suppression de votre compte effacera définitivement toutes vos cultures, historiques d'irrigation et suivis de coûts. Ces données ne pourront pas être récupérées.
                                                </p>
                                                <Button
                                                    variant="danger"
                                                    className="w-full md:w-auto h-14 px-8"
                                                    onClick={() => {
                                                        if (window.confirm('Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.')) {
                                                            alert('Fonctionnalité de suppression à venir.');
                                                        }
                                                    }}
                                                >
                                                    Supprimer définitivement mon compte
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            {/* Bottom Status (Mobile) */}
            <div className="lg:hidden fixed bottom-4 left-4 right-4 z-50">
                <AnimatePresence>
                    {status && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className={clsx(
                                "flex items-center gap-3 px-6 py-4 rounded-2xl border shadow-2xl backdrop-blur-xl font-bold text-sm",
                                status.type === 'success'
                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                    : "bg-red-500/10 border-red-500/20 text-red-400"
                            )}
                        >
                            {status.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                            {status.message}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default SettingsPage;
