import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import authService from '../services/authService';

const Register = () => {
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        name: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError(t('auth.error_match'));
            return;
        }

        try {
            const data = await authService.register(formData);
            if (data.success) {
                setSuccess(true);
                setTimeout(() => navigate('/login'), 2000);
            } else {
                setError(data.message || t('auth.error_reg'));
            }
        } catch (err) {
            setError(t('auth.error_connection'));
        }
    };

    return (
        <div style={{
            minHeight: '80vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
        }}>
            <div className="card animate-fade-in" style={{
                width: '100%',
                maxWidth: '450px',
                textAlign: 'center'
            }}>
                <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'rgba(212, 175, 55, 0.2)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem'
                }}>
                    <UserPlus size={32} />
                </div>

                <h2 style={{ marginBottom: '1rem' }}>{t('auth.create_account')}</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
                    {t('auth.join_community')}
                </p>

                {success ? (
                    <div style={{
                        padding: '2rem',
                        background: 'rgba(34, 197, 94, 0.1)',
                        color: '#4ade80',
                        borderRadius: '12px',
                        marginBottom: '1rem'
                    }}>
                        {t('auth.success_reg')}
                    </div>
                ) : (
                    <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ textAlign: 'left' }}>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>{t('auth.full_name')}</label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Ej: Juan Pérez"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                        </div>
                        <div style={{ textAlign: 'left' }}>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>{t('auth.username')}</label>
                            <input
                                type="text"
                                name="username"
                                placeholder="juanperez123"
                                value={formData.username}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                        </div>
                        <div style={{ textAlign: 'left' }}>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>{t('auth.email')}</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="email@ejemplo.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                        </div>
                        <div style={{ textAlign: 'left' }}>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>{t('auth.password')}</label>
                            <input
                                type="password"
                                name="password"
                                placeholder="********"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                        </div>
                        <div style={{ textAlign: 'left' }}>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>{t('auth.confirm_password')}</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                placeholder="********"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                        </div>

                        {error && <div style={{ color: 'var(--accent)', fontSize: '0.9rem', marginTop: '0.5rem' }}>{error}</div>}

                        <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '1rem', padding: '1rem' }}>
                            {t('auth.register_btn')}
                        </button>
                    </form>
                )}

                <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        {t('auth.have_account')} <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 'bold', textDecoration: 'none' }}>{t('auth.login_title')}</Link>
                    </p>
                    <Link to="/" style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        color: 'var(--text-muted)',
                        fontSize: '0.8rem',
                        marginTop: '1.5rem',
                        textDecoration: 'none'
                    }}>
                        <ArrowLeft size={14} /> {t('auth.back_home')}
                    </Link>
                </div>
            </div>
        </div>
    );
};

const inputStyle = {
    width: '100%',
    padding: '0.8rem 1rem',
    borderRadius: '10px',
    border: '1px solid var(--border)',
    background: 'rgba(255,255,255,0.05)',
    color: 'white',
    outline: 'none',
    fontSize: '0.95rem',
    marginTop: '0.3rem'
};

export default Register;
