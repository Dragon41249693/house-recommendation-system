import { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Shield, Lock, Unlock, Mail } from 'lucide-react';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem('admin_token');
                if (!token) {
                    window.location.href = '/login';
                    return;
                }

                const response = await axios.get('http://127.0.0.1:8000/admin/users', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setUsers(response.data);
                setLoading(false);
            } catch (error) {
                console.error("User fetch error", error);
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    const toggleStatus = async (id, currentStatus) => {
        try {
            const token = localStorage.getItem('admin_token');
            const newStatus = !currentStatus;

            await axios.patch(`http://127.0.0.1:8000/admin/users/${id}/status`, null, {
                params: { is_active: newStatus },
                headers: { 'Authorization': `Bearer ${token}` }
            });

            setUsers(prev => prev.map(user =>
                user.id === id ? { ...user, is_active: newStatus } : user
            ));
        } catch (error) {
            console.error("Status update failed", error);
            alert("Failed to update user status.");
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
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-500 uppercase tracking-widest">Status</th>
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
                                <td className="px-6 py-4 text-right">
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
