import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const AdminSettingsIndex = () => {
    const { t } = useTranslation();
    const cards = [
        {
            title: t('admin.settings_index.cards.teams_title'),
            description: t('admin.settings_index.cards.teams_desc'),
            link: '/admin/settings/team-requests',
            icon: <Shield size={30} color="var(--primary)" />
        },
        {
            title: t('admin.settings_index.cards.sponsors_title'),
            description: t('admin.settings_index.cards.sponsors_desc'),
            link: '/admin/settings/sponsor-requests',
            icon: <Briefcase size={30} color="#60a5fa" />
        }
    ];

    return (
        <div className="container animate-fade-in" style={{ padding: '2rem' }}>
            <Link to="/admin/dashboard" style={{ marginBottom: '2rem', display: 'block', color: 'var(--text-muted)' }}>&larr; {t('admin.settings_index.back')}</Link>
            <h1 className="title-gradient" style={{ marginBottom: '2rem' }}>{t('admin.settings_index.title')}</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {cards.map((card) => (
                    <Link key={card.link} to={card.link} className="card" style={{ display: 'grid', gap: '1rem', textDecoration: 'none', color: 'inherit' }}>
                        <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {card.icon}
                        </div>
                        <h3 style={{ margin: 0 }}>{card.title}</h3>
                        <p style={{ margin: 0, color: 'var(--text-muted)' }}>{card.description}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default AdminSettingsIndex;
