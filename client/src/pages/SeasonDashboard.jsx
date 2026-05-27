import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import { Trophy, Calendar, Users, Activity } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Standings from './Standings';
import Matches from './Matches';
import Teams from './Teams';
import SeasonScorers from './SeasonScorers';
import Bracket from '../components/Bracket';
import SponsorAds from '../components/SponsorAds';

const SeasonDashboard = () => {
    const { t } = useTranslation();
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const initialTab = searchParams.get('tab') || 'standings';
    const [activeTab, setActiveTab] = useState(initialTab);

    // Sync state if URL changes (e.g. back button)
    useEffect(() => {
        const tab = searchParams.get('tab') || 'standings';
        setActiveTab(tab);
    }, [location.search]);

    const handleTabChange = (tabId) => {
        setActiveTab(tabId);
        navigate(`/season/${id}?tab=${tabId}`, { replace: true });
    };

    return (
        <div className="container animate-fade-in">
            <Helmet>
                <title>{t('season_dashboard.title', 'Dashboard de Temporada')} | Liga BCL Badajoz</title>
                <meta name="description" content={`Clasificacion, calendario, equipos y goleadores de la temporada activa en la Liga BCL de Futbol 7 en Badajoz.`} />
                <link rel="canonical" href={`https://www.badajozchampionsleague.com/season/${id}`} />
                <meta property="og:title" content={`${t('season_dashboard.title', 'Dashboard de Temporada')} | Liga BCL`} />
                <meta property="og:description" content="Clasificacion, calendario y estadisticas de la temporada en la Liga BCL." />
                <meta property="og:type" content="website" />
            </Helmet>
            <div className="dashboard-header" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <h1 className="title-gradient" style={{ fontSize: '2.5rem', margin: 0 }}>{t('season_dashboard.title', 'Dashboard de Temporada')}</h1>
                <Link to="/seasons" className="btn" style={{ background: 'rgba(255,255,255,0.1)' }}>{t('season_dashboard.change_season', 'Cambiar Temporada')}</Link>
            </div>

            <div style={{
                display: 'flex',
                gap: '1rem',
                marginBottom: '2rem',
                borderBottom: '1px solid var(--border)',
                overflowX: 'auto'
            }}>
                {[
                    { id: 'standings', label: t('season_dashboard.tabs.standings', 'Clasificacion'), icon: <Activity size={18} /> },
                    { id: 'bracket', label: t('season_dashboard.tabs.bracket', 'Eliminatorias'), icon: <Trophy size={18} /> },
                    { id: 'matches', label: t('season_dashboard.tabs.matches', 'Partidos'), icon: <Calendar size={18} /> },
                    { id: 'teams', label: t('season_dashboard.tabs.teams', 'Equipos'), icon: <Users size={18} /> },
                    { id: 'scorers', label: t('season_dashboard.tabs.scorers', 'Goleadores'), icon: <Trophy size={18} /> }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => handleTabChange(tab.id)}
                        style={{
                            background: 'none',
                            border: 'none',
                            borderBottom: activeTab === tab.id ? '2px solid var(--primary)' : '2px solid transparent',
                            color: activeTab === tab.id ? 'white' : 'var(--text-muted)',
                            padding: '1rem',
                            cursor: 'pointer',
                            display: 'flex',
                            gap: '0.5rem',
                            alignItems: 'center',
                            fontWeight: activeTab === tab.id ? 'bold' : 'normal',
                            fontSize: '1rem'
                        }}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            <div className="dashboard-content">
                <div className={`tab-container ${activeTab === 'standings' ? 'grid-layout' : ''}`}>
                    <div className="main-content-area">
                        {activeTab === 'standings' && <Standings seasonId={id} />}
                        {activeTab === 'bracket' && <Bracket seasonId={id} />}
                        {activeTab === 'matches' && <Matches seasonId={id} />}
                        {activeTab === 'teams' && <Teams seasonId={id} />}
                        {activeTab === 'scorers' && <SeasonScorers seasonId={id} />}
                    </div>

                    {activeTab === 'standings' && (
                        <div className="sidebar-area hide-on-mobile">
                            <SponsorAds location="sidebar" />
                        </div>
                    )}
                </div>

                <style>{`
                    .dashboard-content {
                        position: relative;
                        width: 100%;
                    }
                    .tab-container {
                        display: block;
                        width: 100%;
                    }
                    .grid-layout {
                        display: grid;
                        grid-template-columns: 1fr 300px;
                        gap: 2rem;
                        align-items: start;
                    }
                    .main-content-area {
                        min-width: 0;
                        width: 100%;
                    }
                    .sidebar-area {
                        position: sticky;
                        top: 100px;
                    }
                    @media (max-width: 1024px) {
                        .grid-layout {
                            grid-template-columns: 1fr;
                            display: block;
                        }
                        .sidebar-area {
                            display: none;
                        }
                    }
                `}</style>
            </div>
        </div>
    );
};

export default SeasonDashboard;
