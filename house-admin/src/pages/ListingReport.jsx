import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft, Brain, CheckCircle2, XCircle, AlertCircle,
    Home, User, Phone, FileText, ShieldCheck, Zap, Target,
    TrendingUp, MessageSquare, Eye, Layers, BarChart2, Star,
    Clock, Activity, Send
} from 'lucide-react';

// ── Helpers ──────────────────────────────────────────────────────────────────
const confidenceColor = (c) => {
    if (c >= 80) return { bar: 'bg-emerald-500', text: 'text-emerald-600', badge: 'bg-emerald-50 text-emerald-700 border-emerald-100' };
    if (c >= 55) return { bar: 'bg-amber-400',  text: 'text-amber-600',  badge: 'bg-amber-50 text-amber-700 border-amber-100'   };
    return          { bar: 'bg-red-500',    text: 'text-red-600',    badge: 'bg-red-50 text-red-700 border-red-100'         };
};

const ConfidenceBar = ({ value }) => {
    const col = confidenceColor(value);
    return (
        <div className="flex items-center gap-3 w-full">
            <div className="flex-1 h-2 bg-stone-100 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${value}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className={`h-full rounded-full ${col.bar}`}
                />
            </div>
            <span className={`text-xs font-black w-10 text-right ${col.text}`}>{value}%</span>
        </div>
    );
};

const StatCard = ({ icon: Icon, label, value, sub, color = 'stone' }) => (
    <div className="bg-white rounded-3xl p-6 border border-stone-100 shadow-sm flex items-start gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-${color}-50`}>
            <Icon size={22} className={`text-${color}-500`} />
        </div>
        <div>
            <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1">{label}</p>
            <p className="text-2xl font-black text-stone-900 tracking-tighter">{value}</p>
            {sub && <p className="text-xs text-stone-400 font-medium mt-0.5">{sub}</p>}
        </div>
    </div>
);

