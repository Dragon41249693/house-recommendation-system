import { useState, useEffect } from 'react';
import axios from 'axios';
import { Home, Clock, CheckCircle, AlertCircle, Plus, MapPin, Heart, Sparkles, Zap, Shield, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import HouseCard from '../components/HouseCard';

const Dashboard = () => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const firstName = localStorage.getItem('firstName') || 'Explorer';
    const role = localStorage.getItem('role');

    const [savedHouses, setSavedHouses] = useState(() => {
        const saved = localStorage.getItem('savedHouses');
        return saved ? JSON.parse(saved) : [];
    });

    const [recentlyViewed, setRecentlyViewed] = useState(() => {
        const saved = localStorage.getItem('recentlyViewed');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        const fetchMyListings = async () => {
            if (role !== 'landlord') {
                setLoading(false);
                return;
            }
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('/api/listings/me', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setListings(response.data);
            } catch (error) {
                console.error("Error fetching listings:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchMyListings();
    }, [role]);

    const stats = [
        { label: "Saved Sanctuaries", value: savedHouses.length, icon: <Heart className="w-5 h-5" />, color: "bg-red-50 text-red-600" },
        { label: "Houses Explored", value: recentlyViewed.length, icon: <Zap className="w-5 h-5" />, color: "bg-amber-50 text-amber-600" },
        { label: "Match Accuracy", value: "94%", icon: <Sparkles className="w-5 h-5" />, color: "bg-indigo-50 text-indigo-600" },
    ];

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center h-[60vh] gap-4">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#8B5FBF]"></div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.5em]">Setting the stage...</p>
            </div>
        );
    }

    return (
        <div className="space-y-24 pb-32">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
                <div>
                    <div className="flex items-center gap-4 mb-4">
                        <span className="text-[10px] font-black text-[#8B5FBF] uppercase tracking-[0.5em] italic">Intelligence Console</span>
                        <div className="h-px w-12 bg-gray-200"></div>
                    </div>
                    <h1 className="text-6xl font-black text-gray-900 font-serif italic tracking-tighter mb-4">Welcome, {firstName}</h1>
                    <p className="text-gray-500 font-medium text-lg max-w-xl">Explore your personalized architectural journey and manage your verified real estate portfolio.</p>
                </div>
                {role === 'landlord' && (
                    <Link
                        to="/upload"
                        className="group flex items-center gap-4 bg-[#1c1917] text-white px-10 py-6 rounded-[2.5rem] font-black uppercase tracking-widest text-[10px] hover:bg-[#8B5FBF] transition-all shadow-2xl hover:shadow-[#8B5FBF]/40"
                    >
                        <Plus className="w-5 h-5 transition-transform group-hover:rotate-180 duration-500" />
                        New Verification
                    </Link>
                )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {stats.map((stat, idx) => (
                    <div key={idx} className="bg-white dark:bg-[#1c1917] p-12 rounded-[4rem] border border-gray-100 dark:border-white/5 shadow-sm flex items-center gap-10 hover:shadow-2xl transition-all duration-700 hover:-translate-y-2 group">
                        <div className={`p-6 rounded-[2rem] ${stat.color} shadow-inner group-hover:scale-110 transition-transform`}>
                            {stat.icon}
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 italic">{stat.label}</p>
                            <p className="text-5xl font-black text-gray-900 dark:text-white font-serif tracking-tighter">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Preference Profile */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="bg-gradient-to-br from-[#1c1917] to-gray-800 p-16 rounded-[4rem] text-white overflow-hidden relative shadow-2xl">
                    <div className="absolute top-0 right-0 p-10 opacity-10">
                        <Sparkles size={200} />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-10">
                            <Shield className="text-[#8B5FBF]" size={24} />
                            <h2 className="text-3xl font-black font-serif italic tracking-tighter">Your Architectural Identity</h2>
                        </div>
                        <div className="space-y-8">
                            <div>
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3 opacity-60">
                                    <span>Modern Minimalist</span>
                                    <span>82% Consistency</span>
                                </div>
                                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-[#8B5FBF]" style={{ width: '82%' }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3 opacity-60">
                                    <span>Urban Industrial</span>
                                    <span>45% Intensity</span>
                                </div>
                                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-indigo-400" style={{ width: '45%' }}></div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-16 pt-10 border-t border-white/5">
                            <p className="text-xs text-white/50 italic leading-relaxed">
                                "Our AI indicates a preference for structural efficiency combined with organic materials. Suggested upgrades include exploring more properties in the Warm Stone and Midnight Architecture collections."
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-50 dark:bg-white/5 p-16 rounded-[4rem] border border-gray-100 dark:border-white/5">
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white font-serif italic tracking-tighter mb-10">Neural Suggestions</h3>
                    <div className="space-y-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="flex items-center gap-6 p-6 bg-white dark:bg-black/20 rounded-3xl shadow-sm border border-gray-100 dark:border-white/5 group hover:border-[#8B5FBF] transition-all">
                                <div className="w-12 h-12 bg-gray-50 dark:bg-white/10 rounded-2xl flex items-center justify-center">
                                    <Zap size={18} className="text-[#8B5FBF]" />
                                </div>
                                <div className="flex-grow">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 italic">Optimization Vector {i}</p>
                                    <p className="text-sm font-bold text-gray-900 dark:text-white">Explore {i === 1 ? 'High-Ceiling Lofts' : i === 2 ? 'Sustainable Glass Houses' : 'Vintage Terraces'}</p>
                                </div>
                                <ArrowRight className="text-gray-300 group-hover:text-[#8B5FBF] transition-all" size={20} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Saved Houses Section */}
            {savedHouses.length > 0 && (
                <div className="space-y-12">
                    <div className="flex items-center justify-between border-b border-gray-100 dark:border-white/5 pb-10">
                        <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter font-serif italic">Your Saved Sanctuary</h2>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] bg-gray-50 dark:bg-white/5 px-6 py-3 rounded-full">{savedHouses.length} Units Held</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                        {savedHouses.map((house) => (
                            <HouseCard
                                key={house.house_id}
                                house={house}
                                isSaved={true}
                                onToggleSave={() => { }}
                                compact={true}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Recently Viewed section */}
            {recentlyViewed.length > 0 && (
                <div className="space-y-12">
                    <div className="flex items-center justify-between border-b border-gray-100 dark:border-white/5 pb-10">
                        <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter font-serif italic">The History Vector</h2>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] bg-gray-50 dark:bg-white/5 px-6 py-3 rounded-full">Recently Explored</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                        {recentlyViewed.map((house) => (
                            <HouseCard
                                key={house.house_id}
                                house={house}
                                isSaved={savedHouses.some(h => h.house_id === house.house_id)}
                                onToggleSave={() => { }}
                                compact={true}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Admin Specific: Room Verification Dashboard */}
            {role === 'admin' && (
                <div className="space-y-12 pt-24 border-t border-gray-100 dark:border-white/5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                                <Shield className="w-6 h-6" />
                            </div>
                            <div>
                                <h1 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tighter font-serif italic leading-none">Neural Audit Dashboard</h1>
                                <p className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.3em] mt-2">Manage Room Classification Compliance</p>
                            </div>
                        </div>
                        <div className="px-6 py-2 bg-indigo-500/10 text-indigo-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-500/20">
                            Central Intelligence Control
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        {/* Audit Feed */}
                        <div className="space-y-6">
                            <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] ml-1">Live Audit Queue</h3>
                            <div className="grid gap-6">
                                {verifications.length === 0 ? (
                                    <div className="p-20 text-center bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-100 opacity-50">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">All Nodes Synchronized. No pending audits.</p>
                                    </div>
                                ) : (
                                    verifications.map((v) => (
                                        <motion.div
                                            key={v.id}
                                            layout
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className={`p-6 rounded-[2.5rem] border transition-all ${selectedAudit?.id === v.id ? 'bg-[#1c1917] border-[#8B5FBF] shadow-2xl scale-105' : 'bg-white border-gray-50 hover:border-gray-200'} cursor-pointer`}
                                            onClick={() => setSelectedAudit(v)}
                                        >
                                            <div className="flex gap-6 items-start">
                                                <div className="w-24 h-24 rounded-3xl overflow-hidden border border-gray-100">
                                                    <img src={v.image_url} className="w-full h-full object-cover" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <span className="text-[9px] font-black text-[#8B5FBF] uppercase tracking-widest">Listing #{v.listing_id}</span>
                                                        <div className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest ${v.status === 'approved' ? 'bg-green-100 text-green-600' : v.status === 'rejected' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                                                            {v.status}
                                                        </div>
                                                    </div>
                                                    <h4 className={`text-lg font-black leading-none mb-1 ${selectedAudit?.id === v.id ? 'text-white' : 'text-gray-900'}`}>{v.room_type_label}</h4>
                                                    <p className={`text-[10px] font-bold uppercase tracking-widest ${selectedAudit?.id === v.id ? 'text-gray-400' : 'text-gray-400'}`}>Target: {v.room_expected}</p>

                                                    <div className="mt-4 flex items-center gap-3">
                                                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                            <div className="h-full bg-green-500" style={{ width: `${v.confidence * 100}%` }}></div>
                                                        </div>
                                                        <span className={`text-[9px] font-black ${selectedAudit?.id === v.id ? 'text-white' : 'text-gray-900'}`}>{(v.confidence * 100).toFixed(0)}%</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Detailed Audit Inspection */}
                        <div className="sticky top-12 h-fit">
                            <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] ml-1 mb-6">Quantum Asset Inspection</h3>
                            <AnimatePresence mode="wait">
                                {selectedAudit ? (
                                    <motion.div
                                        key={selectedAudit.id}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="bg-white rounded-[3.5rem] p-10 border border-gray-100 shadow-2xl relative overflow-hidden"
                                    >
                                        {/* Heatmap Layer */}
                                        <div className="relative aspect-video rounded-[2rem] overflow-hidden mb-8 group">
                                            <img src={selectedAudit.image_url} className="w-full h-full object-cover" />
                                            {selectedAudit.heatmap_url && (
                                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-white shadow-2xl p-4">
                                                    <img src={selectedAudit.heatmap_url} className="w-full h-full object-contain rounded-xl" title="CNN Visual Attention" />
                                                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-stone-900/90 text-white text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-full whitespace-nowrap backdrop-blur-md">
                                                        CNN Gradient Attention Map
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-10">
                                            <div className="grid grid-cols-2 gap-8">
                                                <div className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
                                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Landlord Label</p>
                                                    <p className="text-xl font-black text-gray-900">{selectedAudit.room_expected}</p>
                                                </div>
                                                <div className="p-6 bg-indigo-500/5 rounded-[2rem] border border-indigo-500/10">
                                                    <p className="text-[9px] font-black text-indigo-500 uppercase tracking-widest mb-1">CNN Prediction</p>
                                                    <p className="text-xl font-black text-indigo-700 italic">{selectedAudit.room_predicted}</p>
                                                </div>
                                            </div>

                                            {/* Feature Tag Bar */}
                                            {selectedAudit.detected_features && (
                                                <div className="p-6 bg-white border border-gray-100 rounded-[2.5rem]">
                                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-4">Identified Object Vectors</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {selectedAudit.detected_features.split(', ').map((tag, i) => (
                                                            <span key={i} className="px-4 py-1.5 bg-gray-50 text-[10px] font-black text-gray-500 rounded-full border border-gray-100 uppercase tracking-widest">
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="p-8 bg-stone-900 rounded-[2.5rem] text-white overflow-hidden relative">
                                                <div className="absolute top-0 right-0 p-8 opacity-10">
                                                    <Sparkles size={100} />
                                                </div>
                                                <div className="relative z-10">
                                                    <h5 className="text-[10px] font-black text-[#8B5FBF] uppercase tracking-widest mb-4 flex items-center gap-2">
                                                        <Shield size={12} /> Model Reasoning Engine
                                                    </h5>
                                                    <p className="text-sm font-medium italic leading-relaxed text-gray-300">
                                                        "{selectedAudit.model_explanation}"
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex gap-4">
                                                <button
                                                    onClick={() => handleAuditSubmit(selectedAudit.id, 'approved')}
                                                    className="flex-1 py-6 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-[2rem] font-black uppercase tracking-widest text-[10px] shadow-2xl hover:scale-105 transition-all shadow-green-500/20"
                                                >
                                                    Approve Audit
                                                </button>
                                                <button
                                                    onClick={() => handleAuditSubmit(selectedAudit.id, 'rejected')}
                                                    className="flex-1 py-6 bg-white text-red-500 border border-red-500/20 rounded-[2rem] font-black uppercase tracking-widest text-[10px] hover:bg-red-50 transition-all shadow-xl"
                                                >
                                                    Reject Audit
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <div className="bg-gray-50 h-[600px] rounded-[3.5rem] border-2 border-dashed border-gray-100 flex flex-col items-center justify-center p-12 text-center">
                                        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-gray-200 mb-6 animate-pulse">
                                            <Search size={40} />
                                        </div>
                                        <h4 className="text-lg font-black text-gray-400 font-serif italic mb-2 tracking-tight">Synchronizing...</h4>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Select an entity from the audit queue to inspect its neural footprint.</p>
                                    </div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Simple Arrow icon if not imported
const ArrowRight = ({ className, size }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
    </svg>
);

export default Dashboard;
