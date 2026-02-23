import { createContext, useContext, useState, useEffect } from 'react';

const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
    const [search, setSearch] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [zipcodeFilter, setZipcodeFilter] = useState("");
    const [activeCategory, setActiveCategory] = useState('all');
    const [selectedLandlord, setSelectedLandlord] = useState(null);
    const [country, setCountry] = useState("USA"); // Default to USA
    const [filters, setFilters] = useState({
        type: 'all',
        beds: '',
        baths: '',
    });

    const [savedHouses, setSavedHouses] = useState(() => {
        const saved = localStorage.getItem('savedHouses');
        return saved ? JSON.parse(saved) : [];
    });

    const resetFilters = () => {
        setSearch("");
        setMinPrice("");
        setMaxPrice("");
        setZipcodeFilter("");
        setActiveCategory('all');
        setSelectedLandlord(null);
        setCountry("USA");
        setFilters({ type: 'all', beds: '', baths: '' });
    };

    return (
        <SearchContext.Provider value={{
            search, setSearch,
            minPrice, setMinPrice,
            maxPrice, setMaxPrice,
            zipcodeFilter, setZipcodeFilter,
            activeCategory, setActiveCategory,
            selectedLandlord, setSelectedLandlord,
            country, setCountry,
            savedHouses, setSavedHouses,
            filters, setFilters,
            resetFilters
        }}>
            {children}
        </SearchContext.Provider>
    );
};

export const useSearch = () => useContext(SearchContext);
