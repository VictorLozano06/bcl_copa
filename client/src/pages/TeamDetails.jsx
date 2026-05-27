import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import { Calendar, Users, Activity, ArrowLeft, Shield, ArrowUpRight, Sparkles } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import teamService from '../services/teamService';
import { getPlayerPathById, slugify } from '../utils/slugify';

const hexToRgba = (hex, alpha) => {
    if (!hex) return `rgba(212, 175, 55, ${alpha})`;

    const normalized = hex.replace('#', '');
    const fullHex = normalized.length === 3
        ? normalized.split('').map((char) => char + char).join('')
        : normalized;

    const int = parseInt(fullHex, 16);
    if (Number.isNaN(int)) return `rgba(212, 175, 55, ${alpha})`;

    const r = (int >> 16) & 255;
    const g = (int >> 8) & 255;
    const b = int & 255;

    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const TeamDetails = () => {
    const { t } = useTranslation();
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const seasonId = searchParams.get('season_id') || 0;
    const hasSeasonContext = seasonId && seasonId !== '0';

    const backPath = hasSeasonContext ? `/season/${seasonId}/teams` : '/seasons';
    const backLabel = hasSeasonContext ? t('team_details.back_to_season', 'Volver a la temporada') : t('nav.seasons', 'Temporadas');

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        teamService.getDetails(id, seasonId)
            .then((resData) => {
                setData(resData);
                setLoading(false);
                if (resData.info && /^\d+$/.test(id)) {
                    navigate(`/team/${slugify(resData.info.nombre)}${hasSeasonContext ? `?season_id=${seasonId}` : ''}`, { replace: true });
                }
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, [id, seasonId, hasSeasonContext, navigate]);

    if (loading) return <div className="container" style={{ padding: '2rem' }}>{t('team_details.loading', 'Cargando detalle del equipo...')}</div>;
    if (data && data.error) return (
        <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>
            <h2>{t('team_details.error_title', 'Error')}</h2>
            <p className="text-muted">{data.error}</p>
            <Link to="/seasons" className="btn btn-primary" style={{ marginTop: '1rem' }}>{t('nav.seasons', 'Temporadas')}</Link>
        </div>
    );
    if (!data) return <div className="container" style={{ padding: '2rem' }}>{t('common.loading', 'Cargando...')}</div>;

    const { info, players = [], matches = [], history = [] } = data;
    const accent = info.color_principal || 'var(--primary)';
    const accentSoft = hexToRgba(info.color_principal, 0.18);
    const accentGlow = hexToRgba(info.color_principal, 0.35);
    const accentBorder = hexToRgba(info.color_principal, 0.55);

    return (
        <div className="container animate-fade-in team-details-page" style={{ paddingBottom: '4rem' }}>
            <Link to={backPath} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
                <ArrowLeft size={18} /> {backLabel}
            </Link>

            <Helmet>
                <title>{info.nombre} | Equipo de la Liga BCL en Badajoz</title>
                <meta
                    name="description"
                    content={`Ficha oficial de ${info.nombre} en la Liga BCL de Badajoz. Consulta información del club, temporadas registradas y su contexto en el campeonato de fútbol 7.`}
                />
                <link rel="canonical" href={`https://www.badajozchampionsleague.com/team/${slugify(info.nombre)}`} />
                {hasSeasonContext && <meta name="robots" content="noindex,follow" />}
                <meta property="og:type" content="profile" />
                <meta property="og:title" content={`${info.nombre} | Equipo Liga BCL Badajoz`} />
                <meta property="og:description" content={`Club y equipo de fútbol 7 en Badajoz con ficha oficial dentro de la Liga BCL.`} />
                {info.escudo_url && <meta property="og:image" content={info.escudo_url} />}
                <meta property="og:site_name" content="Liga Profesional BCL" />
                <meta name="twitter:card" content="summary" />
                <meta name="twitter:title" content={`${info.nombre} | Liga BCL`} />
                <meta name="twitter:description" content={`Ficha del equipo ${info.nombre} y su historial en la competición.`} />
                {info.escudo_url && <meta name="twitter:image" content={info.escudo_url} />}
                <script type="application/ld+json">
                    {JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'SportsTeam',
                        name: info.nombre,
                        sport: 'Football',
                        url: `https://www.badajozchampionsleague.com/team/${slugify(info.nombre)}`,
                        logo: info.escudo_url || undefined,
                        sameAs: info.instagram_url || undefined,
                        memberOf: {
                            '@type': 'SportsOrganization',
                            name: 'Liga BCL'
                        }
                    })}
                </script>
            </Helmet>

            <section
                className="team-hero"
                style={{
                    '--team-accent': accent,
                    '--team-accent-soft': accentSoft,
                    '--team-accent-glow': accentGlow,
                    '--team-accent-border': accentBorder
                }}
            >
                <div className="team-hero__copy">
                    <div className="team-hero__eyebrow">
                        <Sparkles size={14} />
                        <span>{hasSeasonContext ? 'Ficha de temporada' : 'Perfil del club'}</span>
                    </div>
                    <h1>{info.nombre}</h1>
                    <p>
                        {hasSeasonContext
                            ? 'Plantilla y resultados con el contexto real de esta edición.'
                            : 'Vista general del club con acceso a sus temporadas registradas.'}
                    </p>

                    <div className="team-hero__meta">
                        <div className="team-meta-pill">
                            <Users size={16} />
                            <span>{hasSeasonContext ? `${players.length} jugadores` : `${history.length} temporadas`}</span>
                        </div>
                        <div className="team-meta-pill">
                            <Activity size={16} />
                            <span>{hasSeasonContext ? `${matches.length} resultados recientes` : 'Historial del club'}</span>
                        </div>
                    </div>

                    {info.instagram_url && (
                        <a
                            href={info.instagram_url}
                            target="_blank"
                            rel="noreferrer"
                            className="team-hero__cta"
                        >
                            {t('team_details.instagram_link', 'Instagram del club')}
                            <ArrowUpRight size={16} />
                        </a>
                    )}
                </div>

                <div className="team-hero__crest-wrap">
                    <div className="team-hero__crest">
                        {info.escudo_url ? (
                            <img src={info.escudo_url} alt={info.nombre} />
                        ) : (
                            <div className="team-hero__crest-fallback">
                                {info.nombre.slice(0, 2).toUpperCase()}
                            </div>
                        )}
                    </div>
                    <div className="team-hero__crest-caption">
                        <Shield size={14} />
                        <span>{hasSeasonContext ? 'Temporada en curso' : 'Identidad del club'}</span>
                    </div>
                </div>
            </section>

            {!hasSeasonContext && (
                <section className="team-panel" style={{ marginTop: '2rem' }}>
                    <div className="team-panel__header">
                        <div>
                            <span className="team-panel__eyebrow">Archivo del equipo</span>
                            <h2><Calendar size={20} color={accent} /> Temporadas</h2>
                        </div>
                    </div>

                    {history.length === 0 ? (
                        <p className="team-empty-state">
                            Este equipo no tiene temporadas registradas.
                        </p>
                    ) : (
                        <div className="team-history-grid">
                            {history.map((season) => (
                                <Link
                                    key={season.id_equipo_temporada}
                                    to={`/season/${season.id_temporada}/teams`}
                                    className="team-history-card"
                                >
                                    <div className="team-history-card__accent" style={{ background: `linear-gradient(180deg, ${accent}, transparent)` }}></div>
                                    <div className="team-history-card__top">
                                        <span className="team-history-card__season">
                                            {season.ano_inicio} - {season.ano_fin}
                                        </span>
                                        <ArrowUpRight size={16} color={accent} />
                                    </div>
                                    <strong>{season.temporada_nombre}</strong>
                                    <span>Entrar en la temporada</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {hasSeasonContext && (
                <section className="team-content-grid">
                    <div className="team-panel">
                        <div className="team-panel__header">
                            <div>
                                <span className="team-panel__eyebrow">Roster</span>
                                <h2><Users size={20} color={accent} /> {t('team_details.squad_title', 'Plantilla')}</h2>
                            </div>
                            <div className="team-panel__stat">
                                <strong>{players.length}</strong>
                                <span>jugadores</span>
                            </div>
                        </div>

                        {players.length === 0 ? (
                            <p className="team-empty-state">
                                {t('team_details.no_players', 'No hay jugadores registrados en este equipo.')}
                            </p>
                        ) : (
                            <div className="team-player-grid">
                                {players.map((player) => (
                                    <Link
                                        to={`${getPlayerPathById(player.id_jugador, seasonId)}${seasonId ? `&team_id=${encodeURIComponent(id)}` : `?team_id=${encodeURIComponent(id)}`}`}
                                        key={`${seasonId}-${player.id_jugador}`}
                                        className="team-player-card"
                                    >
                                        <div className="team-player-card__top">
                                            <div className="team-player-card__avatar">
                                                {player.foto_url
                                                    ? <img src={player.foto_url} alt={player.nombre} />
                                                    : <div className="team-player-card__avatar-fallback">{player.nombre.charAt(0)}</div>}
                                            </div>
                                            <span className="team-player-card__position">{player.posicion}</span>
                                        </div>

                                        <div className="team-player-card__body">
                                            <h3>{player.nombre} {player.apellido}</h3>
                                            <div className="team-player-card__line"></div>
                                            <div className="team-player-card__stats">
                                                <div>
                                                    <strong>{player.goles || 0}</strong>
                                                    <span>Goles</span>
                                                </div>
                                                <div>
                                                    <strong>{player.tarjetas_amarillas || 0}</strong>
                                                    <span>Amarillas</span>
                                                </div>
                                                <div>
                                                    <strong>{player.tarjetas_rojas || 0}</strong>
                                                    <span>Rojas</span>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    <aside className="team-panel team-panel--results">
                        <div className="team-panel__header">
                            <div>
                                <span className="team-panel__eyebrow">Forma reciente</span>
                                <h2><Activity size={20} color={accent} /> {t('team_details.last_matches_title', 'Últimos Resultados')}</h2>
                            </div>
                            <div className="team-panel__stat">
                                <strong>{matches.length}</strong>
                                <span>partidos</span>
                            </div>
                        </div>

                        {matches.length === 0 ? (
                            <p className="team-empty-state">
                                {t('team_details.no_matches', 'No hay partidos recientes.')}
                            </p>
                        ) : (
                            <div className="team-results-stack">
                                {matches.map((match) => (
                                    <article key={match.id_partido} className="team-result-card">
                                        <div className="team-result-card__teams">
                                            <div className="team-result-card__side team-result-card__side--home">
                                                <img src={match.local_escudo} alt="" />
                                                <span>{match.local}</span>
                                            </div>

                                            <div className="team-result-card__score">
                                                <strong>{match.goles_local} - {match.goles_visitante}</strong>
                                            </div>

                                            <div className="team-result-card__side team-result-card__side--away">
                                                <img src={match.visit_escudo} alt="" />
                                                <span>{match.visit}</span>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </aside>
                </section>
            )}

            <style>{`
                .team-details-page {
                    --team-accent: ${accent};
                    --team-accent-soft: ${accentSoft};
                    --team-accent-glow: ${accentGlow};
                    --team-accent-border: ${accentBorder};
                }

                .team-hero {
                    position: relative;
                    display: grid;
                    grid-template-columns: minmax(0, 1.35fr) minmax(260px, 0.85fr);
                    gap: 2rem;
                    padding: 2rem;
                    border-radius: 28px;
                    border: 1px solid var(--team-accent-border);
                    background:
                        radial-gradient(circle at top left, var(--team-accent-soft), transparent 42%),
                        linear-gradient(135deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01)),
                        linear-gradient(180deg, rgba(9,9,11,0.94), rgba(24,24,27,0.9));
                    overflow: hidden;
                    box-shadow: 0 24px 80px rgba(0,0,0,0.32);
                }

                .team-hero::before,
                .team-hero::after {
                    content: '';
                    position: absolute;
                    border-radius: 999px;
                    filter: blur(10px);
                    pointer-events: none;
                }

                .team-hero::before {
                    width: 240px;
                    height: 240px;
                    top: -100px;
                    right: -40px;
                    background: var(--team-accent-soft);
                }

                .team-hero::after {
                    width: 180px;
                    height: 180px;
                    bottom: -70px;
                    left: 35%;
                    background: rgba(255,255,255,0.05);
                }

                .team-hero__copy,
                .team-hero__crest-wrap {
                    position: relative;
                    z-index: 1;
                }

                .team-hero__copy {
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: flex-start;
                    text-align: left;
                }

                .team-hero__eyebrow {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.45rem;
                    padding: 0.45rem 0.75rem;
                    border-radius: 999px;
                    background: rgba(255,255,255,0.05);
                    color: var(--team-accent);
                    font-size: 0.78rem;
                    font-weight: 700;
                    letter-spacing: 0.08em;
                    text-transform: uppercase;
                    margin-bottom: 1rem;
                }

                .team-hero__copy h1 {
                    font-size: clamp(2.5rem, 5vw, 4.3rem);
                    line-height: 0.95;
                    margin-bottom: 1rem;
                }

                .team-hero__copy p {
                    max-width: 620px;
                    font-size: 1.05rem;
                    color: var(--text-muted);
                    margin-bottom: 1.5rem;
                }

                .team-hero__meta {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.75rem;
                    margin-bottom: 1.5rem;
                }

                .team-meta-pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.8rem 1rem;
                    border-radius: 14px;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.08);
                    font-weight: 600;
                }

                .team-hero__cta {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.85rem 1.15rem;
                    border-radius: 14px;
                    background: linear-gradient(135deg, var(--team-accent-soft), rgba(255,255,255,0.06));
                    border: 1px solid var(--team-accent-border);
                    color: white;
                    font-weight: 700;
                }

                .team-hero__crest-wrap {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 1rem;
                }

                .team-hero__crest {
                    width: min(280px, 100%);
                    aspect-ratio: 1;
                    border-radius: 30px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background:
                        linear-gradient(145deg, rgba(255,255,255,0.12), rgba(255,255,255,0.03)),
                        linear-gradient(180deg, rgba(0,0,0,0.45), rgba(255,255,255,0.02));
                    border: 1px solid rgba(255,255,255,0.08);
                    box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), 0 0 40px var(--team-accent-glow);
                    padding: 2rem;
                }

                .team-hero__crest img {
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
                    filter: drop-shadow(0 18px 35px rgba(0,0,0,0.4));
                }

                .team-hero__crest-fallback {
                    font-size: 4rem;
                    font-weight: 800;
                    color: white;
                }

                .team-hero__crest-caption {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: var(--text-muted);
                    font-size: 0.85rem;
                }

                .team-content-grid {
                    display: grid;
                    grid-template-columns: minmax(0, 1.45fr) minmax(320px, 0.9fr);
                    gap: 1.75rem;
                    margin-top: 2rem;
                    align-items: start;
                }

                .team-panel {
                    background:
                        linear-gradient(180deg, rgba(255,255,255,0.025), rgba(255,255,255,0)),
                        var(--bg-card);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 24px;
                    padding: 1.5rem;
                    box-shadow: 0 18px 40px rgba(0,0,0,0.16);
                }

                .team-panel__header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-end;
                    gap: 1rem;
                    margin-bottom: 1.5rem;
                }

                .team-panel__header h2 {
                    display: flex;
                    align-items: center;
                    gap: 0.65rem;
                    font-size: 1.5rem;
                }

                .team-panel__eyebrow {
                    display: block;
                    margin-bottom: 0.35rem;
                    color: var(--text-muted);
                    font-size: 0.75rem;
                    letter-spacing: 0.09em;
                    text-transform: uppercase;
                }

                .team-panel__stat {
                    min-width: 72px;
                    text-align: right;
                }

                .team-panel__stat strong {
                    display: block;
                    color: var(--team-accent);
                    font-size: 1.6rem;
                    line-height: 1;
                }

                .team-panel__stat span {
                    font-size: 0.78rem;
                    color: var(--text-muted);
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                }

                .team-player-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
                    gap: 1rem;
                }

                .team-player-card {
                    position: relative;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    padding: 1rem;
                    border-radius: 20px;
                    background:
                        radial-gradient(circle at top, var(--team-accent-soft), transparent 55%),
                        rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.08);
                    text-decoration: none;
                    color: inherit;
                    overflow: hidden;
                    transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
                }

                .team-player-card:hover {
                    transform: translateY(-4px);
                    border-color: var(--team-accent-border);
                    box-shadow: 0 20px 32px rgba(0,0,0,0.22);
                }

                .team-player-card__top {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 1rem;
                }

                .team-player-card__avatar {
                    width: 68px;
                    height: 68px;
                    border-radius: 20px;
                    overflow: hidden;
                    background: rgba(255,255,255,0.08);
                    border: 1px solid rgba(255,255,255,0.12);
                    flex-shrink: 0;
                }

                .team-player-card__avatar img,
                .team-player-card__avatar-fallback {
                    width: 100%;
                    height: 100%;
                }

                .team-player-card__avatar img {
                    object-fit: cover;
                }

                .team-player-card__avatar-fallback {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.8rem;
                    font-weight: 800;
                    background: rgba(255,255,255,0.06);
                }

                .team-player-card__position {
                    padding: 0.4rem 0.65rem;
                    border-radius: 999px;
                    background: rgba(0,0,0,0.28);
                    border: 1px solid rgba(255,255,255,0.07);
                    color: var(--team-accent);
                    font-size: 0.74rem;
                    font-weight: 700;
                    letter-spacing: 0.05em;
                    text-transform: uppercase;
                }

                .team-player-card__body h3 {
                    font-size: 1.05rem;
                    line-height: 1.2;
                    margin-bottom: 0.75rem;
                }

                .team-player-card__line {
                    width: 42px;
                    height: 3px;
                    border-radius: 999px;
                    background: var(--team-accent);
                    margin-bottom: 0.9rem;
                }

                .team-player-card__stats {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 0.75rem;
                }

                .team-player-card__stats div {
                    padding: 0.7rem 0.55rem;
                    border-radius: 14px;
                    background: rgba(0,0,0,0.22);
                    text-align: center;
                }

                .team-player-card__stats strong {
                    display: block;
                    font-size: 1.15rem;
                    line-height: 1;
                }

                .team-player-card__stats span {
                    display: block;
                    margin-top: 0.35rem;
                    font-size: 0.7rem;
                    color: var(--text-muted);
                    text-transform: uppercase;
                    letter-spacing: 0.06em;
                }

                .team-panel--results {
                    position: sticky;
                    top: 5.75rem;
                }

                .team-results-stack {
                    display: flex;
                    flex-direction: column;
                    gap: 0.95rem;
                }

                .team-result-card {
                    position: relative;
                    padding: 1rem;
                    border-radius: 20px;
                    background:
                        linear-gradient(135deg, rgba(255,255,255,0.035), rgba(255,255,255,0.015)),
                        rgba(0,0,0,0.14);
                    border: 1px solid rgba(255,255,255,0.08);
                    overflow: hidden;
                }

                .team-result-card::before {
                    content: '';
                    position: absolute;
                    inset: 0 auto 0 0;
                    width: 4px;
                    background: linear-gradient(180deg, var(--team-accent), transparent);
                }

                .team-result-card__teams {
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
                    gap: 0.9rem;
                    align-items: center;
                }

                .team-result-card__side {
                    display: flex;
                    align-items: center;
                    gap: 0.7rem;
                    min-width: 0;
                }

                .team-result-card__side--home {
                    justify-content: flex-end;
                    text-align: right;
                }

                .team-result-card__side--away {
                    justify-content: flex-start;
                    text-align: left;
                }

                .team-result-card__side img {
                    width: 30px;
                    height: 30px;
                    object-fit: contain;
                    flex-shrink: 0;
                }

                .team-result-card__side span {
                    font-weight: 600;
                    line-height: 1.2;
                    word-break: break-word;
                }

                .team-result-card__score {
                    padding: 0.8rem 1rem;
                    border-radius: 16px;
                    background: linear-gradient(135deg, rgba(0,0,0,0.36), rgba(255,255,255,0.03));
                    border: 1px solid rgba(255,255,255,0.07);
                    text-align: center;
                    min-width: 92px;
                    box-shadow: inset 0 1px 0 rgba(255,255,255,0.05);
                }

                .team-result-card__score strong {
                    font-size: 1.2rem;
                    letter-spacing: 0.04em;
                }

                .team-history-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
                    gap: 1rem;
                }

                .team-history-card {
                    position: relative;
                    display: flex;
                    flex-direction: column;
                    gap: 0.55rem;
                    padding: 1.2rem;
                    border-radius: 20px;
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.08);
                    color: inherit;
                    text-decoration: none;
                    overflow: hidden;
                }

                .team-history-card__accent {
                    position: absolute;
                    inset: 0 0 auto 0;
                    height: 55%;
                    opacity: 0.32;
                    pointer-events: none;
                }

                .team-history-card__top,
                .team-history-card strong,
                .team-history-card span {
                    position: relative;
                    z-index: 1;
                }

                .team-history-card__top {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 1rem;
                }

                .team-history-card__season {
                    color: var(--team-accent);
                    font-size: 0.8rem;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                    font-weight: 700;
                }

                .team-history-card strong {
                    font-size: 1.08rem;
                }

                .team-history-card span:last-child {
                    color: var(--text-muted);
                    font-size: 0.88rem;
                }

                .team-empty-state {
                    padding: 1.5rem;
                    border-radius: 18px;
                    background: rgba(255,255,255,0.03);
                    color: var(--text-muted);
                    font-style: italic;
                }

                @media (max-width: 960px) {
                    .team-hero,
                    .team-content-grid {
                        grid-template-columns: 1fr;
                    }

                    .team-hero {
                        padding: 1.5rem;
                    }

                    .team-hero__copy {
                        align-items: center;
                        text-align: center;
                    }

                    .team-panel--results {
                        position: static;
                    }
                }

                @media (max-width: 640px) {
                    .team-hero__copy h1 {
                        font-size: 2.3rem;
                    }

                    .team-panel {
                        padding: 1.1rem;
                    }

                    .team-panel__header {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .team-player-grid,
                    .team-history-grid {
                        grid-template-columns: 1fr;
                    }

                    .team-result-card__teams {
                        grid-template-columns: 1fr;
                    }

                    .team-result-card__side,
                    .team-result-card__side--home,
                    .team-result-card__side--away {
                        justify-content: center;
                        text-align: center;
                    }

                    .team-result-card__score {
                        order: -1;
                        margin: 0 auto;
                    }
                }
            `}</style>
        </div>
    );
};

export default TeamDetails;
