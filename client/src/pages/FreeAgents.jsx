import React, { useState, useEffect } from 'react';
import { UserPlus, Star, Shield, Search, MessageCircle } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import playerService from '../services/playerService';

const FreeAgents = () => {
    const { t } = useTranslation();
    const [agents, setAgents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        nombre: '',
        posicion: '',
        nivel: 'medio',
        descripcion: '',
        contacto: ''
    });
    const [status, setStatus] = useState({ type: '', msg: '' });

    const fetchAgents = () => {
        setLoading(true);
        playerService.getFreeAgents()
            .then(data => {
                setAgents(data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    };

    useEffect(() => {
        fetchAgents();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        setStatus({ type: 'loading', msg: t('market.post_loading', 'Publicando perfil...') });

        playerService.postFreeAgent(formData)
            .then(data => {
                if (data.success) {
                    setStatus({ type: 'success', msg: t('market.post_success', '¡Perfil publicado con éxito!') });
                    setFormData({ nombre: '', posicion: '', nivel: 'medio', descripcion: '', contacto: '' });
                    setShowForm(false);
                    fetchAgents();
                } else {
                    setStatus({ type: 'error', msg: data.error || t('market.post_error', 'Error al publicar perfil') });
                }
            })
            .catch(() => setStatus({ type: 'error', msg: t('market.conn_error', 'Error de conexión') }));
    };

    return (
        <div className="container animate-fade-in" style={{ paddingBottom: '4rem' }}>
            <Helmet>
                <title>Buscando Equipo | Mercado de Fichajes BCL</title>
                <meta name="description" content="¿Eres un jugador libre? Anúnciate para que los equipos de la Liga BCL puedan contactarte. La bolsa de jugadores más activa de Badajoz." />
            </Helmet>

            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h1 className="title-gradient" style={{ fontSize: '3rem', marginBottom: '1rem' }}>{t('market.title', 'Mercado de Fichajes')}</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
                    {t('market.subtitle', '¿Buscas equipo o necesitas jugadores para tu plantilla?')}
                </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '3rem' }}>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="btn btn-primary"
                    style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}
                >
                    <UserPlus size={20} /> {showForm ? t('market.add_btn_close', 'Cerrar Formulario') : t('market.add_btn_open', 'Anunciarme como Jugador')}
                </button>
            </div>

            {showForm && (
                <div className="card animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto 3rem', border: '1px solid var(--primary)' }}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Star color="var(--primary)" /> {t('market.form_title', 'Datos del Jugador')}
                    </h3>
                    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.25rem' }}>
                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{t('market.full_name', 'Nombre Completo')}</label>
                            <input
                                type="text"
                                className="glass"
                                required
                                value={formData.nombre}
                                onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                                style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)', color: 'white' }}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div style={{ display: 'grid', gap: '0.5rem' }}>
                                <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{t('market.position', 'Posición')}</label>
                                <input
                                    type="text"
                                    placeholder={t('market.position_placeholder', 'Ej: Portero, Delantero...')}
                                    className="glass"
                                    required
                                    value={formData.posicion}
                                    onChange={e => setFormData({ ...formData, posicion: e.target.value })}
                                    style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)', color: 'white' }}
                                />
                            </div>
                            <div style={{ display: 'grid', gap: '0.5rem' }}>
                                <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{t('market.level_label', 'Nivel')}</label>
                                <select
                                    className="glass"
                                    value={formData.nivel}
                                    onChange={e => setFormData({ ...formData, nivel: e.target.value })}
                                    style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)', color: 'white' }}
                                >
                                    <option value="principiante">{t('market.levels.beginner', 'Principiante')}</option>
                                    <option value="medio">{t('market.levels.medium', 'Medio')}</option>
                                    <option value="avanzado">{t('market.levels.advanced', 'Avanzado')}</option>
                                    <option value="pro">{t('market.levels.pro', 'Profesional/Federado')}</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{t('market.contact', 'Contacto')}</label>
                            <input
                                type="text"
                                placeholder={t('market.contact_placeholder', 'Ej: @usuario o 600000000')}
                                className="glass"
                                required
                                value={formData.contacto}
                                onChange={e => setFormData({ ...formData, contacto: e.target.value })}
                                style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)', color: 'white' }}
                            />
                        </div>

                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{t('market.about', 'Sobre ti')}</label>
                            <textarea
                                className="glass"
                                rows="3"
                                value={formData.descripcion}
                                onChange={e => setFormData({ ...formData, descripcion: e.target.value })}
                                style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)', color: 'white', resize: 'none' }}
                            ></textarea>
                        </div>

                        {status.msg && (
                            <div style={{
                                padding: '1rem',
                                borderRadius: '8px',
                                background: status.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                color: status.type === 'error' ? '#ef4444' : '#10b981',
                                border: `1px solid ${status.type === 'error' ? '#ef444466' : '#10b98166'}`,
                                fontSize: '0.9rem'
                            }}>
                                {status.msg}
                            </div>
                        )}

                        <button type="submit" className="btn btn-primary" style={{ padding: '1rem' }}>{t('market.submit', 'Publicar Anuncio')}</button>
                    </form>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <p style={{ textAlign: 'center', gridColumn: '1/-1' }}>{t('market.loading', 'Buscando jugadores...')}</p>
                ) : agents.length === 0 ? (
                    <div className="card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', opacity: 0.6 }}>
                        <Search size={48} style={{ marginBottom: '1rem' }} />
                        <p>{t('market.empty', 'No hay jugadores anunciados en este momento. ¡Sé el primero!')}</p>
                    </div>
                ) : (
                    agents.map((agent, idx) => (
                        <div key={idx} className="card animate-fade-in" style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                            border: '1px solid rgba(255,255,255,0.05)',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                position: 'absolute',
                                top: '0.5rem',
                                right: '0.5rem',
                                fontSize: '0.65rem',
                                background: 'rgba(255,255,255,0.05)',
                                padding: '2px 8px',
                                borderRadius: '10px',
                                color: 'var(--text-muted)'
                            }}>
                                {new Date(agent.fecha_publicacion).toLocaleDateString()}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{
                                    width: '50px',
                                    height: '50px',
                                    borderRadius: '50%',
                                    background: 'var(--primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'black'
                                }}>
                                    <Shield size={24} />
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{agent.nombre}</h3>
                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.8rem', color: 'var(--primary)' }}>
                                        <Star size={12} fill="currentColor" /> {agent.nivel.toUpperCase()}
                                    </div>
                                </div>
                            </div>

                            <div style={{ fontSize: '0.9rem', background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '8px', borderLeft: '3px solid var(--primary)' }}>
                                <strong>{t('market.position_label', 'Posición:')}</strong> {agent.posicion}
                            </div>

                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', minHeight: '3rem' }}>
                                {agent.descripcion || t('market.default_desc', 'Sin descripción adicional.')}
                            </p>

                            <div style={{
                                marginTop: 'auto',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: '0.75rem',
                                background: 'rgba(16, 185, 129, 0.1)',
                                borderRadius: '8px',
                                color: '#10b981',
                                fontSize: '0.9rem',
                                fontWeight: 'bold',
                                wordBreak: 'break-all'
                            }}>
                                <MessageCircle size={18} /> {agent.contacto}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default FreeAgents;
