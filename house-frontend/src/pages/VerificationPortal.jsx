import { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldCheck, Phone, User, FileText, Camera, CheckCircle2, AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VerificationPortal = () => {
    const [step, setStep] = useState(1); // 1: Phone, 2: Identity, 3: Success
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });

    // User data from local storage to check status
    const [user, setUser] = useState(null);

    // Form states
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [files, setFiles] = useState({
        national_id: null,
        kra_pin: null,
        selfie: null
    });

    useEffect(() => {
        // Fetch current user status
        const fetchUser = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('/api/users/me', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setUser(response.data);
                if (response.data.phone_verified && response.data.verification_status === 'pending') {
                    setStep(2);
                } else if (response.data.verification_status === 'verified') {
                    setStep(3);
                }
            } catch (err) {
                console.error("Error fetching user:", err);
            }
        };
        fetchUser();
    }, []);

    const handlePhoneVerify = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const formData = new URLSearchParams();
            formData.append('otp', otp);
            const token = localStorage.getItem('token');
            await axios.post('/api/verify-phone', formData, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setStatus({ type: 'success', message: 'Phone number verified!' });
            setTimeout(() => {
                setStep(2);
                setStatus({ type: '', message: '' });
            }, 1500);
        } catch (err) {
            setStatus({ type: 'error', message: err.response?.data?.detail || 'Verification failed' });
        } finally {
            setLoading(false);
        }
    };

    const handleIdentitySubmit = async (e) => {
        e.preventDefault();
        if (!files.national_id || !files.kra_pin || !files.selfie) {
            setStatus({ type: 'error', message: 'Please upload all required documents' });
            return;
        }

        setLoading(true);
        const formData = new FormData();
        formData.append('national_id', files.national_id);
        formData.append('kra_pin', files.kra_pin);
        formData.append('selfie', files.selfie);

        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/landlords/verify', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            setStep(3);
        } catch (err) {
            setStatus({ type: 'error', message: err.response?.data?.detail || 'Upload failed' });
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e, type) => {
        setFiles(prev => ({ ...prev, [type]: e.target.files[0] }));
    };

    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-[#fdfcfb]">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-[#8B5FBF]/10 rounded-[2rem] text-[#8B5FBF] mb-6">
                        <ShieldCheck size={40} />
                    </div>
                    <h1 className="text-5xl font-black text-stone-900 font-serif italic tracking-tighter mb-4">Trust & Safety Portal</h1>
                    <p className="text-stone-500 font-medium">Verified identities build the foundation of our premium community.</p>
                </div>

                {/* Progress Bar */}
                <div className="flex items-center justify-between mb-12 px-10 relative">
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-stone-100 -translate-y-1/2 z-0"></div>
                    {[
                        { s: 1, icon: <Phone size={18} />, label: "Mobile" },
                        { s: 2, icon: <User size={18} />, label: "Identity" },
                        { s: 3, icon: <CheckCircle2 size={18} />, label: "Success" }
                    ].map((item) => (
                        <div key={item.s} className="relative z-10 flex flex-col items-center gap-3">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${step >= item.s ? 'bg-[#8B5FBF] text-white shadow-xl shadow-[#8B5FBF]/20 scale-110' : 'bg-white text-stone-300 border border-stone-100'}`}>
                                {item.icon}
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${step >= item.s ? 'text-[#8B5FBF]' : 'text-stone-300'}`}>{item.label}</span>
                        </div>
                    ))}
                </div>

                {/* Content Cards */}
                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-white rounded-[3rem] p-12 shadow-sm border border-stone-100"
                        >
                            <div className="max-w-md mx-auto">
                                <h2 className="text-2xl font-black text-stone-900 font-serif italic mb-8">Phone Verification</h2>
                                <form onSubmit={handlePhoneVerify} className="space-y-6">
                                    <div>
                                        <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1 mb-2 block">Safaricom/Airtel Number</label>
                                        <div className="relative">
                                            <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-stone-300" size={20} />
                                            <input
                                                type="tel"
                                                placeholder="+254 7..."
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                className="w-full pl-16 pr-6 py-5 bg-stone-50 border border-stone-100 rounded-2xl outline-none focus:border-[#8B5FBF] focus:ring-4 focus:ring-[#8B5FBF]/5 transition-all font-bold"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1 mb-2 block">Enter 6-digit OTP (Mock: 123456)</label>
                                        <input
                                            type="text"
                                            placeholder="· · · · · ·"
                                            maxLength={6}
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value)}
                                            className="w-full px-6 py-5 bg-stone-50 border border-stone-100 rounded-2xl outline-none focus:border-[#8B5FBF] transition-all text-center text-2xl tracking-[1em] font-black"
                                        />
                                    </div>
                                    {status.message && (
                                        <div className={`p-4 rounded-xl flex items-center gap-3 text-xs font-bold ${status.type === 'error' ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'}`}>
                                            {status.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                                            {status.message}
                                        </div>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-6 bg-gradient-to-r from-[#8B5FBF] to-[#6FA86B] text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-[10px] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 shadow-[0_20px_40px_rgba(139,95,191,0.3)]"
                                    >
                                        {loading ? <Loader2 className="animate-spin" size={20} /> : "Verify Identity Vector"}
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-white rounded-[3rem] p-12 shadow-sm border border-stone-100"
                        >
                            <h2 className="text-2xl font-black text-stone-900 font-serif italic mb-8 border-b border-stone-50 pb-6 text-center">Identity Submission</h2>
                            <form onSubmit={handleIdentitySubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">National ID (Front/Back)</label>
                                    <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-stone-200 rounded-[2rem] cursor-pointer hover:bg-stone-50 transition-all hover:border-[#8B5FBF]/40">
                                        {files.national_id ? <CheckCircle2 className="text-green-500 mb-2" size={32} /> : <FileText className="text-stone-300 mb-2" size={32} />}
                                        <span className="text-[10px] font-black uppercase tracking-widest text-stone-400">{files.national_id ? files.national_id.name : "Select ID Scan"}</span>
                                        <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'national_id')} />
                                    </label>
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">KRA PIN Certificate</label>
                                    <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-stone-200 rounded-[2rem] cursor-pointer hover:bg-stone-50 transition-all hover:border-[#8B5FBF]/40">
                                        {files.kra_pin ? <CheckCircle2 className="text-green-500 mb-2" size={32} /> : <FileText className="text-stone-300 mb-2" size={32} />}
                                        <span className="text-[10px] font-black uppercase tracking-widest text-stone-400">{files.kra_pin ? files.kra_pin.name : "Select PIN Cert"}</span>
                                        <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'kra_pin')} />
                                    </label>
                                </div>
                                <div className="md:col-span-2 space-y-4">
                                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Live Selfie Verification</label>
                                    <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-stone-200 rounded-[2rem] cursor-pointer hover:bg-stone-50 transition-all hover:border-[#8B5FBF]/40 bg-[#fdfcfb]">
                                        {files.selfie ? <div className="w-24 h-24 rounded-full border-4 border-[#8B5FBF] overflow-hidden"><img src={URL.createObjectURL(files.selfie)} className="w-full h-full object-cover" /></div> : <Camera className="text-stone-300 mb-2" size={32} />}
                                        <span className="text-[10px] font-black uppercase tracking-widest text-stone-400 mt-4">{files.selfie ? "Selfie Captured" : "Take a Selfie"}</span>
                                        <input type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => handleFileChange(e, 'selfie')} />
                                    </label>
                                </div>
                                <div className="md:col-span-2 pt-8">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-6 bg-gradient-to-r from-[#8B5FBF] to-[#6FA86B] text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-[10px] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 shadow-[0_20px_40px_rgba(139,95,191,0.3)]"
                                    >
                                        {loading ? <Loader2 className="animate-spin" size={20} /> : "Finalize Verification Phase"}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-[3rem] p-20 shadow-sm border border-stone-100 text-center"
                        >
                            <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-green-500 mx-auto mb-8">
                                <CheckCircle2 size={48} />
                            </div>
                            <h2 className="text-3xl font-black text-stone-900 font-serif italic mb-4">Submission Successful</h2>
                            <p className="text-stone-500 max-w-sm mx-auto mb-12">Our agents are currently auditing your identity vectors. You will receive a notification once verified.</p>
                            <button
                                onClick={() => window.location.href = '/dashboard/landlord'}
                                className="inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-[#8B5FBF] hover:gap-6 transition-all"
                            >
                                Return to Console <ArrowRight size={16} />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default VerificationPortal;
