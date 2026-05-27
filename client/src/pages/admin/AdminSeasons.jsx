import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import adminService from '../../services/adminService';

const AdminSeasons = () => {
    const { t } = useTranslation();
    const [seasons, setSeasons] = useState([]);
    const [editing, setEditing] = useState(null);
    const [formData, setFormData] = useState({
        nombre: '', ano_inicio: new Date().getFullYear(), ano_fin: new Date().getFullYear() + 1, estado: 'planificada'
    });

    const fetchSeasons = () => {
        adminService.getSeasons()
            .then(data => setSeasons(Array.isArray(data) ? data : []))
            .catch(err => {
                console.error(err);
                setSeasons([]);
            });
    };

    useEffect(() => {
        fetchSeasons();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        const promise = editing
            ? adminService.updateSeason({ ...formData, id_temporada: editing.id_temporada })
            : adminService.createSeason(formData);

        promise
            .then(data => {
                if (data.error) {
                    alert('Error: ' + data.error);
                } else {
                    setEditing(null);
                    setFormData({ nombre: '', ano_inicio: new Date().getFullYear(), ano_fin: new Date().getFullYear() + 1, estado: 'planificada' });
                    fetchSeasons();
                }
            })
            .catch(err => {
                console.error(err);
                alert(t('common.error'));
            });
    };

    const handleDelete = (id) => {
        if (!window.confirm(t('admin.seasons.confirm_delete'))) return;
        adminService.deleteSeason(id)
            .then(() => fetchSeasons());
    };

    const handleEdit = (s) => {
        setEditing(s);
        setFormData({
            nombre: s.nombre,
            ano_inicio: s.ano_inicio,
            ano_fin: s.ano_fin,
            estado: s.estado
        });
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '2rem' }}>
            <Link to="/admin/dashboard" style={{ marginBottom: '2rem', display: 'block', color: 'var(--text-muted)' }}>&larr; {t('admin.seasons.back_to_dashboard')}</Link>
            <h1 className="title-gradient" style={{ marginBottom: '2rem' }}>{t('admin.seasons.manage_title')}</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                {/* Form */}
                <div className="card">
                    <h2 style={{ marginBottom: '1rem' }}>{editing ? t('admin.seasons.edit_season') : t('admin.seasons.new_season')}</h2>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <input className="input-dark" placeholder={t('admin.seasons.form.name_placeholder')} value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} required />
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>{t('admin.seasons.form.start')}</label>
                                <input className="input-dark" type="number" value={formData.ano_inicio} onChange={e => setFormData({ ...formData, ano_inicio: e.target.value })} required />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>{t('admin.seasons.form.end')}</label>
                                <input className="input-dark" type="number" value={formData.ano_fin} onChange={e => setFormData({ ...formData, ano_fin: e.target.value })} required />
                            </div>
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>{t('admin.seasons.form.status')}</label>
                            <select className="input-dark" style={{ width: '100%' }} value={formData.estado} onChange={e => setFormData({ ...formData, estado: e.target.value })}>
                                <option value="planificada">{t('admin.seasons.form.status_planned')}</option>
                                <option value="activa">{t('admin.seasons.form.status_active')}</option>
                                <option value="finalizada">{t('admin.seasons.form.status_finished')}</option>
                            </select>
                        </div>
                        <button className="btn btn-primary" type="submit">{editing ? t('admin.seasons.form.submit_update') : t('admin.seasons.form.submit_create')}</button>
                        {editing && <button type="button" onClick={() => setEditing(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>{t('admin.seasons.form.cancel')}</button>}
                    </form>
                </div>

                {/* List */}
                <div className="card">
                    <h2 style={{ marginBottom: '1rem' }}>{t('admin.seasons.list_title')}</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {seasons.map(s => (
                            <div key={s.id_temporada} style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px'
                            }}>
                                <div>
                                    <h3 style={{ margin: 0 }}>{s.nombre}</h3>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.estado.toUpperCase()} • {s.ano_inicio}-{s.ano_fin}</span>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <Link to={`/admin/season/${s.id_temporada}/teams`} className="btn" style={{ padding: '0.5rem', background: 'var(--primary)' }} title="Gestionar">
                                        <Settings size={18} color="white" />
                                    </Link>
                                    <button onClick={() => handleEdit(s)} className="btn" style={{ padding: '0.5rem', background: 'var(--text-muted)' }}><Edit size={18} /></button>
                                    <button onClick={() => handleDelete(s.id_temporada)} className="btn" style={{ padding: '0.5rem', background: 'var(--accent)' }}><Trash size={18} /></button>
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
                }
                .input-dark:focus {
                    border-color: var(--primary);
                }
            `}</style>
        </div>
    );
};

export default AdminSeasons;
