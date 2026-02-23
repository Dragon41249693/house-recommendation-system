import { useState, useEffect } from 'react';
import axios from 'axios';
import {
    MapPin, Building2, DollarSign, Bookmark, Search,
    Home as HomeIcon, Crown, Target, Sparkle, Map, LayoutGrid
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import HouseCard from '../components/HouseCard';
import HouseCardSkeleton from '../components/HouseCardSkeleton';
import HouseDetailsModal from '../components/HouseDetailsModal';
import ComparisonDrawer from '../components/ComparisonDrawer';
import { useSearch } from '../context/SearchContext';

// Assuming FilterChip is a simple component or will be defined elsewhere
const FilterChip = ({ label, onClear }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="flex items-center gap-2 bg-stone-100 text-stone-700 text-xs font-bold px-3 py-1.5 rounded-full shadow-sm"
    >
        <span>{label}</span>
        <button onClick={onClear} className="text-stone-400 hover:text-stone-600 transition-colors">
            &times;
        </button>
    </motion.div>
);

const Home = () => {
    const {
        search, setSearch,
        minPrice, setMinPrice,
        maxPrice, setMaxPrice,
        filters, setFilters,
        zipcodeFilter, selectedLandlord,
        activeCategory, setActiveCategory,
        country, setCountry,
        savedHouses, setSavedHouses
    } = useSearch();

    const [houses, setHouses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedHouse, setSelectedHouse] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [comparedHouses, setComparedHouses] = useState([]);
    const [openFilter, setOpenFilter] = useState(null);
    const [viewMode, setViewMode] = useState('grid');

    const [recentlyViewed, setRecentlyViewed] = useState(() => {
        const saved = localStorage.getItem('recentlyViewed');
        return saved ? JSON.parse(saved) : [];
    });

    // Dynamic counts for the UI
    const counts = {
        beds: {
            '1': houses.filter(h => h.bedrooms === 1).length,
            '2': houses.filter(h => h.bedrooms === 2).length,
            '3': houses.filter(h => h.bedrooms === 3).length,
            '4': houses.filter(h => h.bedrooms >= 4).length
        },
        types: {
            'apartment': houses.filter(h => h.house_type?.toLowerCase() === 'apartment').length,
            'villa': houses.filter(h => h.house_type?.toLowerCase() === 'villa').length,
            'studio': houses.filter(h => h.house_type?.toLowerCase().includes('room') || h.house_type?.toLowerCase().includes('bed')).length
        }
    };

    const CATEGORIES = [
        { id: 'all', label: 'All Vistas', icon: HomeIcon },
        { id: 'apartment', label: 'Apartments', icon: Building2 },
        { id: 'villa', label: 'Luxury Villas', icon: Crown },
        { id: 'studio', label: 'Bedsitters', icon: Target },
        { id: 'trending', label: 'Trending Now', icon: Sparkle }
    ];

    useEffect(() => {
        const fetchHouses = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                let query = search;

                // If a category is selected (and not 'all'), include it in the query
                if (activeCategory !== 'all' && activeCategory !== 'trending') {
                    params.append('house_type', activeCategory === 'studio' ? 'bedsitter' : activeCategory);
                }

                if (query) params.append('description', query);
                if (minPrice) params.append('min_price', minPrice);
                if (maxPrice) params.append('max_price', maxPrice);
                if (zipcodeFilter) params.append('zipcode', zipcodeFilter);
                if (selectedLandlord) params.append('landlord_id', selectedLandlord.id);
                if (filters.beds) params.append('bedrooms', filters.beds);
                if (country) params.append('country', country);

                const response = await axios.get(`/api/houses?${params.toString()}`);
                setHouses(response.data);
            } catch (err) {
                console.error("Error fetching houses:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHouses();
    }, [search, minPrice, maxPrice, activeCategory, zipcodeFilter, filters, selectedLandlord, country]);

    const openDetails = (house) => {
        setSelectedHouse(house);
        setIsModalOpen(true);
        setRecentlyViewed(prev => {
            const next = [house, ...prev.filter(h => h.house_id !== house.house_id)].slice(0, 5);
            localStorage.setItem('recentlyViewed', JSON.stringify(next));
            return next;
        });
    };

    const toggleSaveHouse = (house) => {
        setSavedHouses(prev => {
            const isSaved = prev.some(h => h.house_id === house.house_id);
            const next = isSaved ? prev.filter(h => h.house_id !== house.house_id) : [...prev, house];
            localStorage.setItem('savedHouses', JSON.stringify(next));
            window.dispatchEvent(new Event('favoritesUpdated'));
            return next;
        });
    };

    const clearFilters = () => {
        setSearch('');
        setMaxPrice('');
        setMinPrice('');
        setFilters({ ...filters, beds: null, type: 'all' });
        setActiveCategory('all');
    };

    const isFiltered = search || maxPrice || filters.beds || activeCategory !== 'all';

    return (
        <div className="min-h-screen bg-white font-sans selection:bg-[#14b8a6] selection:text-white pb-20">
            {/* fixed overflow-hidden issue by moving it to the image container */}
            <div className="relative h-[75vh] w-full flex items-center justify-center z-40">
                <div className="absolute inset-0 z-0 overflow-hidden">
                    <img
                        src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=2000"
                        alt="Oceanfront Villa"
                        className="w-full h-full object-cover scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/60 backdrop-blur-[1px]" />
                </div>

                <div className="relative z-10 max-w-7xl mx-auto px-6 w-full text-center">
                    <motion.h1
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-6xl md:text-8xl font-black text-white mb-6 tracking-tight leading-[0.9]"
                    >
                        Finding Your New <br /> Home Is <span className="text-[#2dd4bf] italic">Simple</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-white text-lg mb-12 max-w-2xl mx-auto font-medium drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]"
                    >
                        Explore our curated selection of ultra-modern living spaces
                    </motion.p>

                    <div className="max-w-4xl mx-auto bg-[#042f2c]/80 backdrop-blur-2xl rounded-full p-2 flex items-center shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] border border-white/10 relative">
                        <div className="flex-[1.5] flex items-center gap-4 px-8 border-r border-white/10 h-10">
                            <MapPin size={22} className="text-[#2dd4bf]" />
                            <div className="text-left w-full">
                                <p className="text-[9px] font-black text-[#2dd4bf]/60 uppercase tracking-widest leading-none mb-1">Explore</p>
                                <input
                                    type="text"
                                    placeholder="City, Street or Zip"
                                    className="bg-transparent border-none focus:ring-0 p-0 text-white font-bold placeholder:text-white/30 w-full text-sm"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="relative flex-1 flex items-center gap-4 px-8 border-r border-white/10 cursor-pointer h-10 group" onClick={() => setOpenFilter(openFilter === 'type' ? null : 'type')}>
                            <Building2 size={20} className="text-[#2dd4bf]" />
                            <div className="text-left">
                                <p className="text-[9px] font-black text-[#2dd4bf]/60 uppercase tracking-widest leading-none mb-1">Typology</p>
                                <p className="text-white font-bold text-sm capitalize whitespace-nowrap">
                                    {filters.beds ? `${filters.beds} Bedroom${filters.beds > 1 ? 's' : ''}` : 'Any Size'}
                                </p>
                            </div>
                            <AnimatePresence>
                                {openFilter === 'type' && (
                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-full left-0 mt-6 bg-[#042f2c]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-2 min-w-[240px] z-50 overflow-hidden">
                                        {[null, '1', '2', '3', '4'].map(t => (
                                            <button
                                                key={t || 'any'}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setFilters({ ...filters, beds: t });
                                                    setOpenFilter(null);
                                                }}
                                                className="w-full text-left px-5 py-3 rounded-xl hover:bg-white/5 transition-colors flex items-center justify-between group"
                                            >
                                                <span className="text-xs font-bold text-white/70 group-hover:text-white">
                                                    {t ? `${t} Bedroom${parseInt(t) > 1 ? 's' : ''}` : 'Show All Sizes'}
                                                </span>
                                                {t && <span className="text-[10px] font-black text-[#2dd4bf] bg-[#2dd4bf]/10 px-2 py-0.5 rounded-full">{counts.beds[t] || 0}</span>}
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="flex-1 flex items-center gap-4 px-8 h-10">
                            <DollarSign size={20} className="text-[#2dd4bf]" />
                            <div className="text-left w-full">
                                <p className="text-[9px] font-black text-[#2dd4bf]/60 uppercase tracking-widest leading-none mb-1">Max Budget</p>
                                <div className="flex items-center">
                                    <span className="text-white font-bold text-sm mr-0.5">$</span>
                                    <input
                                        type="number"
                                        placeholder="Max Price"
                                        className="bg-transparent border-none focus:ring-0 p-0 text-white font-bold placeholder:text-white/30 w-full text-sm"
                                        value={maxPrice}
                                        onChange={(e) => setMaxPrice(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { }}
                            className="bg-[#2dd4bf] text-[#042f2c] px-10 py-4 rounded-full font-black uppercase tracking-widest text-[10px] shadow-lg shadow-[#2dd4bf]/20 transition-all ml-2"
                        >
                            Discovery
                        </motion.button>
                    </div>
                </div>
            </div>


            <div className="max-w-7xl mx-auto px-6 py-20">
                {/* Active Filter Chips */}
                <AnimatePresence>
                    {isFiltered && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="flex items-center flex-wrap gap-2 mb-12 pb-8 border-b border-stone-50"
                        >
                            <span className="text-[10px] font-black uppercase tracking-widest text-[#0d9488] opacity-60 mr-2">Filtering by:</span>
                            {search && <FilterChip label={`Near "${search}"`} onClear={() => setSearch('')} />}
                            {country && <FilterChip label={`In ${country}`} onClear={() => setCountry('USA')} />}
                            {maxPrice && <FilterChip label={`Under $${maxPrice}`} onClear={() => setMaxPrice('')} />}
                            {filters.beds && <FilterChip label={`${filters.beds} Bedrooms`} onClear={() => setFilters({ ...filters, beds: null })} />}
                            {activeCategory !== 'all' && <FilterChip label={CATEGORIES.find(cat => cat.id === activeCategory)?.label || activeCategory} onClear={() => setActiveCategory('all')} />}
                            <button onClick={clearFilters} className="text-[10px] font-black uppercase tracking-widest text-[#0d9488] hover:text-[#0f766e] ml-auto transition-colors">Reset All</button>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="flex items-center justify-between mb-16">
                    <div>
                        <h2 className="text-5xl font-black text-stone-900 tracking-tight italic font-serif leading-none mb-3">
                            Featured Listings
                        </h2>
                        <p className="text-[#0d9488] text-xs font-bold uppercase tracking-wider opacity-60">Curated high-end properties for ultimate comfort</p>
                    </div>
                    <div className="flex items-center gap-6">
                        {/* Grid/Map Toggle */}
                        <div className="flex items-center bg-stone-100 p-1 rounded-2xl border border-stone-200">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'grid' ? 'bg-white text-[#0d9488] shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                            >
                                <LayoutGrid size={14} />
                                <span>Grid</span>
                            </button>
                            <button
                                onClick={() => setViewMode('map')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'map' ? 'bg-white text-[#0d9488] shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                            >
                                <Map size={14} />
                                <span>Map</span>
                            </button>
                        </div>
                        <div className="flex items-center gap-2 text-stone-400 font-bold text-[10px] uppercase tracking-[0.2em] bg-stone-50 px-4 py-2 rounded-full border border-stone-100">
                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                            <span>{houses.length} Live listings</span>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <HouseCardSkeleton key={n} />)}
                    </div>
                ) : viewMode === 'map' ? (
                    <div className="w-full h-[600px] bg-stone-100 rounded-[3rem] border-4 border-stone-50 overflow-hidden relative group">
                        <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/light-v10/static/-0.1276,51.5074,10/1200x600?access_token=pk.eyJ1IjoibW9ja3VzZXIiLCJhIjoiY2t4dzR4eXl4MHlyNjJwbnp4eXl4MHlyNiJ9')] bg-cover bg-center grayscale opacity-60"></div>
                        <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-sm">
                            <div className="text-center">
                                <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl text-[#0d9488]">
                                    <MapPin size={40} />
                                </div>
                                <h3 className="text-2xl font-black text-stone-900 mb-2">Interactive Map Mode</h3>
                                <p className="text-stone-500 max-w-sm mx-auto text-sm font-medium">Map integration is ready for API connection. <br />Viewing {houses.length} markers in this region.</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            <AnimatePresence mode="popLayout">
                                {houses.map((house, idx) => (
                                    <motion.div
                                        key={house.house_id}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: idx * 0.05 }}
                                    >
                                        <HouseCard
                                            house={house}
                                            onClick={() => openDetails(house)}
                                            isSaved={savedHouses.some(h => h.house_id === house.house_id)}
                                            onToggleSave={() => toggleSaveHouse(house)}
                                            isRecommended={idx < 2} // Mock recommendation for the first 2
                                        />
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>

                        {houses.length === 0 && (
                            <div className="py-20 text-center">
                                <div className="w-20 h-20 bg-stone-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-stone-300">
                                    <Search size={40} />
                                </div>
                                <h3 className="text-2xl font-black text-stone-900 mb-2">No Matches Found</h3>
                                <p className="text-stone-400 max-w-sm mx-auto">Try adjusting your filters to discover hidden gems.</p>
                            </div>
                        )}
                    </>
                )}
            </div>


            <ComparisonDrawer isOpen={comparedHouses.length > 0} houses={comparedHouses} onClose={() => setComparedHouses([])} onRemove={(id) => setComparedHouses(prev => prev.filter(h => h.house_id !== id))} />

            {
                selectedHouse && (
                    <HouseDetailsModal
                        house={selectedHouse}
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                    />
                )
            }
        </div >
    );
};

export default Home;
