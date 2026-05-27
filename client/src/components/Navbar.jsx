import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Trophy, Home, Activity, UserPlus, Menu, X, Settings, LogOut, Globe, BookOpen, ClipboardList } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language;

  const toggleLang = () => {
    i18n.changeLanguage(currentLang.startsWith('es') ? 'en' : 'es');
  };

  return (
    <button
      onClick={toggleLang}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid var(--border)',
        padding: '0.4rem 0.8rem',
        borderRadius: '8px',
        color: 'white',
        cursor: 'pointer',
        fontSize: '0.8rem',
        fontWeight: 'bold'
      }}
    >
      <Globe size={16} />
      <span>{currentLang.startsWith('es') ? 'ES' : 'EN'}</span>
    </button>
  );
};

const UserMenu = ({ user, isAdmin, isPresident, onLogout, isMobile = false, onItemClick }) => {
  const { t } = useTranslation();
  if (!user) {
    return (
      <div style={{ display: 'flex', gap: '0.5rem', width: isMobile ? '100%' : 'auto' }}>
        <Link
          to="/login"
          className="btn"
          onClick={onItemClick}
          style={{ flex: isMobile ? 1 : 'none', padding: '0.4rem 1rem', background: 'rgba(255,255,255,0.05)', color: 'white', justifyContent: 'center' }}
        >
          {t('nav.login', 'Entrar')}
        </Link>
        <Link
          to="/register"
          className="btn btn-primary"
          onClick={onItemClick}
          style={{ flex: isMobile ? 1 : 'none', padding: '0.4rem 1rem', justifyContent: 'center' }}
        >
          {t('nav.register', 'Registrarse')}
        </Link>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      alignItems: isMobile ? 'stretch' : 'center',
      gap: '1rem',
      width: isMobile ? '100%' : 'auto'
    }}>
      {isAdmin && (
        <Link
          to="/admin/dashboard"
          onClick={onItemClick}
          className={isMobile ? '' : 'btn btn-primary'}
          style={isMobile ? {
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1rem',
            borderRadius: '12px',
            background: 'var(--primary)',
            color: 'black',
            fontWeight: 'bold'
          } : { padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
        >
          {isMobile ? <Settings size={18} /> : null}
          <span>{isMobile ? t('nav.admin_panel', 'Panel de Administración') : t('nav.admin_short', 'Panel Admin')}</span>
        </Link>
      )}
      {isPresident && (
        <Link
          to="/president/dashboard"
          onClick={onItemClick}
          className={isMobile ? '' : 'btn btn-primary'}
          style={isMobile ? {
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1rem',
            borderRadius: '12px',
            background: 'var(--primary)',
            color: 'black',
            fontWeight: 'bold'
          } : { padding: '0.4rem 0.8rem', fontSize: '0.85rem', background: 'var(--primary)', color: 'black' }}
        >
          {isMobile ? <ClipboardList size={18} /> : null}
          <span>{isMobile ? 'Panel de Presidente' : 'Panel Presidente'}</span>
        </Link>
      )}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: isMobile ? 'space-between' : 'flex-start',
        gap: '0.5rem',
        padding: isMobile ? '1rem' : '0',
        background: isMobile ? 'rgba(255,255,255,0.03)' : 'none',
        borderRadius: isMobile ? '12px' : '0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <img
            src={user.picture || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'}
            alt={user.username}
            style={{ width: '32px', height: '32px', borderRadius: '50%', border: '2px solid var(--primary)' }}
          />
          {isMobile && <span style={{ fontWeight: 'bold' }}>{user.username}</span>}
        </div>
        <button
          onClick={onLogout}
          style={{
            background: 'none',
            border: isMobile ? '1px solid var(--accent)' : 'none',
            color: isMobile ? 'var(--accent)' : 'var(--text-muted)',
            cursor: 'pointer',
            fontSize: isMobile ? '1rem' : '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: isMobile ? '0.5rem 1rem' : '0',
            borderRadius: isMobile ? '8px' : '0'
          }}
        >
          {isMobile && <LogOut size={18} />}
          {t('nav.logout', 'Salir')}
        </button>
      </div>
    </div>
  );
};

const Navbar = () => {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAdmin, isPresident, logout } = useAuth();
  const { t } = useTranslation();

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
  };

  const navItems = [
    { name: t('nav.home', 'Inicio'), path: '/', icon: <Home size={18} /> },
    { name: t('nav.news', 'Noticias'), path: '/news', icon: <Activity size={18} /> },
    { name: t('nav.seasons', 'Temporadas'), path: '/seasons', icon: <Trophy size={18} /> },
    { name: 'Normas', path: '/rules', icon: <BookOpen size={18} /> },
    { name: t('nav.join', 'Únete'), path: '/join', icon: <UserPlus size={18} /> }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass" style={{
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      padding: '0.75rem 0'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem'
      }}>
        <Link to="/" style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          minWidth: 'fit-content'
        }}>
          <img src="/logo.png" alt="Liga BCL" style={{ height: '32px', width: 'auto' }} />
          <span className="title-gradient">LIGA BCL</span>
        </Link>

        <div className="hide-on-mobile navbar-actions" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', minWidth: 0 }}>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: isActive(item.path) ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: isActive(item.path) ? '600' : '400',
                transition: 'all 0.3s',
                padding: '0.45rem 0.6rem',
                borderRadius: '8px'
              }}
              onMouseOver={(e) => !isActive(item.path) && (e.currentTarget.style.color = 'white')}
              onMouseOut={(e) => !isActive(item.path) && (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              {item.icon}
              <span>{item.name}</span>
            </Link>
          ))}

          <div style={{ width: '1px', height: '24px', background: 'var(--border)', margin: '0 0.5rem' }}></div>
          <LanguageSwitcher />
          <div style={{ width: '1px', height: '24px', background: 'var(--border)', margin: '0 0.5rem' }}></div>
          <UserMenu user={user} isAdmin={isAdmin} isPresident={isPresident} onLogout={handleLogout} />
        </div>

        <button
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            padding: '0.5rem',
            display: 'none'
          }}
        >
          {menuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-dropdown animate-fade-in" style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          width: '100%',
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border)',
          padding: '1.5rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          zIndex: 999,
          boxShadow: '0 10px 20px rgba(0,0,0,0.5)',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <LanguageSwitcher isMobile />
          </div>

          <div style={{ height: '1px', background: 'var(--border)', margin: '0.5rem 0' }}></div>

          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMenuOpen(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1rem',
                borderRadius: '12px',
                background: isActive(item.path) ? 'rgba(212, 175, 55, 0.1)' : 'rgba(255,255,255,0.03)',
                color: isActive(item.path) ? 'var(--primary)' : 'white',
                fontWeight: isActive(item.path) ? 'bold' : 'normal',
                border: isActive(item.path) ? '1px solid var(--primary)' : '1px solid transparent'
              }}
            >
              {item.icon}
              <span style={{ fontSize: '1.1rem' }}>{item.name}</span>
            </Link>
          ))}

          <div style={{ height: '1px', background: 'var(--border)', margin: '0.5rem 0' }}></div>

          <UserMenu isMobile user={user} isAdmin={isAdmin} isPresident={isPresident} onLogout={handleLogout} onItemClick={() => setMenuOpen(false)} />
        </div>
      )}

      <style>{`
        .navbar-actions::-webkit-scrollbar {
          height: 4px;
        }
        @media (max-width: 1280px) and (min-width: 1025px) {
          .navbar-actions {
            width: 100%;
            overflow-x: auto;
            padding-bottom: 0.25rem;
          }
        }
        @media (min-width: 1281px) {
          .navbar-actions {
            gap: 0.25rem !important;
          }
        }
        @media (max-width: 1024px) {
          .hide-on-mobile {
            display: none !important;
          }
          .mobile-menu-btn {
            display: block !important;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
