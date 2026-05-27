import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { CheckCircle, Shield, Briefcase, User, Phone, Mail, Info, Send } from 'lucide-react';
import playerService from '../services/playerService';

const JoinLeague = () => {
    const { t } = useTranslation();
    const [activeForm, setActiveForm] = useState('team'); // 'team' or 'sponsor'
    const [status, setStatus] = useState(null); // success, error

    const [teamData, setTeamData] = useState({
        nombre_equipo: '',
        responsable: '',
        telefono: '',
        email: '',
        mensaje: ''
    });

    const [sponsorData, setSponsorData] = useState({
        empresa: '',
        contacto: '',
        telefono: '',
        email: '',
        interes: 'general'
    });

    const handleSubmit = (e, type) => {
        e.preventDefault();
        const data = type === 'team' ? teamData : sponsorData;

        playerService.requestJoin({ type, ...data })
            .then(data => {
                if (data.status === 'success') setStatus('success');
                else setStatus('error');
            })
            .catch(() => setStatus('error'));
    };

    if (status === 'success') {
        return (
            <div className="container animate-fade-in" style={{ textAlign: 'center', padding: '4rem 0' }}>
                <div style={{ color: 'var(--primary)', marginBottom: '1rem' }}><CheckCircle size={64} /></div>
                <h1>{t('join.success_title', '¡Solicitud Recibida!')}</h1>
                <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '1rem auto' }}>
                    {t('join.success_msg', '¡Hemos recibido tu solicitud y la revisaremos en breve!')}
                </p>
                <button onClick={() => setStatus(null)} className="btn btn-primary" style={{ marginTop: '2rem' }}>{t('join.back_btn', 'Volver Atrás')}</button>
            </div>
        )
    }

    return (
        <div className="container animate-fade-in" style={{ paddingBottom: '4rem' }}>
            <Helmet>
                <title>{t('join.title', 'Únete a la Liga BCL')} | Liga BCL Badajoz</title>
                <meta name="description" content="Inscribe a tu equipo o conviértete en patrocinador oficial de la Liga BCL en Badajoz. Únete a la mayor comunidad de fútbol 7." />
            </Helmet>

            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h1 className="title-gradient" style={{ fontSize: '3rem', marginBottom: '1rem' }}>{t('join.title', 'Únete a la Liga BCL')}</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>{t('join.subtitle', 'Liga de Fútbol 7 Local de Badajoz')}</p>
            </div>

            {/* Selector de tipo */}
            <div style={{
                display: 'flex',
                gap: '1rem',
                justifyContent: 'center',
                marginBottom: '3rem'
            }}>
                <button
                    onClick={() => setActiveForm('team')}
                    className={`btn ${activeForm === 'team' ? 'btn-primary' : ''} `}
                    style={{
                        flex: 1,
                        maxWidth: '250px',
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: activeForm === 'team' ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                        border: '1px solid ' + (activeForm === 'team' ? 'var(--primary)' : 'rgba(255,255,255,0.1)')
                    }}
                >
                    <Shield size={32} />
                    <span style={{ fontWeight: 'bold' }}>{t('join.team_btn', 'Inscribir Equipo')}</span>
                </button>
                <button
                    onClick={() => setActiveForm('sponsor')}
                    className={`btn ${activeForm === 'sponsor' ? 'btn-primary' : ''} `}
                    style={{
                        flex: 1,
                        maxWidth: '250px',
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: activeForm === 'sponsor' ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                        border: '1px solid ' + (activeForm === 'sponsor' ? 'var(--primary)' : 'rgba(255,255,255,0.1)')
                    }}
                >
                    <Briefcase size={32} />
                    <span style={{ fontWeight: 'bold' }}>{t('join.sponsor_btn', 'Quiero Patrocinar')}</span>
                </button>
            </div>

            <div style={{ maxWidth: '700px', margin: '0 auto' }}>
                {activeForm === 'team' ? (
                    <div className="card animate-scale-in" style={{ padding: '2.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                            <Shield color="var(--primary)" size={24} />
                            <h2 style={{ margin: 0 }}>{t('join.team_form_title', 'Inscripción de Equipo')}</h2>
                        </div>
                        <form onSubmit={(e) => handleSubmit(e, 'team')} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label className="form-label"><Shield size={14} /> {t('join.team_name', 'Nombre del equipo')}</label>
                                <input className="input-dark" required placeholder="Ej. Badajoz City FC" value={teamData.nombre_equipo} onChange={e => setTeamData({ ...teamData, nombre_equipo: e.target.value })} />
                            </div>
                            <div>
                                <label className="form-label"><User size={14} /> {t('join.responsible', 'Capitán')}</label>
                                <input className="input-dark" required placeholder="Nombre del capitán" value={teamData.responsable} onChange={e => setTeamData({ ...teamData, responsable: e.target.value })} />
                            </div>
                            <div>
                                <label className="form-label"><Phone size={14} /> {t('join.phone', 'Teléfono')}</label>
                                <input className="input-dark" required type="tel" placeholder="600 000 000" value={teamData.telefono} onChange={e => setTeamData({ ...teamData, telefono: e.target.value })} />
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label className="form-label"><Mail size={14} /> {t('join.email', 'Email')}</label>
                                <input className="input-dark" required type="email" placeholder="email@ejemplo.com" value={teamData.email} onChange={e => setTeamData({ ...teamData, email: e.target.value })} />
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label className="form-label"><Info size={14} /> {t('join.comments', 'Comentarios')}</label>
                                <textarea className="input-dark" style={{ minHeight: '100px' }} placeholder="..." value={teamData.mensaje} onChange={e => setTeamData({ ...teamData, mensaje: e.target.value })} />
                            </div>
                            <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '1rem' }}>
                                    {t('join.submit_team', 'Enviar Solicitud')} <Send size={18} />
                                </button>
                            </div>
                        </form>
                    </div>
                ) : (
                    <div className="card animate-scale-in" style={{ padding: '2.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                            <Briefcase color="var(--primary)" size={14} />
                            <h2 style={{ margin: 0 }}>{t('join.sponsor_form_title', 'Patrocinar la Liga')}</h2>
                        </div>
                        <form onSubmit={(e) => handleSubmit(e, 'sponsor')} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label className="form-label"><Briefcase size={14} /> {t('join.company', 'Empresa')}</label>
                                <input className="input-dark" required placeholder="..." value={sponsorData.empresa} onChange={e => setSponsorData({ ...sponsorData, empresa: e.target.value })} />
                            </div>
                            <div>
                                <label className="form-label"><User size={14} /> {t('join.contact_person', 'Persona de Contacto')}</label>
                                <input className="input-dark" required placeholder="..." value={sponsorData.contacto} onChange={e => setSponsorData({ ...sponsorData, contacto: e.target.value })} />
                            </div>
                            <div>
                                <label className="form-label"><Phone size={14} /> {t('join.phone', 'Teléfono')}</label>
                                <input className="input-dark" required type="tel" placeholder="600 000 000" value={sponsorData.telefono} onChange={e => setSponsorData({ ...sponsorData, telefono: e.target.value })} />
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label className="form-label"><Mail size={14} /> {t('join.corporate_email', 'Email Corporativo')}</label>
                                <input className="input-dark" required type="email" placeholder="empresa@ejemplo.com" value={sponsorData.email} onChange={e => setSponsorData({ ...sponsorData, email: e.target.value })} />
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label className="form-label"><Info size={14} /> {t('join.interest_label', 'Especialidad')}</label>
                                <select className="input-dark" value={sponsorData.interes} onChange={e => setSponsorData({ ...sponsorData, interes: e.target.value })}>
                                    <option value="general">{t('join.interest_options.general', 'General')}</option>
                                    <option value="equipo">{t('join.interest_options.team', 'Equipos')}</option>
                                    <option value="premio">{t('join.interest_options.prize', 'Premios')}</option>
                                    <option value="otro">{t('join.interest_options.other', 'Otro')}</option>
                                </select>
                            </div>
                            <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '1rem' }}>
                                    {t('join.submit_sponsor', 'Enviar Solicitud')} <Send size={18} />
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>

            <style>{`
                .form-label {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-bottom: 0.75rem;
                    font-weight: 600;
                    color: var(--text-muted);
                    font-size: 0.9rem;
                }
                .input-dark {
                    width: 100%;
                    padding: 1rem;
                    border-radius: 12px;
                    border: 1px solid var(--border);
                    background: rgba(0, 0, 0, 0.4);
                    color: white;
                    outline: none;
                    transition: border-color 0.3s, background 0.3s;
                }
                .input-dark:focus {
                    border-color: var(--primary);
                    background: rgba(0, 0, 0, 0.6);
                }
                @media (max-width: 600px) {
                    form { grid-template-columns: 1fr !important; }
                }
            `}</style>
        </div>
    );
};

export default JoinLeague;
