import React, { useState } from 'react';
import { Button, Input, Card } from './Common';
import api from '../api/api';
import { MapPin, X, Trash2, MousePointer2, Target } from 'lucide-react';
import { clsx } from 'clsx';
import { MapContainer, TileLayer, Polygon, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface CropFormProps {
    onSuccess: () => void;
    onCancel: () => void;
}

// Helper component to handle map clicks
const MapClickHandler: React.FC<{ onMapClick: (latlng: L.LatLng) => void }> = ({ onMapClick }) => {
    useMapEvents({
        click: (e) => {
            onMapClick(e.latlng);
        },
    });
    return null;
};

export const CropForm: React.FC<CropFormProps> = ({ onSuccess, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        variety: '',
        surfaceArea: '',
        plantingDate: '',
        expectedHarvestDate: '',
        expectedYield: '',
        marketPricePerKg: '',
        notes: '',
        photoUrl: '',
        gpsCoordinates: [] as [number, number][]
    });
    const [loading, setLoading] = useState(false);
    const [isCapturing, setIsCapturing] = useState(false);
    const mapMode = 'draw';

    const handleMapClick = (latlng: L.LatLng) => {
        if (mapMode !== 'draw') return;
        setFormData(prev => ({
            ...prev,
            gpsCoordinates: [...prev.gpsCoordinates, [latlng.lat, latlng.lng]]
        }));
    };

    const captureLocation = () => {
        setIsCapturing(true);
        if (!navigator.geolocation) {
            alert("La géolocalisation n'est pas supportée par votre navigateur");
            setIsCapturing(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const newCoord: [number, number] = [position.coords.latitude, position.coords.longitude];
                setFormData(prev => ({
                    ...prev,
                    gpsCoordinates: [...prev.gpsCoordinates, newCoord]
                }));
                setIsCapturing(false);
            },
            (error) => {
                console.error(error);
                alert("Erreur de capture GPS. Vérifiez les permissions.");
                setIsCapturing(false);
            }
        );
    };

    const clearCoordinates = () => {
        if (window.confirm('Effacer tous les points capturés ?')) {
            setFormData(prev => ({ ...prev, gpsCoordinates: [] }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/crops', {
                ...formData,
                surfaceArea: parseFloat(formData.surfaceArea),
                plantingDate: formData.plantingDate || null,
                expectedHarvestDate: formData.expectedHarvestDate || null,
                expectedYield: formData.expectedYield ? parseFloat(formData.expectedYield) : null,
                marketPricePerKg: formData.marketPricePerKg ? parseFloat(formData.marketPricePerKg) : null,
                gpsCoordinates: formData.gpsCoordinates.length > 0 ? formData.gpsCoordinates : null,
            });
            onSuccess();
        } catch (err: any) {
            console.error(err);
            const detail = err.response?.data?.message || err.response?.data?.error || err.message;
            const validation = err.response?.data?.validationErrors ? JSON.stringify(err.response.data.validationErrors) : '';
            alert(`Erreur lors de la création de la culture: ${detail} ${validation}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="animate-slide-up border-none shadow-none p-0 bg-transparent">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Nom de la culture"
                        placeholder="Ex: Blé tendre"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                    <Input
                        label="Variété"
                        placeholder="Ex: Apache"
                        value={formData.variety}
                        onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Surface (Ha)"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={formData.surfaceArea}
                        onChange={(e) => setFormData({ ...formData, surfaceArea: e.target.value })}
                        required
                    />
                    <Input
                        label="Rendement attendu (Kg)"
                        type="number"
                        placeholder="0"
                        value={formData.expectedYield}
                        onChange={(e) => setFormData({ ...formData, expectedYield: e.target.value })}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Date de plantation"
                        type="date"
                        value={formData.plantingDate}
                        onChange={(e) => setFormData({ ...formData, plantingDate: e.target.value })}
                    />
                    <Input
                        label="Date récolte prévue"
                        type="date"
                        value={formData.expectedHarvestDate}
                        onChange={(e) => setFormData({ ...formData, expectedHarvestDate: e.target.value })}
                    />
                </div>

                <div className="space-y-4 p-5 bg-white/[0.03] border border-white/5 rounded-3xl">
                    <div className="flex items-center justify-between mb-2">
                        <div>
                            <h4 className="text-sm font-black text-white tracking-tight flex items-center gap-2">
                                <Target size={16} className="text-[#00DDAA]" />
                                Délimitation de la Parcelle
                            </h4>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Cliquez sur la carte ou utilisez votre GPS</p>
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={captureLocation}
                                disabled={isCapturing}
                                className={clsx(
                                    "h-9 px-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border flex items-center gap-2",
                                    isCapturing
                                        ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                        : "bg-white/5 text-white/70 border-white/10 hover:bg-white/10 hover:text-white"
                                )}
                                title="Utiliser ma position GPS actuelle"
                            >
                                <MapPin size={12} className={isCapturing ? "animate-pulse" : ""} />
                                {isCapturing ? "GPS..." : "GPS"}
                            </button>
                            <button
                                type="button"
                                onClick={clearCoordinates}
                                className="h-9 px-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white"
                                title="Effacer tout le tracé"
                            >
                                <Trash2 size={12} />
                                Effacer
                            </button>
                        </div>
                    </div>

                    {/* Interactive Map */}
                    <div className="h-64 w-full rounded-2xl overflow-hidden border border-white/5 relative group">
                        <MapContainer
                            center={[30.427, -9.553]}
                            zoom={15}
                            className="h-full w-full z-10"
                            scrollWheelZoom={false}
                        >
                            <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
                            <MapClickHandler onMapClick={handleMapClick} />

                            {formData.gpsCoordinates.length > 0 && (
                                <>
                                    <Polygon
                                        positions={formData.gpsCoordinates}
                                        pathOptions={{ fillColor: '#00DDAA', fillOpacity: 0.4, color: '#00DDAA', weight: 2 }}
                                    />
                                    {formData.gpsCoordinates.map((coord, idx) => (
                                        <Marker key={idx} position={coord} />
                                    ))}
                                </>
                            )}
                        </MapContainer>
                        <div className="absolute top-3 right-3 z-[400] bg-black/60 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10">
                            <p className="text-[10px] font-black text-[#00DDAA] uppercase tracking-widest flex items-center gap-2">
                                <MousePointer2 size={12} />
                                Cliquez pour dessiner
                            </p>
                        </div>
                    </div>

                    {/* Coordinates List Preview */}
                    <div className="flex flex-wrap gap-2 mt-4">
                        {formData.gpsCoordinates.length === 0 ? (
                            <div className="w-full py-4 text-center border-2 border-dashed border-white/5 rounded-2xl">
                                <p className="text-[11px] text-slate-600 font-bold uppercase tracking-widest">Aucun point défini</p>
                            </div>
                        ) : (
                            formData.gpsCoordinates.map((_, idx) => (
                                <div key={idx} className="flex items-center gap-2 bg-white/5 border border-white/5 px-3 py-2 rounded-xl text-[10px] font-bold text-slate-400">
                                    <span className="text-[#00DDAA]">P{idx + 1}</span>
                                    <button
                                        type="button"
                                        onClick={() => setFormData(prev => ({
                                            ...prev,
                                            gpsCoordinates: prev.gpsCoordinates.filter((_, i) => i !== idx)
                                        }))}
                                        className="text-slate-600 hover:text-red-400 transition-colors"
                                    >
                                        <X size={12} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Notes & Observations</label>
                    <textarea
                        className="w-full px-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:ring-2 focus:ring-[#00DDAA]/20 focus:border-[#00DDAA] h-24 transition-all"
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Informations complémentaires sur la parcelle..."
                    />
                </div>

                <div className="flex gap-4 pt-4">
                    <Button type="button" variant="secondary" className="flex-1" onClick={onCancel}>Annuler</Button>
                    <Button type="submit" className="flex-1" isLoading={loading}>Enregistrer la culture</Button>
                </div>
            </form>
        </Card>
    );
};
