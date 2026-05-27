import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Trash, Plus, Save, ChevronDown, ChevronRight, Search, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import adminService from '../../services/adminService';

const normalizeText = (value) => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const MatchTeamPicker = ({ label, value, searchValue, onSearchChange, onSelect, teams, placeholder }) => {
    const filteredTeams = teams
        .filter((team) => normalizeText(team.nombre).includes(normalizeText(searchValue)))
        .slice(0, 6);

    return (
        <div style={{ flex: '1 1 260px', minWidth: '240px' }}>
            <label style={{ fontSize: '0.7rem', display: 'block', marginBottom: '0.3rem', color: 'var(--primary)' }}>{label}</label>
            <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                    type="text"
                    className="input-dark"
                    style={{ paddingLeft: '2.3rem' }}
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={placeholder}
                />
            </div>
            <div className="match-team-picker-list">
                {filteredTeams.length === 0 ? (
                    <div className="match-team-picker-empty">No hay equipos que coincidan.</div>
                ) : (
                    filteredTeams.map((team) => {
                        const isSelected = String(value) === String(team.id_equipo_temporada);
                        return (
                            <button
                                key={team.id_equipo_temporada}
                                type="button"
                                className={`match-team-picker-item ${isSelected ? 'selected' : ''}`}
                                onClick={() => onSelect(team)}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                                    <img src={team.escudo_url} width="28" height="28" alt={team.nombre} style={{ objectFit: 'contain', flexShrink: 0 }} />
                                    <span style={{ fontWeight: 600, textAlign: 'left' }}>{team.nombre}</span>
                                </div>
                                {isSelected && <Check size={15} style={{ color: '#000', flexShrink: 0 }} />}
                            </button>
                        );
                    })
                )}
            </div>
        </div>
    );
};

