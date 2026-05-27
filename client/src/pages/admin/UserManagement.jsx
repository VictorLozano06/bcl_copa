import React, { useState, useEffect } from 'react';
import { Users, Shield, Trash2, UserCog, Mail, Calendar } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import adminService from '../../services/adminService';

const UserManagement = () => {
    const { t } = useTranslation();
    const [users, setUsers] = useState([]);
    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const fetchUsers = async () => {
        try {
            const data = await adminService.getUsers();
            if (Array.isArray(data)) {
                setUsers(data);
            } else {
                setUsers([]);
            }
        } catch (err) {
            console.error("Error fetching users:", err);
            setUsers([]);
        }
    };

    const fetchTeams = async () => {
        try {
            const data = await adminService.getTeams();
            setTeams(data || []);
        } catch (err) {
            console.error("Error fetching teams:", err);
        }
    };

    const initData = async () => {
        setLoading(true);
        await Promise.all([fetchUsers(), fetchTeams()]);
        setLoading(false);
    };

    useEffect(() => {
        initData();
    }, []);

    const handleUpdateUser = async (userId, updates) => {
        setActionLoading(true);
        try {
            await adminService.updateUser({ id: userId, ...updates });
            fetchUsers();
        } catch (err) {
            alert(t('admin.user_management.errors.update_role') || 'Error al actualizar usuario');
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm(t('admin.user_management.confirm_delete'))) return;

        setActionLoading(true);
        try {
            await adminService.deleteUser(userId);
            fetchUsers();
        } catch (err) {
            alert(t('admin.user_management.errors.delete_user'));
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <div style={{ padding: '2rem' }}>{t('admin.user_management.loading')}</div>;

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ background: 'var(--primary)', padding: '0.8rem', borderRadius: '12px', display: 'flex' }}>
                    <Users size={24} color="#000" />
                </div>
                <div>
                    <h2 style={{ margin: 0 }}>{t('admin.user_management.title')}</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>{t('admin.user_management.desc')}</p>
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border)' }}>
                                <th style={thStyle}>{t('admin.user_management.table.user')}</th>
                                <th style={thStyle}>{t('admin.user_management.table.email')}</th>
                                <th style={thStyle}>{t('admin.user_management.table.role')}</th>
                                <th style={thStyle}>{t('admin.user_management.table.date')}</th>
                                <th style={thStyle}>{t('admin.user_management.table.actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users && users.length > 0 ? users.map(u => (
                                <tr key={u.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>
                                                {(u.username || '??').substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 'bold' }}>{u.username || 'Usuario'}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.name || ''}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                                            <Mail size={14} opacity={0.5} /> {u.email || '-'}
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: 'bold',
                                            textTransform: 'uppercase',
                                            background: u.role === 'admin' ? 'rgba(212, 175, 55, 0.2)' : 'rgba(255,255,255,0.05)',
                                            color: u.role === 'admin' ? 'var(--primary)' : 'var(--text-muted)',
                                            border: u.role === 'admin' ? '1px solid var(--primary)' : '1px solid var(--border)'
                                        }}>
                                            {u.role || 'user'}
                                        </span>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Calendar size={14} opacity={0.5} />
                                            {u.created_at ? new Date(u.created_at).toLocaleDateString() : '-'}
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <select
                                                    value={u.role || 'user'}
                                                    onChange={(e) => handleUpdateUser(u.id, { role: e.target.value, id_equipo: e.target.value === 'president' ? u.id_equipo : null })}
                                                    disabled={actionLoading}
                                                    style={selectStyle}
                                                >
                                                    <option value="user">USER</option>
                                                    <option value="president">PRESIDENT</option>
                                                    <option value="admin">ADMIN</option>
                                                </select>
                                                <button
                                                    onClick={() => handleDeleteUser(u.id)}
                                                    disabled={actionLoading || u.role === 'admin'}
                                                    style={deleteBtnStyle}
                                                    title="Eliminar usuario"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                            
                                            {u.role === 'president' && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <Shield size={14} color="var(--primary)" />
                                                    <select
                                                        value={u.id_equipo || ''}
                                                        onChange={(e) => handleUpdateUser(u.id, { role: 'president', id_equipo: e.target.value })}
                                                        disabled={actionLoading}
                                                        style={{ ...selectStyle, flex: 1, fontSize: '0.75rem' }}
                                                    >
                                                        <option value="">Seleccionar Equipo...</option>
                                                        {teams.map(team => (
                                                            <option key={team.id_equipo} value={team.id_equipo}>
                                                                {team.nombre}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        {t('admin.user_management.empty')}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const thStyle = { padding: '1.2rem', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' };
const tdStyle = { padding: '1.2rem' };
const selectStyle = {
    background: 'var(--bg-card)',
    color: 'white',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    padding: '0.3rem',
    fontSize: '0.8rem'
};
const deleteBtnStyle = {
    background: 'rgba(239, 68, 68, 0.1)',
    color: '#ef4444',
    border: 'none',
    borderRadius: '6px',
    padding: '0.5rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    transition: 'all 0.2s'
};

export default UserManagement;
