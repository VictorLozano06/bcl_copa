import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Target, UserRound } from 'lucide-react';
import playerService from '../services/playerService';
import { getPlayerPath } from '../utils/slugify';

const PlayersIndexPage = () => {
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        playerService.getAll()
            .then((data) => {
                setPlayers(Array.isArray(data) ? data : []);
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
                <title>Jugadores de la Liga BCL | Futbol 7 en Badajoz</title>
                <meta
                    name="description"
                    content="Consulta los jugadores de la Liga BCL de Badajoz. Busca futbolistas por nombre, equipo y trayectoria dentro de la competicion."
                />
                <link rel="canonical" href="https://www.badajozchampionsleague.com/jugadores" />
                <meta property="og:title" content="Jugadores de la Liga BCL | Futbol 7 en Badajoz" />
                <meta property="og:description" content="Indice publico de jugadores y futbolistas registrados en la Liga BCL de Badajoz." />
            </Helmet>

            <section className="card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(212,175,55,0.12), rgba(255,255,255,0.02))' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.78rem', marginBottom: '1rem' }}>
                    <UserRound size={14} /> Perfil de futbolistas
                </span>
                <h1 className="title-gradient" style={{ fontSize: 'clamp(2.4rem, 4vw, 3.5rem)', marginBottom: '1rem' }}>
                    Jugadores de la Liga BCL
                </h1>
                <p style={{ color: 'var(--text-muted)', maxWidth: '780px', lineHeight: 1.7 }}>
                    Este indice publico agrupa jugadores de la competicion para captar busquedas por nombre, apellidos, equipo y trayectoria.
                    Cada ficha incluye estadisticas y recorrido dentro de la Liga BCL, el torneo de futbol 7 de Badajoz.
                </p>
            </section>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Cargando jugadores...</div>
            ) : (
                <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                    {players.map((player) => (
                        <Link
                            key={player.id_jugador}
                            to={getPlayerPath(player.nombre, player.apellido)}
                            className="card"
                            style={{
                                textDecoration: 'none',
                                color: 'inherit',
                                display: 'grid',
                                gridTemplateColumns: '72px minmax(0, 1fr)',
                                gap: '1rem',
                                alignItems: 'center',
                                background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.015))'
                            }}
                        >
                            <div style={{ width: 72, height: 88, borderRadius: 22, background: 'rgba(255,255,255,0.05)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {player.foto_url ? (
                                    <img src={player.foto_url} alt={`${player.nombre} ${player.apellido || ''}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <UserRound size={32} color="var(--primary)" />
                                )}
                            </div>
                            <div style={{ minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
                                    <h2 style={{ fontSize: '1.05rem', lineHeight: 1.2, marginBottom: '0.35rem' }}>
                                        {player.nombre} {player.apellido || ''}
                                    </h2>
                                    <ArrowUpRight size={18} color="var(--primary)" />
                                </div>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.35rem' }}>
                                    {player.equipo_nombre || 'Jugador de la Liga BCL'}
                                </p>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                                    {player.temporada_nombre || 'Trayectoria registrada en la competicion'}
                                </p>
                            </div>
                        </Link>
                    ))}
                </section>
            )}

            {!loading && players.length > 0 && (
                <section className="card" style={{ marginTop: '2rem', borderColor: 'rgba(212,175,55,0.25)' }}>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
                        <Target size={18} color="var(--primary)" /> Buscar jugadores de futbol 7 en Badajoz
                    </h2>
                    <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
                        Este listado esta pensado para busquedas como nombres de jugadores, futbolistas de la Liga BCL,
                        goleadores del torneo o jugadores de futbol 7 en Badajoz.
                    </p>
                </section>
            )}
        </div>
    );
};

export default PlayersIndexPage;
