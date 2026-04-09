import { createContext, useContext, useState, useEffect } from 'react';

const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
    const [search, setSearch] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [zipcodeFilter, setZipcodeFilter] = useState("");
    const [townFilter, setTownFilter] = useState("");
    const [countyFilter, setCountyFilter] = useState("");
    const [activeCategory, setActiveCategory] = useState('all');
    const [selectedLandlord, setSelectedLandlord] = useState(null);
    const [country, setCountry] = useState("Kenya"); // Default to Kenya
    const [currency, setCurrency] = useState("KSH"); // Default to KSH
    const [filters, setFilters] = useState({
        type: 'all',
        beds: '',
        baths: '',
    });

    const [savedHouses, setSavedHouses] = useState(() => {
        try {
            const saved = localStorage.getItem('savedHouses');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error("Failed to parse savedHouses:", e);
            localStorage.removeItem('savedHouses');
            return [];
        }
    });

    const resetFilters = () => {
        setSearch("");
        setMinPrice("");
        setMaxPrice("");
        setZipcodeFilter("");
        setTownFilter("");
        setCountyFilter("");
        setActiveCategory('all');
        setSelectedLandlord(null);
        setCountry("Kenya");
        setCurrency("KSH");
        setFilters({ type: 'all', beds: '', baths: '' });
    };

    return (
        <SearchContext.Provider value={{
            search, setSearch,
            minPrice, setMinPrice,
            maxPrice, setMaxPrice,
            zipcodeFilter, setZipcodeFilter,
            townFilter, setTownFilter,
            countyFilter, setCountyFilter,
            activeCategory, setActiveCategory,
            selectedLandlord, setSelectedLandlord,
            country, setCountry,
            currency, setCurrency,
            savedHouses, setSavedHouses,
            filters, setFilters,
            resetFilters
        }}>
            {children}
        </SearchContext.Provider>
    );
};

export const useSearch = () => useContext(SearchContext);
