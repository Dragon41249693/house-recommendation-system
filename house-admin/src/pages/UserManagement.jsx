import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { User, Shield, Lock, Unlock, Mail, Bell } from 'lucide-react';

const UserManagement = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            const token = localStorage.getItem('admin_token');
            if (!token) return navigate('/login');

            try {
                const response = await axios.get('/api/admin/users', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setUsers(response.data);
                setLoading(false);
            } catch (error) {
                console.error("User fetch error", error);
                if (error.response?.status === 401) {
                    localStorage.removeItem('admin_token');
                    localStorage.removeItem('admin_role');
                    localStorage.removeItem('admin_name');
                    navigate('/login');
                }
                setLoading(false);
            }
        };

        fetchUsers();
    }, [navigate]);

    const toggleStatus = async (id, currentStatus) => {
        try {
            const token = localStorage.getItem('admin_token');
            const newStatus = !currentStatus;

            await axios.patch(`/api/admin/users/${id}/status`, null, {
                params: { is_active: newStatus },
                headers: { 'Authorization': `Bearer ${token}` }
            });

            setUsers(prev => prev.map(user =>
                user.id === id ? { ...user, is_active: newStatus } : user
            ));
        } catch (error) {
            console.error("Status update failed", error);
            if (error.response?.status === 401) {
                localStorage.clear();
                navigate('/login');
            } else {
                alert("Failed to update user status.");
            }
        }
    };

    const handleNotify = async (user) => {
        const title = window.prompt(`Enter notification title for ${user.first_name}:`);
        if (!title) return;
        const message = window.prompt(`Enter message:`);
        if (!message) return;

        try {
            const token = localStorage.getItem('admin_token');
            await axios.post(`/api/admin/notifications`, { 
                user_id: user.id, 
                title, 
                message 
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            alert("Notification sent successfully!");
        } catch (error) {
            console.error("Failed to send notification", error);
            alert("Error sending notification. Please try again.");
        }
    };

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-3xl font-extrabold text-stone-100 tracking-tight font-serif mb-2">User Management</h1>
                <p className="text-sm font-medium text-stone-500 uppercase tracking-widest">Control Access & Roles</p>
            </header>

            <div className="bg-[#1c1917] border border-[#292524] rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-left">
                    <thead className="bg-[#0c0a09] border-b border-[#292524]">
                        <tr>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">User</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">Role</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest text-center">Managed Assets</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">Joined</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#292524]">
                        {users.map(user => (
                            <tr key={user.id} className="group hover:bg-[#292524]/30 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center text-stone-500">
                                            <User size={14} />
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-stone-200">{user.first_name} {user.last_name || ''}</div>
                                            <div className="text-[10px] text-stone-500">{user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${user.role === 'admin' ? 'bg-[#a88a6d]/10 text-[#a88a6d] border-[#a88a6d]/20' :
                                        user.role === 'landlord' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                                            'bg-stone-800 text-stone-400 border-stone-700'
                                        }`}>
                                        {user.role === 'admin' && <Shield size={10} />}
                                        {user.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${user.is_active ? 'text-emerald-500' : 'text-red-500'}`}>
                                        {user.is_active ? 'Active' : 'Disabled'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <div className="text-[10px] font-black text-stone-100 bg-stone-800 px-2 py-1 rounded inline-block">
                                        {user.listing_count}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-[10px] font-black text-stone-500 uppercase tracking-widest">
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button
                                            onClick={() => handleNotify(user)}
                                            className="p-2 text-stone-500 hover:text-[#a88a6d] hover:bg-[#a88a6d]/10 rounded-lg transition-all"
                                            title="Send Notification"
                                        >
                                            <Bell size={16} />
                                        </button>
                                        <button
                                            onClick={() => toggleStatus(user.id, user.is_active)}
                                            className={`p-2 rounded-lg transition-all ${user.is_active
                                                ? 'text-stone-500 hover:text-red-400 hover:bg-red-500/10'
                                                : 'text-stone-500 hover:text-emerald-400 hover:bg-emerald-500/10'
                                                }`}
                                            title={user.is_active ? "Disable Account" : "Enable Account"}
                                        >
                                            {user.is_active ? <Lock size={16} /> : <Unlock size={16} />}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManagement;
