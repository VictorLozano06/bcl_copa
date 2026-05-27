import React from 'react';
import { ChevronDown } from 'lucide-react';

const SeasonSelector = ({ seasons, selectedSeasonId, onSelect }) => {
    if (!seasons || seasons.length === 0) return null;

    return (
        <div style={{ position: 'relative', minWidth: '200px' }}>
            <select
                value={selectedSeasonId}
                onChange={(e) => onSelect(Number(e.target.value))}
                style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    paddingRight: '2.5rem',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-main)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    appearance: 'none',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    fontSize: '0.95rem',
                    fontWeight: '500'
                }}
            >
                {seasons.map((season) => (
                    <option key={season.id_temporada} value={season.id_temporada}>
                        {season.nombre} ({season.ano_inicio}-{season.ano_fin})
                    </option>
                ))}
            </select>
            <ChevronDown
                size={16}
                style={{
                    position: 'absolute',
                    right: '1rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                    color: 'var(--text-muted)'
                }}
            />
        </div>
    );
};

export default SeasonSelector;
