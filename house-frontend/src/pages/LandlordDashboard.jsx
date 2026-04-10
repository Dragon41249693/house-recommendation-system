import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Home, Plus, TrendingUp, Clock, CheckCircle, XCircle,
    Eye, Edit, Trash2, MapPin, DollarSign, Bed, Bath, Download,
    ShieldCheck, AlertCircle, Bell, FileText, Upload as UploadIcon, Shield,
    ArrowRight, Sparkles, PieChart, Users, User, Star, MessageSquare,
    ChevronRight, Info, Search, Heart, Camera, Move, Phone, Layers, BarChart3,
    LayoutDashboard, MessageCircle, X
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import LandlordSidebar from '../components/LandlordSidebar';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const LocationMarker = ({ position, setPosition }) => {
    useMapEvents({
        click(e) {
            setPosition(e.latlng);
        },
    });

    return position === null ? null : (
        <Marker position={position} />
    );
};

const StatCard = ({ icon: Icon, label, value, subtext, status, color = "teal" }) => {
    const colors = {
        teal: 'from-[#0d9488] to-[#2dd4bf] shadow-[#0d9488]/20',
        blue: 'from-blue-500 to-cyan-400 shadow-blue-500/20',
        amber: 'from-amber-500 to-orange-400 shadow-amber-500/20',
        emerald: 'from-emerald-500 to-teal-400 shadow-emerald-500/20',
        red: 'from-red-500 to-rose-400 shadow-red-500/20',
    };

    return (
        <motion.div
            whileHover={{ y: -8, boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)" }}
            className="bg-[#1c1917]/40 backdrop-blur-xl rounded-[2.5rem] p-7 border border-white/5 shadow-2xl relative overflow-hidden group"
        >
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${colors[color]} opacity-[0.05] rounded-bl-full group-hover:scale-150 transition-transform duration-700`} />
            <div className="flex items-start justify-between mb-6 relative z-10">
                <div className={`p-4 rounded-2xl bg-gradient-to-br ${colors[color]} shadow-lg`}>
                    <Icon className="text-white" size={24} strokeWidth={2.5} />
                </div>
                {subtext && (
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-[#1c1917] rounded-full border border-white/5 text-[9px] font-black text-stone-500 uppercase tracking-widest">
                        <TrendingUp size={10} className="text-[#2dd4bf]" />
                        {subtext}
                    </div>
                )}
            </div>
            <p className="text-[10px] font-black text-stone-500 uppercase tracking-[0.2em] mb-1 relative z-10">{label}</p>
            <h3 className="text-4xl font-black text-white tracking-tighter relative z-10">{value}</h3>
        </motion.div>
    );
};

const StatusBadge = ({ status }) => {
    const styles = {
        pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        approved: 'bg-[#0d9488]/10 text-[#2dd4bf] border-[#0d9488]/20',
        rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
        active: 'bg-[#0d9488]/10 text-[#2dd4bf] border-[#0d9488]/20',
        rented: 'bg-blue-500/10 text-blue-400 border-blue-500/20'
    };

    const icons = {
        pending: Clock,
        approved: CheckCircle,
        rejected: XCircle,
        active: CheckCircle,
        rented: FileText
    };

    const Icon = icons[status] || Clock;

    return (
        <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border backdrop-blur-md ${styles[status] || styles.pending}`}>
            <Icon size={12} strokeWidth={3} />
            {status}
        </span>
    );
};

// --- Sub-Views (Extracted for Performance) ---

