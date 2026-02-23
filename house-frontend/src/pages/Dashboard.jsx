import { useState, useEffect } from 'react';
import axios from 'axios';
import { Home, Clock, CheckCircle, AlertCircle, Plus, MapPin, Heart, Sparkles, Zap, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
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
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#a88a6d]"></div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.5em]">Synchronizing Intelligence...</p>
            </div>
        );
    }

    return (
        <div className="space-y-24 pb-32">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
                <div>
                    <div className="flex items-center gap-4 mb-4">
                        <span className="text-[10px] font-black text-[#a88a6d] uppercase tracking-[0.5em] italic">Intelligence Console</span>
                        <div className="h-px w-12 bg-gray-200"></div>
                    </div>
                    <h1 className="text-6xl font-black text-gray-900 font-serif italic tracking-tighter mb-4">Welcome, {firstName}</h1>
                    <p className="text-gray-500 font-medium text-lg max-w-xl">Explore your personalized architectural journey and manage your verified real estate portfolio.</p>
                </div>
                {role === 'landlord' && (
                    <Link
                        to="/upload"
                        className="group flex items-center gap-4 bg-[#1c1917] text-white px-10 py-6 rounded-[2.5rem] font-black uppercase tracking-widest text-[10px] hover:bg-[#a88a6d] transition-all shadow-2xl hover:shadow-[#a88a6d]/40"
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
                            <Shield className="text-[#a88a6d]" size={24} />
                            <h2 className="text-3xl font-black font-serif italic tracking-tighter">Your Architectural Identity</h2>
                        </div>
                        <div className="space-y-8">
                            <div>
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3 opacity-60">
                                    <span>Modern Minimalist</span>
                                    <span>82% Consistency</span>
                                </div>
                                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-[#a88a6d]" style={{ width: '82%' }}></div>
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
                            <div key={i} className="flex items-center gap-6 p-6 bg-white dark:bg-black/20 rounded-3xl shadow-sm border border-gray-100 dark:border-white/5 group hover:border-[#a88a6d] transition-all">
                                <div className="w-12 h-12 bg-gray-50 dark:bg-white/10 rounded-2xl flex items-center justify-center">
                                    <Zap size={18} className="text-[#a88a6d]" />
                                </div>
                                <div className="flex-grow">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 italic">Optimization Vector {i}</p>
                                    <p className="text-sm font-bold text-gray-900 dark:text-white">Explore {i === 1 ? 'High-Ceiling Lofts' : i === 2 ? 'Sustainable Glass Houses' : 'Vintage Terraces'}</p>
                                </div>
                                <ArrowRight className="text-gray-300 group-hover:text-[#a88a6d] transition-all" size={20} />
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

            {/* Landlord Specific: Active Listings */}
            {role === 'landlord' && (
                <div className="space-y-12 pt-24 border-t border-gray-100 dark:border-white/5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter font-serif italic">Portfolio Holdings</h2>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] bg-[#a88a6d]/10 text-[#a88a6d] px-6 py-3 rounded-full">Verified Control</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                        {listings.map((listing) => (
                            <div key={listing.id} className="bg-white dark:bg-[#1c1917] rounded-[3rem] overflow-hidden shadow-xl border border-gray-100 dark:border-white/5 group transition-all duration-500 hover:-translate-y-2">
                                <div className="relative h-64 overflow-hidden">
                                    <img
                                        src={listing.image_url || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80"}
                                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                                        alt={listing.title}
                                    />
                                    <div className="absolute top-6 right-6">
                                        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg backdrop-blur-md ${listing.status === 'approved'
                                            ? 'bg-green-500/90 text-white'
                                            : 'bg-amber-500/90 text-white'
                                            }`}>
                                            {listing.status === 'approved' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                            {listing.status}
                                        </div>
                                    </div>
                                    <div className="absolute bottom-6 left-6">
                                        <div className="bg-white/95 dark:bg-[#1c1917]/95 backdrop-blur px-5 py-2 rounded-2xl shadow-xl">
                                            <span className="text-xl font-black text-[#a88a6d] font-serif tracking-tighter">${listing.price.toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-10">
                                    <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2 truncate uppercase tracking-tight font-serif italic">{listing.title}</h3>
                                    <p className="text-gray-500 text-sm mb-8 line-clamp-2 leading-relaxed">
                                        {listing.description}
                                    </p>
                                    <div className="flex items-center justify-between pt-8 border-t border-gray-50 dark:border-white/5">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{listing.house_type}</p>
                                        <button className="text-[10px] font-black text-[#a88a6d] uppercase tracking-[0.2em] hover:text-black dark:hover:text-white transition-colors">Manage →</button>
                                    </div>
                                </div>
                            </div>
                        ))}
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
