import { useState, useEffect } from 'react';
import axios from 'axios';
import { Eye, CheckCircle, XCircle, Search, Filter, FileText } from 'lucide-react';

const ListingModeration = () => {
    const [listings, setListings] = useState([]);
    const [filterStatus, setFilterStatus] = useState('pending');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchListings = async () => {
            try {
                const token = localStorage.getItem('admin_token');
                if (!token) {
                    window.location.href = '/login';
                    return;
                }

                const response = await axios.get(`/api/admin/listings?status=${filterStatus}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setListings(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Listing fetch error", error);
                setLoading(false);
            }
        };

        fetchListings();
    }, [filterStatus]);

    const handleAction = async (id, action) => {
        try {
            const token = localStorage.getItem('admin_token');
            if (window.confirm(`Are you sure you want to ${action} this listing?`)) {
                await axios.patch(`/api/admin/listings/${id}/status`, null, {
                    params: { status: action === 'approve' ? 'approved' : 'rejected' },
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                // Optimistic update
                setListings(prev => prev.filter(l => l.id !== id));
            }
        } catch (error) {
            console.error("Action failed", error);
            alert("Failed to update status. Please try again.");
        }
    };

    return (
        <div>
            <header className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-extrabold text-stone-100 tracking-tight font-serif mb-2">Listing Moderation</h1>
                    <p className="text-sm font-medium text-stone-500 uppercase tracking-widest">Approve or Reject Property Submissions</p>
                </div>

                <div className="flex gap-2 bg-[#1c1917] p-1 rounded-lg border border-[#292524]">
                    <button
                        onClick={() => setFilterStatus('pending')}
                        className={`px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${filterStatus === 'pending' ? 'bg-[#292524] text-[#a88a6d] shadow-sm' : 'text-stone-500 hover:text-stone-300'}`}
                    >
                        Pending
                    </button>
                    <button
                        onClick={() => setFilterStatus('approved')}
                        className={`px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${filterStatus === 'approved' ? 'bg-[#292524] text-emerald-500 shadow-sm' : 'text-stone-500 hover:text-stone-300'}`}
                    >
                        Approved
                    </button>
                    <button
                        onClick={() => setFilterStatus('rejected')}
                        className={`px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${filterStatus === 'rejected' ? 'bg-[#292524] text-red-500 shadow-sm' : 'text-stone-500 hover:text-stone-300'}`}
                    >
                        Rejected
                    </button>
                </div>
            </header>

            {/* Listings Table */}
            <div className="bg-[#1c1917] border border-[#292524] rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-left">
                    <thead className="bg-[#0c0a09] border-b border-[#292524]">
                        <tr>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">Property Details</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">Verification Assets</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">Market Price</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest text-right">Moderation</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#292524]">
                        {listings.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="px-6 py-12 text-center text-stone-500 font-medium italic">
                                    No listings found for this filter.
                                </td>
                            </tr>
                        ) : (
                            listings.map(listing => (
                                <tr key={listing.id} className="group hover:bg-[#292524]/30 transition-colors align-top">
                                    <td className="px-6 py-8">
                                        <div className="flex items-start gap-4">
                                            <div className="w-24 h-20 bg-stone-800 rounded-xl overflow-hidden border border-stone-700 shrink-0">
                                                {listing.image_url ? (
                                                    <img src={listing.image_url} alt="Property" className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-stone-600">
                                                        <Search size={16} />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-stone-100 mb-1">{listing.title}</div>
                                                <div className="text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">ZIP {listing.zipcode} • {listing.house_type}</div>
                                                <div className="text-xs text-stone-400 font-medium line-clamp-2 max-w-xs">{listing.description}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-8">
                                        <div className="space-y-4">
                                            <div className="flex gap-2">
                                                {['bedroom_image', 'kitchen_image', 'bathroom_image'].map(imgKey => (
                                                    listing[imgKey] && (
                                                        <a key={imgKey} href={listing[imgKey]} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-lg border border-stone-700 overflow-hidden hover:border-[#a88a6d] transition-all">
                                                            <img src={listing[imgKey]} className="w-full h-full object-cover" alt={imgKey} />
                                                        </a>
                                                    )
                                                ))}
                                            </div>
                                            {listing.legal_docs && (
                                                <a
                                                    href={`/api${listing.legal_docs}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-2 px-3 py-2 bg-stone-800 text-[#a88a6d] rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-stone-700 transition-all border border-[#a88a6d]/20"
                                                >
                                                    <FileText size={14} /> View Legal Documents
                                                </a>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-8">
                                        <div className="text-lg font-black text-[#a88a6d] font-serif italic">${listing.price?.toLocaleString()}</div>
                                        <div className="text-[9px] font-black text-stone-500 uppercase tracking-widest">Monthly Rate</div>
                                    </td>
                                    <td className="px-6 py-8 text-right">
                                        <div className="flex items-center justify-end gap-3">
                                            {filterStatus === 'pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleAction(listing.id, 'approve')}
                                                        className="px-4 py-2 bg-emerald-600/10 text-emerald-500 border border-emerald-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all flex items-center gap-2"
                                                    >
                                                        <CheckCircle size={14} /> Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleAction(listing.id, 'reject')}
                                                        className="px-4 py-2 bg-red-600/10 text-red-500 border border-red-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all flex items-center gap-2"
                                                    >
                                                        <XCircle size={14} /> Reject
                                                    </button>
                                                </>
                                            )}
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

export default ListingModeration;
