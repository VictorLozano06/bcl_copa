import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Clock, MapPin, ArrowLeft, Trophy, History, Shield } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import SponsorAds from '../components/SponsorAds';
import matchService from '../services/matchService';
import { getTeamPathById, slugify } from '../utils/slugify';

const MatchDetails = () => {
    const { t, i18n } = useTranslation();
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [h2h, setH2h] = useState(null);

    useEffect(() => {
        matchService.getDetails(id)
            .then(resData => {
                setData(resData);
                setLoading(false);
                if (resData.info) {
                    matchService.getH2H(resData.info.local_id_et, resData.info.visit_id_et)
                        .then(h2hData => setH2h(h2hData))
                        .catch(err => console.error("Error H2H:", err));

                    // Redirect numeric ID to slug safely
                    if (/^\d+$/.test(id) && resData.info.local_nombre && resData.info.visit_nombre) {
                        const slug = `${id}-${slugify(resData.info.local_nombre)}-vs-${slugify(resData.info.visit_nombre)}`;
                        navigate(`/match/${slug}`, { replace: true });
                    }
                }
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [id, navigate]);

    if (loading) return <div className="container" style={{ padding: '2rem' }}>{t('match_details.loading', 'Cargando detalle del partido...')}</div>;
    if (!data || data.error) return <div className="container" style={{ padding: '2rem' }}>{t('match_details.not_found', 'Partido no encontrado')}</div>;

    const { info, events } = data;
    if (!info) return <div className="container" style={{ padding: '2rem' }}>{t('match_details.incomplete', 'Información incompleta')}</div>;

    const localNombre = info.local_nombre || t('match_details.tbd', 'Por definir');
    const visitNombre = info.visit_nombre || t('match_details.tbd', 'Por definir');
    const matchSlug = `${info.id_partido}-${slugify(localNombre)}-vs-${slugify(visitNombre)}`;

    const getEventIcon = (type) => {
        switch (type) {
            case 'gol': return '⚽';
            case 'tarjeta amarilla': return '🟨';
            case 'tarjeta roja': return '🟥';
            case 'sustitucion': return '🔄';
            default: return '📢';
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString(i18n.language === 'es' ? 'es-ES' : 'en-US', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    return (
        <div className="container animate-fade-in" style={{ paddingBottom: '4rem' }}>
            <Link to={info && info.id_temporada ? `/season/${info.id_temporada}/matches` : '/matches'} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', color: 'var(--text-muted)' }}>
                <ArrowLeft size={18} /> {info && info.id_temporada ? t('match_details.back_to_season', 'Volver a la temporada') : t('match_details.back_to_calendar', 'Volver al calendario')}
            </Link>

            <Helmet>
                <title>{localNombre} vs {visitNombre} - {info.temporada || ''} | Liga BCL</title>
                <meta name="description" content={`${localNombre} vs {visitNombre}. ${info.estado === 'finalizado' ? t('match_details.result', { local: info.goles_local, visit: info.goles_visitante, defaultValue: `Resultado: ${info.goles_local}-${info.goles_visitante}` }) : t('match_details.preview', 'Previa')} Liga BCL Badajoz, ${info.temporada || ''}.`} />
                <link rel="canonical" href={`https://www.badajozchampionsleague.com/match/${matchSlug}`} />
                <meta property="og:type" content="article" />
                <meta property="og:title" content={`${localNombre} vs ${visitNombre} - ${info.estado === 'finalizado' ? `${info.goles_local}-${info.goles_visitante}` : (info.jornada ? t('match_details.journey', { num: info.jornada, defaultValue: `Jornada ${info.jornada}` }) : info.ronda)}`} />
                <meta property="og:description" content={t('match_details.match_info', { temporada: info.temporada, defaultValue: `Partido de la temporada ${info.temporada}` })} />
                {info.local_escudo && <meta property="og:image" content={info.local_escudo} />}
                <meta name="twitter:card" content="summary" />
                <script type="application/ld+json">
                    {JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "SportsEvent",
                        "name": `${info.local_nombre} vs ${info.visit_nombre}`,
                        "startDate": `${info.fecha}T${info.hora || '00:00'}`,
                        "location": {
                            "@type": "Place",
                            "name": info.campo || "Campo Municipal",
                            "address": { "@type": "PostalAddress", "addressLocality": "Badajoz", "addressCountry": "ES" }
                        },
                        "homeTeam": { "@type": "SportsTeam", "name": info.local_nombre },
                        "awayTeam": { "@type": "SportsTeam", "name": info.visit_nombre },
                        "description": t('match_details.match_info', { temporada: info.temporada, defaultValue: `Partido de la temporada ${info.temporada}` }),
                        "url": `https://www.badajozchampionsleague.com/match/${matchSlug}`
                    })}
                </script>
            </Helmet>

            <SponsorAds location="header" />

            {/* Scoreboard */}
            <div className="glass match-scoreboard" style={{
                padding: '2rem 1rem',
                borderRadius: '16px',
                marginBottom: '2rem',
                textAlign: 'center'
            }}>
                <div style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {info.temporada} - {info.jornada ? t('match_details.journey', { num: info.jornada, defaultValue: `Jornada ${info.jornada}` }) : info.ronda}
                </div>

                <div className="scoreboard-layout">
                    <Link to={info.local_id ? getTeamPathById(info.local_id, info.id_temporada) : '#'} className="scoreboard-team local">
                        <div className="escudo-container">
                            <img src={info.local_escudo || '/logo.png'} alt="" className="scoreboard-escudo" />
                        </div>
                        <h2 className="team-name-display">{localNombre}</h2>
                    </Link>

                    <div className="scoreboard-center">
                        <div className="score-display">
                            {info.estado === 'programado' ? 'VS' : `${info.goles_local} - ${info.goles_visitante}`}
                        </div>
                        <div className="status-badge">
                            {info.estado?.toUpperCase() || 'TBD'}
                        </div>
                    </div>

                    <Link to={info.visit_id ? getTeamPathById(info.visit_id, info.id_temporada) : '#'} className="scoreboard-team visit">
                        <div className="escudo-container">
                            <img src={info.visit_escudo || '/logo.png'} alt="" className="scoreboard-escudo" />
                        </div>
                        <h2 className="team-name-display">{visitNombre}</h2>
                    </Link>
                </div>

                <div className="match-meta-info">
                    <span className="meta-item"><Clock size={16} /> {formatDate(info.fecha)} {info.hora}</span>
                    <span className="meta-item"><MapPin size={16} /> {info.lugar}</span>
                </div>

                <style>{`
                    .scoreboard-layout {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        max-width: 900px;
                        margin: 0 auto;
                        gap: 1rem;
                    }
                    .scoreboard-team {
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        text-decoration: none;
                        color: inherit;
                        min-width: 0;
                    }
                    .escudo-container {
                        width: 100px;
                        height: 100px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin-bottom: 1rem;
                        transition: transform 0.3s ease;
                    }
                    .scoreboard-escudo {
                        max-width: 100%;
                        max-height: 100%;
                        object-fit: contain;
                    }
                    .team-name-display {
                        font-size: 1.25rem;
                        font-weight: 700;
                        margin: 0;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        width: 100%;
                    }
                    .scoreboard-center {
                        padding: 0 1.5rem;
                        flex-shrink: 0;
                    }
                    .score-display {
                        font-size: 3.5rem;
                        font-weight: 800;
                        line-height: 1;
                        letter-spacing: -2px;
                        color: white;
                    }
                    .status-badge {
                        margin-top: 1rem;
                        padding: 0.35rem 1rem;
                        background: rgba(212, 175, 55, 0.15);
                        border: 1px solid rgba(212, 175, 55, 0.3);
                        color: var(--primary);
                        border-radius: 20px;
                        display: inline-flex;
                        font-size: 0.75rem;
                        font-weight: 700;
                        letter-spacing: 1px;
                    }
                    .match-meta-info {
                        margin-top: 2.5rem;
                        display: flex;
                        gap: 2rem;
                        justify-content: center;
                        color: var(--text-muted);
                        font-size: 0.9rem;
                    }
                    .meta-item {
                        display: flex;
                        gap: 0.6rem;
                        align-items: center;
                    }

                    @media (max-width: 768px) {
                        .scoreboard-layout {
                            flex-direction: column;
                            gap: 1.5rem;
                        }
                        .scoreboard-team {
                            flex-direction: row;
                            gap: 1.5rem;
                            width: 100%;
                            justify-content: flex-start;
                        }
                        .scoreboard-team.visit {
                            flex-direction: row-reverse;
                        }
                        .escudo-container {
                            width: 60px;
                            height: 60px;
                            margin-bottom: 0;
                        }
                        .team-name-display {
                            font-size: 1.1rem;
                            text-align: left;
                        }
                        .scoreboard-team.visit .team-name-display {
                            text-align: right;
                        }
                        .scoreboard-center {
                            order: -1;
                            width: 100%;
                            padding: 1.5rem 0;
                            border-bottom: 1px solid rgba(255,255,255,0.05);
                            margin-bottom: 1rem;
                        }
                        .score-display {
                            font-size: 2.5rem;
                        }
                        .match-meta-info {
                            flex-direction: column;
                            gap: 0.75rem;
                            align-items: center;
                            margin-top: 2rem;
                        }
                    }
                `}</style>
            </div>
            {h2h && (
                <div style={{ maxWidth: '800px', margin: '0 auto 3rem' }}>
                    <div className="card" style={{ border: '1px solid rgba(212, 175, 55, 0.2)', padding: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <History size={18} color="var(--primary)" /> {t('match_details.h2h_title', 'Historial')}
                        </h3>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', marginBottom: '2rem' }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{h2h.summary.t1}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('match_details.wins_local', { name: info.local_nombre, defaultValue: 'Victorias' })}</div>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{h2h.summary.draws}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('match_details.draws', 'Empates')}</div>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{h2h.summary.t2}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('match_details.wins_visit', { name: info.visit_nombre, defaultValue: 'Victorias' })}</div>
                            </div>
                        </div>

                        {h2h.history.length > 0 ? (
                            <div style={{ display: 'grid', gap: '0.5rem' }}>
                                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{t('match_details.last_results', 'Últimos enfrentamientos')}</h4>
                                {h2h.history.map((m, idx) => (
                                    <div key={idx} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        padding: '0.75rem',
                                        background: 'rgba(255,255,255,0.03)',
                                        borderRadius: '8px',
                                        fontSize: '0.85rem',
                                        border: m.id_partido == id ? '1px solid var(--primary)' : 'none'
                                    }}>
                                        <span style={{ opacity: 0.6 }}>{m.temporada_nombre}</span>
                                        <span>
                                            <strong>{m.local_nombre}</strong> {m.goles_local} - {m.goles_visitante} <strong>{m.visit_nombre}</strong>
                                        </span>
                                        <span style={{ fontSize: '0.7rem' }}>{formatDate(m.fecha)}</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t('match_details.no_h2h', 'No hay historial previo.')}</p>
                        )}
                    </div>
                </div>
            )}

            {/* Timeline */}
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>{t('match_details.timeline', 'Eventos')}</h3>
                {events.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        {t('match_details.no_events', 'No hay eventos en este partido.')}
                    </div>
                ) : (
                    <div className="timeline" style={{ position: 'relative' }}>
                        <div style={{
                            position: 'absolute',
                            left: '50%',
                            top: 0,
                            bottom: 0,
                            width: '2px',
                            background: 'var(--border)',
                            transform: 'translateX(-50%)'
                        }}></div>
                        {events.map((ev, i) => {
                            const isLocal = ev.team_id == info.local_id;
                            const eventTypeKey = ev.tipo_evento?.toLowerCase();
                            return (
                                <div key={ev.id_evento} style={{
                                    display: 'flex',
                                    justifyContent: isLocal ? 'flex-end' : 'flex-start',
                                    marginBottom: '1.5rem',
                                    position: 'relative',
                                    paddingRight: isLocal ? '50%' : 0,
                                    paddingLeft: isLocal ? 0 : '50%'
                                }}>
                                    <div style={{
                                        width: '45%',
                                        margin: isLocal ? '0 1rem 0 0' : '0 0 0 1rem',
                                        textAlign: isLocal ? 'right' : 'left',
                                        background: 'var(--bg-card)',
                                        padding: '1rem',
                                        borderRadius: '8px',
                                        border: '1px solid var(--border)',
                                        position: 'relative'
                                    }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                                            {getEventIcon(ev.tipo_evento)} {t(`match_details.event_types.${eventTypeKey}`, { defaultValue: ev.tipo_evento?.toUpperCase() })}
                                        </div>
                                        <div style={{ fontSize: '0.9rem' }}>
                                            {ev.jugador_nombre ? `${ev.jugador_nombre} ${ev.jugador_apellido || ''}` : (ev.descripcion || '')}
                                        </div>
                                        <div style={{
                                            position: 'absolute',
                                            top: '50%',
                                            [isLocal ? 'right' : 'left']: '-2.5rem',
                                            transform: 'translateY(-50%)',
                                            background: 'var(--primary)',
                                            color: 'white',
                                            fontWeight: 'bold',
                                            borderRadius: '50%',
                                            width: '30px',
                                            height: '30px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '0.8rem',
                                            zIndex: 2
                                        }}>
                                            {ev.minuto}'
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* MVP Voting Section */}
            {info.estado === 'finalizado' && (
                <div style={{ maxWidth: '800px', margin: '3rem auto 0' }}>
                    <div className="card" style={{ padding: '2rem', border: '2px solid var(--primary)', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.1 }}>
                            <Trophy size={120} color="var(--primary)" />
                        </div>
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <Trophy color="var(--primary)" /> {t('match_details.mvp_title', 'MVP del Partido')}
                        </h3>
                        <MvpVoting id_partido={id} t={t} />
                    </div>
                </div>
            )}
        </div>
    );
};

const MvpVoting = ({ id_partido, t }) => {
    const [mvpData, setMvpData] = useState(null);
    const [voting, setVoting] = useState(false);
    const [error, setError] = useState('');

    const fetchMvpStatus = () => {
        matchService.getMVPStatus(id_partido)
            .then(data => setMvpData(data))
            .catch(err => console.error(err));
    };

    useEffect(() => {
        fetchMvpStatus();
    }, [id_partido]);

    const handleVote = (id_jet) => {
        setVoting(true);
        setError('');
        matchService.voteMVP(id_partido, id_jet)
            .then(data => {
                if (data.error) setError(data.error);
                else fetchMvpStatus();
                setVoting(false);
            })
            .catch(() => {
                setError(t('match_details.mvp_error', 'Error al votar'));
                setVoting(false);
            });
    };

    if (!mvpData) return <div>{t('match_details.mvp_voting_loading', 'Cargando votación...')}</div>;

    const { players, votes, userVotedFor } = mvpData;
    const totalVotes = Object.values(votes).reduce((a, b) => a + Number(b), 0);

    return (
        <div>
            {userVotedFor ? (
                <div>
                    <p style={{ color: 'var(--primary)', fontWeight: 'bold', marginBottom: '1.5rem' }}>{t('match_details.mvp_thanks', '¡Gracias por votar!')}</p>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {players.map(p => {
                            const pVotes = Number(votes[p.id_jugador_equipo_temporada] || 0);
                            const percent = totalVotes > 0 ? (pVotes / totalVotes) * 100 : 0;
                            if (pVotes === 0) return null;
                            return (
                                <div key={p.id_jugador_equipo_temporada}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                                        <span>{p.nombre} {p.apellido} <small style={{ opacity: 0.6 }}>({p.equipo_nombre})</small></span>
                                        <span style={{ fontWeight: 'bold' }}>{pVotes} {t('match_details.voted', 'votos')} ({Math.round(percent)}%)</span>
                                    </div>
                                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{
                                            height: '100%',
                                            width: `${percent}%`,
                                            background: p.id_jugador_equipo_temporada === userVotedFor ? 'var(--primary)' : 'var(--text-muted)',
                                            transition: 'width 1s ease-out'
                                        }}></div>
                                    </div>
                                </div>
                            );
                        })}
                        {totalVotes === 0 && <p className="text-muted">{t('match_details.mvp_no_votes', 'Sé el primero en votar')}</p>}
                    </div>
                </div>
            ) : (
                <>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                        {t('match_details.mvp_choose', 'Elige al jugador del partido:')}
                    </p>
                    {error && <div style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}
                    <div style={{ maxHeight: '300px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
                            {players.map(p => (
                                <button
                                    key={p.id_jugador_equipo_temporada}
                                    onClick={() => handleVote(p.id_jugador_equipo_temporada)}
                                    disabled={voting}
                                    className="btn"
                                    style={{
                                        textAlign: 'left',
                                        padding: '0.75rem',
                                        fontSize: '0.85rem',
                                        background: 'rgba(255,255,255,0.03)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        display: 'flex',
                                        flexDirection: 'column'
                                    }}
                                >
                                    <span style={{ fontWeight: 'bold' }}>{p.nombre} {p.apellido}</span>
                                    <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>{p.equipo_nombre}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default MatchDetails;
