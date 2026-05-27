import React from 'react';
import { Trophy, Users, Calendar, LogOut, Settings, Newspaper, Megaphone, BookOpen, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard = () => {
    const { t } = useTranslation();
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/admin');
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '2rem 1rem' }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '3rem',
                flexWrap: 'wrap',
                gap: '1rem'
            }}>
                <h1 className="title-gradient" style={{ fontSize: '2.5rem', margin: 0 }}>{t('admin.dashboard.title')}</h1>
                <button onClick={handleLogout} className="btn" style={{ background: 'rgba(244, 63, 94, 0.2)', color: 'var(--accent)' }}>
                    <LogOut size={18} /> {t('admin.dashboard.logout')}
                </button>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '2rem'
            }}>
                <AdminCard
                    title={t('admin.dashboard.cards.seasons')}
                    icon={<Trophy size={32} color="var(--primary)" />}
                    desc={t('admin.dashboard.cards.seasons_desc')}
                    link="/admin/seasons"
                />
                <AdminCard
                    title={t('admin.dashboard.cards.teams')}
                    icon={<Users size={32} color="#34d399" />}
                    desc={t('admin.dashboard.cards.teams_desc')}
                    link="/admin/teams"
                />
                <AdminCard
                    title={t('admin.dashboard.cards.news')}
                    icon={<Newspaper size={32} color="#fbbf24" />}
                    desc={t('admin.dashboard.cards.news_desc')}
                    link="/admin/news"
                />
                <AdminCard
                    title={t('admin.dashboard.cards.sponsors')}
                    icon={<Megaphone size={32} color="#60a5fa" />}
                    desc={t('admin.dashboard.cards.sponsors_desc')}
                    link="/admin/sponsors"
                />
                <AdminCard
                    title="Normas"
                    icon={<BookOpen size={32} color="#f59e0b" />}
                    desc="Editar el reglamento publico del campeonato."
                    link="/admin/rules"
                />
                <AdminCard
                    title={t('admin.dashboard.cards.settings')}
                    icon={<Settings size={32} color="var(--text-muted)" />}
                    desc={t('admin.dashboard.cards.settings_desc')}
                    link="/admin/settings"
                />
                <AdminCard
                    title={t('admin.dashboard.cards.users')}
                    icon={<Users size={32} color="#818cf8" />}
                    desc={t('admin.dashboard.cards.users_desc')}
                    link="/admin/users"
                />
                <AdminCard
                    title="Incidencias"
                    icon={<AlertCircle size={32} color="#ef4444" />}
                    desc="Ver quejas y sugerencias de presidentes."
                    link="/admin/incidencias"
                />
            </div>
        </div>
    );
};

const AdminCard = ({ title, icon, desc, link }) => (
    <Link to={link} className="card" style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        textDecoration: 'none',
        color: 'inherit',
        cursor: 'pointer'
    }}>
        <div style={{
            width: '50px',
            height: '50px',
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        }}>
            {icon}
        </div>
        <h3 style={{ fontSize: '1.5rem', margin: 0 }}>{title}</h3>
        <p style={{ color: 'var(--text-muted)' }}>{desc}</p>
    </Link>
);

export default AdminDashboard;
