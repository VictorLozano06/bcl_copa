import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, Trash, ArrowLeft, User, Edit2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ImageUpload from '../../components/ImageUpload';
import adminService from '../../services/adminService';

const AdminSquad = () => {
    const { t } = useTranslation();
    const { id, teamId } = useParams(); // id is seasonId, teamId is id_equipo_temporada
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        nombre: '', apellido: '', posicion: 'Jugador', foto_url: ''
    });
    const [bulkText, setBulkText] = useState('');
    const [bulkLoading, setBulkLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(null); // id_jugador being edited

    const refresh = () => {
        setLoading(true);
        adminService.getSquad(teamId)
            .then(data => {
                setPlayers(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    useEffect(() => {
        refresh();
    }, [teamId]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const promise = isEditing
            ? adminService.updatePlayer({ ...formData, id_jugador: isEditing })
            : adminService.addPlayer({ ...formData, id_equipo_temporada: teamId });

        promise
            .then(() => {
                setFormData({ nombre: '', apellido: '', posicion: 'Jugador', foto_url: '' });
                setIsEditing(null);
                refresh();
            })
            .catch(err => console.error(err));
    };

    const handleEdit = (p) => {
        setIsEditing(p.id_jugador);
        setFormData({
            nombre: p.nombre,
            apellido: p.apellido,
            posicion: p.posicion,
            foto_url: p.foto_url || ''
        });
    };

    const cancelEdit = () => {
        setIsEditing(null);
        setFormData({ nombre: '', apellido: '', posicion: 'Jugador', foto_url: '' });
    };

    const handleDelete = (playerId) => {
        if (!window.confirm(t('admin.squad.list.confirm_delete'))) return;
        adminService.deletePlayer(playerId)
            .then(() => refresh())
            .catch(err => console.error(err));
    };

    const handleBulkSubmit = (e) => {
        e.preventDefault();
        if (!bulkText.trim()) return;

        setBulkLoading(true);
        adminService.bulkImportPlayers({
            id_equipo_temporada: teamId,
            id_temporada: id,
            text: bulkText
        })
            .then(data => {
                setBulkLoading(false);
                if (data.error) alert(data.error);
                else {
                    alert(data.message || t('admin.squad.bulk.success'));
                    setBulkText('');
                    refresh();
                }
            })
            .catch(err => {
                setBulkLoading(false);
                alert(t('admin.squad.bulk.error'));
            });
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '2rem' }}>
            <Link to={`/admin/season/${id}/teams`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', color: 'var(--text-muted)' }}>
                <ArrowLeft size={18} /> {t('admin.squad.back')}
            </Link>

            <h1 className="title-gradient" style={{ marginBottom: '2rem' }}>{t('admin.squad.title')}</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                <div className="card">
                    <h2 style={{ marginBottom: '1rem' }}>{t('admin.squad.list.title')}</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {players.map(p => (
                            <div key={p.id_jugador_equipo_temporada} style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#333', overflow: 'hidden' }}>
                                        {p.foto_url ? <img src={p.foto_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <User style={{ margin: '8px', color: '#666' }} />}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 'bold' }}>{p.nombre} {p.apellido}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{p.posicion}</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={() => handleEdit(p)} className="btn" style={{ background: 'rgba(255,255,255,0.1)', padding: '0.5rem' }}>
                                        <Edit2 size={16} />
                                    </button>
                                    <button onClick={() => handleDelete(p.id_jugador_equipo_temporada)} className="btn" style={{ background: 'var(--accent)', padding: '0.5rem' }}>
                                        <Trash size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                        {players.length === 0 && <p className="text-muted">{t('admin.squad.list.empty')}</p>}
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div className="card" style={{ height: 'fit-content', border: isEditing ? '1px solid var(--primary)' : 'none' }}>
                        <h3 style={{ marginBottom: '1rem' }}>{isEditing ? t('admin.squad.add_player.title_edit') : t('admin.squad.add_player.title_add')}</h3>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <input className="input-dark" placeholder={t('admin.team_players.add_player.form.name')} value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} required />
                            <input className="input-dark" placeholder={t('admin.team_players.add_player.form.last_name')} value={formData.apellido} onChange={e => setFormData({ ...formData, apellido: e.target.value })} />

                            <select className="input-dark" value={formData.posicion} onChange={e => setFormData({ ...formData, posicion: e.target.value })}>
                                <option value="Portero">{t('admin.team_players.add_player.form.positions.gk')}</option>
                                <option value="Defensa">{t('admin.team_players.add_player.form.positions.df')}</option>
                                <option value="Centrocampista">{t('admin.team_players.add_player.form.positions.md')}</option>
                                <option value="Delantero">{t('admin.team_players.add_player.form.positions.fw')}</option>
                            </select>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('admin.team_players.add_player.form.photo')}</label>
                                <ImageUpload
                                    folderType="jugadores"
                                    currentUrl={formData.foto_url}
                                    onUploadSuccess={(url) => setFormData({ ...formData, foto_url: url })}
                                />
                                <input style={{ marginTop: '0.5rem' }} className="input-dark" placeholder={t('admin.team_players.add_player.form.photo_manual')} value={formData.foto_url} onChange={e => setFormData({ ...formData, foto_url: e.target.value })} />
                            </div>

                            <button className="btn btn-primary" type="submit">
                                {isEditing ? t('admin.squad.add_player.submit_edit') : t('admin.squad.add_player.submit_add')}
                            </button>
                            {isEditing && (
                                <button className="btn" type="button" onClick={cancelEdit} style={{ background: 'rgba(255,255,255,0.05)' }}>
                                    {t('admin.squad.add_player.cancel')}
                                </button>
                            )}
                        </form>
                    </div>

                    <div className="card" style={{ height: 'fit-content', border: '1px solid var(--primary)' }}>
                        <h3 style={{ marginBottom: '0.5rem', color: 'var(--primary)' }}>{t('admin.squad.bulk.title')}</h3>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            {t('admin.squad.bulk.format')}
                        </p>
                        <form onSubmit={handleBulkSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <textarea
                                className="input-dark"
                                style={{ minHeight: '150px', resize: 'vertical', fontFamily: 'monospace', fontSize: '0.85rem' }}
                                placeholder={t('admin.squad.bulk.placeholder')}
                                value={bulkText}
                                onChange={e => setBulkText(e.target.value)}
                                required
                            />
                            <button className="btn" type="submit" disabled={bulkLoading} style={{ background: 'var(--primary)', color: '#000', fontWeight: 'bold' }}>
                                {bulkLoading ? t('admin.squad.bulk.loading') : t('admin.squad.bulk.submit')}
                            </button>
                        </form>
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
            `}</style>
        </div >
    );
};

export default AdminSquad;
