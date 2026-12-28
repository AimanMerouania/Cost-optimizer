import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Briefcase, Calendar, Users, DollarSign, CheckCircle2, ChevronDown, ListFilter, Plus, Sprout, X, Trash2, Edit2, UserPlus } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import api from '../api/api';
import { clsx } from 'clsx';
import { Card } from '../components/Common';
import { PageSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import ExportButtons from '../components/ExportButtons';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';

interface Crop {
    id: number;
    name: string;
    variety: string;
}

interface LaborEntry {
    id: number;
    cropId: number;
    laborType: string;
    laborTask: string;
    amount: number; // Actual
    estimatedAmount: number; // Estimated
    date: string;
    description: string;
    numberOfPeople?: number;
    dailyWage?: number;
    daysWorked?: number;
}

interface Advance {
    id: number;
    workerName: string;
    amount: number;
    date: string;
    notes: string;
    deducted: boolean;
}

const laborTypes = [
    { id: 'SEASONAL', label: 'Saisonnier / Journalier' },
    { id: 'CDD', label: 'CDD' },
    { id: 'CDI', label: 'CDI' },
    { id: 'CONTRACTOR', label: 'Prestataire / Sous-traitant' },
    { id: 'FAMILY', label: 'Main-d\'oeuvre Familiale' },
];

const tasks = [
    'Plantation',
    'Irrigation',
    'Fertilisation',
    'Récolte',
    'Entretien',
    'Soin des cultures',
    'Nettoyage',
    'Autre'
];

const CustomSelect = ({
    label,
    value,
    options,
    placeholder,
    onChange,
    required = false,
    icon: Icon
}: {
    label: string,
    value: string,
    options: { id: string | number, label: string }[],
    placeholder: string,
    onChange: (val: string) => void,
    required?: boolean,
    icon?: any
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const selectedLabel = options.find(o => String(o.id) === value)?.label || placeholder;

    return (
        <div className="space-y-2 relative">
            <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] ml-1">{label} {required && '*'}</label>
            <div
                className={clsx(
                    "w-full bg-white/[0.03] border rounded-2xl px-5 py-4 text-white font-bold flex items-center justify-between cursor-pointer transition-all backdrop-blur-md",
                    isOpen ? "border-[#00DDAA] ring-4 ring-[#00DDAA]/10" : "border-white/5 hover:border-white/20"
                )}
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-3">
                    {Icon && <Icon size={18} className="text-[#00DDAA]" />}
                    <span className={clsx(value ? "text-white" : "text-slate-500")}>{selectedLabel}</span>
                </div>
                <ChevronDown className={clsx("text-slate-500 transition-transform", isOpen && "rotate-180")} size={20} />
            </div>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute left-0 right-0 top-full mt-3 bg-[#1A1D23] border border-white/5 rounded-2xl overflow-hidden z-[60] shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl"
                        >
                            <div className="max-h-60 overflow-y-auto custom-scrollbar">
                                <div className="px-5 py-3 bg-[#00DDAA] text-[#0B0E14] font-black text-[10px] uppercase tracking-widest cursor-default">
                                    {placeholder}
                                </div>
                                {options.map((opt) => (
                                    <div
                                        key={opt.id}
                                        className={clsx(
                                            "px-5 py-4 font-bold transition-all cursor-pointer text-sm border-b border-white/5 last:border-0",
                                            String(opt.id) === value ? "bg-[#00DDAA]/10 text-[#00DDAA]" : "text-slate-400 hover:bg-white/5 hover:text-white"
                                        )}
                                        onClick={() => {
                                            onChange(String(opt.id));
                                            setIsOpen(false);
                                        }}
                                    >
                                        {opt.label}
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

const TabButton = ({ active, onClick, label, icon: Icon, color = "text-[#00DDAA]" }: any) => (
    <button
        onClick={onClick}
        className={clsx(
            "flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all",
            active
                ? "bg-white/10 text-white border border-white/10 shadow-lg"
                : "text-slate-500 hover:text-white"
        )}
    >
        <Icon className={clsx("w-4 h-4", active ? color : "text-slate-600")} strokeWidth={2.5} />
        {label}
    </button>
);

const LaborPage: React.FC = () => {
    const { isAdmin } = useAuth();
    const { currencySymbol } = useSettings();
    const [crops, setCrops] = useState<Crop[]>([]);
    const [entries, setEntries] = useState<LaborEntry[]>([]);
    const [advances, setAdvances] = useState<Advance[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'history' | 'attendance' | 'advances'>('history');

    const [formData, setFormData] = useState({
        cropId: '',
        type: '',
        task: '',
        date: new Date().toISOString().split('T')[0],
        estimatedAmount: '',
        actualAmount: '',
        dailyWage: '',
        daysWorked: '',
        numberOfPeople: '1',
        description: ''
    });

    // Dynamic workers from API
    const [workers, setWorkers] = useState<{id: number; name: string; phone: string}[]>([]);
    const [showAddWorker, setShowAddWorker] = useState(false);
    const [newWorkerName, setNewWorkerName] = useState('');
    const [newWorkerPhone, setNewWorkerPhone] = useState('');

    // Edit state
    const [editingEntry, setEditingEntry] = useState<LaborEntry | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    // Confirm dialog
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmId, setConfirmId] = useState<number | null>(null);
    const [confirmWorkerOpen, setConfirmWorkerOpen] = useState(false);
    const [confirmWorkerId, setConfirmWorkerId] = useState<number | null>(null);

    const [attendance, setAttendance] = useState<Record<number, boolean>>({});

    const fetchWorkers = async () => {
        try {
            const res = await api.get('/workers');
            const data = res.data;
            setWorkers(Array.isArray(data) ? data : (data?.content || []));
        } catch (err) {
            console.error('Error fetching workers:', err);
        }
    };

    const addWorker = async () => {
        if (!newWorkerName.trim()) return;
        try {
            await api.post('/workers', { name: newWorkerName.trim(), phone: newWorkerPhone.trim() });
            await fetchWorkers();
            setNewWorkerName('');
            setNewWorkerPhone('');
            setShowAddWorker(false);
        } catch (err) {
            console.error('Error adding worker:', err);
        }
    };

    const removeWorker = async () => {
        if (!confirmWorkerId) return;
        try {
            await api.delete(`/workers/${confirmWorkerId}`);
            await fetchWorkers();
        } catch (err) {
            console.error('Error removing worker:', err);
        } finally {
            setConfirmWorkerOpen(false);
            setConfirmWorkerId(null);
        }
    };

    const openEditModal = (entry: LaborEntry) => {
        setEditingEntry(entry);
        setFormData({
            cropId: entry.cropId.toString(),
            type: entry.laborType || '',
            task: entry.laborTask || '',
            date: entry.date,
            estimatedAmount: entry.estimatedAmount?.toString() || '',
            actualAmount: entry.amount?.toString() || '',
            dailyWage: entry.dailyWage?.toString() || '',
            daysWorked: entry.daysWorked?.toString() || '',
            numberOfPeople: entry.numberOfPeople?.toString() || '1',
            description: entry.description || ''
        });
        setIsEditModalOpen(true);
    };

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingEntry) return;
        try {
            let finalActual = parseFloat(formData.actualAmount);
            if (isNaN(finalActual) && formData.type === 'SEASONAL' && formData.dailyWage && formData.daysWorked) {
                finalActual = parseFloat(formData.dailyWage) * parseFloat(formData.daysWorked) * parseInt(formData.numberOfPeople || '1');
            }
            await api.put(`/labor/${editingEntry.id}`, {
                cropId: parseInt(formData.cropId),
                category: 'LABOR',
                laborType: formData.type,
                laborTask: formData.task,
                amount: finalActual || 0,
                estimatedAmount: parseFloat(formData.estimatedAmount) || 0,
                date: formData.date,
                description: formData.description || formData.task || 'Main-d\'œuvre',
                dailyWage: formData.dailyWage ? parseFloat(formData.dailyWage) : null,
                daysWorked: formData.daysWorked ? parseFloat(formData.daysWorked) : null,
                numberOfPeople: formData.numberOfPeople ? parseInt(formData.numberOfPeople) : null
            });
            setIsEditModalOpen(false);
            setEditingEntry(null);
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const requestDeleteEntry = (id: number) => {
        setConfirmId(id);
        setConfirmOpen(true);
    };

    const handleDeleteEntry = async () => {
        if (!confirmId) return;
        try {
            await api.delete(`/labor/${confirmId}`);
            fetchData();
        } catch (err) {
            console.error(err);
        } finally {
            setConfirmOpen(false);
            setConfirmId(null);
        }
    };

    const fetchData = async () => {
        try {
            const [cropsRes, laborRes, advanceRes, workersRes] = await Promise.all([
                api.get('/crops'),
                api.get('/labor'),
                // Les avances sont réservées aux administrateurs, côté serveur aussi
                isAdmin ? api.get('/advances').catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
                api.get('/workers').catch(() => ({ data: [] }))
            ]);
            
            const rawCrops = cropsRes.data;
            setCrops(Array.isArray(rawCrops) ? rawCrops : (rawCrops?.content || []));
            
            const rawLabor = laborRes.data;
            setEntries(Array.isArray(rawLabor) ? rawLabor : (rawLabor?.content || []));
            
            const rawAdvances = advanceRes.data;
            setAdvances(Array.isArray(rawAdvances) ? rawAdvances : (rawAdvances?.content || []));
            
            const rawWorkers = workersRes.data;
            setWorkers(Array.isArray(rawWorkers) ? rawWorkers : (rawWorkers?.content || []));
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const [isAdvanceFormOpen, setIsAdvanceFormOpen] = useState(false);
    const [advanceFormData, setAdvanceFormData] = useState({
        workerName: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        notes: ''
    });

    const handleAdvanceSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!advanceFormData.workerName) {
            alert('Veuillez sélectionner un travailleur.');
            return;
        }
        try {
            await api.post('/advances', {
                workerName: advanceFormData.workerName,
                amount: parseFloat(advanceFormData.amount) || 0,
                date: advanceFormData.date,
                notes: advanceFormData.notes,
                deducted: false
            });
            setIsAdvanceFormOpen(false);
            setAdvanceFormData({ workerName: '', amount: '', date: new Date().toISOString().split('T')[0], notes: '' });
            fetchData();
        } catch (err) {
            console.error('Error adding advance', err);
        }
    };

    const toggleAdvanceDeducted = async (advance: Advance) => {
        try {
            await api.put(`/advances/${advance.id}`, {
                ...advance,
                deducted: !advance.deducted
            });
            fetchData();
        } catch (err) {
            console.error('Error updating advance', err);
        }
    };

    const deleteAdvance = async (id: number) => {
        if (!window.confirm('Voulez-vous vraiment supprimer cette avance ?')) return;
        try {
            await api.delete(`/advances/${id}`);
            fetchData();
        } catch (err) {
            console.error('Error deleting advance', err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.cropId) {
            alert('Veuillez sélectionner une parcelle.');
            return;
        }

        try {
            let finalActual = parseFloat(formData.actualAmount);
            if (isNaN(finalActual) && formData.type === 'SEASONAL' && formData.dailyWage && formData.daysWorked) {
                finalActual = parseFloat(formData.dailyWage) * parseFloat(formData.daysWorked) * parseInt(formData.numberOfPeople || '1');
            }

            if (isNaN(finalActual) || finalActual <= 0) {
                alert('Le montant réel doit être un nombre positif.');
                return;
            }

            await api.post('/labor', {
                cropId: parseInt(formData.cropId),
                category: 'LABOR',
                laborType: formData.type,
                laborTask: formData.task,
                amount: finalActual || 0,
                estimatedAmount: parseFloat(formData.estimatedAmount) || 0,
                date: formData.date,
                description: formData.description || formData.task || 'Main-d\'œuvre',
                dailyWage: formData.dailyWage ? parseFloat(formData.dailyWage) : null,
                daysWorked: formData.daysWorked ? parseFloat(formData.daysWorked) : null,
                numberOfPeople: formData.numberOfPeople ? parseInt(formData.numberOfPeople) : null
            });

            setFormData({
                cropId: '',
                type: '',
                task: '',
                date: new Date().toISOString().split('T')[0],
                estimatedAmount: '',
                actualAmount: '',
                dailyWage: '',
                daysWorked: '',
                numberOfPeople: '1',
                description: ''
            });
            setIsFormOpen(false);
            fetchData();
        } catch (err) {
            console.error('Error saving labor:', err);
            alert('Erreur lors de l\'enregistrement.');
        }
    };

    const handleQuickAttendanceSubmit = async () => {
        const presentWorkers = Object.entries(attendance).filter(([_, present]) => present);
        if (presentWorkers.length === 0) {
            alert('Cochez au moins un travailleur.');
            return;
        }

        if (!formData.cropId || !formData.dailyWage) {
            alert('Sélectionnez une parcelle et un salaire journalier.');
            return;
        }

        try {
            const wage = parseFloat(formData.dailyWage);
            const attendancePromises = presentWorkers.map(async ([id, _]) => {
                const worker = workers.find(w => w.id === parseInt(id));
                return api.post('/labor', {
                    cropId: parseInt(formData.cropId),
                    category: 'LABOR',
                    laborType: 'SEASONAL',
                    laborTask: 'Pointage Journalier',
                    amount: wage,
                    estimatedAmount: wage,
                    date: formData.date,
                    description: `Pointage: ${worker?.name}`,
                    dailyWage: wage,
                    daysWorked: 1,
                    numberOfPeople: 1
                });
            });

            await Promise.all(attendancePromises);
            alert('Pointage enregistré avec succès !');
            setAttendance({});
            fetchData();
        } catch (err) {
            console.error(err);
            alert('Erreur lors du pointage.');
        }
    };

    if (loading && crops.length === 0 && entries.length === 0 && advances.length === 0 && workers.length === 0) return <PageSkeleton />;

    return (
        <div className="space-y-10 pb-20 animate-fade-in relative z-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-8 bg-[#00DDAA] rounded-full shadow-[0_0_15px_rgba(0,221,170,0.5)]" />
                        <h1 className="text-4xl lg:text-5xl font-black text-white tracking-tighter leading-tight">Main-d'œuvre</h1>
                    </div>
                    <p className="text-slate-500 font-medium text-lg max-w-2xl leading-relaxed">
                        Optimisez la gestion de vos ressources humaines et suivez les coûts opérationnels en temps réel.
                    </p>

                    <div className="flex flex-wrap gap-2 mt-6">
                        <TabButton
                            active={activeTab === 'history'}
                            onClick={() => setActiveTab('history')}
                            label="Historique & Coûts"
                            icon={Briefcase}
                        />
                        <TabButton
                            active={activeTab === 'attendance'}
                            onClick={() => setActiveTab('attendance')}
                            label="Pointage Intelligent"
                            icon={Users}
                            color="text-amber-500"
                        />
                        {isAdmin && (
                            <TabButton
                                active={activeTab === 'advances'}
                                onClick={() => setActiveTab('advances')}
                                label="Avances & Acomptes"
                                icon={DollarSign}
                                color="text-blue-500"
                            />
                        )}
                    </div>
                </div>

                {activeTab === 'history' && (
                    <button
                        onClick={() => setIsFormOpen(!isFormOpen)}
                        className="btn-rivulis h-16 px-10 rounded-2xl group"
                    >
                        <Plus size={24} className="group-hover:rotate-90 transition-transform" />
                        <span className="uppercase tracking-widest text-xs font-black">Nouveaux Coûts</span>
                    </button>
                )}
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'history' && (
                    <motion.div
                        key="history"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-8"
                    >
                        <AnimatePresence>
                            {isFormOpen && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: -20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: -20 }}
                                    className="bg-[#1A1D23]/80 backdrop-blur-3xl rounded-[2.5rem] border border-white/5 overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.6)] relative z-20"
                                >
                                    <div className="p-10 lg:p-14">
                                        <div className="flex items-center justify-between mb-12">
                                            <div className="space-y-2">
                                                <h3 className="text-3xl font-black text-white tracking-tighter">Nouvelle Saisie</h3>
                                                <p className="text-slate-500 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-[#00DDAA] animate-pulse" />
                                                    Enregistrement des coûts opérationnels
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => setIsFormOpen(false)}
                                                className="w-10 h-10 rounded-full bg-white/5 border border-white/5 text-slate-500 hover:text-white flex items-center justify-center transition-all"
                                            >
                                                <X size={20} />
                                            </button>
                                        </div>

                                        <form onSubmit={handleSubmit} className="space-y-12">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                                                <CustomSelect
                                                    label="Parcelle / Culture"
                                                    value={formData.cropId}
                                                    placeholder="Selectionner une parcelle"
                                                    options={crops.map(c => ({ id: c.id, label: `${c.name} (${c.variety})` }))}
                                                    onChange={(val) => setFormData({ ...formData, cropId: val })}
                                                    required
                                                    icon={MapPin}
                                                />

                                                <CustomSelect
                                                    label="Type de Tâche"
                                                    value={formData.task}
                                                    placeholder="Selectionner une tâche"
                                                    options={tasks.map(t => ({ id: t, label: t }))}
                                                    onChange={(val) => setFormData({ ...formData, task: val })}
                                                    icon={Briefcase}
                                                    required
                                                />

                                                <div className="md:col-span-2">
                                                    <CustomSelect
                                                        label="Main-d'œuvre"
                                                        value={formData.type}
                                                        placeholder="Type de contrat"
                                                        options={laborTypes}
                                                        onChange={(val) => setFormData({ ...formData, type: val })}
                                                        required
                                                        icon={Users}
                                                    />
                                                </div>

                                                <div className="space-y-3">
                                                    <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Date d'intervention</label>
                                                    <div className="relative group">
                                                        <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 text-[#00DDAA] group-focus-within:scale-110 transition-transform" size={20} />
                                                        <input
                                                            type="date"
                                                            className="w-full bg-white/[0.03] border border-white/5 rounded-2xl pl-14 pr-6 py-4 text-white font-bold focus:outline-none focus:border-[#00DDAA] focus:ring-4 focus:ring-[#00DDAA]/10 transition-all"
                                                            value={formData.date}
                                                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-3">
                                                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Budget Estimé</label>
                                                        <input
                                                            type="number"
                                                            placeholder={`0.00 ${currencySymbol}`}
                                                            className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-6 py-4 text-white font-bold focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-700"
                                                            value={formData.estimatedAmount}
                                                            onChange={(e) => setFormData({ ...formData, estimatedAmount: e.target.value })}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="space-y-3">
                                                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Coût Réel</label>
                                                        <input
                                                            type="number"
                                                            placeholder={`0.00 ${currencySymbol}`}
                                                            className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-6 py-4 text-white font-bold focus:outline-none focus:border-[#00DDAA] focus:ring-4 focus:ring-[#00DDAA]/10 transition-all placeholder:text-slate-700"
                                                            value={formData.actualAmount}
                                                            onChange={(e) => setFormData({ ...formData, actualAmount: e.target.value })}
                                                        />
                                                    </div>
                                                </div>

                                                {formData.type === 'SEASONAL' && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6 p-8 bg-white/[0.02] rounded-[1.5rem] border border-white/5"
                                                    >
                                                        <div className="space-y-2">
                                                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Prix Journalier</label>
                                                            <input
                                                                type="number"
                                                                className="w-full bg-transparent border-b-2 border-white/5 py-3 text-white font-bold outline-none focus:border-amber-500 transition-all"
                                                                value={formData.dailyWage}
                                                                onChange={(e) => setFormData({ ...formData, dailyWage: e.target.value })}
                                                                placeholder="100.00"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Nombre de Jours</label>
                                                            <input
                                                                type="number"
                                                                className="w-full bg-transparent border-b-2 border-white/5 py-3 text-white font-bold outline-none focus:border-amber-500 transition-all"
                                                                value={formData.daysWorked}
                                                                onChange={(e) => setFormData({ ...formData, daysWorked: e.target.value })}
                                                                placeholder="5"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Effectif (Ouvriers)</label>
                                                            <input
                                                                type="number"
                                                                className="w-full bg-transparent border-b-2 border-white/5 py-3 text-white font-bold outline-none focus:border-amber-500 transition-all"
                                                                value={formData.numberOfPeople}
                                                                onChange={(e) => setFormData({ ...formData, numberOfPeople: e.target.value })}
                                                            />
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </div>

                                            <div className="flex justify-end gap-5 pt-6">
                                                <button
                                                    type="button"
                                                    onClick={() => setIsFormOpen(false)}
                                                    className="btn-ghost h-14 px-8"
                                                >
                                                    Annuler
                                                </button>
                                                <button
                                                    type="submit"
                                                    className="btn-rivulis h-14 px-12 group"
                                                >
                                                    <span className="uppercase tracking-widest text-xs font-black">Enregistrer</span>
                                                    <CheckCircle2 size={18} className="group-hover:scale-110 transition-transform" />
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card className="relative overflow-visible group">
                                <div className="absolute inset-0 bg-blue-500/5 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="relative z-10">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Budget Total Estimé</p>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-3xl font-black text-white tracking-tighter">
                                            {entries.reduce((acc, curr) => acc + (curr.estimatedAmount || 0), 0).toLocaleString()}
                                        </span>
                                        <span className="text-xs font-bold text-slate-500">{currencySymbol}</span>
                                    </div>
                                    <div className="mt-4 w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500 w-[70%] shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                                    </div>
                                </div>
                            </Card>

                            <Card className="relative overflow-visible group">
                                <div className="absolute inset-0 bg-[#00DDAA]/5 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="relative z-10">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Dépenses Réelles</p>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-3xl font-black text-[#00DDAA] tracking-tighter">
                                            {entries.reduce((acc, curr) => acc + (curr.amount || 0), 0).toLocaleString()}
                                        </span>
                                        <span className="text-xs font-bold text-[#00DDAA]/50">{currencySymbol}</span>
                                    </div>
                                    <div className="mt-4 w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full bg-[#00DDAA] w-[85%] shadow-[0_0_10px_rgba(0,221,170,0.5)]" />
                                    </div>
                                </div>
                            </Card>

                            <Card className="relative overflow-visible group">
                                {(() => {
                                    const totalEst = entries.reduce((acc, curr) => acc + (curr.estimatedAmount || 0), 0);
                                    const totalAct = entries.reduce((acc, curr) => acc + (curr.amount || 0), 0);
                                    const diff = totalEst > 0 ? ((totalAct - totalEst) / totalEst) * 100 : 0;
                                    const isBad = diff > 0;
                                    return (
                                        <div className="relative z-10">
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Écart Global</p>
                                            <div className="flex items-baseline gap-2">
                                                <span className={`text-3xl font-black tracking-tighter ${isBad ? 'text-red-400' : 'text-[#00DDAA]'}`}>
                                                    {isBad ? '+' : ''}{diff.toFixed(1)}%
                                                </span>
                                                <span className="text-[10px] font-bold text-slate-500 uppercase italic">vs prévision</span>
                                            </div>
                                            <div className="mt-4 flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full animate-pulse ${isBad ? 'bg-red-500' : 'bg-[#00DDAA]'}`} />
                                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                    {isBad ? 'Attention : Dépassement' : 'Budget maîtrisé'}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </Card>
                        </div>

                        {/* List Section */}
                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 px-1">
                                <div className="space-y-1">
                                    <h3 className="text-xl font-black text-white tracking-tight uppercase tracking-widest border-l-2 border-[#00DDAA] pl-4">Journal d'Activité</h3>
                                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest ml-4">Derniers enregistrements main-d'œuvre</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <ExportButtons
                                        title="Rapport de Main-d’œuvre - AgriCoste"
                                        fileNamePrefix="main_doeuvre"
                                        pdfHeaders={[['Tâche', 'Type', 'Parcelle', 'Date', `Estimé (${currencySymbol})`, `Réel (${currencySymbol})`, 'Écart %']]}
                                        pdfData={entries.map(e => [
                                            e.laborTask,
                                            laborTypes.find(t => t.id === e.laborType)?.label || e.laborType,
                                            crops.find(c => c.id === e.cropId)?.name || 'N/A',
                                            e.date,
                                            e.estimatedAmount.toLocaleString(),
                                            e.amount.toLocaleString(),
                                            `${e.estimatedAmount > 0 ? (((e.amount - e.estimatedAmount) / e.estimatedAmount) * 100).toFixed(0) : 0}%`
                                        ])}
                                        excelData={entries.map(e => ({
                                            Tache: e.laborTask,
                                            Type: laborTypes.find(t => t.id === e.laborType)?.label || e.laborType,
                                            Parcelle: crops.find(c => c.id === e.cropId)?.name || 'N/A',
                                            Date: e.date,
                                            Montant_Estime: e.estimatedAmount,
                                            Montant_Reel: e.amount,
                                            Ecart_Percent: e.estimatedAmount > 0 ? ((e.amount - e.estimatedAmount) / e.estimatedAmount) * 100 : 0
                                        }))}
                                    />
                                    <div className="h-10 w-[1px] bg-white/5" />
                                    <button className="w-10 h-10 bg-white/5 rounded-xl border border-white/5 text-slate-500 hover:text-white flex items-center justify-center transition-all">
                                        <ListFilter size={18} />
                                    </button>
                                </div>
                            </div>

                            {entries.length === 0 && (
                                <div className="py-10">
                                    <EmptyState
                                        icon={Users}
                                        title="Aucune entrée enregistrée"
                                        message="Aucun enregistrement de main d'œuvre ne correspond à la période sélectionnée."
                                    />
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-4">
                                {entries.map(entry => {
                                    const variance = entry.estimatedAmount > 0
                                        ? ((entry.amount - entry.estimatedAmount) / entry.estimatedAmount) * 100
                                        : 0;
                                    const isOverBudget = variance > 0;

                                    return (
                                        <Card key={entry.id} className="p-0 overflow-hidden group hover:border-[#00DDAA]/30">
                                            <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative">
                                                <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                                    {isAdmin && (
                                                        <>
                                                            <button onClick={() => openEditModal(entry)} className="p-2 text-slate-500 hover:text-[#00DDAA] bg-white/5 rounded-xl transition-all hover:bg-[#00DDAA]/10"><Edit2 size={14} /></button>
                                                            <button onClick={() => requestDeleteEntry(entry.id)} className="p-2 text-slate-500 hover:text-red-400 bg-white/5 rounded-xl transition-all hover:bg-red-500/10"><Trash2 size={14} /></button>
                                                        </>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-5">
                                                    <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center group-hover:bg-[#00DDAA]/10 group-hover:border-[#00DDAA]/20 transition-all duration-500">
                                                        <Users className="text-[#00DDAA] w-7 h-7" strokeWidth={1.5} />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-3">
                                                            <h4 className="font-extrabold text-xl text-white tracking-tight">{entry.laborTask}</h4>
                                                            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest bg-white/5 text-slate-400 border border-white/5">
                                                                {entry.date}
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-wrap gap-4">
                                                            <div className="flex items-center gap-2">
                                                                <Briefcase size={14} className="text-slate-500" />
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                                    {laborTypes.find(t => t.id === entry.laborType)?.label || entry.laborType}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <Sprout size={14} className="text-[#00DDAA]/60" />
                                                                <span className="text-[10px] font-black text-[#00DDAA] uppercase tracking-widest">
                                                                    {crops.find(c => c.id === entry.cropId)?.name || 'Parcelle'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-3 lg:flex items-center gap-6 lg:gap-10">
                                                    <div className="text-left lg:text-right">
                                                        <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-1">Estimé</p>
                                                        <p className="text-lg font-bold text-slate-400 tabular-nums">{entry.estimatedAmount.toLocaleString()}</p>
                                                    </div>
                                                    <div className="text-left lg:text-right">
                                                        <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-1">Réel</p>
                                                        <p className={`text-2xl font-black tabular-nums tracking-tighter ${isOverBudget ? 'text-red-400' : 'text-[#00DDAA]'}`}>
                                                            {entry.amount.toLocaleString()}
                                                            <span className="text-xs ml-1 text-slate-500 font-bold">{currencySymbol}</span>
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black tracking-tight ${isOverBudget ? 'bg-red-500/10 text-red-400' : 'bg-[#00DDAA]/10 text-[#00DDAA]'}`}>
                                                            {isOverBudget ? '+' : ''}{variance.toFixed(0)}%
                                                            <div className={`w-1.5 h-1.5 rounded-full ${isOverBudget ? 'bg-red-500 animate-pulse' : 'bg-[#00DDAA]'}`} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Progress bar at bottom of card */}
                                            <div className="h-1 w-full bg-white/5">
                                                <div
                                                    className={clsx("h-full transition-all duration-1000", isOverBudget ? 'bg-red-500' : 'bg-[#00DDAA]')}
                                                    style={{ width: `${Math.min(100, (entry.amount / entry.estimatedAmount) * 100)}%` }}
                                                />
                                            </div>
                                        </Card>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'attendance' && (
                    <motion.div
                        key="attendance"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-8"
                    >
                        <Card className="p-0 border-white/5 overflow-visible">
                            <div className="p-8 lg:p-12 space-y-10">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 pb-8 border-b border-white/5">
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-black text-white tracking-tight">Pointage Quotidien</h3>
                                        <p className="text-slate-500 text-sm font-medium">Validation de présence pour le <span className="text-[#00DDAA] font-bold">{formData.date}</span></p>
                                    </div>
                                    <div className="flex items-center gap-4 bg-white/[0.03] p-3 rounded-2xl border border-white/5 backdrop-blur-md">
                                        <div className="px-5 py-2.5 bg-amber-500/10 text-amber-500 rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-3">
                                            <Users size={16} strokeWidth={3} />
                                            <span>{Object.values(attendance).filter(v => v).length} Présents</span>
                                        </div>
                                        <div className="px-5 py-2.5 text-slate-500 font-black text-xs uppercase tracking-widest border-l border-white/5">
                                            Capacité: {workers.length}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <CustomSelect
                                        label="Parcelle à imputer"
                                        value={formData.cropId}
                                        placeholder="Selectionner une parcelle"
                                        options={crops.map(c => ({ id: c.id, label: `${c.name} (${c.variety})` }))}
                                        onChange={(val) => setFormData({ ...formData, cropId: val })}
                                        required
                                        icon={MapPin}
                                    />
                                    <div className="space-y-3">
                                        <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Salaire Journalier ({currencySymbol})</label>
                                        <div className="relative group">
                                            <DollarSign className="absolute left-5 top-1/2 -translate-y-1/2 text-amber-500 group-focus-within:scale-110 transition-transform" size={20} />
                                            <input
                                                type="number"
                                                className="w-full bg-white/[0.03] border border-white/5 rounded-2xl pl-12 pr-6 py-4 text-white font-bold focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all placeholder:text-slate-600"
                                                value={formData.dailyWage}
                                                onChange={(e) => setFormData({ ...formData, dailyWage: e.target.value })}
                                                placeholder="Ex: 100"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] inline-block pb-1 border-b border-[#00DDAA]/30">Équipe disponible</h4>
                                        <button onClick={() => setShowAddWorker(!showAddWorker)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest bg-[#00DDAA]/10 text-[#00DDAA] border border-[#00DDAA]/20 hover:bg-[#00DDAA]/20 transition-all">
                                            <UserPlus size={14} />
                                            Ajouter
                                        </button>
                                    </div>
                                    {showAddWorker && (
                                        <div className="flex items-end gap-3 p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                                            <div className="flex-1 space-y-1">
                                                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Nom</label>
                                                <input className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm font-bold outline-none focus:border-[#00DDAA] transition-all" value={newWorkerName} onChange={e => setNewWorkerName(e.target.value)} placeholder="Prénom Nom" />
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Téléphone</label>
                                                <input className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm font-bold outline-none focus:border-[#00DDAA] transition-all" value={newWorkerPhone} onChange={e => setNewWorkerPhone(e.target.value)} placeholder="06XXXXXXXX" />
                                            </div>
                                            <button onClick={addWorker} className="px-6 py-3 bg-[#00DDAA] text-[#0B0E14] font-black text-xs uppercase tracking-widest rounded-xl hover:bg-[#00DDAA]/90 transition-all">
                                                Ajouter
                                            </button>
                                        </div>
                                    )}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                        {workers.map(worker => (
                                            <motion.div
                                                whileHover={{ y: -4 }}
                                                whileTap={{ scale: 0.98 }}
                                                key={worker.id}
                                                onClick={() => setAttendance(prev => ({ ...prev, [worker.id]: !prev[worker.id] }))}
                                                className={clsx(
                                                    "p-5 rounded-2xl border transition-all duration-300 cursor-pointer select-none relative group overflow-hidden",
                                                    attendance[worker.id]
                                                        ? "bg-amber-500/10 border-amber-500/50 shadow-[0_10px_30px_rgba(245,158,11,0.1)]"
                                                        : "bg-white/[0.02] border-white/5 hover:border-white/20"
                                                )}
                                            >
                                                <div className="flex items-center gap-4 relative z-10">
                                                    <div className={clsx(
                                                        "w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm transition-all duration-500",
                                                        attendance[worker.id]
                                                            ? "bg-amber-500 text-white rotate-[360deg] shadow-[0_0_15px_rgba(245,158,11,0.4)]"
                                                            : "bg-white/5 text-slate-500"
                                                    )}>
                                                        {worker.name.charAt(0)}
                                                    </div>
                                                    <div className="space-y-0.5">
                                                        <h4 className="font-extrabold text-white text-base group-hover:text-amber-500 transition-colors">{worker.name}</h4>
                                                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{worker.phone}</p>
                                                    </div>
                                                </div>
                                                {attendance[worker.id] && (
                                                    <motion.div
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                        className="absolute top-3 right-3"
                                                    >
                                                        <CheckCircle2 size={18} className="text-amber-500" fill="currentColor" fillOpacity={0.2} />
                                                    </motion.div>
                                                )}
                                                {isAdmin && (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); setConfirmWorkerId(worker.id); setConfirmWorkerOpen(true); }}
                                                        className="absolute bottom-3 right-3 p-1.5 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded-lg hover:bg-red-500/10"
                                                        title="Retirer"
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                )}
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex justify-end pt-8">
                                    <button
                                        onClick={handleQuickAttendanceSubmit}
                                        className="btn-rivulis !bg-amber-500 !text-white hover:!bg-amber-400 !shadow-amber-500/20 px-12 h-16 rounded-2xl group"
                                    >
                                        <span className="uppercase tracking-widest text-xs font-black">Valider le Pointage</span>
                                        <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <CheckCircle2 size={14} />
                                        </div>
                                    </button>
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                )}

                {activeTab === 'advances' && (
                    <motion.div
                        key="advances"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-8"
                    >
                        <div className="flex justify-between items-center bg-[#1A1D23] p-6 rounded-3xl border border-white/5">
                            <div>
                                <h3 className="text-xl font-black text-white tracking-tight">Avances et Acomptes</h3>
                                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Gestion des versements anticipés</p>
                            </div>
                            {isAdmin && (
                                <button
                                    onClick={() => setIsAdvanceFormOpen(true)}
                                    className="btn-rivulis !bg-blue-600 hover:!bg-blue-500 h-12 px-6 shadow-blue-500/20"
                                >
                                    <Plus size={16} />
                                    <span className="uppercase tracking-widest text-xs font-black">Nouvelle Avance</span>
                                </button>
                            )}
                        </div>

                        {isAdvanceFormOpen && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="bg-[#1A1D23] p-8 rounded-3xl border border-white/5 overflow-hidden"
                            >
                                <form onSubmit={handleAdvanceSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <CustomSelect
                                            label="Travailleur"
                                            value={advanceFormData.workerName}
                                            options={workers.map(w => ({ id: w.name, label: w.name }))}
                                            placeholder="Sélectionner..."
                                            onChange={val => setAdvanceFormData({ ...advanceFormData, workerName: val })}
                                            icon={Users}
                                            required
                                        />
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Montant ({currencySymbol}) *</label>
                                            <input
                                                type="number"
                                                className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-5 py-4 text-white font-bold focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-700"
                                                placeholder="0.00"
                                                value={advanceFormData.amount}
                                                onChange={e => setAdvanceFormData({ ...advanceFormData, amount: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Date *</label>
                                            <input
                                                type="date"
                                                className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-5 py-4 text-white font-bold focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                                                value={advanceFormData.date}
                                                onChange={e => setAdvanceFormData({ ...advanceFormData, date: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Notes</label>
                                            <input
                                                type="text"
                                                className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-5 py-4 text-white font-bold focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-700"
                                                placeholder="Description courte..."
                                                value={advanceFormData.notes}
                                                onChange={e => setAdvanceFormData({ ...advanceFormData, notes: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-4 pt-4">
                                        <button type="button" onClick={() => setIsAdvanceFormOpen(false)} className="px-6 py-3 font-bold text-slate-400 hover:text-white transition-colors">Annuler</button>
                                        <button type="submit" className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-widest text-xs rounded-xl shadow-lg shadow-blue-500/20 transition-all">Enregistrer l'avance</button>
                                    </div>
                                </form>
                            </motion.div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {advances.map(advance => (
                                <Card key={advance.id} className="relative group overflow-hidden border-white/5">
                                    <div className={`absolute inset-0 opacity-10 blur-xl ${advance.deducted ? 'bg-emerald-500' : 'bg-blue-500'}`} />
                                    <div className="relative z-10 p-2">
                                        <div className="flex justify-between items-start mb-6">
                                            <div>
                                                <h4 className="font-extrabold text-lg text-white">{advance.workerName}</h4>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-1">{advance.date}</p>
                                            </div>
                                            <div className="flex gap-2">
                                                {isAdmin && (
                                                    <button onClick={() => deleteAdvance(advance.id)} className="p-2 text-slate-500 hover:text-red-400 bg-white/5 rounded-xl transition-all hover:bg-red-500/10 opacity-0 group-hover:opacity-100">
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-baseline gap-2 mb-6">
                                            <span className="text-4xl font-black tracking-tighter text-white">{advance.amount.toLocaleString()}</span>
                                            <span className="text-sm font-bold text-blue-500/80">{currencySymbol}</span>
                                        </div>
                                        {advance.notes && (
                                            <p className="text-xs text-slate-400 mb-6 font-medium italic">"{advance.notes}"</p>
                                        )}
                                        {isAdmin ? (
                                            <button
                                                onClick={() => toggleAdvanceDeducted(advance)}
                                                className={clsx(
                                                    "w-full py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                                                    advance.deducted
                                                        ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/20"
                                                        : "bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20"
                                                )}
                                            >
                                                {advance.deducted ? (
                                                    <><CheckCircle2 size={16} /> Déduite de la paie</>
                                                ) : (
                                                    'Marquer comme déduite'
                                                )}
                                            </button>
                                        ) : (
                                            <div className={clsx(
                                                "w-full py-3 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2",
                                                advance.deducted ? "bg-emerald-500/10 text-emerald-500" : "bg-white/5 text-slate-400"
                                            )}>
                                                {advance.deducted ? 'Déduite' : 'Non déduite'}
                                            </div>
                                        )}
                                    </div>
                                </Card>
                            ))}
                            {advances.length === 0 && (
                                <div className="col-span-full pt-8">
                                    <EmptyState
                                        icon={DollarSign}
                                        title="Aucune avance enregistrée"
                                        message="Les avances sur salaire ou prêts accordés aux travailleurs apparaîtront ici."
                                    />
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Edit Labor Entry Modal */}
            <AnimatePresence>
                {isEditModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setIsEditModalOpen(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative bg-[#1A1D23] border border-white/10 rounded-3xl p-8 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-black text-white tracking-tight">Modifier l'entrée</h3>
                                <button onClick={() => setIsEditModalOpen(false)} className="p-2 text-slate-500 hover:text-white"><X size={20} /></button>
                            </div>
                            <form onSubmit={handleEditSubmit} className="space-y-4">
                                <CustomSelect
                                    label="Parcelle"
                                    value={formData.cropId}
                                    placeholder="Sélectionner..."
                                    options={crops.map(c => ({ id: c.id, label: `${c.name} (${c.variety})` }))}
                                    onChange={(val) => setFormData({ ...formData, cropId: val })}
                                    required
                                    icon={MapPin}
                                />
                                <CustomSelect
                                    label="Type de contrat"
                                    value={formData.type}
                                    placeholder="Sélectionner..."
                                    options={laborTypes.map(t => ({ id: t.id, label: t.label }))}
                                    onChange={(val) => setFormData({ ...formData, type: val })}
                                    required
                                    icon={Briefcase}
                                />
                                <CustomSelect
                                    label="Tâche"
                                    value={formData.task}
                                    placeholder="Sélectionner..."
                                    options={tasks.map(t => ({ id: t, label: t }))}
                                    onChange={(val) => setFormData({ ...formData, task: val })}
                                    required
                                    icon={ListFilter}
                                />

                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Date</label>
                                    <input
                                        type="date"
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-bold outline-none focus:border-[#00DDAA] transition-all"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Montant estimé ({currencySymbol})</label>
                                        <input type="number" step="0.01" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-bold outline-none focus:border-[#00DDAA] transition-all" value={formData.estimatedAmount} onChange={(e) => setFormData({ ...formData, estimatedAmount: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Montant réel ({currencySymbol})</label>
                                        <input type="number" step="0.01" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-bold outline-none focus:border-[#00DDAA] transition-all" value={formData.actualAmount} onChange={(e) => setFormData({ ...formData, actualAmount: e.target.value })} required />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Notes</label>
                                    <input type="text" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-bold outline-none focus:border-[#00DDAA] transition-all" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Notes optionnelles..." />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={() => setIsEditModalOpen(false)} className="flex-1 px-6 py-3 bg-white/5 text-slate-300 font-bold rounded-xl hover:bg-white/10 transition-all">Annuler</button>
                                    <button type="submit" className="flex-1 px-6 py-3 bg-[#00DDAA] text-[#0B0E14] font-black rounded-xl hover:bg-[#00DDAA]/90 transition-all shadow-lg shadow-[#00DDAA]/20">Sauvegarder</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Confirm Delete Entry */}
            <ConfirmDialog
                isOpen={confirmOpen}
                title="Supprimer cette entrée"
                message="Cette action est irréversible. Voulez-vous vraiment supprimer cette entrée de main-d'œuvre ?"
                confirmLabel="Supprimer"
                onConfirm={handleDeleteEntry}
                onCancel={() => { setConfirmOpen(false); setConfirmId(null); }}
            />

            {/* Confirm Remove Worker */}
            <ConfirmDialog
                isOpen={confirmWorkerOpen}
                title="Retirer ce travailleur"
                message="Voulez-vous retirer ce travailleur de la liste ?"
                confirmLabel="Retirer"
                variant="warning"
                onConfirm={removeWorker}
                onCancel={() => { setConfirmWorkerOpen(false); setConfirmWorkerId(null); }}
            />
        </div>
    );
};

export default LaborPage;
