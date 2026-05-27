import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import SeasonSectionNav from '../../components/SeasonSectionNav';

const SeasonSectionPage = ({ title, children }) => {
    const { id } = useParams();

    return (
        <div className="container animate-fade-in">
            <Helmet>
                <title>{title} | Liga BCL</title>
                <link rel="canonical" href={`https://www.badajozchampionsleague.com/season/${id}`} />
            </Helmet>

            <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <h1 className="title-gradient" style={{ fontSize: '2.5rem', margin: 0 }}>{title}</h1>
                <Link to="/seasons" className="btn" style={{ background: 'rgba(255,255,255,0.1)' }}>Cambiar temporada</Link>
            </div>

            <SeasonSectionNav seasonId={id} />
            {children}
        </div>
    );
};

export default SeasonSectionPage;
