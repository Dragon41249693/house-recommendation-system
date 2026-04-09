import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Users, CheckCircle, Clock, XCircle, UserCheck, Activity, Search, Flag, Brain, ChevronRight } from 'lucide-react';
import axios from 'axios';
import StatCard from '../components/StatCard';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        total_users: 0,
        total_listings: 0,
        pending_listings: 0,
        pending_verifications: 0,
        rejected_listings: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            const token = localStorage.getItem('admin_token');
            if (!token) return navigate('/login');

            try {
                const response = await axios.get('/api/admin/stats', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setStats(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Failed to fetch stats", error);
                if (error.response?.status === 401) {
                    localStorage.removeItem('admin_token');
                    localStorage.removeItem('admin_role');
                    localStorage.removeItem('admin_name');
                    navigate('/login');
                }
                setLoading(false);
            }
        };

        fetchStats();
    }, [navigate]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full text-stone-400">
                <Activity className="animate-spin w-12 h-12 text-[#a88a6d]" />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto pb-12">
            <header className="mb-14 flex flex-col md:flex-row items-end justify-between gap-8">
                <div>
                    <h1 className="text-6xl font-black text-[#1c1917] tracking-tighter font-serif italic mb-4 leading-[0.9]">
                        System <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1c1917] to-[#a88a6d]">Overview</span>
                    </h1>
                    <p className="text-xs font-bold text-stone-400 uppercase tracking-[0.2em] max-w-md leading-relaxed ml-1">
                        Monitor live platform health and community metrics.
                    </p>
                </div>

                <div className="flex gap-4">
                    <button className="px-8 py-4 bg-white border border-stone-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-stone-400 hover:text-[#1c1917] hover:border-[#a88a6d] transition-all flex items-center gap-2 shadow-sm hover:shadow-lg">
                        <Search size={14} /> Search
                    </button>
                    <button className="px-8 py-4 bg-[#1c1917] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-[#a88a6d] transition-all shadow-xl hover:shadow-[#a88a6d]/30 flex items-center gap-2">
                        <Flag size={14} /> Reports
                    </button>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                <StatCard
                    title="Total Community"
                    value={stats.total_users}
                    icon={Users}
                    trend="+12%"
                    status="neutral"
                />
                <StatCard
                    title="Verified Homes"
                    value={stats.total_listings}
                    icon={Home}
                    trend="+5%"
                    status="neutral"
                />
                <StatCard
                    title="Pending Review"
                    value={stats.pending_listings}
                    icon={Clock}
                    trend="Needs Action"
                    status="warning"
                />
                <StatCard
                    title="Pending Landlords"
                    value={stats.pending_verifications}
                    icon={UserCheck}
                    trend="Priority"
                    status="warning"
                />
                <StatCard
                    title="Active Listings"
                    value={stats.total_listings - stats.pending_listings - (stats.rejected_listings || 0)}
                    icon={CheckCircle}
                    status="positive"
                />
                <StatCard
                    title="Rejected"
                    value={stats.rejected_listings || 0}
                    icon={XCircle}
                    status="negative"
                />
            </div>

            {/* Primary Action Hub */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-16">
                <div className="lg:col-span-2 space-y-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-2xl font-black text-[#1c1917] tracking-tight italic font-serif">Moderation Hub</h3>
                            <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mt-1">Pending property submissions</p>
                        </div>
                        <button 
                            onClick={() => navigate('/listings')}
                            className="px-5 py-2.5 bg-[#a88a6d] text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-[#1c1917] transition-all shadow-lg"
                        >
                            View All Queue
                        </button>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-stone-100 overflow-hidden">
                        <div className="space-y-6">
                            {[1, 2, 3].map((item, i) => (
                                <motion.div 
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="group flex items-center gap-6 p-4 hover:bg-stone-50 rounded-3xl transition-all cursor-pointer border border-transparent hover:border-stone-100"
                                    onClick={() => navigate('/listings')}
                                >
                                    <div className="w-20 h-20 rounded-2xl bg-stone-100 overflow-hidden border border-stone-100 shrink-0 relative">
                                        <div className="w-full h-full bg-stone-200 flex items-center justify-center">
                                            <Home size={24} className="text-stone-400" />
                                        </div>
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-1.5">
                                            <h4 className="text-sm font-black text-[#1c1917] uppercase tracking-tight truncate">
                                                Property Submission #102{i}
                                            </h4>
                                            <span className="px-2 py-0.5 rounded-lg bg-amber-50 text-amber-600 border border-amber-100 text-[8px] font-black uppercase">
                                                Pending Review
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4 text-stone-400 text-[10px] font-bold">
                                            <span className="flex items-center gap-1.5"><Clock size={10} /> Recieved {i+1}h ago</span>
                                            <span className="flex items-center gap-1.5"><Search size={10} /> Image Analysis Ready</span>
                                        </div>
                                    </div>

                                    <div className="pr-4">
                                        <ChevronRight size={18} className="text-stone-300 group-hover:text-[#a88a6d] transition-all" />
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="space-y-10">
                    <div>
                        <h3 className="text-2xl font-black text-[#1c1917] tracking-tight italic font-serif">Verification Queue</h3>
                        <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mt-1">Landlord credential vetting</p>
                    </div>

                    <div className="bg-white border border-stone-100 rounded-[2.5rem] p-8 shadow-xl relative group">
                        <div className="aspect-square rounded-[2rem] bg-stone-50 mb-8 overflow-hidden relative">
                            <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center">
                                <div className="p-5 bg-white rounded-3xl shadow-xl mb-6 group-hover:scale-110 transition-all duration-500 text-[#a88a6d]">
                                    <UserCheck size={40} strokeWidth={2.5} />
                                </div>
                                <h4 className="text-xl font-black text-[#1c1917] tracking-tighter mb-2">Identify Vetting</h4>
                                <p className="text-[11px] text-stone-400 font-bold leading-relaxed uppercase tracking-widest italic">{stats.pending_verifications} Landlords awaiting document approval</p>
                            </div>
                        </div>

                        <button 
                            onClick={() => navigate('/landlords')}
                            className="w-full py-5 bg-[#1c1917] text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.25em] hover:bg-black transition-all shadow-xl hover:shadow-[#1c1917]/20"
                        >
                            Open Verification &rarr;
                        </button>
                    </div>
                </div>
            </div>

            {/* Platform Health/Quick Actions Panel - White Card */}
            <div className="bg-white border border-stone-100 rounded-[2.5rem] p-12 relative overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)]">
                <div className="absolute top-0 right-0 p-12 opacity-[0.03]">
                    <Activity size={240} className="text-[#1c1917]" />
                </div>

                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
                    <div>
                        <h3 className="text-4xl font-black text-[#1c1917] font-serif italic tracking-tighter mb-2">Platform Health</h3>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            <p className="text-stone-400 uppercase tracking-widest text-[10px] font-black">All systems operational</p>
                        </div>
                    </div>

                    <div className="flex gap-4 w-full md:w-auto">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => window.location.href = '/listings'}
                            className="flex-1 md:flex-none px-10 py-5 bg-stone-50 border border-stone-100 rounded-2xl text-stone-500 font-black hover:bg-stone-100 hover:text-[#1c1917] transition-all uppercase text-[10px] tracking-widest"
                        >
                            Open Queue
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => window.location.href = '/users'}
                            className="flex-1 md:flex-none px-10 py-5 bg-[#1c1917] text-white rounded-2xl shadow-xl hover:shadow-2xl hover:bg-black transition-all uppercase text-[10px] font-black tracking-widest"
                        >
                            Manage Users
                        </motion.button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
