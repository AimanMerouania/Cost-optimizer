import React, { useState, useEffect } from 'react';
import { Card } from '../components/Common';
import api from '../api/api';
import { History, User, Clock, Search, ListFilter } from 'lucide-react';

interface AuditLog {
    id: number;
    action: string;
    entityName: string;
    entityId: number;
    description: string;
    username: string;
    timestamp: string;
}

const AuditLogPage: React.FC = () => {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        try {
            const res = await api.get('/audit');
            const data = res.data;
            setLogs(Array.isArray(data) ? data : (data?.content || []));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const getActionColor = (action: string) => {
        switch (action) {
            case 'CREATE': return 'text-green-500 bg-green-500/10';
            case 'UPDATE': return 'text-blue-500 bg-blue-500/10';
            case 'DELETE': return 'text-red-500 bg-red-500/10';
            default: return 'text-slate-500 bg-slate-500/10';
        }
    };

    if (loading) return <div>Chargement...</div>;

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-white tracking-tight">Journal d'audit</h2>
                    <p className="text-slate-400 mt-1">Traçabilité complète des actions effectuées sur l'application.</p>
                </div>
                <div className="flex gap-4">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-[#00DDAA] transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Rechercher une action..."
                            className="bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white outline-none focus:border-[#00DDAA] transition-all"
                        />
                    </div>
                    <button className="p-2.5 bg-white/5 rounded-xl border border-white/10 text-slate-400 hover:text-white transition-all">
                        <ListFilter size={20} />
                    </button>
                </div>
            </div>

            <Card className="p-0 overflow-hidden border-white/5">
                <table className="w-full text-left">
                    <thead className="bg-white/2 border-b border-white/5">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Action</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Description</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Utilisateur</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Heure</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {logs.map((log) => (
                            <tr key={log.id} className="hover:bg-white/2 transition-colors group">
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${getActionColor(log.action)}`}>
                                        {log.action}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="text-sm text-white font-medium">{log.description}</p>
                                    <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-widest">{log.entityName} #{log.entityId}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                                            <User size={14} className="text-[#00DDAA]" />
                                        </div>
                                        <span className="text-sm text-slate-300 font-bold">{log.username || 'Système'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <Clock size={14} />
                                        <span className="text-sm">{new Date(log.timestamp).toLocaleString('fr-FR')}</span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {logs.length === 0 && (
                    <div className="p-20 text-center">
                        <History size={48} className="text-slate-700 mx-auto mb-4" />
                        <p className="text-slate-500 font-medium">Aucun log d'audit trouvé.</p>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default AuditLogPage;
