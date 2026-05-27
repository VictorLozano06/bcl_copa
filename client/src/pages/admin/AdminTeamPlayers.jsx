import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, Trash, ArrowLeft, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ImageUpload from '../../components/ImageUpload';
import adminService from '../../services/adminService';

const AdminTeamPlayers = () => {
    const { t } = useTranslation();
    const { id } = useParams(); // id_equipo (global)
    const [players, setPlayers] = useState([]);
    const [formData, setFormData] = useState({
        nombre: '', apellido: '', posicion: 'Jugador', foto_url: '', fecha_nacimiento: ''
    });

    const refresh = () => {
        adminService.getGlobalPlayers(id)
            .then(data => setPlayers(Array.isArray(data) ? data : []))
            .catch(err => console.error(err));
    };

    useEffect(() => {
        refresh();
    }, [id]);

    const handleSubmit = (e) => {
        e.preventDefault();
        adminService.addGlobalPlayer({ ...formData, id_equipo: id })
            .then(data => {
                if (data.error) {
                    alert('Error: ' + data.error);
                } else {
                    setFormData({ nombre: '', apellido: '', posicion: 'Jugador', foto_url: '', fecha_nacimiento: '' });
                    refresh();
                }
            })
            .catch(err => {
                console.error(err);
                alert(t('common.error'));
            });
    };

    const handleDelete = (playerId) => {
        if (!window.confirm(t('admin.team_players.list.confirm_delete'))) return;
        adminService.deleteGlobalPlayer(playerId)
            .then(() => refresh())
            .catch(err => console.error(err));
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '2rem' }}>
            <Link to="/admin/teams" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', color: 'var(--text-muted)' }}>
                <ArrowLeft size={18} /> {t('admin.team_players.back')}
            </Link>

            <h1 className="title-gradient" style={{ marginBottom: '2rem' }}>{t('admin.team_players.title')}</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                <div className="card">
                    <h2 style={{ marginBottom: '1rem' }}>{t('admin.team_players.list.title')}</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {players.map(p => (
                            <div key={p.id_jugador} style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    {p.foto_url ? <img src={p.foto_url} width="40" height="40" style={{ borderRadius: '50%', objectFit: 'cover' }} alt={`${p.nombre} ${p.apellido}`} /> : <User size={24} />}
                                    <div>
                                        <strong>{p.nombre} {p.apellido}</strong>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{p.posicion}</div>
                                    </div>
                                </div>
                                <button onClick={() => handleDelete(p.id_jugador)} className="btn" style={{ background: 'var(--accent)', padding: '0.5rem' }}>
                                    <Trash size={16} />
                                </button>
                            </div>
                        ))}
                        {players.length === 0 && <p className="text-muted">{t('admin.team_players.list.empty')}</p>}
                    </div>
                </div>

                <div className="card" style={{ height: 'fit-content' }}>
                    <h3 style={{ marginBottom: '1rem' }}>{t('admin.team_players.add_player.title')}</h3>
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
                        <button className="btn btn-primary" type="submit"><Plus size={16} /> {t('admin.team_players.add_player.form.submit')}</button>
                    </form>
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
        </div>
    );
};

export default AdminTeamPlayers;
