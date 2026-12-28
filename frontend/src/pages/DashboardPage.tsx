import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button } from '../components/Common';
import { PageSkeleton } from '../components/Skeleton';
import WeatherWidget from '../components/WeatherWidget';
import { useDashboardData } from '../hooks/useDashboard';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import {
    TrendingUp,
    TrendingDown,
    ArrowUpRight,
    Plus,
    RefreshCw,
    Wallet,
    Sprout
} from 'lucide-react';
import {
    AreaChart,
    Area,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

const KPICard = ({ title, value, unit, trend, icon: Icon, color }: any) => (
    <Card className="relative overflow-visible group hover:border-[#00DDAA]/20 transition-all duration-700">
        <div className={`absolute top-0 right-0 w-32 h-32 -mr-12 -mt-12 rounded-full opacity-[0.03] blur-2xl group-hover:opacity-10 transition-opacity duration-700 ${color}`} />
        <div className="flex items-start justify-between relative z-10">
            <div className="space-y-4">
                <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.25em] mb-1">{title}</span>
                    <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-extrabold text-white tracking-tighter">{value}</span>
                        <span className="text-xs font-bold text-[#00DDAA] opacity-60 uppercase">{unit}</span>
                    </div>
                </div>
                {trend !== undefined && (
                    <div className={`flex items-center gap-2 px-2 py-1 rounded-lg w-fit text-[10px] font-black uppercase tracking-wider ${trend > 0 ? 'bg-red-500/10 text-red-400' : 'bg-[#00DDAA]/10 text-[#00DDAA]'}`}>
                        {trend > 0 ? <TrendingUp size={12} strokeWidth={3} /> : <TrendingDown size={12} strokeWidth={3} />}
                        <span>{Math.abs(trend)}% vs saison passée</span>
                    </div>
                )}
            </div>
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 ${color.replace('bg-', 'bg-').replace('/10', '')} bg-opacity-10 border border-white/5`}>
                <Icon className={color.replace('bg-', 'text-')} size={28} strokeWidth={2.5} />
            </div>
        </div>
    </Card>
);

const DashboardPage: React.FC = () => {
    const { currencySymbol } = useSettings();
    const { user } = useAuth();
    const navigate = useNavigate();
    const { crops, summary, monthlyTrends, distribution, isLoading, refetch } = useDashboardData();

    if (isLoading) return <PageSkeleton />;

    return (
        <div className="space-y-10 animate-fade-in relative">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tighter">
                        Bonjour, <span className="text-gradient">{user?.firstName || 'Agriculteur'}</span> 👋
                    </h2>
                    <p className="text-slate-500 mt-3 font-medium text-lg max-w-xl leading-relaxed">
                        Voici l'état actuel de votre exploitation. Les algorithmes d'analyse sont à jour.
                    </p>
                </div>
                <div className="flex gap-4">
                    <Button variant="secondary" onClick={() => refetch()} isLoading={isLoading} className="w-14 h-14 rounded-2xl p-0">
                        <RefreshCw className="w-5 h-5" />
                    </Button>
                    <Button onClick={() => navigate('/crops')} className="h-14 px-8 rounded-2xl text-sm uppercase tracking-widest font-black">
                        <Plus className="w-5 h-5" /> Nouvelle Culture
                    </Button>
                </div>
            </div>

            {/* Weather Widget */}
            <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
                <WeatherWidget compact={true} />
            </div>

            {/* KPI Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                <KPICard
                    title="Charges Opérationnelles (OPEX)"
                    value={summary.totalOpex?.toLocaleString() || '0'}
                    unit={currencySymbol}
                    icon={Wallet}
                    color="bg-orange-500"
                />
                <KPICard
                    title="Charges Fixes (CAPEX)"
                    value={summary.totalCapex?.toLocaleString() || '0'}
                    unit={currencySymbol}
                    icon={Sprout}
                    color="bg-blue-500"
                />
                <KPICard
                    title="Revenus des Récoltes"
                    value={summary.totalRevenue?.toLocaleString() || '0'}
                    unit={currencySymbol}
                    icon={ArrowUpRight}
                    color="bg-emerald-500"
                />
                <KPICard
                    title="Bénéfice Brut"
                    value={summary.grossProfit?.toLocaleString() || '0'}
                    unit={currencySymbol}
                    icon={TrendingUp}
                    color="bg-[#00DDAA]"
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-slide-up" style={{ animationDelay: '0.3s' }}>
                <Card className="lg:col-span-2 overflow-visible relative">
                    <div className="flex items-center justify-between mb-10">
                        <h3 className="text-xl font-extrabold text-white tracking-tight">Flux de Trésorerie Mensuelle</h3>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-xl border border-white/10">
                            <div className="w-2 h-2 rounded-full bg-[#00DDAA] animate-pulse" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Temps Réel</span>
                        </div>
                    </div>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={monthlyTrends}>
                                <defs>
                                    <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#00DDAA" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#00DDAA" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="10 10" vertical={false} stroke="#ffffff05" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'rgba(11, 14, 20, 0.95)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}
                                    cursor={{ stroke: '#00DDAA', strokeWidth: 1, strokeDasharray: '5 5' }}
                                    itemStyle={{ color: '#00DDAA', fontWeight: 'bold' }}
                                />
                                <Area type="monotone" dataKey="cost" name="Coûts" stroke="#00DDAA" strokeWidth={4} fillOpacity={1} fill="url(#colorCost)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="flex flex-col justify-between">
                    <div>
                        <h3 className="text-xl font-extrabold text-white mb-8 tracking-tight">Focus Budgétaire</h3>
                        <div className="space-y-6">
                            {distribution.map((item: any) => {
                                const totalAmount = distribution.reduce((acc, d) => acc + d.amount, 0);
                                const percentage = totalAmount > 0 ? Math.round((item.amount / totalAmount) * 100) : 0;
                                const colors: any = {
                                    'FERTILIZER': 'bg-emerald-500',
                                    'SEEDS': 'bg-amber-500',
                                    'IRRIGATION': 'bg-blue-500',
                                    'LABOR': 'bg-purple-500',
                                    'ENERGY': 'bg-orange-500',
                                    'EQUIPMENT': 'bg-[#00DDAA]',
                                    'OTHER': 'bg-slate-400'
                                };
                                const categoryLabels: Record<string, string> = {
                                    'FERTILIZER': 'Fertilisants',
                                    'SEEDS': 'Semences',
                                    'IRRIGATION': 'Irrigation',
                                    'LABOR': 'Main-d\'œuvre',
                                    'ENERGY': 'Énergie',
                                    'EQUIPMENT': 'Équipement',
                                    'PESTICIDES': 'Pesticides',
                                    'TREATMENT': 'Traitements',
                                    'OTHER': 'Autre'
                                };
                                return (
                                    <div key={item.category} className="space-y-2 group cursor-pointer">
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs font-black text-slate-500 uppercase tracking-widest group-hover:text-white transition-colors">{categoryLabels[item.category] || item.category}</span>
                                            <span className="text-sm font-black text-[#00DDAA]">{percentage}%</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-white/[0.03] rounded-full overflow-hidden">
                                            <div className={`h-full ${colors[item.category] || 'bg-slate-500'} rounded-full group-hover:opacity-100 opacity-60 transition-all duration-500`} style={{ width: `${percentage}%` }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-10 p-5 bg-[#00DDAA]/5 border border-[#00DDAA]/10 rounded-[1.5rem] relative overflow-hidden group">
                        <div className="absolute -top-10 -right-10 w-24 h-24 bg-[#00DDAA]/10 rounded-full blur-2xl animate-pulse" />
                        <h4 className="text-xs font-black text-[#00DDAA] flex items-center gap-2 uppercase tracking-widest relative z-10">
                            <ArrowUpRight size={18} /> Conseil Agronomique
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-3 leading-relaxed font-bold relative z-10">
                            Ajoutez votre <span className="text-[#00DDAA]">prix de marché (DH/Kg)</span> et votre rendement attendu sur vos cultures pour débloquer l'analyse de rentabilité.
                        </p>
                    </div>
                </Card>
            </div>

            {/* Crops Bar Chart Container */}
            <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
                <Card className="overflow-visible relative">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                        <div>
                            <h3 className="text-2xl font-black text-white tracking-tighter">Performance par Culture</h3>
                            <p className="text-[10px] uppercase font-black tracking-[0.2em] text-[#00DDAA] mt-1">Coût vs Revenu Espéré</p>
                        </div>
                        <Button variant="secondary" onClick={() => navigate('/costs')} className="btn-ghost text-[10px] tracking-widest uppercase h-max py-3">Consulter Historique Complet</Button>
                    </div>
                    {crops.length > 0 ? (
                        <div className="h-[400px] w-full mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={crops.map((crop: any) => ({
                                        name: crop.name,
                                        cost: crop.totalCost || 0,
                                        revenue: (crop.expectedYield || 0) * (crop.marketPricePerKg || 0)
                                    }))}
                                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
                                        dy={10}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
                                        tickFormatter={(value) => `${value.toLocaleString()}`}
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'rgba(11, 14, 20, 0.95)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}
                                        cursor={{ fill: '#ffffff02' }}
                                        itemStyle={{ fontWeight: 'bold' }}
                                        formatter={(value: any) => [`${Number(value).toLocaleString()} ${currencySymbol}`, undefined]}
                                    />
                                    <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px', fontWeight: 'bold', color: '#64748b' }} />
                                    <Bar dataKey="cost" name="Coût Réalisé" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={50} />
                                    <Bar dataKey="revenue" name="Revenu Espéré" fill="#00DDAA" radius={[4, 4, 0, 0]} maxBarSize={50} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-4 py-16">
                            <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center text-slate-700">
                                <Sprout size={32} />
                            </div>
                            <p className="text-sm font-black text-slate-600 uppercase tracking-widest">Base de données parcelles vide</p>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default DashboardPage;
