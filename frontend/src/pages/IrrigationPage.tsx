import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/Common';
import { PageSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import ExportButtons from '../components/ExportButtons';
import ConfirmDialog from '../components/ConfirmDialog';
import api from '../api/api';
import type { Crop } from '../types';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { Calendar, Trash2, Edit2, Droplets, Waves, Plus, Clock, Activity, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Irrigation {
    id: number;
    cropId: number;
    cropName: string;
    date: string;
    waterVolume: number;
    durationMinutes: number;
    energyCost: number;
    operatorName: string;
    notes: string;
}

const IrrigationPage: React.FC = () => {
    const { isAdmin } = useAuth();
    const { currencySymbol } = useSettings();
    const [crops, setCrops] = useState<Crop[]>([]);
    const [irrigations, setIrrigations] = useState<Irrigation[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Irrigation | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Confirm dialog
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmId, setConfirmId] = useState<number | null>(null);

    // Filters
    const [filterCropId, setFilterCropId] = useState<string>('ALL');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 15;

    const initialFormData = {
        cropId: '',
        date: new Date().toISOString().split('T')[0],
        waterVolume: '',
        durationMinutes: '',
        energyCost: '',
        operatorName: '',
        notes: ''
    };

    const [formData, setFormData] = useState(initialFormData);

    useEffect(() => {
        fetchCrops();
        fetchIrrigations();
    }, []);

    const fetchCrops = async () => {
        try {
            const res = await api.get('/crops');
            const rawData = res.data;
            setCrops(Array.isArray(rawData) ? rawData : (rawData?.content || []));
        } catch (err) {
            console.error(err);
        }
    };

    const fetchIrrigations = async () => {
        try {
            setLoading(true);
            const res = await api.get('/irrigation');
            const rawData = res.data;
            setIrrigations(Array.isArray(rawData) ? rawData : (rawData?.content || []));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const openAddModal = () => {
        setEditingItem(null);
        setFormData(initialFormData);
        setSubmitError(null);
        setIsModalOpen(true);
    };

    const openEditModal = (irr: Irrigation) => {
        setEditingItem(irr);
        setFormData({
            cropId: irr.cropId.toString(),
            date: irr.date,
            waterVolume: irr.waterVolume.toString(),
            durationMinutes: irr.durationMinutes.toString(),
            energyCost: irr.energyCost.toString(),
            operatorName: irr.operatorName || '',
            notes: irr.notes || ''
        });
        setSubmitError(null);
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);
        try {
            const payload = {
                ...formData,
                cropId: parseInt(formData.cropId),
                waterVolume: parseFloat(formData.waterVolume),
                durationMinutes: parseInt(formData.durationMinutes),
                energyCost: parseFloat(formData.energyCost)
            };

            if (editingItem) {
                await api.put(`/irrigation/${editingItem.id}`, payload);
            } else {
                await api.post('/irrigation', payload);
            }

            setIsModalOpen(false);
            setEditingItem(null);
            setFormData(initialFormData);
            fetchIrrigations();
        } catch (err) {
            console.error(err);
            setSubmitError('Erreur lors de l\'enregistrement. Veuillez réessayer.');
        }
    };

    const requestDelete = (id: number) => {
        setConfirmId(id);
        setConfirmOpen(true);
    };

    const handleDelete = async () => {
        if (!confirmId) return;
        try {
            await api.delete(`/irrigation/${confirmId}`);
            fetchIrrigations();
        } catch (err) {
            console.error(err);
        } finally {
            setConfirmOpen(false);
            setConfirmId(null);
        }
    };

    const totalVolume = irrigations.reduce((sum, irr) => sum + irr.waterVolume, 0);
    const totalEnergy = irrigations.reduce((sum, irr) => sum + irr.energyCost, 0);

    const filteredIrrigations = irrigations.filter(irr => {
        const matchCrop = filterCropId === 'ALL' || irr.cropId === parseInt(filterCropId);
        const matchFrom = !dateFrom || irr.date >= dateFrom;
        const matchTo = !dateTo || irr.date <= dateTo;
        return matchCrop && matchFrom && matchTo;
    });

    // Pagination
    const totalPages = Math.ceil(filteredIrrigations.length / pageSize);
    const paginatedIrrigations = filteredIrrigations.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    // Export data
    const exportPdfHeaders = [['Date', 'Parcelle', 'Volume (m³)', 'Durée (min)', 'Coût Énergie']];
    const exportPdfData = filteredIrrigations.map(irr => [
        irr.date, irr.cropName, `${irr.waterVolume}`, `${irr.durationMinutes}`, `${irr.energyCost} ${currencySymbol}`
    ]);
    const exportExcelData = filteredIrrigations.map(irr => ({
        Date: irr.date,
        Parcelle: irr.cropName,
        'Volume (m³)': irr.waterVolume,
        'Durée (min)': irr.durationMinutes,
        'Coût Énergie': irr.energyCost,
        Opérateur: irr.operatorName || '',
        Notes: irr.notes || ''
    }));

    if (loading && irrigations.length === 0) return <PageSkeleton />;

    return (
        <div className="space-y-8 animate-fade-in relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-white tracking-tight flex items-center gap-3">
                        <Droplets className="text-blue-500" size={36} />
                        Gestion de l'Irrigation
                    </h1>
                    <p className="text-slate-400 mt-2 font-medium">Suivez votre consommation d'eau et vos coûts d'énergie.</p>
                </div>
                <div className="flex items-center gap-3">
                    {filteredIrrigations.length > 0 && (
                        <ExportButtons
                            title="Rapport d'Irrigation"
                            pdfHeaders={exportPdfHeaders}
                            pdfData={exportPdfData}
                            excelData={exportExcelData}
                            fileNamePrefix="irrigation"
                        />
                    )}
                    <Button onClick={openAddModal} className="md:w-auto w-full">
                        <Plus size={20} />
                        Nouvel Arrosage
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-br from-blue-500/10 to-transparent border-blue-500/20">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-blue-500/20 rounded-lg text-blue-500">
                            <Droplets size={20} />
                        </div>
                        <span className="text-xs font-bold text-blue-300 uppercase tracking-wider">Volume Total</span>
                    </div>
                    <div className="text-3xl font-black text-white">{totalVolume.toLocaleString()} m³</div>
                    <p className="text-xs text-slate-500 mt-2">Cumulé sur toutes les parcelles</p>
                </Card>

                <Card className="bg-gradient-to-br from-orange-500/10 to-transparent border-orange-500/20">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-orange-500/20 rounded-lg text-orange-500">
                            <Activity size={20} />
                        </div>
                        <span className="text-xs font-bold text-orange-300 uppercase tracking-wider">Coût Énergie</span>
                    </div>
                    <div className="text-3xl font-black text-white">{currencySymbol} {totalEnergy.toLocaleString()}</div>
                    <p className="text-xs text-slate-500 mt-2">Électricité / Carburant pompage</p>
                </Card>

                <Card className="bg-gradient-to-br from-[#00DDAA]/10 to-transparent border-[#00DDAA]/20">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-[#00DDAA]/20 rounded-lg text-[#00DDAA]">
                            <Clock size={20} />
                        </div>
                        <span className="text-xs font-bold text-[#00DDAA]/70 uppercase tracking-wider">Sessions</span>
                    </div>
                    <div className="text-3xl font-black text-white">{irrigations.length}</div>
                    <p className="text-xs text-slate-500 mt-2">Interventions enregistrées</p>
                </Card>
            </div>

            {/* Filters */}
            <Card className="bg-[#1A1D23]/50 backdrop-blur-md border-white/5 p-4 space-y-4">
                <div className="flex flex-col md:flex-row items-center gap-4">
                    <div className="flex items-center gap-3 flex-1">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest min-w-max ml-2">Parcelle</label>
                        <select
                            className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-white font-bold text-sm"
                            value={filterCropId}
                            onChange={(e) => { setFilterCropId(e.target.value); setCurrentPage(1); }}
                        >
                            <option value="ALL" className="bg-[#1A1D23]">Toutes les parcelles</option>
                            {crops.map(crop => (
                                <option key={crop.id} value={crop.id} className="bg-[#1A1D23]">{crop.name} ({crop.variety})</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Période</label>
                        <input
                            type="date"
                            className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-blue-500 transition-all"
                            value={dateFrom}
                            onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }}
                        />
                        <span className="text-slate-600 text-xs">→</span>
                        <input
                            type="date"
                            className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-blue-500 transition-all"
                            value={dateTo}
                            onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }}
                        />
                        {(dateFrom || dateTo || filterCropId !== 'ALL') && (
                            <button
                                onClick={() => { setDateFrom(''); setDateTo(''); setFilterCropId('ALL'); }}
                                className="p-2 text-slate-500 hover:text-white transition-colors"
                                title="Réinitialiser"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>
                </div>
            </Card>

            <Card className="overflow-hidden p-0 border-white/5">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/5 border-b border-white/10 text-[10px] uppercase font-bold text-slate-400 tracking-widest">
                                <th className="px-6 py-4">Date & Parcelle</th>
                                <th className="px-6 py-4">Volume (m³)</th>
                                <th className="px-6 py-4">Durée (min)</th>
                                <th className="px-6 py-4">Coût Énergie</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {paginatedIrrigations.map((irr) => (
                                <tr key={irr.id} className="hover:bg-white/2 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">
                                            {irr.cropName}
                                        </div>
                                        <div className="text-xs text-slate-500 flex items-center gap-1">
                                            <Calendar size={12} />
                                            {new Date(irr.date).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-black text-blue-400">{irr.waterVolume} m³</td>
                                    <td className="px-6 py-4 text-sm text-slate-400 font-bold">{irr.durationMinutes} min</td>
                                    <td className="px-6 py-4 text-sm font-black text-white">{currencySymbol} {irr.energyCost}</td>
                                    <td className="px-6 py-4 text-right">
                                        {isAdmin && (
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => openEditModal(irr)}
                                                    className="p-2 text-slate-600 hover:text-[#00DDAA] transition-colors"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => requestDelete(irr.id)}
                                                    className="p-2 text-slate-600 hover:text-red-500 transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {filteredIrrigations.length === 0 && !loading && (
                                <tr>
                                    <td colSpan={5} className="p-8">
                                        <EmptyState
                                            icon={Waves}
                                            title="Aucune irrigation"
                                            message={irrigations.length === 0 ? "Aucune donnée d'irrigation enregistrée." : "Aucun résultat pour ces filtres."}
                                        />
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
                        <span className="text-xs text-slate-500 font-bold">
                            Page {currentPage} sur {totalPages}
                        </span>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="px-4 py-2 rounded-xl text-xs font-bold bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                ← Précédent
                            </button>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="px-4 py-2 rounded-xl text-xs font-bold bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                Suivant →
                            </button>
                        </div>
                    </div>
                )}
            </Card>

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-black/60">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-[#1A1D23] border border-white/10 rounded-3xl p-8 w-full max-w-lg shadow-2xl space-y-6"
                        >
                            <div className="flex justify-between items-center">
                                <h2 className="text-2xl font-black text-white tracking-tight">
                                    {editingItem ? 'Modifier l\'Arrosage' : 'Nouvel Arrosage'}
                                </h2>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-500 hover:text-white transition-colors">
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Parcelle</label>
                                    <select
                                        className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl outline-none text-white font-bold appearance-none"
                                        value={formData.cropId}
                                        onChange={(e) => setFormData({ ...formData, cropId: e.target.value })}
                                        required
                                    >
                                        <option value="" className="bg-[#1A1D23]">Sélectionner une parcelle...</option>
                                        {crops.map(crop => (
                                            <option key={crop.id} value={crop.id} className="bg-[#1A1D23]">{crop.name} ({crop.variety})</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <Input
                                        label="Date"
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        required
                                    />
                                    <Input
                                        label="Volume (m³)"
                                        type="number"
                                        step="0.1"
                                        value={formData.waterVolume}
                                        onChange={(e) => setFormData({ ...formData, waterVolume: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <Input
                                        label="Durée (min)"
                                        type="number"
                                        value={formData.durationMinutes}
                                        onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
                                        required
                                    />
                                    <Input
                                        label={`Coût Énergie (${currencySymbol})`}
                                        type="number"
                                        step="0.01"
                                        value={formData.energyCost}
                                        onChange={(e) => setFormData({ ...formData, energyCost: e.target.value })}
                                        required
                                    />
                                </div>

                                <Input
                                    label="Nom de l'Opérateur"
                                    value={formData.operatorName}
                                    onChange={(e) => setFormData({ ...formData, operatorName: e.target.value })}
                                />

                                <div className="pt-4">
                                    {submitError && (
                                        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm">
                                            {submitError}
                                        </div>
                                    )}
                                    <Button type="submit" className="w-full py-4 text-lg">
                                        {editingItem ? 'Sauvegarder' : 'Enregistrer'}
                                    </Button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={confirmOpen}
                title="Supprimer l'arrosage"
                message="Cette action est irréversible. Voulez-vous vraiment supprimer cet enregistrement ?"
                confirmLabel="Supprimer"
                onConfirm={handleDelete}
                onCancel={() => { setConfirmOpen(false); setConfirmId(null); }}
            />
        </div>
    );
};

export default IrrigationPage;
