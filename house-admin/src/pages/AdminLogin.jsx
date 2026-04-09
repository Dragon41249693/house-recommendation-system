import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [bgIndex, setBgIndex] = useState(0);
    const navigate = useNavigate();

    // Lighter, warmer images for the background carousel
    const bgImages = [
        "https://images.unsplash.com/photo-1600607687940-4e524cb35097?auto=format&fit=crop&w=1920&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80"
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setBgIndex((prev) => (prev + 1) % bgImages.length);
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const trimmedEmail = email.trim();
            const formData = new URLSearchParams();
            formData.append('email', trimmedEmail);
            formData.append('password', password);

            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: formData,
            });

            if (!response.ok) {
                const data = await response.json();
                console.error("Login failed:", data.detail);
                throw new Error(data.detail || 'Access Denied');
            }

            const data = await response.json();

            if (data.role !== 'admin') {
                throw new Error('Unauthorized Access Level');
            }

            localStorage.setItem('admin_token', data.access_token);
            localStorage.setItem('admin_role', data.role);
            localStorage.setItem('admin_name', data.first_name || 'Admin');

            navigate('/');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f5f5f4] flex items-center justify-center relative overflow-hidden">
            {/* Background Carousel - Light Overlay */}
            <div className="absolute inset-0 z-0">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={bgIndex}
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 2 }}
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url("${bgImages[bgIndex]}")` }}
                    />
                </AnimatePresence>
                {/* Light gradient overlay for readability */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#f5f5f4]/95 via-[#f5f5f4]/80 to-[#a88a6d]/10 backdrop-blur-sm"></div>
            </div>

            {/* Login Card - Clean White on Light BG */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="relative z-10 w-full max-w-[440px] p-6"
            >
                <div className="bg-white rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden border border-stone-100">
                    <div className="p-10 text-[#1c1917]">
                        <div className="flex flex-col items-center mb-10">
                            <div className="w-14 h-14 bg-[#f5f5f4] rounded-2xl flex items-center justify-center mb-6 shadow-sm text-[#a88a6d] border border-stone-100">
                                <ShieldCheck size={28} strokeWidth={2} />
                            </div>
                            <h1 className="text-4xl font-black text-center tracking-tighter font-serif italic mb-2 text-[#1c1917]">Command.</h1>
                            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#a88a6d]">Restricted Area</p>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-6">
                            {error && (
                                <p className="text-red-600 text-xs font-bold text-center bg-red-50 p-3 rounded-xl border border-red-100 animate-pulse">
                                    {error}
                                </p>
                            )}

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5 ml-2">Identifier</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="admin@dreamhome.com"
                                        className="w-full px-6 py-4 bg-[#f5f5f4] border border-transparent focus:bg-white focus:border-[#a88a6d] focus:ring-4 focus:ring-[#a88a6d]/10 rounded-2xl outline-none transition-all text-sm font-medium shadow-inner placeholder:text-stone-300 text-[#1c1917]"
                                        autoComplete="off"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5 ml-2">Passkey</label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••••••"
                                        className="w-full px-6 py-4 bg-[#f5f5f4] border border-transparent focus:bg-white focus:border-[#a88a6d] focus:ring-4 focus:ring-[#a88a6d]/10 rounded-2xl outline-none transition-all text-sm font-medium shadow-inner placeholder:text-stone-300 text-[#1c1917]"
                                        autoComplete="new-password"
                                        required
                                    />
                                </div>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.02, boxShadow: "0 20px 40px rgba(28,25,23,0.15)" }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={loading}
                                className="w-full py-5 bg-[#1c1917] hover:bg-black text-white font-black rounded-2xl shadow-xl transition-all text-xs uppercase tracking-[0.15em] flex items-center justify-center gap-3 group mt-4"
                            >
                                {loading ? (
                                    <span className="opacity-70">Authenticating...</span>
                                ) : (
                                    <>
                                        Enter System <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </motion.button>
                        </form>
                    </div>
                    <div className="bg-[#f5f5f4] py-4 text-center border-t border-stone-100">
                        <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest">
                            Secure • v2.4.0
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminLogin;
