import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { X, MapPin, Bed, Bath, Move, DollarSign, Phone, ShieldCheck, FileText, Info, Calendar, Sparkles, Zap, ChevronRight, ChevronLeft, Bookmark, MessageSquare, CheckCircle, Navigation, Star } from 'lucide-react';
import { useSearch } from '../context/SearchContext';

const HouseDetailsModal = ({ house, isOpen, onClose }) => {
    const { currency } = useSearch();
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    const images = [];
    if (house) {
        const imageSrc = house.image_url || `/api/images/${house.house_id}.jpg`;
        images.push({ id: 'main', url: imageSrc, label: 'Main View' });

        if (house.bedroom_image) {
            images.push({ id: 'bedroom', url: house.bedroom_image, label: 'Bedroom' });
        }
        if (house.kitchen_image) {
            images.push({ id: 'kitchen', url: house.kitchen_image, label: 'Kitchen' });
        }
        if (house.bathroom_image) {
            images.push({ id: 'bathroom', url: house.bathroom_image, label: 'Bathroom' });
        }
    }

    const userEmail = localStorage.getItem('email');
    const userFirstName = localStorage.getItem('firstName');
    const [inquirySent, setInquirySent] = useState(false);

    React.useEffect(() => {
        if (isOpen && house) {
            // Track view
            axios.post(`/api/houses/${house.id}/view`).catch(err => console.error("View track failed", err));
        }
    }, [isOpen, house?.id]);

    const nextImage = () => {
        if (images.length === 0) return;
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };

    const prevImage = () => {
        if (images.length === 0) return;
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    React.useEffect(() => {
        if (!isOpen || !house || images.length === 0) return;
        const timer = setInterval(nextImage, 5000);
        return () => clearInterval(timer);
    }, [isOpen, currentImageIndex, house]);

    if (!house) return null;

    const currentImage = images[currentImageIndex];

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-10">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-stone-900/60 backdrop-blur-xl"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-6xl max-h-[90vh] bg-[#faf9f6]/95 backdrop-blur-2xl rounded-3xl overflow-hidden shadow-2xl border border-white/20 flex flex-col lg:flex-row"
                    >
                        {/* Close button */}
                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 z-50 p-2.5 bg-white/80 hover:bg-white text-stone-900 rounded-full shadow-lg backdrop-blur-md transition-all sm:top-8 sm:right-8 group"
                        >
                            <X size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                        </button>

                        {/* Image Gallery */}
                        <div className="lg:w-1/2 h-[40vh] lg:h-auto relative overflow-hidden group flex flex-col bg-stone-100">
                            {/* Navigation Arrows */}
                            {images.length > 1 && (
                                <>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); prevImage(); }}
                                        className="absolute left-6 top-1/2 -translate-y-1/2 z-20 p-3 bg-white/40 hover:bg-white text-stone-900 rounded-full backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-xl"
                                    >
                                        <ChevronLeft size={20} />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); nextImage(); }}
                                        className="absolute right-6 top-1/2 -translate-y-1/2 z-20 p-3 bg-white/40 hover:bg-white text-stone-900 rounded-full backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-xl"
                                    >
                                        <ChevronRight size={20} />
                                    </button>
                                </>
                            )}

                            {/* Main Image Display */}
                            <div className="flex-1 relative overflow-hidden">
                                <AnimatePresence mode="wait">
                                    <motion.img
                                        key={currentImage.id}
                                        initial={{ opacity: 0, scale: 1.1 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ duration: 0.6 }}
                                        src={currentImage.url}
                                        className="w-full h-full object-cover"
                                        alt={currentImage.label}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=1200";
                                        }}
                                    />
                                </AnimatePresence>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none"></div>

                                {house.score && (
                                    <div className="absolute bottom-8 left-8 bg-white/90 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20 shadow-2xl">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 bg-[#8B5FBF] rounded-full animate-pulse"></div>
                                            <p className="text-[10px] font-black text-stone-900 uppercase tracking-[0.2em] leading-none">
                                                AI Match: {(house.score * 100).toFixed(0)}% Harmony
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Image Thumbnails */}
                            {images.length > 1 && (
                                <div className="bg-white/50 backdrop-blur-md p-4 flex gap-4 overflow-x-auto no-scrollbar z-10 border-t border-white/10">
                                    {images.map((img, idx) => (
                                        <button
                                            key={img.id}
                                            onClick={() => setCurrentImageIndex(idx)}
                                            className={`flex-shrink-0 relative transition-all duration-300 ${currentImageIndex === idx
                                                ? 'scale-105 shadow-2xl'
                                                : 'opacity-60 hover:opacity-100 grayscale hover:grayscale-0'
                                                }`}
                                        >
                                            <img
                                                src={img.url}
                                                alt={img.label}
                                                className={`w-16 h-16 object-cover rounded-xl border-2 ${currentImageIndex === idx ? 'border-[#8B5FBF]' : 'border-transparent'}`}
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Details Area */}
                        <div className="lg:w-1/2 p-8 lg:p-14 overflow-y-auto no-scrollbar flex flex-col">
                            <div className="mb-12 flex flex-col gap-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-[#8B5FBF] font-black uppercase tracking-[0.3em] text-[10px]">
                                        <MapPin size={12} /> {house.zipcode}
                                    </div>
                                    {house.landlord_phone && (
                                        <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-full text-[9px] font-extrabold uppercase tracking-widest border border-emerald-500/20">
                                            <ShieldCheck size={10} /> Verified Listing
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                                    <h2 className="text-4xl lg:text-5xl font-black text-stone-900 font-serif italic tracking-tighter leading-tight">
                                        <span className="text-stone-400 block text-lg font-sans not-italic font-bold tracking-[0.1em] uppercase mb-2">The Sanctuary</span>
                                        {house.house_type || "Classic"} Residency
                                    </h2>
                                    <div className="text-left md:text-right">
                                        <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1">Monthly Value</p>
                                        <p className="text-4xl font-black text-[#8B5FBF] font-serif tracking-tighter italic">
                                            {currency === 'KSH' ? `KSh ${(house.price * 130).toLocaleString()}` : `$${house.price.toLocaleString()}`}<span className="text-sm font-sans not-italic text-stone-400 ml-1">/mo</span>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Property Stats Grid */}
                            <div className="grid grid-cols-3 gap-8 mb-12 py-8 border-y border-stone-200/60">
                                <div className="flex flex-col items-center">
                                    <Bed className="w-5 h-5 text-stone-400 mb-2" />
                                    <p className="text-xl font-black text-stone-900 font-serif italic">{house.bedrooms}</p>
                                    <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest">Bed Spaces</p>
                                </div>
                                <div className="flex flex-col items-center">
                                    <Bath className="w-5 h-5 text-stone-400 mb-2" />
                                    <p className="text-xl font-black text-stone-900 font-serif italic">{house.bathrooms}</p>
                                    <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest">Ablution</p>
                                </div>
                                <div className="flex flex-col items-center">
                                    <Move className="w-5 h-5 text-stone-400 mb-2" />
                                    <p className="text-xl font-black text-stone-900 font-serif italic">{house.area_sqft}</p>
                                    <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest">Sq. Area</p>
                                </div>
                            </div>

                            {/* Trust Profile & Reviews */}
                            <div className="mb-12 space-y-8">
                                <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                                    <h3 className="text-[10px] font-black uppercase text-stone-400 tracking-[0.4em]">Trust Signature</h3>
                                    <div className="flex items-center gap-1">
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <Star key={star} size={10} className={star <= 4 ? "text-amber-500 fill-amber-500" : "text-stone-200"} />
                                        ))}
                                        <span className="text-[10px] font-black text-stone-900 ml-2">4.8 (12 Revs)</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className={`p-6 rounded-[2rem] border transition-all ${house.landlord_phone ? 'bg-emerald-50/50 border-emerald-100/50' : 'bg-stone-50 border-stone-100 opacity-60'}`}>
                                        <div className="flex items-center gap-3 mb-3">
                                            <ShieldCheck size={18} className={house.landlord_phone ? "text-emerald-500" : "text-stone-300"} />
                                            <p className="text-[10px] font-black uppercase tracking-widest text-stone-900">Identity</p>
                                        </div>
                                        <p className="text-[11px] font-bold text-stone-500 leading-tight">
                                            {house.landlord_phone ? "Owner identity verified via National ID & OTP" : "Self-uploaded listing"}
                                        </p>
                                    </div>
                                    <div className={`p-6 rounded-[2rem] border transition-all ${house.is_physically_verified ? 'bg-[#8B5FBF]/5 border-[#8B5FBF]/10' : 'bg-stone-50 border-stone-100 opacity-60'}`}>
                                        <div className="flex items-center gap-3 mb-3">
                                            <MapPin size={18} className={house.is_physically_verified ? "text-[#8B5FBF]" : "text-stone-300"} />
                                            <p className="text-[10px] font-black uppercase tracking-widest text-stone-900">Physical</p>
                                        </div>
                                        <p className="text-[11px] font-bold text-stone-500 leading-tight">
                                            {house.is_physically_verified ? "Physically inspected by DreamHome Agents" : "Remote verification only"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Description & AI Insight */}
                            <div className="space-y-10 mb-12 text-stone-900">
                                <p className="text-stone-600 font-medium leading-[1.8] text-sm italic pr-4">
                                    {house.description ? house.description : `Experience luxury living reimagined in this stunning ${house.bedrooms}-bedroom ${house.house_type ? house.house_type.toLowerCase() : "residence"}. Defined by clean lines, organic textures, and a seamless flow between indoor and outdoor spaces.`}
                                </p>

                                {house.score && (
                                    <div className="p-8 rounded-3xl bg-white border border-stone-200 shadow-sm relative overflow-hidden group/why">
                                        <div className="flex items-center gap-3 mb-6">
                                            <div className="w-10 h-10 bg-[#8B5FBF]/5 rounded-xl flex items-center justify-center text-[#8B5FBF]">
                                                <Sparkles size={20} />
                                            </div>
                                            <h4 className="text-lg font-black text-stone-900 font-serif italic tracking-tighter">AI Harmony Analysis</h4>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-stone-400">
                                                <span>Aesthetic Cohesion</span>
                                                <span className="text-[#8B5FBF]">High Symmetry</span>
                                            </div>
                                            <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                                                <motion.div initial={{ width: 0 }} animate={{ width: '85%' }} transition={{ duration: 1.5, delay: 0.5 }} className="h-full bg-[#8B5FBF] shadow-[0_0_10px_rgba(139,95,191,0.4)]"></motion.div>
                                            </div>
                                            <p className="text-[11px] text-stone-500 font-medium italic mt-2">
                                                "{house.recommendation_reason || `Spatial distribution perfectly aligns with your historical interest in ${house.house_type || 'premium'} layouts. The structural geometry offers an optimized flow for your preferred lifestyle.`}"
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Contact & Inquiry Section */}
                            <div className="mt-auto space-y-6">
                                <div className="p-8 bg-white rounded-[2rem] border border-stone-100 shadow-sm">
                                    <h4 className="text-sm font-black text-stone-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                                        <MessageSquare size={14} className="text-[#8B5FBF]" /> Direct Inquiry
                                    </h4>
                                    {inquirySent ? (
                                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-8 text-center">
                                            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mb-4 shadow-sm">
                                                <CheckCircle size={32} />
                                            </div>
                                            <p className="text-xs font-black text-stone-900 uppercase tracking-widest">Inquiry Sent!</p>
                                            <p className="text-[10px] text-stone-400 font-bold mt-2 mb-6">The landlord will receive your contacts.</p>
                                            <div className="pt-6 border-t border-stone-100 w-full">
                                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8B5FBF] mb-4">Rate your interaction</p>
                                                <div className="flex justify-center gap-2">
                                                    {[1, 2, 3, 4, 5].map(star => (
                                                        <button key={star} className="p-1 hover:scale-125 transition-transform">
                                                            <Star size={20} className="text-stone-200 hover:text-amber-500 hover:fill-amber-500" />
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <form
                                            className="space-y-4"
                                            onSubmit={async (e) => {
                                                e.preventDefault();
                                                const formData = new FormData(e.target);
                                                const inquiryData = {
                                                    listing_id: house.id,
                                                    house_id: house.house_id,
                                                    name: formData.get('name'),
                                                    email: formData.get('email'),
                                                    phone: formData.get('phone'),
                                                    message: formData.get('message')
                                                };
                                                try {
                                                    console.log("Submitting Inquiry:", inquiryData);
                                                    const res = await axios.post('/api/inquiries', inquiryData);
                                                    console.log("Inquiry Response:", res.data);
                                                    setInquirySent(true);
                                                    e.target.reset();
                                                    alert("Success! Your inquiry has been sent to the landlord.");
                                                } catch (err) {
                                                    console.error("Inquiry Error:", err);
                                                    alert(`Failed to send inquiry: ${err.response?.data?.detail || err.message}`);
                                                }
                                            }}
                                        >
                                            <div className="grid grid-cols-2 gap-4">
                                                <input name="name" required defaultValue={userFirstName || ""} placeholder="Full Name" className="w-full px-5 py-4 bg-stone-50 rounded-xl border-none focus:ring-2 focus:ring-[#8B5FBF]/20 text-xs font-black text-stone-900 placeholder-stone-400" />
                                                <input name="phone" required placeholder="Phone Number" className="w-full px-5 py-4 bg-stone-50 rounded-xl border-none focus:ring-2 focus:ring-[#8B5FBF]/20 text-xs font-black text-stone-900 placeholder-stone-400" />
                                            </div>
                                            <input name="email" type="email" required defaultValue={userEmail || ""} placeholder="Email Address" className="w-full px-5 py-4 bg-stone-50 rounded-xl border-none focus:ring-2 focus:ring-[#8B5FBF]/20 text-xs font-black text-stone-900 placeholder-stone-400" />
                                            <textarea name="message" required rows="3" placeholder="I'm interested in this property..." className="w-full px-5 py-4 bg-stone-50 rounded-xl border-none focus:ring-2 focus:ring-[#8B5FBF]/20 text-xs font-black text-stone-900 placeholder-stone-400"></textarea>
                                            <button
                                                type="submit"
                                                className="w-full bg-[#8B5FBF] text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-[#8B5FBF]/20"
                                            >
                                                Submit Request
                                            </button>
                                        </form>
                                    )}
                                </div>

                                <div className="flex flex-col gap-4">
                                    <div className="flex gap-4">
                                        <button
                                            onClick={() => {
                                                if (house.latitude && house.longitude) {
                                                    const url = `https://www.google.com/maps/dir/?api=1&destination=${house.latitude},${house.longitude}`;
                                                    window.open(url, '_blank');
                                                } else {
                                                    alert("Location details unavailable.");
                                                }
                                            }}
                                            className="flex-1 bg-stone-100 text-stone-900 py-5 rounded-[1.5rem] font-black text-center text-[10px] uppercase tracking-widest hover:bg-stone-200 transition-all flex items-center justify-center gap-3"
                                        >
                                            <Navigation size={14} />
                                            Get Directions
                                        </button>
                                        <a
                                            href={`tel:${house.landlord_phone || '+254700000000'}`}
                                            className="flex-1 bg-stone-900 text-white py-5 rounded-[1.5rem] font-black text-center text-[10px] uppercase tracking-widest hover:scale-[1.02] transition-all flex items-center justify-center gap-3 shadow-xl"
                                        >
                                            <Phone size={14} />
                                            Call Landlord ({house.landlord_phone || 'Call Now'})
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default HouseDetailsModal;
