import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Shield, FileCheck, Upload, Loader2, ArrowLeft, CheckCircle } from 'lucide-react';

const ListingVerification = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) return;

        setLoading(true);
        const formData = new FormData();
        formData.append('title_deed', file);

        try {
            const token = localStorage.getItem('token');
            await axios.post(`/api/listings/${id}/verify-physical`, formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            setSuccess(true);
        } catch (err) {
            alert("Upload failed. please check file format.");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#fdfcfb] px-4">
                <div className="max-w-md w-full bg-white rounded-[3rem] p-12 shadow-sm border border-stone-100 text-center">
                    <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 mx-auto mb-8">
                        <CheckCircle size={40} />
                    </div>
                    <h2 className="text-3xl font-black text-stone-900 font-serif italic mb-4">Request Sent</h2>
                    <p className="text-stone-500 mb-10 text-sm leading-relaxed">Our agents in Kenya will now review your title deed and schedule a physical visit to the property.</p>
                    <button onClick={() => navigate('/dashboard/landlord')} className="w-full py-5 bg-[#1c1917] text-white rounded-2xl font-black uppercase tracking-widest text-[10px]">Back to Console</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-[#fdfcfb]">
            <div className="max-w-2xl mx-auto">
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-stone-400 mb-10 hover:text-stone-900 transition-colors">
                    <ArrowLeft size={16} /> Back
                </button>

                <div className="bg-white rounded-[3rem] p-12 shadow-sm border border-stone-100">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-[#8B5FBF]/10 rounded-xl flex items-center justify-center text-[#8B5FBF]">
                            <Shield size={24} />
                        </div>
                        <h1 className="text-3xl font-black text-stone-900 font-serif italic tracking-tighter">Physical Asset Verification</h1>
                    </div>

                    <p className="text-stone-500 text-sm mb-10 leading-relaxed">
                        To earn the <span className="text-[#8B5FBF] font-black uppercase tracking-widest text-[9px]">Verified by DreamHome</span> badge, please upload your property title deed.
                        A fee of <span className="font-black text-stone-900">KSh 1,500</span> will be applied for the site visit by our local agents.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Title Deed / Lease Agreement (PDF/JPG)</label>
                            <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-stone-100 rounded-[2.5rem] cursor-pointer hover:bg-stone-50 transition-all hover:border-[#8B5FBF]/40">
                                <Upload className="text-stone-300 mb-4" size={32} />
                                <span className="text-[10px] font-black uppercase tracking-widest text-stone-400">{file ? file.name : "Select Document"}</span>
                                <input type="file" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !file}
                            className={`w-full py-6 rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-[10px] transition-all flex items-center justify-center gap-3 shadow-xl ${!file ? 'bg-stone-100 text-stone-300' : 'bg-gradient-to-r from-[#8B5FBF] to-[#6FA86B] text-white hover:scale-[1.02] shadow-[0_20px_40px_rgba(139,95,191,0.3)]'}`}
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <><FileCheck size={18} /> Initiate Verification</>}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ListingVerification;
