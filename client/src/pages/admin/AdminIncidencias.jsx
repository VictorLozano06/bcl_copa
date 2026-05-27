import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Clock, CheckCircle, User, Plus } from 'lucide-react';
import apiClient from '../../services/apiClient';

const AdminIncidencias = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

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

    const filteredTickets = tickets.filter(t => {
        if (filter === 'all') return true;
        return t.status === filter;
    });

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Cargando incidencias...</div>;

    return (
        <div className="container animate-fade-in" style={{ paddingBottom: '3rem' }}>
            <div style={{ marginBottom: '2.5rem' }}>
                <h1 className="title-gradient" style={{ fontSize: '2.8rem', marginBottom: '0.5rem' }}>Gestión de Incidencias</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Administra y responde a los reportes de los presidentes.</p>
            </div>

            <div style={{ 
                display: 'flex', 
                gap: '0.75rem', 
                marginBottom: '2.5rem',
                flexWrap: 'wrap',
                background: 'rgba(255,255,255,0.03)',
                padding: '0.5rem',
                borderRadius: '16px',
                width: 'fit-content'
            }}>
                {['all', 'open', 'closed'].map((f) => (
                    <button 
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`btn ${filter === f ? 'btn-primary' : ''}`}
                        style={{ 
                            background: filter === f ? '' : 'transparent',
                            border: 'none',
                            padding: '0.6rem 1.2rem',
                            borderRadius: '12px',
                            fontSize: '0.9rem',
                            textTransform: 'capitalize'
                        }}
                    >
                        {f === 'all' ? 'Todas' : f === 'open' ? 'Abiertas' : 'Cerradas'}
                    </button>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.25rem' }}>
                {filteredTickets.length > 0 ? filteredTickets.map((ticket) => (
                    <Link 
                        to={`/admin/incidencias/${ticket.id}`} 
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
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <User size={16} /> <span style={{ color: 'var(--text-main)' }}>{ticket.user_name || ticket.username}</span>
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <Clock size={16} /> {new Date(ticket.created_at).toLocaleDateString()}
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', fontWeight: '600' }}>
                                    <MessageSquare size={16} /> Atender incidencia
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
                        <p style={{ fontSize: '1.1rem' }}>No hay incidencias que coincidan con el filtro.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminIncidencias;
