import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle, ArrowRight, ShieldCheck, Phone, FileCheck, Search, Menu, X, Globe, ChevronDown, Eye, LogIn, Users, Home, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';

const XIcon = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
    </svg>
);

const Landing = () => {
    const navigate = useNavigate();
    const [role, setRole] = useState('user'); // 'user' or 'landlord'
    const [isLogin, setIsLogin] = useState(false); // Toggle between Login and Register
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [bgIndex, setBgIndex] = useState(0);

    // Form inputs
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [phone, setPhone] = useState(''); // New for landlord
    const [status, setStatus] = useState({ loading: false, error: '', success: '' });

    const bgImages = [
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1920&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1920&q=80",
        "https://images.unsplash.com/photo-1600607687940-4e524cb35097?auto=format&fit=crop&w=1920&q=80"
    ];

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);

        const interval = setInterval(() => {
            setBgIndex((prev) => (prev + 1) % bgImages.length);
        }, 6000);

        // Auto-redirect if already logged in
        const token = localStorage.getItem('token');
        if (token) {
            const userRole = localStorage.getItem('role');
            navigate(userRole === 'landlord' ? '/upload' : '/search');
        }

        return () => {
            window.removeEventListener('scroll', handleScroll);
            clearInterval(interval);
        };
    }, [navigate]);

    const scrollToAuth = () => {
        document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' });
    };

    const scrollToAbout = () => {
        document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' });
    };

    const scrollToContact = () => {
        document.getElementById('contact-section')?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        console.log("handleAuth triggered", { isLogin, email, role });
        setStatus({ loading: true, error: '', success: '' });

        if (!isLogin && password !== confirmPassword) {
            setStatus({ loading: false, error: 'Passwords do not match', success: '' });
            return;
        }

        try {
            // Using /api prefix to route through Vite proxy to http://127.0.0.1:8000
            const endpoint = isLogin ? '/api/login' : '/api/register';
            let body;
            let headers = {};

            if (isLogin) {
                const trimmedEmail = email.trim();
                const trimmedPassword = password.trim();
                const params = new URLSearchParams();
                params.append('email', trimmedEmail);
                params.append('password', trimmedPassword);
                body = params;
                headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
            } else {
                body = JSON.stringify({
                    email: email.trim(),
                    password: password.trim(),
                    role,
                    first_name: firstName,
                    last_name: lastName,
                    phone: role === 'landlord' ? phone : null
                });
                headers = { 'Content-Type': 'application/json' };
            }

            console.log(`Sending request to ${endpoint}`, { headers: headers });

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: headers,
                body: body
            });

            const data = await response.json();
            console.log("Auth response:", data);

            if (response.ok) {
                if (isLogin) {
                    localStorage.setItem('token', data.access_token);
                    localStorage.setItem('role', data.role);
                    localStorage.setItem('email', email);
                    localStorage.setItem('firstName', data.first_name || '');
                    setStatus({ loading: false, error: '', success: 'Welcome back! Entering DreamHome...' });
                    setTimeout(() => navigate(data.role === 'landlord' ? '/dashboard/landlord' : '/search'), 1200);
                } else {
                    localStorage.setItem('token', data.access_token);
                    localStorage.setItem('role', data.user.role);
                    localStorage.setItem('email', data.user.email);
                    localStorage.setItem('firstName', data.user.first_name || '');
                    setStatus({ loading: false, error: '', success: 'Group identity created! Redirecting...' });
                    setTimeout(() => navigate(data.user.role === 'landlord' ? '/dashboard/landlord' : '/search'), 1200);
                }
            } else {
                console.error("Auth Fail Details:", data);
                let errorMsg = 'Authentication failed. Please try again.';

                // Handle 401 specifically for login
                if (response.status === 401 && isLogin) {
                    errorMsg = 'Invalid email or password. Please check your credentials and try again.';
                } else if (data.detail) {
                    if (typeof data.detail === 'string') {
                        errorMsg = data.detail;

                        // Actionable UX for existing users
                        if (errorMsg.toLowerCase().includes('already registered')) {
                            errorMsg = "This email is already registered. Switching you to the Log In form...";

                            // Automatically flip to login mode after a brief delay for a smoother experience
                            setTimeout(() => {
                                setIsLogin(true);
                                setStatus(prev => ({ ...prev, error: '' }));
                            }, 2500);
                        }
                    } else if (Array.isArray(data.detail)) {
                        errorMsg = data.detail[0]?.msg || JSON.stringify(data.detail);
                    }
                }

                setStatus({ loading: false, error: errorMsg, success: '' });
            }
        } catch (err) {
            console.error("Auth Exception:", err);
            setStatus({ loading: false, error: `Network Error: ${err.message}. Ensure backend is running at 127.0.0.1:8000`, success: '' });
        }
    };

    return (
        <div className="min-h-screen relative bg-[#F5F1E8]">
            {/* Fixed Full Page Background Carousel */}
            <div className="fixed inset-0 z-0">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={bgIndex}
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 2.5, ease: "easeInOut" }}
                        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                        style={{ backgroundImage: `url("${bgImages[bgIndex]}")` }}
                    />
                </AnimatePresence>
                {/* Subtle light overlay for character */}
                <div className="absolute inset-0 bg-[#F5F1E8]/70 backdrop-blur-[2px]"></div>
            </div>

            {/* Content wrapper with relative positioning */}
            <div className="relative z-10 text-[#1c1917] selection:bg-[#C8B6D6] selection:text-white">
                {/* Navbar */}
                <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'bg-white/95 backdrop-blur-xl py-4 shadow-sm border-b border-stone-100' : 'bg-transparent py-6'}`}>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between">
                            <Link to="/" className="flex items-center gap-3 group">
                                <motion.div
                                    initial={{ rotate: 0 }}
                                    whileHover={{ rotate: 12 }}
                                    className="w-12 h-12 flex items-center justify-center transition-all bg-[#C8B6D6] overflow-hidden rounded-2xl shadow-lg border-2 border-white"
                                >
                                    <img src="/logo-neon.png" alt="DreamHome" className="w-full h-full object-cover" />
                                </motion.div>
                                <span className="text-3xl font-black tracking-tighter text-[#1c1917] font-serif italic group-hover:text-[#8B5FBF] transition-colors">DreamHome</span>
                            </Link>

                            {/* Desktop Menu */}
                            <div className="hidden lg:flex items-center gap-12">
                                <button onClick={() => navigate('/search')} className="text-sm font-black uppercase tracking-widest text-stone-500 hover:text-[#1c1917] transition-colors">Listings</button>
                                <button onClick={scrollToAbout} className="text-sm font-black uppercase tracking-widest text-stone-500 hover:text-[#1c1917] transition-colors">Curated Narrative</button>
                                <button onClick={scrollToContact} className="text-sm font-black uppercase tracking-widest text-stone-500 hover:text-[#1c1917] transition-colors">Reach Out</button>
                                <button onClick={() => { setRole('landlord'); scrollToAuth(); }} className="text-sm font-black uppercase tracking-widest text-stone-500 hover:text-[#1c1917] transition-colors">Landlord Hub</button>
                            </div>

                            {/* CTA Buttons */}
                            <div className="hidden lg:flex items-center gap-4">
                                <button onClick={() => { setIsLogin(true); scrollToAuth(); }} className="px-8 py-3.5 text-sm font-black uppercase tracking-widest text-[#1c1917] hover:bg-stone-100 rounded-2xl transition-all">
                                    Log In 
                                </button>
                                <motion.button
                                    whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(200,182,214,0.4)" }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => { setIsLogin(false); scrollToAuth(); }}
                                    className="bg-gradient-to-r from-[#C8B6D6] to-[#A8C5A4] text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all shadow-xl"
                                >
                                    Initiate Journey
                                </motion.button>
                            </div>

                            {/* Mobile Menu Button */}
                            <div className="lg:hidden flex items-center">
                                <button
                                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                    className="text-gray-300 hover:text-white"
                                >
                                    {mobileMenuOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Menu */}
                    {mobileMenuOpen && (
                        <div className="lg:hidden bg-[#1c1917] border-b border-[#44403c] px-4 pt-2 pb-6 space-y-4">
                            <button onClick={() => { navigate('/search'); setMobileMenuOpen(false); }} className="block w-full text-left py-2 text-lg font-medium text-gray-400">Listings</button>
                            <button onClick={() => { scrollToAbout(); setMobileMenuOpen(false); }} className="block w-full text-left py-2 text-lg font-medium text-gray-400">About</button>
                            <button onClick={() => { scrollToContact(); setMobileMenuOpen(false); }} className="block w-full text-left py-2 text-lg font-medium text-gray-400">Contact</button>
                            <button onClick={() => { setRole('landlord'); scrollToAuth(); setMobileMenuOpen(false); }} className="block w-full text-left py-2 text-lg font-medium text-gray-400">Landlords</button>
                            <hr className="border-[#44403c]" />
                            <div className="flex flex-col gap-4 pt-2">
                                <button onClick={() => { setIsLogin(true); scrollToAuth(); setMobileMenuOpen(false); }} className="w-full text-center py-3 text-gray-300 font-bold border border-[#44403c] rounded-lg">Log In</button>
                                <button onClick={() => { scrollToAuth(); setMobileMenuOpen(false); }} className="w-full text-center py-3 bg-[#a88a6d] text-white font-bold rounded-lg">Start Searching</button>
                            </div>
                        </div>
                    )}
                </nav>

                {/* Hero Section */}
                <div className="relative pt-32 pb-20 lg:pt-56 lg:pb-32 min-h-[90vh] flex items-center overflow-hidden">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid lg:grid-cols-2 gap-20 items-center">
                        {/* Left Column */}
                        <div className="text-center lg:text-left">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5 }}
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-stone-100 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-8 text-[#8B5FBF] shadow-sm"
                            >
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8B5FBF] opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#8B5FBF]"></span>
                                </span>
                                142 New Sanctuaries found Today
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2, duration: 0.8 }}
                                className="text-6xl lg:text-[6rem] font-black text-[#1c1917] tracking-tight mb-8 leading-[0.95] font-serif italic"
                            >
                                Find Your <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C8B6D6] to-[#A8C5A4]">Dream House</span>
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4, duration: 0.8 }}
                                className="text-xl lg:text-2xl text-stone-500 mb-12 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium"
                            >
                                Discover verified homes with direct landlord connections. Your journey to a perfect living space starts with absolute transparency.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6, duration: 0.8 }}
                                className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start"
                            >
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={scrollToAuth}
                                    className="px-12 py-6 bg-[#1c1917] text-white font-black rounded-3xl transition-all shadow-2xl hover:shadow-[#1c1917]/20 uppercase tracking-widest text-[11px]"
                                >
                                    Start Exploring
                                </motion.button>
                            </motion.div>
                        </div>

                        {/* Right Column: Signup Card */}
                        <motion.div
                            id="auth-section"
                            initial={{ opacity: 0, scale: 0.9, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ delay: 0.3, duration: 0.8 }}
                            className="w-full max-w-[480px] mx-auto lg:ml-auto"
                        >
                            <div className="bg-white rounded-[3rem] p-10 lg:p-14 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] border border-stone-50">
                                <h2 className="text-4xl font-black text-[#1c1917] text-center mb-10 tracking-tighter font-serif italic">
                                    {isLogin ? 'Welcome Back' : 'Join DreamHome'}
                                </h2>

                                <div className="flex gap-2 mb-10 bg-stone-50 p-2 rounded-2xl">
                                    <button
                                        onClick={() => setRole('user')}
                                        className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${role === 'user' ? 'bg-white shadow-md text-[#1c1917]' : 'text-stone-400 hover:text-stone-600'}`}
                                    >
                                        Seeker
                                    </button>
                                    <button
                                        onClick={() => setRole('landlord')}
                                        className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${role === 'landlord' ? 'bg-white shadow-md text-[#1c1917]' : 'text-stone-400 hover:text-stone-600'}`}
                                    >
                                        Landlord
                                    </button>
                                </div>

                                    <div className="grid grid-cols-3 gap-4 mb-10">
                                        {[
                                            { icon: "https://www.svgrepo.com/show/475656/google-color.svg", name: "Google" },
                                            { component: <XIcon />, name: "X" },
                                            { icon: "https://www.svgrepo.com/show/475647/facebook-color.svg", name: "Facebook" }
                                        ].map((social, idx) => (
                                            <motion.button
                                                key={idx}
                                                whileHover={{ y: -2, scale: 1.05 }}
                                                className="flex items-center justify-center py-4 border border-stone-100 rounded-2xl transition-all text-[#1c1917] bg-stone-50 hover:bg-stone-100"
                                                onClick={(e) => e.preventDefault()}
                                            >
                                                {social.icon ? <img src={social.icon} className="w-6 h-6" alt={social.name} /> : social.component}
                                            </motion.button>
                                        ))}
                                    </div>

                                    <div className="relative mb-10 text-center">
                                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-stone-100"></div></div>
                                        <span className="relative px-6 bg-white text-stone-400 text-sm font-bold uppercase tracking-widest">or</span>
                                    </div>

                                    <form className="space-y-6" onSubmit={handleAuth}>
                                        {status.error && <p className="text-red-500 text-xs text-center font-bold bg-red-50 p-3 rounded-xl border border-red-100">{status.error}</p>}
                                        {status.success && <p className="text-green-600 text-xs text-center font-bold bg-green-50 p-3 rounded-xl border border-green-100">{status.success}</p>}

                                        <div className="space-y-4">
                                            {!isLogin && (
                                                <div className="grid grid-cols-2 gap-4">
                                                    <input
                                                        type="text"
                                                        value={firstName}
                                                        onChange={(e) => setFirstName(e.target.value)}
                                                        placeholder="First Name"
                                                        className="w-full px-8 py-5 bg-stone-50 border border-stone-100 focus:border-[#C8B6D6] rounded-2xl outline-none transition-all text-lg font-medium text-[#1c1917] placeholder-stone-300"
                                                        required
                                                    />
                                                    <input
                                                        type="text"
                                                        value={lastName}
                                                        onChange={(e) => setLastName(e.target.value)}
                                                        placeholder="Last Name"
                                                        className="w-full px-8 py-5 bg-stone-50 border border-stone-100 focus:border-[#C8B6D6] rounded-2xl outline-none transition-all text-lg font-medium text-[#1c1917] placeholder-stone-300"
                                                        required
                                                    />
                                                </div>
                                            )}
                                            <input
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="Email Address"
                                                className="w-full px-8 py-5 bg-stone-50 border border-stone-100 focus:border-[#C8B6D6] rounded-2xl outline-none transition-all text-lg font-medium text-[#1c1917] placeholder-stone-300"
                                                required
                                            />

                                            {!isLogin && role === 'landlord' && (
                                                <div className="space-y-2">
                                                    <input
                                                        type="tel"
                                                        value={phone}
                                                        onChange={(e) => setPhone(e.target.value)}
                                                        placeholder="Phone Number"
                                                        className="w-full px-8 py-5 bg-stone-50 border border-stone-100 focus:border-[#C8B6D6] rounded-2xl outline-none transition-all text-lg font-bold text-[#1c1917] placeholder-stone-300"
                                                        required
                                                    />
                                                </div>
                                            )}

                                            <input
                                                type="password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="Password"
                                                className="w-full px-8 py-5 bg-stone-50 border border-stone-100 focus:border-[#C8B6D6] rounded-2xl outline-none transition-all text-lg font-medium text-[#1c1917] placeholder-stone-300"
                                                required
                                            />
                                        </div>

                                        <motion.button
                                            whileHover={{ y: -4, scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            type="submit"
                                            disabled={status.loading}
                                            className="w-full py-6 bg-[#1c1917] text-white font-black rounded-3xl shadow-xl transition-all text-lg mt-6 uppercase tracking-widest"
                                        >
                                            {status.loading ? 'Processing...' : (isLogin ? 'Enter DreamHome' : 'Join our Group')}
                                        </motion.button>
                                    </form>

                                    <div className="mt-10 text-center">
                                        <button
                                            onClick={(e) => { e.preventDefault(); setIsLogin(!isLogin); }}
                                            className="text-[11px] font-black uppercase tracking-widest text-stone-400 hover:text-[#1c1917] transition-colors flex items-center justify-center gap-2 mx-auto"
                                        >
                                            {isLogin ? "New here? Join the community" : "Already a member? Sign in"}
                                            <ArrowRight className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>
                        </motion.div>
                    </div>
                </div>

                {/* Featured Houses Advertisement Section */}
                <section id="featured-section" className="relative py-32 overflow-hidden bg-[#1c1917]/30 backdrop-blur-md">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
                            <div>
                                <span className="text-[#C8B6D6] text-[10px] font-black uppercase tracking-[0.4em] mb-4 block">Avant-Garde Selection</span>
                                <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter italic font-serif leading-none">
                                    Featured <span className="text-[#C8B6D6]">Sanctuaries</span>
                                </h2>
                            </div>
                            <p className="text-gray-400 max-w-md font-medium italic text-lg leading-relaxed">
                                A curated glimpse into the architectural masterpieces currently available on our platform. Join us to explore the full collection.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                            {[
                                {
                                    id: 1,
                                    title: "The Onyx Villa",
                                    price: "KSh 250,000",
                                    location: "Karen, Nairobi",
                                    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=800"
                                },
                                {
                                    id: 2,
                                    title: "Azure Heights",
                                    price: "KSh 180,000",
                                    location: "Nyali, Mombasa",
                                    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800"
                                },
                                {
                                    id: 3,
                                    title: "Crestwood Estate",
                                    price: "KSh 320,000",
                                    location: "Runda, Nairobi",
                                    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800"
                                }
                            ].map((house) => (
                                <motion.div
                                    key={house.id}
                                    whileHover={{ y: -20 }}
                                    className="group cursor-pointer"
                                    onClick={scrollToAuth}
                                >
                                    <div className="relative aspect-[4/5] rounded-[3rem] overflow-hidden mb-8 shadow-2xl border border-white/10 group-hover:border-[#C8B6D6]/30 transition-colors">
                                        <img src={house.image} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={house.title} />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#1c1917]/90 via-transparent to-transparent opacity-80" />
                                        <div className="absolute bottom-10 left-10">
                                            <p className="text-white/70 text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                                                <MapPin size={10} className="text-[#C8B6D6]" /> {house.location}
                                            </p>
                                            <h3 className="text-white text-3xl font-black italic font-serif tracking-tighter">{house.title}</h3>
                                        </div>
                                        <div className="absolute top-8 right-8 bg-black/40 backdrop-blur-md px-6 py-3 rounded-full border border-white/20">
                                            <span className="text-white text-xs font-black uppercase tracking-widest">{house.price}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between px-4">
                                        <span className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Premium Listing</span>
                                        <motion.span
                                            whileHover={{ scale: 1.2 }}
                                            className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-[#C8B6D6] border border-white/10 group-hover:bg-[#8B5FBF] group-hover:text-white transition-all shadow-xl"
                                        >
                                            <ArrowRight size={20} />
                                        </motion.span>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* About Narrative Section */}
                <div id="about-section" className="relative py-32 overflow-hidden">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#a88a6d]/5 rounded-full blur-[120px] -mr-64 -mt-64"></div>
                    <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px] -ml-64 -mb-64"></div>

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <div className="grid lg:grid-cols-2 gap-24 items-center">
                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8 }}
                            >
                                <h2 className="text-sm font-black uppercase tracking-[0.5em] text-[#8B5FBF] mb-6">Our Mission</h2>
                                <h3 className="text-5xl lg:text-7xl font-black text-[#1c1917] mb-10 leading-[1.1] font-serif italic tracking-tighter">
                                    Redefining the <br />
                                    <span className="text-[#C8B6D6]">Art of Living</span>
                                </h3>
                                <p className="text-xl text-stone-500 leading-relaxed mb-8 font-light italic">
                                    DreamHome was born out of a simple realization: finding a home should be as beautiful as living in one. We've built a platform where AI meets humanity, ensuring every recommendation isn't just a house, but a potential legacy.
                                </p>
                                <div className="space-y-6 mb-12">
                                    {[
                                        "Community-Verified Listings",
                                        "AI-Powered Smart Recommendations",
                                        "Direct Landlord Transparency",
                                        "Security and Trust by Design"
                                    ].map((step, idx) => (
                                        <div key={idx} className="flex items-center gap-4 group">
                                            <div className="w-6 h-6 rounded-full border border-[#C8B6D6] flex items-center justify-center group-hover:bg-[#C8B6D6] transition-all">
                                                <CheckCircle className="w-4 h-4 text-[#C8B6D6] group-hover:text-white" />
                                            </div>
                                            <span className="text-lg font-medium text-stone-600 group-hover:text-[#1c1917] transition-colors uppercase tracking-widest text-[11px] font-black">{step}</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8 }}
                                className="relative"
                            >
                                <div className="aspect-square rounded-[4rem] overflow-hidden shadow-2xl border border-white/10 group">
                                    <img
                                        src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
                                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                                        alt="Modern Luxury Home"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#1c1917] via-transparent to-transparent opacity-60"></div>
                                    <div className="absolute bottom-12 left-12 right-12">
                                        <div className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-white/20">
                                            <p className="text-3xl font-serif italic text-white mb-2">"Found my ground in 3 picks."</p>
                                            <p className="text-sm font-black uppercase tracking-widest text-[#C8B6D6]">— Sarah J., Member since 2026</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>

                {/* Feature Grid (Tagging it as 'Features' now) */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 bg-[#1c1917]/50 rounded-[4rem] border border-white/5 mb-32">
                    <div className="text-center mb-20">
                        <h2 className="text-5xl lg:text-7xl font-black mb-8 text-white font-serif italic tracking-tighter">A Foundation of Trust</h2>
                        <p className="text-2xl text-[#a8a29e] max-w-3xl mx-auto font-light leading-relaxed">Join thousands finding their ground through community-verified homes. Built for real people, by real people.</p>
                    </div>

                    <div className="grid md:grid-cols-4 gap-8">
                        {[
                            { icon: <Phone />, title: "Direct Choice", color: "from-amber-600/20", desc: "No middleman. Speak to the landlord directly from the house profile." },
                            { icon: <FileCheck />, title: "Real Checks", color: "from-stone-600/20", desc: "Every house is checked by the group for safety and security." },
                            { icon: <ShieldCheck />, title: "No Bots", color: "from-blue-600/20", desc: "Just real neighbors finding real permanent ground." },
                            { icon: <Search />, title: "Direct Match", color: "from-emerald-600/20", desc: "Find homes that actually match your real household needs." }
                        ].map((feature, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -15, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}
                                className={`relative p-10 rounded-[2.5rem] bg-gradient-to-br ${feature.color} to-transparent border border-white/5 overflow-hidden group transition-all duration-500 backdrop-blur-sm`}
                            >
                                <div className="absolute top-0 right-0 p-6 opacity-30 group-hover:scale-110 transition-transform duration-500">
                                    <feature.icon.type className="w-24 h-24 text-white/10" />
                                </div>
                                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-8 text-[#C8B6D6] border border-white/10 group-hover:bg-[#8B5FBF] group-hover:text-white group-hover:scale-110 transition-all duration-500 shadow-xl">
                                    {feature.icon}
                                </div>
                                <h3 className="text-2xl font-black mb-4 text-white uppercase tracking-tighter">{feature.title}</h3>
                                <p className="text-[#a8a29e] text-base leading-relaxed font-medium">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* CTA Widget */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-32">
                    <div className="bg-[#a88a6d] rounded-[4rem] p-16 lg:p-28 relative overflow-hidden flex flex-col items-center shadow-[0_40px_100px_-20px_rgba(168,138,109,0.5)]">
                        <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12 scale-150">
                            <Home className="w-80 h-80" />
                        </div>
                        <div className="absolute bottom-0 left-0 p-10 opacity-10 -rotate-12 scale-150">
                            <MapPin className="w-80 h-80" />
                        </div>
                        <h2 className="text-5xl lg:text-7xl font-black text-white text-center mb-16 relative z-10 leading-[1.1] font-serif italic tracking-tighter">
                            Ready to find your <br className="hidden lg:block" /> permanent ground?
                        </h2>
                        <div className="flex flex-col sm:flex-row gap-8 relative z-10">
                            <motion.button
                                whileHover={{ scale: 1.05, y: -5 }}
                                onClick={() => { setIsLogin(false); setRole('user'); scrollToAuth(); }}
                                className="px-16 py-7 bg-[#1c1917] text-white font-black rounded-3xl text-2xl shadow-2xl hover:bg-black transition-all uppercase tracking-widest"
                            >
                                Join as Member
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05, y: -5 }}
                                onClick={() => { setIsLogin(false); setRole('landlord'); scrollToAuth(); }}
                                className="px-16 py-7 bg-white text-[#1c1917] font-black rounded-3xl text-2xl shadow-2xl hover:bg-gray-50 transition-all uppercase tracking-widest"
                            >
                                List as Landlord
                            </motion.button>
                        </div>
                    </div>
                </div>

                {/* Contact Section */}
                <div id="contact-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 relative">
                    <div className="grid lg:grid-cols-3 gap-16">
                        <div className="lg:col-span-1">
                            <h2 className="text-sm font-black uppercase tracking-[0.5em] text-[#a88a6d] mb-6 italic font-serif">Get in Touch</h2>
                            <h3 className="text-5xl font-black text-white mb-8 leading-tight tracking-tighter">Let's start your <br /> <span className="text-[#a88a6d]">Journey</span></h3>
                            <p className="text-gray-400 text-lg leading-relaxed mb-12 font-medium">Have questions? Our team is available 24/7 to help you find your roots.</p>

                            <div className="space-y-8">
                                {[
                                    { icon: <MapPin />, label: "Location", val: "Nairobi, Kenya" },
                                    { icon: <Phone />, label: "Direct Support", val: "+254 700 000 000" },
                                    { icon: <Globe />, label: "Office Admin", val: "njeriruthn18@gmail.com" }
                                ].map((info, idx) => (
                                    <div key={idx} className="flex items-center gap-6 group cursor-pointer">
                                        <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center group-hover:bg-[#a88a6d]/20 transition-all border border-white/10 group-hover:border-[#a88a6d]/30">
                                            <div className="text-[#a88a6d]">{info.icon}</div>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase tracking-widest font-black text-gray-500 mb-1">{info.label}</p>
                                            <p className="text-white font-bold group-hover:text-[#a88a6d] transition-colors">{info.val}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="lg:col-span-2">
                            <div className="bg-white/5 backdrop-blur-xl p-12 lg:p-16 rounded-[3rem] border border-white/10 shadow-3xl">
                                <form className="grid grid-cols-1 md:grid-cols-2 gap-8" onSubmit={async (e) => {
                                    e.preventDefault();
                                    const formData = new FormData(e.target);
                                    const messageData = {
                                        name: formData.get('name'),
                                        email: formData.get('email'),
                                        message: formData.get('message')
                                    };
                                    try {
                                        const res = await fetch('/api/contact', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify(messageData)
                                        });
                                        if (res.ok) {
                                            alert("Message sent successfully!");
                                            e.target.reset();
                                        } else {
                                            alert("Failed to send message.");
                                        }
                                    } catch (err) {
                                        console.error(err);
                                        alert("Network error. Could not send.");
                                    }
                                }}>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Full Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            required
                                            placeholder="Name"
                                            className="w-full bg-[#1c1917]/50 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-[#a88a6d] transition-all font-medium"
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            placeholder="email@example.com"
                                            className="w-full bg-[#1c1917]/50 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-[#a88a6d] transition-all font-medium"
                                        />
                                    </div>
                                    <div className="space-y-4 md:col-span-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Message</label>
                                        <textarea
                                            placeholder="Tell us about your dream home..."
                                            name="message"
                                            required
                                            rows="4"
                                            className="w-full bg-[#1c1917]/50 border border-white/10 rounded-2xl py-6 px-8 text-white focus:outline-none focus:border-[#a88a6d] transition-all font-medium resize-none shadow-inner"
                                        ></textarea>
                                    </div>
                                    <motion.button
                                        type="submit"
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="md:col-span-2 py-5 bg-[#a88a6d] text-[#1c1917] font-black rounded-2xl text-lg uppercase tracking-widest shadow-xl hover:shadow-[#a88a6d]/20 transition-all font-bold"
                                    >
                                        Send Message
                                    </motion.button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile App QR Section */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 border-t border-white/5">
                    <div className="grid lg:grid-cols-2 gap-20 items-center">
                        <div className="text-center lg:text-left">
                            <h2 className="text-sm font-black uppercase tracking-[0.5em] text-[#C8B6D6] mb-6">Elite Experience</h2>
                            <h3 className="text-5xl lg:text-[5.5rem] font-black text-white mb-10 leading-[1.1] font-serif italic tracking-tighter">
                                Go Mobile with the <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C8B6D6] to-[#A8C5A4]">DreamHome App</span>
                            </h3>
                            <p className="text-xl text-gray-400 leading-relaxed mb-12 font-medium italic">
                                Scan the code to access your personalized house recommender anywhere. Get real-time alerts, direct landlord chat, and elite map navigation in the palm of your hand.
                            </p>
                            <div className="flex flex-wrap justify-center lg:justify-start gap-12">
                                <div className="flex flex-col items-center gap-4">
                                    <div className="bg-white p-6 rounded-[3rem] shadow-[0_25px_60px_-15px_rgba(200,182,214,0.4)] border-4 border-white group hover:border-[#C8B6D6] transition-all duration-500 hover:scale-105">
                                        <QRCodeSVG value={window.location.origin} size={180} />
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#C8B6D6] bg-[#C8B6D6]/10 px-4 py-2 rounded-full">Scan to Open App</span>
                                </div>
                                <div className="space-y-6 max-w-sm pt-4">
                                    {[
                                        "Seamless Map Discovery",
                                        "Instant Push Notifications",
                                        "Direct Verified Contacts",
                                        "Saved Elites Access"
                                    ].map((feat, idx) => (
                                        <div key={idx} className="flex items-center gap-4 group hover:translate-x-3 transition-transform">
                                            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-[#8B5FBF] to-[#6FA86B]"></div>
                                            <span className="text-[11px] font-black text-white/70 uppercase tracking-[0.2em] group-hover:text-white transition-colors">{feat}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="relative flex justify-center lg:justify-end">
                            <motion.div
                                initial={{ y: 50, opacity: 0 }}
                                whileInView={{ y: 0, opacity: 1 }}
                                className="relative w-[340px] h-[680px] bg-[#1c1917] rounded-[4rem] border-[12px] border-[#312e2b] shadow-[0_60px_120px_-30px_rgba(0,0,0,1)] overflow-hidden"
                            >
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-7 bg-[#312e2b] rounded-b-3xl z-20"></div>
                                <div className="absolute inset-0 z-10 p-2">
                                    <div className="w-full h-full rounded-[3.2rem] bg-cover bg-center" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800")' }}>
                                        <div className="absolute inset-0 bg-black/50 backdrop-blur-[4px] flex flex-col items-center justify-center p-10">
                                            <div className="text-center p-12 bg-black/80 backdrop-blur-2xl rounded-[3rem] border border-white/20 shadow-2xl">
                                                <div className="w-20 h-20 bg-gradient-to-br from-[#8B5FBF] to-[#6FA86B] rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
                                                    <Home className="w-10 h-10 text-white" />
                                                </div>
                                                <h4 className="text-2xl font-black mb-4 font-serif italic text-white leading-none">VVIP Search</h4>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-loose">Access the community <br /> from anywhere</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>

                <footer className="py-24 bg-[#1c1917] border-t border-white/5 relative overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-500">
                        <div className="flex flex-col items-center gap-8 mb-16">
                            <Link to="/" className="text-white font-black tracking-[0.5em] text-3xl italic font-serif">DREAMHOME</Link>
                            <p className="max-w-md mx-auto text-sm leading-relaxed tracking-widest uppercase font-bold opacity-40 italic">
                                Trusted by the people, for the people. <br /> Finding roots since 2026.
                            </p>
                        </div>
                        <div className="flex justify-center flex-wrap gap-x-16 gap-y-6 mb-16 text-[10px] font-black uppercase tracking-[0.4em]">
                            <Link to="#" className="text-white hover:text-[#a88a6d] transition-colors relative group">
                                Safety <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#a88a6d] group-hover:w-full transition-all"></span>
                            </Link>
                            <Link to="#" className="text-white hover:text-[#a88a6d] transition-colors relative group">
                                Privacy <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#a88a6d] group-hover:w-full transition-all"></span>
                            </Link>
                            <Link to="#" className="text-white hover:text-[#a88a6d] transition-colors relative group">
                                Terms <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#a88a6d] group-hover:w-full transition-all"></span>
                            </Link>
                            <Link to="#" className="text-white hover:text-[#a88a6d] transition-colors relative group">
                                Status <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#a88a6d] group-hover:w-full transition-all"></span>
                            </Link>
                        </div>
                        <div className="text-[9px] font-mono uppercase tracking-[0.4em] opacity-30">© 2026 DreamHome Ground Recommender. All Rights Secured.</div>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default Landing;
