import { Bed, Bath, Square, Heart, MapPin, ShieldCheck, Sparkle } from "lucide-react";
import { motion } from "framer-motion";
import { useSearch } from "../context/SearchContext";

const HouseCard = ({ house, onClick, isSaved, onToggleSave, compact = false, isRecommended = false }) => {
    const { currency } = useSearch();
    const imageSrc = house.image_url || `/api/images/${house.house_id}.jpg`;

    // Fallback names for a more "property name" feel
    const propertyNames = {
        'villa': 'Grand Sunset Villa',
        'apartment': 'Skyline Modern Loft',
        'bungalow': 'Garden Path Retreat',
        'mansion': 'The Estate Manor'
    };
    const propertyName = propertyNames[house.house_type?.toLowerCase()] || `${house.house_type || 'Modern'} Residency`;
    const mockStreet = house.house_id % 2 === 0 ? "32 Ocean Drive" : "145 Pinecrest Lane";

    return (
        <motion.div
            className={`group bg-white rounded-[2.5rem] overflow-hidden transition-all duration-500 cursor-pointer border-2 ${isRecommended ? 'border-[#C8B6D6]/30 shadow-[0_10px_30px_rgba(200,182,214,0.1)]' : 'border-stone-100 shadow-[0_10px_30px_rgba(0,0,0,0.03)]'} ${compact ? 'max-w-sm' : ''}`}
            onClick={onClick}
        >
            {/* 1:1 Aspect Ratio for better 4-column visibility */}
            <div className="relative aspect-square w-full overflow-hidden">
                <img
                    src={imageSrc}
                    alt={propertyName}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 group-hover:rotate-1"
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=600";
                    }}
                />

                {/* Save Toggle */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave();
                    }}
                    className={`absolute top-4 right-4 p-3 rounded-2xl backdrop-blur-xl transition-all duration-300 z-10 ${isSaved ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' : 'bg-white/90 text-stone-400 hover:text-red-500'}`}
                >
                    <Heart size={16} fill={isSaved ? "currentColor" : "none"} />
                </button>

                {/* Recommendation Badge */}
                {isRecommended && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-10 translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                        <div className="flex items-center gap-2 mb-1">
                            <Sparkle size={12} className="text-[#C8B6D6] fill-[#C8B6D6] animate-pulse" />
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">Recommended for you</span>
                        </div>
                        <p className="text-[9px] text-white/70 font-bold uppercase tracking-[0.05em]">
                            {house.recommendation_reason || `Matches your interest in "${house.house_type || 'premium'}" living`}
                        </p>
                    </div>
                )}

                {/* Physical Verification Badge (Diamond Tier) */}
                {house.is_physically_verified && (
                    <div className="absolute top-4 left-4 bg-[#8B5FBF] text-white px-3 py-1.5 rounded-xl border border-white/20 flex items-center gap-1.5 shadow-xl shadow-[#8B5FBF]/30 z-10 transition-transform group-hover:scale-110">
                        <ShieldCheck size={12} strokeWidth={3} />
                        <span className="text-[9px] font-black uppercase tracking-[0.15em]">Physical Trust Verified</span>
                    </div>
                )}

                {/* Landlord Identity Badge */}
                {!house.is_physically_verified && house.landlord_phone && (
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-stone-100 flex items-center gap-1.5 shadow-sm z-10">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                        <span className="text-[9px] font-black uppercase tracking-[0.15em] text-stone-900">ID Verified</span>
                    </div>
                )}
            </div>

            {/* Information Section */}
            <div className="p-6">
                <div className="mb-4">
                    <h3 className="text-lg font-black text-stone-900 tracking-tight mb-1 group-hover:text-[#8B5FBF] transition-colors line-clamp-1">
                        {propertyName}
                    </h3>
                    <div className="flex items-center gap-1.5 text-stone-400">
                        <MapPin size={12} strokeWidth={2.5} className="text-[#8B5FBF]/40" />
                        <p className="text-[10px] font-bold uppercase tracking-widest truncate">
                            {mockStreet}, {house.zipcode}
                        </p>
                    </div>
                </div>

                {/* Minimalist Icons */}
                <div className="flex items-center gap-6 py-4 border-y border-stone-100 mb-5">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-stone-50 flex items-center justify-center">
                            <Bed size={16} className="text-[#8B5FBF]" strokeWidth={2.5} />
                        </div>
                        <span className="text-sm font-black text-stone-900">{house.bedrooms}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-stone-50 flex items-center justify-center">
                            <Bath size={16} className="text-[#8B5FBF]" strokeWidth={2.5} />
                        </div>
                        <span className="text-sm font-black text-stone-900">{house.bathrooms}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-stone-50 flex items-center justify-center">
                            <Square size={14} className="text-[#8B5FBF]" strokeWidth={2.5} />
                        </div>
                        <span className="text-xs font-black text-stone-900">{house.area_sqft}</span>
                    </div>
                </div>

                {/* Price Label */}
                <div className="flex items-center justify-between">
                    <div>
                        <span className="text-2xl font-black text-stone-900 tracking-tighter">
                            {currency === 'KSH' ? `KSh ${(house.price * 130).toLocaleString()}` : `$${house.price.toLocaleString()}`}
                        </span>
                        <span className="text-[11px] font-bold text-stone-400 ml-1.5 uppercase">/ mo</span>
                    </div>
                    <div className="p-2 transition-all duration-300 group-hover:bg-[#8B5FBF]/10 rounded-full">
                        <ShieldCheck size={20} className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default HouseCard;
