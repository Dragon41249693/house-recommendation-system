import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    UserCheck, XCircle, Clock, CheckCircle, Building2,
    Mail, Phone, Calendar, ShieldCheck, ShieldX, ShieldAlert,
    ChevronDown, ChevronUp, RefreshCw, Home, Users, FileText, User, Camera
} from 'lucide-react';

const STATUS_CONFIG = {
    pending:  { label: 'Pending',  icon: ShieldAlert,  color: 'text-amber-400',   bg: 'bg-amber-400/10',   border: 'border-amber-400/20',   dot: 'bg-amber-400'  },
    verified: { label: 'Verified', icon: ShieldCheck,  color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20', dot: 'bg-emerald-400' },
    rejected: { label: 'Rejected', icon: ShieldX,      color: 'text-red-400',     bg: 'bg-red-400/10',     border: 'border-red-400/20',     dot: 'bg-red-400'    },
};

const getProxyUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://127.0.0.1:8000')) {
        return url.replace('http://127.0.0.1:8000', '/api');
    }
    if (url.startsWith('/')) {
        return `/api${url}`;
    }
    return url;
};

const VerificationBadge = ({ status }) => {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
    const Icon = cfg.icon;
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${cfg.bg} ${cfg.color} ${cfg.border}`}>
            <Icon size={10} />
            {cfg.label}
        </span>
    );
};

const LandlordVerification = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('pending');
    const [landlords, setLandlords] = useState([]);
    const [counts, setCounts] = useState({ pending: 0, verified: 0, rejected: 0 });
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);

    const fetchLandlords = useCallback(async (tab) => {
        setLoading(true);
        const token = localStorage.getItem('admin_token');
        if (!token) return navigate('/login');
        try {
            const params = tab ? { verification_status: tab } : {};
            const res = await axios.get('/api/admin/landlords', {
                params,
                headers: { Authorization: `Bearer ${token}` }
            });
            setLandlords(res.data);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    // Fetch all 3 tabs to populate counts
    const fetchCounts = useCallback(async () => {
        const token = localStorage.getItem('admin_token');
        if (!token) return;
        try {
            const [p, v, r] = await Promise.all([
                axios.get('/api/admin/landlords', { params: { verification_status: 'pending' }, headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/admin/landlords', { params: { verification_status: 'verified' }, headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/admin/landlords', { params: { verification_status: 'rejected' }, headers: { Authorization: `Bearer ${token}` } }),
            ]);
            setCounts({ pending: p.data.length, verified: v.data.length, rejected: r.data.length });
        } catch {}
    }, []);

    useEffect(() => {
        fetchLandlords(activeTab);
        fetchCounts();
    }, [activeTab, fetchLandlords, fetchCounts]);

    const handleVerify = async (id, action) => {
        const token = localStorage.getItem('admin_token');
        const label = action === 'approve' ? 'verify' : action === 'reject' ? 'reject' : 'reset to pending';
        if (!window.confirm(`Are you sure you want to ${label} this landlord?`)) return;
        const statusValue = action === 'approve' ? 'verified' : action === 'reject' ? 'rejected' : 'pending';
        try {
            await axios.patch(`/api/admin/users/${id}/verify`, null, {
                params: { status: statusValue },
                headers: { Authorization: `Bearer ${token}` }
            });
            setLandlords(prev => prev.filter(l => l.id !== id));
            fetchCounts();
        } catch (err) {
            if (err.response?.status === 401) { localStorage.clear(); navigate('/login'); }
            else alert('Failed to update status.');
        }
    };

    const tabs = [
        { key: 'pending',  label: 'Pending',  count: counts.pending,  ...STATUS_CONFIG.pending  },
        { key: 'verified', label: 'Verified', count: counts.verified, ...STATUS_CONFIG.verified },
        { key: 'rejected', label: 'Rejected', count: counts.rejected, ...STATUS_CONFIG.rejected },
        { key: '',         label: 'All',      count: counts.pending + counts.verified + counts.rejected, color: 'text-stone-300', bg: 'bg-white/5', border: 'border-white/10', dot: 'bg-stone-400', icon: Users },
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-stone-100 tracking-tighter font-serif italic">
                        Landlord Verification
                    </h1>
                    <p className="text-[11px] font-bold text-stone-500 uppercase tracking-widest mt-1">
                        Review identity &amp; ownership documents · Manage all landlord statuses
                    </p>
                </div>
                <button
                    onClick={() => { fetchLandlords(activeTab); fetchCounts(); }}
                    className="flex items-center gap-2 px-4 py-2.5 bg-[#1c1917] border border-[#292524] rounded-xl text-[10px] font-black uppercase tracking-widest text-stone-400 hover:text-stone-100 hover:bg-[#292524] transition-all"
                >
                    <RefreshCw size={12} /> Refresh
                </button>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            onClick={() => { setActiveTab(tab.key); setExpandedId(null); }}
                            className={`flex items-center gap-2 px-5 py-3 rounded-2xl border text-[11px] font-black uppercase tracking-widest transition-all ${
                                isActive
                                    ? `${tab.bg} ${tab.color} ${tab.border} shadow-lg`
                                    : 'bg-[#1c1917] border-[#292524] text-stone-500 hover:text-stone-300 hover:bg-[#292524]'
                            }`}
                        >
                            {Icon && <Icon size={12} />}
                            {tab.label}
                            <span className={`ml-1 px-2 py-0.5 rounded-full text-[9px] font-black ${
                                isActive ? 'bg-white/10' : 'bg-stone-800 text-stone-500'
                            }`}>
                                {tab.count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center py-32">
                    <div className="w-12 h-12 border-4 border-[#a88a6d]/20 border-t-[#a88a6d] rounded-full animate-spin" />
                </div>
            ) : landlords.length === 0 ? (
                <div className="bg-[#1c1917] border border-[#292524] rounded-3xl p-20 text-center">
                    <Users size={40} className="text-stone-700 mx-auto mb-4" />
                    <p className="text-stone-500 font-medium">No landlords found in this category.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    <AnimatePresence>
                        {landlords.map((landlord, i) => {
                            const isExpanded = expandedId === landlord.id;
                            const initials = `${landlord.first_name?.[0] || ''}${landlord.last_name?.[0] || ''}`.toUpperCase() || '?';
                            return (
                                <motion.div
                                    key={landlord.id}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ delay: i * 0.03 }}
                                    className="bg-[#1c1917] border border-[#292524] rounded-2xl overflow-hidden shadow-lg"
                                >
                                    {/* Main row */}
                                    <div className="flex flex-wrap items-center gap-4 px-6 py-5">
                                        {/* Avatar */}
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm shrink-0 border ${
                                            STATUS_CONFIG[landlord.verification_status]?.bg || 'bg-stone-800'
                                        } ${STATUS_CONFIG[landlord.verification_status]?.color || 'text-stone-400'} ${
                                            STATUS_CONFIG[landlord.verification_status]?.border || 'border-stone-700'
                                        }`}>
                                            {initials}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2 mb-0.5">
                                                <span className="text-sm font-black text-stone-100">
                                                    {landlord.first_name} {landlord.last_name}
                                                </span>
                                                <VerificationBadge status={landlord.verification_status} />
                                                {landlord.is_premium && (
                                                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase tracking-widest">
                                                        Premium
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex flex-wrap items-center gap-4 text-[10px] text-stone-500 font-bold uppercase tracking-wider">
                                                <span className="flex items-center gap-1"><Mail size={9} />{landlord.email}</span>
                                                {landlord.phone && <span className="flex items-center gap-1"><Phone size={9} />{landlord.phone}</span>}
                                                <span className="flex items-center gap-1"><Calendar size={9} />Joined {new Date(landlord.created_at).toLocaleDateString()}</span>
                                                <span className="flex items-center gap-1"><Building2 size={9} />{landlord.listing_count} listing{landlord.listing_count !== 1 ? 's' : ''}</span>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-2 shrink-0">
                                            {landlord.verification_status === 'pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleVerify(landlord.id, 'approve')}
                                                        className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all"
                                                    >
                                                        <UserCheck size={13} /> Verify
                                                    </button>
                                                    <button
                                                        onClick={() => handleVerify(landlord.id, 'reject')}
                                                        className="flex items-center gap-1.5 px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                                                    >
                                                        <XCircle size={13} /> Reject
                                                    </button>
                                                </>
                                            )}
                                            {landlord.verification_status === 'verified' && (
                                                <button
                                                    onClick={() => handleVerify(landlord.id, 'reject')}
                                                    className="flex items-center gap-1.5 px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                                                >
                                                    <XCircle size={13} /> Revoke
                                                </button>
                                            )}
                                            {landlord.verification_status === 'rejected' && (
                                                <button
                                                    onClick={() => handleVerify(landlord.id, 'approve')}
                                                    className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all"
                                                >
                                                    <UserCheck size={13} /> Re-verify
                                                </button>
                                            )}

                                            <button
                                                onClick={() => setExpandedId(isExpanded ? null : landlord.id)}
                                                className="p-2 bg-stone-800 border border-stone-700 text-stone-400 hover:text-stone-100 rounded-xl transition-all"
                                                title="View listings"
                                            >
                                                {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Expanded: listings quick view */}
                                    {/* Expanded: listings & documents quick view */}
                                    <AnimatePresence>
                                        {isExpanded && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25 }}
                                                className="overflow-hidden border-t border-[#292524] bg-[#0c0a09]/50"
                                            >
                                                <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#292524]">
                                                    <div className="p-6">
                                                        <h5 className="text-[10px] font-black text-[#a88a6d] uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                                                            <ShieldCheck size={12} /> Identity Documents
                                                        </h5>
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <DocumentCard 
                                                                label="National ID / Passport" 
                                                                path={landlord.national_id_path} 
                                                                icon={User}
                                                            />
                                                            <DocumentCard 
                                                                label="KRA PIN Cert" 
                                                                path={landlord.kra_pin_path} 
                                                                icon={FileText}
                                                            />
                                                            <div className="col-span-2">
                                                                <DocumentCard 
                                                                    label="Verification Selfie" 
                                                                    path={landlord.selfie_path} 
                                                                    icon={Camera}
                                                                    isImage={true}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="p-6">
                                                        <h5 className="text-[10px] font-black text-[#a88a6d] uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                                                            <Building2 size={12} /> Property Portfolio
                                                        </h5>
                                                        <LandlordListingsPreview landlordId={landlord.id} />
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

