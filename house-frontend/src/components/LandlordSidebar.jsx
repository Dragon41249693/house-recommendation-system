import React from 'react';
import { motion } from 'framer-motion';
import {
    LayoutDashboard,
    PlusCircle,
    Home,
    BarChart3,
    MessageSquare,
    Settings,
    LogOut,
    TrendingUp,
    Sparkles
} from 'lucide-react';
import { X } from 'lucide-react';

const LandlordSidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen }) => {
    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'add', label: 'Add Property', icon: PlusCircle },
        { id: 'listings', label: 'My Listings', icon: Home },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
        { id: 'messages', label: 'Messages', icon: MessageSquare },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/';
    };

    return (
        <>
            {/* Mobile Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[45] lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <aside className={`
                w-72 bg-[#1c1917] border-r border-white/5 flex flex-col h-screen fixed left-0 top-0 z-50 transition-transform duration-500 ease-in-out
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="p-8 border-b border-white/5 shadow-[0_10px_30px_rgba(0,0,0,0.1)] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#8B5FBF] rounded-xl flex items-center justify-center shadow-lg shadow-[#8B5FBF]/20">
                            <Home className="text-white" size={20} />
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-white tracking-tight">DreamHome</h1>
                            <p className="text-[10px] font-black text-[#C8B6D6] uppercase tracking-widest leading-none">Portal</p>
                        </div>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 text-white/50 hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto no-scrollbar">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                                setActiveTab(item.id);
                                setIsOpen(false);
                            }}
                             className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${activeTab === item.id
                                 ? 'bg-gradient-to-r from-[#0d9488] to-[#2dd4bf] text-white shadow-xl shadow-[#0d9488]/20 translate-x-1'
                                 : 'text-white/60 hover:bg-white/5 hover:text-white'
                                 }`}
                         >
                             <item.icon size={22} strokeWidth={activeTab === item.id ? 3 : 2} />
                             <span className="text-sm font-black uppercase tracking-wider">{item.label}</span>
                            {activeTab === item.id && (
                                <motion.div
                                    layoutId="activeInd"
                                    className="ml-auto w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]"
                                />
                            )}
                        </button>
                    ))}
                </nav>

                <div className="p-6 mt-auto">
                    <div className="bg-white/5 rounded-3xl p-5 mb-8 border border-white/5 relative overflow-hidden group backdrop-blur-md">
                        <div className="absolute -right-4 -top-4 opacity-10 group-hover:rotate-12 transition-transform duration-500">
                            <Sparkles size={80} className="text-[#8B5FBF]" />
                        </div>
                        <div className="relative z-10">
                            <h4 className="text-[10px] font-black text-[#8B5FBF] uppercase tracking-widest mb-2 flex items-center gap-2">
                                <TrendingUp size={12} /> Market Pulse
                            </h4>
                            <p className="text-[11px] text-white/70 font-bold leading-relaxed mb-1">Nairobi Demand: +12%</p>
                            <p className="text-[9px] text-white/30 font-medium tracking-widest uppercase">Real-time Data</p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-red-400 hover:bg-red-500/10 transition-all duration-300"
                    >
                        <LogOut size={22} />
                        <span className="text-sm font-black uppercase tracking-wider">Sign Out</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default LandlordSidebar;
