import React, { useState } from 'react';
import { Button } from './Common';
import api from '../api/api';

interface HarvestFormProps {
    cropId: number;
    cropName: string;
    onSuccess: () => void;
    onCancel: () => void;
}

export const HarvestForm: React.FC<HarvestFormProps> = ({ cropId, cropName, onSuccess, onCancel }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        cropId: cropId,
        date: new Date().toISOString().split('T')[0],
        quantity: '',
        unit: 'KG',
        unitPrice: '',
        customer: '',
        qualityGrade: 'A',
        notes: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            await api.post('/harvests', {
                ...formData,
                quantity: parseFloat(formData.quantity.toString()),
                unitPrice: parseFloat(formData.unitPrice.toString())
            });
            onSuccess();
        } catch (err) {
            console.error(err);
            alert('Erreur lors de l’enregistrement de la récolte');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="p-4 bg-[#00DDAA]/5 border border-[#00DDAA]/10 rounded-2xl mb-6">
                <p className="text-xs font-black text-[#00DDAA] uppercase tracking-widest">Culture</p>
                <p className="text-white font-bold">{cropName}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Date de Récolte</label>
                    <input
                        type="date"
                        required
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00DDAA]/50 transition-all font-medium"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Qualité</label>
                    <select
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00DDAA]/50 transition-all font-medium appearance-none"
                        value={formData.qualityGrade}
                        onChange={(e) => setFormData({ ...formData, qualityGrade: e.target.value })}
                    >
                        <option value="A" className="bg-[#0F1115]">Grade A (Top)</option>
                        <option value="B" className="bg-[#0F1115]">Grade B (Moyen)</option>
                        <option value="C" className="bg-[#0F1115]">Grade C (Bas)</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Quantité</label>
                    <div className="relative">
                        <input
                            type="number"
                            step="0.1"
                            required
                            placeholder="0.00"
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00DDAA]/50 transition-all font-medium"
                            value={formData.quantity}
                            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-600 uppercase">KG</span>
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Prix Unitaire</label>
                    <div className="relative">
                        <input
                            type="number"
                            step="0.01"
                            required
                            placeholder="0.00"
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00DDAA]/50 transition-all font-medium"
                            value={formData.unitPrice}
                            onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-600 uppercase">DH / KG</span>
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Acheteur / Client</label>
                <input
                    type="text"
                    placeholder="ex: Marjane, Souk local..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00DDAA]/50 transition-all font-medium"
                    value={formData.customer}
                    onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
                />
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Notes</label>
                <textarea
                    rows={2}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00DDAA]/50 transition-all font-medium resize-none"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
            </div>

            <div className="flex gap-4 pt-4">
                <Button variant="secondary" className="flex-1" onClick={onCancel} type="button">
                    Annuler
                </Button>
                <Button className="flex-1 font-bold" type="submit" isLoading={loading}>
                    Valider la Vente
                </Button>
            </div>
        </form>
    );
};
