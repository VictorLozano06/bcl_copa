import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, ClipboardList, Shield, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../services/apiClient';

const PresidentDashboard = () => {
    const { user } = useAuth();
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiClient.get('/president/get_team_matches.php')
            .then(data => {
                setMatches(data || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Cargando panel...</div>;

    return (
        <div className="container animate-fade-in">
            <div style={{ marginBottom: '2rem' }}>
                <h1 className="title-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Panel de Presidente</h1>
                <p style={{ color: 'var(--text-muted)' }}>Gestiona tu equipo y las convocatorias para los partidos.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ padding: '1rem', background: 'rgba(212, 175, 55, 0.1)', color: 'var(--primary)', borderRadius: '12px' }}>
                        <Shield size={32} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Mi Equipo</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Gestionar Plantilla</div>
                    </div>
                </div>
                
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', borderRadius: '12px' }}>
                        <ClipboardList size={32} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Convocatorias</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{matches.length} Partidos Pendientes</div>
                    </div>
                </div>

                <Link to="/president/incidencias" className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
                    <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '12px' }}>
                        <MessageSquare size={32} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Incidencias</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Chat con Admin</div>
                    </div>
                </Link>
            </div>

            <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Calendar className="text-primary" /> Próximos Partidos
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {matches.length > 0 ? matches.map((match) => (
                    <div key={match.id_partido} className="card" style={{ 
                        padding: '1.5rem'
                    }}>
                        <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                             <span style={{ 
                                 background: 'rgba(212, 175, 55, 0.1)', 
                                 color: 'var(--primary)', 
                                 padding: '0.2rem 0.6rem', 
                                 borderRadius: '4px', 
                                 fontSize: '0.75rem',
                                 fontWeight: 'bold',
                                 textTransform: 'uppercase'
                             }}>
                                 {match.fase_nombre}
                             </span>
                             {match.ronda_nombre && (
                                 <span style={{ 
                                     background: 'rgba(255,255,255,0.05)', 
                                     color: 'var(--text-muted)', 
                                     padding: '0.2rem 0.6rem', 
                                     borderRadius: '4px', 
                                     fontSize: '0.75rem' 
                                 }}>
                                     {match.ronda_nombre}
                                 </span>
                             )}
                             {match.jornada_numero && (
                                 <span style={{ 
                                     background: 'rgba(255,255,255,0.05)', 
                                     color: 'var(--text-muted)', 
                                     padding: '0.2rem 0.6rem', 
                                     borderRadius: '4px', 
                                     fontSize: '0.75rem' 
                                 }}>
                                     Jornada {match.jornada_numero}
                                 </span>
                             )}
                        </div>
                        <div style={{ 
                            display: 'flex', 
                            flexWrap: 'wrap',
                            alignItems: 'center', 
                            justifyContent: 'center',
                            gap: '1.5rem' 
                        }}>
                            <div style={{ flex: '1 1 200px', display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'center' }}>
                                <div style={{ textAlign: 'right', flex: 1 }}>
                                    <span style={{ fontWeight: 'bold', display: 'block' }}>{match.local_nombre}</span>
                                </div>
                                <img src={match.local_escudo} alt="" style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
                                
                                <div style={{ padding: '0.5rem 0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', fontWeight: 'bold', fontSize: '0.8rem' }}>
                                    VS
                                </div>

                                <img src={match.visitante_escudo} alt="" style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
                                <div style={{ textAlign: 'left', flex: 1 }}>
                                    <span style={{ fontWeight: 'bold', display: 'block' }}>{match.visitante_nombre}</span>
                                </div>
                            </div>

                            <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
                                <Link 
                                    to={`/president/match/${match.id_partido}/convocatoria`} 
                                    className="btn btn-primary"
                                    style={{ 
                                        width: '100%',
                                        maxWidth: '300px',
                                        textAlign: 'center',
                                        justifyContent: 'center',
                                        padding: '0.75rem 1rem'
                                    }}
                                >
                                    Hacer Convocatoria
                                </Link>
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                        No hay partidos próximos programados para tu equipo.
                    </div>
                )}
            </div>
        </div>
    );
};

export default PresidentDashboard;
