import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, ArrowLeft, Clock, CheckCircle, AlertCircle, Lock, User, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../services/apiClient';

const TicketChat = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAdmin } = useAuth();
    const [ticket, setTicket] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        fetchTicketDetails();
        // Set up polling for new messages every 10 seconds
        const interval = setInterval(fetchTicketDetails, 10000);
        return () => clearInterval(interval);
    }, [id]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchTicketDetails = async () => {
        try {
            const data = await apiClient.get(`/get_ticket_details.php?id=${id}`);
            setTicket(data.ticket);
            setMessages(data.messages || []);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || sending) return;

        setSending(true);
        try {
            await apiClient.post('/send_ticket_message.php', {
                ticket_id: id,
                message: newMessage
            });
            setNewMessage('');
            fetchTicketDetails();
        } catch (err) {
            console.error(err);
        } finally {
            setSending(false);
        }
    };

    const handleToggleStatus = async () => {
        if (!isAdmin) return;
        const newStatus = ticket.status === 'open' ? 'closed' : 'open';
        try {
            await apiClient.post('/admin/close_ticket.php', {
                ticket_id: id,
                status: newStatus
            });
            fetchTicketDetails();
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Cargando conversación...</div>;
    if (!ticket) return <div className="container" style={{ padding: '2rem' }}>Incidencia no encontrada.</div>;

    return (
        <div className="container animate-fade-in" style={{ 
            maxWidth: '900px', 
            paddingTop: '1rem',
            paddingBottom: '2rem'
        }}>
            <div style={{ 
                display: 'flex', 
                flexDirection: window.innerWidth < 768 ? 'column' : 'row',
                alignItems: window.innerWidth < 768 ? 'flex-start' : 'center', 
                gap: '1rem', 
                marginBottom: '2rem' 
            }}>
                <button 
                    onClick={() => navigate(isAdmin ? '/admin/incidencias' : '/president/incidencias')} 
                    className="btn" 
                    style={{ 
                        padding: '0.6rem', 
                        background: 'rgba(255,255,255,0.05)', 
                        borderRadius: '12px',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }}
                >
                    <ArrowLeft size={20} />
                </button>
                <div style={{ flex: 1 }}>
                    <h1 className="title-gradient" style={{ fontSize: '1.8rem', margin: 0 }}>{ticket.title}</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.25rem 0 0 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <User size={14} /> {ticket.user_name || ticket.username} • <Clock size={14} /> {new Date(ticket.created_at).toLocaleDateString()}
                    </p>
                </div>
                {isAdmin ? (
                    <button 
                        onClick={handleToggleStatus}
                        className={`btn ${ticket.status === 'open' ? 'btn-primary' : 'btn-outline'}`}
                        style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '0.5rem',
                            width: window.innerWidth < 768 ? '100%' : 'auto',
                            justifyContent: 'center',
                            background: ticket.status === 'open' ? '' : 'rgba(255,255,255,0.05)',
                            border: ticket.status === 'open' ? '' : '1px solid rgba(255,255,255,0.1)'
                        }}
                    >
                        {ticket.status === 'open' ? <><Lock size={18} /> Cerrar Ticket</> : <><Clock size={18} /> Reabrir Ticket</>}
                    </button>
                ) : (
                    <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.5rem', 
                        background: ticket.status === 'open' ? 'rgba(212, 175, 55, 0.1)' : 'rgba(16, 185, 129, 0.1)', 
                        color: ticket.status === 'open' ? 'var(--primary)' : '#10b981', 
                        padding: '0.5rem 1rem', 
                        borderRadius: '12px', 
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        border: `1px solid ${ticket.status === 'open' ? 'rgba(212, 175, 55, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`
                    }}>
                        {ticket.status === 'open' ? <Clock size={16} /> : <CheckCircle size={16} />}
                        {ticket.status === 'open' ? 'Estado: Abierta' : 'Estado: Cerrada'}
                    </div>
                )}
            </div>

            <div className="glass" style={{ 
                height: '65vh', 
                minHeight: '450px',
                display: 'flex', 
                flexDirection: 'column', 
                padding: '0', 
                overflow: 'hidden',
                borderRadius: '20px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                border: '1px solid rgba(255,255,255,0.08)'
            }}>
                <div style={{ 
                    flex: 1, 
                    overflowY: 'auto', 
                    padding: '2rem 1.5rem', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '1.25rem',
                    background: 'radial-gradient(circle at top right, rgba(212, 175, 55, 0.03), transparent 40%)'
                }}>
                    {messages.length === 0 && (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '1rem' }}>
                            <MessageSquare size={48} style={{ opacity: 0.2 }} />
                            <p>No hay mensajes todavía. Inicia la conversación.</p>
                        </div>
                    )}
                    {messages.map((msg, index) => {
                        const isMe = msg.user_id === user.id;
                        return (
                            <div key={msg.id || index} style={{ 
                                alignSelf: isMe ? 'flex-end' : 'flex-start',
                                maxWidth: window.innerWidth < 768 ? '90%' : '75%',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: isMe ? 'flex-end' : 'flex-start'
                            }}>
                                <div style={{ 
                                    background: isMe ? 'var(--primary)' : 'rgba(255,255,255,0.08)',
                                    color: isMe ? '#000' : '#fff',
                                    padding: '0.8rem 1.2rem',
                                    borderRadius: '18px',
                                    borderBottomRightRadius: isMe ? '4px' : '18px',
                                    borderBottomLeftRadius: isMe ? '18px' : '4px',
                                    boxShadow: isMe ? '0 4px 15px rgba(212, 175, 55, 0.2)' : 'none',
                                    position: 'relative'
                                }}>
                                    {!isMe && (
                                        <div style={{ 
                                            fontSize: '0.75rem', 
                                            fontWeight: '700', 
                                            marginBottom: '0.4rem', 
                                            color: msg.user_role === 'admin' ? 'var(--primary)' : 'rgba(255,255,255,0.6)',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.05em'
                                        }}>
                                            {msg.user_role === 'admin' ? 'Administración' : (msg.user_name || msg.username)}
                                        </div>
                                    )}
                                    <div style={{ 
                                        whiteSpace: 'pre-wrap', 
                                        fontSize: '1rem',
                                        lineHeight: '1.4',
                                        fontWeight: isMe ? '500' : '400'
                                    }}>
                                        {msg.message}
                                    </div>
                                    <div style={{ 
                                        fontSize: '0.7rem', 
                                        textAlign: 'right', 
                                        marginTop: '0.5rem',
                                        opacity: 0.6,
                                        fontWeight: '500'
                                    }}>
                                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                <div style={{ 
                    padding: '1.25rem', 
                    background: 'rgba(0, 0, 0, 0.2)', 
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                    backdropFilter: 'blur(10px)'
                }}>
                    {ticket.status === 'closed' && !isAdmin ? (
                        <div style={{ 
                            textAlign: 'center', 
                            color: 'var(--text-muted)', 
                            fontSize: '0.95rem', 
                            padding: '1rem',
                            background: 'rgba(0,0,0,0.2)',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem'
                        }}>
                            <Lock size={18} /> Esta incidencia ha sido cerrada por la administración.
                        </div>
                    ) : (
                        <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.75rem' }}>
                            <input 
                                type="text" 
                                className="form-control"
                                placeholder="Escribe un mensaje aquí..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                style={{ flex: 1, borderRadius: '14px' }}
                                disabled={sending}
                            />
                            <button 
                                type="submit" 
                                className="btn btn-primary" 
                                style={{ 
                                    padding: '0',
                                    width: '50px',
                                    height: '50px',
                                    borderRadius: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}
                                disabled={sending || !newMessage.trim()}
                            >
                                <Send size={22} color="#000" />
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TicketChat;
