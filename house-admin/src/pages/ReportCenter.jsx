import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Flag, XCircle, CheckCircle, Search, Link } from 'lucide-react';

const ReportCenter = () => {
    const navigate = useNavigate();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReports = async () => {
            const token = localStorage.getItem('admin_token');
            if (!token) return navigate('/login');

            try {
                const response = await axios.get('/api/admin/reports', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setReports(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Fetch reports error", error);
                if (error.response?.status === 401) {
                    localStorage.removeItem('admin_token');
                    localStorage.removeItem('admin_role');
                    localStorage.removeItem('admin_name');
                    navigate('/login');
                }
                setLoading(false);
            }
        };

        fetchReports();
    }, [navigate]);

    const handleAction = async (id, action) => {
        // Mock action - in real app, update status
        alert(`Action ${action} on report ${id} executed.`);
        // Assuming we remove it from view
        setReports(prev => prev.filter(r => r.id !== id));
    };

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-3xl font-extrabold text-stone-100 tracking-tight font-serif mb-2">Report Center</h1>
                <p className="text-sm font-medium text-stone-500 uppercase tracking-widest">Review & Resolve Community Conflicts</p>
            </header>

            <div className="bg-[#1c1917] border border-[#292524] rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-left">
                    <thead className="bg-[#0c0a09] border-b border-[#292524]">
                        <tr>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">Resource</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">Reason</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">Reporter</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#292524]">
                        {reports.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="px-6 py-12 text-center text-stone-500 font-medium italic">
                                    No active reports.
                                </td>
                            </tr>
                        ) : (
                            reports.map(report => (
                                <tr key={report.id} className="group hover:bg-[#292524]/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
                                                <Flag size={14} />
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-stone-200">Listing #{report.listing_id}</div>
                                                <div className="text-[10px] text-stone-500 uppercase font-medium">{new Date(report.created_at).toLocaleDateString()}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-stone-400 text-sm font-medium">
                                        "{report.reason}"
                                    </td>
                                    <td className="px-6 py-4 text-stone-400 text-sm">
                                        User #{report.reporter_id}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => handleAction(report.id, 'dismiss')}
                                                className="px-3 py-1.5 text-stone-500 hover:text-stone-300 bg-stone-800 hover:bg-stone-700 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                                            >
                                                Dismiss
                                            </button>
                                            <button
                                                onClick={() => handleAction(report.id, 'suspend')}
                                                className="px-3 py-1.5 text-red-500 hover:text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                                            >
                                                Suspend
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

export default ReportCenter;
