import React, { useState, useEffect } from 'react';
import { Card } from '../components/Common';
import { PageSkeleton } from '../components/Skeleton';
import api from '../api/api';
import type { Crop } from '../types';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend, Cell,
    PieChart, Pie, LineChart, Line
} from 'recharts';
import { TrendingUp, Award, Target, Info, AlertCircle } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { motion } from 'framer-motion';
import ExportButtons from '../components/ExportButtons';

const AnalysisPage: React.FC = () => {
    const { currencySymbol } = useSettings();
    const [crops, setCrops] = useState<Crop[]>([]);
    const [distributionRaw, setDistributionRaw] = useState<any[]>([]);
    const [monthlyTrends, setMonthlyTrends] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [cropsRes, distRes, trendsRes] = await Promise.all([
                api.get('/crops'),
                api.get('/stats/category-distribution'),
                api.get('/stats/monthly-trends')
            ]);
            const rawCrops = cropsRes.data;
            setCrops(Array.isArray(rawCrops) ? rawCrops : (rawCrops?.content || []));

            const rawDist = distRes.data;
            setDistributionRaw(Array.isArray(rawDist) ? rawDist : (rawDist?.content || []));

            const rawTrends = trendsRes.data;
            const trendsArray = Array.isArray(rawTrends) ? rawTrends : (rawTrends?.content || []);
            setMonthlyTrends(trendsArray.map((row: any) => ({
                name: new Date(row.month).toLocaleDateString('fr-FR', { month: 'short' }),
                cost: row.cost
            })));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const categoryLabels: Record<string, string> = {
        'FERTILIZER': 'Fertilisants',
        'SEEDS': 'Semences',
        'IRRIGATION': 'Irrigation',
        'LABOR': 'Main-d\'œuvre',
        'ENERGY': 'Énergie',
        'EQUIPMENT': 'Équipement',
        'INFRASTRUCTURE': 'Infrastructure',
        'MACHINERY': 'Machinerie',
        'LABOR_ADVANCE': 'Avances sur salaire',
        'PESTICIDES': 'Pesticides',
        'TREATMENT': 'Traitements',
        'OTHER': 'Autre'
    };

    const distribution = distributionRaw.map((item: any) => ({
        ...item,
        label: categoryLabels[item.category] || item.category
    }));

    const analysisData = crops.map(crop => {
        const totalYield = crop.actualYield || crop.expectedYield || 0;
        const totalRevenue = totalYield * (crop.marketPricePerKg || 0);
        const totalCost = crop.totalCost || 0;
        const profit = totalRevenue - totalCost;
        const roi = totalCost > 0 ? (profit / totalCost) * 100 : 0;
        const breakEvenPrice = totalYield > 0 ? totalCost / totalYield : 0;

        return {
            name: crop.name,
            revenue: totalRevenue,
            cost: totalCost,
            profit: profit,
            roi: Math.round(roi),
            margin: totalRevenue > 0 ? Math.round((profit / totalRevenue) * 100) : 0,
            breakEven: breakEvenPrice,
            yield: totalYield
        };
    });

    const totalProfit = analysisData.reduce((acc, curr) => acc + curr.profit, 0);
    const avgROI = analysisData.length > 0
        ? analysisData.reduce((acc, curr) => acc + curr.roi, 0) / analysisData.length
        : 0;

    if (loading) return <PageSkeleton />;

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-white tracking-tighter flex items-center gap-3">
                        <TrendingUp className="text-[#00DDAA]" size={32} />
                        Analyse de Rentabilité
                    </h2>
                    <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">
                        Optimisez vos marges et comparez la performance de vos parcelles
                    </p>
                </div>
                <ExportButtons
                    title="Rapport de Rentabilité Agricole - Rivulis"
                    fileNamePrefix="analyse_rentabilite"
                    pdfHeaders={[['Culture', `Revenus (${currencySymbol})`, `Coûts (${currencySymbol})`, 'Bénéfice Net', 'ROI %', `Prix de Seuil (${currencySymbol}/Kg)`]]}
                    pdfData={analysisData.map(d => [
                        d.name,
                        d.revenue.toLocaleString(),
                        d.cost.toLocaleString(),
                        d.profit.toLocaleString(),
                        `${d.roi}%`,
                        d.breakEven.toFixed(2)
                    ])}
                    excelData={analysisData.map(d => ({
                        Culture: d.name,
                        Revenus: d.revenue,
                        Couts: d.cost,
                        Benefice_Net: d.profit,
                        ROI_Percent: d.roi,
                        Marge_Percent: d.margin,
                        Prix_de_Seuil: d.breakEven
                    }))}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-br from-[#16a34a] to-[#065f46] text-white border-none shadow-lg shadow-emerald-900/20">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-emerald-100 text-[10px] font-bold uppercase tracking-wider">Marge Totale Estimée</p>
                            <h3 className="text-3xl font-bold mt-2">{currencySymbol} {totalProfit.toLocaleString()}</h3>
                        </div>
                        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-md">
                            <TrendingUp size={24} />
                        </div>
                    </div>
                </Card>

                <Card className="bg-[#1A1D23] border-white/5 shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">ROI Moyen</p>
                            <h3 className="text-3xl font-bold mt-2 text-white">{avgROI.toFixed(1)}%</h3>
                        </div>
                        <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl border border-blue-500/10">
                            <Award size={24} />
                        </div>
                    </div>
                </Card>

                <Card className="bg-[#1A1D23] border-white/5 shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Meilleure Marge</p>
                            <h3 className="text-3xl font-bold mt-2 text-white">
                                {analysisData.length > 0 ? analysisData.sort((a, b) => b.roi - a.roi)[0].name : 'N/A'}
                            </h3>
                        </div>
                        <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/10">
                            <Target size={24} />
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                    <h3 className="text-lg font-bold text-white mb-8">Comparaison Coût vs Revenu</h3>
                    <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analysisData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <RechartsTooltip
                                    contentStyle={{ backgroundColor: '#1A1D23', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.4)', color: '#fff' }}
                                    formatter={(value: any) => [`${Number(value).toLocaleString()} ${currencySymbol}`, undefined]}
                                />
                                <Legend iconType="circle" />
                                <Bar dataKey="cost" name="Coûts" fill="#475569" radius={[4, 4, 0, 0]} barSize={30} />
                                <Bar dataKey="revenue" name="Revenus" fill="#00DDAA" radius={[4, 4, 0, 0]} barSize={30} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card>
                    <h3 className="text-lg font-bold text-white mb-8">Répartition des Coûts</h3>
                    <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={distribution}
                                    dataKey="amount"
                                    nameKey="label"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={120}
                                    paddingAngle={5}
                                >
                                    {distribution.map((item, index) => {
                                        const colors: Record<string, string> = {
                                            'FERTILIZER': '#10b981', // emerald-500
                                            'SEEDS': '#f59e0b',      // amber-500
                                            'IRRIGATION': '#3b82f6', // blue-500
                                            'LABOR': '#8b5cf6',      // purple-500
                                            'ENERGY': '#f97316',     // orange-500
                                            'EQUIPMENT': '#00DDAA',
                                            'OTHER': '#94a3b8'       // slate-400
                                        };
                                        return <Cell key={`cell-${index}`} fill={colors[item.category] || '#94a3b8'} />;
                                    })}
                                </Pie>
                                <RechartsTooltip
                                    contentStyle={{ backgroundColor: '#1A1D23', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.4)', color: '#fff' }}
                                    formatter={(value: any) => [`${Number(value).toLocaleString()} ${currencySymbol}`, 'Montant']}
                                />
                                <Legend iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="lg:col-span-2">
                    <h3 className="text-lg font-bold text-white mb-8">Évolution des Dépenses</h3>
                    <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={monthlyTrends}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <RechartsTooltip
                                    contentStyle={{ backgroundColor: '#1A1D23', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.4)', color: '#fff' }}
                                    formatter={(value: any) => [`${Number(value).toLocaleString()} ${currencySymbol}`, 'Dépenses']}
                                />
                                <Line type="monotone" dataKey="cost" name="Coûts Mensuels" stroke="#00DDAA" strokeWidth={4} dot={{ fill: '#1A1D23', stroke: '#00DDAA', strokeWidth: 2, r: 6 }} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            <Card className="p-0 overflow-hidden">
                <div className="flex items-center justify-between p-6">
                    <h3 className="text-lg font-bold text-white">Détails de Performance</h3>
                    <div className="flex gap-2">
                        <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/10">
                            <Award size={12} /> Très Rentable (&gt;30%)
                        </span>
                        <span className="flex items-center gap-1.5 text-[10px] font-bold text-blue-500 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/10">
                            <Info size={12} /> Correct (0-30%)
                        </span>
                        <span className="flex items-center gap-1.5 text-[10px] font-bold text-red-500 bg-red-500/10 px-2.5 py-1 rounded-full border border-red-500/10">
                            <AlertCircle size={12} /> Déficitaire
                        </span>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white/2">
                            <tr className="text-slate-500 text-[10px] uppercase tracking-[0.1em] font-bold">
                                <th className="px-6 py-4">Culture</th>
                                <th className="px-6 py-4">Revenus</th>
                                <th className="px-6 py-4">Coûts</th>
                                <th className="px-6 py-4">Bénéfice Net</th>
                                <th className="px-6 py-4">Prix de Seuil (Break-even)</th>
                                <th className="px-6 py-4 text-center">Score ROI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {analysisData.map((data, idx) => (
                                <motion.tr
                                    key={data.name}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="hover:bg-white/2 transition-colors group"
                                >
                                    <td className="px-6 py-4 font-bold text-white group-hover:text-[#00DDAA] transition-colors">
                                        {data.name}
                                        <p className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Production: {data.yield.toLocaleString()} Kg</p>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-400 font-bold">{currencySymbol} {data.revenue.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-sm text-slate-400 font-bold">{currencySymbol} {data.cost.toLocaleString()}</td>
                                    <td className={`px-6 py-4 font-bold ${data.profit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                        {currencySymbol} {data.profit.toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-sm font-bold text-amber-500">{currencySymbol} {data.breakEven.toFixed(2)}/Kg</span>
                                            <span className="text-[9px] text-slate-500 uppercase font-black tracking-tighter italic">Vendre au dessus pour être rentable</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl font-black text-sm ${data.roi > 30 ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                                            data.roi > 0 ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                                                'bg-red-500/10 text-red-500 border border-red-500/20'
                                            }`}>
                                            {data.roi}%
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default AnalysisPage;
