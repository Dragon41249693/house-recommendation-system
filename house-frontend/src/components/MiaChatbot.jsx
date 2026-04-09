import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, User, Sparkles, MapPin, Zap } from 'lucide-react';
import axios from 'axios';

const MiaChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, text: "Hi! I'm Mia, your DreamHome assistant. How can I help you find your perfect home today?", sender: 'bot' }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { id: Date.now(), text: input, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            // Intelligent Query Analysis - detecting if user is searching for property
            const query = input.toLowerCase();
            const isSearching = query.includes('looking for') || query.includes('search') || query.includes('find') || query.includes('bedroom') || query.includes('nairobi') || query.includes('house') || query.includes('rent');

            if (isSearching) {
                const response = await axios.post('/api/recommendations', {
                    description: input,
                    top_k: 3
                });

                const houses = response.data;
                if (houses && houses.length > 0) {
                    const botMsg = {
                        id: Date.now() + 1,
                        sender: 'bot',
                        text: `I've analyzed our verified properties in Kenya. Based on your request, here are my top neural matches:`,
                        houses: houses
                    };
                    setMessages(prev => [...prev, botMsg]);
                } else {
                    setMessages(prev => [...prev, {
                        id: Date.now() + 1,
                        sender: 'bot',
                        text: "I couldn't find an exact match for that criteria right now, but I'll keep monitoring new listings for you!"
                    }]);
                }
            } else {
                // Generative Fallback / Faq
                let reply = "I'm Mia, specialized in Kenyan real estate. You can ask me to find houses, like '3 bedroom house in Nairobi with a pool'!";
                if (query.includes('hi') || query.includes('hello')) reply = "Hello! Looking for a dream home today?";
                
                setMessages(prev => [...prev, { id: Date.now() + 1, text: reply, sender: 'bot' }]);
            }
        } catch (error) {
            console.error("Mia Error:", error);
            setMessages(prev => [...prev, { id: Date.now() + 1, text: "I'm having a bit of trouble connecting to my neural core. Try again in a moment!", sender: 'bot' }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="fixed bottom-8 right-8 z-[100]">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="mb-6 w-[380px] h-[550px] bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-stone-100 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-[#8B5FBF] to-[#6c4a96] p-6 text-white flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                                    <Bot size={22} />
                                </div>
                                <div>
                                    <h4 className="font-black text-sm uppercase tracking-widest">Mia</h4>
                                    <p className="text-[10px] opacity-70 font-bold">DreamHome Assistant</p>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages */}
                        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar bg-stone-50">
                            {messages.map((m) => (
                                <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-4 rounded-2xl text-sm font-medium leading-relaxed ${m.sender === 'user'
                                            ? 'bg-[#8B5FBF] text-white rounded-tr-none shadow-lg'
                                            : 'bg-white text-stone-700 shadow-xl border border-stone-100 rounded-tl-none'
                                        }`}>
                                        {m.text}
                                        
                                        {m.houses && (
                                            <div className="mt-4 space-y-3">
                                                {m.houses.map((h, i) => (
                                                    <div key={i} className="p-3 bg-stone-50 rounded-xl border border-stone-100 group cursor-pointer hover:border-[#8B5FBF]/30 transition-all">
                                                        <div className="flex gap-3 mb-2">
                                                            <div className="w-16 h-12 bg-stone-200 rounded-lg overflow-hidden shrink-0">
                                                                <img src={h.image_url} className="w-full h-full object-cover" alt="Home" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-[10px] font-black uppercase text-[#8B5FBF] truncate">{h.town || 'Kenya'}</p>
                                                                <p className="text-xs font-bold text-stone-900 truncate">KSh {h.price?.toLocaleString()}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-1.5 py-1.5 px-2 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                                                            <Sparkles size={10} className="text-emerald-500" />
                                                            <span className="text-[8px] font-black uppercase tracking-widest text-emerald-600">AI Match: {h.recommendation_reason}</span>
                                                        </div>
                                                    </div>
                                                ))}
                                                <button className="w-full py-2.5 bg-[#1c1917] text-white rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#8B5FBF] transition-all">
                                                    View All Matches <Zap size={10} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 rounded-tl-none flex gap-1">
                                        <span className="w-1.5 h-1.5 bg-stone-300 rounded-full animate-bounce"></span>
                                        <span className="w-1.5 h-1.5 bg-stone-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                                        <span className="w-1.5 h-1.5 bg-stone-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSend} className="p-6 bg-white border-t border-stone-100 flex gap-2">
                            <input
                                type="text"
                                placeholder="Write a message..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                className="flex-1 bg-stone-50 border-none rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-[#8B5FBF]/20 transition-all outline-none"
                            />
                            <button type="submit" className="bg-[#8B5FBF] text-white p-3 rounded-xl hover:scale-105 transition-all shadow-lg shadow-[#8B5FBF]/20">
                                <Send size={18} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 ${isOpen ? 'bg-[#1c1917] text-[#C8B6D6]' : 'bg-gradient-to-r from-[#8B5FBF] to-[#6c4a96] text-white'
                    }`}
            >
                {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
                {!isOpen && (
                    <span className="absolute -top-1 -right-1 flex h-5 w-5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C8B6D6] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-5 w-5 bg-[#C8B6D6] flex items-center justify-center text-[10px] font-black text-[#1c1917]">1</span>
                    </span>
                )}
            </motion.button>
        </div>
    );
};

export default MiaChatbot;
