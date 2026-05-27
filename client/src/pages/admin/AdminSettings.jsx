import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Briefcase, Trash2, Calendar, Phone, Mail, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import adminService from '../../services/adminService';

const AdminSettings = () => {
    const { t } = useTranslation();
    const [requests, setRequests] = useState({ teams: [], sponsors: [] });
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('teams');

    const fetchRequests = () => {
        setLoading(true);
        adminService.getRequests()
            .then(data => {
                setRequests(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleDelete = (id, type) => {
        if (!window.confirm(t('admin.settings.confirm_delete'))) return;

        const promise = type === 'team'
            ? adminService.deleteTeamRequest(id)
            : adminService.deleteSponsorRequest(id);

        promise.then(() => fetchRequests());
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString(undefined, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '2rem' }}>
            <Link to="/admin/dashboard" style={{ marginBottom: '2rem', display: 'block', color: 'var(--text-muted)' }}>&larr; {t('admin.settings.back')}</Link>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="title-gradient">{t('admin.settings.title')}</h1>
                <button onClick={fetchRequests} className="btn" style={{ background: 'rgba(255,255,255,0.05)' }}>{t('admin.settings.update')}</button>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)' }}>
                <button
                    onClick={() => setActiveTab('teams')}
                    style={{
                        padding: '1rem 2rem', background: 'none', border: 'none', cursor: 'pointer',
                        color: activeTab === 'teams' ? 'var(--primary)' : 'var(--text-muted)',
                        borderBottom: activeTab === 'teams' ? '2px solid var(--primary)' : '2px solid transparent',
                        fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem'
                    }}
                >
                    <Shield size={18} /> {t('admin.settings.tabs.teams')} ({requests.teams.length})
                </button>
                <button
                    onClick={() => setActiveTab('sponsors')}
                    style={{
                        padding: '1rem 2rem', background: 'none', border: 'none', cursor: 'pointer',
                        color: activeTab === 'sponsors' ? 'var(--primary)' : 'var(--text-muted)',
                        borderBottom: activeTab === 'sponsors' ? '2px solid var(--primary)' : '2px solid transparent',
                        fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem'
                    }}
                >
                    <Briefcase size={18} /> {t('admin.settings.tabs.sponsors')} ({requests.sponsors.length})
                </button>
            </div>

            {loading ? (
                <p>{t('admin.settings.loading')}</p>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {activeTab === 'teams' ? (
                        requests.teams.length > 0 ? (
                            requests.teams.map(req => (
                                <div key={req.id_inscripcion} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem' }}>
                                    <div>
                                        <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)' }}>{req.nombre_equipo}</h3>
                                        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.9rem' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><User size={14} /> {req.nombre_responsable}</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Phone size={14} /> {req.telefono}</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}><Calendar size={14} /> {formatDate(req.fecha_registro)}</span>
                                        </div>
                                    </div>
                                    <button onClick={() => handleDelete(req.id_inscripcion, 'team')} className="btn" style={{ color: 'var(--accent)', background: 'rgba(244, 63, 94, 0.1)' }}>
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))
                        ) : <p className="text-muted">{t('admin.settings.empty_teams')}</p>
                    ) : (
                        requests.sponsors.length > 0 ? (
                            requests.sponsors.map(req => (
                                <div key={req.id_solicitud} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem' }}>
                                    <div>
                                        <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)' }}>{req.nombre_empresa}</h3>
                                        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.9rem' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Phone size={14} /> {req.telefono}</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Mail size={14} /> {req.correo}</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}><Calendar size={14} /> {formatDate(req.fecha_registro)}</span>
                                        </div>
                                    </div>
                                    <button onClick={() => handleDelete(req.id_solicitud, 'sponsor')} className="btn" style={{ color: 'var(--accent)', background: 'rgba(244, 63, 94, 0.1)' }}>
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))
                        ) : <p className="text-muted">{t('admin.settings.empty_sponsors')}</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default AdminSettings;
