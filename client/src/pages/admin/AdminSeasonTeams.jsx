import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Plus, Trash, Users, Shield, Trophy, Search, Check } from 'lucide-react';
import adminService from '../../services/adminService';
import AdminSubnav from '../../components/AdminSubnav';

const normalizeText = (value) => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const AdminSeasonTeams = () => {
    const { id } = useParams();
    const [seasonTeams, setSeasonTeams] = useState([]);
    const [allTeams, setAllTeams] = useState([]);
    const [selectedTeam, setSelectedTeam] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchData = () => {
        setLoading(true);
        adminService.getSeasonTeams(id)
            .then((seasonData) => {
                setSeasonTeams(Array.isArray(seasonData) ? seasonData : []);
                return adminService.getTeams();
            })
            .then((teamsData) => {
                setAllTeams(Array.isArray(teamsData) ? teamsData : []);
                setLoading(false);
            })
            .catch((error) => {
                console.error(error);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    const availableTeams = allTeams.filter((team) => !seasonTeams.find((seasonTeam) => seasonTeam.id_equipo === team.id_equipo));
    const filteredTeams = availableTeams.filter((team) => normalizeText(team.nombre).includes(normalizeText(searchTerm)));
    const selectedTeamData = availableTeams.find((team) => String(team.id_equipo) === String(selectedTeam));

    const handleAddTeam = () => {
        if (!selectedTeam) return;

        adminService.addTeamToSeason({ id_temporada: id, id_equipo: selectedTeam })
            .then((data) => {
                if (data.error) {
                    alert(data.error);
                    return;
                }
                setSelectedTeam('');
                setSearchTerm('');
                fetchData();
            })
            .catch((error) => console.error(error));
    };

    const handleRemoveTeam = (idEquipoTemporada) => {
        if (!window.confirm('¿Seguro que quieres quitar este equipo de la temporada?')) return;

        adminService.removeTeamFromSeason(idEquipoTemporada)
            .then(() => fetchData())
            .catch((error) => console.error(error));
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '2rem' }}>
            <Link to="/admin/seasons" style={{ display: 'block', marginBottom: '1.5rem', color: 'var(--text-muted)' }}>&larr; Volver a temporadas</Link>
            <h1 className="title-gradient" style={{ marginBottom: '1.5rem' }}>Equipos de la temporada</h1>

            <AdminSubnav items={[
                { path: `/admin/season/${id}/teams`, label: 'Equipos', icon: <Shield size={16} /> },
                { path: `/admin/season/${id}/competition`, label: 'Competicion', icon: <Trophy size={16} /> }
            ]} />

            {loading ? (
                <div className="card">Cargando equipos...</div>
            ) : (
                <div className="admin-season-grid">
                    <div className="card">
                        <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Shield color="var(--primary)" /> Equipos inscritos
                        </h2>

                        {seasonTeams.length === 0 ? (
                            <p className="text-muted">No hay equipos asignados a esta temporada.</p>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                                {seasonTeams.map((team) => (
                                    <div key={team.id_equipo_temporada} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '10px', borderTop: `3px solid ${team.color_principal || 'var(--primary)'}`, position: 'relative' }}>
                                        <button onClick={() => handleRemoveTeam(team.id_equipo_temporada)} style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', background: 'transparent', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}>
                                            <Trash size={16} />
                                        </button>
                                        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                                            <img src={team.escudo_url} width="52" height="52" alt={team.nombre} style={{ objectFit: 'contain' }} />
                                            <h3 style={{ margin: '0.75rem 0 0.25rem 0' }}>{team.nombre}</h3>
                                        </div>
                                        <Link to={`/admin/season/${id}/team/${team.id_equipo_temporada}`} className="btn" style={{ width: '100%', justifyContent: 'center', background: 'var(--bg-surface)' }}>
                                            <Users size={16} /> Gestionar plantilla
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="card" style={{ height: 'fit-content' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Anadir equipo</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1rem', lineHeight: 1.6 }}>
                            Busca por nombre y selecciona el equipo desde la lista. Es mucho mas rapido que recorrer un desplegable largo.
                        </p>
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            <div style={{ position: 'relative' }}>
                                <Search size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input
                                    className="input-dark"
                                    style={{ paddingLeft: '2.6rem' }}
                                    type="text"
                                    placeholder="Buscar equipo..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                                <span>{filteredTeams.length} equipos encontrados</span>
                                {selectedTeamData && <span style={{ color: 'var(--primary)' }}>Seleccionado: {selectedTeamData.nombre}</span>}
                            </div>

                            <div className="team-picker-list">
                                {filteredTeams.length === 0 ? (
                                    <div className="team-picker-empty">No hay equipos que coincidan con la busqueda.</div>
                                ) : (
                                    filteredTeams.map((team) => {
                                        const isSelected = String(team.id_equipo) === String(selectedTeam);
                                        return (
                                            <button
                                                key={team.id_equipo}
                                                type="button"
                                                className={`team-picker-item ${isSelected ? 'selected' : ''}`}
                                                onClick={() => setSelectedTeam(team.id_equipo)}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                                                    <img src={team.escudo_url} width="34" height="34" alt={team.nombre} style={{ objectFit: 'contain', flexShrink: 0 }} />
                                                    <span style={{ fontWeight: 600, textAlign: 'left' }}>{team.nombre}</span>
                                                </div>
                                                {isSelected && <Check size={16} style={{ color: '#000', flexShrink: 0 }} />}
                                            </button>
                                        );
                                    })
                                )}
                            </div>

                            <button className="btn btn-primary" onClick={handleAddTeam} disabled={!selectedTeam}>
                                <Plus size={18} /> Anadir a temporada
                            </button>
                            <Link to="/admin/teams" className="btn" style={{ justifyContent: 'center', background: 'transparent', border: '1px solid var(--border)' }}>
                                Ir a equipos globales
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .admin-season-grid {
                    display: grid;
                    grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr);
                    gap: 2rem;
                }
                .input-dark {
                    padding: 0.75rem;
                    border-radius: 8px;
                    border: 1px solid var(--border);
                    background: rgba(0,0,0,0.3);
                    color: white;
                    outline: none;
                    width: 100%;
                }
                .team-picker-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.6rem;
                    max-height: 360px;
                    overflow-y: auto;
                    padding-right: 0.25rem;
                }
                .team-picker-item {
                    width: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 0.75rem;
                    padding: 0.8rem 0.9rem;
                    border-radius: 10px;
                    border: 1px solid var(--border);
                    background: rgba(255,255,255,0.04);
                    color: white;
                    cursor: pointer;
                    transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
                }
                .team-picker-item:hover {
                    border-color: var(--primary);
                    background: rgba(255,255,255,0.07);
                    transform: translateY(-1px);
                }
                .team-picker-item.selected {
                    background: linear-gradient(135deg, rgba(212,175,55,0.95), rgba(255,214,74,0.88));
                    border-color: rgba(255,214,74,0.95);
                    color: #111;
                }
                .team-picker-empty {
                    padding: 1rem;
                    border-radius: 10px;
                    border: 1px dashed var(--border);
                    color: var(--text-muted);
                    text-align: center;
                    background: rgba(255,255,255,0.02);
                }
                @media (max-width: 960px) {
                    .admin-season-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </div>
    );
};

export default AdminSeasonTeams;
