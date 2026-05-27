import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, Mail, Phone, Shield, Trash2, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import adminService from '../../services/adminService';
import AdminSubnav from '../../components/AdminSubnav';

const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const AdminRequestsBase = ({ type }) => {
    const { t } = useTranslation();
    const [requests, setRequests] = useState({ teams: [], sponsors: [] });
    const [loading, setLoading] = useState(true);

    const fetchRequests = () => {
        setLoading(true);
        adminService.getRequests()
            .then((data) => {
                setRequests(data);
                setLoading(false);
            })
            .catch((error) => {
                console.error(error);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleDelete = (id) => {
        if (!window.confirm(t('admin.requests.confirm_delete'))) return;

        const action = type === 'teams'
            ? adminService.deleteTeamRequest(id)
            : adminService.deleteSponsorRequest(id);

        action.then(() => fetchRequests()).catch((error) => console.error(error));
    };

    const teamMode = type === 'teams';
    const items = teamMode ? requests.teams : requests.sponsors;

    return (
        <div className="container animate-fade-in" style={{ padding: '2rem' }}>
            <Link to="/admin/settings" style={{ marginBottom: '1.5rem', display: 'block', color: 'var(--text-muted)' }}>
                &larr; {t('admin.requests.back')}
            </Link>
            <h1 className="title-gradient" style={{ marginBottom: '1.5rem' }}>
                {teamMode ? t('admin.requests.team_title') : t('admin.requests.sponsor_title')}
            </h1>

            <AdminSubnav items={[
                { path: '/admin/settings/team-requests', label: `${t('admin.requests.tabs.teams')} (${requests.teams.length})`, icon: <Shield size={16} /> },
                { path: '/admin/settings/sponsor-requests', label: `${t('admin.requests.tabs.sponsors')} (${requests.sponsors.length})`, icon: <Briefcase size={16} /> }
            ]} />

            {loading ? (
                <div className="card">{t('admin.requests.loading')}</div>
            ) : items.length === 0 ? (
                <div className="card">{t('admin.requests.empty')}</div>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {teamMode ? items.map((req) => (
                        <div key={req.id_inscripcion} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                            <div style={{ minWidth: 0 }}>
                                <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)' }}>{req.nombre_equipo}</h3>
                                <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.95rem' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><User size={14} /> {req.nombre_responsable}</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Phone size={14} /> {req.telefono}</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}><Calendar size={14} /> {formatDate(req.fecha_registro)}</span>
                                </div>
                            </div>
                            <button onClick={() => handleDelete(req.id_inscripcion)} className="btn" style={{ color: 'var(--accent)', background: 'rgba(244, 63, 94, 0.1)' }}>
                                <Trash2 size={18} />
                            </button>
                        </div>
                    )) : items.map((req) => (
                        <div key={req.id_solicitud} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                            <div style={{ minWidth: 0 }}>
                                <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)' }}>{req.nombre_empresa}</h3>
                                <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.95rem' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Phone size={14} /> {req.telefono}</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Mail size={14} /> {req.correo}</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}><Calendar size={14} /> {formatDate(req.fecha_registro)}</span>
                                </div>
                            </div>
                            <button onClick={() => handleDelete(req.id_solicitud)} className="btn" style={{ color: 'var(--accent)', background: 'rgba(244, 63, 94, 0.1)' }}>
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminRequestsBase;
