import { LogOut, ShoppingBag, X, Trash2, Search, MapPin, Building2, DollarSign, ChevronDown, LayoutDashboard, Download, QrCode, Smartphone } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearch } from '../context/SearchContext';
import { QRCodeSVG } from 'qrcode.react';
import ScannerModal from './ScannerModal';

const Layout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const {
        savedHouses, setSavedHouses,
        country, setCountry
    } = useSearch();

    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [qrModalOpen, setQrModalOpen] = useState(false);
    const [scannerModalOpen, setScannerModalOpen] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);

    useEffect(() => {
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
        });

        window.addEventListener('appinstalled', () => {
            setDeferredPrompt(null);
            setIsInstalled(true);
        });

        if (window.matchMedia('(display-mode: standalone)').matches) {
            setIsInstalled(true);
        }
    }, []);

    const handleInstall = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            setDeferredPrompt(null);
        }
    };

    const email = localStorage.getItem('email');
    const role = localStorage.getItem('role');
    const [basketOpen, setBasketOpen] = useState(false);
    const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const COUNTRIES = [
        { name: 'Nairobi', flag: '🇰🇪', zipPrefix: '00100' },
        { name: 'Mombasa', flag: '🇰🇪', zipPrefix: '80100' },
        { name: 'Kisumu', flag: '🇰🇪', zipPrefix: '40100' },
        { name: 'Nakuru', flag: '🇰🇪', zipPrefix: '20100' },
        { name: 'Eldoret', flag: '🇰🇪', zipPrefix: '30100' }
    ];

    useEffect(() => {
        const handleStorageChange = () => {
            try {
                const saved = localStorage.getItem('savedHouses');
                setSavedHouses(saved ? JSON.parse(saved) : []);
            } catch (e) {
                console.error("Failed to parse savedHouses in storage listener:", e);
            }
        };
        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('favoritesUpdated', handleStorageChange);
        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('favoritesUpdated', handleStorageChange);
        };
    }, [setSavedHouses]);

    // Force light theme
    useEffect(() => {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    }, []);

    const handleSignOut = () => {
        localStorage.clear();
        sessionStorage.clear();
        navigate('/');
    };

    const isSearchPage = location.pathname === '/search';
    const isLandlordPortal = location.pathname.startsWith('/dashboard/landlord') || location.pathname === '/upload';

    return (
        <div className="min-h-screen flex flex-col font-sans bg-white">
            {/* Header - Transparent and floating to overlay hero */}
            {!isLandlordPortal && (
                <header className={`fixed top-0 left-0 right-0 z-50 h-24 flex items-center transition-all duration-300 ${isSearchPage ? 'bg-transparent' : 'bg-white/80 backdrop-blur-xl border-b border-stone-100'}`}>
                    <div className="max-w-7xl mx-auto px-6 w-full">
                        <div className="flex justify-between items-center gap-8">
                            {/* Empty spacer for alignment if logo is removed */}
                            <div className="shrink-0 w-14 h-14" />

                            {/* Navigation Links - Updated with Hover Megamenus */}
                            <div className="hidden lg:flex items-center gap-12">
                                {/* About Us Hover Menu */}
                                <div className="relative group/nav">
                                    <button
                                        className={`text-[13px] font-black uppercase tracking-[0.3em] transition-all duration-300 group-hover/nav:scale-105 ${isSearchPage ? 'text-white/70 hover:text-white' : 'text-stone-500 hover:text-stone-900'}`}
                                    >
                                        About us
                                    </button>
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 pt-6 opacity-0 translate-y-4 pointer-events-none group-hover/nav:opacity-100 group-hover/nav:translate-y-0 group-hover/nav:pointer-events-auto transition-all duration-500 z-[100]">
                                        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-stone-100 p-8 w-96 text-left">
                                            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#8B5FBF] mb-4">Our Mission</h4>
                                            <p className="text-xs text-stone-500 leading-relaxed font-medium mb-6">
                                                We're redefining the search for home using quantum matching algorithms and architectural excellence.
                                            </p>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 bg-stone-50 rounded-2xl">
                                                    <p className="text-[10px] font-black text-stone-900 mb-1">5k+</p>
                                                    <p className="text-[8px] text-stone-400 uppercase tracking-widest font-bold">Curated Units</p>
                                                </div>
                                                <div className="p-4 bg-stone-50 rounded-2xl">
                                                    <p className="text-[10px] font-black text-stone-900 mb-1">98%</p>
                                                    <p className="text-[8px] text-stone-400 uppercase tracking-widest font-bold">Match Rate</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Location Dropdown */}
                                <div className="relative">
                                    <button
                                        onClick={() => setLocationDropdownOpen(!locationDropdownOpen)}
                                        className={`flex items-center gap-2 text-[13px] font-black uppercase tracking-[0.3em] transition-all duration-300 hover:scale-105 ${isSearchPage ? 'text-white/70 hover:text-white' : 'text-stone-500 hover:text-stone-900'}`}
                                    >
                                        <span>{country || 'Location'}</span>
                                        <ChevronDown size={14} />
                                    </button>
                                    <AnimatePresence>
                                        {locationDropdownOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: 10 }}
                                                className="absolute top-full left-0 mt-4 bg-white shadow-2xl rounded-2xl p-2 min-w-[180px] border border-stone-100 z-[100]"
                                            >
                                                {COUNTRIES.map((c) => (
                                                    <button
                                                        key={c.name}
                                                        onClick={() => {
                                                            setCountry(c.name);
                                                            setLocationDropdownOpen(false);
                                                            navigate('/search');
                                                        }}
                                                        className="w-full text-left px-5 py-3 rounded-xl hover:bg-[#8B5FBF]/5 transition-colors flex items-center gap-3 group"
                                                    >
                                                        <span className="text-lg">{c.flag}</span>
                                                        <span className={`text-[11px] font-black uppercase tracking-widest ${country === c.name ? 'text-[#8B5FBF]' : 'text-stone-600 group-hover:text-stone-900'}`}>
                                                            {c.name}
                                                        </span>
                                                    </button>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                {/* Contacts Hover Menu */}
                                <div className="relative group/nav">
                                    <button
                                        className={`text-[13px] font-black uppercase tracking-[0.3em] transition-all duration-300 group-hover/nav:scale-105 ${isSearchPage ? 'text-white/70 hover:text-white' : 'text-stone-500 hover:text-stone-900'}`}
                                    >
                                        Contacts
                                    </button>
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 pt-6 opacity-0 translate-y-4 pointer-events-none group-hover/nav:opacity-100 group-hover/nav:translate-y-0 group-hover/nav:pointer-events-auto transition-all duration-500 z-[100]">
                                        <div className="bg-[#1c1917] rounded-[2.5rem] shadow-2xl p-8 w-80 text-white text-left">
                                            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#C8B6D6] mb-6">Concierge Services</h4>
                                            <div className="space-y-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#C8B6D6]">
                                                        <Building2 size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">HQ Office</p>
                                                        <p className="text-xs font-bold">32 Silicon Avenue, SF</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#C8B6D6]">
                                                        <ShoppingBag size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Direct Line</p>
                                                        <p className="text-xs font-bold">1-800-DREAM-HOME</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Landlord Access */}
                                {(role === 'landlord' || role === 'admin') && (
                                    <Link
                                        to="/dashboard/landlord"
                                        className={`flex items-center gap-2 text-[13px] font-black uppercase tracking-[0.3em] transition-all duration-300 hover:scale-105 ${isSearchPage ? 'text-[#C8B6D6]' : 'text-[#8B5FBF]'}`}
                                    >
                                        <LayoutDashboard size={14} />
                                        <span>Manage Portfolio</span>
                                    </Link>
                                )}
                            </div>

                            {/* Actions & Mobile Menu Toggle */}
                            <div className="flex items-center gap-2 sm:gap-5">
                                <button
                                    onClick={() => setBasketOpen(true)}
                                    className={`relative p-2.5 rounded-xl transition-all outline-none ${isSearchPage ? 'text-white/70 hover:text-white hover:bg-white/10' : 'text-stone-400 hover:text-stone-900'}`}
                                >
                                    <ShoppingBag size={22} strokeWidth={1.5} />
                                    {savedHouses?.length > 0 && (
                                        <span className="absolute top-1 right-1 bg-[#8B5FBF] text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                                            {savedHouses.length}
                                        </span>
                                    )}
                                </button>

                                {email ? (
                                    <button
                                        onClick={handleSignOut}
                                        className="hidden sm:block bg-white text-stone-900 px-6 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest hover:bg-[#8B5FBF] hover:text-white transition-all shadow-lg shadow-stone-200/50"
                                    >
                                        Sign Out
                                    </button>
                                ) : (
                                    <Link
                                        to="/login"
                                        className="hidden sm:block bg-white text-stone-900 px-8 py-3 rounded-full text-[12px] font-black uppercase tracking-widest hover:bg-[#8B5FBF] hover:text-white transition-all shadow-lg active:scale-95"
                                    >
                                        Try Now
                                    </Link>
                                )}

                                {/* App Install / QR Button */}
                                {!isInstalled && (
                                    <button
                                        onClick={() => setQrModalOpen(true)}
                                        className={`p-2.5 rounded-xl transition-all outline-none border ${isSearchPage ? 'text-[#C8B6D6] border-white/20 hover:bg-white/10' : 'text-[#8B5FBF] border-[#8B5FBF]/20 hover:bg-[#8B5FBF]/5'}`}
                                        title="Get Mobile App"
                                    >
                                        <Smartphone size={22} strokeWidth={1.5} />
                                    </button>
                                )}

                                <button
                                    onClick={() => setScannerModalOpen(true)}
                                    className={`p-2.5 rounded-xl transition-all outline-none border ${isSearchPage ? 'text-white border-white/20 hover:bg-white/10' : 'text-stone-900 border-stone-100 hover:bg-stone-50'}`}
                                    title="Scan Property Code"
                                >
                                    <QrCode size={22} strokeWidth={1.5} />
                                </button>

                                {deferredPrompt && (
                                    <button
                                        onClick={handleInstall}
                                        className="hidden md:flex items-center gap-2 bg-[#8B5FBF] text-white px-5 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest hover:bg-[#7a4fa3] transition-all shadow-lg shadow-[#8B5FBF]/20"
                                    >
                                        <Download size={14} />
                                        Install
                                    </button>
                                )}

                                {/* Mobile Menu Toggle */}
                                <button
                                    onClick={() => setMobileMenuOpen(true)}
                                    className={`lg:hidden p-2.5 rounded-xl ${isSearchPage ? 'text-white' : 'text-stone-900'}`}
                                >
                                    <div className="w-6 h-5 flex flex-col justify-between">
                                        <span className="w-full h-[2px] bg-current rounded-full"></span>
                                        <span className="w-2/3 h-[2px] bg-current rounded-full self-end"></span>
                                        <span className="w-full h-[2px] bg-current rounded-full"></span>
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Menu Drawer */}
                    <AnimatePresence>
                        {mobileMenuOpen && (
                            <>
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 bg-stone-900/40 backdrop-blur-md z-[100]" />
                                <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="fixed top-0 right-0 h-full w-full max-w-xs bg-white shadow-2xl z-[101] p-10 flex flex-col">
                                    <button onClick={() => setMobileMenuOpen(false)} className="absolute top-8 right-8 p-3 rounded-2xl bg-stone-50 text-stone-400"><X /></button>

                                    <div className="mt-16 space-y-12">
                                        <div className="space-y-6">
                                            <p className="text-[10px] font-black text-stone-300 uppercase tracking-widest">Navigation</p>
                                            <div className="flex flex-col gap-6">
                                                <button onClick={() => { setMobileMenuOpen(false); navigate('/search'); }} className="text-xl font-black text-stone-900 text-left">Find a Home</button>
                                                <button className="text-xl font-black text-stone-900 text-left">About Us</button>
                                                <button className="text-xl font-black text-stone-900 text-left">Concierge</button>
                                                {(role === 'landlord' || role === 'admin') && (
                                                    <Link to="/dashboard/landlord" onClick={() => setMobileMenuOpen(false)} className="text-xl font-black text-[#8B5FBF] text-left">Manage Portfolio</Link>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <p className="text-[10px] font-black text-stone-300 uppercase tracking-widest">Account</p>
                                            {email ? (
                                                <button onClick={handleSignOut} className="w-full py-4 bg-red-50 text-red-500 rounded-2xl text-[11px] font-black uppercase tracking-widest">Sign Out</button>
                                            ) : (
                                                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block w-full py-4 bg-stone-900 text-white text-center rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl">Get Started</Link>
                                            )}
                                        </div>

                                        <div className="space-y-6">
                                            <p className="text-[10px] font-black text-stone-300 uppercase tracking-widest">App</p>
                                            <div className="grid grid-cols-2 gap-3">
                                                <button
                                                    onClick={() => { setMobileMenuOpen(false); setQrModalOpen(true); }}
                                                    className="py-4 bg-[#8B5FBF]/10 text-[#8B5FBF] rounded-2xl text-[10px] font-black uppercase tracking-widest border border-[#8B5FBF]/20 flex items-center justify-center gap-2"
                                                >
                                                    <Smartphone size={16} /> Get App
                                                </button>
                                                <button
                                                    onClick={() => { setMobileMenuOpen(false); setScannerModalOpen(true); }}
                                                    className="py-4 bg-stone-100 text-stone-900 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-stone-200 flex items-center justify-center gap-2"
                                                >
                                                    <QrCode size={16} /> Scan
                                                </button>
                                            </div>
                                            {deferredPrompt && (
                                                <button
                                                    onClick={() => { setMobileMenuOpen(false); handleInstall(); }}
                                                    className="w-full py-4 bg-[#8B5FBF] text-white rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-[#8B5FBF]/20"
                                                >
                                                    <Download size={16} /> Install Now
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>

                    {/* Basket Drawer Content */}
                    <AnimatePresence>
                        {basketOpen && (
                            <>
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBasketOpen(false)} className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-[60]" />
                                <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[70] p-8 flex flex-col">
                                    <div className="flex items-center justify-between mb-8 pb-6 border-b border-stone-100">
                                        <div>
                                            <h3 className="text-3xl font-black text-stone-900 font-serif italic tracking-tighter">Collection</h3>
                                            <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mt-1">{savedHouses.length} Saved Homes</p>
                                        </div>
                                        <button onClick={() => setBasketOpen(false)} className="p-3 rounded-2xl hover:bg-stone-50 transition-colors"><X /></button>
                                    </div>
                                    <div className="flex-grow overflow-y-auto space-y-6 custom-scrollbar pr-2">
                                        {savedHouses.map(house => (
                                            <div key={house.house_id} className="flex gap-4 p-4 rounded-3xl bg-stone-50 border border-transparent hover:border-[#0d9488]/30 transition-all group">
                                                <img src={house.image_url || `http://localhost:8000/images/${house.house_id}.jpg`} className="w-20 h-20 rounded-2xl object-cover" />
                                                <div className="flex-grow flex flex-col justify-center">
                                                    <h4 className="text-lg font-black text-stone-900 font-serif italic leading-none mb-1">
                                                        KSh ${(house.price * 130).toLocaleString()}
                                                    </h4>
                                                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">ZIP {house.zipcode}</p>
                                                    <button onClick={() => {
                                                        const next = savedHouses.filter(h => h.house_id !== house.house_id);
                                                        localStorage.setItem('savedHouses', JSON.stringify(next));
                                                        setSavedHouses(next);
                                                        window.dispatchEvent(new Event('favoritesUpdated'));
                                                    }} className="mt-2 text-red-500 text-[9px] font-black uppercase tracking-widest flex items-center gap-1 hover:text-red-600 transition-colors"><Trash2 size={10} /> Remove</button>
                                                </div>
                                            </div>
                                        ))}
                                        {savedHouses.length === 0 && <div className="h-full flex flex-col items-center justify-center opacity-30 text-center"><ShoppingBag size={48} className="mb-4" /><p className="text-xs font-black uppercase tracking-widest">Empty Collection</p></div>}
                                    </div>
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>
                </header>
            )}

            {/* Main Content */}
            <main className={`flex-grow bg-white ${!isSearchPage && !isLandlordPortal ? 'pt-24' : ''}`}>
                <Outlet />
            </main>

            {!isLandlordPortal && (
                <footer className="py-32 bg-[#1c1917] border-t border-white/5 relative overflow-hidden mt-auto">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-500">
                        <div className="flex flex-col items-center gap-8 mb-20">
                            <Link to="/" className="text-white font-black tracking-[0.5em] text-3xl italic font-serif">DREAMHOME</Link>

                            {/* About Us Section */}
                            <div id="about-us" className="scroll-mt-32 max-w-3xl mx-auto mb-12">
                                <h4 className="text-white text-xs font-black uppercase tracking-[0.4em] mb-4 text-[#C8B6D6]">About Us</h4>
                                <p className="text-sm leading-relaxed tracking-widest uppercase font-bold opacity-40 italic">
                                    Trusted by the people, for the people. Finding roots since 2026. <br />
                                    We specialize in ultra-modern coastal living, curating the finest vistas <br />
                                    and architectural gems for the discerning homeowner.
                                </p>
                            </div>

                            {/* Contacts & App Section */}
                            <div className="grid md:grid-cols-2 gap-8 w-full max-w-4xl mx-auto">
                                <div id="contacts" className="scroll-mt-32 bg-white/5 p-8 rounded-[3rem] border border-white/10 text-left">
                                    <h4 className="text-white text-xs font-black uppercase tracking-[0.4em] mb-6 text-[#C8B6D6]">Get In Touch</h4>
                                    <div className="grid grid-cols-2 gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-white/60">
                                        <div>
                                            <p className="text-[#C8B6D6] mb-2">Concierge</p>
                                            <p>+1 (800) DREAM-HOME</p>
                                        </div>
                                        <div>
                                            <p className="text-[#C8B6D6] mb-2">Direct Mail</p>
                                            <p>hello@dreamhome.com</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-gradient-to-br from-[#8B5FBF]/20 to-transparent p-8 rounded-[3rem] border border-[#8B5FBF]/20 text-left flex items-center gap-8 group cursor-pointer" onClick={() => setQrModalOpen(true)}>
                                    <div className="bg-white p-3 rounded-2xl shrink-0 group-hover:scale-110 transition-transform">
                                        <QRCodeSVG value={window.location.origin} size={80} />
                                    </div>
                                    <div>
                                        <h4 className="text-white text-xs font-black uppercase tracking-[0.3em] mb-2">Get the App</h4>
                                        <p className="text-[9px] text-white/40 font-bold leading-relaxed uppercase tracking-widest">
                                            Scan to open on mobile <br />
                                            & install DreamHome.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-center flex-wrap gap-x-16 gap-y-6 mb-16 text-[10px] font-black uppercase tracking-[0.4em]">
                            <Link to="#" className="text-white hover:text-[#C8B6D6] transition-colors relative group">
                                Safety <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#C8B6D6] group-hover:w-full transition-all"></span>
                            </Link>
                            <Link to="#" className="text-white hover:text-[#C8B6D6] transition-colors relative group">
                                Privacy <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#C8B6D6] group-hover:w-full transition-all"></span>
                            </Link>
                            <Link to="#" className="text-white hover:text-[#C8B6D6] transition-colors relative group">
                                Terms <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#C8B6D6] group-hover:w-full transition-all"></span>
                            </Link>
                            <Link to="/dashboard/landlord?action=add" className="text-white hover:text-[#C8B6D6] transition-colors relative group">
                                Status <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#C8B6D6] group-hover:w-full transition-all"></span>
                            </Link>
                        </div>
                        <div className="text-[9px] font-mono uppercase tracking-[0.4em] opacity-30">© 2026 DreamHome Ground Recommender. All Rights Reserved.</div>
                    </div>
                </footer>
            )}

            {/* QR Code Discovery Modal */}
            <AnimatePresence>
                {qrModalOpen && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setQrModalOpen(false)}
                            className="absolute inset-0 bg-stone-900/90 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative bg-white rounded-[3rem] p-12 max-w-sm w-full text-center shadow-2xl border border-stone-100"
                        >
                            <button
                                onClick={() => setQrModalOpen(false)}
                                className="absolute top-6 right-6 p-2 text-stone-400 hover:text-stone-900 transition-colors"
                            >
                                <X size={20} />
                            </button>

                            <div className="mb-8">
                                <div className="w-20 h-20 bg-stone-100 rounded-3xl flex items-center justify-center mx-auto mb-6 text-[#8B5FBF]">
                                    <Smartphone size={32} />
                                </div>
                                <h3 className="text-3xl font-black text-stone-900 tracking-tighter italic font-serif leading-none mb-3">Install App.</h3>
                                <p className="text-stone-500 text-[11px] font-bold uppercase tracking-widest px-4">
                                    Scan this code with your phone camera to open DreamHome on mobile and install it.
                                </p>
                            </div>

                            <div className="bg-stone-50 p-8 rounded-[2rem] border-2 border-stone-100 inline-block mb-8 relative group">
                                <QRCodeSVG
                                    value={window.location.origin}
                                    size={200}
                                    fgColor="#1c1917"
                                    level="H"
                                    includeMargin={false}
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-white/10 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity rounded-[2rem]">
                                    <div className="bg-[#8B5FBF] text-white p-3 rounded-full shadow-lg">
                                        <QrCode size={24} />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-emerald-700">
                                    <p className="text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
                                        <Download size={12} /> PWA Technology Enabled
                                    </p>
                                </div>
                                <p className="text-[9px] text-stone-400 font-bold uppercase tracking-[0.2em]">
                                    Supports iOS Safari & Chrome Android
                                </p>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <ScannerModal isOpen={scannerModalOpen} onClose={() => setScannerModalOpen(false)} />
        </div>
    );
};

export default Layout;
