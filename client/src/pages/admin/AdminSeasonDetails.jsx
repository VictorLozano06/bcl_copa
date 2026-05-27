import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, Trash, ArrowLeft, Users, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AdminCompetitionManager from './AdminCompetitionManager';
import adminService from '../../services/adminService';

const AdminSeasonDetails = () => {
    const { t } = useTranslation();
    const { id } = useParams();
    const [seasonTeams, setSeasonTeams] = useState([]);
    const [allTeams, setAllTeams] = useState([]);
    const [selectedTeam, setSelectedTeam] = useState('');
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('teams');

    const fetchData = () => {
        setLoading(true);
        // Fetch teams in season
        adminService.getSeasonTeams(id)
            .then(data => {
                setSeasonTeams(Array.isArray(data) ? data : []);
                // Fetch all global teams to populate selector
                return adminService.getTeams();
            })
            .then(data => {
                setAllTeams(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    const handleAddTeam = () => {
        if (!selectedTeam) return;

        adminService.addTeamToSeason({
            id_temporada: id,
            id_equipo: selectedTeam
        })
            .then(data => {
                if (data.error) {
                    alert(data.error);
                } else {
                    fetchData();
                    setSelectedTeam('');
                }
            })
            .catch(err => console.error(err));
    };

    const handleRemoveTeam = (id_et) => {
        if (!window.confirm(t('admin.season_details.teams_list.confirm_remove'))) return;
        adminService.removeTeamFromSeason(id_et)
            .then(() => fetchData())
            .catch(err => console.error(err));
    };

    // Filter available teams (not already in season)
    const availableTeams = allTeams.filter(tData => !seasonTeams.find(st => st.id_equipo === tData.id_equipo));

    return (
        <div className="container animate-fade-in" style={{ padding: '2rem' }}>
            <Link to="/admin/seasons" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', color: 'var(--text-muted)' }}>
                <ArrowLeft size={18} /> {t('admin.season_details.back')}
            </Link>

            <h1 className="title-gradient" style={{ marginBottom: '2rem' }}>{t('admin.season_details.title')}</h1>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)' }}>
                <button
                    onClick={() => setActiveTab('teams')}
                    style={{
                        padding: '1rem 2rem',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: activeTab === 'teams' ? '2px solid var(--primary)' : '2px solid transparent',
                        color: activeTab === 'teams' ? 'var(--primary)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        fontSize: '1.1rem'
                    }}
                >
                    {t('admin.season_details.tabs.teams')}
                </button>
                <button
                    onClick={() => setActiveTab('competition')}
                    style={{
                        padding: '1rem 2rem',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: activeTab === 'competition' ? '2px solid var(--primary)' : '2px solid transparent',
                        color: activeTab === 'competition' ? 'var(--primary)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        fontSize: '1.1rem'
                    }}
                >
                    {t('admin.season_details.tabs.competition')}
                </button>
            </div>

            {activeTab === 'teams' ? (
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                    {/* Team List */}
                    <div className="card">
                        <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Shield color="var(--primary)" /> {t('admin.season_details.teams_list.title')}
                        </h2>

                        {seasonTeams.length === 0 ? <p className="text-muted">{t('admin.season_details.teams_list.empty')}</p> : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                                {seasonTeams.map(st => (
                                    <div key={st.id_equipo_temporada} style={{
                                        background: 'rgba(255,255,255,0.05)',
                                        padding: '1rem',
                                        borderRadius: '8px',
                                        position: 'relative',
                                        borderTop: `3px solid ${st.color_principal}`
                                    }}>
                                        <button
                                            onClick={() => handleRemoveTeam(st.id_equipo_temporada)}
                                            style={{
                                                position: 'absolute', top: '5px', right: '5px',
                                                background: 'transparent', border: 'none', color: 'var(--accent)', cursor: 'pointer'
                                            }}
                                        >
                                            <Trash size={16} />
                                        </button>

                                        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                                            <img src={st.escudo_url} width="48" height="48" style={{ objectFit: 'contain' }} alt={st.nombre} />
                                            <h3 style={{ fontSize: '1.1rem', margin: '0.5rem 0' }}>{st.nombre}</h3>
                                        </div>

                                        <Link to={`/admin/season/${id}/team/${st.id_equipo_temporada}`} className="btn" style={{ width: '100%', justifyContent: 'center', fontSize: '0.9rem', background: 'var(--bg-surface)' }}>
                                            <Users size={16} /> {t('admin.season_details.teams_list.manage_squad')}
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Add Team Panel */}
                    <div className="card" style={{ height: 'fit-content' }}>
                        <h3 style={{ marginBottom: '1rem' }}>{t('admin.season_details.add_team.title')}</h3>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            {t('admin.season_details.add_team.desc')}
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <select
                                className="input-dark"
                                value={selectedTeam}
                                onChange={(e) => setSelectedTeam(e.target.value)}
                            >
                                <option value="">{t('admin.season_details.add_team.selector_placeholder')}</option>
                                {availableTeams.map(at => (
                                    <option key={at.id_equipo} value={at.id_equipo}>{at.nombre}</option>
                                ))}
                            </select>
                            <button className="btn btn-primary" onClick={handleAddTeam} disabled={!selectedTeam}>
                                <Plus size={18} /> {t('admin.season_details.add_team.submit')}
                            </button>
                        </div>

                        <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
                            <h4 style={{ marginBottom: '0.5rem' }}>{t('admin.season_details.add_team.not_exists')}</h4>
                            <Link to="/admin/teams" className="btn" style={{ background: 'transparent', border: '1px solid var(--border)', width: '100%', justifyContent: 'center' }}>
                                {t('admin.season_details.add_team.create_new')}
                            </Link>
                        </div>
                    </div>
                </div>
            ) : (
                <AdminCompetitionManager seasonId={id} />
            )}

            <style>{`
                .input-dark {
                    padding: 0.75rem;
                    border-radius: 8px;
                    border: 1px solid var(--border);
                    background: rgba(0,0,0,0.3);
                    color: white;
                    outline: none;
                    width: 100%;
                }
            `}</style>
        </div>
    );
};

export default AdminSeasonDetails;
