import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, Zap, AlertCircle } from 'lucide-react';

const ScannerModal = ({ isOpen, onClose }) => {
    const scannerRef = useRef(null);
    const [scanResult, setScanResult] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen) {
            const scanner = new Html5QrcodeScanner(
                'reader',
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1.0
                },
                /* verbose= */ false
            );

            scanner.render(onScanSuccess, onScanFailure);

            return () => {
                scanner.clear().catch(error => {
                    console.error("Failed to clear scanner", error);
                });
            };
        }
    }, [isOpen]);

    function onScanSuccess(decodedText, decodedResult) {
        setScanResult(decodedText);
        // If it's a URL, open it or handle it
        if (decodedText.startsWith('http')) {
            window.location.href = decodedText;
        }
    }

    function onScanFailure(error) {
        // console.warn(`Code scan error = ${error}`);
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[250] flex items-center justify-center p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-[#1c1917]/95 backdrop-blur-2xl"
                    />
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative bg-white rounded-[3rem] p-8 max-w-lg w-full overflow-hidden shadow-2xl"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-2xl font-black text-stone-900 tracking-tighter italic font-serif leading-none">Smart Scanner.</h3>
                                <p className="text-[10px] font-black text-[#8B5FBF] uppercase tracking-widest mt-1">Scan Property QR Codes</p>
                            </div>
                            <button onClick={onClose} className="p-3 rounded-2xl bg-stone-50 text-stone-400 hover:text-stone-900 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="relative">
                            <div id="reader" className="w-full rounded-[2rem] overflow-hidden border-4 border-stone-50 shadow-inner"></div>

                            {!scanResult && (
                                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                    <div className="w-64 h-64 border-2 border-white/50 border-dashed rounded-3xl flex items-center justify-center">
                                        <div className="w-full h-0.5 bg-[#8B5FBF] animate-scan opacity-50 shadow-[0_0_15px_#8B5FBF]"></div>
                                    </div>
                                </div>
                            )}

                            {scanResult && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="absolute inset-0 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center"
                                >
                                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                                        <Zap size={32} />
                                    </div>
                                    <h4 className="text-lg font-black text-stone-900 mb-2">Code Detected!</h4>
                                    <p className="text-sm font-medium text-stone-500 break-all mb-6 px-4">{scanResult}</p>
                                    <button
                                        onClick={() => setScanResult(null)}
                                        className="py-4 px-8 bg-[#1c1917] text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-[#8B5FBF] transition-all"
                                    >
                                        Scan Again
                                    </button>
                                </motion.div>
                            )}
                        </div>

                        <div className="mt-8 flex items-center gap-4 p-5 bg-amber-50 rounded-2xl border border-amber-100">
                            <AlertCircle className="text-amber-500 shrink-0" size={18} />
                            <p className="text-[10px] font-bold text-amber-700 leading-relaxed uppercase tracking-widest">
                                Point your camera at any DreamHome QR code to instantly view property details.
                            </p>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ScannerModal;
