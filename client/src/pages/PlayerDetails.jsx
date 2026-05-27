import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, Trophy, Target, Award, ArrowLeft, History, Sparkles, ArrowUpRight, UserRound } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import playerService from '../services/playerService';
import { slugify } from '../utils/slugify';

const PlayerDetails = () => {
    const { t } = useTranslation();
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const searchParams = new URLSearchParams(location.search);
    const seasonId = searchParams.get('season_id');
    const teamId = searchParams.get('team_id');

    useEffect(() => {
        playerService.getDetails(id)
            .then((playerData) => {
                setData(playerData);
                setLoading(false);
                if (playerData && playerData.info && /^\d+$/.test(id)) {
                    const slug = slugify(`${playerData.info.nombre} ${playerData.info.apellido || ''}`);
                    const params = new URLSearchParams();
                    if (seasonId) params.set('season_id', seasonId);
                    if (teamId) params.set('team_id', teamId);
                    const query = params.toString();
                    navigate(`/player/${slug}${query ? `?${query}` : ''}`, { replace: true });
                }
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, [id, navigate, seasonId, teamId]);

    if (loading) return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>{t('player_details.loading', 'Cargando jugador...')}</div>;
    if (!data || !data.info) return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>{t('player_details.not_found', 'Jugador no encontrado')}</div>;

    const { info, history = [] } = data;
    const currentTeam = history.length > 0 ? history[0].equipo_nombre : t('player_details.free_agent', 'Agente Libre');
    const averageGoals = info.total_partidos > 0 ? (info.total_goles / info.total_partidos).toFixed(2) : '0.00';
    const scoringEfficiency = info.total_partidos > 0 ? Math.round((info.total_goles / info.total_partidos) * 100) : 0;

    const backPath = teamId
        ? `/team/${teamId}${seasonId ? `?season_id=${seasonId}` : ''}`
        : seasonId
            ? `/season/${seasonId}/teams`
            : '/seasons';
    const backLabel = teamId
        ? 'Volver al equipo'
        : seasonId
            ? 'Volver a equipos'
            : t('player_details.back_to_teams', 'Volver a equipos');

    return (
        <div className="container animate-fade-in player-details-page" style={{ paddingBottom: '4rem' }}>
            <Helmet>
                <title>{info.nombre} {info.apellido} | Jugador Liga BCL en Badajoz</title>
                <meta
                    name="description"
                    content={`${info.nombre} ${info.apellido}, jugador${currentTeam ? ` de ${currentTeam}` : ''}. Consulta estadísticas, goles y trayectoria en la Liga BCL de Badajoz.`}
                />
                <link rel="canonical" href={`https://www.badajozchampionsleague.com/player/${slugify(`${info.nombre} ${info.apellido || ''}`)}`} />
                {seasonId && <meta name="robots" content="noindex,follow" />}
                <meta property="og:type" content="profile" />
                <meta property="og:title" content={`${info.nombre} ${info.apellido} | Jugador Liga BCL`} />
                <meta property="og:description" content={`Jugador de ${currentTeam}. ${info.total_goles} goles en ${info.total_partidos} partidos disputados.`} />
                {info.foto_url && <meta property="og:image" content={info.foto_url} />}
                <meta property="og:site_name" content="Liga Profesional BCL" />
                <meta name="twitter:card" content="summary" />
                <meta name="twitter:title" content={`${info.nombre} ${info.apellido} | ${currentTeam}`} />
                <meta name="twitter:description" content={`Ficha del jugador ${info.nombre} ${info.apellido} en la Liga BCL de Badajoz.`} />
                {info.foto_url && <meta name="twitter:image" content={info.foto_url} />}
                <script type="application/ld+json">
                    {JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'Person',
                        name: `${info.nombre} ${info.apellido}`,
                        image: info.foto_url || undefined,
                        jobTitle: info.posicion || 'Jugador',
                        memberOf: {
                            '@type': 'SportsTeam',
                            name: currentTeam
                        },
                        url: `https://www.badajozchampionsleague.com/player/${slugify(`${info.nombre} ${info.apellido || ''}`)}`,
                        description: `${info.nombre} ${info.apellido} juega en la Liga BCL, competición de fútbol 7 en Badajoz.`
                    })}
                </script>
            </Helmet>

            <Link to={backPath} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', textDecoration: 'none', marginBottom: '1.5rem' }}>
                <ArrowLeft size={18} /> {backLabel}
            </Link>

            <section className="player-hero">
                <div className="player-hero__copy">
                    <div className="player-hero__eyebrow">
                        <Sparkles size={14} />
                        <span>Perfil del jugador</span>
                    </div>
                    <h1>{info.nombre} {info.apellido}</h1>
                    <p>
                        {currentTeam === t('player_details.free_agent', 'Agente Libre')
                            ? 'Ficha individual con estadísticas globales y trayectoria registrada.'
                            : `Jugador vinculado a ${currentTeam}, con historial y métricas acumuladas en la competición.`}
                    </p>

                    <div className="player-hero__meta">
                        <div className="player-hero__pill">
                            <Shield size={16} />
                            <span>{currentTeam}</span>
                        </div>
                        <div className="player-hero__pill">
                            <UserRound size={16} />
                            <span>{info.posicion || 'Jugador'}</span>
                        </div>
                    </div>
                </div>

                <div className="player-hero__portrait-card">
                    <div className="player-hero__portrait">
                        <img
                            src={info.foto_url || 'https://www.pngarts.com/files/10/Default-Profile-Picture-PNG-Transparent-Image.png'}
                            alt={info.nombre}
                        />
                    </div>
                </div>
            </section>

            <section className="player-stat-grid">
                <StatCard icon={<Trophy color="#fbbf24" />} label={t('player_details.stats.matches', 'Partidos')} value={info.total_partidos} />
                <StatCard icon={<Target color="var(--primary)" />} label={t('player_details.stats.goals', 'Goles')} value={info.total_goles} />
                <StatCard icon={<Award color="#facc15" />} label={t('player_details.stats.yellows', 'Amarillas')} value={info.total_amarillas} />
                <StatCard icon={<Award color="#f87171" />} label={t('player_details.stats.reds', 'Rojas')} value={info.total_rojas} />
            </section>

            <section className="player-content-grid">
                <div className="player-panel player-panel--performance">
                    <div className="player-panel__header">
                        <div>
                            <span className="player-panel__eyebrow">Rendimiento</span>
                            <h2><History size={22} color="var(--primary)" /> {t('player_details.performance_title', 'Rendimiento')}</h2>
                        </div>
                        <div className="player-panel__mini-stat">
                            <strong>{averageGoals}</strong>
                            <span>promedio</span>
                        </div>
                    </div>

                    <div className="player-performance-card">
                        <div className="player-performance-card__label">
                            {t('player_details.avg_goals_label', 'Promedio de Goles')}
                        </div>
                        <div className="player-performance-card__avg">{averageGoals}</div>
                        <div className="player-performance-card__metrics">
                            <div>
                                <span>{t('player_details.total_goals_label', 'Goles Totales')}</span>
                                <strong>{info.total_goles}</strong>
                            </div>
                            <div>
                                <span>{t('player_details.efficiency_label', 'Eficacia Goleadora')}</span>
                                <strong>{scoringEfficiency}%</strong>
                            </div>
                        </div>
                    </div>

                    <p className="player-performance-note">
                        {t('player_details.auto_calc_note', 'Nota: Estadísticas calculadas automáticamente.')}
                    </p>
                </div>

                <aside className="player-panel">
                    <div className="player-panel__header">
                        <div>
                            <span className="player-panel__eyebrow">Trayectoria</span>
                            <h2><Shield size={22} color="var(--primary)" /> {t('player_details.trajectory_title', 'Trayectoria')}</h2>
                        </div>
                        <div className="player-panel__mini-stat">
                            <strong>{history.length}</strong>
                            <span>etapas</span>
                        </div>
                    </div>

                    <div className="player-history-list">
                        {history.map((item, index) => {
                            const teamLink = `/team/${slugify(item.equipo_nombre)}?season_id=${item.id_temporada}`;
                            return (
                                <Link key={`${item.id_jugador_equipo_temporada}-${index}`} to={teamLink} className="player-history-item">
                                    <div className="player-history-item__crest">
                                        <img src={item.escudo_url} alt="" />
                                    </div>
                                    <div className="player-history-item__body">
                                        <strong>{item.equipo_nombre}</strong>
                                        <span>{item.temporada_nombre}</span>
                                    </div>
                                    <ArrowUpRight size={16} color="var(--primary)" />
                                </Link>
                            );
                        })}
                        {history.length === 0 && <p className="player-empty-state">{t('player_details.no_history', 'Sin trayectoria registrada')}</p>}
                    </div>
                </aside>
            </section>

            <style>{`
                .player-hero {
                    position: relative;
                    display: grid;
                    grid-template-columns: minmax(0, 1.1fr) minmax(320px, 0.9fr);
                    gap: 2rem;
                    padding: 2.2rem 2.2rem 0;
                    border-radius: 28px;
                    background:
                        radial-gradient(circle at top left, rgba(212,175,55,0.16), transparent 38%),
                        linear-gradient(135deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01)),
                        linear-gradient(180deg, rgba(9,9,11,0.96), rgba(24,24,27,0.92));
                    border: 1px solid rgba(212,175,55,0.34);
                    box-shadow: 0 24px 80px rgba(0,0,0,0.28);
                    overflow: hidden;
                    margin-bottom: 1.75rem;
                }

                .player-hero::after {
                    content: '';
                    position: absolute;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    height: 140px;
                    background: linear-gradient(180deg, rgba(9,9,11,0), rgba(9,9,11,0.94) 72%, rgba(9,9,11,1));
                    pointer-events: none;
                    z-index: 0;
                }

                .player-hero__copy {
                    position: relative;
                    z-index: 1;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: flex-start;
                    text-align: left;
                    padding-bottom: 2.2rem;
                }

                .player-hero__eyebrow {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.45rem;
                    padding: 0.45rem 0.75rem;
                    border-radius: 999px;
                    background: rgba(255,255,255,0.05);
                    color: var(--primary);
                    font-size: 0.78rem;
                    font-weight: 700;
                    letter-spacing: 0.08em;
                    text-transform: uppercase;
                    margin-bottom: 1rem;
                }

                .player-hero__copy h1 {
                    font-size: clamp(2.3rem, 5vw, 4rem);
                    line-height: 0.95;
                    margin-bottom: 1rem;
                }

                .player-hero__copy p {
                    max-width: 620px;
                    color: var(--text-muted);
                    font-size: 1.02rem;
                    margin-bottom: 1.4rem;
                }

                .player-hero__meta {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.75rem;
                }

                .player-hero__pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.8rem 1rem;
                    border-radius: 14px;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.08);
                    font-weight: 600;
                }

                .player-hero__portrait-card {
                    position: relative;
                    z-index: 1;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: flex-end;
                    min-height: 520px;
                }

                .player-hero__portrait {
                    position: relative;
                    width: min(420px, 100%);
                    height: 100%;
                    min-height: 520px;
                    display: flex;
                    align-items: flex-end;
                    justify-content: center;
                    overflow: hidden;
                }

                .player-hero__portrait::before {
                    content: '';
                    position: absolute;
                    inset: 5% 10% auto;
                    height: 60%;
                    border-radius: 50%;
                    background: radial-gradient(circle, rgba(212,175,55,0.22), rgba(212,175,55,0.02) 62%, transparent 74%);
                    filter: blur(18px);
                    pointer-events: none;
                }

                .player-hero__portrait::after {
                    content: '';
                    position: absolute;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    height: 36%;
                    background: linear-gradient(180deg, rgba(9,9,11,0), rgba(9,9,11,0.82) 70%, rgba(9,9,11,1));
                    pointer-events: none;
                }

                .player-hero__portrait img {
                    position: relative;
                    z-index: 1;
                    width: auto;
                    max-width: 100%;
                    height: 100%;
                    object-fit: contain;
                    object-position: center bottom;
                    filter: drop-shadow(0 26px 32px rgba(0,0,0,0.38));
                    -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 72%, rgba(0,0,0,0.82) 84%, rgba(0,0,0,0.18) 96%, transparent 100%);
                    mask-image: linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 72%, rgba(0,0,0,0.82) 84%, rgba(0,0,0,0.18) 96%, transparent 100%);
                }

                .player-stat-grid {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 1rem;
                    margin-bottom: 1.75rem;
                }

                .player-content-grid {
                    display: grid;
                    grid-template-columns: minmax(0, 1.45fr) minmax(320px, 0.9fr);
                    gap: 1.5rem;
                    align-items: start;
                }

                .player-panel {
                    background:
                        linear-gradient(180deg, rgba(255,255,255,0.025), rgba(255,255,255,0)),
                        var(--bg-card);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 24px;
                    padding: 1.5rem;
                    box-shadow: 0 18px 40px rgba(0,0,0,0.16);
                }

                .player-panel__header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-end;
                    gap: 1rem;
                    margin-bottom: 1.4rem;
                }

                .player-panel__header h2 {
                    display: flex;
                    align-items: center;
                    gap: 0.65rem;
                    font-size: 1.45rem;
                }

                .player-panel__eyebrow {
                    display: block;
                    margin-bottom: 0.35rem;
                    color: var(--text-muted);
                    font-size: 0.75rem;
                    letter-spacing: 0.09em;
                    text-transform: uppercase;
                }

                .player-panel__mini-stat {
                    min-width: 72px;
                    text-align: right;
                }

                .player-panel__mini-stat strong {
                    display: block;
                    color: var(--primary);
                    font-size: 1.6rem;
                    line-height: 1;
                }

                .player-panel__mini-stat span {
                    font-size: 0.78rem;
                    color: var(--text-muted);
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                }

                .player-performance-card {
                    padding: 1.5rem;
                    border-radius: 22px;
                    background:
                        radial-gradient(circle at top, rgba(212,175,55,0.14), transparent 65%),
                        rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.07);
                    text-align: center;
                }

                .player-performance-card__label {
                    color: var(--text-muted);
                    font-size: 0.92rem;
                    margin-bottom: 0.8rem;
                }

                .player-performance-card__avg {
                    font-size: clamp(3rem, 8vw, 5rem);
                    font-weight: 800;
                    line-height: 1;
                    margin-bottom: 1.25rem;
                }

                .player-performance-card__metrics {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 1rem;
                }

                .player-performance-card__metrics div {
                    padding: 1rem;
                    border-radius: 18px;
                    background: rgba(0,0,0,0.2);
                }

                .player-performance-card__metrics span {
                    display: block;
                    color: var(--text-muted);
                    font-size: 0.75rem;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                    margin-bottom: 0.4rem;
                }

                .player-performance-card__metrics strong {
                    font-size: 1.5rem;
                }

                .player-performance-note {
                    margin-top: 1rem;
                    color: var(--text-muted);
                    font-style: italic;
                }

                .player-history-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.85rem;
                }

                .player-history-item {
                    display: grid;
                    grid-template-columns: auto minmax(0, 1fr) auto;
                    align-items: center;
                    gap: 0.9rem;
                    padding: 0.95rem;
                    border-radius: 18px;
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.06);
                    color: inherit;
                    text-decoration: none;
                }

                .player-history-item__crest {
                    width: 42px;
                    height: 42px;
                    border-radius: 14px;
                    background: rgba(255,255,255,0.05);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                }

                .player-history-item__crest img {
                    width: 28px;
                    height: 28px;
                    object-fit: contain;
                }

                .player-history-item__body {
                    min-width: 0;
                }

                .player-history-item__body strong {
                    display: block;
                    font-size: 0.98rem;
                    margin-bottom: 0.2rem;
                }

                .player-history-item__body span {
                    color: var(--text-muted);
                    font-size: 0.82rem;
                }

                .player-empty-state {
                    padding: 1rem;
                    border-radius: 16px;
                    background: rgba(255,255,255,0.03);
                    color: var(--text-muted);
                    font-style: italic;
                }

                @media (max-width: 960px) {
                    .player-hero,
                    .player-content-grid {
                        grid-template-columns: 1fr;
                    }

                    .player-hero__copy {
                        align-items: center;
                        text-align: center;
                    }

                    .player-stat-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }

                    .player-hero__portrait-card,
                    .player-hero__portrait {
                        min-height: 400px;
                    }
                }

                @media (max-width: 640px) {
                    .player-hero {
                        padding: 1.35rem 1.35rem 0;
                    }

                    .player-panel {
                        padding: 1.1rem;
                    }

                    .player-panel__header {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .player-stat-grid,
                    .player-performance-card__metrics {
                        grid-template-columns: 1fr;
                    }

                    .player-hero__copy {
                        padding-bottom: 1rem;
                    }

                    .player-hero__portrait-card,
                    .player-hero__portrait {
                        min-height: 320px;
                    }
                }
            `}</style>
        </div>
    );
};

const StatCard = ({ icon, label, value }) => (
    <div className="card" style={{
        textAlign: 'center',
        padding: '1.35rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.6rem',
        borderRadius: '20px',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))'
    }}>
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.85rem', borderRadius: '16px', marginBottom: '0.15rem' }}>
            {icon}
        </div>
        <div style={{ fontSize: '1.8rem', fontWeight: '800', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</div>
    </div>
);

export default PlayerDetails;
