import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Plus, Trophy, User, Trash2, AlertTriangle, Save, Instagram } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import InstagramShareCard from '../../components/InstagramShareCard';
import adminService from '../../services/adminService';

const AdminMatchDetails = () => {
    const { t } = useTranslation();
    const { id } = useParams();
    const navigate = useNavigate();
    const [match, setMatch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [addingEvent, setAddingEvent] = useState(false);
    const [showIGModal, setShowIGModal] = useState(false);
    const [newEvent, setNewEvent] = useState({
        tipo_evento: 'gol',
        minuto: '',
        id_jugador_equipo_temporada: '',
        es_local: true,
        descripcion: ''
    });

    const [isEditingInfo, setIsEditingInfo] = useState(false);
    const [infoData, setInfoData] = useState({
        fecha: '',
        hora: '',
        campo: ''
    });

    const fetchMatch = () => {
        setLoading(true);
        adminService.getAdminMatch(id)
            .then(data => {
                setMatch(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchMatch();
    }, [id]);

    useEffect(() => {
        if (match) {
            setInfoData({
                fecha: match.fecha || '',
                hora: match.hora || '',
                campo: match.campo || ''
            });
        }
    }, [match]);

    const handleSaveInfo = (e) => {
        e.preventDefault();
        adminService.updateMatchInfo({
            id_partido: id,
            ...infoData
        })
            .then(data => {
                if (data.error) alert(data.error);
                else {
                    setIsEditingInfo(false);
                    fetchMatch();
                }
            })
            .catch(err => console.error(err));
    };

    const handleAddEvent = (e) => {
        e.preventDefault();
        adminService.addMatchEvent({
            id_partido: id,
            ...newEvent
        })
            .then(data => {
                if (data.error) alert(data.error);
                else {
                    setAddingEvent(false);
                    setNewEvent({ tipo_evento: 'gol', minuto: '', id_jugador_equipo_temporada: '', es_local: true, descripcion: '' });
                    fetchMatch();
                }
            })
            .catch(err => console.error(err));
    };

    const handleDeleteEvent = (idEvento) => {
        if (!window.confirm(t('admin.match_details.events.confirm_delete'))) return;

        adminService.deleteMatchEvent(idEvento)
            .then(data => {
                if (data.error) alert(data.error);
                else {
                    fetchMatch();
                }
            })
            .catch(err => console.error(err));
    };

    const handleForfeit = (winner) => {
        const winnerLabel = winner === 'local' ? t('admin.match_details.local_label') : t('admin.match_details.visit_label');
        if (!window.confirm(t('admin.match_details.actions.forfeit_confirm', { winner: winnerLabel }))) return;

        adminService.forfeitMatch({
            id_partido: id,
            winner: winner
        })
            .then(data => {
                if (data.error) alert(data.error);
                else {
                    alert(data.message);
                    fetchMatch();
                }
            })
            .catch(err => console.error(err));
    };

    const handleFinishMatch = () => {
        if (!window.confirm(t('admin.match_details.actions.finish_confirm'))) return;

        adminService.finishMatch(id)
            .then(data => {
                if (data.error) alert(data.error);
                else {
                    alert(data.message);
                    fetchMatch();
                }
            })
            .catch(err => console.error(err));
    };

    if (loading) return <div className="animate-pulse" style={{ textAlign: 'center', padding: '5rem' }}>{t('admin.match_details.loading')}</div>;
    if (!match) return <div className="card">{t('admin.match_details.not_found')}</div>;

    const currentSquad = newEvent.es_local ? match.local_squad : match.visit_squad;

    return (
        <div className="container" style={{ maxWidth: '900px' }}>
            <button onClick={() => navigate(-1)} className="btn" style={{ background: 'transparent', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ArrowLeft size={18} /> {t('admin.match_details.back')}
            </button>

            {/* MARCADOR PRINCIPAL */}
            <div className="card" style={{
                background: 'linear-gradient(135deg, var(--bg-card) 0%, #1a1a2e 100%)',
                padding: '3rem 2rem',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.05)'
            }}>
                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '5px', background: 'var(--primary)' }}></div>

                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '3rem' }}>
                    {/* Local */}
                    <div style={{ flex: 1 }}>
                        <div style={{ width: '100px', height: '100px', margin: '0 auto 1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '50%', padding: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <img src={match.local_escudo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt="" />
                        </div>
                        <h2 style={{ fontSize: '1.5rem', margin: 0 }}>{match.local_nombre}</h2>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('admin.match_details.local_label')}</span>
                    </div>

                    {/* Score */}
                    <div style={{ flex: 0.5 }}>
                        <div style={{ fontSize: '5rem', fontWeight: 'bold', letterSpacing: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                            <span>{match.goles_local ?? 0}</span>
                            <span style={{ fontSize: '2rem', opacity: 0.3 }}>-</span>
                            <span>{match.goles_visitante ?? 0}</span>
                        </div>
                        <div style={{ display: 'inline-block', padding: '0.4rem 1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 'bold', textTransform: 'uppercase' }}>
                            {match.estado === 'programado' ? t('admin.match_details.scheduled') : match.estado?.replace('_', ' ').toUpperCase()}
                        </div>
                    </div>

                    {/* Visitante */}
                    <div style={{ flex: 1 }}>
                        <div style={{ width: '100px', height: '100px', margin: '0 auto 1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '50%', padding: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <img src={match.visit_escudo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt="" />
                        </div>
                        <h2 style={{ fontSize: '1.5rem', margin: 0 }}>{match.visit_nombre}</h2>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('admin.match_details.visit_label')}</span>
                    </div>
                </div>

                <div style={{
                    marginTop: '2rem',
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '2rem',
                    fontSize: '0.9rem',
                    color: '#94a3b8'
                }}>
                    {isEditingInfo ? (
                        <form onSubmit={handleSaveInfo} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <div style={{ textAlign: 'left' }}>
                                <label style={{ fontSize: '0.75rem', display: 'block', marginBottom: '0.25rem' }}>{t('admin.match_details.info.date')}</label>
                                <input type="date" className="input-dark" value={infoData.fecha} onChange={e => setInfoData({ ...infoData, fecha: e.target.value })} />
                            </div>
                            <div style={{ textAlign: 'left' }}>
                                <label style={{ fontSize: '0.75rem', display: 'block', marginBottom: '0.25rem' }}>{t('admin.match_details.info.time')}</label>
                                <input type="time" className="input-dark" value={infoData.hora} onChange={e => setInfoData({ ...infoData, hora: e.target.value })} />
                            </div>
                            <div style={{ textAlign: 'left' }}>
                                <label style={{ fontSize: '0.75rem', display: 'block', marginBottom: '0.25rem' }}>{t('admin.match_details.info.field')}</label>
                                <input type="text" className="input-dark" value={infoData.campo} onChange={e => setInfoData({ ...infoData, campo: e.target.value })} />
                            </div>
                            <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}><Save size={16} /> {t('admin.match_details.info.save')}</button>
                                <button type="button" className="btn" style={{ flex: 1, background: 'rgba(255,255,255,0.05)', justifyContent: 'center' }} onClick={() => setIsEditingInfo(false)}>{t('admin.match_details.info.cancel')}</button>
                            </div>
                        </form>
                    ) : (
                        <>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Clock size={16} /> {match.fecha ? new Date(match.fecha).toLocaleDateString() : 'N/D'} {match.hora}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <MapPin size={16} /> {match.campo || t('admin.match_details.info.field_pending')}
                            </div>
                            <button className="btn" style={{ padding: '0.25rem 0.5rem', background: 'rgba(255,255,255,0.05)', fontSize: '0.75rem' }} onClick={() => setIsEditingInfo(true)}>{t('admin.match_details.info.edit')}</button>
                        </>
                    )}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginTop: '2rem' }}>

                {/* LISTA DE EVENTOS */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className="btn" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', background: '#e1306c', color: 'white' }} onClick={() => setShowIGModal(true)}>
                                <Instagram size={16} /> Instagram
                            </button>
                            <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => setAddingEvent(true)}>
                                <Plus size={16} /> {t('admin.match_details.events.register')}
                            </button>
                        </div>
                    </div>

                    <div className="card" style={{ padding: 0 }}>
                        {match.eventos.length === 0 ? (
                            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                {t('admin.match_details.events.empty')}
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {match.eventos.map((ev, idx) => (
                                    <div key={ev.id_evento} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '1rem 1.5rem',
                                        borderBottom: idx === match.eventos.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)',
                                        gap: '1rem'
                                    }}>
                                        <div style={{
                                            width: '40px',
                                            height: '40px',
                                            background: ev.tipo_evento === 'gol' ? 'var(--primary)' : (ev.tipo_evento.includes('amarilla') ? '#fbbf24' : '#ef4444'),
                                            borderRadius: '8px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#000',
                                            fontWeight: 'bold',
                                            flexShrink: 0
                                        }}>
                                            {ev.minuto}'
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                                {ev.tipo_evento === 'gol' && t('admin.match_details.events.types.gol')}
                                                {ev.tipo_evento === 'autogol' && t('admin.match_details.events.types.autogol')}
                                                {ev.tipo_evento === 'tarjeta amarilla' && t('admin.match_details.events.types.yellow')}
                                                {ev.tipo_evento === 'tarjeta roja' && t('admin.match_details.events.types.red')}
                                                {ev.tipo_evento === 'sustitucion' && t('admin.match_details.events.types.substitution')}
                                            </div>
                                            <div style={{ color: 'var(--text-muted)' }}>
                                                {ev.nombre} {ev.apellido} {ev.descripcion && `- ${ev.descripcion}`}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteEvent(ev.id_evento)}
                                            style={{ background: 'none', border: 'none', color: 'var(--accent)', opacity: 0.3, cursor: 'pointer' }}
                                            onMouseEnter={e => e.currentTarget.style.opacity = 1}
                                            onMouseLeave={e => e.currentTarget.style.opacity = 0.3}
                                            title="Borrar evento"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* PANEL LATERAL / ACCIONES */}
                <div>
                    {addingEvent ? (
                        <div className="card" style={{ border: '1px solid var(--primary)' }}>
                            <h3 style={{ marginTop: 0 }}>{t('admin.match_details.events.form.title')}</h3>
                            <form onSubmit={handleAddEvent} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.3rem' }}>{t('admin.match_details.events.form.minute')}</label>
                                    <input
                                        type="number"
                                        className="input-dark"
                                        value={newEvent.minuto}
                                        onChange={e => setNewEvent({ ...newEvent, minute: e.target.value })}
                                        placeholder="Ej: 45"
                                        required
                                    />
                                </div>

                                <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.3rem' }}>{t('admin.match_details.events.form.team')}</label>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            type="button"
                                            className={`btn ${newEvent.es_local ? 'btn-primary' : ''}`}
                                            style={{ flex: 1, fontSize: '0.75rem', background: !newEvent.es_local ? 'var(--bg-card)' : '' }}
                                            onClick={() => setNewEvent({ ...newEvent, es_local: true, id_jugador_equipo_temporada: '' })}
                                        >
                                            {match.local_nombre}
                                        </button>
                                        <button
                                            type="button"
                                            className={`btn ${!newEvent.es_local ? 'btn-primary' : ''}`}
                                            style={{ flex: 1, fontSize: '0.75rem', background: newEvent.es_local ? 'var(--bg-card)' : '' }}
                                            onClick={() => setNewEvent({ ...newEvent, es_local: false, id_jugador_equipo_temporada: '' })}
                                        >
                                            {match.visit_nombre}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.3rem' }}>{t('admin.match_details.events.form.type')}</label>
                                    <select
                                        className="input-dark"
                                        value={newEvent.tipo_evento}
                                        onChange={e => setNewEvent({ ...newEvent, tipo_evento: e.target.value })}
                                    >
                                        <option value="gol">Gol</option>
                                        <option value="autogol">Autogol</option>
                                        <option value="tarjeta amarilla">Tarjeta Amarilla</option>
                                        <option value="tarjeta roja">Tarjeta Roja</option>
                                        <option value="sustitucion">Sustitución</option>
                                        <option value="otro">Otro</option>
                                    </select>
                                </div>

                                <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.3rem' }}>{t('admin.match_details.events.form.player')}</label>
                                    <select
                                        className="input-dark"
                                        value={newEvent.id_jugador_equipo_temporada}
                                        onChange={e => setNewEvent({ ...newEvent, id_jugador_equipo_temporada: e.target.value })}
                                        required
                                    >
                                        <option value="">{t('admin.match_details.events.form.player_placeholder')}</option>
                                        {currentSquad.map(j => (
                                            <option key={j.id_jugador_equipo_temporada} value={j.id_jugador_equipo_temporada}>
                                                {j.nombre} {j.apellido} ({j.posicion})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{t('admin.match_details.events.form.save')}</button>
                                    <button type="button" className="btn" style={{ flex: 1, background: 'var(--bg-surface)' }} onClick={() => setAddingEvent(false)}>{t('admin.match_details.events.form.cancel')}</button>
                                </div>
                            </form>
                        </div>
                    ) : (
                        <div className="card" style={{ background: 'rgba(255,165,0,0.05)', border: '1px solid rgba(255,165,0,0.2)' }}>
                            <h3 style={{ marginTop: 0, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <AlertTriangle size={20} /> {t('admin.match_details.actions.title')}
                            </h3>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                {t('admin.match_details.actions.desc')}
                            </p>

                            {match.estado !== 'finalizado' && (
                                <div style={{ marginBottom: '1.5rem', borderBottom: '1px dashed var(--border)', paddingBottom: '1.5rem' }}>
                                    <button
                                        className="btn"
                                        style={{
                                            width: '100%',
                                            background: 'var(--primary)',
                                            color: '#000',
                                            fontWeight: 'bold',
                                        }}
                                        onClick={handleFinishMatch}
                                    >
                                        {t('admin.match_details.actions.finish_btn')}
                                    </button>
                                </div>
                            )}

                            {match.estado !== 'finalizado' && (
                                <div>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                                        {t('admin.match_details.actions.forfeit_title')}
                                    </p>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button onClick={() => handleForfeit('local')} className="btn" style={{ flex: 1, fontSize: '0.8rem', background: 'var(--bg-surface)' }}>
                                            {t('admin.match_details.actions.forfeit_local')}
                                        </button>
                                        <button onClick={() => handleForfeit('visit')} className="btn" style={{ flex: 1, fontSize: '0.8rem', background: 'var(--bg-surface)' }}>
                                            {t('admin.match_details.actions.forfeit_visit')}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {match.estado === 'finalizado' && (
                                <div style={{ textAlign: 'center', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                                    <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{t('admin.match_details.actions.finished_label')}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
            {showIGModal && (
                <InstagramShareCard
                    match={match}
                    onClose={() => setShowIGModal(false)}
                />
            )}
        </div>
    );
};

export default AdminMatchDetails;
