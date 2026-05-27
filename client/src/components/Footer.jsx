import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SponsorAds from './SponsorAds';

const Footer = () => {
    const { t } = useTranslation();

    return (
        <footer
            style={{
                padding: '3rem 0',
                borderTop: '1px solid var(--border)',
                background: 'rgba(0,0,0,0.2)',
                marginTop: '2rem'
            }}
        >
            <div className="container">
                <SponsorAds location="footer" />
                <div
                    style={{
                        marginTop: '2rem',
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        fontSize: '0.9rem'
                    }}
                >
                    &copy; {new Date().getFullYear()} Liga Profesional BCL | {t('footer.rights', 'Todos los derechos reservados.')}
                </div>
                <div
                    style={{
                        marginTop: '1rem',
                        display: 'flex',
                        justifyContent: 'center',
                        gap: '1.5rem',
                        flexWrap: 'wrap',
                        fontSize: '0.85rem'
                    }}
                >
                    <Link to="/seasons" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                        Temporadas
                    </Link>
                    <Link to="/equipos" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                        Equipos
                    </Link>
                    <Link to="/jugadores" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                        Jugadores
                    </Link>
                    <Link to="/news" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                        Noticias
                    </Link>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
