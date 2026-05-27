import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Clock } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import seasonService from '../services/seasonService';

const Seasons = () => {
    const { t } = useTranslation();
    const [seasons, setSeasons] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        seasonService.getAll()
            .then(data => setSeasons(data))
            .catch(err => console.error(err));
    }, []);

    return (
        <div className="container animate-fade-in">
            <Helmet>
                <title>{t('seasons.title', 'Temporadas')} | Liga BCL de Fútbol 7 en Badajoz</title>
                <meta name="description" content="Explora el historial completo de temporadas de la Liga BCL de fútbol 7 en Badajoz. Clasificaciones, calendario, equipos, goleadores y resultados de cada edición." />
                <link rel="canonical" href="https://www.badajozchampionsleague.com/seasons" />
                <meta property="og:title" content={`${t('seasons.title', 'Temporadas')} | Liga BCL`} />
                <meta property="og:description" content="Historial completo de temporadas de la Liga BCL de fútbol 7 en Badajoz." />
                <meta property="og:type" content="website" />
            </Helmet>
            <div style={{ marginBottom: '2rem' }}>
                <h1 className="title-gradient" style={{ fontSize: '2.5rem' }}>{t('seasons.title', 'Temporadas')}</h1>
                <p style={{ color: 'var(--text-muted)' }}>
                    Historial completo del campeonato con acceso a clasificación, partidos, equipos y goleadores por temporada.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
                {seasons.map(season => (
                    <div key={season.id_temporada} className="card" style={{
                        position: 'relative',
                        overflow: 'hidden',
                        cursor: 'pointer'
                    }} onClick={() => navigate(`/season/${season.id_temporada}`)}>

                        <div style={{
                            position: 'absolute',
                            top: '-20px',
                            right: '-20px',
                            fontSize: '6rem',
                            color: 'rgba(255,255,255,0.03)',
                            fontWeight: '900'
                        }}>
                            {season.ano_inicio}
                        </div>

                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{season.nombre}</h3>
                        <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                            <span>{season.ano_inicio} - {season.ano_fin}</span>
                        </div>

                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '20px',
                            background: season.estado === 'activa' ? 'rgba(52, 211, 153, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                            color: season.estado === 'activa' ? '#34d399' : 'var(--text-muted)',
                            fontSize: '0.85rem'
                        }}>
                            {season.estado === 'activa' ? <Clock size={14} /> : <CheckCircle size={14} />}
                            {season.estado === 'activa' ? t('seasons.status_active').toUpperCase() : t('seasons.status_finished').toUpperCase()}
                        </div>

                        <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '1rem' }}>
                            <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{t('seasons.view_details')} &rarr;</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Seasons;
