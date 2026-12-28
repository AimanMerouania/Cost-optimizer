import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, Polyline, Marker, Popup, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Map as MapIcon,
    Droplets,
    Sprout,
    TrendingUp,
    Maximize2,
    MousePointer2,
    Activity,
    Info,
    X,
    MapPin,
    ArrowRight
} from 'lucide-react';
import { Card } from '../components/Common';
import { PageSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { clsx } from 'clsx';
import api from '../api/api';
import type { Crop } from '../types';

// Fix Leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Types for the map
interface PlotData {
    id: number;
    cropId: number;
    name: string;
    variety: string;
    coordinates: [number, number][];
    healthScore: number;
    moisture: number;
    color: string;
    status: string;
}

// Component to fit map bounds to all plots
const FitBounds: React.FC<{ plots: PlotData[] }> = ({ plots }) => {
    const map = useMap();
    useEffect(() => {
        if (plots.length === 0) return;
        const allCoords = plots.flatMap(p => p.coordinates);
        if (allCoords.length === 0) return;
        const bounds = L.latLngBounds(allCoords);
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 17 });
    }, [plots, map]);
    return null;
};

const CROP_COLORS = ['#00DDAA', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#10b981', '#f97316'];

const FarmMapPage: React.FC = () => {
    const [crops, setCrops] = useState<Crop[]>([]);
    const [selectedPlot, setSelectedPlot] = useState<PlotData | null>(null);
    const [viewMode, setViewMode] = useState<'standard' | 'sat' | 'health' | 'water'>('standard');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/crops');
                const rawData = res.data;
                const cropsArray = Array.isArray(rawData) ? rawData :
                    (rawData && Array.isArray(rawData.content)) ? rawData.content : [];
                setCrops(cropsArray);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Only show real crops that have GPS coordinates
    const displayPlots: PlotData[] = crops
        .filter(c => c.gpsCoordinates && c.gpsCoordinates.length >= 1)
        .map((c, idx) => ({
            id: c.id,
            cropId: c.id,
            name: c.name,
            variety: c.variety,
            coordinates: c.gpsCoordinates!,
            healthScore: 85,
            moisture: 60,
            color: CROP_COLORS[idx % CROP_COLORS.length],
            status: c.status
        }));

    const cropsWithoutGps = crops.filter(c => !c.gpsCoordinates || c.gpsCoordinates.length === 0);

    const getHealthColor = (score: number) => {
        if (score > 85) return '#00DDAA';
        if (score > 60) return '#f59e0b';
        return '#ef4444';
    };

    const getModeTile = () => {
        switch (viewMode) {
            case 'sat':
                return "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
            case 'health':
            case 'water':
            case 'standard':
            default:
                return "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
        }
    };

    if (loading) {
        return <PageSkeleton />;
    }

    return (
        <div className="flex flex-col h-[calc(100vh-120px)] animate-fade-in overflow-hidden">
            {/* Header Control Panel */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 shrink-0">
                <div>
                    <h2 className="text-3xl font-black text-white tracking-tighter flex items-center gap-3">
                        <MapIcon className="text-[#00DDAA]" size={32} />
                        Vue Géospatiale
                    </h2>
                    <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">
                        {displayPlots.length} parcelle{displayPlots.length !== 1 ? 's' : ''} délimitée{displayPlots.length !== 1 ? 's' : ''} sur la carte
                    </p>
                </div>

                <div className="flex bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-1 shrink-0 overflow-x-auto max-w-full">
                    {[
                        { id: 'standard', label: 'Plan', icon: MapIcon },
                        { id: 'sat', label: 'Satellite', icon: Maximize2 },
                        { id: 'health', label: 'Vigueur (NDVI)', icon: Sprout },
                        { id: 'water', label: 'Stress Hydrique', icon: Droplets },
                    ].map((mode) => (
                        <button
                            key={mode.id}
                            onClick={() => setViewMode(mode.id as any)}
                            className={clsx(
                                "flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                                viewMode === mode.id
                                    ? "bg-[#00DDAA] text-[#0B0E14] shadow-lg shadow-[#00DDAA]/20"
                                    : "text-slate-400 hover:text-white"
                            )}
                        >
                            <mode.icon size={14} />
                            {mode.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 flex flex-col md:flex-row gap-6 min-h-0">
                {/* Main Map Area */}
                <div className="flex-1 relative rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl min-h-[400px]">
                    {displayPlots.length === 0 ? (
                        /* Empty state – no GPS data */
                        <div className="absolute inset-0 flex items-center justify-center bg-[#0B0E14] z-20">
                            <EmptyState
                                icon={MapPin}
                                title="Aucune parcelle délimitée"
                                message="Pour voir vos cultures sur la carte, dessinez leur délimitation GPS lors de la création ou modification d'une culture."
                                action={
                                    <a
                                        href="/crops"
                                        className="inline-flex items-center gap-2 px-8 bg-[#00DDAA] text-[#0B0E14] font-black uppercase tracking-widest text-xs h-12 rounded-xl hover:bg-[#00DDAA]/90 transition-all shadow-lg shadow-[#00DDAA]/20"
                                    >
                                        <Sprout size={16} />
                                        Aller aux Cultures
                                        <ArrowRight size={16} />
                                    </a>
                                }
                            />
                        </div>
                    ) : null}

                    <MapContainer
                        center={[30.427, -9.553]}
                        zoom={14}
                        className="h-full w-full z-10"
                        zoomControl={false}
                    >
                        {/* La mention de la source est obligatoire pour utiliser ces fonds de carte */}
                        <TileLayer
                            key={getModeTile()}
                            url={getModeTile()}
                            attribution={viewMode === 'sat'
                                ? 'Images &copy; Esri'
                                : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}
                        />
                        <ZoomControl position="bottomright" />

                        {/* Auto-fit to real plots */}
                        {displayPlots.length > 0 && <FitBounds plots={displayPlots} />}

                        {displayPlots.map((plot) => {
                            const fillColor = viewMode === 'health' ? getHealthColor(plot.healthScore) :
                                viewMode === 'water' ? (plot.moisture > 50 ? '#3b82f6' : '#ef4444') :
                                    plot.color;

                            const commonOptions = {
                                fillColor,
                                fillOpacity: 0.5,
                                color: fillColor,
                                weight: selectedPlot?.id === plot.id ? 3 : 2,
                                dashArray: selectedPlot?.id === plot.id ? '' : undefined
                            };

                            const eventHandlers = {
                                click: () => setSelectedPlot(plot),
                                mouseover: (e: any) => {
                                    e.target.setStyle({ fillOpacity: 0.75 });
                                },
                                mouseout: (e: any) => {
                                    e.target.setStyle({ fillOpacity: 0.5 });
                                }
                            };

                            const popupContent = (
                                <Popup className="premium-popup">
                                    <div className="p-2 min-w-[150px]">
                                        <p className="text-xs font-black uppercase text-slate-500 mb-1">{plot.name}</p>
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: plot.color }} />
                                            <p className="text-sm font-bold text-white">{plot.status}</p>
                                        </div>
                                    </div>
                                </Popup>
                            );

                            if (plot.coordinates.length >= 3) {
                                return (
                                    <Polygon
                                        key={plot.id}
                                        positions={plot.coordinates}
                                        pathOptions={commonOptions}
                                        eventHandlers={eventHandlers}
                                    >
                                        {popupContent}
                                    </Polygon>
                                );
                            } else if (plot.coordinates.length === 2) {
                                return (
                                    <Polyline
                                        key={plot.id}
                                        positions={plot.coordinates}
                                        pathOptions={commonOptions}
                                        eventHandlers={eventHandlers}
                                    >
                                        {popupContent}
                                    </Polyline>
                                );
                            } else if (plot.coordinates.length === 1) {
                                return (
                                    <Marker
                                        key={plot.id}
                                        position={plot.coordinates[0]}
                                        eventHandlers={{ click: () => setSelectedPlot(plot) }}
                                    >
                                        {popupContent}
                                    </Marker>
                                );
                            }
                            return null;
                        })}
                    </MapContainer>

                    {/* Floating Map Legend */}
                    {displayPlots.length > 0 && (
                        <div className="absolute bottom-6 left-6 z-[1000] p-5 bg-[#0B0E14]/80 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl">
                            <div className="space-y-4">
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-white/5 pb-2 mb-3">
                                    Indicateur {viewMode === 'health' ? 'NDVI' : viewMode === 'water' ? 'Hydrique' : 'Parcelles'}
                                </p>
                                {viewMode === 'health' ? (
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full bg-[#00DDAA]" />
                                            <span className="text-xs font-bold text-white">Vigueur Excellente</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full bg-[#f59e0b]" />
                                            <span className="text-xs font-bold text-white">Stress Modéré</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full bg-[#ef4444]" />
                                            <span className="text-xs font-bold text-white">Alerte Santé</span>
                                        </div>
                                    </div>
                                ) : viewMode === 'water' ? (
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full bg-blue-500" />
                                            <span className="text-xs font-bold text-white">Irrigation Optimale</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full bg-[#ef4444]" />
                                            <span className="text-xs font-bold text-white">Besoin d'eau critique</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {displayPlots.map(plot => (
                                            <div key={plot.id} className="flex items-center gap-3">
                                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: plot.color }} />
                                                <span className="text-xs font-bold text-white truncate max-w-[120px]">{plot.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar Detail Panel */}
                <div className="w-full md:w-96 flex flex-col gap-6 overflow-hidden min-h-0 shrink-0">
                    <AnimatePresence mode="wait">
                        {selectedPlot ? (
                            <motion.div
                                key={selectedPlot.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="flex-1 flex flex-col gap-6 overflow-hidden min-h-0"
                            >
                                <Card className="flex-1 bg-[#1A1D23]/80 border-white/5 p-8 flex flex-col relative overflow-hidden overflow-y-auto">
                                    <div className="absolute top-0 right-0 p-8 opacity-5">
                                        <Sprout size={120} />
                                    </div>

                                    <div className="relative z-10 space-y-8">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center justify-between">
                                                <span
                                                    className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border"
                                                    style={{ color: selectedPlot.color, backgroundColor: selectedPlot.color + '18', borderColor: selectedPlot.color + '40' }}
                                                >
                                                    ID: #{selectedPlot.id}
                                                </span>
                                                <button onClick={() => setSelectedPlot(null)} className="text-slate-500 hover:text-white transition-colors">
                                                    <X size={20} />
                                                </button>
                                            </div>
                                            <h3 className="text-2xl font-black text-white tracking-tighter leading-tight mt-2">{selectedPlot.name}</h3>
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{selectedPlot.variety}</p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-1">
                                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Points GPS</p>
                                                <p className="text-xl font-black text-[#00DDAA]">
                                                    {selectedPlot.coordinates.length}
                                                </p>
                                            </div>
                                            <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-1">
                                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Statut</p>
                                                <p className="text-sm font-black text-blue-400">{selectedPlot.status}</p>
                                            </div>
                                        </div>

                                        {/* GPS Coordinates list */}
                                        <div className="space-y-2">
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Coordonnées GPS</p>
                                            <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                                                {selectedPlot.coordinates.map((coord, idx) => (
                                                    <div key={idx} className="flex items-center gap-2 text-[10px] font-bold text-slate-400 bg-white/5 px-3 py-2 rounded-xl border border-white/5">
                                                        <span style={{ color: selectedPlot.color }}>P{idx + 1}:</span>
                                                        <span>{coord[0].toFixed(5)}, {coord[1].toFixed(5)}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <a
                                        href="/crops"
                                        className="btn-rivulis w-full h-14 rounded-2xl group mt-8 shrink-0 flex items-center justify-center gap-2"
                                    >
                                        <span className="uppercase tracking-widest text-[10px] font-black">Voir Détails Culture</span>
                                        <TrendingUp size={16} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                    </a>
                                </Card>
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex-1 flex flex-col gap-6"
                            >
                                <Card className="flex-1 bg-white/[0.02] border-white/5 border-dashed border-2 flex flex-col items-center justify-center p-12 text-center">
                                    <div className="w-20 h-20 bg-white/5 rounded-[2rem] flex items-center justify-center mb-6 border border-white/5">
                                        <MousePointer2 className="text-slate-600" size={32} />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2">Sélectionnez une parcelle</h3>
                                    <p className="text-slate-500 text-sm leading-relaxed max-w-[200px] mx-auto">
                                        Cliquez sur une zone colorée de la carte pour afficher ses indicateurs.
                                    </p>
                                </Card>

                                {/* Cultures sans GPS */}
                                {cropsWithoutGps.length > 0 && (
                                    <Card className="p-6 bg-amber-500/5 border-amber-500/10 relative overflow-hidden shrink-0">
                                        <Activity className="absolute -bottom-4 -right-4 text-amber-500/10" size={100} />
                                        <h4 className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                            <Info size={12} />
                                            Cultures sans localisation GPS ({cropsWithoutGps.length})
                                        </h4>
                                        <div className="space-y-1 relative z-10">
                                            {cropsWithoutGps.slice(0, 4).map(c => (
                                                <p key={c.id} className="text-[11px] font-medium text-slate-400 flex items-center gap-2">
                                                    <MapPin size={10} className="text-amber-500/50 shrink-0" />
                                                    {c.name}
                                                </p>
                                            ))}
                                            {cropsWithoutGps.length > 4 && (
                                                <p className="text-[10px] text-slate-600 font-bold">+{cropsWithoutGps.length - 4} autres...</p>
                                            )}
                                        </div>
                                        <a
                                            href="/crops"
                                            className="mt-4 flex items-center gap-1 text-[10px] font-black text-amber-400 uppercase tracking-widest hover:text-amber-300 transition-colors relative z-10"
                                        >
                                            Ajouter leur délimitation <ArrowRight size={12} />
                                        </a>
                                    </Card>
                                )}

                                {displayPlots.length === 0 && cropsWithoutGps.length === 0 && (
                                    <Card className="p-6 bg-[#00DDAA]/5 border-[#00DDAA]/10 relative overflow-hidden group shrink-0">
                                        <Activity className="absolute -bottom-4 -right-4 text-[#00DDAA]/10 group-hover:scale-110 transition-transform" size={100} />
                                        <h4 className="text-[10px] font-black text-[#00DDAA] uppercase tracking-widest mb-3 flex items-center gap-2">
                                            <Info size={12} />
                                            Information domaine
                                        </h4>
                                        <p className="text-[11px] font-medium text-slate-400 leading-relaxed relative z-10">
                                            Aucune culture trouvée. Commencez par ajouter vos cultures depuis la page Cultures.
                                        </p>
                                    </Card>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default FarmMapPage;
