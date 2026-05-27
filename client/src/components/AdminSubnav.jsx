import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const AdminSubnav = ({ items }) => {
    const location = useLocation();

    return (
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
            {items.map((item) => {
                const active = location.pathname === item.path;

                return (
                    <Link
                        key={item.path}
                        to={item.path}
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
                        {item.icon}
                        <span>{item.label}</span>
                    </Link>
                );
            })}
        </div>
    );
};

export default AdminSubnav;
