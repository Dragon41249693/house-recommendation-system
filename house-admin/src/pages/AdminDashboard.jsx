import { useState, useEffect } from 'react';
import { Home, Users, CheckCircle, Clock, XCircle, UserCheck, Activity, Search, Flag } from 'lucide-react';
import axios from 'axios';
import StatCard from '../components/StatCard';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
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
            try {
                const token = localStorage.getItem('admin_token');
                if (!token) {
                    window.location.href = '/login';
                    return;
                }
                const response = await axios.get('http://127.0.0.1:8000/admin/stats', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setStats(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Failed to fetch stats", error);
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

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

            {/* Quick Actions Panel - White Card */}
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
