import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/Common';
import { PageSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import ExportButtons from '../components/ExportButtons';
import ConfirmDialog from '../components/ConfirmDialog';
import api from '../api/api';
import type { Crop, Cost, InventoryItem } from '../types';
import { Wallet, Plus, Calendar, Euro, Trash2, Edit2, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

const CostsPage: React.FC = () => {
    const { isAdmin } = useAuth();
    const { currencySymbol } = useSettings();
    const [crops, setCrops] = useState<Crop[]>([]);
    const [selectedCropId, setSelectedCropId] = useState<number | ''>('');
    const [costs, setCosts] = useState<Cost[]>([]);
    const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCost, setEditingCost] = useState<Cost | null>(null);
    const [useStock, setUseStock] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Confirm dialog
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmId, setConfirmId] = useState<number | null>(null);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('ALL');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [activeTab, setActiveTab] = useState<'OPERATIONAL' | 'FIXED'>('OPERATIONAL');

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 15;

    const initialFormData = {
        cropId: '',
        category: 'FERTILIZER',
        description: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        inventoryItemId: '',
        quantity: '',
        unit: '',
        amortizationYears: '1'
    };

    const [formData, setFormData] = useState(initialFormData);

    useEffect(() => {
        fetchCrops();
        fetchInventory();
    }, []);

    const fetchCrops = async () => {
        try {
            const res = await api.get('/crops');
            const rawData = res.data;
            const cropsArray = Array.isArray(rawData) ? rawData : (rawData?.content || []);
            setCrops(cropsArray);
            if (cropsArray.length > 0) {
                setSelectedCropId(cropsArray[0].id);
                fetchCosts(cropsArray[0].id);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchInventory = async () => {
        try {
            const res = await api.get('/inventory');
            const rawData = res.data;
            setInventoryItems(Array.isArray(rawData) ? rawData : (rawData?.content || []));
        } catch (err) {
            console.error(err);
        }
    };

    const fetchCosts = async (cropId: number) => {
        try {
            setLoading(true);
            const res = await api.get(`/costs/crop/${cropId}`);
            const rawData = res.data;
            setCosts(Array.isArray(rawData) ? rawData : (rawData?.content || []));
            setCurrentPage(1);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCropChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const id = parseInt(e.target.value);
        setSelectedCropId(id);
        fetchCosts(id);
    };

    const handleInventoryItemChange = (itemId: string) => {
        const item = inventoryItems.find(i => i.id === parseInt(itemId));
        if (item) {
            setFormData({
                ...formData,
                inventoryItemId: itemId,
                description: `Utilisation de ${item.name}`,
                unit: item.unit,
                amount: item.unitPrice ? (parseFloat(formData.quantity || '0') * item.unitPrice).toString() : formData.amount
            });
        }
    };

    const openAddModal = () => {
        setEditingCost(null);
        setFormData(initialFormData);
        setUseStock(false);
        setSubmitError(null);
        setIsModalOpen(true);
    };

    const openEditModal = (cost: Cost) => {
        setEditingCost(cost);
        setFormData({
            cropId: cost.cropId.toString(),
            category: cost.category,
            description: cost.description,
            amount: cost.amount.toString(),
            date: cost.date,
            inventoryItemId: '',
            quantity: cost.quantity?.toString() || '',
            unit: cost.unit || '',
            amortizationYears: cost.amortizationYears?.toString() || '1'
        });
        setUseStock(false);
        setSubmitError(null);
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);
        try {
            const payload = {
                ...formData,
                costType: activeTab,
                cropId: selectedCropId || parseInt(formData.cropId),
                amount: parseFloat(formData.amount),
                quantity: formData.quantity ? parseFloat(formData.quantity) : null,
                inventoryItemId: formData.inventoryItemId ? parseInt(formData.inventoryItemId) : null,
                amortizationYears: parseInt(formData.amortizationYears || '1')
            };

            if (editingCost) {
                await api.put(`/costs/${editingCost.id}`, payload);
            } else {
                await api.post('/costs', payload);
            }

            setIsModalOpen(false);
            setEditingCost(null);
            setFormData(initialFormData);
            setUseStock(false);
            if (selectedCropId) fetchCosts(selectedCropId as number);
            fetchInventory();
        } catch (err) {
            console.error(err);
            setSubmitError('Erreur lors de l\'enregistrement. Vérifiez vos stocks.');
        }
    };

    const requestDeleteCost = (id: number) => {
        setConfirmId(id);
        setConfirmOpen(true);
    };

    const handleDeleteCost = async () => {
        if (!confirmId) return;
        try {
            await api.delete(`/costs/${confirmId}`);
            if (selectedCropId) fetchCosts(selectedCropId as number);
        } catch (err) {
            console.error(err);
        } finally {
            setConfirmOpen(false);
            setConfirmId(null);
        }
    };

    const categories = [
        { id: 'ALL', label: 'Tous' },
        { id: 'FERTILIZER', label: 'Fertilisants', color: 'text-[#00DDAA] bg-[#00DDAA]/10 border-[#00DDAA]/20' },
        { id: 'SEEDS', label: 'Semences', color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
        { id: 'PESTICIDES', label: 'Pesticides', color: 'text-red-500 bg-red-500/10 border-red-500/20' },
        { id: 'IRRIGATION', label: 'Irrigation', color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
        { id: 'LABOR', label: 'Main d\'œuvre', color: 'text-purple-500 bg-purple-500/10 border-purple-500/20' },
        { id: 'ENERGY', label: 'Énergie', color: 'text-orange-500 bg-orange-500/10 border-orange-500/20' },
        { id: 'EQUIPMENT', label: 'Équipement', color: 'text-slate-400 bg-white/5 border-white/10' },
        { id: 'INFRASTRUCTURE', label: 'Infrastructures', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
        { id: 'MACHINERY', label: 'Machinerie', color: 'text-pink-400 bg-pink-500/10 border-pink-500/20' },
        { id: 'TREATMENT', label: 'Traitements', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
        { id: 'OTHER', label: 'Autre', color: 'text-slate-500 bg-white/5 border-white/10' }
    ];

    const filteredCosts = costs.filter(c => {
        const q = searchTerm.toLowerCase();
        const matchSearch = !q || c.description.toLowerCase().includes(q);
        const matchCat = filterCategory === 'ALL' || c.category === filterCategory;
        const matchFrom = !dateFrom || c.date >= dateFrom;
        const matchTo = !dateTo || c.date <= dateTo;
        
        // Backward compatibility: if costType is missing, assume it's OPERATIONAL unless it's a fixed category
        const isFixedCat = c.category === 'INFRASTRUCTURE' || c.category === 'MACHINERY';
        const defaultType = isFixedCat ? 'FIXED' : 'OPERATIONAL';
        const cType = c.costType || defaultType;
        const matchTab = cType === activeTab;

        return matchSearch && matchCat && matchFrom && matchTo && matchTab;
    });
    const filteredTotal = filteredCosts.reduce((sum, c) => sum + c.amount, 0);

    // Pagination
    const totalPages = Math.ceil(filteredCosts.length / pageSize);
    const paginatedCosts = filteredCosts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    // Export data
    const exportPdfHeaders = [['Date', 'Catégorie', 'Description', 'Montant']];
    const exportPdfData = filteredCosts.map(c => {
        const cat = categories.find(ct => ct.id === c.category);
        return [c.date, cat?.label || c.category, c.description, `${c.amount.toLocaleString()} ${currencySymbol}`];
    });
    const exportExcelData = filteredCosts.map(c => {
        const cat = categories.find(ct => ct.id === c.category);
        return {
            Date: c.date,
            Catégorie: cat?.label || c.category,
            Description: c.description,
            Montant: c.amount,
            Notes: c.notes || ''
        };
    });


    if (loading && costs.length === 0) return <PageSkeleton />;

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-bold text-white tracking-tight">Saisie des Coûts</h2>
                    <p className="text-slate-400 mt-1">Enregistrez vos dépenses par culture pour un suivi précis.</p>
                </div>
                <div className="flex items-center gap-3">
                    {filteredCosts.length > 0 && (
                        <ExportButtons
                            title="Rapport des Coûts"
                            pdfHeaders={exportPdfHeaders}
                            pdfData={exportPdfData}
                            excelData={exportExcelData}
                            fileNamePrefix="couts"
                        />
                    )}
                    <Button onClick={openAddModal}>
                        <Plus className="w-4 h-4" />
                        Nouvelle Dépense
                    </Button>
                </div>
            </div>

            {/* Custom Tabs */}
            <div className="flex border-b border-white/10 mt-6 overflow-x-auto no-scrollbar">
                <button
                    onClick={() => { setActiveTab('OPERATIONAL'); setFilterCategory('ALL'); setCurrentPage(1); }}
                    className={`px-6 py-4 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${activeTab === 'OPERATIONAL' ? 'border-[#00DDAA] text-[#00DDAA]' : 'border-transparent text-slate-400 hover:text-white hover:border-white/20'}`}
                >
                    Charges Opérationnelles (OPEX)
                </button>
                <button
                    onClick={() => { setActiveTab('FIXED'); setFilterCategory('ALL'); setCurrentPage(1); }}
                    className={`px-6 py-4 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${activeTab === 'FIXED' ? 'border-[#00DDAA] text-[#00DDAA]' : 'border-transparent text-slate-400 hover:text-white hover:border-white/20'}`}
                >
                    Charges Fixes (CAPEX)
                </button>
            </div>

            <Card className="bg-[#1A1D23]/50 backdrop-blur-md border-white/5 p-4 space-y-4">
                {/* Row 1: Crop selector + search */}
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
                    <div className="relative flex-1 group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-[#00DDAA] transition-colors" />
                        <input
                            type="text"
                            placeholder="Rechercher dans les dépenses..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-600 text-sm font-medium outline-none focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] transition-all"
                        />
                        {searchTerm && <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white"><X size={14} /></button>}
                    </div>
                </div>
                {/* Row 2: Category pills + date range */}
                <div className="flex flex-wrap gap-2 items-center">
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => { setFilterCategory(cat.id); setCurrentPage(1); }}
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${filterCategory === cat.id
                                    ? 'bg-[#00DDAA] text-[#0B0E14] border-[#00DDAA]'
                                    : 'bg-white/5 text-slate-400 border-white/5 hover:border-white/20 hover:text-white'
                                }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                    <div className="ml-auto flex items-center gap-2">
                        <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setCurrentPage(1); }} className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-[#00DDAA] transition-all" />
                        <span className="text-slate-600 text-xs">→</span>
                        <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setCurrentPage(1); }} className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-[#00DDAA] transition-all" />
                        {(dateFrom || dateTo) && <button onClick={() => { setDateFrom(''); setDateTo(''); }} className="text-slate-600 hover:text-white"><X size={14} /></button>}
                    </div>
                </div>
            </Card>

            <div className="grid grid-cols-1 gap-4">
                {loading ? (
                    <div className="text-center py-20">
                        <Euro className="w-12 h-12 text-[#00DDAA]/20 mx-auto animate-spin" />
                    </div>
                ) : filteredCosts.length > 0 ? (
                    <div className="bg-[#1A1D23] rounded-2xl border border-white/5 overflow-hidden shadow-2xl">
                        <table className="w-full text-left">
                            <thead className="bg-white/2">
                                <tr className="text-slate-500 text-[10px] uppercase tracking-[0.1em] font-bold">
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Catégorie</th>
                                    <th className="px-6 py-4">Description</th>
                                    <th className="px-6 py-4 text-right">Montant</th>
                                    <th className="px-6 py-4 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {paginatedCosts.map((cost) => {
                                    const cat = categories.find(c => c.id === cost.category) || categories[categories.length - 1];
                                    return (
                                        <tr key={cost.id} className="group hover:bg-white/2 transition-colors">
                                            <td className="px-6 py-4 text-sm font-bold text-slate-400">
                                                <div className="flex items-center gap-2">
                                                    <Calendar size={14} className="text-[#00DDAA]" />
                                                    {cost.date}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${cat.color}`}>
                                                    {cat.label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-bold text-white">{cost.description}</td>
                                            <td className="px-6 py-4 text-right font-black text-white text-lg">
                                                {currencySymbol} {cost.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-6 py-4">
                                                {isAdmin && (
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            onClick={() => openEditModal(cost)}
                                                            className="p-2 text-slate-500 hover:text-[#00DDAA] transition-colors bg-white/2 rounded-full"
                                                        >
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => requestDeleteCost(cost.id)}
                                                            className="p-2 text-slate-500 hover:text-red-500 transition-colors bg-white/2 rounded-full"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                            {/* Filtered subtotal */}
                            <tfoot className="bg-white/3 border-t border-white/10">
                                <tr>
                                    <td colSpan={3} className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        {filteredCosts.length} dépense{filteredCosts.length !== 1 ? 's' : ''} — sous-total filtré
                                    </td>
                                    <td className="px-6 py-3 text-right font-black text-white">
                                        {currencySymbol} {filteredTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td />
                                </tr>
                            </tfoot>
                        </table>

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
                    </div>
                ) : (
                    <div className="col-span-full pt-10">
                        <EmptyState
                            icon={Wallet}
                            title="Aucun coût enregistré"
                            message={!selectedCropId ? "Sélectionnez une culture pour commencer à suivre vos dépenses." : "Cette culture n'a pas encore de dépenses enregistrées."}
                            action={
                                selectedCropId ? (
                                    <Button onClick={openAddModal} className="px-10 bg-[#00DDAA] text-black hover:bg-[#00DDAA]/90 transition-all font-black uppercase tracking-widest text-xs h-12 rounded-xl">
                                        <Plus className="w-4 h-4 mr-2" />
                                        Ajouter un premier coût
                                    </Button>
                                ) : undefined
                            }
                        />
                    </div>
                )}
            </div>

            {/* Add/Edit Cost Modal */}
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
                                    {editingCost ? 'Modifier la Dépense' : 'Nouvelle Dépense'}
                                </h3>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {submitError && (
                                        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm">{submitError}</div>
                                    )}
                                    {!selectedCropId && (
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Culture</label>
                                            <select
                                                className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] transition-all text-white font-bold"
                                                value={formData.cropId}
                                                onChange={(e) => setFormData({ ...formData, cropId: e.target.value })}
                                                required
                                            >
                                                <option value="" className="bg-[#1A1D23]">Sélectionnez...</option>
                                                {crops.map(c => <option key={c.id} value={c.id} className="bg-[#1A1D23]">{c.name}</option>)}
                                            </select>
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Catégorie</label>
                                        <select
                                            className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] transition-all text-white font-bold"
                                            value={formData.category}
                                            onChange={(e) => {
                                                const cat = e.target.value;
                                                setFormData({ ...formData, category: cat });
                                                if (!['FERTILIZER', 'SEEDS', 'PESTICIDES', 'EQUIPMENT'].includes(cat)) {
                                                    setUseStock(false);
                                                }
                                            }}
                                            required
                                        >
                                            {categories
                                                .filter(c => c.id !== 'ALL')
                                                .filter(c => {
                                                    // Filter categories based on active tab
                                                    const fixedCats = ['INFRASTRUCTURE', 'MACHINERY', 'EQUIPMENT', 'OTHER'];
                                                    if (activeTab === 'FIXED') return fixedCats.includes(c.id);
                                                    return !['INFRASTRUCTURE', 'MACHINERY'].includes(c.id); // OPERATIONAL allows the rest
                                                })
                                                .map(cat => (
                                                <option key={cat.id} value={cat.id} className="bg-[#1A1D23]">{cat.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {activeTab === 'FIXED' && (
                                        <div className="p-4 bg-white/2 border border-white/5 rounded-2xl">
                                            <Input
                                                label="Durée d'amortissement (en années)"
                                                type="number"
                                                min="1"
                                                max="50"
                                                value={formData.amortizationYears}
                                                onChange={(e) => setFormData({ ...formData, amortizationYears: e.target.value })}
                                                required={activeTab === 'FIXED'}
                                            />
                                            <p className="text-[10px] text-slate-500 mt-2 font-medium">L'amortissement permet de diviser le coût sur plusieurs années pour un ROI plus précis.</p>
                                        </div>
                                    )}

                                    {!editingCost && ['FERTILIZER', 'SEEDS', 'PESTICIDES', 'EQUIPMENT'].includes(formData.category) && inventoryItems.length > 0 && (
                                        <div className="p-4 bg-white/2 border border-white/5 rounded-2xl space-y-4">
                                            <label className="flex items-center gap-3 cursor-pointer group">
                                                <div className="relative">
                                                    <input
                                                        type="checkbox"
                                                        className="sr-only peer"
                                                        checked={useStock}
                                                        onChange={(e) => {
                                                            setUseStock(e.target.checked);
                                                            if (!e.target.checked) setFormData({ ...formData, inventoryItemId: '', quantity: '' });
                                                        }}
                                                    />
                                                    <div className="w-10 h-5 bg-white/10 rounded-full peer peer-checked:bg-[#00DDAA]/50 transition-all"></div>
                                                    <div className="absolute left-1 top-1 w-3 h-3 bg-slate-400 rounded-full transition-all peer-checked:translate-x-5 peer-checked:bg-[#00DDAA]"></div>
                                                </div>
                                                <span className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">Prélever du stock existant</span>
                                            </label>

                                            {useStock && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    className="space-y-4 pt-2"
                                                >
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Article en stock</label>
                                                        <select
                                                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none text-white font-bold"
                                                            value={formData.inventoryItemId}
                                                            onChange={(e) => handleInventoryItemChange(e.target.value)}
                                                            required={useStock}
                                                        >
                                                            <option value="" className="bg-[#1A1D23]">Sélectionner un article...</option>
                                                            {inventoryItems
                                                                .filter(item => {
                                                                    if (formData.category === 'FERTILIZER') return item.category === 'FERTILIZER';
                                                                    if (formData.category === 'SEEDS') return item.category === 'SEEDS';
                                                                    if (formData.category === 'PESTICIDES') return item.category === 'PESTICIDES';
                                                                    if (formData.category === 'EQUIPMENT') return item.category === 'EQUIPMENT';
                                                                    return false;
                                                                })
                                                                .map(item => (
                                                                    <option key={item.id} value={item.id} className="bg-[#1A1D23]">
                                                                        {item.name} ({item.quantity} {item.unit} dispo)
                                                                    </option>
                                                                ))}
                                                        </select>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-4">
                                                        <Input
                                                            label={`Quantité à utiliser (${formData.unit || '-'})`}
                                                            type="number"
                                                            step="0.01"
                                                            value={formData.quantity}
                                                            onChange={(e) => {
                                                                const qty = e.target.value;
                                                                const item = inventoryItems.find(i => i.id === parseInt(formData.inventoryItemId));
                                                                setFormData({
                                                                    ...formData,
                                                                    quantity: qty,
                                                                    amount: item?.unitPrice ? (parseFloat(qty || '0') * item.unitPrice).toString() : formData.amount
                                                                });
                                                            }}
                                                            required={useStock}
                                                        />
                                                        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center">
                                                            <div className="text-center">
                                                                <p className="text-[10px] uppercase font-bold text-emerald-500/70">Coût Estimé</p>
                                                                <p className="font-black text-emerald-400">{parseFloat(formData.amount || '0').toLocaleString()} {currencySymbol}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </div>
                                    )}

                                    <Input
                                        label="Description"
                                        placeholder="ex: Achat d'engrais NPK"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        required
                                    />

                                    <div className="grid grid-cols-2 gap-6">
                                        <Input
                                            label={`Montant (${currencySymbol})`}
                                            type="number"
                                            step="0.01"
                                            placeholder="0.00"
                                            value={formData.amount}
                                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                            required
                                        />
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Date</label>
                                            <input
                                                type="date"
                                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] transition-all text-white font-medium"
                                                value={formData.date}
                                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="flex gap-4 mt-12">
                                        <Button variant="secondary" className="flex-1" type="button" onClick={() => setIsModalOpen(false)}>
                                            Annuler
                                        </Button>
                                        <Button className="flex-1" type="submit">
                                            {editingCost ? 'Sauvegarder' : 'Enregistrer'}
                                        </Button>
                                    </div>
                                </form>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={confirmOpen}
                title="Supprimer la dépense"
                message="Cette action est irréversible. Voulez-vous vraiment supprimer cette dépense ?"
                confirmLabel="Supprimer"
                onConfirm={handleDeleteCost}
                onCancel={() => { setConfirmOpen(false); setConfirmId(null); }}
            />
        </div>
    );
};

export default CostsPage;
