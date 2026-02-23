import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Home, UserCheck, Flag, Settings, LogOut, ShieldCheck } from 'lucide-react';

const SidebarItem = ({ to, icon: Icon, children }) => (
    <NavLink
        to={to}
        className={({ isActive }) =>
            `flex items-center gap-4 px-6 py-4 rounded-2xl transition-all font-bold text-sm uppercase tracking-widest relative group overflow-hidden
            ${isActive
                ? 'bg-[#1c1917] text-white shadow-xl'
                : 'text-stone-400 hover:text-[#1c1917] hover:bg-stone-50'
            }`
        }
    >
        <span className="relative z-10 flex items-center gap-4">
            <Icon size={18} strokeWidth={2.5} />
            {children}
        </span>
    </NavLink>
);

const AdminLayout = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('admin_token');
        navigate('/login');
    };

    return (
        <div className="flex h-screen bg-[#f5f5f4] text-stone-800 font-sans antialiased overflow-hidden selection:bg-[#a88a6d] selection:text-white">
            {/* Sidebar - Clean White */}
            <aside className="w-80 bg-white border-r border-stone-100 flex flex-col justify-between py-10 px-6 shadow-[20px_0_60px_-15px_rgba(0,0,0,0.03)] z-20">
                <div>
                    <div className="mb-14 px-4 flex items-center gap-4 group">
                        <div className="w-12 h-12 rounded-2xl overflow-hidden border border-stone-100 shadow-md group-hover:scale-105 transition-all duration-500">
                            <img
                                src="/logo-neon.png"
                                alt="Admin Logo"
                                className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 transition-all"
                            />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-[#1c1917] tracking-tighter font-serif italic leading-none mb-1">Command.</h1>
                            <p className="text-[9px] text-stone-400 uppercase tracking-[0.2em] font-black">System control</p>
                        </div>
                    </div>

                    <nav className="flex flex-col gap-2">
                        <p className="px-6 text-[9px] font-black text-[#a88a6d] uppercase tracking-[0.2em] mb-4 opacity-70">Main Console</p>
                        <SidebarItem to="/" icon={LayoutDashboard}>Overview</SidebarItem>
                        <SidebarItem to="/listings" icon={Home}>Listings</SidebarItem>
                        <SidebarItem to="/landlords" icon={UserCheck}>Landlords</SidebarItem>
                        <SidebarItem to="/users" icon={Users}>Users</SidebarItem>

                        <div className="my-8 border-t border-stone-100 mx-6"></div>

                        <p className="px-6 text-[9px] font-black text-[#a88a6d] uppercase tracking-[0.2em] mb-4 opacity-70">Moderation</p>
                        <SidebarItem to="/reports" icon={Flag}>Reports</SidebarItem>
                        <SidebarItem to="/settings" icon={Settings}>Settings</SidebarItem>
                    </nav>
                </div>

                <div className="mt-8 px-2">
                    <button
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-3 px-6 py-5 w-full rounded-2xl text-stone-400 hover:text-red-500 hover:bg-red-50 hover:border-red-100 border border-transparent transition-all text-xs font-black uppercase tracking-widest group"
                    >
                        <LogOut size={16} className="group-hover:text-red-500 transition-colors" />
                        Sign Out
                    </button>
                    <div className="mt-6 text-center">
                        <p className="text-[9px] text-stone-300 font-mono uppercase tracking-widest">
                            Admin v2.0 • Build 8421
                        </p>
                    </div>
                </div>
            </aside>

            {/* Main Content - Light Stone BG */}
            <main className="flex-1 overflow-y-auto bg-[#f5f5f4] relative px-12 py-12 scroll-smooth">
                {/* Background Decor - Subtle & Warm */}
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#a88a6d]/5 rounded-full blur-[120px] pointer-events-none -mr-32 -mt-32 mix-blend-multiply"></div>
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[#e7e5e4]/40 rounded-full blur-[120px] pointer-events-none -ml-32 -mb-32"></div>

                <div className="relative z-10 max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
