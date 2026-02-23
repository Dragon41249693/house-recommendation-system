import React from 'react';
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
import { motion } from 'framer-motion';

const LandlordSidebar = ({ activeTab, setActiveTab }) => {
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
        <aside className="w-72 bg-white border-r border-stone-100 flex flex-col h-screen fixed left-0 top-0 z-40">
            <div className="p-8 border-b border-stone-50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#0d9488] rounded-xl flex items-center justify-center shadow-lg shadow-[#0d9488]/20">
                        <Home className="text-white" size={20} />
                    </div>
                    <div>
                        <h1 className="text-xl font-black text-stone-900 tracking-tight">DreamHome</h1>
                        <p className="text-[10px] font-black text-[#0d9488] uppercase tracking-widest leading-none">Landlord Portal</p>
                    </div>
                </div>
            </div>

            <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${activeTab === item.id
                                ? 'bg-[#0d9488] text-white shadow-xl shadow-[#0d9488]/20 translate-x-1'
                                : 'text-stone-500 hover:bg-stone-50 hover:text-stone-900'
                            }`}
                    >
                        <item.icon size={22} strokeWidth={activeTab === item.id ? 2.5 : 2} />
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
                <div className="bg-stone-50 rounded-3xl p-5 mb-8 border border-stone-100 relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 opacity-10 group-hover:rotate-12 transition-transform duration-500">
                        <Sparkles size={80} className="text-[#0d9488]" />
                    </div>
                    <div className="relative z-10">
                        <h4 className="text-[10px] font-black text-[#0d9488] uppercase tracking-widest mb-2 flex items-center gap-2">
                            <TrendingUp size={12} /> Market Pulse
                        </h4>
                        <p className="text-[11px] text-stone-700 font-bold leading-relaxed mb-1">Demand in Nairobi is up 12% this week for 2BT units.</p>
                        <p className="text-[9px] text-stone-400 font-medium">Updated 2h ago</p>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-red-500 hover:bg-red-50 transition-all duration-300"
                >
                    <LogOut size={22} />
                    <span className="text-sm font-black uppercase tracking-wider">Sign Out</span>
                </button>
            </div>
        </aside>
    );
};

export default LandlordSidebar;
