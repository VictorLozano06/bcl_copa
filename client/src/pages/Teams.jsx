import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { getTeamPathById } from '../utils/slugify';

import teamService from '../services/teamService';

import { useTranslation } from 'react-i18next';

const Teams = ({ seasonId }) => {
    const { t } = useTranslation();
    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        teamService.getAll(seasonId)
            .then(data => {
                setTeams(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching teams:", err);
                setLoading(false);
            });
    }, [seasonId]);

    if (loading) return <div className="container" style={{ padding: '2rem' }}>{t('home.teams.loading', 'Cargando equipos...')}</div>;

    return (
        <div className="container animate-fade-in">
            {!seasonId && <div style={{ marginBottom: '2rem' }}>
                <Helmet>
                    <title>Equipos Liga BCL | Fútbol 7 Badajoz</title>
                    <meta name="description" content="Lista completa de los equipos que forman parte de la Liga BCL en Badajoz. Conoce sus plantillas, escudos e historia en la competición." />
                    <meta name="keywords" content="equipos futbol 7 badajoz, clubes badajoz, plantilla futbol amateur, badajoz champions league" />
                </Helmet>
                <h1 className="title-gradient" style={{ fontSize: '2.5rem' }}>{t('home.teams.title', 'Nuestros Equipos')}</h1>
            </div>}

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: '2rem'
            }}>
                {teams.map((team) => (
                    <Link to={getTeamPathById(team.id_equipo, seasonId)} key={seasonId ? `${team.id_equipo_temporada}-${team.id_equipo}` : team.id_equipo} className="card" style={{
                        textAlign: 'center',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '1rem',
                        borderTop: `4px solid ${team.color_principal || 'var(--primary)'}`,
                        textDecoration: 'none',
                        color: 'inherit'
                    }}>
                        <div style={{
                            width: '100px',
                            height: '100px',
                            background: 'rgba(255,255,255,0.05)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '1rem'
                        }}>
                            {team.escudo_url ? (
                                <img src={team.escudo_url} alt={team.nombre} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            ) : (
                                <span style={{ fontSize: '2rem', fontWeight: 'bold' }}>{team.nombre.substring(0, 2)}</span>
                            )}
                        </div>

                        <h3 style={{ fontSize: '1.5rem' }}>{team.nombre}</h3>

                        {team.instagram_url && (
                            <a href={team.instagram_url} target="_blank" rel="noopener noreferrer"
                                className="btn"
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                    marginTop: 'auto',
                                    background: 'linear-gradient(45deg, #f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)',
                                    color: 'white',
                                    padding: '0.5rem 1rem',
                                    fontSize: '0.9rem'
                                }}>
                                <Instagram size={16} /> {t('home.teams.follow', 'Seguir')}
                            </a>
                        )}
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Teams;
