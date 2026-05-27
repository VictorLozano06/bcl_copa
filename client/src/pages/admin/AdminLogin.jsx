import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { Lock } from 'lucide-react';
import { jwtDecode } from 'jwt-decode';
import { useTranslation } from 'react-i18next';
import authService from '../../services/authService';
import apiClient from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';

const AdminLogin = () => {
    const { t } = useTranslation();
    const { isAdmin, loading, login, googleLogin } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [googleClientId, setGoogleClientId] = useState('');
    const [googleReady, setGoogleReady] = useState(false);
    const navigate = useNavigate();

    React.useEffect(() => {
        if (!loading && isAdmin) {
            navigate('/admin/dashboard');
        }
    }, [isAdmin, loading, navigate]);

    React.useEffect(() => {
        apiClient.get('/public_config.php')
            .then((data) => {
                setGoogleClientId(data.googleClientId || '');
                setGoogleReady(true);
            })
            .catch((err) => {
                console.error(err);
                setGoogleReady(true);
            });
    }, []);

    const handleLogin = async (event) => {
        event.preventDefault();
        try {
            const data = await login(username, password);
            if (data.success) {
                navigate(data.role === 'admin' ? '/admin/dashboard' : '/');
            } else {
                setError(data.message || t('auth.error_credentials'));
            }
        } catch (err) {
            setError(err.message || t('auth.error_connection'));
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const decoded = jwtDecode(credentialResponse.credential);
            const { sub: google_id, email, name, picture } = decoded;

            const data = await googleLogin({ google_id, email, name, picture });

            if (data.success) {
                navigate(data.role === 'admin' ? '/admin/dashboard' : '/');
            } else {
                setError(data.message || t('auth.error_credentials'));
            }
        } catch (err) {
            setError(t('auth.error_google'));
        }
    };

    const content = (
        <div style={{
            minHeight: '80vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
        }}>
            <div className="card animate-fade-in" style={{
                width: '100%',
                maxWidth: '400px',
                textAlign: 'center'
            }}>
                <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'rgba(59, 130, 246, 0.2)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem'
                }}>
                    <Lock size={32} />
                </div>

                <h2 style={{ marginBottom: '2rem' }}>{t('auth.login_title')}</h2>

                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <input
                        type="text"
                        placeholder={t('auth.username')}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        style={{
                            padding: '1rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border)',
                            background: 'rgba(0,0,0,0.2)',
                            color: 'white',
                            outline: 'none'
                        }}
                    />
                    <input
                        type="password"
                        placeholder={t('auth.password')}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{
                            padding: '1rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border)',
                            background: 'rgba(0,0,0,0.2)',
                            color: 'white',
                            outline: 'none'
                        }}
                    />

                    {error && <div style={{ color: 'var(--accent)', fontSize: '0.9rem' }}>{error}</div>}

                    <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
                        {t('auth.login_btn')}
                    </button>
                </form>

                <div style={{ display: 'flex', alignItems: 'center', margin: '2rem 0' }}>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
                    <span style={{ margin: '0 1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t('auth.google_login')}</span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', minHeight: '44px', alignItems: 'center' }}>
                    {!googleReady ? (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Cargando Google...</span>
                    ) : googleClientId ? (
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={() => setError(t('auth.error_google'))}
                            theme="filled_black"
                            shape="pill"
                        />
                    ) : (
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            Falta configurar `GOOGLE_CLIENT_ID` en `api/.env`.
                        </div>
                    )}
                </div>

                <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        {t('auth.no_account')} <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 'bold', textDecoration: 'none' }}>{t('auth.click_here')}</Link>
                    </p>
                </div>
            </div>
        </div>
    );

    return googleClientId ? (
        <GoogleOAuthProvider clientId={googleClientId}>
            {content}
        </GoogleOAuthProvider>
    ) : (
        content
    );
};

export default AdminLogin;
