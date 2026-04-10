import { useState, useEffect } from 'react';
import axios from 'axios';
import { Home, Clock, CheckCircle, AlertCircle, Plus, MapPin, Heart, Sparkles, Zap, Shield, Search, Download, Calendar, Filter, User as UserIcon, FileSpreadsheet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import HouseCard from '../components/HouseCard';

const Dashboard = () => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [landlords, setLandlords] = useState([]);
    const [selectedLandlord, setSelectedLandlord] = useState(null);
    const [landlordListings, setLandlordListings] = useState([]);
    const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
    const [filterYear, setFilterYear] = useState(new Date().getFullYear());
    const [isDownloading, setIsDownloading] = useState(false);
    const [verifications, setVerifications] = useState([]);
    const [selectedAudit, setSelectedAudit] = useState(null);
    const firstName = localStorage.getItem('firstName') || 'Explorer';
    const role = localStorage.getItem('role');

    useEffect(() => {
        if (role === 'admin') {
            fetchLandlords();
        }
    }, [role]);

    const fetchLandlords = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/admin/landlords', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setLandlords(response.data);
        } catch (error) {
            console.error("Error fetching landlords:", error);
        }
    };

    const fetchLandlordListings = async (landlordId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`/api/admin/landlords/${landlordId}/listings`, {
                params: { month: filterMonth, year: filterYear },
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setLandlordListings(response.data);
        } catch (error) {
            console.error("Error fetching landlord listings:", error);
        }
    };

    const handleDownloadReport = async (landlordId) => {
        setIsDownloading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`/api/admin/landlords/${landlordId}/report`, {
                params: { month: filterMonth, year: filterYear },
                headers: { 'Authorization': `Bearer ${token}` }
            });
            window.open(response.data.report_url, '_blank');
        } catch (error) {
            console.error("Error downloading report:", error);
        } finally {
            setIsDownloading(false);
        }
    };

    const fetchVerifications = async () => {
        if (role !== 'admin') return;
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/admin/pending-verifications', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setVerifications(response.data);
            if (response.data.length > 0 && !selectedAudit) {
                setSelectedAudit(response.data[0]);
            }
        } catch (error) {
            console.error("Error fetching verifications:", error);
        }
    };

    const handleAuditSubmit = async (imageId, status) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`/api/admin/room-verifications/${imageId}/verify`, { status }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchVerifications();
            setSelectedAudit(null);
        } catch (error) {
            console.error("Error submitting audit:", error);
        }
    };

    useEffect(() => {
        if (role === 'admin') {
            fetchVerifications();
        }
    }, [role]);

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
                        to="/dashboard/landlord"
                        className="group flex items-center gap-4 bg-[#1c1917] text-white px-10 py-6 rounded-[2.5rem] font-black uppercase tracking-widest text-[10px] hover:bg-[#8B5FBF] transition-all shadow-2xl hover:shadow-[#8B5FBF]/40"
                    >
                        <Plus className="w-5 h-5 transition-transform group-hover:rotate-180 duration-500" />
                        Go to Landlord Portal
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

            {/* Admin Specific: Neural Audit Dashboard */}
            {role === 'admin' && (
                <div className="bg-[#0a0a0a] -mx-4 sm:-mx-8 lg:-mx-12 px-4 sm:px-8 lg:px-12 py-32 space-y-32">
                    {/* Landlord Portfolio Selection */}
                    <div className="max-w-7xl mx-auto space-y-12">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-[#1c1917] rounded-2xl flex items-center justify-center text-[#0d9488] border border-white/5 shadow-xl">
                                    <UserIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h1 className="text-4xl font-black text-white uppercase tracking-tighter font-serif italic leading-none">Portfolio Auditor</h1>
                                    <p className="text-[9px] font-black text-[#0d9488] uppercase tracking-[0.3em] mt-2">Neural Link: Management Interface</p>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
                            {/* Landlord List */}
                            <div className="lg:col-span-1 bg-[#1c1917] rounded-[3rem] p-8 border border-white/5 h-[650px] flex flex-col shadow-2xl">
                                <h3 className="text-[11px] font-black text-stone-500 uppercase tracking-[0.4em] mb-6 px-2">Managed Entities</h3>
                                <div className="space-y-3 overflow-y-auto flex-1 pr-2 custom-scrollbar">
                                    {landlords.map(l => (
                                        <button
                                            key={l.id}
                                            onClick={() => {
                                                setSelectedLandlord(l);
                                                fetchLandlordListings(l.id);
                                            }}
                                            className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all ${selectedLandlord?.id === l.id ? 'bg-[#0d9488] text-white shadow-xl shadow-[#0d9488]/20' : 'hover:bg-white/5 text-stone-400'}`}
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center font-black">
                                                {l.first_name?.[0]}
                                            </div>
                                            <div className="text-left overflow-hidden">
                                                <p className="text-xs font-black uppercase tracking-tight truncate">{l.first_name} {l.last_name}</p>
                                                <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest truncate">{l.email}</p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Listings View */}
                            <div className="lg:col-span-3 space-y-8">
                                {selectedLandlord ? (
                                    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-10">
                                        <div className="bg-[#1c1917] p-10 rounded-[3.5rem] border border-white/5 shadow-2xl overflow-hidden relative">
                                            <div className="absolute top-0 right-0 p-10 opacity-5">
                                                <Building2 size={150} className="text-white" />
                                            </div>
                                            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                                                <div>
                                                    <h2 className="text-3xl font-black text-white font-serif italic tracking-tighter mb-2">{selectedLandlord.first_name}'s Portfolio</h2>
                                                    <div className="flex items-center gap-6">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-2 h-2 rounded-full bg-[#0d9488] animate-pulse" />
                                                            <span className="text-[10px] font-black text-stone-500 uppercase tracking-widest">{landlordListings.length} Active Nodes</span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Calendar size={12} className="text-stone-500" />
                                                            <span className="text-[10px] font-black text-stone-500 uppercase tracking-widest">Cycle: {filterMonth}/{filterYear}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-4">
                                                    <div className="flex items-center gap-4 bg-[#0a0a0a] p-4 rounded-[2rem] border border-white/10">
                                                        <select 
                                                            value={filterMonth} 
                                                            onChange={(e) => setFilterMonth(e.target.value)}
                                                            className="bg-transparent text-white text-[10px] font-black uppercase tracking-widest outline-none"
                                                        >
                                                            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => (
                                                                <option key={m} value={i + 1} className="text-black">{m}</option>
                                                            ))}
                                                        </select>
                                                        <div className="h-4 w-px bg-white/20"></div>
                                                        <select 
                                                            value={filterYear} 
                                                            onChange={(e) => setFilterYear(e.target.value)}
                                                            className="bg-transparent text-white text-[10px] font-black uppercase tracking-widest outline-none"
                                                        >
                                                            {[2024, 2025, 2026].map(y => (
                                                                <option key={y} value={y} className="text-black">{y}</option>
                                                            ))}
                                                        </select>
                                                        <button 
                                                            onClick={() => fetchLandlordListings(selectedLandlord.id)}
                                                            className="ml-4 p-2 bg-[#0d9488] text-white rounded-xl hover:scale-110 transition-transform"
                                                        >
                                                            <Filter size={14} />
                                                        </button>
                                                    </div>
                                                    <button
                                                        onClick={() => handleDownloadReport(selectedLandlord.id)}
                                                        disabled={isDownloading}
                                                        className="flex items-center gap-4 bg-white text-black px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-[#0d9488] hover:text-white transition-all shadow-2xl disabled:opacity-50"
                                                    >
                                                        {isDownloading ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-black border-t-transparent" /> : <Download size={16} />}
                                                        Generate Neural Report
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            {landlordListings.length > 0 ? (
                                                landlordListings.map(l => (
                                                    <div key={l.id} className="bg-[#1c1917] p-6 rounded-[2.5rem] border border-white/5 flex gap-6 group hover:shadow-xl transition-all">
                                                        <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0">
                                                            <img src={l.image_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex justify-between items-start mb-2">
                                                                <span className="text-[9px] font-black text-[#0d9488] uppercase tracking-widest">ID #{l.id}</span>
                                                                <span className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest ${l.status === 'approved' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'}`}>{l.status}</span>
                                                            </div>
                                                            <h4 className="text-sm font-black text-white truncate">{l.title}</h4>
                                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">KES {l.price.toLocaleString()}</p>
                                                            <div className="mt-4 flex items-center gap-2">
                                                                <div className="w-4 h-4 rounded-full bg-white/5 flex items-center justify-center">
                                                                    <Clock size={8} className="text-stone-500" />
                                                                </div>
                                                                <span className="text-[8px] font-black text-stone-500 uppercase tracking-widest">{new Date(l.created_at).toLocaleDateString()}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="col-span-2 py-20 bg-[#1c1917]/30 rounded-[3rem] border-2 border-dashed border-white/5 flex flex-col items-center justify-center text-center opacity-50">
                                                    <Filter size={40} className="text-stone-700 mb-4" />
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-stone-500">No listings found for this period</p>
                                                </div>
                                            ) }
                                        </div>
                                    </motion.div>
                                ) : (
                                    <div className="bg-[#1c1917]/30 h-[650px] rounded-[3.5rem] border-2 border-dashed border-white/5 flex flex-col items-center justify-center p-12 text-center opacity-40">
                                        <Search size={40} className="text-stone-700 mb-6" />
                                        <h4 className="text-lg font-black text-white font-serif italic mb-2 tracking-tight">Portfolio Selection Required</h4>
                                        <p className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Select a landlord from the inventory to begin the architectural audit.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="max-w-7xl mx-auto space-y-12">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-500 border border-indigo-500/20 shadow-xl">
                                    <Shield className="w-6 h-6" />
                                </div>
                                <div>
                                    <h1 className="text-4xl font-black text-white uppercase tracking-tighter font-serif italic leading-none">Neural Audit Dashboard</h1>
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
                            <h3 className="text-[11px] font-black text-stone-500 uppercase tracking-[0.4em] ml-1">Live Audit Queue</h3>
                            <div className="grid gap-6">
                                {verifications.length === 0 ? (
                                    <div className="p-20 text-center bg-[#1c1917] rounded-[3rem] border-2 border-dashed border-white/5 opacity-50">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-stone-500">All Nodes Synchronized. No pending audits.</p>
                                    </div>
                                ) : (
                                    verifications.map((v) => (
                                        <motion.div
                                            key={v.id}
                                            layout
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className={`p-6 rounded-[2.5rem] border transition-all ${selectedAudit?.id === v.id ? 'bg-[#1c1917] border-[#0d9488] shadow-2xl scale-105' : 'bg-[#1c1917]/60 border-white/5 hover:border-white/10'} cursor-pointer`}
                                            onClick={() => setSelectedAudit(v)}
                                        >
                                            <div className="flex gap-6 items-start">
                                                <div className="w-24 h-24 rounded-3xl overflow-hidden border border-white/5">
                                                    <img src={v.image_url} className="w-full h-full object-cover" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <span className="text-[9px] font-black text-[#0d9488] uppercase tracking-widest">Listing #{v.listing_id}</span>
                                                        <div className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest ${v.status === 'approved' ? 'bg-green-500/10 text-green-500' : v.status === 'rejected' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'}`}>
                                                            {v.status}
                                                        </div>
                                                    </div>
                                                    <h4 className={`text-lg font-black leading-none mb-1 text-white`}>{v.room_type_label}</h4>
                                                    <p className={`text-[10px] font-bold uppercase tracking-widest text-stone-500`}>Target: {v.room_expected}</p>

                                                    <div className="mt-4 flex items-center gap-3">
                                                        <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                            <div className="h-full bg-[#0d9488]" style={{ width: `${v.confidence * 100}%` }}></div>
                                                        </div>
                                                        <span className={`text-[9px] font-black text-white`}>{(v.confidence * 100).toFixed(0)}%</span>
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
                            <h3 className="text-[11px] font-black text-stone-500 uppercase tracking-[0.4em] ml-1 mb-6">Quantum Asset Inspection</h3>
                            <AnimatePresence mode="wait">
                                {selectedAudit ? (
                                    <motion.div
                                        key={selectedAudit.id}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="bg-[#1c1917] rounded-[3.5rem] p-10 border border-white/5 shadow-2xl relative overflow-hidden"
                                    >
                                        {/* Heatmap Layer */}
                                        <div className="relative aspect-video rounded-[2rem] overflow-hidden mb-8 group">
                                            <img src={selectedAudit.image_url} className="w-full h-full object-cover" />
                                            {selectedAudit.heatmap_url && (
                                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-[#0a0a0a]/80 shadow-2xl p-4 backdrop-blur-sm">
                                                    <img src={selectedAudit.heatmap_url} className="w-full h-full object-contain rounded-xl" title="CNN Visual Attention" />
                                                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-stone-900/90 text-white text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-full whitespace-nowrap backdrop-blur-md border border-white/10">
                                                        CNN Gradient Attention Map
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-10">
                                            <div className="grid grid-cols-2 gap-8">
                                                <div className="p-6 bg-white/5 rounded-[2rem] border border-white/5">
                                                    <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mb-1">Landlord Label</p>
                                                    <p className="text-xl font-black text-white">{selectedAudit.room_expected}</p>
                                                </div>
                                                <div className="p-6 bg-[#0d9488]/5 rounded-[2rem] border border-[#0d9488]/10">
                                                    <p className="text-[9px] font-black text-[#0d9488] uppercase tracking-widest mb-1">CNN Prediction</p>
                                                    <p className="text-xl font-black text-[#0d9488] italic">{selectedAudit.room_predicted}</p>
                                                </div>
                                            </div>

                                            {/* Feature Tag Bar */}
                                            {selectedAudit.detected_features && (
                                                <div className="p-6 bg-[#0a0a0a] border border-white/5 rounded-[2.5rem]">
                                                    <p className="text-[9px] font-black text-stone-500 uppercase tracking-widest mb-4">Identified Object Vectors</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {selectedAudit.detected_features.split(', ').map((tag, i) => (
                                                            <span key={i} className="px-4 py-1.5 bg-white/5 text-[10px] font-black text-stone-400 rounded-full border border-white/10 uppercase tracking-widest">
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="p-8 bg-stone-900 rounded-[2.5rem] text-white overflow-hidden relative shadow-2xl border border-white/5">
                                                <div className="absolute top-0 right-0 p-8 opacity-10">
                                                    <Sparkles size={100} />
                                                </div>
                                                <div className="relative z-10">
                                                    <h5 className="text-[10px] font-black text-[#0d9488] uppercase tracking-widest mb-4 flex items-center gap-2">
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
                                                    className="flex-1 py-6 bg-gradient-to-r from-[#0d9488] to-[#0f766e] text-white rounded-[2rem] font-black uppercase tracking-widest text-[10px] shadow-2xl hover:scale-105 transition-all shadow-[#0d9488]/20"
                                                >
                                                    Approve Audit
                                                </button>
                                                <button
                                                    onClick={() => handleAuditSubmit(selectedAudit.id, 'rejected')}
                                                    className="flex-1 py-6 bg-stone-800 text-red-500 border border-red-500/20 rounded-[2rem] font-black uppercase tracking-widest text-[10px] hover:bg-red-500/10 transition-all shadow-xl"
                                                >
                                                    Reject Audit
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <div className="bg-[#1c1917]/30 h-[650px] rounded-[3.5rem] border-2 border-dashed border-white/5 flex flex-col items-center justify-center p-12 text-center">
                                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center text-stone-700 mb-6 animate-pulse">
                                            <Search size={40} />
                                        </div>
                                        <h4 className="text-lg font-black text-stone-500 font-serif italic mb-2 tracking-tight">Synchronizing...</h4>
                                        <p className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Select an entity from the audit queue to inspect its neural footprint.</p>
                                    </div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            )}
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
