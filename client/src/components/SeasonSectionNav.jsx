import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Trophy, Calendar, Users, Activity, Scale } from 'lucide-react';

const items = [
    { id: 'standings', label: 'Clasificacion', icon: Trophy },
    { id: 'bracket', label: 'Eliminatorias', icon: Scale },
    { id: 'matches', label: 'Partidos', icon: Calendar },
    { id: 'teams', label: 'Equipos', icon: Users },
    { id: 'scorers', label: 'Goleadores', icon: Activity }
];

const SeasonSectionNav = ({ seasonId }) => {
    const location = useLocation();

    return (
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
            {items.map((item) => {
                const Icon = item.icon;
                const path = `/season/${seasonId}/${item.id}`;
                const active = location.pathname === path;

                return (
                    <Link
                        key={item.id}
                        to={path}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            whiteSpace: 'nowrap',
                            padding: '0.85rem 1rem',
                            borderRadius: '999px',
                            border: active ? '1px solid var(--primary)' : '1px solid var(--border)',
                            background: active ? 'rgba(212, 175, 55, 0.12)' : 'rgba(255,255,255,0.04)',
                            color: active ? 'var(--primary)' : 'white',
                            fontWeight: active ? '700' : '500'
                        }}
                    >
                        <Icon size={16} />
                        <span>{item.label}</span>
                    </Link>
                );
            })}
        </div>
    );
};

export default SeasonSectionNav;
