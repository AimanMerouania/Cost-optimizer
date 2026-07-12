import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/Common';
import api from '../api/api';
import { CheckCircle, Clock, ListTodo, Plus, X } from 'lucide-react';
import type { Task, TaskCategory, TaskStatus, Crop } from '../types';

export const TasksPage: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [crops, setCrops] = useState<Crop[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        dueDate: new Date().toISOString().split('T')[0],
        status: 'TODO' as TaskStatus,
        category: 'MAINTENANCE' as TaskCategory,
        assignedTo: '',
        cropId: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [tasksRes, cropsRes] = await Promise.all([
                api.get('/tasks'),
                api.get('/crops?size=100')
            ]);
            setTasks(tasksRes.data?.content || tasksRes.data || []);
            setCrops(cropsRes.data?.content || cropsRes.data || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveTask = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload: any = { ...formData };
            if (payload.cropId) payload.cropId = parseInt(payload.cropId);
            else delete payload.cropId;

            await api.post('/tasks', payload);
            setIsFormOpen(false);
            setFormData({
                title: '', description: '', dueDate: new Date().toISOString().split('T')[0],
                status: 'TODO', category: 'MAINTENANCE', assignedTo: '', cropId: ''
            });
            fetchData();
        } catch (error) {
            console.error('Error saving task:', error);
            alert('Erreur lors de la sauvegarde');
        }
    };

    const updateTaskStatus = async (id: number, status: TaskStatus) => {
        try {
            await api.patch(`/tasks/${id}/status`, { status });
            setTasks(tasks.map(t => t.id === id ? { ...t, status } : t));
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const deleteTask = async (id: number) => {
        if (!confirm('Supprimer cette tâche ?')) return;
        try {
            await api.delete(`/tasks/${id}`);
            setTasks(tasks.filter(t => t.id !== id));
        } catch (error) {
            console.error('Error deleting task:', error);
        }
    };

    const renderColumn = (status: TaskStatus, title: string, icon: React.ReactNode, bgColor: string) => {
        const columnTasks = tasks.filter(t => t.status === status);

        return (
            <div className="flex-1 flex flex-col bg-[#1A1D23] rounded-2xl border border-white/5 overflow-hidden">
                <div className={`p-4 border-b border-white/5 flex items-center justify-between ${bgColor}`}>
                    <div className="flex items-center gap-2 font-bold text-white">
                        {icon}
                        {title}
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-black/20 text-sm font-medium">
                        {columnTasks.length}
                    </span>
                </div>

                <div className="p-4 flex-1 space-y-4 overflow-y-auto">
                    {columnTasks.map(task => (
                        <Card key={task.id} className="p-4 cursor-pointer hover:border-rivulis/50 transition-colors group relative">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-white">{task.title}</h4>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {status !== 'TODO' && (
                                        <button onClick={() => updateTaskStatus(task.id, 'TODO')} className="p-1 text-slate-400 hover:text-blue-400">
                                            <ListTodo size={16} />
                                        </button>
                                    )}
                                    {status !== 'IN_PROGRESS' && (
                                        <button onClick={() => updateTaskStatus(task.id, 'IN_PROGRESS')} className="p-1 text-slate-400 hover:text-orange-400">
                                            <Clock size={16} />
                                        </button>
                                    )}
                                    {status !== 'DONE' && (
                                        <button onClick={() => updateTaskStatus(task.id, 'DONE')} className="p-1 text-slate-400 hover:text-emerald-400">
                                            <CheckCircle size={16} />
                                        </button>
                                    )}
                                    <button onClick={() => deleteTask(task.id)} className="p-1 text-slate-400 hover:text-red-400">
                                        <X size={16} />
                                    </button>
                                </div>
                            </div>
                            {task.description && <p className="text-sm text-slate-400 mb-3">{task.description}</p>}
                            <div className="flex flex-wrap gap-2 text-xs">
                                <span className="px-2 py-1 rounded bg-white/5 text-slate-300">
                                    📅 {new Date(task.dueDate).toLocaleDateString()}
                                </span>
                                {task.cropName && (
                                    <span className="px-2 py-1 rounded bg-rivulis/10 text-rivulis">
                                        🌱 {task.cropName}
                                    </span>
                                )}
                                {task.assignedTo && (
                                    <span className="px-2 py-1 rounded bg-purple-500/10 text-purple-400">
                                        👤 {task.assignedTo}
                                    </span>
                                )}
                            </div>
                        </Card>
                    ))}
                    {columnTasks.length === 0 && (
                        <div className="text-center py-8 text-slate-500 text-sm">
                            Aucune tâche
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white">Planification & Tâches</h1>
                    <p className="text-slate-400 mt-1">Gérez le travail quotidien de votre exploitation</p>
                </div>
                <Button onClick={() => setIsFormOpen(true)} className="flex items-center gap-2">
                    <Plus size={20} />
                    Nouvelle Tâche
                </Button>
            </div>

            {isFormOpen && (
                <Card className="animate-slide-up border-rivulis/50">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-white">Nouvelle Tâche</h3>
                        <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-white">
                            <X size={24} />
                        </button>
                    </div>
                    <form onSubmit={handleSaveTask} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Titre"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                            />
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-slate-400 ml-1">Catégorie</label>
                                <select
                                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:border-rivulis outline-none text-white"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value as TaskCategory })}
                                >
                                    <option value="IRRIGATION" className="bg-[#1A1D23]">Irrigation</option>
                                    <option value="TREATMENT" className="bg-[#1A1D23]">Traitement Phyto</option>
                                    <option value="PLANTATION" className="bg-[#1A1D23]">Semis / Plantation</option>
                                    <option value="HARVEST" className="bg-[#1A1D23]">Récolte</option>
                                    <option value="MAINTENANCE" className="bg-[#1A1D23]">Entretien Matériel</option>
                                    <option value="OTHER" className="bg-[#1A1D23]">Autre</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Input
                                label="Date Prévue"
                                type="date"
                                value={formData.dueDate}
                                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                required
                            />
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-slate-400 ml-1">Culture (Optionnel)</label>
                                <select
                                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:border-rivulis outline-none text-white"
                                    value={formData.cropId}
                                    onChange={(e) => setFormData({ ...formData, cropId: e.target.value })}
                                >
                                    <option value="" className="bg-[#1A1D23]">Général</option>
                                    {crops.map(c => (
                                        <option key={c.id} value={c.id.toString()} className="bg-[#1A1D23]">{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <Input
                                label="Assigné à (Optionnel)"
                                placeholder="Nom de l'ouvrier"
                                value={formData.assignedTo}
                                onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                            />
                        </div>

                        <Input
                            label="Description"
                            placeholder="Détails de la tâche..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />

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
            ) : (
                <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-250px)] min-h-[500px]">
                    {renderColumn('TODO', 'À Faire', <ListTodo size={20} className="text-blue-400" />, 'bg-blue-500/10')}
                    {renderColumn('IN_PROGRESS', 'En Cours', <Clock size={20} className="text-orange-400" />, 'bg-orange-500/10')}
                    {renderColumn('DONE', 'Terminé', <CheckCircle size={20} className="text-emerald-400" />, 'bg-emerald-500/10')}
                </div>
            )}
        </div>
    );
};
