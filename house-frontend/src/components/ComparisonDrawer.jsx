import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LayoutGrid, Check, ArrowRight, Zap, Info, ShieldCheck, Waves } from 'lucide-react';

const ComparisonDrawer = ({ isOpen, houses, onClose, onRemove }) => {
    if (!houses || houses.length === 0) return null;

    const attributes = [
        { key: 'price', label: 'Valuation', format: (val) => `$${val.toLocaleString()}` },
        { key: 'bedrooms', label: 'Sanctuaries', format: (val) => `${val} Bedrooms` },
        { key: 'bathrooms', label: 'Tidiness', format: (val) => `${val} Bathrooms` },
        { key: 'area_sqft', label: 'Dimension', format: (val) => `${val} SQFT` },
        { key: 'zipcode', label: 'Territory', format: (val) => `Zone ${val}` },
        { key: 'house_type', label: 'Archetype', format: (val) => val || 'Classic' },
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-stone-900/60 backdrop-blur-md z-[110]"
                    />
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed bottom-0 left-0 right-0 h-[75vh] bg-[#faf9f6] dark:bg-[#0c0a09] rounded-t-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.1)] z-[120] p-10 lg:p-14 flex flex-col items-center border-t border-white/20"
                    >
                        <div className="w-16 h-1 bg-stone-200 dark:bg-stone-800 rounded-full mb-12 shrink-0" />

                        <div className="w-full max-w-7xl flex flex-col h-full overflow-hidden">
                            <div className="flex items-center justify-between mb-12">
                                <div>
                                    <h2 className="text-4xl font-black text-stone-900 dark:text-white font-serif italic tracking-tighter">Architectural Comparison</h2>
                                    <p className="text-[10px] font-black text-[#a88a6d] uppercase tracking-[0.4em] mt-2 italic flex items-center gap-2">
                                        <Waves size={12} /> Analytical assessment of selected residencies
                                    </p>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-3 rounded-full bg-white dark:bg-stone-900 text-stone-400 hover:text-stone-900 dark:hover:text-white transition-all shadow-sm border border-stone-200 dark:border-stone-800"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="flex-grow overflow-x-auto pb-10 no-scrollbar">
                                <div className="flex gap-12 min-w-max h-full pb-4">
                                    {/* Labels Column */}
                                    <div className="flex flex-col gap-6 pt-[220px] sticky left-0 bg-[#faf9f6]/95 dark:bg-[#0c0a09]/95 backdrop-blur-md z-10 pr-8">
                                        {attributes.map(attr => (
                                            <div key={attr.key} className="h-12 flex items-center">
                                                <span className="text-[9px] font-black text-stone-400 uppercase tracking-widest">{attr.label}</span>
                                            </div>
                                        ))}
                                        <div className="h-12 flex items-center">
                                            <span className="text-[9px] font-black text-stone-400 uppercase tracking-widest text-[#a88a6d]">Status</span>
                                        </div>
                                    </div>

                                    {/* Property Columns */}
                                    <AnimatePresence mode="popLayout">
                                        {houses.map((house, idx) => (
                                            <motion.div
                                                key={house.house_id}
                                                initial={{ opacity: 0, scale: 0.9, x: 20 }}
                                                animate={{ opacity: 1, scale: 1, x: 0 }}
                                                exit={{ opacity: 0, scale: 0.9, x: -20 }}
                                                transition={{ duration: 0.4, delay: idx * 0.1 }}
                                                className="w-[280px] flex flex-col gap-6 relative group"
                                            >
                                                <div className="relative h-48 rounded-[2rem] overflow-hidden shadow-xl mb-4 group-hover:shadow-[#a88a6d]/10 group-hover:-translate-y-1 transition-all duration-500">
                                                    <img src={house.image_url || `/api/images/${house.house_id}.jpg`} className="w-full h-full object-cover" alt="" />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-transparent to-transparent" />
                                                    <button
                                                        onClick={() => onRemove(house.house_id)}
                                                        className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur-md rounded-xl text-white hover:bg-red-500 transition-colors"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                    <div className="absolute bottom-4 left-6">
                                                        <p className="text-white font-black font-serif italic text-lg leading-none">${house.price.toLocaleString()}</p>
                                                        <p className="text-[8px] font-black text-white/60 uppercase tracking-widest mt-1">Ref No. {house.house_id}</p>
                                                    </div>
                                                </div>

                                                {attributes.map(attr => (
                                                    <div key={`${house.house_id}-${attr.key}`} className="h-12 flex items-center px-4 rounded-xl bg-white dark:bg-stone-900/50 border border-stone-200/60 dark:border-stone-800 transition-all group-hover:border-[#a88a6d]/30">
                                                        <span className="text-xs font-bold text-stone-900 dark:text-white uppercase tracking-tight">{attr.format(house[attr.key])}</span>
                                                    </div>
                                                ))}

                                                <div className="h-12 flex items-center gap-2 px-4 italic">
                                                    <ShieldCheck size={14} className="text-[#a88a6d]" />
                                                    <span className="text-[9px] font-black text-stone-400 uppercase tracking-widest">Verified Title</span>
                                                </div>

                                                <div className="mt-8">
                                                    <button className="w-full py-4 bg-[#a88a6d] text-white rounded-xl font-black uppercase tracking-widest text-[9px] shadow-lg shadow-[#a88a6d]/10 hover:scale-[1.02] transition-all flex items-center justify-center gap-2">
                                                        Proceed with This <ChevronRight size={14} />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>

                                    {houses.length < 3 && (
                                        <div
                                            onClick={onClose}
                                            className="w-[280px] h-full flex flex-col items-center justify-center border-2 border-dashed border-stone-200 dark:border-stone-800 rounded-[2.5rem] cursor-pointer hover:bg-white dark:hover:bg-stone-900/30 transition-all group"
                                        >
                                            <div className="w-14 h-14 bg-white dark:bg-stone-900 rounded-2xl shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform border border-stone-100 dark:border-stone-800">
                                                <LayoutGrid className="text-stone-300 group-hover:text-[#a88a6d] transition-colors w-5 h-5" />
                                            </div>
                                            <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest">Compare another</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default ComparisonDrawer;
