import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/Common';
import api from '../api/api';
import { DollarSign, Plus, X, Trash2 } from 'lucide-react';
import type { Budget, CostCategory } from '../types';

const COST_CATEGORIES: CostCategory[] = [
    'LABOR', 'SEEDS', 'FERTILIZER', 'PESTICIDES', 'IRRIGATION',
    'ENERGY', 'EQUIPMENT', 'INFRASTRUCTURE', 'MACHINERY', 'TREATMENT', 'OTHER'
];

export const BudgetsPage: React.FC = () => {
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        year: new Date().getFullYear().toString(),
        month: '',
        category: '',
        amount: ''
    });

    useEffect(() => {
        fetchBudgets();
    }, []);

    const fetchBudgets = async () => {
        setLoading(true);
        try {
            const res = await api.get('/budgets');
            setBudgets(res.data);
        } catch (error) {
            console.error('Error fetching budgets:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveBudget = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload: any = {
                year: parseInt(formData.year),
                amount: parseFloat(formData.amount)
            };
            
            if (formData.month) payload.month = parseInt(formData.month);
            if (formData.category) payload.category = formData.category;

            await api.post('/budgets', payload);
            setIsFormOpen(false);
            setFormData({
                year: new Date().getFullYear().toString(),
                month: '',
                category: '',
                amount: ''
            });
            fetchBudgets();
        } catch (error) {
            console.error('Error saving budget:', error);
            alert('Erreur lors de la sauvegarde');
        }
    };

    const deleteBudget = async (id: number) => {
        if (!confirm('Supprimer ce budget ?')) return;
        try {
            await api.delete(`/budgets/${id}`);
            setBudgets(budgets.filter(b => b.id !== id));
        } catch (error) {
            console.error('Error deleting budget:', error);
        }
    };

    const getMonthName = (month?: number) => {
        if (!month) return 'Annuel';
        const date = new Date(2000, month - 1, 1);
        return date.toLocaleString('fr-FR', { month: 'long' });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                        <DollarSign className="text-rivulis" size={32} />
                        Gestion des Budgets
                    </h1>
                    <p className="text-slate-400 mt-1">Définissez vos budgets prévisionnels par catégorie et par mois</p>
                </div>
                <Button onClick={() => setIsFormOpen(true)} className="flex items-center gap-2">
                    <Plus size={20} />
                    Nouveau Budget
                </Button>
            </div>

            {isFormOpen && (
                <Card className="animate-slide-up border-rivulis/50">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-white">Nouveau Budget</h3>
                        <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-white">
                            <X size={24} />
                        </button>
                    </div>
                    <form onSubmit={handleSaveBudget} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Année"
                                type="number"
                                min={2000}
                                max={2100}
                                value={formData.year}
                                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                                required
                            />
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-slate-400 ml-1">Mois (Optionnel)</label>
                                <select
                                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:border-rivulis outline-none text-white transition-colors"
                                    value={formData.month}
                                    onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                                >
                                    <option value="" className="bg-[#1A1D23]">Toute l'année</option>
                                    {Array.from({ length: 12 }, (_, i) => (
                                        <option key={i + 1} value={i + 1} className="bg-[#1A1D23]">
                                            {new Date(2000, i, 1).toLocaleString('fr-FR', { month: 'long' })}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-slate-400 ml-1">Catégorie (Optionnel)</label>
                                <select
                                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:border-rivulis outline-none text-white transition-colors"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                >
                                    <option value="" className="bg-[#1A1D23]">Global (Toutes catégories)</option>
                                    {COST_CATEGORIES.map(c => (
                                        <option key={c} value={c} className="bg-[#1A1D23]">{c}</option>
                                    ))}
                                </select>
                            </div>
                            <Input
                                label="Montant Alloué (MAD)"
                                type="number"
                                min={0}
                                step={0.01}
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                required
                            />
                        </div>

                        <div className="flex gap-3 justify-end pt-4">
                            <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>Annuler</Button>
                            <Button type="submit">Enregistrer</Button>
                        </div>
                    </form>
                </Card>
            )}

            {loading ? (
                <div className="flex justify-center p-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rivulis"></div>
                </div>
            ) : budgets.length === 0 ? (
                <Card className="p-12 text-center text-slate-400 flex flex-col items-center justify-center">
                    <DollarSign size={48} className="text-slate-600 mb-4 opacity-50" />
                    <h3 className="text-xl font-bold text-white mb-2">Aucun budget défini</h3>
                    <p>Définissez vos budgets pour analyser votre rentabilité.</p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {budgets.map(budget => (
                        <Card key={budget.id} className="p-6 hover:border-rivulis/50 transition-colors group relative">
                            <button
                                onClick={() => deleteBudget(budget.id)}
                                className="absolute top-4 right-4 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <Trash2 size={20} />
                            </button>
                            <div className="text-rivulis/80 text-sm font-semibold mb-2 uppercase tracking-wider">
                                {budget.year} • {getMonthName(budget.month)}
                            </div>
                            <div className="text-2xl font-bold text-white mb-1">
                                {budget.amount.toLocaleString('fr-FR')} MAD
                            </div>
                            <div className="text-slate-400">
                                {budget.category ? `Catégorie : ${budget.category}` : 'Budget Global'}
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};
