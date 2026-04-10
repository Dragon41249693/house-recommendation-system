import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle, XCircle, Search, FileText, Brain,
    MessageSquare, Home, Clock, BarChart2, ChevronRight, User, ShieldCheck
} from 'lucide-react';

const StatusBadge = ({ status }) => {
    const styles = {
        pending:  'bg-amber-100 text-amber-700 border-amber-200',
        approved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        rejected: 'bg-red-100 text-red-600 border-red-200',
    };
    return (
        <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${styles[status] || styles.pending}`}>
            {status}
        </span>
    );
};

const ConfidencePill = ({ value }) => {
    const pct = Math.round((value || 0) * 100);
    const color = pct >= 80 ? 'text-emerald-600 bg-emerald-50' : pct >= 55 ? 'text-amber-600 bg-amber-50' : 'text-red-600 bg-red-50';
    return (
        <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black ${color}`}>{pct}%</span>
    );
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

const ListingModeration = () => {
    const navigate = useNavigate();
    const [listings, setListings] = useState([]);
    const [filterStatus, setFilterStatus] = useState('pending');
    const [landlords, setLandlords] = useState([]);
    const [selectedLandlord, setSelectedLandlord] = useState('');
    const [selectedMonth, setSelectedMonth] = useState('');
    const [selectedYear, setSelectedYear] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedId, setExpandedId] = useState(null);

    useEffect(() => {
        const fetchLandlords = async () => {
            const token = localStorage.getItem('admin_token');
            try {
                const res = await axios.get('/api/admin/landlords', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setLandlords(res.data);
            } catch (err) { console.error("Failed to fetch landlords", err); }
        };
        fetchLandlords();
    }, []);

    const fetchListings = async () => {
        setLoading(true);
        setError(null);
        const token = localStorage.getItem('admin_token');
        if (!token) return navigate('/login');
        try {
            let url = `/api/admin/listings?status=${filterStatus}`;
            if (selectedLandlord) url += `&landlord_id=${selectedLandlord}`;
            if (selectedMonth) url += `&month=${selectedMonth}`;
            if (selectedYear) url += `&year=${selectedYear}`;

            const response = await axios.get(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setListings(response.data);
        } catch (err) {
            console.error('Failed to fetch listings:', err.response?.data || err.message);
            if (err.response?.status === 401) {
                localStorage.clear();
                navigate('/login');
            } else {
                setError('Server error: Could not load listings.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchListings();
    }, [filterStatus, selectedLandlord, selectedMonth, selectedYear, navigate]);

    const downloadReport = async () => {
        const token = localStorage.getItem('admin_token');
        try {
            const response = await axios.get('/api/admin/report/pdf', {
                headers: { 'Authorization': `Bearer ${token}` },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Neural_Audit_Report_${new Date().toISOString().split('T')[0]}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            alert("Failed to generate audit report.");
        }
    };

    const handleAction = async (id, action) => {
        const token = localStorage.getItem('admin_token');
        if (!window.confirm(`${action === 'approve' ? 'Approve' : 'Reject'} this listing?`)) return;
        try {
            await axios.patch(`/api/admin/listings/${id}/status`, null, {
                params: { status: action === 'approve' ? 'approved' : 'rejected' },
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setListings(prev => prev.map(l => l.id === id ? { ...l, status: action === 'approve' ? 'approved' : 'rejected' } : l));
        } catch (error) {
            if (error.response?.status === 401) { localStorage.clear(); navigate('/login'); }
            else alert('Failed to update status.');
        }
    };

    const handleSendAdvice = async (id) => {
        const advice = window.prompt('Enter advice or feedback for this landlord:');
        if (!advice) return;
        const token = localStorage.getItem('admin_token');
        try {
            await axios.post(`/api/admin/listings/${id}/advice`, { advice }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setListings(prev => prev.map(l => l.id === id ? { ...l, admin_advice: advice } : l));
        } catch { alert('Error sending advice.'); }
    };

    const tabs = [
        { key: 'pending',  label: 'Pending',  color: 'text-amber-600' },
        { key: 'approved', label: 'Approved', color: 'text-emerald-600' },
        { key: 'rejected', label: 'Rejected', color: 'text-red-500' },
        { key: '',         label: 'All',      color: 'text-stone-100' },
    ];

    return (
        <div className="space-y-8">
            {/* ── Header ── */}
            <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-stone-100 tracking-tighter font-serif italic">
                        Listing Moderation
                    </h1>
                    <p className="text-[11px] font-bold text-stone-500 uppercase tracking-widest mt-1">
                        Review, approve, and analyse every property submission
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    {/* Landlord Filter */}
                    <div className="flex flex-col gap-1.5">
                        <span className="text-[9px] font-black text-stone-600 uppercase tracking-widest ml-1">Portfolio</span>
                        <select 
                            value={selectedLandlord}
                            onChange={(e) => setSelectedLandlord(e.target.value)}
                            className="bg-[#1c1917] border border-[#292524] text-stone-300 text-[10px] font-black uppercase tracking-wider rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#a88a6d]/30 transition-all min-w-[160px]"
                        >
                            <option value="">All Landlords</option>
                            {landlords.map(l => (
                                <option key={l.id} value={l.id}>
                                    {l.first_name ? `${l.first_name} ${l.last_name || ''}` : l.email}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Month Filter */}
                    <div className="flex flex-col gap-1.5">
                        <span className="text-[9px] font-black text-stone-600 uppercase tracking-widest ml-1">Temporal Audit</span>
                        <div className="flex gap-2">
                            <select 
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                className="bg-[#1c1917] border border-[#292524] text-stone-300 text-[10px] font-black uppercase tracking-wider rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#a88a6d]/30 transition-all"
                            >
                                <option value="">Month</option>
                                {Array.from({length: 12}, (_, i) => (
                                    <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('en', {month: 'long'})}</option>
                                ))}
                            </select>
                            <select 
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                className="bg-[#1c1917] border border-[#292524] text-stone-300 text-[10px] font-black uppercase tracking-wider rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#a88a6d]/30 transition-all"
                            >
                                <option value="">Year</option>
                                {[2024, 2025, 2026].map(y => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Report Export */}
                    <div className="flex flex-col gap-1.5">
                        <span className="text-[9px] font-black text-stone-600 uppercase tracking-widest ml-1">Exports</span>
                        <button
                            onClick={downloadReport}
                            className="flex items-center gap-2 px-6 py-3 bg-[#a88a6d]/10 text-[#a88a6d] border border-[#a88a6d]/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#a88a6d] hover:text-white transition-all shadow-lg"
                        >
                            <BarChart2 size={14} />
                            Neural Audit PDF
                        </button>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-1 bg-[#1c1917] p-1 rounded-xl border border-[#292524]">
                    {tabs.map(t => (
                        <button
                            key={t.key}
                            onClick={() => setFilterStatus(t.key)}
                            className={`px-5 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                                filterStatus === t.key
                                    ? `bg-[#292524] shadow-sm ${t.color}`
                                    : 'text-stone-500 hover:text-stone-300'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Content ── */}
            {loading ? (
                <div className="flex items-center justify-center py-32">
                    <div className="w-12 h-12 border-4 border-[#a88a6d]/20 border-t-[#a88a6d] rounded-full animate-spin" />
                </div>
            ) : error ? (
                <div className="bg-red-900/20 border border-red-500/30 rounded-3xl p-20 text-center">
                    <XCircle size={40} className="text-red-500 mx-auto mb-4" />
                    <p className="text-red-400 font-bold uppercase tracking-widest text-xs mb-2">Error Detected</p>
                    <p className="text-stone-400 font-medium">{error}</p>
                    <button 
                        onClick={() => setFilterStatus(prev => prev === 'pending' ? 'pending' : prev)}
                        className="mt-6 px-6 py-2 bg-red-600/20 text-red-400 border border-red-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all"
                    >
                        Try Again
                    </button>
                </div>
            ) : listings.length === 0 ? (
                <div className="bg-[#1c1917] border border-[#292524] rounded-3xl p-20 text-center">
                    <Home size={40} className="text-stone-700 mx-auto mb-4" />
                    <p className="text-stone-500 font-medium">No listings found for this filter.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {listings.map((listing, i) => {
                        const isExpanded = expandedId === listing.id;
                        const images = listing.images || [];
                        const matched = images.filter(img => img.room_predicted === img.room_expected).length;
                        const avgConf = images.length > 0
                            ? Math.round(images.reduce((s, img) => s + (img.confidence || 0), 0) / images.length * 100)
                            : null;

                        return (
                            <motion.div
                                key={listing.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.04 }}
                                className="bg-[#1c1917] border border-[#292524] rounded-3xl overflow-hidden shadow-lg"
                            >
                                {/* ── Main Row ── */}
                                <div className="flex flex-wrap items-center gap-6 px-7 py-6">
                                    {/* Thumbnail */}
                                    <div className="w-20 h-16 bg-stone-800 rounded-2xl overflow-hidden border border-stone-700 shrink-0">
                                        {listing.image_url
                                            ? <img src={listing.image_url} alt="" className="w-full h-full object-cover" />
                                            : <div className="w-full h-full flex items-center justify-center"><Home size={20} className="text-stone-600" /></div>
                                        }
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-1 flex-wrap">
                                            <h3 className="text-sm font-black text-stone-100 truncate">{listing.title || `Listing #${listing.id}`}</h3>
                                            <StatusBadge status={listing.status} />
                                            {listing.admin_advice && (
                                                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-amber-900/30 text-amber-400 border border-amber-800/30">
                                                    Advised
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[10px] text-stone-500 font-bold uppercase tracking-widest">
                                            {listing.house_type} · ZIP {listing.zipcode} · KES {listing.price?.toLocaleString()}/mo
                                        </p>
                                        <p className="text-xs text-stone-500 font-medium mt-1 line-clamp-1 max-w-lg">{listing.description}</p>

                                        {/* Landlord identity row */}
                                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                                            <div className="flex items-center gap-1.5">
                                                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-black ${
                                                    listing.landlord_verification === 'verified' ? 'bg-emerald-500/20 text-emerald-400' :
                                                    listing.landlord_verification === 'rejected' ? 'bg-red-500/20 text-red-400' :
                                                    'bg-amber-500/20 text-amber-400'
                                                }`}>
                                                    {listing.landlord_name?.[0]?.toUpperCase() || '?'}
                                                </div>
                                                <span className="text-[10px] font-black text-stone-400 uppercase tracking-wide">
                                                    {listing.landlord_name || 'Unknown Landlord'}
                                                </span>
                                            </div>
                                            {listing.landlord_email && (
                                                <span className="text-[10px] text-stone-600 font-medium hidden sm:inline">{listing.landlord_email}</span>
                                            )}
                                            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${
                                                listing.landlord_verification === 'verified' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                listing.landlord_verification === 'rejected' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                                'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                            }`}>
                                                {listing.landlord_verification === 'verified' ? '✓ Verified Landlord' :
                                                 listing.landlord_verification === 'rejected' ? '✗ Rejected' : '⏳ Unverified'}
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2 mt-2">
                                            {/* Listing Docs Indicator */}
                                            {listing.legal_docs && (
                                                <span className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#a88a6d]/10 text-[#a88a6d] border border-[#a88a6d]/20 text-[8px] font-black uppercase tracking-widest">
                                                    <FileText size={10} /> Title Deed Provided
                                                </span>
                                            )}
                                            {listing.identity_docs && (
                                                <span className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[8px] font-black uppercase tracking-widest">
                                                    <CheckCircle size={10} /> Identity Doc Attached
                                                </span>
                                            )}
                                        </div>
                                    </div>


                                    {/* AI quick stats */}
                                    {images.length > 0 && (
                                        <div className="hidden md:flex items-center gap-4 text-center shrink-0">
                                            <div>
                                                <p className="text-[9px] font-black text-stone-600 uppercase tracking-widest">Images</p>
                                                <p className="text-lg font-black text-stone-300">{images.length}</p>
                                            </div>
                                            <div className="w-px h-8 bg-stone-800" />
                                            <div>
                                                <p className="text-[9px] font-black text-stone-600 uppercase tracking-widest">Matched</p>
                                                <p className={`text-lg font-black ${matched === images.length ? 'text-emerald-400' : 'text-amber-400'}`}>
                                                    {matched}/{images.length}
                                                </p>
                                            </div>
                                            <div className="w-px h-8 bg-stone-800" />
                                            <div>
                                                <p className="text-[9px] font-black text-stone-600 uppercase tracking-widest">Avg Conf</p>
                                                <p className={`text-lg font-black ${
                                                    avgConf >= 80 ? 'text-emerald-400' : avgConf >= 55 ? 'text-amber-400' : 'text-red-400'
                                                }`}>{avgConf}%</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* ── Action Buttons ── */}
                                    <div className="flex items-center gap-2 shrink-0">
                                        {/* PRIMARY: AI Report */}
                                        <button
                                            onClick={() => navigate(`/listings/${listing.id}/report`)}
                                            className="flex items-center gap-2 px-5 py-3 bg-[#a88a6d] hover:bg-[#96785c] text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-[#a88a6d]/20 hover:shadow-[#a88a6d]/40 hover:scale-[1.02]"
                                        >
                                            <Brain size={14} />
                                            AI Report
                                        </button>

                                        {/* Approve / Reject */}
                                        {listing.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => handleAction(listing.id, 'approve')}
                                                    className="p-3 bg-emerald-600/10 text-emerald-500 border border-emerald-500/20 rounded-xl hover:bg-emerald-600 hover:text-white transition-all"
                                                    title="Approve"
                                                >
                                                    <CheckCircle size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleAction(listing.id, 'reject')}
                                                    className="p-3 bg-red-600/10 text-red-500 border border-red-500/20 rounded-xl hover:bg-red-600 hover:text-white transition-all"
                                                    title="Reject"
                                                >
                                                    <XCircle size={16} />
                                                </button>
                                            </>
                                        )}

                                        {/* Quick Advice */}
                                        <button
                                            onClick={() => handleSendAdvice(listing.id)}
                                            className={`p-3 rounded-xl transition-all border ${
                                                listing.admin_advice
                                                    ? 'bg-amber-600/20 text-amber-400 border-amber-600/30'
                                                    : 'bg-stone-800 text-stone-400 border-stone-700 hover:text-stone-100 hover:bg-stone-700'
                                            }`}
                                            title={listing.admin_advice ? `Advice: ${listing.admin_advice}` : 'Send quick advice'}
                                        >
                                            <MessageSquare size={16} />
                                        </button>

                                        {/* Expand toggle for AI previews and Legal Docs */}
                                        {(images.length > 0 || listing.legal_docs || listing.identity_docs) && (
                                            <button
                                                onClick={() => setExpandedId(isExpanded ? null : listing.id)}
                                                className="p-3 bg-stone-800 text-stone-400 border border-stone-700 rounded-xl hover:text-stone-100 transition-all"
                                                title="View Verification Assets"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <FileText size={16} className={isExpanded ? 'text-[#a88a6d]' : ''} />
                                                    <ChevronRight
                                                        size={16}
                                                        className={`transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`}
                                                    />
                                                </div>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* ── Expandable Assets Preview ── */}
                                <AnimatePresence>
                                    {isExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="overflow-hidden border-t border-[#292524]"
                                        >
                                            <div className="px-7 py-6">
                                                <div className="flex items-center justify-between mb-5 pt-4">
                                                    <div className="flex items-center gap-2">
                                                        <Brain size={14} className="text-[#a88a6d]" />
                                                        <span className="text-[10px] font-black uppercase tracking-widest text-stone-300">
                                                            Neural Classification Preview ({images.length} images)
                                                        </span>
                                                    </div>
                                                    <button
                                                        onClick={() => navigate(`/listings/${listing.id}/report`)}
                                                        className="text-[10px] font-black text-[#a88a6d] uppercase tracking-widest hover:underline flex items-center gap-1"
                                                    >
                                                        Full Report <ChevronRight size={12} />
                                                    </button>
                                                </div>

                                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                                                    {images.map((img, idx) => {
                                                        const isMatch = img.room_predicted === img.room_expected;
                                                        return (
                                                            <div key={idx} className="bg-[#0c0a09] rounded-2xl overflow-hidden border border-stone-800">
                                                                <div className="relative aspect-video">
                                                                    <img src={getProxyUrl(img.image_url)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={listing.title} />
                                                                    <div className={`absolute top-0 left-0 right-0 h-0.5 ${isMatch ? 'bg-emerald-500' : 'bg-red-500'}`} />
                                                                </div>
                                                                <div className="p-3 space-y-1.5">
                                                                    <div className="flex items-center justify-between">
                                                                        <span className="text-[9px] font-black text-stone-400 uppercase truncate">{img.room_type_label}</span>
                                                                        <ConfidencePill value={img.confidence} />
                                                                    </div>
                                                                    <div className="flex items-center gap-1">
                                                                        <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${isMatch ? 'bg-emerald-500' : 'bg-red-500'}`} />
                                                                        <span className={`text-[8px] font-black uppercase truncate ${isMatch ? 'text-emerald-400' : 'text-red-400'}`}>
                                                                            {img.room_predicted || '—'}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>

                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ListingModeration;
