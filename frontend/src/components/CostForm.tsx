import React, { useState } from 'react';
import { Button, Input, Card } from './Common';
import api from '../api/api';
import { Wallet } from 'lucide-react';
import type { CostCategory, Crop, LaborType } from '../types';

interface CostFormProps {
    crops: Crop[];
    onSuccess: () => void;
    onCancel: () => void;
}

const CATEGORIES: { value: CostCategory; label: string }[] = [
    { value: 'LABOR', label: 'Main d\'œuvre' },
    { value: 'SEEDS', label: 'Semences' },
    { value: 'FERTILIZER', label: 'Engrais' },
    { value: 'PESTICIDES', label: 'Produits phytosanitaires' },
    { value: 'IRRIGATION', label: 'Irrigation' },
    { value: 'ENERGY', label: 'Énergie' },
    { value: 'EQUIPMENT', label: 'Équipement' },
    { value: 'TREATMENT', label: 'Traitements' },
    { value: 'OTHER', label: 'Autres' }
];

export const CostForm: React.FC<CostFormProps> = ({ crops, onSuccess, onCancel }) => {
    const [formData, setFormData] = useState({
        cropId: '',
        category: 'LABOR' as CostCategory,
        description: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        supplier: '',
        notes: ''
    });

    // Labor Specific State
    const [laborData, setLaborData] = useState({
        laborType: 'SEASONAL' as LaborType,
        dailyWage: '',
        daysWorked: '',
        numberOfPeople: '1',
        monthlySalary: '',
        durationInMonths: '',
        socialChargesRate: '', // Amount or Rate
        benefits: '',
        contractAmount: '',
        paymentMode: 'FLAT',
        isCnss: false,
        isDeclared: false,
        laborTask: 'PLANTATION'
    });

    const [loading, setLoading] = useState(false);

    // Auto-calculate amount when labor data changes
    React.useEffect(() => {
        if (formData.category !== 'LABOR') return;

        let calculated = 0;
        const { laborType, dailyWage, daysWorked, numberOfPeople, monthlySalary, durationInMonths, socialChargesRate, benefits, contractAmount } = laborData;

        switch (laborType) {
            case 'SEASONAL':
                if (dailyWage && daysWorked) {
                    calculated = parseFloat(dailyWage) * parseFloat(daysWorked) * (parseFloat(numberOfPeople) || 1);
                }
                break;
            case 'CDD':
                if (monthlySalary && durationInMonths) {
                    // Coût = salaire_mensuel × durée + charges
                    const base = parseFloat(monthlySalary) * parseFloat(durationInMonths);
                    const charges = parseFloat(socialChargesRate) || 0;
                    calculated = base + charges;
                }
                break;
            case 'CDI':
                if (monthlySalary && durationInMonths) {
                    // Coût = (salaire + charges + avantages) × nombre_de_mois
                    const monthly = parseFloat(monthlySalary) + (parseFloat(socialChargesRate) || 0) + (parseFloat(benefits) || 0);
                    calculated = monthly * parseFloat(durationInMonths);
                }
                break;
            case 'CONTRACTOR':
                if (contractAmount) {
                    calculated = parseFloat(contractAmount);
                }
                break;
            case 'FAMILY':
                // User enters amount manually or we can estimate
                break;
        }

        if (calculated > 0) {
            setFormData(prev => ({ ...prev, amount: calculated.toFixed(2) }));
        }
    }, [laborData, formData.category]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.cropId) return alert('Veuillez sélectionner une culture');

        setLoading(true);
        try {
            const payload: any = {
                ...formData,
                cropId: parseInt(formData.cropId),
                amount: parseFloat(formData.amount),
            };

            if (formData.category === 'LABOR') {
                payload.laborType = laborData.laborType;
                payload.dailyWage = laborData.dailyWage ? parseFloat(laborData.dailyWage) : null;
                payload.daysWorked = laborData.daysWorked ? parseFloat(laborData.daysWorked) : null;
                payload.numberOfPeople = laborData.numberOfPeople ? parseInt(laborData.numberOfPeople) : null;
                payload.monthlySalary = laborData.monthlySalary ? parseFloat(laborData.monthlySalary) : null;
                payload.durationInMonths = laborData.durationInMonths ? parseFloat(laborData.durationInMonths) : null;
                payload.socialChargesRate = laborData.socialChargesRate ? parseFloat(laborData.socialChargesRate) : null;
                payload.benefits = laborData.benefits ? parseFloat(laborData.benefits) : null;
                payload.contractAmount = laborData.contractAmount ? parseFloat(laborData.contractAmount) : null;
                payload.paymentMode = laborData.paymentMode;
                payload.isCnss = laborData.isCnss;
                payload.isDeclared = laborData.isDeclared;
                payload.laborTask = laborData.laborTask;
            }

            await api.post('/costs', payload);
            onSuccess();
        } catch (err) {
            console.error(err);
            alert('Erreur lors de la saisie du coût');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
                <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
                    <Wallet size={20} />
                </div>
                <h3 className="text-xl font-bold text-white">
                    {formData.category === 'LABOR' ? 'Saisie Main d\'Œuvre' : 'Saisir un coût'}
                </h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-400 ml-1">Culture concernée</label>
                        <select
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-rivulis/20 focus:border-rivulis outline-none appearance-none cursor-pointer text-white"
                            value={formData.cropId}
                            onChange={(e) => setFormData({ ...formData, cropId: e.target.value })}
                            required
                        >
                            <option value="" className="bg-[#1A1D23]">Sélectionner une culture...</option>
                            {crops.map(crop => (
                                <option key={crop.id} value={crop.id} className="bg-[#1A1D23]">{crop.name} ({crop.variety})</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-400 ml-1">Catégorie</label>
                        <select
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-rivulis/20 focus:border-rivulis outline-none text-white"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value as CostCategory })}
                        >
                            {CATEGORIES.map(cat => (
                                <option key={cat.value} value={cat.value}>{cat.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* LABOR SPECIFIC SUB-FORM */}
                {formData.category === 'LABOR' && (
                    <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-4 animate-fade-in">
                        <div className="space-y-1.5">
                            <label className="text-sm font-bold text-slate-300 ml-1">Type de Contrat</label>
                            <select
                                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl focus:border-blue-500 outline-none font-medium text-white"
                                value={laborData.laborType}
                                onChange={(e) => setLaborData({ ...laborData, laborType: e.target.value as LaborType })}
                            >
                                <option value="SEASONAL">Saisonnier / Journalier (موسمي)</option>
                                <option value="CDD">CDD (Contrat Durée Déterminée)</option>
                                <option value="CDI">CDI (Contrat Durée Indéterminée)</option>
                                <option value="CONTRACTOR">Prestataire / Sous-traitant</option>
                                <option value="FAMILY">Familiale (Non rémunéré/Partiel)</option>
                            </select>
                        </div>

                        <div className="flex gap-4">
                            <div className="flex-1 space-y-1.5">
                                <label className="text-sm font-semibold text-slate-400">Tâche</label>
                                <select
                                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl outline-none text-white"
                                    value={laborData.laborTask}
                                    onChange={(e) => setLaborData({ ...laborData, laborTask: e.target.value })}
                                >
                                    <option value="PLANTATION">Plantation</option>
                                    <option value="IRRIGATION">Irrigation</option>
                                    <option value="TREATMENT">Traitement</option>
                                    <option value="HARVEST">Récolte</option>
                                    <option value="MAINTENANCE">Entretien</option>
                                    <option value="OTHER">Autre</option>
                                </select>
                            </div>
                            <div className="flex-1 space-y-1.5 text-center">
                                <label className="text-sm font-semibold text-slate-400 block">Déclaré CNSS ?</label>
                                <div className="flex items-center justify-center gap-4 mt-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" checked={laborData.isCnss} onChange={(e) => setLaborData({ ...laborData, isCnss: e.target.checked })} className="w-5 h-5 text-green-600 rounded" />
                                        <span className="text-sm text-slate-300">Oui</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* SEASONAL */}
                        {laborData.laborType === 'SEASONAL' && (
                            <div className="grid grid-cols-3 gap-3">
                                <Input
                                    label="Salaire Journalier (MAD)"
                                    type="number"
                                    value={laborData.dailyWage}
                                    onChange={(e) => setLaborData({ ...laborData, dailyWage: e.target.value })}
                                    placeholder="ex: 150"
                                />
                                <Input
                                    label="Nbr Jours"
                                    type="number"
                                    value={laborData.daysWorked}
                                    onChange={(e) => setLaborData({ ...laborData, daysWorked: e.target.value })}
                                    placeholder="ex: 5"
                                />
                                <Input
                                    label="Nbr Personnes"
                                    type="number"
                                    value={laborData.numberOfPeople}
                                    onChange={(e) => setLaborData({ ...laborData, numberOfPeople: e.target.value })}
                                />
                            </div>
                        )}

                        {/* CDD / CDI */}
                        {(laborData.laborType === 'CDD' || laborData.laborType === 'CDI') && (
                            <div className="grid grid-cols-2 gap-3">
                                <Input
                                    label="Salaire Mensuel (MAD)"
                                    type="number"
                                    value={laborData.monthlySalary}
                                    onChange={(e) => setLaborData({ ...laborData, monthlySalary: e.target.value })}
                                />
                                <Input
                                    label={laborData.laborType === 'CDD' ? "Durée (Mois)" : "Mois Travaillés"}
                                    type="number"
                                    value={laborData.durationInMonths}
                                    onChange={(e) => setLaborData({ ...laborData, durationInMonths: e.target.value })}
                                />
                                <Input
                                    label="Charges (CNSS/AMO) - Total"
                                    type="number"
                                    value={laborData.socialChargesRate}
                                    onChange={(e) => setLaborData({ ...laborData, socialChargesRate: e.target.value })}
                                    placeholder="Montant total des charges"
                                />
                                {laborData.laborType === 'CDI' && (
                                    <Input
                                        label="Avantages (Transport/Logement)"
                                        type="number"
                                        value={laborData.benefits}
                                        onChange={(e) => setLaborData({ ...laborData, benefits: e.target.value })}
                                    />
                                )}
                            </div>
                        )}

                        {/* CONTRACTOR */}
                        {laborData.laborType === 'CONTRACTOR' && (
                            <div className="space-y-3">
                                <Input
                                    label="Montant du Contrat"
                                    type="number"
                                    value={laborData.contractAmount}
                                    onChange={(e) => setLaborData({ ...laborData, contractAmount: e.target.value })}
                                />
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-slate-400 ml-1">Mode de Paiement</label>
                                    <select
                                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white"
                                        value={laborData.paymentMode}
                                        onChange={(e) => setLaborData({ ...laborData, paymentMode: e.target.value })}
                                    >
                                        <option value="FLAT">Forfait Global</option>
                                        <option value="DAILY">Par Journée</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        <div className="p-3 bg-blue-500/10 text-blue-400 text-sm rounded-lg flex items-start gap-2">
                            <span className="text-xl">💡</span>
                            <p className="mt-0.5">
                                {laborData.laborType === 'SEASONAL' && "Le coût est calculé : Salaire x Jours x Personnes."}
                                {laborData.laborType === 'CDD' && "Le coût inclut salaire + charges sur la durée du contrat."}
                                {laborData.laborType === 'CDI' && "Le coût intègre salaire, charges et avantages."}
                                {laborData.laborType === 'CONTRACTOR' && "Saisissez le montant total facturé par le prestataire."}
                                {laborData.laborType === 'FAMILY' && "Saisissez une estimation de la valeur du travail fourni."}
                            </p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Montant Total (€ - Estimé)"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        required
                        disabled={formData.category === 'LABOR' && laborData.laborType !== 'FAMILY'} // Auto-calculated usually
                    />
                    <Input
                        label="Description / Motif"
                        placeholder="Ex: Récolte olives"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                    />
                    <Input
                        label="Fournisseur / Responsable"
                        value={formData.supplier}
                        onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    />
                </div>

                <div className="flex gap-3 pt-4">
                    <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>Annuler</Button>
                    <Button type="submit" className="flex-1" isLoading={loading}>Enregistrer</Button>
                </div>
            </form>
        </Card>
    );
};
