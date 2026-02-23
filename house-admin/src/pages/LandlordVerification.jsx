import { useState, useEffect } from 'react';
import axios from 'axios';
import { UserCheck, XCircle, Search, FileText } from 'lucide-react';

const LandlordVerification = () => {
    const [landlords, setLandlords] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLandlords = async () => {
            try {
                const token = localStorage.getItem('admin_token');
                const response = await axios.get('http://127.0.0.1:8000/admin/landlords/pending', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setLandlords(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Landlord fetch error", error);
                setLoading(false);
            }
        };

        fetchLandlords();
    }, []);

    const handleVerify = async (id, action) => {
        try {
            const token = localStorage.getItem('admin_token');
            if (window.confirm(`Are you sure you want to ${action} this landlord?`)) {
                const statusValue = action === 'approve' ? 'verified' : 'rejected';
                await axios.patch(`http://127.0.0.1:8000/admin/users/${id}/verify`, null, {
                    params: { status: statusValue },
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setLandlords(prev => prev.filter(l => l.id !== id));
            }
        } catch (error) {
            console.error("Action failed", error);
            alert("Failed to update status.");
        }
    };

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-3xl font-extrabold text-stone-100 tracking-tight font-serif mb-2">Landlord Verification</h1>
                <p className="text-sm font-medium text-stone-500 uppercase tracking-widest">Review Identity & Ownership Documents</p>
            </header>

            <div className="bg-[#1c1917] border border-[#292524] rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-left">
                    <thead className="bg-[#0c0a09] border-b border-[#292524]">
                        <tr>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">Landlord</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">Contact</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">Documents</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest text-right">Decision</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#292524]">
                        {landlords.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="px-6 py-12 text-center text-stone-500 font-medium italic">
                                    No pending verification requests.
                                </td>
                            </tr>
                        ) : (
                            landlords.map(landlord => (
                                <tr key={landlord.id} className="group hover:bg-[#292524]/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center text-stone-400 font-bold text-xs uppercase border border-stone-700">
                                                {landlord.first_name?.[0]}{landlord.last_name?.[0]}
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-stone-200">{landlord.first_name} {landlord.last_name}</div>
                                                <div className="text-[10px] text-stone-500 uppercase font-medium">Joined {new Date(landlord.created_at).toLocaleDateString()}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-stone-400 text-sm font-medium">
                                        {landlord.email}
                                    </td>
                                    <td className="px-6 py-4 text-stone-400 text-sm">
                                        <button className="flex items-center gap-2 text-[#a88a6d] hover:underline text-xs font-bold uppercase tracking-wider">
                                            <FileText size={14} /> View ID Proof
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => handleVerify(landlord.id, 'approve')}
                                                className="px-4 py-2 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                                            >
                                                Verify
                                            </button>
                                            <button
                                                onClick={() => handleVerify(landlord.id, 'reject')}
                                                className="p-2 text-red-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                                                title="Reject"
                                            >
                                                <XCircle size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default LandlordVerification;
