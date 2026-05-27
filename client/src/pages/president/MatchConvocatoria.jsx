import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Check, X, AlertCircle, Save, ArrowLeft, UserCheck, UserMinus, HelpCircle } from 'lucide-react';
import apiClient from '../../services/apiClient';

const MatchConvocatoria = () => {
    const { id: id_partido } = useParams();
    const navigate = useNavigate();
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        fetchData();
    }, [id_partido]);

    const fetchData = () => {
        setLoading(true);
        apiClient.get(`/president/manage_convocatoria.php?id_partido=${id_partido}`)
            .then(data => {
                setPlayers(data || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    const handleStatusChange = (jetId, newEstado) => {
        setPlayers(prev => prev.map(p => 
            p.id_jugador_equipo_temporada === jetId 
            ? { ...p, convocatoria_estado: newEstado } 
            : p
        ));
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage(null);
        try {
            const payload = {
                id_partido,
                players: players.map(p => ({
                    id_jugador_equipo_temporada: p.id_jugador_equipo_temporada,
                    estado: p.convocatoria_estado
                }))
            };

            await apiClient.post('/president/manage_convocatoria.php', payload);
            setMessage({ type: 'success', text: 'Convocatoria guardada correctamente' });
            setTimeout(() => setMessage(null), 3000);
        } catch (err) {
            setMessage({ type: 'error', text: 'Error al guardar la convocatoria' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Cargando datos del partido...</div>;

    const convokedCount = players.filter(p => p.convocatoria_estado === 'convocado').length;

    return (
        <div className="container animate-fade-in">
            <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <button onClick={() => navigate(-1)} style={{ 
                        background: 'none', 
                        border: 'none', 
                        color: 'var(--text-muted)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.5rem', 
                        cursor: 'pointer',
                        padding: 0,
                        marginBottom: '0.5rem'
                    }}>
                        <ArrowLeft size={16} /> Volver
                    </button>
                    <h1 className="title-gradient" style={{ fontSize: '2rem', margin: 0 }}>Gestionar Convocatoria</h1>
                </div>

                <button 
                    onClick={handleSave} 
                    disabled={saving}
                    className="btn btn-primary"
                    style={{ gap: '0.75rem' }}
                >
                    <Save size={18} />
                    {saving ? 'Guardando...' : 'Guardar Cambios'}
                </button>
            </div>

            {message && (
                <div style={{ 
                    padding: '1rem', 
                    borderRadius: '8px', 
                    marginBottom: '1.5rem',
                    background: message.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: message.type === 'success' ? '#4ade80' : '#f87171',
                    border: `1px solid ${message.type === 'success' ? '#22c55e' : '#ef4444'}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                }}>
                    {message.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
                    {message.text}
                </div>
            )}

            <div className="card" style={{ marginBottom: '2rem', background: 'rgba(212, 175, 55, 0.05)', borderColor: 'var(--primary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>{convokedCount}</div>
                    <div style={{ color: 'var(--text-muted)' }}>Jugadores convocados</div>
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="data-table" style={{ margin: 0 }}>
                    <thead>
                        <tr>
                            <th style={{ paddingLeft: '1.5rem' }}>Jugador</th>
                            <th style={{ textAlign: 'center' }}>Estado</th>
                            <th style={{ textAlign: 'center' }}>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {players.map((player) => (
                            <tr key={player.id_jugador_equipo_temporada}>
                                <td style={{ paddingLeft: '1.5rem' }}>
                                    <div style={{ fontWeight: '600' }}>{player.nombre} {player.apellido}</div>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <span style={{ 
                                        padding: '0.25rem 0.75rem', 
                                        borderRadius: '20px', 
                                        fontSize: '0.8rem',
                                        fontWeight: 'bold',
                                        textTransform: 'uppercase',
                                        background: player.convocatoria_estado === 'convocado' ? 'rgba(34, 197, 94, 0.1)' : 
                                                    player.convocatoria_estado === 'descartado' ? 'rgba(239, 68, 68, 0.1)' :
                                                    player.convocatoria_estado === 'duda' ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
                                        color: player.convocatoria_estado === 'convocado' ? '#4ade80' : 
                                               player.convocatoria_estado === 'descartado' ? '#f87171' :
                                               player.convocatoria_estado === 'duda' ? '#fbbf24' : 'var(--text-muted)',
                                        border: player.convocatoria_estado ? '1px solid currentColor' : 'none'
                                    }}>
                                        {player.convocatoria_estado || 'Pendiente'}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                        <button 
                                            title="Convocar"
                                            onClick={() => handleStatusChange(player.id_jugador_equipo_temporada, 'convocado')}
                                            style={{ 
                                                width: '36px', height: '36px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                                                background: player.convocatoria_estado === 'convocado' ? '#22c55e' : 'rgba(255,255,255,0.05)',
                                                color: player.convocatoria_estado === 'convocado' ? 'black' : 'white',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                                            }}
                                        >
                                            <UserCheck size={18} />
                                        </button>
                                        <button 
                                            title="Duda"
                                            onClick={() => handleStatusChange(player.id_jugador_equipo_temporada, 'duda')}
                                            style={{ 
                                                width: '36px', height: '36px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                                                background: player.convocatoria_estado === 'duda' ? '#f59e0b' : 'rgba(255,255,255,0.05)',
                                                color: player.convocatoria_estado === 'duda' ? 'black' : 'white',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                                            }}
                                        >
                                            <HelpCircle size={18} />
                                        </button>
                                        <button 
                                            title="Descartar"
                                            onClick={() => handleStatusChange(player.id_jugador_equipo_temporada, 'descartado')}
                                            style={{ 
                                                width: '36px', height: '36px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                                                background: player.convocatoria_estado === 'descartado' ? '#ef4444' : 'rgba(255,255,255,0.05)',
                                                color: player.convocatoria_estado === 'descartado' ? 'black' : 'white',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                                            }}
                                        >
                                            <UserMinus size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MatchConvocatoria;
