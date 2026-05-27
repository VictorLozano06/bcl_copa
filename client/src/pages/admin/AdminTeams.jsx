import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ImageUpload from '../../components/ImageUpload';
import adminService from '../../services/adminService';

const AdminTeams = () => {
    const { t } = useTranslation();
    const [teams, setTeams] = useState([]);
    const [editing, setEditing] = useState(null);
    const [formData, setFormData] = useState({
        nombre: '', escudo_url: '', color_principal: '#000000', instagram_url: ''
    });

    const fetchTeams = () => {
        adminService.getTeams()
            .then(data => setTeams(Array.isArray(data) ? data : []))
            .catch(err => console.error(err));
    };

    useEffect(() => {
        fetchTeams();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        const promise = editing
            ? adminService.updateTeam({ ...formData, id_equipo: editing.id_equipo })
            : adminService.createTeam(formData);

        promise.then(() => {
            setEditing(null);
            setFormData({ nombre: '', escudo_url: '', color_principal: '#000000', instagram_url: '' });
            fetchTeams();
        }).catch(err => console.error(err));
    };

    const handleDelete = (id) => {
        if (!window.confirm(t('admin.teams.confirm_delete'))) return;
        adminService.deleteTeam(id)
            .then(() => fetchTeams())
            .catch(err => console.error(err));
    };

    const handleEdit = (t) => {
        setEditing(t);
        setFormData({
            nombre: t.nombre,
            escudo_url: t.escudo_url,
            color_principal: t.color_principal,
            instagram_url: t.instagram_url
        });
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '2rem' }}>
            <Link to="/admin/dashboard" style={{ marginBottom: '2rem', display: 'block', color: 'var(--text-muted)' }}>&larr; {t('admin.teams.back_to_dashboard')}</Link>
            <h1 className="title-gradient" style={{ marginBottom: '2rem' }}>{t('admin.teams.manage_title')}</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                {/* Form */}
                <div className="card" style={{ height: 'fit-content' }}>
                    <h2 style={{ marginBottom: '1rem' }}>{editing ? t('admin.teams.edit_team') : t('admin.teams.new_team')}</h2>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{t('admin.teams.form.name')}</label>
                            <input className="input-dark" value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} required />
                        </div>

                        <div>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{t('admin.teams.form.logo')}</label>
                            <ImageUpload
                                folderType="equipos"
                                currentUrl={formData.escudo_url}
                                onUploadSuccess={(url) => setFormData({ ...formData, escudo_url: url })}
                            />
                            <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                {t('admin.teams.form.external_url')}
                                <input style={{ marginTop: '0.2rem' }} className="input-dark" value={formData.escudo_url} onChange={e => setFormData({ ...formData, escudo_url: e.target.value })} placeholder="https://..." />
                            </div>
                        </div>

                        <div>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{t('admin.teams.form.main_color')}</label>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <input type="color" value={formData.color_principal} onChange={e => setFormData({ ...formData, color_principal: e.target.value })} style={{ height: '40px', width: '60px', borderRadius: '4px', border: 'none' }} />
                                <input className="input-dark" value={formData.color_principal} onChange={e => setFormData({ ...formData, color_principal: e.target.value })} style={{ flex: 1 }} />
                            </div>
                        </div>

                        <div>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{t('admin.teams.form.instagram')}</label>
                            <input className="input-dark" value={formData.instagram_url} onChange={e => setFormData({ ...formData, instagram_url: e.target.value })} />
                        </div>

                        <button className="btn btn-primary" type="submit">{editing ? t('admin.teams.form.submit_update') : t('admin.teams.form.submit_create')}</button>
                        {editing && <button type="button" onClick={() => { setEditing(null); setFormData({ nombre: '', escudo_url: '', color_principal: '#000000', instagram_url: '' }); }} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>{t('admin.teams.form.cancel')}</button>}
                    </form>
                </div>

                {/* List */}
                <div className="card">
                    <h2 style={{ marginBottom: '1rem' }}>{t('admin.teams.list_title')}</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                        {teams.map(tData => (
                            <div key={tData.id_equipo} style={{
                                background: 'rgba(255,255,255,0.05)',
                                padding: '1rem',
                                borderRadius: '12px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '1rem',
                                borderTop: `4px solid ${tData.color_principal}`,
                                position: 'relative'
                            }}>
                                <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={() => handleEdit(tData)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Edit size={16} /></button>
                                    <button onClick={() => handleDelete(tData.id_equipo)} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}><Trash size={16} /></button>
                                </div>

                                <img src={tData.escudo_url || 'https://via.placeholder.com/60'} alt={tData.nombre} style={{ width: '60px', height: '60px', objectFit: 'contain' }} />
                                <div style={{ textAlign: 'center' }}>
                                    <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{tData.nombre}</h3>
                                    <Link to={`/admin/team/${tData.id_equipo}/players`} style={{ fontSize: '0.8rem', color: 'var(--primary)', marginTop: '0.5rem' }}>{t('admin.teams.manage_players')}</Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <style>{`
                .input-dark {
                    padding: 0.75rem;
                    border-radius: 8px;
                    border: 1px solid var(--border);
                    background: rgba(0,0,0,0.3);
                    color: white;
                    outline: none;
                    width: 100%;
                }
                .input-dark:focus {
                    border-color: var(--primary);
                }
            `}</style>
        </div>
    );
};

export default AdminTeams;