const DocumentCard = ({ label, path, icon: Icon, isImage = false }) => {
    if (!path) return (
        <div className="p-4 rounded-2xl border border-dashed border-stone-800 bg-white/[0.02] flex flex-col items-center justify-center gap-2 opacity-40">
            <Icon size={20} className="text-stone-600" />
            <span className="text-[9px] font-black text-stone-600 uppercase tracking-widest text-center italic">Not Provided</span>
        </div>
    );

    const fullUrl = getProxyUrl(path);
    
    return (
        <div className="group relative p-4 rounded-2xl border border-stone-800 bg-[#141211] hover:border-[#a88a6d]/50 transition-all flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <span className="text-[9px] font-black text-stone-500 uppercase tracking-widest">{label}</span>
                <Icon size={14} className="text-[#a88a6d]" />
            </div>
            
            {isImage ? (
                <div className="w-full h-32 rounded-xl border border-stone-800 overflow-hidden bg-stone-900">
                    <img src={fullUrl} alt={label} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
            ) : (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500">
                        <FileText size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-black text-stone-300 truncate">{path}</p>
                    </div>
                </div>
            )}

            <a 
                href={fullUrl} 
                target="_blank" 
                rel="noreferrer"
                className="mt-2 w-full py-2 bg-stone-800 group-hover:bg-[#a88a6d] text-stone-400 group-hover:text-white rounded-lg text-[9px] font-black uppercase tracking-widest text-center transition-all"
            >
                View Full Document
            </a>
        </div>
    );
};

