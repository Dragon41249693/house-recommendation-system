import { useState, useEffect } from 'react';
import { MessageSquare, Eye, Clock, Search, ExternalLink, User, Phone, Mail, Building, ArrowUpRight } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const InteractionMonitoring = () => {
    const [type, setType] = useState('inquiries');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchInteractions = async () => {
            setLoading(true);
            const token = localStorage.getItem('admin_token');
            try {
                const response = await axios.get(`/api/admin/interactions?type=${type}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setData(response.data);
            } catch (error) {
                console.error("Failed to fetch interactions", error);
            } finally {
                setLoading(false);
            }
        };

        fetchInteractions();
    }, [type]);

    const filteredData = data.filter(item => 
        (item.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.email?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.title?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.house?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.message?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="max-w-7xl mx-auto pb-20">
            <header className="mb-14 flex flex-col md:flex-row items-end justify-between gap-8">
                <div>
                    <h1 className="text-6xl font-black text-[#1c1917] tracking-tighter font-serif italic mb-4 leading-[0.9]">
                        User <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1c1917] to-[#8B5FBF]">Interactions</span>
                    </h1>
                    <p className="text-xs font-bold text-stone-400 uppercase tracking-[0.2em] max-w-md leading-relaxed ml-1">
                        Monitoring community engagement and property inquiries in real-time.
                    </p>
                </div>

                <div className="flex bg-stone-100 p-1.5 rounded-2xl">
                    <button 
                        onClick={() => setType('inquiries')}
                        className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${type === 'inquiries' ? 'bg-white text-[#1c1917] shadow-xl shadow-stone-200' : 'text-stone-400 hover:text-stone-600'}`}
                    >
                        Inquiries
                    </button>
                    <button 
                        onClick={() => setType('views')}
                        className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${type === 'views' ? 'bg-white text-[#1c1917] shadow-xl shadow-stone-200' : 'text-stone-400 hover:text-stone-600'}`}
                    >
                        Popularity
                    </button>
                </div>
            </header>

            {/* Search Bar */}
            <div className="mb-10 relative group">
                <div className="absolute inset-y-0 left-6 flex items-center text-stone-300 group-focus-within:text-[#8B5FBF] transition-colors">
                    <Search size={18} />
                </div>
                <input 
                    type="text"
                    placeholder={`Search through ${type}...`}
                    className="w-full bg-white border border-stone-100 rounded-3xl py-6 pl-16 pr-8 text-sm font-medium focus:ring-4 focus:ring-[#8B5FBF]/5 focus:border-[#8B5FBF]/20 outline-none transition-all shadow-sm group-hover:shadow-lg"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="py-40 flex items-center justify-center">
                    <div className="w-12 h-12 border-4 border-stone-100 border-t-[#8B5FBF] rounded-full animate-spin"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    <AnimatePresence mode="popLayout">
                        {type === 'inquiries' ? (
                            filteredData.map((inquiry, idx) => (
                                <motion.div 
                                    key={inquiry.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-white rounded-[2.5rem] p-10 border border-stone-50 shadow-[0_10px_30px_rgba(0,0,0,0.02)] hover:shadow-2xl hover:border-[#8B5FBF]/20 transition-all group overflow-hidden relative"
                                >
                                    <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                        <MessageSquare size={120} />
                                    </div>

                                    <div className="relative z-10 flex flex-col lg:flex-row gap-10">
                                        {/* User Info Overlay */}
                                        <div className="lg:w-1/3 border-r border-stone-100 pr-10">
                                            <div className="flex items-center gap-4 mb-8">
                                                <div className="w-14 h-14 bg-[#8B5FBF]/10 rounded-2xl flex items-center justify-center text-[#8B5FBF]">
                                                    <User size={24} />
                                                </div>
                                                <div>
                                                    <h4 className="text-xl font-black text-[#1c1917] tracking-tight">{inquiry.name}</h4>
                                                    <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Potential Tenant</p>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3 text-stone-600 font-bold text-xs bg-stone-50 p-3 rounded-xl">
                                                    <Mail size={14} className="text-[#8B5FBF]/60" />
                                                    {inquiry.email}
                                                </div>
                                                <div className="flex items-center gap-3 text-stone-600 font-bold text-xs bg-stone-50 p-3 rounded-xl">
                                                    <Phone size={14} className="text-[#8B5FBF]/60" />
                                                    {inquiry.phone}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex-1">
                                            <div className="mb-8 flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <Building size={16} className="text-[#8B5FBF]" />
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-stone-900">Inquired About</span>
                                                    <span className="bg-stone-100 px-3 py-1 rounded-full text-[9px] font-black text-stone-500">{inquiry.house}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-stone-400 text-[9px] font-black uppercase">
                                                    <Clock size={12} /> {new Date(inquiry.created_at).toLocaleDateString()} at {new Date(inquiry.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>

                                            <div className="bg-stone-50 rounded-3xl p-8 border border-stone-100 relative group/msg">
                                                <div className="absolute top-4 left-4 text-stone-200">
                                                    <MessageSquare size={16} />
                                                </div>
                                                <p className="text-stone-700 leading-relaxed font-medium italic indent-6">
                                                    "{inquiry.message}"
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {filteredData.map((house, idx) => (
                                    <motion.div 
                                        key={house.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="bg-white rounded-[2.5rem] p-10 border border-stone-50 shadow-sm hover:shadow-xl transition-all group"
                                    >
                                        <div className="flex items-center justify-between mb-8">
                                            <div className="w-14 h-14 bg-[#8B5FBF]/5 rounded-2xl flex items-center justify-center text-[#8B5FBF]">
                                                <Eye size={24} />
                                            </div>
                                            <div className="text-right">
                                                <p className="text-4xl font-black text-[#1c1917] font-serif italic">{house.views}</p>
                                                <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest">Total Impressions</p>
                                            </div>
                                        </div>

                                        <h4 className="text-xl font-black text-[#1c1917] tracking-tight mb-2 truncate group-hover:text-[#8B5FBF] transition-colors">{house.title}</h4>
                                        <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-8">House ID: {house.house_id}</p>

                                        <button className="w-full py-4 bg-stone-900 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#8B5FBF] transition-all transform group-hover:translate-y-[-2px]">
                                            View Property <ArrowUpRight size={14} />
                                        </button>
                                    </motion.div>
                                ))}
                            </div>
                        )}

                        {filteredData.length === 0 && !loading && (
                            <div className="py-20 text-center">
                                <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-6 text-stone-200">
                                    <Search size={32} />
                                </div>
                                <h3 className="text-xl font-black text-stone-400 uppercase tracking-widest">No matching interactions found</h3>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default InteractionMonitoring;
