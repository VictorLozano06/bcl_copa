import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Plus, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import apiClient from '../../services/apiClient';

const Incidencias = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [newTicket, setNewTicket] = useState({ title: '', description: '' });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {
        try {
            const data = await apiClient.get('/get_tickets.php');
            setTickets(data.tickets || []);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleCreateTicket = async (e) => {
        e.preventDefault();
        if (!newTicket.title.trim()) return;
        
        setSubmitting(true);
        setError('');
        try {
            await apiClient.post('/create_ticket.php', newTicket);
            setNewTicket({ title: '', description: '' });
            setShowForm(false);
            fetchTickets();
        } catch (err) {
            setError('Error al crear la incidencia. Inténtalo de nuevo.');
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusBadge = (status) => {
        if (status === 'open') {
            return (
                <span style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '0.4rem', 
                    background: 'rgba(59, 130, 246, 0.1)', 
                    color: '#3b82f6', 
                    padding: '0.25rem 0.75rem', 
                    borderRadius: '20px', 
                    fontSize: '0.8rem',
                    fontWeight: '600'
                }}>
                    <Clock size={14} /> Abierta
                </span>
            );
        }
        return (
            <span style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '0.4rem', 
                background: 'rgba(16, 185, 129, 0.1)', 
                color: '#10b981', 
                padding: '0.25rem 0.75rem', 
                borderRadius: '20px', 
                fontSize: '0.8rem',
                fontWeight: '600'
            }}>
                <CheckCircle size={14} /> Cerrada
            </span>
        );
    };

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Cargando incidencias...</div>;

    return (
        <div className="container animate-fade-in" style={{ paddingBottom: '3rem' }}>
            <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: window.innerWidth < 768 ? 'flex-start' : 'center', 
                marginBottom: '2.5rem', 
                flexDirection: window.innerWidth < 768 ? 'column' : 'row',
                gap: '1.5rem' 
            }}>
                <div>
                    <h1 className="title-gradient" style={{ fontSize: '2.8rem', marginBottom: '0.5rem' }}>Incidencias</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Gestiona tus consultas y reportes con la administración.</p>
                </div>
                <button 
                    className="btn btn-primary" 
                    onClick={() => setShowForm(!showForm)}
                    style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.5rem',
                        padding: '0.8rem 1.5rem',
                        fontSize: '1rem',
                        width: window.innerWidth < 768 ? '100%' : 'auto',
                        justifyContent: 'center'
                    }}
                >
                    {showForm ? 'Cancelar' : <><Plus size={20} /> Crear Incidencia</>}
                </button>
            </div>

            {showForm && (
                <div className="card glass" style={{ 
                    marginBottom: '3rem', 
                    maxWidth: '700px',
                    margin: '0 auto 3rem auto',
                    padding: '2rem',
                    borderRadius: '20px',
                    border: '1px solid rgba(212, 175, 55, 0.2)'
                }}>
                    <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Plus size={24} className="text-primary" /> Nueva Incidencia
                    </h2>
                    <form onSubmit={handleCreateTicket}>
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.9rem' }}>ASUNTO / TÍTULO</label>
                            <input 
                                type="text" 
                                className="form-control"
                                value={newTicket.title}
                                onChange={(e) => setNewTicket({...newTicket, title: e.target.value})}
                                placeholder="Ej: Error en el acta del partido, duda de sanción..."
                                required
                            />
                        </div>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.9rem' }}>MENSAJE DETALLADO</label>
                            <textarea 
                                className="form-control"
                                rows="5"
                                value={newTicket.description}
                                onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                                placeholder="Describe el problema o tu consulta lo más detalladamente posible..."
                                style={{ resize: 'none' }}
                                required
                            ></textarea>
                        </div>
                        {error && (
                            <div style={{ 
                                background: 'rgba(239, 68, 68, 0.1)', 
                                color: '#ef4444', 
                                padding: '0.75rem', 
                                borderRadius: '10px',
                                marginBottom: '1.5rem', 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '0.5rem',
                                fontSize: '0.9rem'
                            }}>
                                <AlertCircle size={18} /> {error}
                            </div>
                        )}
                        <button 
                            type="submit" 
                            className="btn btn-primary" 
                            style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}
                            disabled={submitting}
                        >
                            {submitting ? 'Enviando reporte...' : 'Enviar Incidencia'}
                        </button>
                    </form>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.25rem' }}>
                {tickets.length > 0 ? tickets.map((ticket) => (
                    <Link 
                        to={`/president/incidencias/${ticket.id}`} 
                        key={ticket.id} 
                        className="card" 
                        style={{ 
                            textDecoration: 'none', 
                            color: 'inherit',
                            display: 'flex',
                            flexDirection: window.innerWidth < 768 ? 'column' : 'row',
                            justifyContent: 'space-between',
                            alignItems: window.innerWidth < 768 ? 'flex-start' : 'center',
                            transition: 'all 0.3s ease',
                            cursor: 'pointer',
                            gap: '1rem',
                            padding: '1.5rem 2rem',
                            border: '1px solid rgba(255,255,255,0.05)',
                            background: 'rgba(255,255,255,0.02)'
                        }}
                        onMouseOver={(e) => {
                            e.currentTarget.style.background = 'rgba(212, 175, 55, 0.05)';
                            e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.3)';
                            e.currentTarget.style.transform = 'translateY(-3px)';
                        }}
                        onMouseOut={(e) => {
                            e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>{ticket.title}</h3>
                                {getStatusBadge(ticket.status)}
                            </div>
                            <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', flexWrap: 'wrap' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <Clock size={16} /> {new Date(ticket.created_at).toLocaleDateString()} {new Date(ticket.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', fontWeight: '600' }}>
                                    <MessageSquare size={16} /> Entrar al chat
                                </span>
                            </div>
                        </div>
                        <div className="hide-on-mobile">
                            <Plus size={24} style={{ opacity: 0.2, transform: 'rotate(45deg)' }} />
                        </div>
                    </Link>
                )) : (
                    <div className="card" style={{ 
                        textAlign: 'center', 
                        padding: '5rem 2rem', 
                        color: 'var(--text-muted)',
                        background: 'rgba(255,255,255,0.01)',
                        border: '1px dashed var(--border)',
                        borderRadius: '20px'
                    }}>
                        <MessageSquare size={48} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                        <p style={{ fontSize: '1.1rem' }}>No tienes ninguna incidencia registrada.</p>
                        <p style={{ fontSize: '0.9rem' }}>Usa el botón superior para crear una nueva.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Incidencias;