// ── Image Analysis Card ───────────────────────────────────────────────────────
const ImageCard = ({ img, index, onAdvise }) => {
    const [showHeatmap, setShowHeatmap] = useState(false);
    const isMatch = img.room_predicted === img.room_expected;
    const conf = Math.round((img.confidence || 0) * 100);
    const col = confidenceColor(conf);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07 }}
            className="bg-white rounded-[2rem] border border-stone-100 overflow-hidden shadow-sm hover:shadow-xl transition-all group"
        >
            {/* Image Panel */}
            <div className="relative aspect-video bg-stone-100 overflow-hidden cursor-pointer"
                 onClick={() => setShowHeatmap(prev => !prev)}>
                <img
                    src={showHeatmap && img.heatmap_url ? img.heatmap_url : img.image_url}
                    className="w-full h-full object-cover transition-all duration-500"
                    alt={img.room_type_label}
                />
                {/* Match/Mismatch Ribbon */}
                <div className={`absolute top-0 left-0 right-0 h-1 ${isMatch ? 'bg-emerald-500' : 'bg-red-500'}`} />

                {/* Heatmap Toggle */}
                {img.heatmap_url && (
                    <button
                        onClick={e => { e.stopPropagation(); setShowHeatmap(p => !p); }}
                        className="absolute bottom-3 right-3 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-xl text-[9px] font-black uppercase tracking-widest text-stone-700 hover:bg-stone-900 hover:text-white transition-all shadow-lg flex items-center gap-1.5"
                    >
                        <Eye size={10} />
                        {showHeatmap ? 'Image' : 'Heatmap'}
                    </button>
                )}

                {/* Confidence badge */}
                <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${col.badge}`}>
                    {conf}% conf.
                </div>
            </div>

            {/* Info Panel */}
            <div className="p-5 space-y-4">
                {/* Labels row */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                        <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mb-1">Landlord Label</p>
                        <p className="text-sm font-black text-stone-800 truncate">{img.room_type_label}</p>
                    </div>
                    <div className={`p-3 rounded-xl border ${isMatch ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                        <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mb-1">AI Detected</p>
                        <p className={`text-sm font-black truncate ${isMatch ? 'text-emerald-700' : 'text-red-600'}`}>
                            {img.room_predicted || '—'}
                        </p>
                    </div>
                </div>

                {/* Expected vs Matched */}
                <div className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${isMatch ? 'bg-emerald-50/50 border-emerald-100/50' : 'bg-red-50/50 border-red-100/50'}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isMatch ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-red-500 text-white shadow-lg shadow-red-200'}`}>
                        {isMatch ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest leading-none mb-1">Validation Status</p>
                        <p className={`text-[11px] font-black uppercase tracking-tight ${isMatch ? 'text-emerald-700' : 'text-red-600'}`}>
                            {isMatch ? 'Verified Authenticity ✓' : `Mismatched Classification — Expected ${img.room_expected}`}
                        </p>
                    </div>
                </div>

                {/* Confidence Bar */}
                <div className="space-y-2">
                    <div className="flex justify-between items-end">
                        <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest">Model Probability</p>
                        <span className={`text-xs font-black italic tracking-tighter ${col.text}`}>{conf}% Secure</span>
                    </div>
                    <ConfidenceBar value={conf} />
                </div>

                {/* Model Explanation - Premium Neural Box */}
                {img.model_explanation && (
                    <div className="relative group/reason p-5 bg-[#1c1917] rounded-3xl border border-white/5 overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover/reason:opacity-10 transition-opacity">
                            <Brain size={40} className="text-white" />
                        </div>
                        <p className="text-[9px] font-black text-[#a88a6d] uppercase tracking-widest mb-3 flex items-center gap-1.5 relative z-10">
                            <Zap size={10} className="animate-pulse" /> Neural Logic Sequence
                        </p>
                        <p className="text-[11px] text-stone-400 italic leading-relaxed font-medium relative z-10">
                            "{img.model_explanation}"
                        </p>
                        
                        {img.detected_features && (
                            <div className="mt-4 flex flex-wrap gap-1.5 relative z-10 pt-4 border-t border-white/5">
                                {img.detected_features.split(', ').map((f, i) => (
                                    <span key={i} className="px-2.5 py-1 bg-white/5 text-stone-500 rounded-lg text-[8px] font-black uppercase tracking-wider border border-white/5">
                                        {f}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </motion.div>
    );
};


// ── Main Page ─────────────────────────────────────────────────────────────────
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

const ListingReport = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const token = localStorage.getItem('admin_token');

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [adviceText, setAdviceText] = useState('');
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);

    useEffect(() => {
        const fetch = async () => {
            try {
                const res = await axios.get(`/api/admin/listings/${id}/report`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setReport(res.data);
                setAdviceText(res.data.admin_advice || '');
                if (res.data.admin_advice) setSent(true);
            } catch (err) {
                console.error(err);
                if (err.response?.status === 401) navigate('/login');
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, [id, token, navigate]);

    const handleSendAdvice = async () => {
        if (!adviceText.trim()) return;
        setSending(true);
        try {
            await axios.post(`/api/admin/listings/${id}/advice`,
                { advice: adviceText },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSent(true);
            setReport(prev => ({ ...prev, admin_advice: adviceText }));
        } catch (err) {
            alert('Failed to send advice');
        } finally {
            setSending(false);
        }
    };

    const handleStatus = async (status) => {
        try {
            await axios.patch(`/api/admin/listings/${id}/status`, null, {
                params: { status },
                headers: { Authorization: `Bearer ${token}` }
            });
            setReport(prev => ({ ...prev, status }));
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const handleDownloadPDF = async () => {
        try {
            const response = await axios.get(`/api/admin/listings/${id}/report/pdf`, {
                headers: { Authorization: `Bearer ${token}` },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `AI_Asset_Report_${id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            alert('Failed to download PDF report');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[70vh]">
            <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 border-4 border-[#a88a6d]/20 border-t-[#a88a6d] rounded-full animate-spin" />
                <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Loading AI Report...</p>
            </div>
        </div>
    );

    if (!report) return (
        <div className="flex items-center justify-center min-h-[70vh]">
            <p className="text-stone-400 font-medium">Listing not found.</p>
        </div>
    );

    const { ai_summary, images = [] } = report;
    const statusStyles = {
        pending:  'bg-amber-50  text-amber-600  border-amber-200',
        approved: 'bg-emerald-50 text-emerald-600 border-emerald-200',
        rejected: 'bg-red-50   text-red-600   border-red-200',
    };

    return (
        <div className="space-y-10 pb-20">

            {/* ── Header ── */}
            <div className="flex items-start justify-between gap-6 flex-wrap">
                <div className="flex items-center gap-5">
                    <button
                        onClick={() => navigate('/listings')}
                        className="p-3 bg-white border border-stone-100 rounded-2xl text-stone-400 hover:text-stone-800 hover:shadow-md transition-all"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-3xl font-black text-stone-900 tracking-tighter italic">
                                {report.title || `Listing #${id}`}
                            </h1>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${statusStyles[report.status] || statusStyles.pending}`}>
                                {report.status}
                            </span>
                        </div>
                        <p className="text-sm font-medium text-stone-400">
                            ZIP {report.zipcode} · {report.house_type} · ${report.price?.toLocaleString()}/mo
                        </p>
                    </div>
                </div>

                {/* Approval Actions */}
                <div className="flex gap-3">
                    <button
                        onClick={handleDownloadPDF}
                        className="px-5 py-3 bg-stone-900 shadow-xl shadow-stone-900/20 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-black transition-all flex items-center gap-2"
                    >
                        <FileText size={15} /> Download PDF Audit
                    </button>
                    {report.status !== 'approved' && (
                        <button
                            onClick={() => handleStatus('approved')}
                            className="px-5 py-3 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-100"
                        >
                            <CheckCircle2 size={15} /> Approve
                        </button>
                    )}
                    {report.status !== 'rejected' && (
                        <button
                            onClick={() => handleStatus('rejected')}
                            className="px-5 py-3 bg-white border border-red-200 text-red-500 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-red-50 transition-all flex items-center gap-2"
                        >
                            <XCircle size={15} /> Reject
                        </button>
                    )}
                </div>
            </div>

            {/* ── AI Summary Stats ── */}
            <section>
                <div className="flex items-center gap-3 mb-5">
                    <div className="w-8 h-8 rounded-xl bg-[#a88a6d]/10 flex items-center justify-center">
                        <Brain size={16} className="text-[#a88a6d]" />
                    </div>
                    <h2 className="text-lg font-black text-stone-800 uppercase tracking-wider">Neural Model Report</h2>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        icon={Layers}
                        label="Total Images"
                        value={ai_summary?.total_images ?? images.length}
                        sub="Submitted for analysis"
                        color="stone"
                    />
                    <StatCard
                        icon={CheckCircle2}
                        label="Rooms Matched"
                        value={ai_summary?.matched ?? '—'}
                        sub={`${ai_summary?.match_rate ?? 0}% accuracy rate`}
                        color="emerald"
                    />
                    <StatCard
                        icon={AlertCircle}
                        label="Mismatches"
                        value={ai_summary?.mismatched ?? '—'}
                        sub="Require review"
                        color="red"
                    />
                    <StatCard
                        icon={Activity}
                        label="Avg Confidence"
                        value={`${ai_summary?.avg_confidence ?? 0}%`}
                        sub="Across all room images"
                        color="amber"
                    />
                </div>

                {/* Overall confidence meter */}
                {ai_summary && (
                    <div className="mt-6 bg-white rounded-3xl p-6 border border-stone-100 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Overall Model Accuracy</p>
                            <span className={`text-sm font-black ${confidenceColor(ai_summary.match_rate).text}`}>
                                {ai_summary.match_rate}% match rate
                            </span>
                        </div>
                        <ConfidenceBar value={ai_summary.match_rate} />
                        <p className="text-[10px] text-stone-400 mt-3 font-medium italic">
                            {ai_summary.match_rate >= 80
                                ? '✓ Strong CNN classification performance. Images are well-labelled and authentic.'
                                : ai_summary.match_rate >= 50
                                    ? '⚠ Moderate classification accuracy. Some room images may need re-uploading.'
                                    : '✗ Poor accuracy detected. This listing may have mislabelled or incorrect room images — advise landlord to correct.'}
                        </p>
                    </div>
                )}
            </section>

            {/* ── Two Column: Property Info + Landlord ── */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Property Details */}
                <div className="bg-white rounded-3xl p-7 border border-stone-100 shadow-sm space-y-5">
                    <div className="flex items-center gap-3 mb-2">
                        <Home size={16} className="text-[#a88a6d]" />
                        <h3 className="text-sm font-black text-stone-800 uppercase tracking-wider">Property Details</h3>
                    </div>
                    {[
                        ['Type', report.house_type],
                        ['Bedrooms', report.bedrooms],
                        ['Bathrooms', report.bathrooms],
                        ['Living Rooms', report.living_rooms ?? '—'],
                        ['Kitchens', report.kitchens ?? '—'],
                        ['Area', report.area_sqft ? `${report.area_sqft} sq ft` : '—'],
                        ['Zipcode', report.zipcode],
                        ['Amenities', [report.has_pool && 'Pool', report.has_garage && 'Garage', report.has_gym && 'Gym'].filter(Boolean).join(', ') || 'None'],
                    ].map(([label, val]) => (
                        <div key={label} className="flex justify-between items-center py-2 border-b border-stone-50 last:border-0">
                            <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest">{label}</span>
                            <span className="text-sm font-bold text-stone-700">{val || '—'}</span>
                        </div>
                    ))}
                    {report.description && (
                        <div className="pt-2">
                            <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-2">Description</p>
                            <p className="text-xs text-stone-500 leading-relaxed italic">"{report.description}"</p>
                        </div>
                    )}
                </div>

                {/* Landlord + Docs */}
                <div className="space-y-5">
                    <div className="bg-white rounded-3xl p-7 border border-stone-100 shadow-sm space-y-5">
                        <div className="flex items-center gap-3 mb-2">
                            <User size={16} className="text-[#a88a6d]" />
                            <h3 className="text-sm font-black text-stone-800 uppercase tracking-wider">Landlord Profile</h3>
                        </div>
                        {[
                            ['Name', report.landlord_name || '—'],
                            ['Email', report.landlord_email || '—'],
                            ['Phone', report.landlord_phone || '—'],
                            ['Identity Status', report.landlord_verification || '—'],
                        ].map(([label, val]) => (
                            <div key={label} className="flex justify-between items-center py-2 border-b border-stone-50 last:border-0">
                                <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest">{label}</span>
                                <span className={`text-sm font-bold ${label === 'Identity Status'
                                    ? val === 'verified' ? 'text-emerald-600' : val === 'rejected' ? 'text-red-500' : 'text-amber-500'
                                    : 'text-stone-700'}`}>
                                    {val}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Legal Docs */}
                    {report.legal_docs && (
                        <a
                            href={getProxyUrl(report.legal_docs)}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-4 bg-white rounded-3xl p-5 border border-stone-100 shadow-sm hover:shadow-md hover:border-[#a88a6d]/30 transition-all group"
                        >
                            <div className="w-12 h-12 rounded-2xl bg-[#a88a6d]/5 flex items-center justify-center border border-[#a88a6d]/10 group-hover:bg-[#a88a6d]/10 transition-all">
                                <FileText size={20} className="text-[#a88a6d]" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Legal Document</p>
                                <p className="text-sm font-bold text-stone-700">View Title Deed / Ownership Proof →</p>
                            </div>
                        </a>
                    )}

                    {/* Main showcase image */}
                    {report.image_url && (
                        <div className="rounded-3xl overflow-hidden border border-stone-100 aspect-video">
                            <img src={getProxyUrl(report.image_url)} className="w-full h-full object-cover" alt="Showcase" />
                        </div>
                    )}
                </div>
            </div>

            {/* ── Per-Image AI Analysis ── */}
            <section>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center">
                        <Target size={16} className="text-purple-500" />
                    </div>
                    <div>
                        <h2 className="text-lg font-black text-stone-800 uppercase tracking-wider">Room-by-Room Classification Report</h2>
                        <p className="text-xs text-stone-400 font-medium">Click an image to toggle the CNN Grad-CAM heatmap overlay</p>
                    </div>
                </div>

                {images.length === 0 ? (
                    <div className="bg-white rounded-3xl p-16 border border-stone-100 text-center">
                        <Brain size={40} className="text-stone-200 mx-auto mb-4" />
                        <p className="text-stone-400 font-medium">No room images were submitted with this listing.</p>
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                        {images.map((img, i) => (
                            <ImageCard key={img.id} img={img} index={i} />
                        ))}
                    </div>
                )}
            </section>

            {/* ── Admin Advice Panel ── */}
            <section className="bg-white rounded-[2.5rem] p-8 border border-stone-100 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center">
                        <MessageSquare size={16} className="text-amber-500" />
                    </div>
                    <div>
                        <h2 className="text-lg font-black text-stone-800 uppercase tracking-wider">Send Advice to Landlord</h2>
                        <p className="text-xs text-stone-400 font-medium">This message will appear in the landlord's notification panel</p>
                    </div>
                    {sent && (
                        <span className="ml-auto px-3 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full text-[9px] font-black uppercase tracking-widest">
                            ✓ Advice Sent
                        </span>
                    )}
                </div>

                {/* Quick Advice Templates */}
                <div className="mb-5">
                    <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mb-3">Quick Templates</p>
                    <div className="flex flex-wrap gap-2">
                        {[
                            'Please re-upload clearer room images with proper lighting.',
                            'The kitchen image appears to be mislabelled. Please re-submit with the correct room type.',
                            'Your bedroom images have low confidence scores. Consider retaking in better light.',
                            'All images verified successfully. Listing looks great!',
                            'Please provide an exterior view of the property for better tenant trust.',
                        ].map((tmpl, i) => (
                            <button
                                key={i}
                                onClick={() => { setAdviceText(tmpl); setSent(false); }}
                                className="px-3 py-2 bg-stone-50 border border-stone-100 text-stone-500 rounded-xl text-[9px] font-bold hover:border-[#a88a6d]/30 hover:bg-[#a88a6d]/5 hover:text-[#a88a6d] transition-all text-left"
                            >
                                {tmpl}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <textarea
                        rows={4}
                        value={adviceText}
                        onChange={e => { setAdviceText(e.target.value); setSent(false); }}
                        placeholder="Write your professional advice to the landlord based on the AI model report above..."
                        className="w-full px-5 py-4 bg-stone-50 rounded-2xl border border-stone-100 outline-none focus:border-[#a88a6d]/40 focus:ring-4 focus:ring-[#a88a6d]/5 text-sm text-stone-700 font-medium resize-none transition-all placeholder:text-stone-300"
                    />
                    <button
                        onClick={handleSendAdvice}
                        disabled={!adviceText.trim() || sending}
                        className="flex items-center gap-3 px-7 py-4 bg-[#1c1917] hover:bg-black text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-xl shadow-stone-900/10"
                    >
                        <Send size={14} />
                        {sending ? 'Sending...' : 'Send to Landlord'}
                    </button>
                </div>
            </section>
        </div>
    );
};

export default ListingReport;
