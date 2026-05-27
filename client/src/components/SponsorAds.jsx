import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const SponsorAds = ({ location = 'sidebar', title }) => {
    const { t } = useTranslation();
    const [sponsors, setSponsors] = useState([]);
    const [loading, setLoading] = useState(true);

    const defaultTitle = title || t('sponsors.title', 'Patrocinadores');

    useEffect(() => {
        fetch(`/api/sponsors.php?ubicacion=${location}`)
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setSponsors(data);
                } else {
                    setSponsors([]);
                }
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [location]);

    if (loading || sponsors.length === 0) return null;

    if (location === 'header') {
        return (
            <div className="sponsor-container header">
                <span className="sponsor-tag">{t('sponsors.header_tag', 'Patrocinador Oficial')}</span>
                <div className="sponsor-grid">
                    {sponsors.map((s, idx) => (
                        <a
                            key={idx}
                            href={s.enlace_url || '#'}
                            target={s.enlace_url ? "_blank" : "_self"}
                            rel="noopener noreferrer"
                            className="sponsor-link"
                        >
                            <img src={s.logo_url} alt={s.nombre} className="sponsor-logo" />
                        </a>
                    ))}
                </div>
                <style>{`
                    .sponsor-container.header {
                        background: rgba(212, 175, 55, 0.05);
                        padding: 1.5rem 1rem;
                        borderRadius: 16px;
                        border: 1px solid rgba(212, 175, 55, 0.2);
                        margin-bottom: 2rem;
                        text-align: center;
                    }
                    .sponsor-tag {
                        font-size: 0.65rem;
                        color: var(--primary);
                        font-weight: 800;
                        text-transform: uppercase;
                        letter-spacing: 2px;
                        display: block;
                        margin-bottom: 1.2rem;
                        opacity: 0.8;
                    }
                    .sponsor-grid {
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        gap: 2rem;
                        flex-wrap: wrap;
                    }
                    .sponsor-link {
                        display: block;
                        height: 50px;
                        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    }
                    .sponsor-logo {
                        height: 100%;
                        width: auto;
                        max-width: 150px;
                        object-fit: contain;
                        filter: drop-shadow(0 0 8px rgba(255,255,255,0.1));
                    }
                    .sponsor-link:hover {
                        transform: scale(1.1);
                    }
                    @media (max-width: 768px) {
                        .sponsor-grid { gap: 1.5rem; }
                        .sponsor-link { height: 40px; }
                        .sponsor-container.header { padding: 1rem; }
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div className="card sponsor-card-sidebar" style={{ border: '1px solid rgba(212, 175, 55, 0.2)', overflow: 'hidden' }}>
            <h4 style={{
                fontSize: '0.7rem',
                color: 'var(--primary)',
                textTransform: 'uppercase',
                marginBottom: '1.5rem',
                letterSpacing: '2px',
                textAlign: 'center',
                borderBottom: '1px solid rgba(212, 175, 55, 0.1)',
                paddingBottom: '0.75rem',
                fontWeight: '800'
            }}>
                {defaultTitle}
            </h4>
            <div className="sidebar-sponsor-grid">
                {sponsors.map((s, idx) => (
                    <a
                        key={idx}
                        href={s.enlace_url || '#'}
                        target={s.enlace_url ? "_blank" : "_self"}
                        rel="noopener noreferrer"
                        className="sidebar-sponsor-link"
                    >
                        <img src={s.logo_url} alt={s.nombre} className="sidebar-sponsor-logo" />
                    </a>
                ))}
            </div>
            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <Link to="/join" style={{
                    fontSize: '0.7rem',
                    color: 'var(--primary)',
                    textDecoration: 'none',
                    opacity: 0.8,
                    fontWeight: 'bold',
                    letterSpacing: '1px',
                    textTransform: 'uppercase'
                }}>
                    {t('sponsors.cta', 'Patrocina tu equipo')}
                </Link>
            </div>
            <style>{`
                .sidebar-sponsor-grid {
                    display: grid;
                    gap: 1.2rem;
                }
                .sidebar-sponsor-link {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 12px;
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.05);
                    border-radius: 12px;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    height: 90px;
                }
                .sidebar-sponsor-logo {
                    max-width: 100%;
                    max-height: 100%;
                    object-fit: contain;
                    filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));
                }
                .sidebar-sponsor-link:hover {
                    transform: translateY(-5px);
                    background: rgba(212, 175, 55, 0.05);
                    border-color: rgba(212, 175, 55, 0.3);
                    box-shadow: 0 8px 20px rgba(0,0,0,0.3);
                }
                @media (max-width: 768px) {
                    .sidebar-sponsor-grid {
                        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                        gap: 1rem;
                    }
                    .sidebar-sponsor-link {
                        height: 70px;
                        padding: 8px;
                    }
                    .sponsor-card-sidebar {
                        margin-top: 2rem;
                    }
                }
            `}</style>
        </div>
    );
};

export default SponsorAds;
