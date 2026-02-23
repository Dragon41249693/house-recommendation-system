import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon: Icon, trend, status = 'neutral' }) => {
    // Premium "Light on Dark" aesthetic
    // Card is white/off-white glass

    const isPositive = trend && trend.includes('+');
    const isNegative = trend && trend.includes('-');

    return (
        <motion.div
            whileHover={{ y: -5, boxShadow: "0 20px 40px -10px rgba(0,0,0,0.3)" }}
            className="relative bg-[#fafaf9] rounded-[2rem] p-8 shadow-xl border border-stone-200 overflow-hidden group"
        >
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity transform scale-150 rotate-12 origin-top-right">
                <Icon size={120} className="text-[#1c1917]" />
            </div>

            <div className="relative z-10 flex flex-col h-full justify-between">
                <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-[#1c1917] flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                        <Icon size={24} strokeWidth={2} />
                    </div>
                    {trend && (
                        <div className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${isPositive ? 'bg-emerald-100 text-emerald-800' :
                                isNegative ? 'bg-red-100 text-red-800' : 'bg-stone-100 text-stone-600'
                            }`}>
                            {isPositive ? <TrendingUp size={12} /> : isNegative ? <TrendingDown size={12} /> : <Minus size={12} />}
                            {trend}
                        </div>
                    )}
                </div>

                <div>
                    <h3 className="text-4xl font-black text-[#1c1917] mb-2 tracking-tighter font-serif italic">
                        {value}
                    </h3>
                    <p className="text-[11px] font-bold text-stone-400 uppercase tracking-widest">
                        {title}
                    </p>
                </div>
            </div>

            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#a88a6d] to-transparent opacity-50"></div>
        </motion.div>
    );
};

export default StatCard;