const AnalyticsView = () => (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="space-y-12">
        <div>
            <h1 className="text-5xl font-black text-white tracking-tighter">Market Intelligence</h1>
            <p className="text-stone-500 font-bold uppercase tracking-widest text-[11px] mt-1">Deep dive into conversion & reach</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-[#1c1917] backdrop-blur-xl rounded-[2.5rem] p-10 border border-white/5 shadow-2xl h-[400px] flex flex-col">
                <div className="flex justify-between items-start mb-10">
                    <div>
                        <h4 className="text-lg font-black text-white">Visibility Trend</h4>
                        <p className="text-xs text-stone-500">Total Listing Views per week</p>
                    </div>
                    <div className="flex gap-2">
                        {['7D', '1M', '1Y'].map(t => <button key={t} className={`px-4 py-2 rounded-xl text-[10px] font-black ${t === '1M' ? 'bg-[#0d9488] text-white shadow-lg' : 'bg-[#1c1917] text-stone-500 hover:bg-white/10'}`}>{t}</button>)}
                    </div>
                </div>
                <div className="flex-1 flex items-end gap-3 pb-4">
                    {[40, 65, 45, 90, 100, 80, 120].map((h, i) => (
                        <motion.div
                            key={i}
                            initial={{ height: 0 }}
                            animate={{ height: `${h}%` }}
                            transition={{ delay: i * 0.1, duration: 1 }}
                            className="flex-1 bg-gradient-to-t from-[#0d9488] to-[#2dd4bf] rounded-t-xl relative group"
                        >
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#0a0a0a] text-white text-[9px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity border border-white/10">
                                {Math.floor(h * 12)}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            <div className="bg-[#0a0a0a] rounded-[2.5rem] p-10 text-white relative overflow-hidden flex flex-col border border-white/5 shadow-2xl">
                <h4 className="text-lg font-black italic tracking-tighter mb-8 text-[#2dd4bf]">Conversion Funnel</h4>
                <div className="space-y-8 flex-1 flex flex-col justify-center">
                    {[
                        { label: 'Search Appears', val: '2.4k', perc: 100 },
                        { label: 'Card Click-thru', val: '840', perc: 45 },
                        { label: 'Inquiries', val: '23', perc: 12 }
                    ].map((s, i) => (
                        <div key={i} className="space-y-2">
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest opacity-60">
                                <span>{s.label}</span>
                                <span>{s.val}</span>
                            </div>
                            <div className="h-4 bg-[#1c1917] rounded-full overflow-hidden border border-white/5">
                                <motion.div initial={{ width: 0 }} animate={{ width: `${s.perc}%` }} transition={{ delay: 0.5 + i * 0.2 }} className="h-full bg-gradient-to-r from-[#0d9488] to-[#2dd4bf]" />
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-8 pt-8 border-t border-white/5">
                    <p className="text-[10px] font-black text-[#0d9488] uppercase tracking-widest mb-2 flex items-center gap-2">
                        <Sparkles size={12} /> Optimization Tip
                    </p>
                    <p className="text-[11px] text-white/50 leading-relaxed font-medium">Better photography increases card clicks by <span className="text-white font-bold">35%</span>.</p>
                </div>
            </div>
        </div>
    </motion.div>
);

const ListingsView = ({ listings, setActiveTab, handleDelete }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8">
        <div className="flex justify-between items-center">
            <div>
                <h1 className="text-5xl font-black text-white tracking-tighter">My Portfolio</h1>
                <p className="text-stone-500 font-bold uppercase tracking-widest text-[11px] mt-1">{listings.length} Active assets</p>
            </div>
            <button onClick={() => setActiveTab('add')} className="p-5 bg-[#0d9488] text-white rounded-[2rem] shadow-xl shadow-[#0d9488]/20 hover:scale-105 transition-all">
                <Plus size={24} strokeWidth={3} />
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {listings.map((l, i) => (
                <motion.div
                    key={l.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-[#1c1917] backdrop-blur-xl rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden group hover:border-white/10 transition-all duration-500"
                >
                    <div className="relative h-64 overflow-hidden">
                        <img src={l.image_url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c'} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                        <div className="absolute top-6 left-6">
                            <StatusBadge status={l.status === 'approved' ? 'active' : l.status} />
                        </div>
                        <div className="absolute bottom-6 right-6">
                            <div className="bg-[#8B5FBF] px-4 py-2 rounded-xl text-[10px] font-black text-white uppercase border border-white/10">
                                KES {l.price?.toLocaleString()} /mo
                            </div>
                        </div>
                    </div>
                    <div className="p-8">
                        <h3 className="text-xl font-black text-white mb-2 truncate">Unit #{l.house_id || '00' + i}</h3>
                        <div className="flex items-center gap-2 text-stone-500 mb-6">
                            <MapPin size={14} />
                            <span className="text-[10px] font-black uppercase tracking-widest">ZIP {l.zipcode}</span>
                        </div>
                        <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/5">
                            <div className="text-center">
                                <p className="text-[9px] font-black text-stone-600 uppercase tracking-widest leading-none mb-1">Views</p>
                                <p className="text-white font-bold text-sm">{(l.views || 120 + i * 15).toLocaleString()}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[9px] font-black text-stone-600 uppercase tracking-widest leading-none mb-1">Saves</p>
                                <p className="text-white font-bold text-sm">{l.saves || 8 + i}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[9px] font-black text-stone-600 uppercase tracking-widest leading-none mb-1">Leads</p>
                                <p className="text-[#0d9488] font-bold text-sm">{l.leads || 3 + i}</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                             <button className="flex-1 py-3 bg-[#0d9488] text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-[#0f766e] transition-colors">Edit</button>
                             <button className="flex-1 py-3 bg-[#1c1917] text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-white/10 transition-colors">Pause</button>
                             <button className="flex-1 py-3 bg-transparent text-white border border-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-[#1c1917] transition-all">Rent</button>
                             <button onClick={() => handleDelete(l.id)} className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"><Trash2 size={16} /></button>
                        </div>

                        {/* Admin Advice - Actionable Feedback */}
                        {l.admin_advice && (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="mt-6 p-5 bg-amber-500/10 rounded-[1.5rem] border border-amber-500/20 relative overflow-hidden group/advice"
                            >
                                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover/advice:opacity-20 transition-all">
                                    <MessageSquare size={24} className="text-amber-500" />
                                </div>
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-5 h-5 rounded bg-amber-500 flex items-center justify-center text-white">
                                        <Info size={10} strokeWidth={3} />
                                    </div>
                                    <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest leading-none">Admin Action Required</span>
                                </div>
                                <p className="text-[11px] text-stone-500 font-medium leading-relaxed italic">
                                    "{l.admin_advice}"
                                </p>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            ))}
        </div>
    </motion.div>
);

const MapClickHandler = ({ setUploadData }) => {
    useMapEvents({
        click(e) {
            setUploadData(prev => ({ ...prev, latitude: e.latlng.lat, longitude: e.latlng.lng }));
        },
    });
    return null;
};

const AddPropertyView = ({ 
    uploadStep, setUploadStep, uploadData, setUploadData, 
    validationResults, setValidationResults, validatingSlots, 
    handleImageSelect, handleUploadSubmit, aiStatus 
}) => {
    const steps = [
        { id: 1, label: "Identity", icon: Home },
        { id: 2, label: "Specs", icon: Layers },
        { id: 3, label: "Neural Audit", icon: Camera },
        { id: 4, label: "Amnesty", icon: ShieldCheck },
    ];

    const getMapIcon = () => {
        return new L.Icon({
            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        });
    };

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="max-w-4xl">
            <div className="mb-12">
                <h1 className="text-4xl font-black text-white tracking-tighter mb-4 italic uppercase">Create New Listing</h1>
                <div className="flex items-center gap-6 overflow-x-auto pb-4 no-scrollbar">
                    {steps.map((s, i) => (
                        <React.Fragment key={s.id}>
                            <div className={`flex items-center gap-4 transition-all duration-500 shrink-0 ${uploadStep >= s.id ? 'opacity-100' : 'opacity-30'}`}>
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-colors ${uploadStep >= s.id ? 'bg-[#0d9488] text-white' : 'bg-[#1c1917] text-stone-500'}`}>
                                    <s.icon size={18} strokeWidth={2.5} />
                                </div>
                                <span className="font-black text-[11px] uppercase tracking-widest text-white">{s.label}</span>
                            </div>
                            {i < steps.length - 1 && <div className="h-[2px] w-8 bg-[#1c1917] shrink-0" />}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            <div className="bg-[#1c1917] backdrop-blur-xl rounded-[3rem] p-12 border border-white/5 shadow-2xl relative overflow-hidden">
                {uploadStep === 1 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                        <div className="grid md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest ml-1">Property Title</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Skyline Mansion"
                                    className="w-full px-6 py-5 bg-[#1c1917] rounded-2xl border border-white/5 focus:ring-4 focus:ring-[#0d9488]/20 font-bold transition-all text-white outline-none"
                                    value={uploadData.title}
                                    onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest ml-1">Market Price (KES)</label>
                                <div className="relative group">
                                    <span className="absolute left-5 top-1/2 -translate-y-1/2 text-[#0d9488] font-black text-xs">KSh</span>
                                    <input
                                        type="number"
                                        placeholder="150000"
                                        className="w-full pl-12 pr-6 py-5 bg-[#1c1917] rounded-2xl border border-white/5 focus:ring-4 focus:ring-[#0d9488]/20 font-black transition-all text-white outline-none"
                                        value={uploadData.price}
                                        onChange={(e) => setUploadData({ ...uploadData, price: e.target.value })}
                                    />
                                </div>
                                <p className="text-[9px] text-[#0d9488] font-black uppercase tracking-widest mt-2 flex items-center gap-2">
                                    <Sparkles size={10} /> AI Recommendation: KES 115,000 - 130,000
                                </p>
                            </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest ml-1">Contact Phone</label>
                                <div className="relative">
                                    <Phone className="absolute left-5 top-1/2 -translate-y-1/2 text-stone-500" size={18} />
                                    <input
                                        type="text"
                                        placeholder="+254 700 000000"
                                        className="w-full pl-12 pr-6 py-5 bg-[#1c1917] rounded-2xl border border-white/5 focus:ring-4 focus:ring-[#0d9488]/20 font-bold transition-all text-white outline-none"
                                        value={uploadData.landlord_phone}
                                        onChange={(e) => setUploadData({ ...uploadData, landlord_phone: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest ml-1">Nearby Landmarks & Map Location</label>
                            <textarea
                                rows="3"
                                className="w-full px-6 py-5 bg-[#1c1917] rounded-2xl border border-white/5 focus:ring-4 focus:ring-[#0d9488]/20 font-medium transition-all text-white outline-none"
                                placeholder="E.g. 5 mins walk to National Hospital, adjacent to City Park School..."
                                value={uploadData.description}
                                onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                            ></textarea>
                            
                            {/* Map Integration */}
                            <div className="mt-4 h-[250px] rounded-[2rem] border-4 border-white shadow-2xl relative overflow-hidden group z-0">
                                <div className="absolute top-4 left-4 z-10 bg-[#0a0a0a]/90 backdrop-blur px-4 py-2 rounded-xl border border-white/5 shadow-xl">
                                    <p className="text-[10px] font-black text-white uppercase tracking-tighter italic">Pin precision location</p>
                                </div>
                                <MapContainer center={[-1.286389, 36.817223]} zoom={13} style={{ height: '100%', width: '100%' }}>
                                    <TileLayer
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    />
                                    <Marker 
                                        position={[uploadData.latitude || -1.286389, uploadData.longitude || 36.817223]} 
                                        eventHandlers={{
                                            click: (e) => {
                                                setUploadData(prev => ({ ...prev, latitude: e.latlng.lat, longitude: e.latlng.lng }));
                                            }
                                        }}
                                        draggable={true}
                                    />
                                    <MapClickHandler setUploadData={setUploadData} />
                                </MapContainer>
                            </div>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-4 text-center">
                                Latitude: {uploadData.latitude?.toFixed(4) || "Default"} • Longitude: {uploadData.longitude?.toFixed(4) || "Default"}
                            </p>
                        </div>
                    </motion.div>
                )}

                {uploadStep === 2 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                        <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest ml-1">Typology</label>
                                <select
                                    className="w-full px-6 py-5 bg-[#1c1917] rounded-2xl border border-white/5 focus:ring-4 focus:ring-[#0d9488]/20 font-bold transition-all text-white outline-none appearance-none"
                                    value={uploadData.house_type}
                                    onChange={(e) => setUploadData({ ...uploadData, house_type: e.target.value })}
                                >
                                    <option className="bg-[#0a0a0a]">Apartment</option>
                                    <option className="bg-[#0a0a0a]">Villa</option>
                                    <option className="bg-[#0a0a0a]">Studio</option>
                                    <option className="bg-[#0a0a0a]">Townhouse</option>
                                </select>
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest ml-1">Bedrooms</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map(n => (
                                        <button
                                            key={n}
                                            onClick={() => setUploadData({ ...uploadData, bedrooms: n })}
                                            className={`flex-1 py-4 rounded-xl font-black text-sm transition-all ${uploadData.bedrooms === n ? 'bg-[#0d9488] text-white shadow-lg' : 'bg-[#1c1917] text-white border border-transparent hover:border-white/10'}`}
                                        >
                                            {n === 5 ? '5+' : n}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest ml-1">Bathrooms</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4].map(n => (
                                        <button
                                            key={n}
                                            onClick={() => setUploadData({ ...uploadData, bathrooms: n })}
                                            className={`flex-1 py-4 rounded-xl font-black text-sm transition-all ${uploadData.bathrooms === n ? 'bg-[#0d9488] text-white shadow-lg' : 'bg-[#1c1917] text-white border border-transparent hover:border-white/10'}`}
                                        >
                                            {n === 4 ? '4+' : n}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest ml-1">Area (Sq Ft)</label>
                                <input
                                    type="number"
                                    placeholder="e.g. 1500"
                                    className="w-full px-6 py-5 bg-[#1c1917] rounded-2xl border border-white/5 focus:ring-4 focus:ring-[#0d9488]/20 font-bold transition-all text-white outline-none"
                                    value={uploadData.area_sqft}
                                    onChange={(e) => setUploadData({ ...uploadData, area_sqft: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest ml-1">Living Rooms</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3].map(n => (
                                        <button
                                            key={n}
                                            onClick={() => setUploadData({ ...uploadData, living_rooms: n })}
                                            className={`flex-1 py-4 rounded-xl font-black text-sm transition-all ${uploadData.living_rooms === n ? 'bg-[#0d9488] text-white shadow-lg' : 'bg-[#1c1917] text-white border border-transparent hover:border-white/10'}`}
                                        >
                                            {n}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest ml-1">Kitchens</label>
                                <div className="flex gap-2">
                                    {[1, 2].map(n => (
                                        <button
                                            key={n}
                                            onClick={() => setUploadData({ ...uploadData, kitchens: n })}
                                            className={`flex-1 py-4 rounded-xl font-black text-sm transition-all ${uploadData.kitchens === n ? 'bg-[#0d9488] text-white shadow-lg' : 'bg-[#1c1917] text-white border border-transparent hover:border-white/10'}`}
                                        >
                                            {n}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest ml-1">Zipcode</label>
                                <input
                                    type="text"
                                    placeholder="e.g. 00100"
                                    className="w-full px-6 py-5 bg-[#1c1917] rounded-2xl border border-white/5 focus:ring-4 focus:ring-[#0d9488]/20 font-bold transition-all text-white outline-none"
                                    value={uploadData.zipcode}
                                    onChange={(e) => setUploadData({ ...uploadData, zipcode: e.target.value })}
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-stone-500 uppercase tracking-widest ml-1">Amenities</label>
                                <div className="flex gap-3">
                                    {[
                                        { key: 'has_pool', label: 'Pool' },
                                        { key: 'has_garage', label: 'Garage' },
                                        { key: 'has_gym', label: 'Gym' }
                                    ].map(amenity => (
                                        <button
                                            key={amenity.key}
                                            onClick={() => setUploadData({ ...uploadData, [amenity.key]: !uploadData[amenity.key] })}
                                            className={`flex-1 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${uploadData[amenity.key] ? 'bg-[#0d9488] text-white' : 'bg-[#1c1917] text-stone-500 border border-white/5'}`}
                                        >
                                            {amenity.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {uploadStep === 3 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="text-3xl font-black text-white tracking-tighter mb-2 italic uppercase">Neural Asset Inventory</h4>
                                <p className="text-stone-500 font-bold text-xs uppercase tracking-widest">Ensuring aesthetic compliance via CNN Hybrid Audit.</p>
                            </div>
                            <div className={`px-5 py-2 rounded-full flex items-center gap-3 border ${aiStatus.online ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}>
                                <div className={`w-2 h-2 rounded-full ${aiStatus.online ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                                <span className="text-[9px] font-black uppercase tracking-widest">
                                    Neural Core {aiStatus.online ? 'Active' : 'Offline'}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {(() => {
                                const slots = [];
                                for (let i = 1; i <= Math.min(uploadData.living_rooms || 1, 3); i++) slots.push({ id: `living_${i}`, label: i === 1 ? 'Living Room' : `Living Room ${i}`, icon: Layers, type: 'Living Room' });
                                for (let i = 1; i <= Math.min(uploadData.kitchens || 1, 3); i++) slots.push({ id: `kitchen_${i}`, label: i === 1 ? 'Kitchen' : `Kitchen ${i}`, icon: Search, type: 'Kitchen' });
                                for (let i = 1; i <= Math.min(uploadData.bedrooms || 1, 10); i++) slots.push({ id: `bedroom_${i}`, label: i === 1 ? 'Bedroom 1' : `Bedroom ${i}`, icon: Bed, type: 'Bedroom' });
                                for (let i = 1; i <= Math.min(uploadData.bathrooms || 1, 10); i++) slots.push({ id: `bathroom_${i}`, label: `Bathroom ${i}`, icon: Bath, type: 'Bathroom' });
                                slots.push({ id: 'exterior', label: 'Main Showcase', icon: Camera, type: 'Exterior' });
                                return slots;
                            })().map((slot) => {
                                const result = validationResults[slot.id];
                                const isValidating = validatingSlots[slot.id];
                                const isUploaded = uploadData.images[slot.id];

                                return (
                                    <div key={slot.id} className="space-y-3">
                                        <div
                                            onClick={() => !isValidating && document.getElementById(`file-${slot.id}`).click()}
                                            className={`relative h-[520px] border-2 border-dashed rounded-[3rem] overflow-hidden group cursor-pointer transition-all duration-700 ${isUploaded ? 'border-[#8B5FBF] shadow-2xl scale-[1.02]' : 'bg-[#1c1917] border-white/5 hover:border-[#8B5FBF]/40 hover:bg-white/10'}`}
                                        >
                                            <input
                                                type="file"
                                                id={`file-${slot.id}`}
                                                className="hidden"
                                                onChange={(e) => handleImageSelect(slot.id, slot.type, e.target.files[0])}
                                            />

                                            {isValidating ? (
                                                <div className="flex flex-col items-center gap-4 h-full justify-center">
                                                    <div className="w-12 h-12 border-4 border-[#8B5FBF]/30 border-t-[#8B5FBF] rounded-full animate-spin" />
                                                    <span className="text-[10px] font-black uppercase text-[#8B5FBF] animate-pulse italic tracking-[0.2em]">Neural Audit...</span>
                                                </div>
                                            ) : isUploaded ? (
                                                <div className="absolute inset-0 bg-[#0a0a0a] flex flex-col">
                                                    <div className="flex-1 grid grid-cols-2 gap-px bg-white/10 relative">
                                                        <div className="relative h-full">
                                                            <img src={result?.temp_image_url || URL.createObjectURL(isUploaded)} className="w-full h-full object-cover" />
                                                            <div className="absolute top-4 left-4 bg-[#0a0a0a]/90 text-white text-[7px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest border border-white/10">Input Image</div>
                                                        </div>
                                                        <div className="relative h-full bg-stone-900/50">
                                                            {result?.gradcam_image_url ? (
                                                                <img src={result.gradcam_image_url} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <div className="flex items-center justify-center h-full opacity-30 italic text-[10px] text-white">Neural Map Pending...</div>
                                                            )}
                                                            <div className="absolute top-4 left-4 bg-[#8B5FBF] text-white text-[7px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest border border-white/10">Neural Filter</div>
                                                        </div>

                                                        {result && result.is_match === false && (
                                                            <div className="absolute inset-0 bg-red-600/80 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center z-10 opacity-100 transition-opacity duration-500 hover:bg-black/90">
                                                                <AlertCircle size={32} className="text-white mb-4" />
                                                                <p className="text-xl font-black uppercase text-white mb-2 italic tracking-tighter leading-none">AI Confusion</p>
                                                                <p className="text-[10px] font-bold text-white/90 uppercase tracking-widest mb-6 leading-tight">Detected as {result.prediction.toUpperCase()} <br/> ({(result.confidence * 100).toFixed(1)}% Conf)</p>
                                                                <div className="flex flex-col gap-3 w-full max-w-[200px]">
                                                                    <button 
                                                                        onClick={(e) => { 
                                                                            e.stopPropagation(); 
                                                                            setValidationResults(prev => { const n = {...prev}; delete n[slot.id]; return n; });
                                                                            setUploadData(prev => { 
                                                                                const n = { ...prev, images: { ...prev.images } }; 
                                                                                delete n.images[slot.id]; 
                                                                                return n; 
                                                                            });
                                                                            setTimeout(() => document.getElementById(`file-${slot.id}`).click(), 50);
                                                                        }}
                                                                        className="w-full py-4 bg-red-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-red-400 transition-all border-2 border-red-400 flex items-center justify-center gap-3"
                                                                    >
                                                                        <Trash2 size={14} /> RE-UPLOAD ASSET
                                                                    </button>
                                                                    <button 
                                                                        onClick={(e) => { e.stopPropagation(); setValidationResults(prev => ({ ...prev, [slot.id]: { ...prev[slot.id], is_match: true } })) }}
                                                                        className="w-full py-3 bg-[#0a0a0a]/20 text-white rounded-xl text-[9px] font-black uppercase tracking-[0.2em] hover:bg-[#0a0a0a] hover:text-black transition-all backdrop-blur"
                                                                    >
                                                                        Force Keep
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="p-8 bg-[#1c1917] flex items-center justify-between border-t border-white/10 relative z-[20]">
                                                        <div className="flex items-center gap-4">
                                                            {result ? (
                                                                result.is_match === false ? (
                                                                    <div className="p-2 bg-red-500/20 rounded-lg">
                                                                        <AlertCircle className="text-red-500" size={20} />
                                                                    </div>
                                                                ) : (
                                                                    <div className="p-2 bg-[#8B5FBF]/20 rounded-lg">
                                                                        <CheckCircle className="text-[#8B5FBF]" size={20} />
                                                                    </div>
                                                                )
                                                            ) : (
                                                                <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center">
                                                                    <div className="w-3 h-3 rounded-full bg-amber-500 animate-pulse" />
                                                                </div>
                                                            )}
                                                            <div className="flex flex-col">
                                                                <span className="text-[10px] font-black text-stone-500 uppercase tracking-widest leading-none mb-1">Status</span>
                                                                <span className={`text-[15px] font-black uppercase tracking-tight italic ${result?.is_match === false ? 'text-red-400' : 'text-white'}`}>
                                                                    {!result ? 'Validating...' : (result.is_match === false ? `${slot.type} Rejected` : `Verified ${slot.type}`)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-6">
                                                            {result && (
                                                                <div className="flex flex-col items-end">
                                                                    <span className="text-[10px] font-black text-stone-500 leading-none uppercase tracking-widest mb-1">Confidence</span>
                                                                    <span className="text-2xl font-black text-white italic tracking-tighter">{(result.confidence * 100).toFixed(0)}% Match</span>
                                                                </div>
                                                            )}
                                                            <button 
                                                                title="Delete Image"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    if(confirm('Delete this image?')) {
                                                                        setValidationResults(prev => { const n = {...prev}; delete n[slot.id]; return n; });
                                                                        setUploadData(prev => { 
                                                                            const n = { ...prev, images: { ...prev.images } }; 
                                                                            delete n.images[slot.id]; 
                                                                            return n; 
                                                                        });
                                                                    }
                                                                }} 
                                                                className="w-14 h-14 bg-red-500/10 text-red-500 rounded-[1rem] flex items-center justify-center hover:bg-red-500 hover:text-white transition-all border border-red-500/20 shadow-lg group/del"
                                                            >
                                                                <Trash2 size={24} className="group-hover/del:scale-110 transition-transform" />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Prediction Narrative */}
                                                    {result && (
                                                        <div className="absolute inset-x-0 bottom-[60px] p-6 bg-[#0a0a0a]/95 backdrop-blur-xl border-t border-white/10 transform translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-700 z-[15]">
                                                            <p className="text-[9px] font-black text-[#8B5FBF] uppercase tracking-widest mb-2 italic">Neural Narrative</p>
                                                            <p className="text-[11px] text-white/50 italic leading-relaxed font-medium">"{result.explanation_text}"</p>
                                                            <div className="mt-4 flex flex-wrap gap-2">
                                                                {result.objects_detected?.split(', ').map((f, i) => (
                                                                    <span key={i} className="px-3 py-1 bg-[#1c1917] text-[8px] font-black text-white/40 rounded-lg border border-white/5 border-dashed uppercase tracking-widest italic">{f}</span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-center justify-center h-full gap-4">
                                                    <div className="w-16 h-16 rounded-[1.5rem] bg-[#1c1917] flex items-center justify-center text-stone-700 group-hover:text-[#8B5FBF] group-hover:bg-[#8B5FBF]/10 transition-all duration-700 scale-110">
                                                        <slot.icon size={32} />
                                                    </div>
                                                    <div className="text-center">
                                                        <span className="block text-[12px] font-black uppercase tracking-[0.2em] text-white group-hover:text-[#8B5FBF] transition-all duration-700 leading-none mb-2">{slot.label}</span>
                                                        <span className="text-[9px] font-bold uppercase tracking-widest text-stone-500 group-hover:text-[#8B5FBF]/60 transition-all duration-700 italic">Neural Target: {slot.type}</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}

                {uploadStep === 4 && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }} 
                        animate={{ opacity: 1, scale: 1 }} 
                        className="max-w-2xl mx-auto space-y-12"
                    >
                        <div className="text-center">
                            <div className="w-20 h-20 bg-[#0d9488]/10 rounded-[2rem] flex items-center justify-center text-[#0d9488] mx-auto mb-8">
                                <ShieldCheck size={40} />
                            </div>
                            <h4 className="text-2xl font-black text-white mb-2 font-serif italic italic tracking-tight">Legal & Identity Verification</h4>
                            <p className="text-stone-500 font-medium text-sm">To build community trust, we require proof of ownership and a valid identity document.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Ownership Document */}
                            <div className="space-y-4">
                                <p className="text-[10px] font-black uppercase text-stone-500 tracking-widest text-left ml-2">Ownership / Title Deed</p>
                                <div
                                    onClick={() => document.getElementById('legal-doc-input').click()}
                                    className={`h-64 rounded-[3rem] border-2 border-dashed flex flex-col items-center justify-center transition-all cursor-pointer ${uploadData.legal_doc ? 'bg-[#0d9488]/30 border-[#0d9488] shadow-2xl scale-[1.02]' : 'bg-[#1c1917] border-white/5 hover:border-[#0d9488]/50 hover:bg-white/10'}`}
                                >
                                    <input
                                        type="file"
                                        id="legal-doc-input"
                                        className="hidden"
                                        onChange={(e) => setUploadData({ ...uploadData, legal_doc: e.target.files[0] })}
                                    />
                                    {uploadData.legal_doc ? (
                                        <div className="flex flex-col items-center gap-4 px-6 text-center">
                                            <div className="w-16 h-16 bg-[#0d9488]/20 rounded-2xl flex items-center justify-center text-[#0d9488]">
                                                <FileText size={32} />
                                            </div>
                                            <p className="text-[11px] font-black text-white truncate w-full">{uploadData.legal_doc.name}</p>
                                            <button className="text-[10px] font-black uppercase text-red-500 tracking-widest mt-2 hover:underline" onClick={(e) => { e.stopPropagation(); setUploadData({ ...uploadData, legal_doc: null }) }}>Change Document</button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-16 h-16 bg-[#1c1917] rounded-2xl flex items-center justify-center text-stone-700">
                                                <ShieldCheck size={32} />
                                            </div>
                                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-stone-500 text-center px-8">Upload Title Deed / Lease</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* ID/Passport Document */}
                            <div className="space-y-4">
                                <p className="text-[10px] font-black uppercase text-stone-500 tracking-widest text-left ml-2">National ID / Passport</p>
                                <div
                                    onClick={() => document.getElementById('id-doc-input').click()}
                                    className={`h-64 rounded-[3rem] border-2 border-dashed flex flex-col items-center justify-center transition-all cursor-pointer ${uploadData.identity_doc ? 'bg-purple-500/30 border-purple-500 shadow-2xl scale-[1.02]' : 'bg-[#1c1917] border-white/5 hover:border-purple-500/50 hover:bg-white/10'}`}
                                >
                                    <input
                                        type="file"
                                        id="id-doc-input"
                                        className="hidden"
                                        onChange={(e) => setUploadData({ ...uploadData, identity_doc: e.target.files[0] })}
                                    />
                                    {uploadData.identity_doc ? (
                                        <div className="flex flex-col items-center gap-4 px-6 text-center">
                                            <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center text-purple-500">
                                                <User size={32} />
                                            </div>
                                            <p className="text-[11px] font-black text-white truncate w-full">{uploadData.identity_doc.name}</p>
                                            <button className="text-[10px] font-black uppercase text-red-500 tracking-widest mt-2 hover:underline" onClick={(e) => { e.stopPropagation(); setUploadData({ ...uploadData, identity_doc: null }) }}>Change Identity</button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-16 h-16 bg-[#1c1917] rounded-2xl flex items-center justify-center text-stone-700">
                                                <Camera size={32} />
                                            </div>
                                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-stone-500 text-center px-8">Upload Passport or ID</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                <div className="mt-12 flex justify-between">
                    <button
                        onClick={() => uploadStep > 1 && setUploadStep(v => v - 1)}
                        className={`px-10 py-4 bg-[#1c1917] text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all ${uploadStep === 1 ? 'opacity-0' : 'hover:bg-white/10'}`}
                    >
                        Back
                    </button>
                    <button
                        onClick={() => uploadStep < 4 ? setUploadStep(v => v + 1) : handleUploadSubmit()}
                        className="px-10 py-4 bg-[#0d9488] text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-[#0d9488]/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                    >
                        {uploadStep === 4 ? 'Deploy Listing' : 'Continue'}
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

const DashboardView = ({ landlordStatus, firstName, stats, notifications, setActiveTab, isDownloading, handleDownloadReport }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-12">
        <div className="flex justify-between items-center mb-12">
            <div>
                <h1 className="text-5xl font-black text-white tracking-tighter mb-2">
                    Welcome, <span className="text-[#0d9488]">{firstName}</span>
                </h1>
                <p className="text-stone-500 font-bold uppercase tracking-widest text-[11px]">System Status: Neural Core Optimized</p>
            </div>

            <div className="flex items-center gap-6">
                <button 
                    onClick={handleDownloadReport}
                    disabled={isDownloading}
                    className="flex items-center gap-4 bg-[#0d9488] text-white px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-[#0f766e] transition-all shadow-xl shadow-[#0d9488]/20 disabled:opacity-50"
                >
                    {isDownloading ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" /> : <Download size={16} />}
                    Neural Audit Report
                </button>
                <div className="relative group">
                    <button className="w-12 h-12 bg-[#1c1917] rounded-2xl flex items-center justify-center text-stone-500 hover:text-white border border-white/5 shadow-xl transition-all relative">
                        <Bell size={20} />
                        {notifications.filter(n => !n.is_read).length > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-[#0a0a0a]" />
                        )}
                    </button>

                    <div className="absolute right-0 top-full mt-4 w-80 bg-[#1c1917] rounded-[2rem] shadow-2xl border border-white/10 p-6 opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all z-[100] backdrop-blur-2xl">
                        <h4 className="font-black text-xs uppercase tracking-widest text-white mb-6 pb-4 border-b border-white/5">Notifications</h4>
                        <div className="space-y-4 max-h-96 overflow-y-auto no-scrollbar">
                            {notifications.length === 0 ? (
                                <p className="text-stone-500 text-xs text-center py-4">No new alerts</p>
                            ) : (
                                notifications.map(n => (
                                    <div key={n.id} className={`p-4 rounded-2xl border ${n.is_read ? 'bg-[#1c1917] border-transparent opacity-60' : 'bg-[#0d9488]/10 border-[#0d9488]/20'}`}>
                                        <p className="text-[10px] font-black uppercase text-white mb-1">{n.title}</p>
                                        <p className="text-xs text-stone-500 font-medium leading-relaxed">{n.message}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
                <div className="w-12 h-12 bg-[#0d9488] rounded-2xl flex items-center justify-center text-white font-black shadow-lg">
                    {firstName[0]}
                </div>
            </div>
        </div>

        {landlordStatus.verification_status === 'pending' && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-[2rem] p-8 flex items-center gap-6 shadow-2xl backdrop-blur-xl mb-12">
                <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-white shrink-0">
                    <Shield size={22} />
                </div>
                <div className="flex-1">
                    <h4 className="text-xl font-black text-amber-500 tracking-tight">Verification in Progress</h4>
                    <p className="text-stone-500 text-sm font-medium">Our curators are reviewing your documents. Listings will be visible once approved.</p>
                </div>
                <div className="px-5 py-2 bg-[#1c1917] rounded-full border border-amber-500/20 text-[10px] font-black uppercase text-amber-500 tracking-widest">Under Review</div>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <StatCard icon={Home} label="Properties" value={stats.total} subtext="+2 this month" color="teal" />
            <StatCard icon={Eye} label="Views" value={stats.views.toLocaleString()} subtext="12% increase" color="blue" />
            <StatCard icon={MessageSquare} label="Inquiries" value={stats.inquiries} subtext="3 new today" color="amber" />
            <StatCard icon={Heart} label="Saves" value={stats.saved} color="emerald" />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                <div className="bg-[#1c1917]/40 backdrop-blur-xl rounded-[2.5rem] p-10 border border-white/5 shadow-2xl">
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h3 className="text-2xl font-black text-white tracking-tight">Recent Activity</h3>
                            <p className="text-stone-500 font-bold text-[10px] uppercase tracking-widest mt-1">Tenant engagements & status updates</p>
                        </div>
                        <button className="p-3 bg-[#1c1917] rounded-xl hover:bg-white/10 transition-colors">
                            <Search size={18} className="text-stone-500" />
                        </button>
                    </div>

                    <div className="space-y-6">
                        {[
                            { user: "John Doe", action: "Requested a visit", prop: "Modern Villa #12", time: "2h ago", icon: Clock, color: "bg-blue-500" },
                            { user: "Sarah Smith", action: "Saved your listing", prop: "Ocean View #05", time: "5h ago", icon: Heart, color: "bg-red-500" },
                            { user: "Market Bot", action: "Price alert: high demand", prop: "Urban Loft #22", time: "1d ago", icon: TrendingUp, color: "bg-[#0d9488]" }
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-6 p-4 hover:bg-[#1c1917] rounded-2xl transition-all duration-300 group">
                                <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center shadow-lg`}>
                                    <item.icon size={20} className="text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="font-black text-white uppercase tracking-wide text-[11px] mb-0.5">{item.user}</p>
                                    <p className="text-stone-500 text-[13px] font-medium">{item.action} for <span className="text-[#0d9488] font-bold underline cursor-pointer">{item.prop}</span></p>
                                </div>
                                <span className="text-[10px] font-black text-stone-600 uppercase tracking-widest">{item.time}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="space-y-8">
                <div className="bg-[#0d9488] rounded-[2.5rem] p-10 text-white relative overflow-hidden group shadow-2xl shadow-[#0d9488]/30 mt-8 sm:mt-0">
                    <div className="absolute -right-10 -top-10 scale-150 opacity-10 group-hover:rotate-12 transition-transform duration-700">
                        <Sparkles size={180} />
                    </div>
                    <div className="relative z-10">
                        <h3 className="text-2xl font-black tracking-tight mb-4 italic">Quick Actions</h3>
                        <div className="space-y-3">
                            <button onClick={() => setActiveTab('add')} className="w-full flex items-center justify-between p-4 bg-white/10 hover:bg-[#0a0a0a]/20 rounded-2xl transition-all group/btn border border-white/5">
                                <span className="font-bold text-sm uppercase tracking-widest">Add New Property</span>
                                <Plus size={18} className="group-hover/btn:rotate-90 transition-transform" />
                            </button>
                            <button onClick={() => setActiveTab('analytics')} className="w-full flex items-center justify-between p-4 bg-white/10 hover:bg-[#0a0a0a]/20 rounded-2xl transition-all group/btn border border-white/5">
                                <span className="font-bold text-sm uppercase tracking-widest">Market Insights</span>
                                <BarChart3 size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-[#1c1917]/40 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/5 shadow-2xl border-l-4 border-l-[#0d9488]">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-[#0d9488]/10 flex items-center justify-center text-[#2dd4bf]">
                            <Sparkles size={16} />
                        </div>
                        <h4 className="font-black text-white uppercase tracking-widest text-[11px]">AI Optimization</h4>
                    </div>
                    <div className="space-y-4">
                        <div className="p-4 bg-[#1c1917] rounded-2xl border border-white/5">
                            <p className="text-[10px] font-black text-[#2dd4bf] uppercase tracking-widest mb-1">Price Strategy</p>
                            <p className="text-stone-500 text-sm font-medium leading-relaxed">Lower price by <span className="font-bold text-white">5%</span> on Unit #22 to match nearby market average ($1,050).</p>
                        </div>
                        <div className="p-4 bg-[#1c1917] rounded-2xl border border-white/5">
                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Visual Boost</p>
                            <p className="text-stone-500 text-sm font-medium leading-relaxed">Add <span className="font-bold text-white">3 more kitchen photos</span> to increase view-to-lead conversion.</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-amber-500 to-orange-400 rounded-[2.5rem] p-8 text-white shadow-xl shadow-amber-500/20">
                    <div className="flex items-center gap-3 mb-4">
                        <TrendingUp size={20} className="text-white" />
                        <h4 className="font-black uppercase tracking-widest text-[11px]">High Demand</h4>
                    </div>
                    <p className="font-black text-2xl tracking-tighter mb-2">🔥 Trending</p>
                    <p className="text-white/80 text-[11px] font-bold leading-relaxed">12 users saved "Ocean View #05" in the last 24 hours.</p>
                </div>
            </div>
        </div>
    </motion.div>
);


const LandlordDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [listings, setListings] = useState([]);
    const [inquiries, setInquiries] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        views: 1240,
        inquiries: 0,
        saved: 12
    });
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [landlordStatus, setLandlordStatus] = useState({ verification_status: 'pending', is_active: true });
    const [aiStatus, setAiStatus] = useState({ online: false, engine: 'Loading...' });
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownloadReport = async () => {
        setIsDownloading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/landlord/report/download', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            window.open(response.data.report_url, '_blank');
        } catch (error) {
            console.error("Error downloading report:", error);
        } finally {
            setIsDownloading(false);
        }
    };

    const [uploadStep, setUploadStep] = useState(1);
    const [uploadData, setUploadData] = useState({
        title: "", price: "", description: "",
        bedrooms: 1, bathrooms: 1, living_rooms: 1, kitchens: 1,
        area_sqft: "", zipcode: "",
        landlord_phone: "", house_type: "House",
        has_pool: false, has_garage: false, has_gym: false,
        latitude: -1.286389,
        longitude: 36.817223,
        images: {},
        legal_doc: null,
        identity_doc: null
    });
    const [validationResults, setValidationResults] = useState({}); // { slot: { prediction, is_match, heatmap, ... } }
    const [validatingSlots, setValidatingSlots] = useState({}); // { slot: true/false }
    const [backendError, setBackendError] = useState(false);

    useEffect(() => {
        // SEO: Set Meta Tags Dynamically
        document.title = "Landlord Intelligence | DreamHome Portal";
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute("content", "Manage your property listings, view AI neural validation results, and monitor tenant inquiries in real-time.");
    }, []);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const tab = params.get('tab');
        if (tab && ['dashboard', 'listings', 'add', 'analytics', 'messages', 'settings'].includes(tab)) {
            setActiveTab(tab);
        }
    }, [location.search]);

    const firstName = localStorage.getItem('firstName') || 'Landlord';
    const token = localStorage.getItem('token');

    useEffect(() => {
        const query = new URLSearchParams(location.search);
        if (query.get('action') === 'add') {
            setActiveTab('add');
        }
    }, [location.search]);

    useEffect(() => {
        if (!token) {
            console.log("Waiting for security token...");
            return;
        }

        fetchDashboardData();
        fetchInquiries();
        fetchLandlordStatus();
        fetchNotifications();

        // AI Status Check
        const checkAiStatus = async () => {
            try {
                const res = await axios.get('/api/ai/status');
                setAiStatus({ online: true, engine: res.data.engine });
            } catch (err) {
                setAiStatus({ online: false, engine: 'Offline' });
            }
        };
        checkAiStatus();
    }, [token]);

    const fetchNotifications = async () => {
        if (!token) return;
        try {
            const response = await axios.get('/api/notifications', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setNotifications(response.data);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        }
    };

    const fetchLandlordStatus = async () => {
        if (!token) return;
        try {
            const response = await axios.get('/api/landlord/status', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setLandlordStatus(response.data);
        } catch (error) {
            console.error('Failed to fetch status:', error);
        }
    };

    const fetchInquiries = async () => {
        if (!token) return;
        try {
            const response = await axios.get('/api/landlord/inquiries', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setInquiries(response.data);
            setStats(prev => ({ ...prev, inquiries: response.data.length }));
        } catch (error) {
            console.error('Failed to fetch inquiries:', error);
        }
    };

    const fetchDashboardData = async () => {
        if (!token) return;
        setBackendError(false);
        try {
            const response = await axios.get('/api/landlord/listings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const listingsData = response.data;
            const totalViews = listingsData.reduce((acc, current) => acc + (current.views || 0), 0);

            setListings(listingsData);
            setStats(prev => ({
                ...prev,
                total: listingsData.length,
                active: listingsData.filter(l => l.status === 'approved' || l.status === 'active').length,
                views: totalViews,
                inquiries: inquiries.length
            }));
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/');
            }
            if (!error.response) {
                setBackendError(true);
            }
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this listing?')) return;
        try {
            await axios.delete(`/api/landlord/listings/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchDashboardData();
        } catch (error) {
            console.error('Failed to delete listing:', error);
        }
    };

    const handleReply = async (inquiryId, replyText, status) => {
        try {
            await axios.post(`/api/landlord/inquiries/${inquiryId}/reply`,
                { reply: replyText, status },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            alert("Response sent successfully!");
            fetchInquiries();
        } catch (error) {
            console.error('Failed to send reply:', error);
            alert("Failed to send response.");
        }
    };

    const handleUploadSubmit = async () => {
        if (!uploadData.legal_doc) return alert("Ownership documentation is required for verification.");
        if (!uploadData.identity_doc) return alert("A National ID or Passport copy is required for identity verification.");
        
        // Auto-promote first valid image to main showcase
        let mainImage = uploadData.images.main || uploadData.images.exterior || Object.values(uploadData.images)[0];
        
        if (!mainImage) return alert("A main showcase image (like an Exterior photo) is required to build tenant trust.");

        // Validate required numeric fields before submission
        if (!uploadData.title || uploadData.title.trim() === '') return alert("Please enter a descriptive title for your property.");
        if (!uploadData.price || isNaN(parseFloat(uploadData.price))) return alert("Please enter a valid monthly rent price.");
        if (!uploadData.area_sqft || isNaN(parseInt(uploadData.area_sqft))) return alert("Please enter the property size in square feet.");
        if (!uploadData.zipcode || String(uploadData.zipcode).trim() === '') return alert("Please enter a valid postal/zip code.");
        if (!uploadData.landlord_phone || String(uploadData.landlord_phone).trim() === '') return alert("Please enter your contact phone number.");

        setLoading(true);
        try {
            const data = new FormData();
            // Coerce to correct types to prevent FastAPI 422 parse errors
            data.append('title', uploadData.title.trim());
            data.append('bedrooms', parseInt(uploadData.bedrooms) || 1);
            data.append('bathrooms', parseFloat(uploadData.bathrooms) || 1);
            data.append('living_rooms', parseInt(uploadData.living_rooms) || 1);
            data.append('kitchens', parseInt(uploadData.kitchens) || 1);
            data.append('area_sqft', parseInt(uploadData.area_sqft));
            data.append('zipcode', String(uploadData.zipcode).trim());
            data.append('price', parseFloat(uploadData.price));
            data.append('landlord_phone', String(uploadData.landlord_phone).trim());
            data.append('house_type', uploadData.house_type || 'House');
            data.append('description', uploadData.description || '');
            data.append('latitude', parseFloat(uploadData.latitude) || -1.286389);
            data.append('longitude', parseFloat(uploadData.longitude) || 36.817223);

            // Append all verified images
            data.append('image', mainImage); // Primary showcase
            
            // Map sub-images to extra_images and extra_labels
            Object.entries(uploadData.images).forEach(([slotId, file]) => {
                if (file !== mainImage) {
                    data.append('extra_images', file);
                    
                    // Construct label|type format for backend based on dynamic IDs
                    let type = 'Exterior';
                    let uiLabel = 'Exterior';
                    
                    if (slotId.startsWith('living')) { type = 'Living Room'; uiLabel = `Living Room ${slotId.split('_')[1]}`; }
                    if (slotId.startsWith('kitchen')) { type = 'Kitchen'; uiLabel = `Kitchen ${slotId.split('_')[1]}`; }
                    if (slotId.startsWith('bedroom')) { type = 'Bedroom'; uiLabel = `Bedroom ${slotId.split('_')[1]}`; }
                    if (slotId.startsWith('bathroom')) { type = 'Bathroom'; uiLabel = `Bathroom ${slotId.split('_')[1]}`; }
                    
                    const label = `${uiLabel}|${type}`;
                    data.append('extra_labels', label);
                }
            });

            data.append('legal_doc', uploadData.legal_doc);
            data.append('identity_doc', uploadData.identity_doc);

            await axios.post('/api/houses/upload', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });

            alert("Successfully published! Your listing is now under review.");
            setUploadStep(1);
            setActiveTab('listings');
            setUploadData({
                title: "", price: "", description: "",
                bedrooms: 1, bathrooms: 1, living_rooms: 1, kitchens: 1,
                area_sqft: "", zipcode: "",
                landlord_phone: "", house_type: "House",
                has_pool: false, has_garage: false, has_gym: false,
                latitude: -1.286389, longitude: 36.817223,
                images: {}, legal_doc: null, identity_doc: null
            });
            setValidationResults({});
            fetchDashboardData();
        } catch (error) {
            console.error("Upload failed", error);
            const detail = error.response?.data?.detail || "Please check all fields and ensure the backend is connected.";
            alert(`Upload failed: ${detail}`);
        } finally {
            setLoading(false);
        }
    };

    const handleSlotValidation = async (slotId, label, file) => {
        if (!file) return;

        setValidatingSlots(prev => ({ ...prev, [slotId]: true }));
        const formData = new FormData();
        formData.append('image', file);
        formData.append('expected_type', label);

        try {
            const res = await axios.post('/api/ai/validate-room', formData, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            setValidationResults(prev => ({ ...prev, [slotId]: res.data }));
            
            // Keep the image anyway, but UI will show the overrule button if is_match is false
            setUploadData(prev => ({
                ...prev,
                images: { ...prev.images, [slotId]: file }
            }));
        } catch (error) {
            console.error("AI Validation failed", error);
            const detail = error.response?.data?.detail || error.message;
            alert(`Neural analysis error: ${detail}`);
        } finally {
            setValidatingSlots(prev => ({ ...prev, [slotId]: false }));
        }
    };


    const handleImageSelect = (slotId, label, file) => {
        handleSlotValidation(slotId, label, file);
    };


    if (loading) return (
        <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-20">
            <div className="text-center">
                <div className="animate-spin w-16 h-16 border-4 border-[#0d9488] border-t-transparent rounded-full mx-auto mb-8 shadow-2xl"></div>
                <h3 className="text-2xl font-black text-white tracking-tight">Accessing Portal...</h3>
                <p className="text-stone-500 font-bold uppercase tracking-widest text-[11px] mt-2">Initializing Secure Node</p>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-[#0a0a0a] selection:bg-[#0d9488] selection:text-white">
            <LandlordSidebar 
                activeTab={activeTab} 
                setActiveTab={setActiveTab} 
                isOpen={sidebarOpen} 
                setIsOpen={setSidebarOpen} 
            />

            <main className="flex-1 ml-0 lg:ml-72 p-6 lg:p-14 overflow-x-hidden">
                {backendError && (
                    <motion.div 
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-red-500/10 border border-red-500/20 rounded-3xl p-6 mb-10 flex items-center justify-between"
                    >
                        <div className="flex items-center gap-4">
                            <AlertCircle className="text-red-500" size={24} />
                            <div>
                                <h4 className="text-white font-black uppercase text-xs tracking-widest">Neural Link Offline</h4>
                                <p className="text-stone-500 text-[11px] font-bold uppercase tracking-widest mt-1">Remote server failed to hand over telemetry data. Please ensure the backend is active on PORT 8000.</p>
                            </div>
                        </div>
                        <button 
                            onClick={fetchDashboardData}
                            className="bg-red-500/20 hover:bg-red-500/30 text-red-500 px-6 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest border border-red-500/30 transition-all"
                        >
                            Reconnect
                        </button>
                    </motion.div>
                )}
                {/* Mobile Header */}
                <div className="lg:hidden flex items-center justify-between mb-8 bg-[#1c1917] p-4 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#8B5FBF] rounded-lg flex items-center justify-center">
                            <Home size={16} className="text-white" />
                        </div>
                        <span className="font-black text-white text-sm uppercase tracking-tighter">DreamHome</span>
                    </div>
                    <button 
                        onClick={() => setSidebarOpen(true)}
                        className="p-2 text-stone-500 hover:text-white bg-[#1c1917] rounded-xl transition-all"
                    >
                        <Move size={20} />
                    </button>
                </div>

                <div className="max-w-7xl mx-auto">
                    <AnimatePresence mode="wait">
                        {activeTab === 'dashboard' && (
                            <DashboardView 
                                landlordStatus={landlordStatus} 
                                firstName={firstName} 
                                stats={stats} 
                                notifications={notifications} 
                                setActiveTab={setActiveTab} 
                                isDownloading={isDownloading}
                                handleDownloadReport={handleDownloadReport}
                            />
                        )}
                        {activeTab === 'add' && (
                            <AddPropertyView 
                                uploadStep={uploadStep} 
                                setUploadStep={setUploadStep}
                                uploadData={uploadData}
                                setUploadData={setUploadData}
                                validationResults={validationResults}
                                setValidationResults={setValidationResults}
                                validatingSlots={validatingSlots}
                                handleImageSelect={handleImageSelect}
                                handleUploadSubmit={handleUploadSubmit}
                                aiStatus={aiStatus}
                            />
                        )}
                        {activeTab === 'listings' && <ListingsView listings={listings} setActiveTab={setActiveTab} handleDelete={handleDelete} />}
                        {activeTab === 'analytics' && <AnalyticsView />}
                        {activeTab === 'messages' && (
                            <motion.div key="msgs" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                                <div>
                                    <h1 className="text-5xl font-black text-white tracking-tighter">Tenant Inquiries</h1>
                                    <p className="text-stone-500 font-bold uppercase tracking-widest text-[11px] mt-1">Direct leads from potential residents</p>
                                </div>

                                <div className="grid gap-6">
                                    {inquiries.length === 0 ? (
                                        <div className="bg-[#1c1917] rounded-[3rem] p-20 text-center border border-white/5 opacity-40">
                                            <MessageSquare size={48} className="mx-auto mb-4" />
                                            <p className="font-black uppercase tracking-widest text-xs">No inquiries yet</p>
                                        </div>
                                    ) : (
                                        inquiries.map((inq, i) => (
                                            <div key={inq.id} className="bg-[#1c1917] backdrop-blur-xl rounded-[2.5rem] p-10 border border-white/5 shadow-2xl flex flex-col md:flex-row gap-10 items-start">
                                                <div className="flex-1 space-y-6">
                                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-14 h-14 bg-[#0d9488]/10 rounded-2xl flex items-center justify-center text-[#0d9488] font-black text-xl shrink-0">
                                                                {inq.name[0]}
                                                            </div>
                                                            <div>
                                                                <h4 className="text-xl font-black text-white">{inq.name}</h4>
                                                                <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest mt-0.5">Interested in {inq.listing_title}</p>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest">Received</p>
                                                            <p className="text-white font-bold">{new Date(inq.created_at).toLocaleDateString()}</p>
                                                        </div>
                                                    </div>

                                                    <div className="grid sm:grid-cols-2 gap-4">
                                                        <div className="flex items-center gap-3 bg-[#1c1917] px-5 py-4 rounded-2xl border border-white/5">
                                                            <Phone size={14} className="text-[#0d9488]" />
                                                            <span className="text-[11px] font-black uppercase tracking-widest text-stone-600">{inq.phone}</span>
                                                        </div>
                                                        <div className="flex items-center gap-3 bg-[#1c1917] px-5 py-4 rounded-2xl border border-white/5">
                                                            <Bell size={14} className="text-[#0d9488]" />
                                                            <span className="text-[11px] font-black tracking-widest text-stone-600 lowercase">{inq.email}</span>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-3">
                                                        <p className="text-[9px] font-black text-stone-700 uppercase tracking-[0.2em] ml-1">Original Inquiry</p>
                                                        <p className="text-stone-600 font-medium leading-relaxed italic bg-[#1c1917] p-6 rounded-3xl border border-white/5">
                                                            "{inq.message}"
                                                        </p>
                                                    </div>

                                                    {inq.reply && (
                                                        <div className="bg-[#0d9488]/5 p-6 rounded-3xl border border-[#0d9488]/10 sm:ml-8">
                                                            <p className="text-[9px] font-black text-[#0d9488] uppercase tracking-widest mb-2 flex items-center gap-2"><CheckCircle size={10} /> Your Response</p>
                                                            <p className="text-stone-600 font-medium italic">"{inq.reply}"</p>
                                                        </div>
                                                    )}
                                                </div>
                                                {!inq.reply && (
                                                    <div className="w-full lg:w-80 space-y-4 pt-6 md:pt-0 border-t md:border-t-0 md:border-l border-white/5 md:pl-10">
                                                        <h5 className="text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">Reply to {inq.name.split(' ')[0]}</h5>
                                                        <textarea
                                                            id={`reply-${inq.id}`}
                                                            placeholder="Type your response or proposed meeting time..."
                                                            rows="4"
                                                            className="w-full p-5 bg-[#1c1917] rounded-2xl border-none focus:ring-4 focus:ring-[#0d9488]/10 text-sm font-medium transition-all text-white outline-none"
                                                        ></textarea>
                                                        <button
                                                            onClick={() => {
                                                                const txt = document.getElementById(`reply-${inq.id}`).value;
                                                                if (txt) handleReply(inq.id, txt, 'accepted');
                                                            }}
                                                            className="w-full py-5 bg-[#0d9488] text-white rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-xl shadow-[#0d9488]/20 hover:scale-[1.02] active:scale-95 transition-all"
                                                        >
                                                            Accept & Reply
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                const txt = document.getElementById(`reply-${inq.id}`).value;
                                                                if (txt) handleReply(inq.id, txt, 'declined');
                                                            }}
                                                            className="w-full py-4 bg-[#1c1917] text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all"
                                                        >
                                                            Decline
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </motion.div>
                        )}
                        {activeTab === 'settings' && (
                            <motion.div key="sett" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl bg-[#1c1917] backdrop-blur-xl rounded-[3rem] p-12 border border-white/5 shadow-2xl">
                                <h2 className="text-3xl font-black text-white mb-8 tracking-tight">Portal Configuration</h2>
                                <div className="space-y-6">
                                    <div className="p-6 bg-[#1c1917] rounded-2xl flex items-center justify-between group cursor-pointer hover:bg-white/10 transition-all border border-white/5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-[#0a0a0a] rounded-xl flex items-center justify-center border border-white/5 text-[#0d9488]"><Bell size={20} /></div>
                                            <span className="font-bold text-stone-600">Push Notifications</span>
                                        </div>
                                        <div className="w-12 h-6 bg-[#0d9488] rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-[#0a0a0a] rounded-full" /></div>
                                    </div>
                                    <div className="p-6 bg-[#1c1917] rounded-2xl flex items-center justify-between group cursor-pointer hover:bg-white/10 transition-all border border-white/5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-[#0a0a0a] rounded-xl flex items-center justify-center border border-white/5 text-[#0d9488]"><ShieldCheck size={20} /></div>
                                            <span className="font-bold text-stone-600">2FA Security</span>
                                        </div>
                                        <ChevronRight size={18} className="text-stone-500 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
};

export default LandlordDashboard;
