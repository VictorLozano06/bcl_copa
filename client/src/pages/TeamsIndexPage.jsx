import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Shield, Trophy } from 'lucide-react';
import teamService from '../services/teamService';
import { getTeamPath } from '../utils/slugify';

const TeamsIndexPage = () => {
    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        teamService.getAll()
            .then((data) => {
                setTeams(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch((error) => {
                console.error(error);
                setLoading(false);
            });
    }, []);

    return (
        <div className="container animate-fade-in" style={{ paddingBottom: '4rem' }}>
            <Helmet>
                <title>Equipos de la Liga BCL | Clubes de Futbol 7 en Badajoz</title>
                <meta
                    name="description"
                    content="Descubre todos los equipos de la Liga BCL de Badajoz. Consulta los clubes que participan en la competicion de futbol 7 y entra en cada ficha oficial."
                />
                <link rel="canonical" href="https://www.badajozchampionsleague.com/equipos" />
                <meta property="og:title" content="Equipos de la Liga BCL | Clubes de Futbol 7 en Badajoz" />
                <meta property="og:description" content="Listado oficial de equipos y clubes de la Liga BCL de futbol 7 en Badajoz." />
            </Helmet>

            <section className="card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(212,175,55,0.12), rgba(255,255,255,0.02))' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.78rem', marginBottom: '1rem' }}>
                    <Shield size={14} /> Clubes indexados
                </span>
                <h1 className="title-gradient" style={{ fontSize: 'clamp(2.4rem, 4vw, 3.5rem)', marginBottom: '1rem' }}>
                    Equipos de la Liga BCL
                </h1>
                <p style={{ color: 'var(--text-muted)', maxWidth: '780px', lineHeight: 1.7 }}>
                    Este indice reune los equipos y clubes que han competido en la Liga BCL, una competicion y campeonato de futbol 7 en Badajoz.
                    Cada ficha enlaza a la pagina oficial del equipo para facilitar busquedas por nombre y mejorar la navegacion entre temporadas.
                </p>
            </section>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Cargando equipos...</div>
            ) : (
                <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                    {teams.map((team) => (
                        <Link
                            key={team.id_equipo}
                            to={getTeamPath(team.nombre)}
                            className="card"
                            style={{
                                textDecoration: 'none',
                                color: 'inherit',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '1rem',
                                minHeight: '220px',
                                background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.015))'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                                <div style={{ width: 64, height: 64, borderRadius: 18, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                                    {team.escudo_url ? (
                                        <img src={team.escudo_url} alt={team.nombre} style={{ width: '80%', height: '80%', objectFit: 'contain' }} />
                                    ) : (
                                        <Shield size={28} color="var(--primary)" />
                                    )}
                                </div>
                                <ArrowUpRight size={18} color="var(--primary)" />
                            </div>
                            <div style={{ marginTop: 'auto' }}>
                                <h2 style={{ fontSize: '1.15rem', lineHeight: 1.2, marginBottom: '0.5rem' }}>{team.nombre}</h2>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.5 }}>
                                    Ficha oficial del club en la Liga BCL de futbol 7 en Badajoz.
                                </p>
                            </div>
                        </Link>
                    ))}
                </section>
            )}

            {!loading && teams.length > 0 && (
                <section className="card" style={{ marginTop: '2rem', borderColor: 'rgba(212,175,55,0.25)' }}>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
                        <Trophy size={18} color="var(--primary)" /> Liga, campeonato y torneo de futbol 7 en Badajoz
                    </h2>
                    <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
                        Si buscas equipos de futbol 7 en Badajoz, clubes de la Liga BCL o participantes del campeonato amateur de la ciudad,
                        este indice funciona como puerta de entrada a todas las fichas publicas del torneo.
                    </p>
                </section>
            )}
        </div>
    );
};

export default TeamsIndexPage;
