import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle2,
    XCircle,
    AlertCircle,
    RefreshCcw,
    Eye,
    MoreVertical,
    Check,
    X,
    MessageSquare,
    Brain
} from 'lucide-react';

const RoomVerification = () => {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(null);
    const token = localStorage.getItem('admin_token');

    const fetchImages = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/admin/room-verifications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setImages(res.data);
        } catch (err) {
            console.error("Failed to fetch room verifications", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchImages();
    }, []);

    const handleVerify = async (id, status) => {
        try {
            await axios.post(`/api/admin/room-verifications/${id}/verify`,
                { status },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchImages();
            if (selectedImage?.id === id) setSelectedImage(null);
        } catch (err) {
            alert("Failed to update status");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <RefreshCcw className="animate-spin text-[#8B5FBF]" size={48} />
        </div>
    );

    const StatusBadge = ({ status }) => {
        const styles = {
            pending: "bg-amber-50 text-amber-600 border-amber-100",
            approved: "bg-green-50 text-green-600 border-green-100",
            rejected: "bg-red-50 text-red-600 border-red-100",
            correction_needed: "bg-blue-50 text-blue-600 border-blue-100"
        };
        return (
            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${styles[status]}`}>
                {status.replace('_', ' ')}
            </span>
        );
    };

    return (
        <div className="p-8 space-y-8 pb-32">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-stone-900 tracking-tighter italicCaps uppercase">Room Classification</h1>
                    <p className="text-stone-500 font-medium">Audit CNN predictions vs Landlord labels for integrity</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={fetchImages}
                        className="p-4 bg-white border border-stone-100 rounded-2xl text-stone-400 hover:text-[#8B5FBF] transition-all"
                    >
                        <RefreshCcw size={20} />
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {images.map((img) => {
                    const isMismatched = img.room_type_label !== img.predicted_room;
                    return (
                        <motion.div
                            key={img.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-[2.5rem] border border-stone-100 overflow-hidden shadow-sm hover:shadow-xl transition-all group"
                        >
                            <div className="aspect-[4/3] relative overflow-hidden bg-stone-100">
                                <img src={img.image_url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="Room" />
                                <div className="absolute top-4 right-4 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => setSelectedImage(img)}
                                        className="p-3 bg-white/90 backdrop-blur rounded-2xl shadow-xl hover:bg-stone-900 hover:text-white transition-all"
                                    >
                                        <Eye size={18} />
                                    </button>
                                </div>
                                {isMismatched && img.status === 'pending' && (
                                    <div className="absolute top-4 left-4">
                                        <div className="flex items-center gap-2 px-3 py-1.5 bg-red-600 text-white rounded-full text-[10px] font-black uppercase tracking-tighter shadow-lg">
                                            <AlertCircle size={12} /> Mismatch
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="p-6 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1">Landlord Label</p>
                                        <h4 className="text-lg font-black italic tracking-tight text-stone-900">{img.room_type_label}</h4>
                                    </div>
                                    <StatusBadge status={img.status} />
                                </div>

                                <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100 space-y-2">
                                    <div className="flex justify-between items-center text-[10px] font-black text-stone-400 uppercase tracking-widest">
                                        <span>CNN Prediction</span>
                                        <span className={isMismatched ? "text-red-500" : "text-green-500"}>
                                            {(img.confidence * 100).toFixed(0)}%
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <p className="font-bold text-stone-800">{img.predicted_room}</p>
                                        {img.confidence > 0.8 && <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 pt-2">
                                    <button
                                        onClick={() => handleVerify(img.id, 'approved')}
                                        className="flex items-center justify-center gap-2 py-3 bg-stone-900 text-white rounded-xl text-[10px] font-black uppercase tracking-tighter hover:bg-black transition-all"
                                    >
                                        <Check size={14} /> Approve
                                    </button>
                                    <button
                                        onClick={() => handleVerify(img.id, 'rejected')}
                                        className="flex items-center justify-center gap-2 py-3 bg-white border border-stone-100 text-stone-400 rounded-xl text-[10px] font-black uppercase tracking-tighter hover:bg-stone-50 hover:text-red-600 transition-all"
                                    >
                                        <X size={14} /> Reject
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Modal for full view and more actions */}
            <AnimatePresence>
                {selectedImage && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-stone-900/60 backdrop-blur-xl">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-[3rem] shadow-2xl overflow-hidden max-w-4xl w-full flex flex-col md:flex-row"
                        >
                            <div className="md:w-1/2 bg-stone-100 p-2">
                                <img src={selectedImage.image_url} className="w-full h-full object-contain rounded-[2rem]" alt="Full view" />
                            </div>
                            <div className="flex-1 p-12 flex flex-col justify-between">
                                <div className="space-y-8">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-3xl font-black italic tracking-tighter text-stone-900">Audit Review</h3>
                                            <p className="text-stone-500 text-sm font-medium">Manual override for CNN room classification</p>
                                        </div>
                                        <button onClick={() => setSelectedImage(null)} className="p-3 hover:bg-stone-50 rounded-2xl transition-all">
                                            <X size={24} className="text-stone-400" />
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">User Declared</p>
                                            <p className="text-xl font-bold text-stone-800">{selectedImage.room_type_label}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Neural Analysis</p>
                                            <p className={`text-xl font-bold ${selectedImage.room_type_label !== selectedImage.predicted_room ? 'text-red-500' : 'text-green-500'}`}>
                                                {selectedImage.predicted_room}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="p-6 bg-[#8B5FBF]/5 rounded-3xl border border-[#8B5FBF]/10 space-y-6">
                                        <div className="flex items-center gap-3">
                                            <Brain size={18} className="text-[#8B5FBF]" />
                                            <p className="text-xs font-black uppercase text-stone-900 tracking-wider">Neural Explainability (XAI)</p>
                                        </div>

                                        <div className="flex gap-4">
                                            <div className="w-24 h-24 bg-stone-200 rounded-2xl overflow-hidden flex-shrink-0 border border-[#8B5FBF]/20 shadow-lg">
                                                {selectedImage.heatmap_url ? (
                                                    <img src={selectedImage.heatmap_url} className="w-full h-full object-cover" alt="Heatmap" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-[8px] font-bold text-stone-400">NO HEATMAP</div>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-[10px] font-black text-[#8B5FBF] uppercase">Model Reasoning</p>
                                                <p className="text-xs text-stone-600 leading-relaxed font-medium italic">
                                                    "{selectedImage.model_explanation || 'The model analyzed pixel gradients and texture clusters to derive its classification.'}"
                                                </p>
                                            </div>
                                        </div>

                                        <div className="pt-2 border-t border-[#8B5FBF]/10">
                                            <p className="text-[9px] text-stone-400 font-bold uppercase">
                                                Audit Note: Confidence score of {(selectedImage.confidence * 100).toFixed(1)}% suggests {selectedImage.confidence > 0.8 ? 'high' : 'medium'} reliability.
                                                {selectedImage.room_type_label !== selectedImage.predicted_room ? ' A manual labeling error was detected.' : ' Labeling is consistent with the neural model.'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3 pt-8">
                                    <button
                                        onClick={() => handleVerify(selectedImage.id, 'approved')}
                                        className="w-full py-5 bg-stone-900 text-white rounded-[1.5rem] font-black italic tracking-tighter hover:bg-black transition-all shadow-xl shadow-stone-900/10"
                                    >
                                        CONFIRM & APPROVE
                                    </button>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => handleVerify(selectedImage.id, 'correction_needed')}
                                            className="py-4 bg-white border border-stone-100 text-stone-600 rounded-[1.5rem] font-black italic tracking-tighter hover:border-blue-200 hover:bg-blue-50 transition-all"
                                        >
                                            ASK FOR CORRECTION
                                        </button>
                                        <button
                                            onClick={() => handleVerify(selectedImage.id, 'rejected')}
                                            className="py-4 bg-white border border-stone-100 text-stone-600 rounded-[1.5rem] font-black italic tracking-tighter hover:border-red-200 hover:bg-red-50 transition-all"
                                        >
                                            REJECT IMAGE
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default RoomVerification;
