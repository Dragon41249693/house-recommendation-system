import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Home, Plus, TrendingUp, Clock, CheckCircle, XCircle,
    Eye, Edit, Trash2, MapPin, DollarSign, Bed, Bath,
    ShieldCheck, AlertCircle, Bell, FileText, Upload as UploadIcon, Shield,
    ArrowRight, Sparkles, PieChart, Users, Star, MessageSquare,
    ChevronRight, Info, Search, Heart, Camera, Move, Phone, Layers, BarChart3
} from 'lucide-react';
import LandlordSidebar from '../components/LandlordSidebar';

const StatCard = ({ icon: Icon, label, value, subtext, status, color = "teal" }) => {
    const colors = {
        teal: 'from-[#0d9488] to-[#2dd4bf] shadow-[#0d9488]/20',
        blue: 'from-blue-500 to-cyan-400 shadow-blue-500/20',
        amber: 'from-amber-500 to-orange-400 shadow-amber-500/20',
        emerald: 'from-emerald-500 to-teal-400 shadow-emerald-500/20',
        red: 'from-red-500 to-rose-400 shadow-red-500/20',
    };

    return (
        <motion.div
            whileHover={{ y: -8, boxShadow: "0 25px 50px -12px rgba(0,0,0,0.15)" }}
            className="bg-white rounded-[2.5rem] p-7 border border-stone-100 shadow-xl shadow-stone-200/40 relative overflow-hidden group"
        >
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${colors[color]} opacity-[0.03] rounded-bl-full group-hover:scale-150 transition-transform duration-700`} />
            <div className="flex items-start justify-between mb-6 relative z-10">
                <div className={`p-4 rounded-2xl bg-gradient-to-br ${colors[color]} shadow-lg`}>
                    <Icon className="text-white" size={24} strokeWidth={2.5} />
                </div>
                {subtext && (
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-stone-50 rounded-full border border-stone-100 text-[9px] font-black text-stone-400 uppercase tracking-widest">
                        <TrendingUp size={10} className="text-[#0d9488]" />
                        {subtext}
                    </div>
                )}
            </div>
            <p className="text-[10px] font-black text-stone-400 uppercase tracking-[0.2em] mb-1 relative z-10">{label}</p>
            <h3 className="text-4xl font-black text-stone-900 tracking-tighter relative z-10">{value}</h3>
        </motion.div>
    );
};

const StatusBadge = ({ status }) => {
    const styles = {
        pending: 'bg-amber-50 text-amber-600 border-amber-100',
        approved: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        rejected: 'bg-red-50 text-red-600 border-red-100',
        active: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        rented: 'bg-blue-50 text-blue-600 border-blue-100'
    };

    const icons = {
        pending: Clock,
        approved: CheckCircle,
        rejected: XCircle,
        active: CheckCircle,
        rented: FileText
    };

    const Icon = icons[status] || Clock;

    return (
        <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border ${styles[status] || styles.pending}`}>
            <Icon size={12} strokeWidth={3} />
            {status}
        </span>
    );
};

