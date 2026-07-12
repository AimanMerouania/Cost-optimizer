import React, { useState } from 'react';
import { Card, Button, Input } from '../components/Common';
import { PageSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { useCrops, useUpdateCrop, useDeleteCrop } from '../hooks/useCrops';
import type { Crop, CropStatus } from '../types';
import {
    Sprout, Plus, Trash2, Edit2, ArrowUpRight, Coins, Layers, MapPin,
    Calendar, TrendingUp, X, Save, Eye, AlertTriangle, Map, Search, SlidersHorizontal
} from 'lucide-react';
import { CropForm } from '../components/CropForm';
import { HarvestForm } from '../components/HarvestForm';
import { useSettings } from '../context/SettingsContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const CropsPage: React.FC = () => {
    const { isAdmin } = useAuth();
    const { currencySymbol } = useSettings();
    const navigate = useNavigate();
    
    // Pagination & Filters
    const [page, setPage] = useState(0);
    const [size] = useState(6);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('ALL');
    const [sortBy, setSortBy] = useState<string>('recent');

    React.useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 500);
        return () => clearTimeout(handler);
    }, [searchTerm]);

    const { data: pageData, isLoading: loading, refetch: fetchCrops } = useCrops({
        page,
        size,
        search: debouncedSearch || undefined,
        status: filterStatus !== 'ALL' ? filterStatus : undefined
    });

    const crops = pageData?.content || [];
    const totalElements = pageData?.totalElements || 0;
    const totalPages = pageData?.totalPages || 0;
    const updateCropMutation = useUpdateCrop();
    const deleteCropMutation = useDeleteCrop();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isHarvestModalOpen, setIsHarvestModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);
    const [editLoading, setEditLoading] = useState(false);

    // Reset page when filters change
    React.useEffect(() => {
        setPage(0);
    }, [debouncedSearch, filterStatus]);

    // Edit form data
    const [editForm, setEditForm] = useState({
        name: '',
        variety: '',
        surfaceArea: '',
        plantingDate: '',
        expectedHarvestDate: '',
        expectedYield: '',
        marketPricePerKg: '',
        status: 'PLANTED' as CropStatus,
        notes: '',
        photoUrl: ''
    });



    // — VIEW —
    const openViewModal = (crop: Crop) => {
        setSelectedCrop(crop);
        setIsViewModalOpen(true);
    };

    // — EDIT —
    const openEditModal = (crop: Crop) => {
        setSelectedCrop(crop);
        setEditForm({
            name: crop.name,
            variety: crop.variety,
            surfaceArea: crop.surfaceArea.toString(),
            plantingDate: crop.plantingDate || '',
            expectedHarvestDate: crop.expectedHarvestDate || '',
            expectedYield: crop.expectedYield?.toString() || '',
            marketPricePerKg: crop.marketPricePerKg?.toString() || '',
            status: crop.status,
            notes: crop.notes || '',
            photoUrl: crop.photoUrl || ''
        });
        setIsEditModalOpen(true);
    };

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedCrop) return;
        setEditLoading(true);
        try {
            await updateCropMutation.mutateAsync({ id: selectedCrop.id, data: {
                name: editForm.name,
                variety: editForm.variety,
                surfaceArea: parseFloat(editForm.surfaceArea),
                plantingDate: editForm.plantingDate || null,
                expectedHarvestDate: editForm.expectedHarvestDate || null,
                expectedYield: editForm.expectedYield ? parseFloat(editForm.expectedYield) : null,
                marketPricePerKg: editForm.marketPricePerKg ? parseFloat(editForm.marketPricePerKg) : null,
                status: editForm.status,
                notes: editForm.notes,
                photoUrl: editForm.photoUrl
            }});
            setIsEditModalOpen(false);
            setSelectedCrop(null);
        } catch (err) {
            console.error(err);
            alert('Erreur lors de la modification.');
        } finally {
            setEditLoading(false);
        }
    };

    // — DELETE —
    const openDeleteModal = (crop: Crop) => {
        setSelectedCrop(crop);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteCrop = async () => {
        if (!selectedCrop) return;
        try {
            await deleteCropMutation.mutateAsync(selectedCrop.id);
            setIsDeleteModalOpen(false);
            setSelectedCrop(null);
        } catch (err) {
            console.error(err);
            alert('Erreur lors de la suppression.');
        }
    };

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, { label: string; color: string; bg: string; border: string }> = {
            GROWING: { label: 'En croissance', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
            PLANTED: { label: 'Planté', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
            HARVESTED: { label: 'Récolté', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
            PLANNING: { label: 'Planification', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
            PLANNED: { label: 'Planifié', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
            ARCHIVED: { label: 'Archivé', color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20' },
        };
        const s = statusMap[status] || { label: status, color: 'text-slate-400', bg: 'bg-white/5', border: 'border-white/10' };
        return (
            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${s.color} ${s.bg} border ${s.border}`}>
                {s.label}
            </span>
        );
    };

    const totalSurface = crops.reduce((sum, c) => sum + (c.surfaceArea || 0), 0);
    const totalCost = crops.reduce((sum, c) => sum + (c.totalCost || 0), 0);

    const statusPills = [
        { id: 'ALL', label: 'Toutes' },
        { id: 'PLANTED', label: 'Planté' },
        { id: 'PLANNING', label: 'Planification' },
        { id: 'PLANNED', label: 'Planifié' },
        { id: 'GROWING', label: 'En croissance' },
        { id: 'HARVESTED', label: 'Récolté' },
        { id: 'ARCHIVED', label: 'Archivé' },
    ];

    const filteredCrops = crops; // Sorting is handled by backend or kept as is for current page if not supported backend
    
    if (loading && crops.length === 0) return <PageSkeleton />;

    return (
        <div className="space-y-8 animate-fade-in relative">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-white tracking-tighter flex items-center gap-3">
                        <Sprout className="text-[#00DDAA]" size={32} />
                        Mes Cultures
                    </h2>
                    <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">
                        Gérez vos parcelles et suivez l'évolution de vos cycles de production
                    </p>
                </div>
                {isAdmin && (
                    <Button onClick={() => setIsAddModalOpen(true)}>
                        <Plus className="w-4 h-4" />
                        Nouvelle Culture
                    </Button>
                )}
            </div>

            {/* Summary Cards */}
            {crops.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                        <Card className="p-5 relative overflow-hidden group hover:border-emerald-500/20 transition-all">
                            <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
                            <div className="relative z-10">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Cultures Actives</p>
                                <p className="text-3xl font-black text-white tracking-tighter">{crops.length}</p>
                            </div>
                        </Card>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <Card className="p-5 relative overflow-hidden group hover:border-blue-500/20 transition-all">
                            <div className="absolute top-0 right-0 w-28 h-28 bg-blue-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
                            <div className="relative z-10">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Surface Totale</p>
                                <p className="text-3xl font-black text-white tracking-tighter">{totalSurface.toFixed(1)} <span className="text-lg text-slate-500">Ha</span></p>
                            </div>
                        </Card>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                        <Card className="p-5 relative overflow-hidden group hover:border-amber-500/20 transition-all">
                            <div className="absolute top-0 right-0 w-28 h-28 bg-amber-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
                            <div className="relative z-10">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Coût Total Engagé</p>
                                <p className="text-3xl font-black text-white tracking-tighter">{totalCost.toLocaleString()} <span className="text-lg text-slate-500">{currencySymbol}</span></p>
                            </div>
                        </Card>
                    </motion.div>
                </div>
            )}

            {/* Search & Filter Bar */}
            {crops.length > 0 && (
                <div className="bg-[#1A1D23] border border-white/8 rounded-2xl p-4 space-y-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-[#00DDAA] transition-colors" />
                            <input
                                type="text"
                                placeholder="Rechercher par nom ou variété..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-600 text-sm font-medium outline-none focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] transition-all"
                            />
                            {searchTerm && (
                                <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white">
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                        <div className="relative">
                            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 pointer-events-none" />
                            <select
                                value={sortBy}
                                onChange={e => setSortBy(e.target.value)}
                                className="pl-10 pr-8 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white font-bold outline-none focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] transition-all appearance-none cursor-pointer"
                            >
                                <option value="recent" className="bg-[#1A1D23]">Plus récent</option>
                                <option value="name" className="bg-[#1A1D23]">Nom A→Z</option>
                                <option value="surface_desc" className="bg-[#1A1D23]">Surface ↓</option>
                                <option value="surface_asc" className="bg-[#1A1D23]">Surface ↑</option>
                                <option value="cost_desc" className="bg-[#1A1D23]">Coût ↓</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <div className="flex flex-wrap gap-2 items-center">
                            {statusPills.map(pill => (
                                <button
                                    key={pill.id}
                                    onClick={() => setFilterStatus(pill.id)}
                                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${filterStatus === pill.id
                                            ? 'bg-[#00DDAA] text-[#0B0E14] border-[#00DDAA] shadow-sm shadow-[#00DDAA]/20'
                                            : 'bg-white/5 text-slate-400 border-white/5 hover:border-white/20 hover:text-white'
                                        }`}
                                >
                                    {pill.label}
                                </button>
                            ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                                {totalElements} résultat{totalElements !== 1 ? 's' : ''}
                            </span>
                            {totalPages > 1 && (
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => setPage(p => Math.max(0, p - 1))} 
                                        disabled={page === 0}
                                        className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-50 transition-colors"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>
                                    <span className="text-xs font-bold text-white px-2">Page {page + 1} / {totalPages}</span>
                                    <button 
                                        onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} 
                                        disabled={page >= totalPages - 1}
                                        className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-50 transition-colors"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Crops Grid */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="w-10 h-10 border-4 border-[#00DDAA]/20 border-t-[#00DDAA] rounded-full animate-spin" />
                </div>
            ) : filteredCrops.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {filteredCrops.map((crop, index) => (
                            <motion.div
                                key={crop.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Card className="group hover:border-[#00DDAA]/30 transition-all duration-300 relative overflow-hidden">
                                    {/* Image / Placeholder */}
                                    <div className="relative h-48 -mx-6 -mt-6 mb-6 overflow-hidden cursor-pointer" onClick={() => openViewModal(crop)}>
                                        {crop.photoUrl ? (
                                            <img src={crop.photoUrl} alt={crop.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-emerald-500/20 to-blue-500/20 flex items-center justify-center">
                                                <Sprout size={48} className="text-[#00DDAA]/40" />
                                            </div>
                                        )}
                                        {/* Status badge */}
                                        <div className="absolute top-4 left-4">{getStatusBadge(crop.status)}</div>
                                        {/* Actions on hover */}
                                        <div className="absolute top-4 right-4 flex gap-1 bg-black/50 backdrop-blur-md rounded-xl p-1 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                                            <button onClick={(e) => { e.stopPropagation(); openViewModal(crop); }} className="p-2 text-white/80 hover:text-[#00DDAA] hover:bg-[#00DDAA]/10 rounded-lg transition-colors" title="Consulter">
                                                <Eye size={16} />
                                            </button>
                                            {isAdmin && (
                                                <button onClick={(e) => { e.stopPropagation(); openEditModal(crop); }} className="p-2 text-white/80 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors" title="Modifier">
                                                    <Edit2 size={16} />
                                                </button>
                                            )}
                                            {crop.gpsCoordinates && crop.gpsCoordinates.length > 0 && (
                                                <button onClick={(e) => { e.stopPropagation(); navigate('/map'); }} className="p-2 text-purple-400 hover:bg-purple-500/10 rounded-lg transition-colors" title="Voir sur la carte">
                                                    <Map size={16} />
                                                </button>
                                            )}
                                            {isAdmin && (
                                                <button onClick={(e) => { e.stopPropagation(); setSelectedCrop(crop); setIsHarvestModalOpen(true); }} className="p-2 text-[#00DDAA] hover:bg-[#00DDAA]/10 rounded-lg transition-colors" title="Enregistrer une récolte">
                                                    <Coins size={16} />
                                                </button>
                                            )}
                                            {isAdmin && (
                                                <button onClick={(e) => { e.stopPropagation(); openDeleteModal(crop); }} className="p-2 text-white/80 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors" title="Supprimer">
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="cursor-pointer" onClick={() => openViewModal(crop)}>
                                            <h3 className="text-xl font-black text-white group-hover:text-[#00DDAA] transition-colors tracking-tight">{crop.name}</h3>
                                            <p className="text-slate-500 text-xs font-black uppercase tracking-widest mt-0.5">{crop.variety}</p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/5">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest flex items-center gap-1"><Layers size={10} /> Surface</p>
                                                <p className="text-white font-bold mt-1">{crop.surfaceArea} Ha</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest flex items-center gap-1"><TrendingUp size={10} /> Rendement</p>
                                                <p className="text-white font-bold mt-1">{crop.expectedYield || '—'} <span className="text-[10px] text-slate-500">Kg</span></p>
                                            </div>
                                        </div>

                                        {crop.plantingDate && (
                                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                                <Calendar size={12} />
                                                <span>Planté le {new Date(crop.plantingDate).toLocaleDateString('fr-FR')}</span>
                                            </div>
                                        )}

                                        {crop.gpsCoordinates && crop.gpsCoordinates.length > 0 && (
                                            <div className="flex items-center gap-2 text-xs text-[#00DDAA]/60">
                                                <MapPin size={12} />
                                                <span>{crop.gpsCoordinates.length} points GPS</span>
                                            </div>
                                        )}

                                        <div className="flex justify-between items-center pt-2">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Coût Total</p>
                                                <p className="text-xl font-black text-white">{crop.totalCost?.toLocaleString() || 0} <span className="text-sm text-slate-500">{currencySymbol}</span></p>
                                            </div>
                                            <button onClick={() => openViewModal(crop)} className="p-2 bg-white/5 rounded-xl hover:bg-[#00DDAA] hover:text-[#0F1115] transition-all text-slate-400">
                                                <ArrowUpRight size={20} />
                                            </button>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            ) : (
                <EmptyState
                    icon={Sprout}
                    title="Aucune culture active"
                    message="Commencez par ajouter votre première culture pour suivre vos coûts et analyses de performance."
                    action={
                        <Button onClick={() => setIsAddModalOpen(true)} className="px-10 bg-[#00DDAA] text-black hover:bg-[#00DDAA]/90 transition-all font-black uppercase tracking-widest text-xs h-12 rounded-xl">
                            <Plus className="w-4 h-4 mr-2" />
                            Ajouter une culture
                        </Button>
                    }
                />
            )}

            {/* ==================== VIEW MODAL ==================== */}
            <AnimatePresence>
                {isViewModalOpen && selectedCrop && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-xl" onClick={() => setIsViewModalOpen(false)} />
                        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-2xl z-10">
                            <Card className="max-h-[90vh] overflow-y-auto">
                                {/* Header image */}
                                <div className="relative h-56 -mx-6 -mt-6 mb-6 overflow-hidden rounded-t-3xl">
                                    {selectedCrop.photoUrl ? (
                                        <img src={selectedCrop.photoUrl} alt={selectedCrop.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-emerald-500/30 to-blue-500/30 flex items-center justify-center">
                                            <Sprout size={64} className="text-[#00DDAA]/50" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115] via-transparent to-transparent" />
                                    <button onClick={() => setIsViewModalOpen(false)} className="absolute top-4 right-4 p-2 bg-black/40 backdrop-blur-md rounded-xl text-white hover:text-red-400 transition-colors">
                                        <X size={20} />
                                    </button>
                                    <div className="absolute bottom-4 left-6">
                                        {getStatusBadge(selectedCrop.status)}
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="text-3xl font-black text-white tracking-tighter">{selectedCrop.name}</h3>
                                        <p className="text-slate-500 text-xs font-black uppercase tracking-widest mt-1">{selectedCrop.variety}</p>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {[
                                            { label: 'Surface', value: `${selectedCrop.surfaceArea} Ha`, color: 'text-blue-400' },
                                            { label: 'Rendement attendu', value: selectedCrop.expectedYield ? `${selectedCrop.expectedYield.toLocaleString()} Kg` : '—', color: 'text-emerald-400' },
                                            { label: 'Rendement réel', value: selectedCrop.actualYield ? `${selectedCrop.actualYield.toLocaleString()} Kg` : '—', color: 'text-amber-400' },
                                            { label: 'Prix marché', value: selectedCrop.marketPricePerKg ? `${selectedCrop.marketPricePerKg} ${currencySymbol}/Kg` : '—', color: 'text-purple-400' },
                                        ].map((item, i) => (
                                            <div key={i} className="bg-white/[0.03] border border-white/5 rounded-2xl p-4">
                                                <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-2">{item.label}</p>
                                                <p className={`text-lg font-black ${item.color}`}>{item.value}</p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Financial Summary */}
                                    <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-5">
                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Résumé Financier</h4>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Coût Total</p>
                                                <p className="text-xl font-black text-white mt-1">{selectedCrop.totalCost?.toLocaleString() || 0} <span className="text-sm text-slate-500">{currencySymbol}</span></p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Coût/Ha</p>
                                                <p className="text-xl font-black text-white mt-1">{selectedCrop.costPerHectare?.toLocaleString() || 0} <span className="text-sm text-slate-500">{currencySymbol}</span></p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Coût/Kg</p>
                                                <p className="text-xl font-black text-white mt-1">{selectedCrop.costPerKg?.toFixed(2) || '—'} <span className="text-sm text-slate-500">{currencySymbol}</span></p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Main-d'œuvre</p>
                                                <p className="text-xl font-black text-white mt-1">{selectedCrop.totalLaborCost?.toLocaleString() || 0} <span className="text-sm text-slate-500">{currencySymbol}</span></p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Dates */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4">
                                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 flex items-center gap-1"><Calendar size={10} /> Date de plantation</p>
                                            <p className="text-white font-bold">{selectedCrop.plantingDate ? new Date(selectedCrop.plantingDate).toLocaleDateString('fr-FR') : '—'}</p>
                                        </div>
                                        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4">
                                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 flex items-center gap-1"><Calendar size={10} /> Récolte prévue</p>
                                            <p className="text-white font-bold">{selectedCrop.expectedHarvestDate ? new Date(selectedCrop.expectedHarvestDate).toLocaleDateString('fr-FR') : '—'}</p>
                                        </div>
                                    </div>

                                    {/* GPS */}
                                    {selectedCrop.gpsCoordinates && selectedCrop.gpsCoordinates.length > 0 && (
                                        <div className="bg-white/[0.03] border border-[#00DDAA]/10 rounded-2xl p-4">
                                            <p className="text-[10px] font-black text-[#00DDAA] uppercase tracking-widest mb-3 flex items-center gap-1"><MapPin size={10} /> Coordonnées GPS ({selectedCrop.gpsCoordinates.length} points)</p>
                                            <div className="flex flex-wrap gap-2">
                                                {selectedCrop.gpsCoordinates.map((coord, idx) => (
                                                    <span key={idx} className="text-[10px] font-bold text-slate-400 bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/5">
                                                        <span className="text-[#00DDAA]">P{idx + 1}:</span> {coord[0].toFixed(5)}, {coord[1].toFixed(5)}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Notes */}
                                    {selectedCrop.notes && (
                                        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4">
                                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Notes</p>
                                            <p className="text-slate-300 text-sm leading-relaxed">{selectedCrop.notes}</p>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    {isAdmin && (
                                        <div className="flex gap-3 pt-4 border-t border-white/5">
                                            <Button variant="secondary" onClick={() => { setIsViewModalOpen(false); openEditModal(selectedCrop); }} className="flex-1">
                                                <Edit2 className="w-4 h-4" /> Modifier
                                            </Button>
                                            <Button onClick={() => { setIsViewModalOpen(false); setIsHarvestModalOpen(true); }} className="flex-1">
                                                <Coins className="w-4 h-4" /> Enregistrer Récolte
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ==================== EDIT MODAL ==================== */}
            <AnimatePresence>
                {isEditModalOpen && selectedCrop && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-xl" onClick={() => setIsEditModalOpen(false)} />
                        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-xl z-10">
                            <Card className="max-h-[90vh] overflow-y-auto">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-2xl font-black text-white tracking-tighter flex items-center gap-2">
                                            <Edit2 className="w-5 h-5 text-blue-400" />
                                            Modifier la Culture
                                        </h3>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Mettez à jour les informations</p>
                                    </div>
                                    <button onClick={() => setIsEditModalOpen(false)} className="p-3 bg-white/5 rounded-2xl text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <form onSubmit={handleEditSubmit} className="space-y-5">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <Input label="Nom de la culture" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
                                        <Input label="Variété" value={editForm.variety} onChange={(e) => setEditForm({ ...editForm, variety: e.target.value })} required />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <Input label="Surface (Ha)" type="number" step="0.01" value={editForm.surfaceArea} onChange={(e) => setEditForm({ ...editForm, surfaceArea: e.target.value })} required />
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-[0.15em] ml-1">Statut</label>
                                            <select
                                                value={editForm.status}
                                                onChange={(e) => setEditForm({ ...editForm, status: e.target.value as CropStatus })}
                                                className="premium-input"
                                            >
                                                <option value="PLANNED" className="bg-[#1A1D23]">Planifié</option>
                                                <option value="PLANTED" className="bg-[#1A1D23]">Planté</option>
                                                <option value="GROWING" className="bg-[#1A1D23]">En croissance</option>
                                                <option value="HARVESTED" className="bg-[#1A1D23]">Récolté</option>
                                                <option value="ARCHIVED" className="bg-[#1A1D23]">Archivé</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <Input label="Rendement attendu (Kg)" type="number" value={editForm.expectedYield} onChange={(e) => setEditForm({ ...editForm, expectedYield: e.target.value })} />
                                        <Input label={`Prix marché (${currencySymbol}/Kg)`} type="number" step="0.01" value={editForm.marketPricePerKg} onChange={(e) => setEditForm({ ...editForm, marketPricePerKg: e.target.value })} />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <Input label="Date de plantation" type="date" value={editForm.plantingDate} onChange={(e) => setEditForm({ ...editForm, plantingDate: e.target.value })} />
                                        <Input label="Date récolte prévue" type="date" value={editForm.expectedHarvestDate} onChange={(e) => setEditForm({ ...editForm, expectedHarvestDate: e.target.value })} />
                                    </div>

                                    <Input label="Lien photo (URL)" value={editForm.photoUrl} onChange={(e) => setEditForm({ ...editForm, photoUrl: e.target.value })} />

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-[0.15em] ml-1">Notes</label>
                                        <textarea
                                            value={editForm.notes}
                                            onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                                            rows={3}
                                            className="premium-input resize-none"
                                            placeholder="Notes supplémentaires..."
                                        />
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <Button type="button" variant="secondary" onClick={() => setIsEditModalOpen(false)} className="flex-1">
                                            Annuler
                                        </Button>
                                        <Button type="submit" className="flex-1" isLoading={editLoading}>
                                            <Save className="w-4 h-4" /> Sauvegarder
                                        </Button>
                                    </div>
                                </form>
                            </Card>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ==================== DELETE CONFIRMATION MODAL ==================== */}
            <AnimatePresence>
                {isDeleteModalOpen && selectedCrop && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-xl" onClick={() => setIsDeleteModalOpen(false)} />
                        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-md z-10">
                            <Card className="text-center">
                                <div className="w-16 h-16 bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-red-500/20">
                                    <AlertTriangle className="text-red-400" size={32} />
                                </div>
                                <h3 className="text-xl font-black text-white mb-2">Supprimer cette culture ?</h3>
                                <p className="text-slate-400 text-sm mb-2">Vous allez supprimer :</p>
                                <p className="text-lg font-black text-[#00DDAA] mb-1">{selectedCrop.name}</p>
                                <p className="text-xs text-slate-500 mb-8">{selectedCrop.variety} • {selectedCrop.surfaceArea} Ha</p>

                                <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-4 mb-8">
                                    <p className="text-xs text-red-400 font-bold">⚠️ Cette action est irréversible. Toutes les dépenses associées seront également supprimées.</p>
                                </div>

                                <div className="flex gap-4">
                                    <Button type="button" variant="secondary" onClick={() => setIsDeleteModalOpen(false)} className="flex-1">
                                        Annuler
                                    </Button>
                                    <button
                                        onClick={handleDeleteCrop}
                                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-black text-sm uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-red-500/20"
                                    >
                                        <Trash2 className="w-4 h-4" /> Supprimer
                                    </button>
                                </div>
                            </Card>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ==================== ADD CROP MODAL ==================== */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <div className="fixed inset-0 bg-[#0F1115]/80 backdrop-blur-xl" onClick={() => setIsAddModalOpen(false)} />
                        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative z-10">
                            <Card className="w-full max-w-lg shadow-2xl border-white/10 p-10 rounded-[2rem]">
                                <h3 className="text-2xl font-black text-white mb-8 tracking-tighter">Nouvelle Culture</h3>
                                <div className="overflow-y-auto max-h-[70vh] px-2 -mx-2">
                                    <CropForm onSuccess={() => { setIsAddModalOpen(false); fetchCrops(); }} onCancel={() => setIsAddModalOpen(false)} />
                                </div>
                            </Card>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ==================== HARVEST MODAL ==================== */}
            <AnimatePresence>
                {isHarvestModalOpen && selectedCrop && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <div className="fixed inset-0 bg-[#0F1115]/80 backdrop-blur-xl" onClick={() => setIsHarvestModalOpen(false)} />
                        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative z-10">
                            <Card className="w-full max-w-lg shadow-2xl border-white/10 p-10 rounded-[2rem]">
                                <h3 className="text-2xl font-black text-white mb-8 tracking-tighter">Enregistrer une Récolte</h3>
                                <HarvestForm
                                    cropId={selectedCrop.id}
                                    cropName={selectedCrop.name}
                                    onSuccess={() => { setIsHarvestModalOpen(false); fetchCrops(); }}
                                    onCancel={() => setIsHarvestModalOpen(false)}
                                />
                            </Card>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CropsPage;
