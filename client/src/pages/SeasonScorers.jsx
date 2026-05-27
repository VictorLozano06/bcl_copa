import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import seasonService from '../services/seasonService';
import { getPlayerPath } from '../utils/slugify';

const VISIBLE_SCORERS = 5;

const SeasonScorers = ({ seasonId }) => {
    const [scorers, setScorers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAll, setShowAll] = useState(false);

    useEffect(() => {
        setLoading(true);
        setShowAll(false);

        seasonService.getScorers(seasonId)
            .then((data) => {
                setScorers(Array.isArray(data) ? data.filter((scorer) => Number(scorer.goles) > 0) : []);
                setLoading(false);
            })
            .catch((error) => {
                console.error(error);
                setScorers([]);
                setLoading(false);
            });
    }, [seasonId]);

    if (loading) return <div className="card">Cargando goleadores...</div>;

    const topScorers = scorers.slice(0, VISIBLE_SCORERS);
    const featuredScorer = topScorers[0];
    const hasMoreScorers = scorers.length > VISIBLE_SCORERS;
    const getInitials = (name = '', surname = '') => `${name.charAt(0)}${surname.charAt(0)}`.trim().toUpperCase();

    return (
        <div className="card">
            <h2 style={{ marginBottom: '1.5rem' }}>Goleadores</h2>
            {scorers.length === 0 ? (
                <p className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>No hay datos de goleadores para esta temporada.</p>
            ) : (
                <>
                    <div className="scorers-highlight">
                        {featuredScorer && (
                            <Link to={getPlayerPath(featuredScorer.nombre, featuredScorer.apellido, seasonId)} className="featured-scorer-card">
                                <div className={`featured-scorer-photo ${featuredScorer.foto_url ? 'has-photo' : ''}`}>
                                    {featuredScorer.foto_url && (
                                        <img
                                            src={featuredScorer.foto_url}
                                            alt={`${featuredScorer.nombre} ${featuredScorer.apellido}`}
                                            onError={(e) => {
                                                e.currentTarget.style.display = 'none';
                                                e.currentTarget.parentElement?.classList.remove('has-photo');
                                            }}
                                        />
                                    )}
                                    <span className="featured-scorer-fallback">{getInitials(featuredScorer.nombre, featuredScorer.apellido)}</span>
                                </div>
                                <div className="team-crest-badge">
                                    {featuredScorer.escudo_url && (
                                        <img
                                            src={featuredScorer.escudo_url}
                                            alt={featuredScorer.equipo}
                                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                        />
                                    )}
                                </div>
                                <div className="featured-scorer-content">
                                    <span className="featured-scorer-rank">#1</span>
                                    <h3>{featuredScorer.nombre} {featuredScorer.apellido}</h3>
                                    <p>{featuredScorer.equipo}</p>
                                    <div className="featured-scorer-stats">
                                        <span><strong>{featuredScorer.goles}</strong> goles</span>
                                        <span>{featuredScorer.partidos_jugados} partidos</span>
                                    </div>
                                </div>
                            </Link>
                        )}

                        <div className="secondary-scorers-grid">
                            {topScorers.slice(1).map((scorer, index) => (
                                <Link
                                    key={`${scorer.id_jugador || scorer.nombre}-${index}`}
                                    to={getPlayerPath(scorer.nombre, scorer.apellido, seasonId)}
                                    className={`secondary-scorer-card ${scorer.foto_url ? 'secondary-scorer-card--with-photo' : ''}`}
                                >
                                    <div className="secondary-scorer-topline">
                                        <div className="secondary-scorer-rank">#{index + 2}</div>
                                        <span className="secondary-scorer-goals">{scorer.goles} G</span>
                                    </div>
                                    <div className={`secondary-player-photo ${scorer.foto_url ? 'has-photo' : ''}`}>
                                        {scorer.foto_url && (
                                            <img
                                                src={scorer.foto_url}
                                                alt={`${scorer.nombre} ${scorer.apellido}`}
                                                onError={(e) => {
                                                    e.currentTarget.style.display = 'none';
                                                    e.currentTarget.parentElement?.classList.remove('has-photo');
                                                }}
                                            />
                                        )}
                                        <span className="secondary-player-fallback">{getInitials(scorer.nombre, scorer.apellido)}</span>
                                    </div>
                                    <div className="secondary-scorer-body">
                                        <strong>{scorer.nombre} {scorer.apellido}</strong>
                                        <div className="secondary-scorer-teamline">
                                            <div className="secondary-crest">
                                                {scorer.escudo_url && (
                                                    <img
                                                        src={scorer.escudo_url}
                                                        alt={scorer.equipo}
                                                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                                    />
                                                )}
                                            </div>
                                            <span>{scorer.equipo}</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {hasMoreScorers && (
                        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                            <button
                                type="button"
                                className="btn"
                                onClick={() => setShowAll((current) => !current)}
                                style={{ minWidth: '160px' }}
                            >
                                {showAll ? 'Ver menos' : 'Ver mas'}
                            </button>
                        </div>
                    )}

                    {showAll && (
                        <div className="table-responsive" style={{ marginTop: '1.5rem' }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Puesto</th>
                                        <th>Jugador</th>
                                        <th>Equipo</th>
                                        <th style={{ textAlign: 'center' }}>Partidos</th>
                                        <th style={{ textAlign: 'center' }}>Goles</th>
                                        <th style={{ textAlign: 'center' }}>Media</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {scorers.map((scorer, index) => {
                                        const avg = scorer.partidos_jugados > 0
                                            ? (scorer.goles / scorer.partidos_jugados).toFixed(2)
                                            : '0.00';

                                        return (
                                            <tr key={`${scorer.id_jugador || scorer.nombre}-${index}`}>
                                                <td style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{index + 1}</td>
                                                <td>
                                                    <Link to={getPlayerPath(scorer.nombre, scorer.apellido, seasonId)} style={{ color: 'inherit', textDecoration: 'none', fontWeight: '500' }}>
                                                        {scorer.nombre} {scorer.apellido}
                                                    </Link>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                        <img src={scorer.escudo_url} width="20" height="20" alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                                                        <span>{scorer.equipo}</span>
                                                    </div>
                                                </td>
                                                <td style={{ textAlign: 'center' }}>{scorer.partidos_jugados}</td>
                                                <td style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.1rem' }}>{scorer.goles}</td>
                                                <td style={{ textAlign: 'center', color: 'var(--primary)', fontWeight: 'bold' }}>{avg}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <style>{`
                        .scorers-highlight {
                            display: grid;
                            grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
                            gap: 1rem;
                        }
                        .featured-scorer-card,
                        .secondary-scorer-card {
                            text-decoration: none;
                            color: inherit;
                            border: 1px solid rgba(255, 255, 255, 0.08);
                            background: linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02));
                            border-radius: 28px;
                        }
                        .featured-scorer-card {
                            position: relative;
                            overflow: hidden;
                            min-height: 420px;
                            display: flex;
                            align-items: flex-end;
                        }
                        .featured-scorer-photo {
                            position: absolute;
                            inset: 0;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            background: radial-gradient(circle at top, rgba(255,255,255,0.14), rgba(255,255,255,0.03) 55%, rgba(0,0,0,0.2));
                        }
                        .featured-scorer-photo img {
                            position: relative;
                            z-index: 1;
                            width: 100%;
                            height: 100%;
                            object-fit: cover;
                        }
                        .featured-scorer-photo.has-photo .featured-scorer-fallback {
                            opacity: 0;
                        }
                        .featured-scorer-fallback {
                            position: absolute;
                            inset: 0;
                            z-index: 0;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            font-size: 4rem;
                            font-weight: 800;
                            color: rgba(255, 255, 255, 0.28);
                            letter-spacing: 0.1em;
                        }
                        .team-crest-badge {
                            position: absolute;
                            left: 1.25rem;
                            bottom: 1.25rem;
                            width: 76px;
                            height: 76px;
                            border-radius: 999px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            background: rgba(12, 12, 14, 0.82);
                            border: 1px solid rgba(255,255,255,0.12);
                            overflow: hidden;
                        }
                        .team-crest-badge img,
                        .secondary-crest img {
                            width: 100%;
                            height: 100%;
                            object-fit: contain;
                        }
                        .featured-scorer-content {
                            position: relative;
                            z-index: 1;
                            width: 100%;
                            padding: 1.5rem 1.5rem 1.5rem 7rem;
                            background: linear-gradient(180deg, rgba(10,10,10,0) 0%, rgba(10,10,10,0.84) 58%, rgba(10,10,10,0.96) 100%);
                        }
                        .featured-scorer-rank {
                            display: inline-flex;
                            margin-bottom: 0.75rem;
                            padding: 0.35rem 0.75rem;
                            border-radius: 999px;
                            background: rgba(212, 175, 55, 0.18);
                            color: var(--primary);
                            font-weight: 700;
                        }
                        .featured-scorer-content h3 {
                            margin: 0;
                            font-size: clamp(1.8rem, 3vw, 2.4rem);
                            line-height: 1.05;
                        }
                        .featured-scorer-content p {
                            margin: 0.45rem 0 0;
                            color: rgba(255,255,255,0.78);
                            font-size: 1rem;
                        }
                        .featured-scorer-stats {
                            display: flex;
                            gap: 0.75rem;
                            flex-wrap: wrap;
                            margin-top: 1rem;
                        }
                        .featured-scorer-stats span {
                            padding: 0.55rem 0.8rem;
                            border-radius: 999px;
                            background: rgba(255,255,255,0.08);
                            font-size: 0.95rem;
                        }
                        .secondary-scorers-grid {
                            display: grid;
                            grid-template-columns: repeat(2, minmax(0, 1fr));
                            gap: 1rem;
                        }
                        .secondary-scorer-card {
                            min-height: 232px;
                            padding: 1rem;
                            display: flex;
                            flex-direction: column;
                            gap: 0.9rem;
                        }
                        .secondary-scorer-card--with-photo {
                            min-height: 290px;
                            padding: 1.15rem;
                        }
                        .secondary-scorer-topline {
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                            gap: 0.75rem;
                        }
                        .secondary-scorer-rank {
                            color: var(--primary);
                            font-weight: 800;
                            font-size: 1.05rem;
                        }
                        .secondary-player-photo {
                            position: relative;
                            width: 74px;
                            height: 74px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            border-radius: 22px;
                            overflow: hidden;
                            background: radial-gradient(circle at top, rgba(255,255,255,0.16), rgba(255,255,255,0.04) 58%, rgba(0,0,0,0.18));
                            flex-shrink: 0;
                        }
                        .secondary-scorer-card--with-photo .secondary-player-photo {
                            width: 118px;
                            height: 118px;
                            border-radius: 30px;
                        }
                        .secondary-player-photo img {
                            position: relative;
                            z-index: 1;
                            width: 100%;
                            height: 100%;
                            object-fit: cover;
                        }
                        .secondary-player-photo.has-photo .secondary-player-fallback {
                            opacity: 0;
                        }
                        .secondary-player-fallback {
                            position: absolute;
                            inset: 0;
                            z-index: 0;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            font-size: 1.1rem;
                            font-weight: 800;
                            color: rgba(255,255,255,0.38);
                            letter-spacing: 0.08em;
                        }
                        .secondary-scorer-card--with-photo .secondary-player-fallback {
                            font-size: 1.5rem;
                        }
                        .secondary-scorer-body {
                            display: flex;
                            flex-direction: column;
                            gap: 0.7rem;
                            min-width: 0;
                        }
                        .secondary-crest {
                            width: 34px;
                            height: 34px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            border-radius: 999px;
                            background: rgba(255,255,255,0.04);
                            overflow: hidden;
                            flex-shrink: 0;
                        }
                        .secondary-scorer-teamline {
                            display: flex;
                            align-items: center;
                            gap: 0.55rem;
                            min-width: 0;
                        }
                        .secondary-scorer-goals {
                            color: var(--primary);
                            font-weight: 800;
                            font-size: 1.05rem;
                        }
                        .secondary-scorer-card strong {
                            display: block;
                            font-size: 1.08rem;
                            line-height: 1.28;
                        }
                        .secondary-scorer-teamline span {
                            color: rgba(255,255,255,0.68);
                            font-size: 0.92rem;
                            line-height: 1.3;
                            overflow: hidden;
                            text-overflow: ellipsis;
                            white-space: nowrap;
                        }
                        @media (max-width: 900px) {
                            .scorers-highlight {
                                grid-template-columns: 1fr;
                            }
                            .featured-scorer-card {
                                min-height: 400px;
                            }
                        }
                        @media (max-width: 640px) {
                            .secondary-scorers-grid {
                                grid-template-columns: 1fr;
                            }
                            .featured-scorer-card {
                                min-height: 420px;
                            }
                            .featured-scorer-content {
                                padding: 1.25rem;
                            }
                            .team-crest-badge {
                                width: 62px;
                                height: 62px;
                                right: 1rem;
                                left: auto;
                                bottom: 1rem;
                            }
                            .secondary-scorer-card {
                                min-height: 0;
                                padding: 1rem;
                            }
                            .secondary-player-photo {
                                width: 84px;
                                height: 84px;
                                border-radius: 24px;
                            }
                            .secondary-scorer-card--with-photo .secondary-player-photo {
                                width: 128px;
                                height: 128px;
                                border-radius: 34px;
                            }
                            .secondary-scorer-goals {
                                font-size: 1rem;
                            }
                            .secondary-scorer-card strong {
                                font-size: 1.15rem;
                            }
                        }
                    `}</style>
                </>
            )}
        </div>
    );
};

export default SeasonScorers;