const LandlordDashboard = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [listings, setListings] = useState([]);
    const [inquiries, setInquiries] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        views: 1240,
        inquiries: 0,
        saved: 12
    });
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [landlordStatus, setLandlordStatus] = useState({ verification_status: 'pending', is_active: true });

    // Multi-step upload state
    const [uploadStep, setUploadStep] = useState(1);
    const [uploadData, setUploadData] = useState({
        title: "", price: "", description: "",
        bedrooms: "", bathrooms: "", area_sqft: "", zipcode: "",
        landlord_phone: "", house_type: "House",
        images: { main: null, kitchen: null, bedroom: null, bathroom: null, living: null, exterior: null },
        legal_doc: null
    });

    const firstName = localStorage.getItem('firstName') || 'Landlord';
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchDashboardData();
        fetchInquiries();
        fetchLandlordStatus();
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const response = await axios.get('/api/notifications', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setNotifications(response.data);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        }
    };

    const fetchLandlordStatus = async () => {
        try {
            const response = await axios.get('/api/landlord/status', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setLandlordStatus(response.data);
        } catch (error) {
            console.error('Failed to fetch status:', error);
        }
    };

    const fetchInquiries = async () => {
        try {
            const response = await axios.get('/api/landlord/inquiries', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setInquiries(response.data);
            setStats(prev => ({ ...prev, inquiries: response.data.length }));
        } catch (error) {
            console.error('Failed to fetch inquiries:', error);
        }
    };

    const fetchDashboardData = async () => {
        try {
            const response = await axios.get('/api/landlord/listings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const listingsData = response.data;
            const totalViews = listingsData.reduce((acc, current) => acc + (current.views || 0), 0);

            setListings(listingsData);
            setStats(prev => ({
                ...prev,
                total: listingsData.length,
                active: listingsData.filter(l => l.status === 'approved' || l.status === 'active').length,
                views: totalViews,
                inquiries: inquiries.length
            }));
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
            if (error.response?.status === 401) navigate('/');
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this listing?')) return;
        try {
            await axios.delete(`/api/landlord/listings/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchDashboardData();
        } catch (error) {
            console.error('Failed to delete listing:', error);
        }
    };

    const handleReply = async (inquiryId, replyText, status) => {
        try {
            await axios.post(`/api/landlord/inquiries/${inquiryId}/reply`,
                { reply: replyText, status },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            alert("Response sent successfully!");
            fetchInquiries();
        } catch (error) {
            console.error('Failed to send reply:', error);
            alert("Failed to send response.");
        }
    };

    const handleUploadSubmit = async () => {
        if (!uploadData.legal_doc) return alert("Legal documentation is required for verification.");
        if (!uploadData.images.main) return alert("A main showcase image is required.");

        setLoading(true);
        try {
            const data = new FormData();
            data.append('bedrooms', uploadData.bedrooms);
            data.append('bathrooms', uploadData.bathrooms);
            data.append('area_sqft', uploadData.area_sqft);
            data.append('zipcode', uploadData.zipcode);
            data.append('price', uploadData.price);
            data.append('landlord_phone', uploadData.landlord_phone);
            data.append('house_type', uploadData.house_type);
            data.append('description', uploadData.description);

            // Images
            data.append('image', uploadData.images.main);
            if (uploadData.images.bedroom) data.append('bedroom_image', uploadData.images.bedroom);
            if (uploadData.images.kitchen) data.append('kitchen_image', uploadData.images.kitchen);
            if (uploadData.images.bathroom) data.append('bathroom_image', uploadData.images.bathroom);

            // Legal
            data.append('legal_doc', uploadData.legal_doc);

            await axios.post('/api/houses/upload', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });

            alert("Successfully published! Your listing is now under review.");
            setUploadStep(1);
            setActiveTab('listings');
            fetchDashboardData();
        } catch (error) {
            console.error("Upload failed:", error);
            alert(error.response?.data?.detail || "Deployment failed. Please verify data.");
        } finally {
            setLoading(false);
        }
    };

    // Sub-Views
    const DashboardView = () => (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-12">
            {landlordStatus.verification_status === 'pending' && (
                <div className="bg-amber-50 border border-amber-200 rounded-[2rem] p-8 flex items-center gap-6 shadow-sm">
                    <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-white shrink-0">
                        <Shield size={22} />
                    </div>
                    <div className="flex-1">
                        <h4 className="text-xl font-black text-amber-900 tracking-tight">Verification in Progress</h4>
                        <p className="text-amber-700 text-sm font-medium">Our curators are reviewing your documents. Listings will be visible once approved.</p>
                    </div>
                    <div className="px-5 py-2 bg-white rounded-full border border-amber-200 text-[10px] font-black uppercase text-amber-600 tracking-widest">Under Review</div>
                </div>
            )}
            <div className="flex justify-between items-center mb-12">
                <div>
                    <h1 className="text-5xl font-black text-stone-900 tracking-tighter mb-2">
                        Welcome, <span className="text-[#0d9488]">{firstName}</span>
                    </h1>
                    <p className="text-stone-400 font-bold uppercase tracking-widest text-[11px]">Real-time portfolio performance</p>
                </div>

                <div className="flex items-center gap-6">
                    <div className="relative group">
                        <button className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-stone-400 hover:text-stone-900 border border-stone-100 shadow-sm transition-all relative">
                            <Bell size={20} />
                            {notifications.filter(n => !n.is_read).length > 0 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
                            )}
                        </button>

                        {/* Simple Dropdown on Hover for now */}
                        <div className="absolute right-0 top-full mt-4 w-80 bg-white rounded-[2rem] shadow-2xl border border-stone-100 p-6 opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all z-[100]">
                            <h4 className="font-black text-xs uppercase tracking-widest text-stone-900 mb-6 pb-4 border-b border-stone-50">Notifications</h4>
                            <div className="space-y-4 max-h-96 overflow-y-auto no-scrollbar">
                                {notifications.length === 0 ? (
                                    <p className="text-stone-400 text-xs text-center py-4">No new alerts</p>
                                ) : (
                                    notifications.map(n => (
                                        <div key={n.id} className={`p-4 rounded-2xl border ${n.is_read ? 'bg-stone-50 border-transparent opacity-60' : 'bg-[#0d9488]/5 border-[#0d9488]/10'}`}>
                                            <p className="text-[10px] font-black uppercase text-stone-900 mb-1">{n.title}</p>
                                            <p className="text-xs text-stone-500 font-medium leading-relaxed">{n.message}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="w-12 h-12 bg-[#1c1917] rounded-2xl flex items-center justify-center text-[#a88a6d] font-black shadow-lg">
                        {firstName[0]}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <StatCard icon={Home} label="Properties" value={stats.total} subtext="+2 this month" color="teal" />
                <StatCard icon={Eye} label="Views" value={stats.views.toLocaleString()} subtext="12% increase" color="blue" />
                <StatCard icon={MessageSquare} label="Inquiries" value={stats.inquiries} subtext="3 new today" color="amber" />
                <StatCard icon={Heart} label="Saves" value={stats.saved} color="emerald" />
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white rounded-[2.5rem] p-10 border border-stone-100 shadow-xl shadow-stone-200/40">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h3 className="text-2xl font-black text-stone-900 tracking-tight">Recent Activity</h3>
                                <p className="text-stone-400 font-bold text-[10px] uppercase tracking-widest mt-1">Tenant engagements & status updates</p>
                            </div>
                            <button className="p-3 bg-stone-50 rounded-xl hover:bg-stone-100 transition-colors">
                                <Search size={18} className="text-stone-400" />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {[
                                { user: "John Doe", action: "Requested a visit", prop: "Modern Villa #12", time: "2h ago", icon: Clock, color: "bg-blue-500" },
                                { user: "Sarah Smith", action: "Saved your listing", prop: "Ocean View #05", time: "5h ago", icon: Heart, color: "bg-red-500" },
                                { user: "Market Bot", action: "Price alert: high demand", prop: "Urban Loft #22", time: "1d ago", icon: TrendingUp, color: "bg-[#0d9488]" }
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-6 p-4 hover:bg-stone-50 rounded-2xl transition-all duration-300 group">
                                    <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center shadow-lg`}>
                                        <item.icon size={20} className="text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-black text-stone-900 uppercase tracking-wide text-[11px] mb-0.5">{item.user}</p>
                                        <p className="text-stone-500 text-[13px] font-medium">{item.action} for <span className="text-[#0d9488] font-bold underline cursor-pointer">{item.prop}</span></p>
                                    </div>
                                    <span className="text-[10px] font-black text-stone-300 uppercase tracking-widest">{item.time}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="bg-[#0d9488] rounded-[2.5rem] p-10 text-white relative overflow-hidden group shadow-2xl shadow-[#0d9488]/30 mt-8 sm:mt-0">
                        <div className="absolute -right-10 -top-10 scale-150 opacity-10 group-hover:rotate-12 transition-transform duration-700">
                            <Sparkles size={180} />
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-2xl font-black tracking-tight mb-4 italic">Quick Actions</h3>
                            <div className="space-y-3">
                                <button onClick={() => setActiveTab('add')} className="w-full flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all group/btn border border-white/5">
                                    <span className="font-bold text-sm uppercase tracking-widest">Add New Property</span>
                                    <Plus size={18} className="group-hover/btn:rotate-90 transition-transform" />
                                </button>
                                <button onClick={() => setActiveTab('analytics')} className="w-full flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all group/btn border border-white/5">
                                    <span className="font-bold text-sm uppercase tracking-widest">Market Insights</span>
                                    <BarChart3 size={18} />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-8 border border-stone-100 shadow-xl shadow-stone-200/40 border-l-4 border-l-[#0d9488]">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-[#0d9488]/10 flex items-center justify-center text-[#0d9488]">
                                <Sparkles size={16} />
                            </div>
                            <h4 className="font-black text-stone-900 uppercase tracking-widest text-[11px]">AI Optimization</h4>
                        </div>
                        <div className="space-y-4">
                            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                                <p className="text-[10px] font-black text-[#0d9488] uppercase tracking-widest mb-1">Price Strategy</p>
                                <p className="text-stone-700 text-sm font-medium leading-relaxed">Lower price by <span className="font-bold">5%</span> on Unit #22 to match nearby market average ($1,050).</p>
                            </div>
                            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                                <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Visual Boost</p>
                                <p className="text-stone-700 text-sm font-medium leading-relaxed">Add <span className="font-bold">3 more kitchen photos</span> to increase view-to-lead conversion.</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-amber-500 to-orange-400 rounded-[2.5rem] p-8 text-white shadow-xl shadow-amber-500/20">
                        <div className="flex items-center gap-3 mb-4">
                            <TrendingUp size={20} className="text-white" />
                            <h4 className="font-black uppercase tracking-widest text-[11px]">High Demand</h4>
                        </div>
                        <p className="font-black text-2xl tracking-tighter mb-2">🔥 Trending</p>
                        <p className="text-white/80 text-[11px] font-bold leading-relaxed">12 users saved "Ocean View #05" in the last 24 hours.</p>
                    </div>
                </div>
            </div>
        </motion.div>
    );

    const AddPropertyView = () => {
        const steps = [
            { id: 1, label: 'Base', icon: Info },
            { id: 2, label: 'Specs', icon: Layers },
            { id: 3, label: 'Media', icon: Camera },
            { id: 4, label: 'Legal', icon: ShieldCheck },
        ];

        const handleImageSelect = (slot, file) => {
            setUploadData(prev => ({
                ...prev,
                images: { ...prev.images, [slot]: file }
            }));
        };

        return (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="max-w-4xl">
                <div className="mb-12">
                    <h1 className="text-5xl font-black text-stone-900 tracking-tighter mb-4">List Property</h1>
                    <div className="flex items-center gap-6 overflow-x-auto pb-4 no-scrollbar">
                        {steps.map((s, i) => (
                            <React.Fragment key={s.id}>
                                <div className={`flex items-center gap-4 transition-all duration-500 shrink-0 ${uploadStep >= s.id ? 'opacity-100' : 'opacity-30'}`}>
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-colors ${uploadStep >= s.id ? 'bg-[#0d9488] text-white' : 'bg-stone-100 text-stone-400'}`}>
                                        <s.icon size={18} strokeWidth={2.5} />
                                    </div>
                                    <span className="font-black text-[11px] uppercase tracking-widest text-stone-900">{s.label}</span>
                                </div>
                                {i < steps.length - 1 && <div className="h-[2px] w-8 bg-stone-100 shrink-0" />}
                            </React.Fragment>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-[3rem] p-12 border border-stone-100 shadow-2xl relative overflow-hidden">
                    {uploadStep === 1 && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                            <div className="grid md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Property Title</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Skyline Mansion"
                                        className="w-full px-6 py-5 bg-stone-50 rounded-2xl border-none focus:ring-4 focus:ring-[#0d9488]/10 font-bold transition-all"
                                        value={uploadData.title}
                                        onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Market Price ($)</label>
                                    <div className="relative group">
                                        <DollarSign className="absolute left-5 top-1/2 -translate-y-1/2 text-[#0d9488]" size={18} />
                                        <input
                                            type="number"
                                            placeholder="1200"
                                            className="w-full pl-12 pr-6 py-5 bg-stone-50 rounded-2xl border-none focus:ring-4 focus:ring-[#0d9488]/10 font-black transition-all"
                                            value={uploadData.price}
                                            onChange={(e) => setUploadData({ ...uploadData, price: e.target.value })}
                                        />
                                    </div>
                                    <p className="text-[9px] text-[#0d9488] font-black uppercase tracking-widest mt-2 flex items-center gap-2">
                                        <Sparkles size={10} /> AI Recommendation: $1,150 - $1,300
                                    </p>
                                </div>
                            </div>
                            <div className="grid md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Contact Phone</label>
                                    <div className="relative">
                                        <Phone className="absolute left-5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                                        <input
                                            type="text"
                                            placeholder="+254 700 000000"
                                            className="w-full pl-12 pr-6 py-5 bg-stone-50 rounded-2xl border-none focus:ring-4 focus:ring-[#0d9488]/10 font-bold transition-all"
                                            value={uploadData.landlord_phone}
                                            onChange={(e) => setUploadData({ ...uploadData, landlord_phone: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Description</label>
                                <textarea
                                    rows="4"
                                    className="w-full px-6 py-5 bg-stone-50 rounded-2xl border-none focus:ring-4 focus:ring-[#0d9488]/10 font-medium transition-all"
                                    placeholder="Tell us the story of this space..."
                                    value={uploadData.description}
                                    onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                                ></textarea>
                            </div>
                        </motion.div>
                    )}

                    {uploadStep === 2 && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Typology</label>
                                    <select
                                        className="w-full px-6 py-5 bg-stone-50 rounded-2xl border-none focus:ring-4 focus:ring-[#0d9488]/10 font-bold transition-all"
                                        value={uploadData.house_type}
                                        onChange={(e) => setUploadData({ ...uploadData, house_type: e.target.value })}
                                    >
                                        <option>Apartment</option>
                                        <option>Villa</option>
                                        <option>Studio</option>
                                        <option>Townhouse</option>
                                    </select>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Bedrooms</label>
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map(n => (
                                            <button
                                                key={n}
                                                onClick={() => setUploadData({ ...uploadData, bedrooms: n })}
                                                className={`flex-1 py-4 rounded-xl font-black text-sm transition-all ${uploadData.bedrooms === n ? 'bg-[#0d9488] text-white shadow-lg' : 'bg-stone-50 text-stone-900 border border-transparent hover:border-[#0d9488]/20'}`}
                                            >
                                                {n === 5 ? '5+' : n}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Bathrooms</label>
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4].map(n => (
                                            <button
                                                key={n}
                                                onClick={() => setUploadData({ ...uploadData, bathrooms: n })}
                                                className={`flex-1 py-4 rounded-xl font-black text-sm transition-all ${uploadData.bathrooms === n ? 'bg-[#0d9488] text-white shadow-lg' : 'bg-stone-50 text-stone-900 border border-transparent hover:border-[#0d9488]/20'}`}
                                            >
                                                {n === 4 ? '4+' : n}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Area (Sq Ft)</label>
                                    <input
                                        type="number"
                                        placeholder="e.g. 1500"
                                        className="w-full px-6 py-5 bg-stone-50 rounded-2xl border-none focus:ring-4 focus:ring-[#0d9488]/10 font-bold transition-all"
                                        value={uploadData.area_sqft}
                                        onChange={(e) => setUploadData({ ...uploadData, area_sqft: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Zipcode</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. 00100"
                                        className="w-full px-6 py-5 bg-stone-50 rounded-2xl border-none focus:ring-4 focus:ring-[#0d9488]/10 font-bold transition-all"
                                        value={uploadData.zipcode}
                                        onChange={(e) => setUploadData({ ...uploadData, zipcode: e.target.value })}
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {uploadStep === 3 && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
                            <div>
                                <h4 className="text-xl font-black text-stone-900 mb-2">Showcase Your Property</h4>
                                <p className="text-stone-400 font-medium text-sm">Upload high-fidelity images of all key areas.</p>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                {[
                                    { key: 'main', label: 'Main Showcase', icon: Home },
                                    { key: 'kitchen', label: 'Kitchen Area', icon: Search },
                                    { key: 'bedroom', label: 'Other Bedrooms', icon: Bed },
                                    { key: 'bathroom', label: 'Bathroom Layout', icon: Bath },
                                    { key: 'living', label: 'Living Space', icon: Layers },
                                    { key: 'exterior', label: 'Exterior View', icon: Camera },
                                ].map((slot) => (
                                    <div
                                        key={slot.key}
                                        onClick={() => document.getElementById(`file-${slot.key}`).click()}
                                        className={`aspect-video border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center gap-3 group cursor-pointer transition-all ${uploadData.images[slot.key] ? 'bg-[#0d9488]/5 border-[#0d9488]' : 'bg-stone-50 border-stone-100 hover:bg-stone-100/50 hover:border-[#0d9488]/30'}`}
                                    >
                                        <input
                                            type="file"
                                            id={`file-${slot.key}`}
                                            className="hidden"
                                            onChange={(e) => handleImageSelect(slot.key, e.target.files[0])}
                                        />
                                        <div className={`w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm transition-colors ${uploadData.images[slot.key] ? 'text-[#0d9488]' : 'text-stone-400 group-hover:text-[#0d9488]'}`}>
                                            {uploadData.images[slot.key] ? <CheckCircle size={18} /> : <slot.icon size={18} />}
                                        </div>
                                        <span className={`text-[9px] font-black uppercase tracking-widest transition-colors ${uploadData.images[slot.key] ? 'text-stone-900' : 'text-stone-400 group-hover:text-stone-900'}`}>{slot.label}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {uploadStep === 4 && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10 text-center">
                            <div className="max-w-md mx-auto">
                                <div className="w-20 h-20 bg-[#0d9488]/10 rounded-[2rem] flex items-center justify-center text-[#0d9488] mx-auto mb-8">
                                    <ShieldCheck size={40} />
                                </div>
                                <h4 className="text-2xl font-black text-stone-900 mb-2">Legal Verification</h4>
                                <p className="text-stone-400 font-medium text-sm mb-12">To build community trust, we require proof of ownership or management rights.</p>

                                <div
                                    onClick={() => document.getElementById('legal-doc-input').click()}
                                    className={`p-12 rounded-[3rem] border-2 border-dashed transition-all cursor-pointer ${uploadData.legal_doc ? 'bg-[#0d9488]/5 border-[#0d9488]' : 'bg-stone-50 border-stone-100 hover:border-[#0d9488]'}`}
                                >
                                    <input
                                        type="file"
                                        id="legal-doc-input"
                                        className="hidden"
                                        onChange={(e) => setUploadData({ ...uploadData, legal_doc: e.target.files[0] })}
                                    />
                                    {uploadData.legal_doc ? (
                                        <div className="flex flex-col items-center gap-4">
                                            <FileText className="text-[#0d9488]" size={40} />
                                            <p className="text-sm font-black text-stone-900">{uploadData.legal_doc.name}</p>
                                            <button className="text-[10px] font-black uppercase text-red-500 tracking-widest" onClick={(e) => { e.stopPropagation(); setUploadData({ ...uploadData, legal_doc: null }) }}>Remove</button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-4">
                                            <UploadIcon className="text-stone-300" size={32} />
                                            <p className="text-[10px] font-black uppercase tracking-widest text-stone-400">Upload ownership PDF/Image</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    <div className="mt-12 flex justify-between">
                        <button
                            onClick={() => uploadStep > 1 && setUploadStep(v => v - 1)}
                            className={`px-10 py-4 bg-stone-100 text-stone-900 rounded-2xl font-black uppercase tracking-widest text-xs transition-all ${uploadStep === 1 ? 'opacity-0' : 'hover:bg-stone-200'}`}
                        >
                            Back
                        </button>
                        <button
                            onClick={() => uploadStep < 4 ? setUploadStep(v => v + 1) : handleUploadSubmit()}
                            className="px-10 py-4 bg-[#0d9488] text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-[#0d9488]/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                        >
                            {uploadStep === 4 ? 'Deploy Listing' : 'Continue'}
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </motion.div>
        );
    };

    const ListingsView = () => (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-5xl font-black text-stone-900 tracking-tighter">My Portfolio</h1>
                    <p className="text-stone-400 font-bold uppercase tracking-widest text-[11px] mt-1">{listings.length} Active assets</p>
                </div>
                <button onClick={() => setActiveTab('add')} className="p-5 bg-[#0d9488] text-white rounded-[2rem] shadow-xl shadow-[#0d9488]/20 hover:scale-105 transition-all">
                    <Plus size={24} strokeWidth={3} />
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {listings.map((l, i) => (
                    <motion.div
                        key={l.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white rounded-[2.5rem] border border-stone-100 shadow-xl shadow-stone-200/40 relative overflow-hidden group hover:shadow-2xl transition-all duration-500"
                    >
                        <div className="relative h-64 overflow-hidden">
                            <img src={l.image_url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c'} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                            <div className="absolute top-6 left-6">
                                <StatusBadge status={l.status === 'approved' ? 'active' : l.status} />
                            </div>
                            <div className="absolute bottom-6 right-6">
                                <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl text-[10px] font-black text-stone-900 uppercase">
                                    {l.price?.toLocaleString()} /mo
                                </div>
                            </div>
                        </div>
                        <div className="p-8">
                            <h3 className="text-xl font-black text-stone-900 mb-2 truncate">Unit #{l.house_id || '00' + i}</h3>
                            <div className="flex items-center gap-2 text-stone-400 mb-6">
                                <MapPin size={14} />
                                <span className="text-[10px] font-black uppercase tracking-widest">ZIP {l.zipcode}</span>
                            </div>
                            <div className="flex items-center justify-between mb-6 pb-6 border-b border-stone-50">
                                <div className="text-center">
                                    <p className="text-[9px] font-black text-stone-300 uppercase tracking-widest leading-none mb-1">Views</p>
                                    <p className="text-stone-900 font-bold text-sm">{(l.views || 120 + i * 15).toLocaleString()}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-[9px] font-black text-stone-300 uppercase tracking-widest leading-none mb-1">Saves</p>
                                    <p className="text-stone-900 font-bold text-sm">{l.saves || 8 + i}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-[9px] font-black text-stone-300 uppercase tracking-widest leading-none mb-1">Leads</p>
                                    <p className="text-[#0d9488] font-bold text-sm">{l.leads || 3 + i}</p>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <button className="flex-1 py-3 bg-[#0d9488] text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-[#0f766e] transition-colors">Edit</button>
                                <button className="flex-1 py-3 bg-stone-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-black transition-colors">Pause</button>
                                <button className="flex-1 py-3 bg-white text-stone-900 border border-stone-100 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-stone-50 transition-all">Rent</button>
                                <button onClick={() => handleDelete(l.id)} className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"><Trash2 size={16} /></button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );

    const AnalyticsView = () => (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="space-y-12">
            <div>
                <h1 className="text-5xl font-black text-stone-900 tracking-tighter">Market Intelligence</h1>
                <p className="text-stone-400 font-bold uppercase tracking-widest text-[11px] mt-1">Deep dive into conversion & reach</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-10 border border-stone-100 shadow-xl h-[400px] flex flex-col">
                    <div className="flex justify-between items-start mb-10">
                        <div>
                            <h4 className="text-lg font-black text-stone-900">Visibility Trend</h4>
                            <p className="text-xs text-stone-400">Total Listing Views per week</p>
                        </div>
                        <div className="flex gap-2">
                            {['7D', '1M', '1Y'].map(t => <button key={t} className={`px-4 py-2 rounded-xl text-[10px] font-black ${t === '1M' ? 'bg-[#0d9488] text-white shadow-lg' : 'bg-stone-50 text-stone-400'}`}>{t}</button>)}
                        </div>
                    </div>
                    <div className="flex-1 flex items-end gap-3 pb-4">
                        {[40, 65, 45, 90, 100, 80, 120].map((h, i) => (
                            <motion.div
                                key={i}
                                initial={{ height: 0 }}
                                animate={{ height: `${h}%` }}
                                transition={{ delay: i * 0.1, duration: 1 }}
                                className="flex-1 bg-gradient-to-t from-[#0d9488] to-[#2dd4bf] rounded-t-xl relative group"
                            >
                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-[9px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                    {Math.floor(h * 12)}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <div className="bg-[#1c1917] rounded-[2.5rem] p-10 text-white relative overflow-hidden flex flex-col border border-white/5">
                    <h4 className="text-lg font-black italic tracking-tighter mb-8 text-[#2dd4bf]">Conversion Funnel</h4>
                    <div className="space-y-8 flex-1 flex flex-col justify-center">
                        {[
                            { label: 'Search Appears', val: '2.4k', perc: 100 },
                            { label: 'Card Click-thru', val: '840', perc: 45 },
                            { label: 'Inquiries', val: '23', perc: 12 }
                        ].map((s, i) => (
                            <div key={i} className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest opacity-60">
                                    <span>{s.label}</span>
                                    <span>{s.val}</span>
                                </div>
                                <div className="h-4 bg-white/10 rounded-full overflow-hidden border border-white/5">
                                    <motion.div initial={{ width: 0 }} animate={{ width: `${s.perc}%` }} transition={{ delay: 0.5 + i * 0.2 }} className="h-full bg-gradient-to-r from-[#0d9488] to-[#2dd4bf]" />
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-8 pt-8 border-t border-white/5">
                        <p className="text-[10px] font-black text-[#0d9488] uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Sparkles size={12} /> Optimization Tip
                        </p>
                        <p className="text-[11px] text-white/50 leading-relaxed font-medium">Better photography increases card clicks by <span className="text-white font-bold">35%</span>.</p>
                    </div>
                </div>
            </div>
        </motion.div>
    );

    if (loading) return (
        <div className="min-h-screen bg-stone-50 flex items-center justify-center p-20">
            <div className="text-center">
                <div className="animate-spin w-16 h-16 border-4 border-[#0d9488] border-t-transparent rounded-full mx-auto mb-8 shadow-2xl"></div>
                <h3 className="text-2xl font-black text-stone-900 tracking-tight">Accessing Portal...</h3>
                <p className="text-stone-400 font-bold uppercase tracking-widest text-[11px] mt-2">Initializing Secure Node</p>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-stone-50 selection:bg-[#0d9488] selection:text-white">
            <LandlordSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            <main className="flex-1 ml-72 p-10 lg:p-14 overflow-x-hidden">
                <div className="max-w-7xl mx-auto">
                    <AnimatePresence mode="wait">
                        {activeTab === 'dashboard' && <DashboardView key="dashboard" />}
                        {activeTab === 'add' && <AddPropertyView key="add" />}
                        {activeTab === 'listings' && <ListingsView key="listings" />}
                        {activeTab === 'analytics' && <AnalyticsView key="analytics" />}
                        {activeTab === 'messages' && (
                            <motion.div key="msgs" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                                <div>
                                    <h1 className="text-5xl font-black text-stone-900 tracking-tighter">Tenant Inquiries</h1>
                                    <p className="text-stone-400 font-bold uppercase tracking-widest text-[11px] mt-1">Direct leads from potential residents</p>
                                </div>

                                <div className="grid gap-6">
                                    {inquiries.length === 0 ? (
                                        <div className="bg-white rounded-[3rem] p-20 text-center border border-stone-100 opacity-40">
                                            <MessageSquare size={48} className="mx-auto mb-4" />
                                            <p className="font-black uppercase tracking-widest text-xs">No inquiries yet</p>
                                        </div>
                                    ) : (
                                        inquiries.map((inq, i) => (
                                            <div key={inq.id} className="bg-white rounded-[2.5rem] p-10 border border-stone-100 shadow-xl shadow-stone-200/40 flex flex-col md:flex-row gap-10 items-start">
                                                <div className="flex-1 space-y-6">
                                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-14 h-14 bg-[#0d9488]/10 rounded-2xl flex items-center justify-center text-[#0d9488] font-black text-xl shrink-0">
                                                                {inq.name[0]}
                                                            </div>
                                                            <div>
                                                                <h4 className="text-xl font-black text-stone-900">{inq.name}</h4>
                                                                <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mt-0.5">Interested in {inq.listing_title}</p>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Received</p>
                                                            <p className="text-stone-900 font-bold">{new Date(inq.created_at).toLocaleDateString()}</p>
                                                        </div>
                                                    </div>

                                                    <div className="grid sm:grid-cols-2 gap-4">
                                                        <div className="flex items-center gap-3 bg-stone-50 px-5 py-4 rounded-2xl border border-stone-100">
                                                            <Phone size={14} className="text-[#0d9488]" />
                                                            <span className="text-[11px] font-black uppercase tracking-widest text-stone-600">{inq.phone}</span>
                                                        </div>
                                                        <div className="flex items-center gap-3 bg-stone-50 px-5 py-4 rounded-2xl border border-stone-100">
                                                            <Bell size={14} className="text-[#0d9488]" />
                                                            <span className="text-[11px] font-black tracking-widest text-stone-600 lowercase">{inq.email}</span>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-3">
                                                        <p className="text-[9px] font-black text-stone-300 uppercase tracking-[0.2em] ml-1">Original Inquiry</p>
                                                        <p className="text-stone-600 font-medium leading-relaxed italic bg-stone-50 p-6 rounded-3xl border border-stone-100">
                                                            "{inq.message}"
                                                        </p>
                                                    </div>

                                                    {inq.reply && (
                                                        <div className="bg-[#0d9488]/5 p-6 rounded-3xl border border-[#0d9488]/10 sm:ml-8">
                                                            <p className="text-[9px] font-black text-[#0d9488] uppercase tracking-widest mb-2 flex items-center gap-2"><CheckCircle size={10} /> Your Response</p>
                                                            <p className="text-stone-700 font-medium italic">"{inq.reply}"</p>
                                                        </div>
                                                    )}
                                                </div>
                                                {!inq.reply && (
                                                    <div className="w-full lg:w-80 space-y-4 pt-6 md:pt-0 border-t md:border-t-0 md:border-l border-stone-100 md:pl-10">
                                                        <h5 className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-2">Reply to {inq.name.split(' ')[0]}</h5>
                                                        <textarea
                                                            id={`reply-${inq.id}`}
                                                            placeholder="Type your response or proposed meeting time..."
                                                            rows="4"
                                                            className="w-full p-5 bg-stone-50 rounded-2xl border-none focus:ring-4 focus:ring-[#0d9488]/10 text-sm font-medium transition-all"
                                                        ></textarea>
                                                        <button
                                                            onClick={() => {
                                                                const txt = document.getElementById(`reply-${inq.id}`).value;
                                                                if (txt) handleReply(inq.id, txt, 'accepted');
                                                            }}
                                                            className="w-full py-5 bg-[#0d9488] text-white rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-xl shadow-[#0d9488]/20 hover:scale-[1.02] active:scale-95 transition-all"
                                                        >
                                                            Accept & Reply
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                const txt = document.getElementById(`reply-${inq.id}`).value;
                                                                if (txt) handleReply(inq.id, txt, 'declined');
                                                            }}
                                                            className="w-full py-4 bg-stone-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black transition-all"
                                                        >
                                                            Decline
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </motion.div>
                        )}
                        {activeTab === 'settings' && (
                            <motion.div key="sett" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl bg-white rounded-[3rem] p-12 border border-stone-100 shadow-xl">
                                <h2 className="text-3xl font-black text-stone-900 mb-8 tracking-tight">Portal Configuration</h2>
                                <div className="space-y-6">
                                    <div className="p-6 bg-stone-50 rounded-2xl flex items-center justify-between group cursor-pointer hover:bg-stone-100 transition-all">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-stone-100 text-[#0d9488]"><Bell size={20} /></div>
                                            <span className="font-bold text-stone-700">Push Notifications</span>
                                        </div>
                                        <div className="w-12 h-6 bg-[#0d9488] rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" /></div>
                                    </div>
                                    <div className="p-6 bg-stone-50 rounded-2xl flex items-center justify-between group cursor-pointer hover:bg-stone-100 transition-all">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-stone-100 text-[#0d9488]"><ShieldCheck size={20} /></div>
                                            <span className="font-bold text-stone-700">2FA Security</span>
                                        </div>
                                        <ChevronRight size={18} className="text-stone-300 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
};

export default LandlordDashboard;