// Mini listings preview inside expanded landlord row
const LandlordListingsPreview = ({ landlordId }) => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        axios.get('/api/admin/listings', { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setListings(res.data.filter(l => l.landlord_id === landlordId)))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [landlordId]);

    if (loading) return (
        <div className="px-6 py-5 flex items-center gap-2 text-stone-500 text-[11px] font-bold">
            <div className="w-4 h-4 border-2 border-stone-600 border-t-[#a88a6d] rounded-full animate-spin" /> Loading listings...
        </div>
    );

    if (listings.length === 0) return (
        <div className="px-6 py-5 text-stone-600 text-[11px] font-bold uppercase tracking-wider flex items-center gap-2">
            <Home size={13} /> No listings submitted yet
        </div>
    );

    return (
        <div className="px-6 py-5">
            <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest mb-3">
                {listings.length} Listing{listings.length !== 1 ? 's' : ''} Submitted
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {listings.map(l => (
                    <div key={l.id} className="bg-[#0c0a09] rounded-2xl border border-stone-800 p-4 space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-14 h-12 bg-stone-800 rounded-xl overflow-hidden border border-stone-700 shrink-0">
                                {l.image_url
                                    ? <img src={getProxyUrl(l.image_url)} alt="" className="w-full h-full object-cover" />
                                    : <div className="w-full h-full flex items-center justify-center"><Home size={14} className="text-stone-600" /></div>
                                }
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[11px] font-black text-stone-200 truncate">{l.title || `Listing #${l.id}`}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                                        l.status === 'approved' ? 'bg-emerald-400' :
                                        l.status === 'rejected' ? 'bg-red-400' : 'bg-amber-400'
                                    }`} />
                                    <span className="text-[9px] font-black text-stone-500 uppercase tracking-wider">{l.status} · KES {l.price?.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2">
                            <a 
                                href={getProxyUrl(l.legal_docs)} 
                                target="_blank" 
                                rel="noreferrer"
                                className="flex items-center justify-center gap-2 py-2 bg-stone-900 border border-stone-800 rounded-lg text-[9px] font-black text-stone-400 hover:text-white hover:border-[#a88a6d] transition-all"
                            >
                                <FileText size={12} /> Ownership
                            </a>
                            <a 
                                href={getProxyUrl(l.identity_docs)} 
                                target="_blank" 
                                rel="noreferrer"
                                className="flex items-center justify-center gap-2 py-2 bg-stone-900 border border-stone-800 rounded-lg text-[9px] font-black text-stone-400 hover:text-white hover:border-[#a88a6d] transition-all"
                            >
                                <User size={12} /> Identity
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LandlordVerification;