const AdminCompetitionManager = ({ seasonId }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [phases, setPhases] = useState([]);
    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(false);

    // UI State
    const [expandedPhase, setExpandedPhase] = useState(null);
    const [expandedChild, setExpandedChild] = useState(null); // Jornada or Ronda

    // UI State for Match Creation
    const [addingMatchTo, setAddingMatchTo] = useState(null); // { phaseId, childId, type }
    const [matchDraft, setMatchDraft] = useState({ local: '', visit: '', fecha: '', hora: '', lugar: '' });
    const [matchTeamSearch, setMatchTeamSearch] = useState({ local: '', visit: '' });

    const fetchAll = () => {
        setLoading(true);
        Promise.all([
            adminService.getPhases(seasonId),
            adminService.getSeasonTeams(seasonId)
        ]).then(([phasesData, teamsData]) => {
            setPhases(phasesData);
            setTeams(teamsData);
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        });
    };

    useEffect(() => {
        fetchAll();
    }, [seasonId]);

    const resetMatchForm = () => {
        setAddingMatchTo(null);
        setMatchDraft({ local: '', visit: '', fecha: '', hora: '', lugar: '' });
        setMatchTeamSearch({ local: '', visit: '' });
    };

    const handleTeamSearchChange = (field, value) => {
        setMatchTeamSearch((prev) => ({ ...prev, [field]: value }));
        setMatchDraft((prev) => ({ ...prev, [field]: '' }));
    };

    const handleTeamSelect = (field, team) => {
        setMatchDraft((prev) => ({ ...prev, [field]: team.id_equipo_temporada }));
        setMatchTeamSearch((prev) => ({ ...prev, [field]: team.nombre }));
    };

    const handleCreatePhase = (tipo) => {
        const nombre = prompt(t('admin.competition_manager.phase.prompt_name'), tipo === 'liga' ? t('admin.competition_manager.phase.prompt_default_league') : t('admin.competition_manager.phase.prompt_default_playoff'));
        if (!nombre) return;

        adminService.createPhase({ id_temporada: seasonId, nombre, tipo })
            .then(() => fetchAll())
            .catch(err => console.error(err));
    };

    const handleDeletePhase = (id) => {
        if (!window.confirm(t('admin.competition_manager.phase.confirm_delete'))) return;
        adminService.deletePhase(id)
            .then(() => fetchAll())
            .catch(err => console.error(err));
    };

    const handleAddJornada = () => {
        const numero = prompt(t('admin.competition_manager.child.prompt_jornada_num'));
        if (!numero) return;
        adminService.addJornada({ numero, id_temporada: seasonId })
            .then(() => fetchAll())
            .catch(err => console.error(err));
    };

    const handleAddRonda = (phaseId) => {
        const nombre = prompt(t('admin.competition_manager.child.prompt_ronda_name'));
        if (!nombre) return;
        adminService.addRonda({ nombre, id_fase: phaseId, orden: 0, type: 'ronda' })
            .then(() => fetchAll())
            .catch(err => console.error(err));
    };

    const submitMatch = (e) => {
        e.preventDefault();
        if (!matchDraft.local || !matchDraft.visit) return alert(t('admin.competition_manager.match.form.error_teams'));
        if (matchDraft.local === matchDraft.visit) return alert(t('admin.competition_manager.match.form.error_same_team'));

        adminService.createMatchManual({
            id_temporada: seasonId,
            id_fase: addingMatchTo.phaseId,
            local: matchDraft.local,
            visit: matchDraft.visit,
            fecha: matchDraft.fecha,
            hora: matchDraft.hora,
            campo: matchDraft.lugar,
            [addingMatchTo.type === 'liga' ? 'id_jornada' : 'id_ronda']: addingMatchTo.childId
        })
            .then(data => {
                if (data.error) {
                    alert('Error: ' + data.error);
                } else {
                    resetMatchForm();
                    fetchAll();
                }
            })
            .catch(err => alert(`Error: ${err.message || 'No se pudo crear el partido'}`));
    };

    const handleDeleteMatch = (matchId) => {
        if (!window.confirm(t('admin.competition_manager.match.confirm_delete'))) return;
        adminService.deleteMatch(matchId)
            .then(data => {
                if (data.error) alert(data.error);
                fetchAll();
            })
            .catch(err => console.error(err));
    };

    const handleDeleteJornada = (id) => {
        if (!window.confirm(t('admin.competition_manager.child.confirm_delete_jornada'))) return;
        adminService.deleteJornada(id)
            .then(() => fetchAll())
            .catch(err => console.error(err));
    };

    const handleDeleteRonda = (id) => {
        if (!window.confirm(t('admin.competition_manager.child.confirm_delete_ronda'))) return;
        adminService.deleteRonda(id)
            .then(() => fetchAll())
            .catch(err => console.error(err));
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2>{t('admin.competition_manager.title')}</h2>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-primary" onClick={() => handleCreatePhase('liga')}>{t('admin.competition_manager.btn_add_league')}</button>
                        <button className="btn" style={{ background: 'var(--accent)' }} onClick={() => handleCreatePhase('eliminatoria')}>{t('admin.competition_manager.btn_add_playoff')}</button>
                    </div>
                </div>
            </div>

            {loading && <div style={{ textAlign: 'center', padding: '2rem' }} className="animate-pulse">{t('admin.competition_manager.loading')}</div>}
            {phases.length === 0 && !loading && <p className="text-muted" style={{ textAlign: 'center' }}>{t('admin.competition_manager.empty')}</p>}

            {phases.map(p => (
                <div key={p.id_fase} className="card" style={{ borderLeft: `5px solid ${p.tipo === 'liga' ? 'var(--primary)' : 'var(--accent)'}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div onClick={() => setExpandedPhase(expandedPhase === p.id_fase ? null : p.id_fase)} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {expandedPhase === p.id_fase ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                            <h3 style={{ margin: 0 }}>{p.nombre}</h3>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {p.tipo === 'liga' ? (
                                <button className="btn" style={{ background: 'var(--bg-surface)', fontSize: '0.85rem' }} onClick={handleAddJornada}>{t('admin.competition_manager.phase.add_jornada')}</button>
                            ) : (
                                <button className="btn" style={{ background: 'var(--bg-surface)', fontSize: '0.85rem' }} onClick={() => handleAddRonda(p.id_fase)}>{t('admin.competition_manager.phase.add_ronda')}</button>
                            )}
                            <button className="btn" style={{ background: 'rgba(255,0,0,0.1)', color: 'var(--accent)' }} onClick={() => handleDeletePhase(p.id_fase)}><Trash size={16} /></button>
                        </div>
                    </div>

                    {expandedPhase === p.id_fase && (
                        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', paddingLeft: '1.5rem', borderLeft: '1px solid var(--border)' }}>
                            {(!p.children || p.children.length === 0) && <p className="text-muted" style={{ fontSize: '0.9rem' }}>{p.tipo === 'liga' ? t('admin.competition_manager.phase.no_children_liga') : t('admin.competition_manager.phase.no_children_eliminatoria')}</p>}

                            {p.children?.map(child => {
                                const childId = p.tipo === 'liga' ? child.id_jornada : child.id_ronda;
                                const childName = p.tipo === 'liga' ? `${t('admin.competition_manager.child.jornada')} ${child.numero}` : child.nombre;

                                return (
                                    <div key={childId} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '8px', overflow: 'hidden' }}>
                                        <div style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.05)' }}>
                                            <div onClick={() => setExpandedChild(expandedChild === childId ? null : childId)} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                {expandedChild === childId ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                                <strong>{childName}</strong>
                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({child.matches?.length || 0} {t('admin.competition_manager.child.matches_count')})</span>
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button
                                                    className="btn btn-primary"
                                                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                                                    onClick={() => {
                                                        setAddingMatchTo({ phaseId: p.id_fase, childId, type: p.tipo });
                                                        setMatchDraft({ local: '', visit: '', fecha: '', hora: '', lugar: '' });
                                                        setMatchTeamSearch({ local: '', visit: '' });
                                                        setExpandedChild(childId);
                                                    }}
                                                >
                                                    {t('admin.competition_manager.child.add_match')}
                                                </button>
                                                <button
                                                    className="btn"
                                                    style={{ background: 'transparent', color: 'var(--accent)', padding: '0.25rem' }}
                                                    onClick={() => p.tipo === 'liga' ? handleDeleteJornada(childId) : handleDeleteRonda(childId)}
                                                >
                                                    <Trash size={14} />
                                                </button>
                                            </div>
                                        </div>

                                        {expandedChild === childId && (
                                            <div style={{ padding: '1rem' }}>
                                                {/* Form matching draft */}
                                                {addingMatchTo?.childId === childId && (
                                                    <form onSubmit={submitMatch} style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-start', border: '1px solid var(--primary)' }}>
                                                        <MatchTeamPicker
                                                            label={t('admin.competition_manager.match.form.local')}
                                                            value={matchDraft.local}
                                                            searchValue={matchTeamSearch.local}
                                                            onSearchChange={(value) => handleTeamSearchChange('local', value)}
                                                            onSelect={(team) => handleTeamSelect('local', team)}
                                                            teams={teams}
                                                            placeholder={t('admin.competition_manager.match.form.selector_placeholder')}
                                                        />
                                                        <div style={{ fontSize: '1.2rem', paddingTop: '2rem', minWidth: '30px', textAlign: 'center', fontWeight: 'bold', color: 'var(--text-muted)' }}>VS</div>
                                                        <MatchTeamPicker
                                                            label={t('admin.competition_manager.match.form.visit')}
                                                            value={matchDraft.visit}
                                                            searchValue={matchTeamSearch.visit}
                                                            onSearchChange={(value) => handleTeamSearchChange('visit', value)}
                                                            onSelect={(team) => handleTeamSelect('visit', team)}
                                                            teams={teams}
                                                            placeholder={t('admin.competition_manager.match.form.selector_placeholder')}
                                                        />
                                                        <div style={{ flex: '1 1 160px' }}>
                                                            <label style={{ fontSize: '0.7rem', display: 'block', marginBottom: '0.3rem', color: 'var(--text-muted)' }}>{t('admin.competition_manager.match.form.date')}</label>
                                                            <input type="date" className="input-dark" value={matchDraft.fecha} onChange={e => setMatchDraft({ ...matchDraft, fecha: e.target.value })} />
                                                        </div>
                                                        <div style={{ flex: '1 1 110px' }}>
                                                            <label style={{ fontSize: '0.7rem', display: 'block', marginBottom: '0.3rem', color: 'var(--text-muted)' }}>{t('admin.competition_manager.match.form.time')}</label>
                                                            <input type="time" className="input-dark" value={matchDraft.hora} onChange={e => setMatchDraft({ ...matchDraft, hora: e.target.value })} />
                                                        </div>
                                                        <div style={{ flex: '1 1 180px' }}>
                                                            <label style={{ fontSize: '0.7rem', display: 'block', marginBottom: '0.3rem', color: 'var(--text-muted)' }}>{t('admin.competition_manager.match.form.location')}</label>
                                                            <input type="text" className="input-dark" value={matchDraft.lugar} onChange={e => setMatchDraft({ ...matchDraft, lugar: e.target.value })} placeholder="Ej: Campo 1" />
                                                        </div>
                                                        <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem' }}><Save size={18} /></button>
                                                        <button type="button" className="btn" style={{ padding: '0.75rem', background: 'var(--bg-card)' }} onClick={resetMatchForm}>{t('admin.competition_manager.match.form.cancel')}</button>
                                                    </form>
                                                )}

                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                                    {child.matches?.map(m => (
                                                        <div key={m.id_partido}
                                                            onClick={() => navigate(`/admin/match/${m.id_partido}`)}
                                                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer' }}
                                                            className="match-row-hover"
                                                        >
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flex: 1 }}>
                                                                <div style={{ flex: 1, textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.8rem' }}>
                                                                    <span style={{ fontWeight: '500' }}>{m.local_nombre}</span>
                                                                    <div style={{ width: '32px', height: '32px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                        <img src={m.local_escudo} width="24" height="24" alt="" style={{ objectFit: 'contain' }} />
                                                                    </div>
                                                                </div>
                                                                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 'bold' }}>VS</div>
                                                                <div style={{ flex: 1, textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '0.8rem' }}>
                                                                    <div style={{ width: '32px', height: '32px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                        <img src={m.visit_escudo} width="24" height="24" alt="" style={{ objectFit: 'contain' }} />
                                                                    </div>
                                                                    <span style={{ fontWeight: '500' }}>{m.visit_nombre}</span>
                                                                </div>
                                                            </div>
                                                            <button onClick={(e) => { e.stopPropagation(); handleDeleteMatch(m.id_partido); }} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', opacity: 0.4, transition: 'opacity 0.2s' }} onMouseEnter={e => e.currentTarget.style.opacity = 1} onMouseLeave={e => e.currentTarget.style.opacity = 0.4}>
                                                                <Trash size={16} />
                                                            </button>
                                                        </div>
                                                    ))}
                                                    {(!child.matches || child.matches.length === 0) && <p className="text-muted" style={{ fontSize: '0.85rem', margin: '1rem 0', textAlign: 'center', fontStyle: 'italic' }}>{t('admin.competition_manager.match.empty')}</p>}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            ))}
            <div className="card" style={{ marginTop: '2rem' }}>
                <h3>{t('admin.competition_manager.teams_ids.title')}</h3>
                <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>{t('admin.competition_manager.teams_ids.desc')}</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.5rem' }}>
                    {teams.map(t => (
                        <div key={t.id_equipo_temporada} style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', fontSize: '0.8rem' }}>
                            <strong>ID: {t.id_equipo_temporada}</strong> - {t.nombre}
                        </div>
                    ))}
                </div>
            </div>
            <style>{`
                .match-team-picker-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.45rem;
                    max-height: 180px;
                    overflow-y: auto;
                    margin-top: 0.55rem;
                    padding-right: 0.2rem;
                }
                .match-team-picker-item {
                    width: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 0.75rem;
                    padding: 0.65rem 0.8rem;
                    border-radius: 10px;
                    border: 1px solid var(--border);
                    background: rgba(255,255,255,0.04);
                    color: white;
                    cursor: pointer;
                    transition: border-color 0.2s ease, background 0.2s ease;
                }
                .match-team-picker-item:hover {
                    border-color: var(--primary);
                    background: rgba(255,255,255,0.08);
                }
                .match-team-picker-item.selected {
                    background: linear-gradient(135deg, rgba(212,175,55,0.95), rgba(255,214,74,0.88));
                    border-color: rgba(255,214,74,0.95);
                    color: #111;
                }
                .match-team-picker-empty {
                    padding: 0.8rem;
                    border-radius: 10px;
                    border: 1px dashed var(--border);
                    color: var(--text-muted);
                    text-align: center;
                    background: rgba(255,255,255,0.02);
                    font-size: 0.85rem;
                }
            `}</style>
        </div>
    );
};

export default AdminCompetitionManager;
