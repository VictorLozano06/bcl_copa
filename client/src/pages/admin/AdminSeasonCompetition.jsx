import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Shield, Trophy } from 'lucide-react';
import AdminCompetitionManager from './AdminCompetitionManager';
import AdminSubnav from '../../components/AdminSubnav';

const AdminSeasonCompetition = () => {
    const { id } = useParams();

    return (
        <div className="container animate-fade-in" style={{ padding: '2rem' }}>
            <Link to="/admin/seasons" style={{ display: 'block', marginBottom: '1.5rem', color: 'var(--text-muted)' }}>&larr; Volver a temporadas</Link>
            <h1 className="title-gradient" style={{ marginBottom: '1.5rem' }}>Competicion de la temporada</h1>

            <AdminSubnav items={[
                { path: `/admin/season/${id}/teams`, label: 'Equipos', icon: <Shield size={16} /> },
                { path: `/admin/season/${id}/competition`, label: 'Competicion', icon: <Trophy size={16} /> }
            ]} />

            <AdminCompetitionManager seasonId={id} />
        </div>
    );
};

export default AdminSeasonCompetition;
