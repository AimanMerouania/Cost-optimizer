import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import { Sprout, LayoutDashboard, Wallet, PenTool, Users, FileText, Settings, LogOut, Menu, X, HelpCircle, Map as MapIcon, Wheat, ListTodo } from 'lucide-react';
import { clsx } from 'clsx';
import OnboardingWizard from './OnboardingWizard';
import { motion, AnimatePresence } from 'framer-motion';

const CustomNavLink = ({ to, label }: { to: string, label: string }) => (
    <NavLink
        to={to}
        className={({ isActive }) => clsx(
            "px-3 py-2.5 transition-all duration-300 relative group text-[10px] font-extrabold uppercase tracking-[0.15em]",
            isActive
                ? "text-[#00DDAA]"
                : "text-slate-400 hover:text-white"
        )}
    >
        {({ isActive }: { isActive: boolean }) => (
            <>
                {label}
                {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-1 bg-[#00DDAA] rounded-full shadow-[0_0_15px_rgba(0,221,170,0.6)]" />
                )}
            </>
        )}
    </NavLink>
);

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex min-h-screen bg-[#0B0E14] text-white font-sans selection:bg-[#00DDAA]/20">
            {/* Mesh Gradient Background Decorative Elements */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#00DDAA]/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px]" />
            </div>

            {/* Top Navigation */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-[#0B0E14]/40 backdrop-blur-2xl border-b border-white/[0.03]">
                <div className="max-w-[1440px] mx-auto px-8 py-5 flex items-center justify-between">
                    <div className="flex items-center gap-4 cursor-pointer group" onClick={() => navigate('/')}>
                        <div className="w-11 h-11 bg-gradient-to-br from-[#00DDAA] to-[#059669] rounded-2xl flex items-center justify-center shadow-xl shadow-[#00DDAA]/20 group-hover:scale-110 transition-transform duration-500">
                            <Sprout className="text-[#0B0E14] w-7 h-7" />
                        </div>
                        <div>
                            <h2 className="text-xl font-extrabold text-white tracking-tighter transition-all">AgriCoste</h2>
                            <p className="text-[9px] uppercase tracking-[0.3em] text-[#00DDAA] font-black">Intelligence Agricole</p>
                        </div>
                    </div>

                    <nav className="hidden xl:flex items-center">
                        <CustomNavLink to="/" label="Audit" />
                        <CustomNavLink to="/tasks" label="Tâches" />
                        <CustomNavLink to="/map" label="Carte" />
                        <CustomNavLink to="/crops" label="Cultures" />
                        <CustomNavLink to="/harvests" label="Récoltes" />
                        <CustomNavLink to="/costs" label="Dépenses" />
                        <CustomNavLink to="/budgets" label="Budgets" />
                        <CustomNavLink to="/labor" label="Main-d'oeuvre" />
                        <CustomNavLink to="/irrigation" label="Irrigation" />
                        <CustomNavLink to="/inventory" label="Inventaire" />
                        {isAdmin && <CustomNavLink to="/analysis" label="Analyse" />}
                        {isAdmin && <CustomNavLink to="/settings" label="Paramètres" />}
                        <CustomNavLink to="/help" label="Aide" />
                    </nav>

                    <div className="flex items-center gap-4">
                        <div className="hidden sm:block">
                            <NotificationBell />
                        </div>

                        <button
                            onClick={() => navigate('/costs')}
                            className="hidden lg:flex items-center gap-2 btn-rivulis text-xs py-3"
                        >
                            Nouvelle Saisie
                        </button>

                        <div className="hidden lg:flex items-center gap-5 pl-5 border-l border-white/5">
                            <div className="flex flex-col items-end mr-1">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{isAdmin ? 'Admin' : 'Compte'}</span>
                                <span className="text-xs font-extrabold text-white">{user?.firstName}</span>
                            </div>
                            {isAdmin ? (
                                <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-[#00DDAA] text-sm group cursor-pointer hover:border-[#00DDAA]/30 transition-all" onClick={() => navigate('/settings')}>
                                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                                </div>
                            ) : (
                                <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-slate-400 text-sm">
                                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                                </div>
                            )}
                            <button onClick={handleLogout} className="p-2 text-slate-500 hover:text-red-400 transition-colors">
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>

                        <button
                            className="xl:hidden p-2 text-slate-400 hover:text-[#00DDAA] transition-colors"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 pt-28 min-h-screen relative z-10 flex flex-col">
                <div className="px-6 lg:px-12 max-w-[1440px] mx-auto w-full pb-20">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                            className="w-full"
                        >
                            {children}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-[60] xl:hidden overflow-hidden">
                    <div className="fixed inset-0 bg-[#0B0E14]/95 backdrop-blur-2xl animate-fade-in" onClick={() => setIsMobileMenuOpen(false)} />
                    <nav className="fixed right-0 top-0 bottom-0 w-full sm:w-[400px] bg-[#0B0E14] border-l border-white/5 p-10 flex flex-col gap-8 shadow-2xl animate-slide-up">
                        <div className="flex justify-between items-center mb-10">
                            <div className="flex items-center gap-3">
                                <Sprout className="text-[#00DDAA] w-8 h-8" />
                                <span className="font-extrabold text-2xl tracking-tighter">AgriCoste</span>
                            </div>
                            <button onClick={() => setIsMobileMenuOpen(false)} className="p-3 bg-white/5 rounded-2xl text-slate-400 hover:text-white transition-all">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex flex-col gap-4">
                            <MobileNavLink to="/" label="Dashboard" onClick={() => setIsMobileMenuOpen(false)} />
                            <MobileNavLink to="/tasks" label="Planification & Tâches" onClick={() => setIsMobileMenuOpen(false)} />
                            <MobileNavLink to="/map" label="Cartographie & GPS" onClick={() => setIsMobileMenuOpen(false)} />
                            <MobileNavLink to="/crops" label="Cultures" onClick={() => setIsMobileMenuOpen(false)} />
                            <MobileNavLink to="/harvests" label="Récoltes" onClick={() => setIsMobileMenuOpen(false)} />
                            <MobileNavLink to="/costs" label="Dépenses & Coûts" onClick={() => setIsMobileMenuOpen(false)} />
                            <MobileNavLink to="/budgets" label="Budgets" onClick={() => setIsMobileMenuOpen(false)} />
                            <MobileNavLink to="/labor" label="Gestion Main-d'œuvre" onClick={() => setIsMobileMenuOpen(false)} />
                            <MobileNavLink to="/irrigation" label="Plan d'Irrigation" onClick={() => setIsMobileMenuOpen(false)} />
                            <MobileNavLink to="/inventory" label="Stocks & Inventaire" onClick={() => setIsMobileMenuOpen(false)} />
                            {isAdmin && <MobileNavLink to="/analysis" label="Analyse de Rentabilité" onClick={() => setIsMobileMenuOpen(false)} />}
                            {isAdmin && <MobileNavLink to="/settings" label="Configuration" onClick={() => setIsMobileMenuOpen(false)} />}
                            <MobileNavLink to="/help" label="Aide & Informations" onClick={() => setIsMobileMenuOpen(false)} />
                        </div>

                        <div className="mt-auto pt-10 border-t border-white/5">
                            <button onClick={handleLogout} className="w-full btn-ghost border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white">
                                <LogOut className="w-5 h-5" /> Déconnexion définitive
                            </button>
                        </div>
                    </nav>
                </div>
            )}
            {/* Global Modals / Overlays */}
            <OnboardingWizard />
        </div>
    );
};

const MobileNavLink = ({ to, label, onClick }: { to: string, label: string, onClick: () => void }) => (
    <NavLink
        to={to}
        onClick={onClick}
        className={({ isActive }) => clsx(
            "p-5 rounded-2xl text-xl font-bold transition-all flex items-center justify-between group",
            isActive ? "bg-[#00DDAA]/10 text-[#00DDAA]" : "hover:bg-white/5 text-slate-400 hover:text-white"
        )}
    >
        {label}
        <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Settings className="w-4 h-4" />
        </div>
    </NavLink>
);

export default Layout;
