import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/Common';
import { PageSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { useSettings } from '../context/SettingsContext';
import api from '../api/api';
import type { InventoryItem, InventoryCategory, InventorySummary } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import {
    Package,
    Plus,
    Search,
    AlertTriangle,
    Edit2,
    Trash2,
    X,
    Save,
    Sprout,
    Droplets,
    Bug,
    Wrench,
    Zap,
    Box,
    TrendingDown,
    Clock,
    ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const InventoryPage: React.FC = () => {
    const { isAdmin } = useAuth();
    const { currencySymbol } = useSettings();
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [summary, setSummary] = useState<InventorySummary>({ totalValue: 0, lowStockCount: 0, expiringCount: 0, totalItems: 0 });
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState<InventoryCategory | 'ALL'>('ALL');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
    const [showLowStockOnly, setShowLowStockOnly] = useState(false);
    const [showExpiredOnly, setShowExpiredOnly] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        category: 'SEEDS' as InventoryCategory,
        quantity: '',
        unit: 'kg',
        minThreshold: '',
        unitPrice: '',
        supplier: '',
        purchaseDate: '',
        expiryDate: '',
        notes: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [itemsRes, summaryRes] = await Promise.all([
                api.get('/inventory'),
                api.get('/inventory/summary')
            ]);
            const rawItems = itemsRes.data;
            setItems(Array.isArray(rawItems) ? rawItems : (rawItems?.content || []));
            setSummary(summaryRes.data);
        } catch (error) {
            console.error('Erreur chargement inventaire:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                quantity: parseFloat(formData.quantity),
                minThreshold: formData.minThreshold ? parseFloat(formData.minThreshold) : undefined,
                unitPrice: formData.unitPrice ? parseFloat(formData.unitPrice) : undefined
            };

            if (editingItem) {
                await api.put(`/inventory/${editingItem.id}`, payload);
            } else {
                await api.post('/inventory', payload);
            }

            loadData();
            closeModal();
        } catch (error) {
            console.error('Erreur sauvegarde:', error);
            alert('Erreur lors de la sauvegarde');
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) return;

        try {
            await api.delete(`/inventory/${id}`);
            loadData();
        } catch (error) {
            console.error('Erreur suppression:', error);
            alert('Erreur lors de la suppression');
        }
    };

    const openModal = (item?: InventoryItem) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                name: item.name,
                category: item.category,
                quantity: item.quantity.toString(),
                unit: item.unit,
                minThreshold: item.minThreshold?.toString() || '',
                unitPrice: item.unitPrice?.toString() || '',
                supplier: item.supplier || '',
                purchaseDate: item.purchaseDate || '',
                expiryDate: item.expiryDate || '',
                notes: item.notes || ''
            });
        } else {
            setEditingItem(null);
            setFormData({
                name: '',
                category: 'SEEDS',
                quantity: '',
                unit: 'kg',
                minThreshold: '',
                unitPrice: '',
                supplier: '',
                purchaseDate: '',
                expiryDate: '',
                notes: ''
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingItem(null);
    };

    const getCategoryIcon = (category: InventoryCategory) => {
        const icons: Record<InventoryCategory, any> = {
            SEEDS: Sprout,
            FERTILIZER: Droplets,
            PESTICIDES: Bug,
            EQUIPMENT: Wrench,
            IRRIGATION: Droplets,
            FUEL: Zap,
            OTHER: Box
        };
        return icons[category] || Box;
    };

    const getCategoryColor = (category: InventoryCategory) => {
        const colors: Record<InventoryCategory, { bg: string, text: string, border: string, glow: string }> = {
            SEEDS: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', glow: 'shadow-emerald-500/10' },
            FERTILIZER: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', glow: 'shadow-blue-500/10' },
            PESTICIDES: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', glow: 'shadow-red-500/10' },
            EQUIPMENT: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', glow: 'shadow-amber-500/10' },
            IRRIGATION: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20', glow: 'shadow-cyan-500/10' },
            FUEL: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20', glow: 'shadow-purple-500/10' },
            OTHER: { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/20', glow: 'shadow-slate-500/10' }
        };
        return colors[category] || colors.OTHER;
    };

    const getCategoryLabel = (category: InventoryCategory) => {
        const labels: Record<InventoryCategory, string> = {
            SEEDS: 'Semences',
            FERTILIZER: 'Engrais',
            PESTICIDES: 'Pesticides',
            EQUIPMENT: 'Équipements',
            IRRIGATION: 'Irrigation',
            FUEL: 'Carburant',
            OTHER: 'Autre'
        };
        return labels[category];
    };

    const filteredItems = items.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === 'ALL' || item.category === filterCategory;
        const matchesLowStock = !showLowStockOnly || item.isLowStock;
        const matchesExpired = !showExpiredOnly || item.isExpired;
        return matchesSearch && matchesCategory && matchesLowStock && matchesExpired;
    });

    const categories: (InventoryCategory | 'ALL')[] = ['ALL', 'SEEDS', 'FERTILIZER', 'PESTICIDES', 'EQUIPMENT', 'IRRIGATION', 'FUEL', 'OTHER'];

    if (loading && items.length === 0) return <PageSkeleton />;

    return (
        <div className="space-y-8 animate-fade-in relative">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-white tracking-tighter flex items-center gap-3">
                        <Package className="text-[#00DDAA]" size={32} />
                        Inventaire & Stocks
                    </h2>
                    <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">
                        Gestion intelligente des intrants et équipements
                    </p>
                </div>
                {isAdmin && (
                    <Button onClick={() => openModal()}>
                        <Plus className="w-4 h-4" />
                        Nouvel article
                    </Button>
                )}
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                    <Card className="p-6 relative overflow-hidden group hover:border-blue-500/20 transition-all">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Total Articles</p>
                                <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/10">
                                    <Package className="w-5 h-5 text-blue-400" />
                                </div>
                            </div>
                            <p className="text-3xl font-black text-white tracking-tighter">{summary.totalItems}</p>
                        </div>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <Card className="p-6 relative overflow-hidden group hover:border-emerald-500/20 transition-all">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Valeur Totale</p>
                                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/10">
                                    <Box className="w-5 h-5 text-emerald-400" />
                                </div>
                            </div>
                            <p className="text-3xl font-black text-white tracking-tighter">{summary.totalValue.toLocaleString()} <span className="text-lg text-slate-500">{currencySymbol}</span></p>
                        </div>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                    <Card className="p-6 relative overflow-hidden group hover:border-amber-500/20 transition-all border-amber-500/10">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <p className="text-[9px] font-black text-amber-500 uppercase tracking-widest">Stock Bas</p>
                                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/10">
                                    <TrendingDown className="w-5 h-5 text-amber-400" />
                                </div>
                            </div>
                            <p className="text-3xl font-black text-amber-400 tracking-tighter">{summary.lowStockCount}</p>
                        </div>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <Card className="p-6 relative overflow-hidden group hover:border-red-500/20 transition-all border-red-500/10">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <p className="text-[9px] font-black text-red-500 uppercase tracking-widest">Expiration Proche</p>
                                <div className="w-10 h-10 rounded-2xl bg-red-500/10 flex items-center justify-center border border-red-500/10">
                                    <ShieldAlert className="w-5 h-5 text-red-400" />
                                </div>
                            </div>
                            <p className="text-3xl font-black text-red-400 tracking-tighter">{summary.expiringCount}</p>
                        </div>
                    </Card>
                </motion.div>
            </div>

            {/* Filters */}
            <Card className="p-6">
                <div className="flex flex-col lg:flex-row gap-5">
                    <div className="flex-1">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-[#00DDAA] transition-colors" />
                            <input
                                type="text"
                                placeholder="Rechercher un article..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="premium-input pl-11"
                            />
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setFilterCategory(cat)}
                                className={clsx(
                                    "px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border",
                                    filterCategory === cat
                                        ? "bg-[#00DDAA] text-[#0B0E14] border-[#00DDAA] shadow-lg shadow-[#00DDAA]/20"
                                        : "bg-white/5 text-slate-400 border-white/5 hover:border-white/10 hover:text-white"
                                )}
                            >
                                {cat === 'ALL' ? 'Tous' : getCategoryLabel(cat)}
                            </button>
                        ))}
                    </div>
                </div>
                {/* Alert Filters Row */}
                <div className="flex flex-wrap gap-2 pt-4 border-t border-white/5 mt-4">
                    <button
                        onClick={() => setShowLowStockOnly(!showLowStockOnly)}
                        className={clsx(
                            "px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border flex items-center gap-2",
                            showLowStockOnly
                                ? "bg-amber-500 text-[#0B0E14] border-amber-500 shadow-lg shadow-amber-500/20"
                                : "bg-white/5 text-amber-500/50 border-white/5 hover:border-amber-500/20 hover:text-amber-500"
                        )}
                    >
                        <TrendingDown size={14} />
                        Stock Bas Uniquement
                    </button>
                    <button
                        onClick={() => setShowExpiredOnly(!showExpiredOnly)}
                        className={clsx(
                            "px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border flex items-center gap-2",
                            showExpiredOnly
                                ? "bg-red-500 text-white border-red-500 shadow-lg shadow-red-500/20"
                                : "bg-white/5 text-red-500/50 border-white/5 hover:border-red-500/20 hover:text-red-500"
                        )}
                    >
                        <ShieldAlert size={14} />
                        Expirés Uniquement
                    </button>
                    {(searchTerm || filterCategory !== 'ALL' || showLowStockOnly || showExpiredOnly) && (
                        <button
                            onClick={() => {
                                setSearchTerm('');
                                setFilterCategory('ALL');
                                setShowLowStockOnly(false);
                                setShowExpiredOnly(false);
                            }}
                            className="ml-auto text-[9px] font-black uppercase tracking-widest text-slate-600 hover:text-white transition-colors flex items-center gap-1"
                        >
                            <X size={12} />
                            Réinitialiser
                        </button>
                    )}
                </div>
            </Card>


            {/* Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <div className="col-span-full flex justify-center py-20">
                        <div className="w-10 h-10 border-4 border-[#00DDAA]/20 border-t-[#00DDAA] rounded-full animate-spin" />
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="col-span-full pt-10">
                        <EmptyState
                            icon={Package}
                            title="Aucun article trouvé"
                            message="Modifiez vos filtres ou ajoutez un nouvel article à votre inventaire."
                        />
                    </div>
                ) : (
                    <AnimatePresence>
                        {filteredItems.map((item, index) => {
                            const Icon = getCategoryIcon(item.category);
                            const catColor = getCategoryColor(item.category);
                            return (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <Card className={clsx(
                                        "p-6 hover:border-[#00DDAA]/20 transition-all group relative overflow-hidden",
                                        item.isLowStock && "border-amber-500/20",
                                        item.isExpired && "border-red-500/20"
                                    )}>
                                        {/* Subtle background glow */}
                                        <div className={clsx("absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500", catColor.bg)} />

                                        <div className="relative z-10">
                                            {/* Top row: Category badge + actions */}
                                            <div className="flex items-center justify-between mb-5">
                                                <div className={clsx("flex items-center gap-2 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border", catColor.bg, catColor.text, catColor.border)}>
                                                    <Icon className="w-3 h-3" />
                                                    {getCategoryLabel(item.category)}
                                                </div>
                                                <div className="absolute top-4 right-4 flex gap-1 bg-black/50 backdrop-blur-md rounded-xl p-1 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                                                    {isAdmin && (
                                                        <>
                                                            <button
                                                                onClick={() => openModal(item)}
                                                                className="p-2 text-slate-500 hover:text-[#00DDAA] bg-white/5 rounded-xl transition-all hover:bg-[#00DDAA]/10"
                                                            >
                                                                <Edit2 className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(item.id)}
                                                                className="p-2 text-slate-500 hover:text-red-400 bg-white/5 rounded-xl transition-all hover:bg-red-500/10"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Name */}
                                            <h3 className="font-black text-white text-lg tracking-tight mb-5 group-hover:text-[#00DDAA] transition-colors">{item.name}</h3>

                                            {/* Stats */}
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Quantité</span>
                                                    <span className={clsx("text-sm font-black flex items-center gap-1.5", item.isLowStock ? 'text-amber-400' : 'text-white')}>
                                                        {item.quantity} {item.unit}
                                                        {item.isLowStock && <AlertTriangle className="w-3 h-3" />}
                                                    </span>
                                                </div>

                                                {item.unitPrice && (
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Valeur Stock</span>
                                                        <span className="text-sm font-black text-emerald-400">{item.totalValue.toFixed(0)} {currencySymbol}</span>
                                                    </div>
                                                )}

                                                {item.supplier && (
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Fournisseur</span>
                                                        <span className="text-xs font-bold text-white">{item.supplier}</span>
                                                    </div>
                                                )}

                                                {item.expiryDate && (
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1"><Clock className="w-3 h-3" /> Expiration</span>
                                                        <span className={clsx("text-xs font-black flex items-center gap-1", item.isExpired ? 'text-red-400' : 'text-white')}>
                                                            {new Date(item.expiryDate).toLocaleDateString('fr-FR')}
                                                            {item.isExpired && <AlertTriangle className="w-3 h-3" />}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Low stock bar */}
                                            {item.minThreshold && (
                                                <div className="mt-5 pt-4 border-t border-white/5">
                                                    <div className="flex justify-between text-[9px] font-black uppercase tracking-widest mb-2">
                                                        <span className="text-slate-600">Niveau de stock</span>
                                                        <span className={item.isLowStock ? 'text-amber-500' : 'text-[#00DDAA]'}>
                                                            {Math.min(100, Math.round((item.quantity / item.minThreshold) * 100))}%
                                                        </span>
                                                    </div>
                                                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                        <div
                                                            className={clsx(
                                                                "h-full rounded-full transition-all duration-500",
                                                                item.isLowStock ? 'bg-gradient-to-r from-amber-500 to-red-500' : 'bg-gradient-to-r from-emerald-500 to-[#00DDAA]'
                                                            )}
                                                            style={{ width: `${Math.min(100, (item.quantity / item.minThreshold) * 100)}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </Card>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                )}
            </div>

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-xl flex items-center justify-center z-50 p-4"
                        onClick={closeModal}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-2xl font-black text-white tracking-tighter">
                                            {editingItem ? 'Modifier l\'article' : 'Nouvel article'}
                                        </h3>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Remplissez les informations ci-dessous</p>
                                    </div>
                                    <button onClick={closeModal} className="p-3 bg-white/5 rounded-2xl text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <Input
                                            label="Nom de l'article"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-[0.15em] ml-1">Catégorie</label>
                                            <select
                                                value={formData.category}
                                                onChange={(e) => setFormData({ ...formData, category: e.target.value as InventoryCategory })}
                                                className="premium-input"
                                                required
                                            >
                                                <option value="SEEDS" className="bg-[#1A1D23]">Semences</option>
                                                <option value="FERTILIZER" className="bg-[#1A1D23]">Engrais</option>
                                                <option value="PESTICIDES" className="bg-[#1A1D23]">Pesticides</option>
                                                <option value="EQUIPMENT" className="bg-[#1A1D23]">Équipements</option>
                                                <option value="IRRIGATION" className="bg-[#1A1D23]">Irrigation</option>
                                                <option value="FUEL" className="bg-[#1A1D23]">Carburant</option>
                                                <option value="OTHER" className="bg-[#1A1D23]">Autre</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <Input
                                            label="Quantité"
                                            type="number"
                                            step="0.01"
                                            value={formData.quantity}
                                            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                            required
                                        />
                                        <Input
                                            label="Unité"
                                            value={formData.unit}
                                            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                            placeholder="kg, L, unités..."
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <Input
                                            label="Seuil minimum (alerte stock bas)"
                                            type="number"
                                            step="0.01"
                                            value={formData.minThreshold}
                                            onChange={(e) => setFormData({ ...formData, minThreshold: e.target.value })}
                                        />
                                        <Input
                                            label={`Prix unitaire (${currencySymbol})`}
                                            type="number"
                                            step="0.01"
                                            value={formData.unitPrice}
                                            onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                                        />
                                    </div>

                                    <Input
                                        label="Fournisseur"
                                        value={formData.supplier}
                                        onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                                    />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <Input
                                            label="Date d'achat"
                                            type="date"
                                            value={formData.purchaseDate}
                                            onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                                        />
                                        <Input
                                            label="Date d'expiration"
                                            type="date"
                                            value={formData.expiryDate}
                                            onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-[0.15em] ml-1">Notes</label>
                                        <textarea
                                            value={formData.notes}
                                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                            rows={3}
                                            className="premium-input resize-none"
                                            placeholder="Notes supplémentaires..."
                                        />
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <Button type="button" variant="secondary" onClick={closeModal} className="flex-1">
                                            Annuler
                                        </Button>
                                        <Button type="submit" className="flex-1">
                                            <Save className="w-4 h-4" />
                                            {editingItem ? 'Modifier' : 'Créer'}
                                        </Button>
                                    </div>
                                </form>
                            </Card>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default InventoryPage;
