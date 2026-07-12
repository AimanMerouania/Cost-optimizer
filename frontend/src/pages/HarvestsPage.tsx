import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/Common';
import { PageSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import api from '../api/api';
import type { Crop, Harvest } from '../types';
import { Wheat, Plus, Edit2, Trash2, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

const HarvestsPage: React.FC = () => {
    const { isAdmin } = useAuth();
    const { currencySymbol } = useSettings();
    const [crops, setCrops] = useState<Crop[]>([]);
    const [selectedCropId, setSelectedCropId] = useState<number | ''>('');
    const [harvests, setHarvests] = useState<Harvest[]>([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingHarvest, setEditingHarvest] = useState<Harvest | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Confirm dialog
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmId, setConfirmId] = useState<number | null>(null);

    const initialFormData = {
        cropId: '',
        harvestDate: new Date().toISOString().split('T')[0],
        quantity: '',
        unit: 'KG',
        quality: 'A',
        unitPrice: '',
        buyer: '',
        notes: ''
    };

    const [formData, setFormData] = useState(initialFormData);

    useEffect(() => {
        fetchCrops();
    }, []);

    const fetchCrops = async () => {
        try {
            const res = await api.get('/crops');
            const rawData = res.data;
            const cropsArray = Array.isArray(rawData) ? rawData : (rawData?.content || []);
            setCrops(cropsArray);
            if (cropsArray.length > 0) {
                setSelectedCropId(cropsArray[0].id);
                fetchHarvests(cropsArray[0].id);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchHarvests = async (cropId: number) => {
        try {
            setLoading(true);
            const res = await api.get(`/harvests/crop/${cropId}`);
            const rawData = res.data;
            setHarvests(Array.isArray(rawData) ? rawData : (rawData?.content || []));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCropChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const id = parseInt(e.target.value);
        setSelectedCropId(id);
        fetchHarvests(id);
    };

    const openAddModal = () => {
        setEditingHarvest(null);
        setFormData(initialFormData);
        setSubmitError(null);
        setIsModalOpen(true);
    };

    const openEditModal = (h: Harvest) => {
        setEditingHarvest(h);
        setFormData({
            cropId: h.cropId.toString(),
            harvestDate: h.date || '',
            quantity: h.quantity.toString(),
            unit: h.unit,
            quality: h.qualityGrade || 'A',
            unitPrice: h.unitPrice?.toString() || '',
            buyer: h.customer || '',
            notes: h.notes || ''
        });
        setSubmitError(null);
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);
        try {
            const payload = {
                cropId: selectedCropId || parseInt(formData.cropId),
                date: formData.harvestDate,
                quantity: parseFloat(formData.quantity),
                unit: formData.unit,
                unitPrice: formData.unitPrice ? parseFloat(formData.unitPrice) : null,
                qualityGrade: formData.quality,
                customer: formData.buyer,
                notes: formData.notes,
            };

            if (editingHarvest) {
                await api.put(`/harvests/${editingHarvest.id}`, payload);
            } else {
                await api.post('/harvests', payload);
            }

            setIsModalOpen(false);
            setEditingHarvest(null);
            setFormData(initialFormData);
            if (selectedCropId) fetchHarvests(selectedCropId as number);
        } catch (err) {
            console.error(err);
            setSubmitError('Erreur lors de l\'enregistrement de la récolte.');
        }
    };

    const requestDeleteHarvest = (id: number) => {
        setConfirmId(id);
        setConfirmOpen(true);
    };

    const handleDeleteHarvest = async () => {
        if (!confirmId) return;
        try {
            await api.delete(`/harvests/${confirmId}`);
            if (selectedCropId) fetchHarvests(selectedCropId as number);
        } catch (err) {
            console.error(err);
        } finally {
            setConfirmOpen(false);
            setConfirmId(null);
        }
    };

    const totalRevenue = harvests.reduce((acc, h) => acc + (h.quantity * (h.unitPrice || 0)), 0);

    if (loading && harvests.length === 0) return <PageSkeleton />;

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-bold text-white tracking-tight">Récoltes & Revenus</h2>
                    <p className="text-slate-400 mt-1">Gérez vos récoltes et suivez la valorisation de votre production.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button onClick={openAddModal}>
                        <Plus className="w-4 h-4" />
                        Nouvelle Récolte
                    </Button>
                </div>
            </div>

            <Card className="bg-[#1A1D23]/50 backdrop-blur-md border-white/5 p-4 space-y-4">
                <div className="flex flex-col md:flex-row items-center gap-3">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest min-w-max ml-2">Culture</label>
                    <select
                        className="flex-1 max-w-xs px-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] transition-all text-white font-bold text-sm"
                        value={selectedCropId}
                        onChange={handleCropChange}
                    >
                        <option value="" className="bg-[#1A1D23]">Sélectionnez une culture...</option>
                        {crops.map(crop => (
                            <option key={crop.id} value={crop.id} className="bg-[#1A1D23]">{crop.name} ({crop.variety})</option>
                        ))}
                    </select>
                </div>
            </Card>

            <div className="grid grid-cols-1 gap-4">
                {harvests.length > 0 ? (
                    <div className="bg-[#1A1D23] rounded-2xl border border-white/5 overflow-hidden shadow-2xl">
                        <table className="w-full text-left">
                            <thead className="bg-white/2">
                                <tr className="text-slate-500 text-[10px] uppercase tracking-[0.1em] font-bold">
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Acheteur / Qualité</th>
                                    <th className="px-6 py-4">Quantité</th>
                                    <th className="px-6 py-4 text-right">Revenu Estimé</th>
                                    <th className="px-6 py-4 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {harvests.map((h) => (
                                    <tr key={h.id} className="group hover:bg-white/2 transition-colors">
                                        <td className="px-6 py-4 text-sm font-bold text-slate-400">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={14} className="text-[#00DDAA]" />
                                                {h.date || ''}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-white">
                                            <div className="font-bold">{h.customer || 'Non spécifié'}</div>
                                            <div className="text-xs text-slate-500">Qualité: {h.qualityGrade}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-bold text-slate-300">
                                            {h.quantity.toLocaleString()} {h.unit}
                                        </td>
                                        <td className="px-6 py-4 text-right font-black text-emerald-400 text-lg">
                                            {h.unitPrice ? `${(h.quantity * h.unitPrice).toLocaleString()} ${currencySymbol}` : '-'}
                                        </td>
                                        <td className="px-6 py-4">
                                            {isAdmin && (
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(h)}
                                                        className="p-2 text-slate-500 hover:text-[#00DDAA] transition-colors bg-white/2 rounded-full"
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => requestDeleteHarvest(h.id)}
                                                        className="p-2 text-slate-500 hover:text-red-500 transition-colors bg-white/2 rounded-full"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-white/3 border-t border-white/10">
                                <tr>
                                    <td colSpan={3} className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">
                                        Revenu Total de la Récolte
                                    </td>
                                    <td className="px-6 py-3 text-right font-black text-white">
                                        {currencySymbol} {totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td />
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                ) : (
                    <div className="col-span-full pt-10">
                        <EmptyState
                            icon={Wheat}
                            title="Aucune récolte enregistrée"
                            message={!selectedCropId ? "Sélectionnez une culture pour voir ses récoltes." : "Commencez à enregistrer vos rendements dès maintenant."}
                            action={
                                selectedCropId ? (
                                    <Button onClick={openAddModal} className="px-10 bg-[#00DDAA] text-black hover:bg-[#00DDAA]/90 transition-all font-black uppercase tracking-widest text-xs h-12 rounded-xl">
                                        <Plus className="w-4 h-4 mr-2" />
                                        Ajouter une Récolte
                                    </Button>
                                ) : undefined
                            }
                        />
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-[#0F1115]/80 backdrop-blur-xl"
                            onClick={() => setIsModalOpen(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                        >
                            <Card className="relative w-full max-w-lg shadow-2xl border-white/10 p-10 rounded-[2rem]">
                                <h3 className="text-2xl font-bold text-white mb-8 font-primary">
                                    {editingHarvest ? 'Modifier la Récolte' : 'Nouvelle Récolte'}
                                </h3>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {submitError && (
                                        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm">{submitError}</div>
                                    )}

                                    <div className="grid grid-cols-2 gap-6">
                                        <Input
                                            label="Quantité"
                                            type="number"
                                            step="0.01"
                                            value={formData.quantity}
                                            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                            required
                                        />
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Unité</label>
                                            <select
                                                className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] transition-all text-white font-bold"
                                                value={formData.unit}
                                                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                                required
                                            >
                                                <option value="KG" className="bg-[#1A1D23]">KG</option>
                                                <option value="TONNE" className="bg-[#1A1D23]">Tonne</option>
                                                <option value="BOITE" className="bg-[#1A1D23]">Boîte / Caisse</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <Input
                                            label={`Prix Unitaire (${currencySymbol}/${formData.unit})`}
                                            type="number"
                                            step="0.01"
                                            value={formData.unitPrice}
                                            onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                                        />
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Date de récolte</label>
                                            <input
                                                type="date"
                                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] transition-all text-white font-medium"
                                                value={formData.harvestDate}
                                                onChange={(e) => setFormData({ ...formData, harvestDate: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Qualité</label>
                                        <select
                                            className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] transition-all text-white font-bold"
                                            value={formData.quality}
                                            onChange={(e) => setFormData({ ...formData, quality: e.target.value })}
                                        >
                                            <option value="A" className="bg-[#1A1D23]">Catégorie A (Premium)</option>
                                            <option value="B" className="bg-[#1A1D23]">Catégorie B (Standard)</option>
                                            <option value="C" className="bg-[#1A1D23]">Catégorie C (Déclassé / Industrie)</option>
                                        </select>
                                    </div>

                                    <Input
                                        label="Acheteur / Client"
                                        placeholder="Optionnel"
                                        value={formData.buyer}
                                        onChange={(e) => setFormData({ ...formData, buyer: e.target.value })}
                                    />

                                    <div className="flex gap-4 mt-12">
                                        <Button variant="secondary" className="flex-1" type="button" onClick={() => setIsModalOpen(false)}>
                                            Annuler
                                        </Button>
                                        <Button className="flex-1" type="submit">
                                            {editingHarvest ? 'Sauvegarder' : 'Enregistrer'}
                                        </Button>
                                    </div>
                                </form>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <ConfirmDialog
                isOpen={confirmOpen}
                title="Supprimer la récolte"
                message="Cette action est irréversible. Voulez-vous vraiment supprimer cette récolte ?"
                confirmLabel="Supprimer"
                onConfirm={handleDeleteHarvest}
                onCancel={() => { setConfirmOpen(false); setConfirmId(null); }}
            />
        </div>
    );
};

export default HarvestsPage;
