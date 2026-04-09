import { useState, useEffect } from 'react';
import axios from 'axios';
import {
    MapPin, Building2, DollarSign, Bookmark, Search,
    Home as HomeIcon, Crown, Target, Sparkle, Map, LayoutGrid,
    Waves, Dumbbell, Car
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import HouseCard from '../components/HouseCard';
import HouseCardSkeleton from '../components/HouseCardSkeleton';
import HouseDetailsModal from '../components/HouseDetailsModal';
import ComparisonDrawer from '../components/ComparisonDrawer';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useSearch } from '../context/SearchContext';

// Fix for default Leaflet marker icons in React
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to dynamically change map center
const ChangeView = ({ center, zoom }) => {
    const map = useMap();
    map.setView(center, map.getZoom() || zoom);
    return null;
};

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
        zipcodeFilter, setZipcodeFilter,
        townFilter, setTownFilter,
        countyFilter, setCountyFilter,
        selectedLandlord, setSelectedLandlord,
        activeCategory, setActiveCategory,
        country, setCountry,
        currency, setCurrency,
        savedHouses, setSavedHouses
    } = useSearch();

    const [houses, setHouses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedHouse, setSelectedHouse] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [comparedHouses, setComparedHouses] = useState([]);
    const [openFilter, setOpenFilter] = useState(null);
    const [viewMode, setViewMode] = useState('grid');
    const [userLocation, setUserLocation] = useState(null);
    const defaultCenter = [-1.2921, 36.8219]; // Nairobi, Kenya

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation([position.coords.latitude, position.coords.longitude]);
                },
                (error) => {
                    console.error("Error getting location:", error);
                }
            );
        }
    }, []);

    const [recentlyViewed, setRecentlyViewed] = useState(() => {
        try {
            const saved = localStorage.getItem('recentlyViewed');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error("Failed to parse recentlyViewed:", e);
            return [];
        }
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
                if (townFilter) params.append('town', townFilter);
                if (countyFilter) params.append('county', countyFilter);
                if (selectedLandlord) params.append('landlord_id', selectedLandlord.id);
                if (filters.beds) params.append('bedrooms', filters.beds);
                if (country) params.append('country', country);
                if (userLocation) {
                    params.append('user_lat', userLocation[0]);
                    params.append('user_lng', userLocation[1]);
                }

                const response = await axios.get(`/api/houses?${params.toString()}`);
                if (Array.isArray(response.data)) {
                    setHouses(response.data);
                } else {
                    console.error("Houses API did not return an array:", response.data);
                    setHouses([]);
                }

            } catch (err) {
                console.error("Error fetching houses:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHouses();
    }, [search, minPrice, maxPrice, activeCategory, zipcodeFilter, townFilter, countyFilter, filters, selectedLandlord, country, userLocation]);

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
        setActiveCategory('all');
        setTownFilter('');
        setCountyFilter('');
        setZipcodeFilter('');
        setFilters({
            beds: null,
            type: 'all',
            hasPool: false,
            hasGym: false,
            hasGarage: false
        });
        setOpenFilter(null);
    };

    const isFiltered = search || maxPrice || filters.beds || activeCategory !== 'all' || townFilter || countyFilter || zipcodeFilter || filters.hasPool || filters.hasGym || filters.hasGarage;

    return (
        <div className="min-h-screen bg-white font-sans selection:bg-[#8B5FBF] selection:text-white pb-20">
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
                        Finding Your New <br /> Home Is <span className="text-[#C8B6D6] italic">Simple</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-white text-lg mb-12 max-w-2xl mx-auto font-medium drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]"
                    >
                        Explore our curated selection of ultra-modern living spaces
                    </motion.p>

                    <div className="max-w-4xl mx-auto bg-[#1c1917]/80 backdrop-blur-2xl rounded-[2.5rem] md:rounded-full p-3 md:p-2 flex flex-col md:flex-row items-stretch md:items-center shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] border border-white/10 relative gap-4 md:gap-0">
                        <div className="flex-[1.2] flex items-center gap-4 px-6 border-b md:border-b-0 md:border-r border-white/10 h-14 md:h-10">
                            <MapPin size={22} className="text-[#C8B6D6]" />
                            <div className="text-left w-full">
                                <p className="text-[9px] font-black text-[#C8B6D6]/60 uppercase tracking-widest leading-none mb-1">Town / Area</p>
                                <input
                                    type="text"
                                    placeholder="Nairobi GPO, Westlands..."
                                    className="bg-transparent border-none focus:ring-0 p-0 text-white font-bold placeholder:text-white/30 w-full text-sm"
                                    value={townFilter}
                                    onChange={(e) => setTownFilter(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex-[1.2] flex items-center gap-4 px-6 border-b md:border-b-0 md:border-r border-white/10 h-14 md:h-10">
                            <Building2 size={20} className="text-[#C8B6D6]" />
                            <div className="text-left w-full">
                                <p className="text-[9px] font-black text-[#C8B6D6]/60 uppercase tracking-widest leading-none mb-1">County</p>
                                <input
                                    type="text"
                                    placeholder="Nairobi, Kiambu..."
                                    className="bg-transparent border-none focus:ring-0 p-0 text-white font-bold placeholder:text-white/30 w-full text-sm"
                                    value={countyFilter}
                                    onChange={(e) => setCountyFilter(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="relative flex-1 flex items-center gap-4 px-8 border-b md:border-b-0 md:border-r border-white/10 cursor-pointer h-14 md:h-10 group" onClick={() => setOpenFilter(openFilter === 'type' ? null : 'type')}>
                            <Building2 size={20} className="text-[#C8B6D6]" />
                            <div className="text-left">
                                <p className="text-[9px] font-black text-[#C8B6D6]/60 uppercase tracking-widest leading-none mb-1">Typology</p>
                                <p className="text-white font-bold text-sm capitalize whitespace-nowrap">
                                    {filters.beds ? `${filters.beds} Bedroom${filters.beds > 1 ? 's' : ''}` : 'Any Size'}
                                </p>
                            </div>
                            <AnimatePresence>
                                {openFilter === 'type' && (
                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-full left-0 mt-6 bg-[#1c1917]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-2 min-w-[240px] z-50 overflow-hidden">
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
                                                {t && <span className="text-[10px] font-black text-[#C8B6D6] bg-[#C8B6D6]/10 px-2 py-0.5 rounded-full">{counts.beds[t] || 0}</span>}
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="relative flex-1 flex items-center gap-4 px-8 border-b md:border-b-0 md:border-r border-white/10 cursor-pointer h-14 md:h-10 group" onClick={() => setOpenFilter(openFilter === 'amenities' ? null : 'amenities')}>
                            <Sparkle size={20} className="text-[#C8B6D6]" />
                            <div className="text-left">
                                <p className="text-[9px] font-black text-[#C8B6D6]/60 uppercase tracking-widest leading-none mb-1">Amenities</p>
                                <p className="text-white font-bold text-sm capitalize whitespace-nowrap">
                                    {filters.hasPool || filters.hasGym || filters.hasGarage ? 'Selected' : 'Any Amenities'}
                                </p>
                            </div>
                            <AnimatePresence>
                                {openFilter === 'amenities' && (
                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-full left-0 mt-6 bg-[#1c1917]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-2 min-w-[240px] z-50 overflow-hidden">
                                        <label className="w-full text-left px-5 py-3 rounded-xl hover:bg-white/5 transition-colors flex items-center justify-between group cursor-pointer">
                                            <span className="text-xs font-bold text-white/70 group-hover:text-white flex items-center gap-2">
                                                <Waves size={16} /> Pool
                                            </span>
                                            <input
                                                type="checkbox"
                                                checked={filters.hasPool}
                                                onChange={(e) => {
                                                    e.stopPropagation();
                                                    setFilters({ ...filters, hasPool: e.target.checked });
                                                }}
                                                className="form-checkbox h-4 w-4 text-[#C8B6D6] bg-white/10 border-white/20 rounded focus:ring-[#C8B6D6]"
                                            />
                                        </label>
                                        <label className="w-full text-left px-5 py-3 rounded-xl hover:bg-white/5 transition-colors flex items-center justify-between group cursor-pointer">
                                            <span className="text-xs font-bold text-white/70 group-hover:text-white flex items-center gap-2">
                                                <Dumbbell size={16} /> Gym
                                            </span>
                                            <input
                                                type="checkbox"
                                                checked={filters.hasGym}
                                                onChange={(e) => {
                                                    e.stopPropagation();
                                                    setFilters({ ...filters, hasGym: e.target.checked });
                                                }}
                                                className="form-checkbox h-4 w-4 text-[#C8B6D6] bg-white/10 border-white/20 rounded focus:ring-[#C8B6D6]"
                                            />
                                        </label>
                                        <label className="w-full text-left px-5 py-3 rounded-xl hover:bg-white/5 transition-colors flex items-center justify-between group cursor-pointer">
                                            <span className="text-xs font-bold text-white/70 group-hover:text-white flex items-center gap-2">
                                                <Car size={16} /> Garage
                                            </span>
                                            <input
                                                type="checkbox"
                                                checked={filters.hasGarage}
                                                onChange={(e) => {
                                                    e.stopPropagation();
                                                    setFilters({ ...filters, hasGarage: e.target.checked });
                                                }}
                                                className="form-checkbox h-4 w-4 text-[#C8B6D6] bg-white/10 border-white/20 rounded focus:ring-[#C8B6D6]"
                                            />
                                        </label>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="flex-1 flex items-center gap-4 px-8 h-14 md:h-10">
                            <DollarSign size={20} className="text-[#C8B6D6]" />
                            <div className="text-left w-full">
                                <p className="text-[9px] font-black text-[#C8B6D6]/60 uppercase tracking-widest leading-none mb-1">Max Budget</p>
                                <div className="flex items-center">
                                    <span className="text-white font-bold text-xs mr-1">KSh</span>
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
                            className="bg-[#C8B6D6] text-[#1c1917] px-10 py-5 md:py-4 rounded-2xl md:rounded-full font-black uppercase tracking-widest text-[10px] shadow-lg shadow-[#C8B6D6]/20 transition-all ml-0 md:ml-2"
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
                            <span className="text-[10px] font-black uppercase tracking-widest text-[#8B5FBF] opacity-60 mr-2">Filtering by:</span>
                            {search && <FilterChip label={`Near "${search}"`} onClear={() => setSearch('')} />}
                            {country && <FilterChip label={`In ${country}`} onClear={() => setCountry('Kenya')} />}
                            {maxPrice && <FilterChip label={`Under KSh ${maxPrice}`} onClear={() => setMaxPrice('')} />}
                            {filters.beds && <FilterChip label={`${filters.beds} Bedrooms`} onClear={() => setFilters({ ...filters, beds: null })} />}
                            {townFilter && <FilterChip label={`In ${townFilter}`} onClear={() => setTownFilter('')} />}
                            {countyFilter && <FilterChip label={`County: ${countyFilter}`} onClear={() => setCountyFilter('')} />}
                            {zipcodeFilter && <FilterChip label={`ZIP: ${zipcodeFilter}`} onClear={() => setZipcodeFilter('')} />}
                            {activeCategory !== 'all' && <FilterChip label={CATEGORIES.find(cat => cat.id === activeCategory)?.label || activeCategory} onClear={() => setActiveCategory('all')} />}
                            {filters.hasPool && <FilterChip label="Has Pool" onClear={() => setFilters({ ...filters, hasPool: false })} />}
                            {filters.hasGym && <FilterChip label="Has Gym" onClear={() => setFilters({ ...filters, hasGym: false })} />}
                            {filters.hasGarage && <FilterChip label="Has Garage" onClear={() => setFilters({ ...filters, hasGarage: false })} />}
                            <button onClick={clearFilters} className="text-[10px] font-black uppercase tracking-widest text-[#8B5FBF] hover:text-[#6c4a96] ml-auto transition-colors">Reset All</button>
                        </motion.div>
                    )}
                </AnimatePresence>


                <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between mb-16">
                    <div>
                        <h2 className="text-4xl md:text-5xl font-black text-stone-900 tracking-tight italic font-serif leading-none mb-3">
                            Featured & Verified Listings
                        </h2>
                        <p className="text-[#8B5FBF] text-xs font-bold uppercase tracking-wider opacity-60">Curated Trust-Verified Properties for Elite Comfort</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 md:gap-6">
                        {/* Currency Toggle */}
                        <div className="flex items-center bg-stone-100 p-1 rounded-2xl border border-stone-200">
                            <button
                                onClick={() => setCurrency('USD')}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${currency === 'USD' ? 'bg-white text-[#8B5FBF] shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                            >
                                USD ($)
                            </button>
                            <button
                                onClick={() => setCurrency('KSH')}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${currency === 'KSH' ? 'bg-white text-[#8B5FBF] shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                            >
                                KSh
                            </button>
                        </div>

                        {/* Grid/Map Toggle */}
                        <div className="flex items-center bg-stone-100 p-1 rounded-2xl border border-stone-200">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'grid' ? 'bg-white text-[#8B5FBF] shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                            >
                                <LayoutGrid size={14} />
                                <span>Grid</span>
                            </button>
                            <button
                                onClick={() => setViewMode('map')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'map' ? 'bg-white text-[#8B5FBF] shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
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
                    <div className="w-full h-[600px] bg-stone-100 rounded-[3rem] border-4 border-stone-50 overflow-hidden relative group z-0">
                        <MapContainer
                            center={userLocation || defaultCenter}
                            zoom={12}
                            scrollWheelZoom={true}
                            style={{ height: '100%', width: '100%' }}
                            className="z-0"
                        >
                            <ChangeView center={userLocation || defaultCenter} zoom={12} />
                            <TileLayer
                                attribution='&copy; Google Maps'
                                url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
                            />
                            {userLocation && (
                                <Marker position={userLocation}>
                                    <Popup>
                                        <div className="font-bold">Your Location</div>
                                        <div className="text-xs text-stone-500">Approximate area</div>
                                    </Popup>
                                </Marker>
                            )}
                            {houses.map((house) => (
                                <Marker
                                    key={house.house_id}
                                    position={[
                                        parseFloat(house.latitude) || (defaultCenter[0] + (Math.random() - 0.5) * 0.05),
                                        parseFloat(house.longitude) || (defaultCenter[1] + (Math.random() - 0.5) * 0.05)
                                    ]}
                                >
                                    <Popup>
                                        <div className="flex flex-col gap-2 min-w-[200px]">
                                            <div className="h-24 overflow-hidden rounded-xl bg-stone-100">
                                                <img src={house.image_url || '/api/images/placeholder.jpg'} className="w-full h-full object-cover" alt="house" />
                                            </div>
                                            <h4 className="font-bold text-sm">{house.house_type || 'House'}</h4>
                                            <p className="text-[#8B5FBF] font-black">{currency === 'KSH' ? `KSh ${(house.price * 130).toLocaleString()}` : `$${house.price.toLocaleString()}`}</p>
                                            <button
                                                onClick={() => openDetails(house)}
                                                className="mt-2 w-full py-2 bg-[#1c1917] text-white text-[10px] font-black uppercase tracking-widest rounded-lg"
                                            >
                                                View Details
                                            </button>
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>

                        {!userLocation && (
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-white/90 backdrop-blur-md px-6 py-3 rounded-full shadow-xl border border-[#8B5FBF]/20 flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
                                <span className="text-xs font-bold text-stone-700">Please allow location access to find homes near you</span>
                            </div>
                        )}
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
                                            isRecommended={house._distance < 15 || idx < 2} // Mock recommendation for the first 2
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
