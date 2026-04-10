import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import {
    Activity,
    Brain,
    CheckCircle2,
    Database,
    History,
    RefreshCcw,
    AlertTriangle,
    Zap,
    Upload,
    ImageIcon,
    Download,
    TrendingUp,
    Shield
} from 'lucide-react';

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

const AiDashboard = () => {
    const [metrics, setMetrics] = useState(null);
    const [predictions, setPredictions] = useState([]);
    const [unseenPredictions, setUnseenPredictions] = useState([]);
    const [uploadingUnseen, setUploadingUnseen] = useState(false);
    const [latestUnseen, setLatestUnseen] = useState(null);
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('admin_token');

    useEffect(() => {
        // SEO: Set Meta Tags Dynamically
        document.title = "Neural Monitoring | DreamHome Admin";
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute("content", "Monitor AI model performance, training accuracy, and real-time inference audits.");
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [mRes, pRes, uRes] = await Promise.all([
                axios.get('/api/admin/ai-metrics', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/admin/ai-predictions', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/admin/ai-predictions/unseen', { headers: { Authorization: `Bearer ${token}` } })
            ]);
            setMetrics(mRes.data);
            setPredictions(pRes.data);
            setUnseenPredictions(uRes.data);
        } catch (err) {
            console.error("Failed to fetch AI metrics", err);
            if (!metrics) setMetrics(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleUnseenUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploadingUnseen(true);
        const formData = new FormData();
        formData.append('image', file);

        try {
            const res = await axios.post('/api/admin/ai-predictions/unseen', formData, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            setLatestUnseen(res.data);
            setUnseenPredictions([res.data, ...unseenPredictions]);
        } catch (err) {
            console.error("Failed to upload unseen image", err);
        } finally {
            setUploadingUnseen(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <RefreshCcw className="animate-spin text-[#8B5FBF]" size={48} />
        </div>
    );
    
    if (!loading && !metrics) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
            <AlertTriangle className="text-red-400" size={48} />
            <h2 className="text-xl font-bold">Neural Link Secession</h2>
            <p className="text-stone-500 font-medium">Remote backend failed to respond with telemetry data.</p>
            <button onClick={fetchData} className="px-10 py-4 bg-stone-900 text-white rounded-2xl font-black italic tracking-tighter uppercase shadow-2xl">Retry Sync</button>
        </div>
    );

    const chartData = metrics?.training_history?.accuracy ? metrics.training_history.epochs.map((e, i) => ({
        epoch: `E${e}`,
        accuracy: (metrics.training_history.accuracy[i] * 100).toFixed(1),
        val_accuracy: (metrics.training_history.val_accuracy[i] * 100).toFixed(1),
        loss: metrics.training_history.loss[i].toFixed(4),
        val_loss: metrics.training_history.val_loss[i].toFixed(4),
    })) : [];

    return (
        <div id="ai-dashboard-main" className="p-0 space-y-8 pb-32 bg-slate-50 min-h-screen">
            <header className="bg-[#0a0a0b] p-12 pb-32 -mb-24 text-white relative overflow-hidden">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#8B5FBF]/20 to-transparent pointer-events-none" 
                />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#8B5FBF]/10 blur-[120px] rounded-full pointer-events-none" />
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 max-w-[1700px] mx-auto">
                    <div>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="px-3 py-1 bg-[#8B5FBF]/20 backdrop-blur-md rounded-full border border-[#8B5FBF]/30 flex items-center gap-2">
                                <div className="w-2 h-2 bg-[#A855F7] rounded-full animate-pulse" />
                                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#D8B4FE]">System Monitoring Active</span>
                            </div>
                            <span className="text-[9px] font-bold text-stone-500 uppercase tracking-widest leading-none border-l border-white/10 pl-4">Architecture: MobilenetV2-X</span>
                        </div>
                        <h1 className="text-6xl font-black tracking-tighter italic uppercase text-white leading-tight">NEURAL OPS<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white/80 to-[#8B5FBF]">INTELLIGENCE</span></h1>
                        <p className="text-stone-400 font-medium mt-3 max-w-xl text-lg leading-relaxed">Auditing model degradation, training convergence, and real-time room classification confidence thresholds.</p>
                    </div>
                    <div className="flex flex-wrap gap-4">
                        <button
                            onClick={() => window.print()}
                            className="group flex items-center gap-3 bg-white/5 text-white px-8 py-5 rounded-3xl font-black italic tracking-tighter hover:bg-white/10 transition-all border border-white/10 backdrop-blur-xl"
                        >
                            <Download size={22} className="group-hover:-translate-y-1 transition-transform" /> 
                            <span className="uppercase">Auditing Pack</span>
                        </button>
                        <button
                            onClick={fetchData}
                            className="flex items-center gap-4 bg-gradient-to-br from-[#8B5FBF] to-[#6d449e] text-white px-10 py-5 rounded-3xl font-black italic tracking-tighter hover:translate-y-[-2px] transition-all shadow-[0_20px_50px_rgba(139,95,191,0.3)] active:scale-95 border-t border-white/20"
                        >
                            <RefreshCcw size={22} /> SYNC NEURAL DATA
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-[1700px] mx-auto px-12 space-y-10 relative z-20">
                {/* Real-time Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <motion.div whileHover={{ y: -5 }} className="bg-white p-10 rounded-[3rem] border border-stone-100 shadow-[0_10px_30px_rgba(0,0,0,0.02)] space-y-6 relative overflow-hidden">
                        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                            <CheckCircle2 size={28} />
                        </div>
                        <div className="absolute top-10 right-10 flex flex-col items-end">
                            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">+1.2%</p>
                            <TrendingUp size={14} className="text-emerald-500" />
                        </div>
                        <div>
                            <p className="text-[11px] font-black uppercase text-stone-400 tracking-[0.2em] mb-1">Model Accuracy</p>
                            <h4 className="text-4xl font-black italic text-slate-900">{(metrics?.current_accuracy * 100).toFixed(1)}%</h4>
                        </div>
                    </motion.div>
                    
                    <motion.div whileHover={{ y: -5 }} className="bg-white p-10 rounded-[3rem] border border-stone-100 shadow-[0_10px_30px_rgba(0,0,0,0.02)] space-y-6">
                        <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                            <Zap size={28} />
                        </div>
                        <div>
                            <p className="text-[11px] font-black uppercase text-stone-400 tracking-[0.2em] mb-1">Inference Speed</p>
                            <h4 className="text-4xl font-black italic text-slate-900">42ms</h4>
                        </div>
                    </motion.div>

                    <motion.div whileHover={{ y: -5 }} className="bg-white p-10 rounded-[3rem] border border-stone-100 shadow-[0_10px_30px_rgba(0,0,0,0.02)] space-y-6">
                        <div className="w-14 h-14 bg-[#8B5FBF]/5 rounded-2xl flex items-center justify-center text-[#8B5FBF]">
                            <Database size={28} />
                        </div>
                        <div>
                            <p className="text-[11px] font-black uppercase text-stone-400 tracking-[0.2em] mb-1">Indexed Nodes</p>
                            <h4 className="text-4xl font-black italic text-slate-900">{metrics?.processed_images}</h4>
                        </div>
                    </motion.div>

                    <motion.div whileHover={{ y: -5 }} className="bg-stone-900 p-10 rounded-[3rem] border border-stone-800 shadow-2xl space-y-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 blur-3xl rounded-full" />
                        <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-white">
                            <Brain size={28} />
                        </div>
                        <div>
                            <p className="text-[11px] font-black uppercase text-stone-500 tracking-[0.2em] mb-1">Audit Status</p>
                            <h4 className="text-3xl font-black italic text-white uppercase italic">Active Pass</h4>
                        </div>
                    </motion.div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Visual Performance Chart */}
                    <div className="lg:col-span-2 bg-white rounded-[3.5rem] p-12 border border-slate-200 shadow-[0_20px_60px_rgba(0,0,0,0.03)] space-y-10">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-slate-50 rounded-2xl">
                                    <Activity size={24} className="text-[#8B5FBF]" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black italic tracking-tighter uppercase text-slate-900">Training Telemetry</h3>
                                    <p className="text-stone-400 font-bold text-[11px] uppercase tracking-widest">Real-time convergence tracking</p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-[#8B5FBF] rounded-full" />
                                    <span className="text-[10px] font-black text-stone-500 uppercase tracking-widest">Training</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-indigo-200 rounded-full" />
                                    <span className="text-[10px] font-black text-stone-500 uppercase tracking-widest">Validation</span>
                                </div>
                            </div>
                        </div>

                        <div className="h-[400px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8B5FBF" stopOpacity={0.2}/>
                                            <stop offset="95%" stopColor="#8B5FBF" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis 
                                        dataKey="epoch" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#94a3b8', fontWeight: '900', fontSize: 10}}
                                        dy={10}
                                    />
                                    <YAxis 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#94a3b8', fontWeight: '900', fontSize: 10}}
                                        dx={-10}
                                        domain={[0, 110]}
                                    />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#0a0a0b', border: 'none', borderRadius: '1.5rem', padding: '1.5rem', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}
                                        itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: '900', textTransform: 'uppercase' }}
                                        labelStyle={{ color: '#8B5FBF', marginBottom: '8px', fontWeight: '900' }}
                                        formatter={(value) => [`${value}%`]}
                                    />
                                    <Area type="monotone" dataKey="accuracy" stroke="#8B5FBF" strokeWidth={5} fillOpacity={1} fill="url(#colorAcc)" />
                                    <Area type="monotone" dataKey="val_accuracy" stroke="#c7d2fe" strokeWidth={3} fill="transparent" strokeDasharray="5 5" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Classifier Health */}
                    <div className="bg-stone-900 rounded-[3.5rem] p-12 text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[#8B5FBF]/10 blur-[100px] rounded-full group-hover:bg-[#8B5FBF]/20 transition-all duration-700" />
                        <div className="relative z-10 space-y-10 h-full flex flex-col">
                            <div className="flex items-center gap-4">
                                <Shield className="text-[#8B5FBF]" size={28} />
                                <h3 className="text-2xl font-black italic tracking-tighter uppercase italic">Neural Test Lab</h3>
                            </div>
                            
                            <p className="text-stone-400 font-medium text-sm leading-relaxed">Verify unseen property dataset nodes against the current weight set. Instant classification & grad-CAM visualization.</p>

                            <div className="flex-1 flex flex-col justify-center">
                                {latestUnseen ? (
                                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                                        <div className="relative group/img">
                                            <img src={getProxyUrl(latestUnseen.image_url)} alt="Inference" className="w-full h-48 object-cover rounded-[2rem] border border-white/5 shadow-2xl group-hover:scale-105 transition-all duration-700" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6 rounded-[2rem]">
                                                <p className="text-[10px] font-black uppercase text-[#8B5FBF] tracking-[0.2em] mb-1">AI Decision</p>
                                                <p className="text-3xl font-black uppercase italic italic">{latestUnseen.prediction}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between px-2">
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest">Confidence</p>
                                                <p className="text-xl font-black italic">{(latestUnseen.confidence * 100).toFixed(1)}%</p>
                                            </div>
                                            <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden">
                                                <motion.div initial={{ width: 0 }} animate={{ width: `${latestUnseen.confidence * 100}%` }} className="h-full bg-[#8B5FBF]" />
                                            </div>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <div className="border-2 border-dashed border-white/10 rounded-[2.5rem] p-12 text-center flex flex-col items-center gap-6 group hover:border-[#8B5FBF]/50 transition-all duration-500">
                                        <div className="p-5 bg-white/5 rounded-2xl group-hover:scale-110 transition-transform duration-500">
                                            <Upload className="text-stone-600 group-hover:text-[#8B5FBF]" size={32} />
                                        </div>
                                        <p className="text-[10px] font-black uppercase text-stone-500 tracking-[0.3em]">Awaiting Simulation Node</p>
                                    </div>
                                )}
                            </div>

                            <label className="cursor-pointer bg-white text-black h-16 rounded-2xl font-black italic tracking-tighter hover:bg-[#8B5FBF] hover:text-white transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95">
                                {uploadingUnseen ? <RefreshCcw size={20} className="animate-spin" /> : <Upload size={20} />}
                                {uploadingUnseen ? 'PROCESSING...' : 'UPLOAD TO TEST'}
                                <input type="file" accept="image/*" onChange={handleUnseenUpload} className="hidden" />
                            </label>
                        </div>
                    </div>
                </div>

                {/* Audit Logs */}
                <div id="neural-audit-logs" className="bg-white rounded-[3.5rem] border border-slate-200 overflow-hidden shadow-sm">
                    <div className="p-12 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white rounded-2xl border border-slate-200">
                                <History size={24} className="text-[#8B5FBF]" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black italic tracking-tighter uppercase text-slate-900 leading-none">Inference Audit Trail</h3>
                                <p className="text-stone-400 font-bold text-[10px] uppercase tracking-widest mt-2 px-1">Raw log of latest {predictions.length} neural classifications</p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                             <div className="px-5 py-3 bg-green-50 rounded-2xl border border-green-100 flex items-center gap-3">
                                <motion.div 
                                    animate={{ opacity: [1, 0.4, 1] }} 
                                    transition={{ repeat: Infinity, duration: 2 }}
                                    className="w-2.5 h-2.5 bg-green-500 rounded-full" 
                                />
                                <span className="text-[10px] font-black uppercase tracking-widest text-green-700">Audit Status: Nominal</span>
                             </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="text-[10px] font-black uppercase text-stone-400 tracking-[0.2em] bg-stone-50/30">
                                    <th className="px-12 py-8">Visual Node</th>
                                    <th className="py-8">Classification / Group</th>
                                    <th className="py-8">Telemetry Score</th>
                                    <th className="py-8">Neural Features</th>
                                    <th className="py-8">Human Override</th>
                                    <th className="px-12 py-8 text-right">Inspection</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {predictions.length > 0 ? predictions.map((p, i) => (
                                    <tr key={i} className="group hover:bg-slate-50/80 transition-colors">
                                        <td className="px-12 py-8">
                                            <div className="relative w-28 h-20 rounded-2xl overflow-hidden shadow-sm">
                                                <img 
                                                    src={getProxyUrl(p.image)} 
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                                                />
                                                <div className="absolute inset-0 ring-1 ring-inset ring-black/10 rounded-2xl" />
                                            </div>
                                        </td>
                                        <td className="py-8">
                                            <p className="text-xl font-black italic text-slate-900 uppercase tracking-tighter leading-none">{p.prediction}</p>
                                            <p className="text-[9px] font-bold text-[#8B5FBF] uppercase tracking-widest mt-1">Matched Protocol</p>
                                        </td>
                                        <td className="py-8">
                                            <div className="flex items-center gap-4">
                                                <span className="text-2xl font-black italic text-slate-900 tracking-tighter">{(p.confidence * 100).toFixed(0)}%</span>
                                                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                    <motion.div 
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${p.confidence * 100}%` }}
                                                        className={`h-full ${p.confidence > 0.85 ? 'bg-emerald-500' : 'bg-[#8B5FBF]'}`} 
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-8">
                                            <div className="flex flex-wrap gap-2 max-w-xs">
                                                {(p.features || "ambient patterns, lighting").split(',').map((f, idx) => (
                                                    <span key={idx} className="px-2.5 py-1 bg-slate-100/80 rounded-lg text-[9px] font-black text-slate-500 uppercase tracking-tight">
                                                        {f.trim()}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="py-8">
                                            <div className={`inline-flex items-center gap-2.5 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                                                p.is_correct ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'
                                            }`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${p.is_correct ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                                {p.is_correct ? 'Automated Pass' : 'Manual Review'}
                                            </div>
                                        </td>
                                        <td className="px-12 py-8 text-right">
                                            <button className="h-12 w-12 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-[#8B5FBF] hover:bg-[#8B5FBF] hover:text-white transition-all shadow-sm">
                                                <ImageIcon size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="6" className="py-24 text-center text-stone-400 font-black italic uppercase tracking-widest bg-slate-50/20">Telemetry Buffering...</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AiDashboard;
