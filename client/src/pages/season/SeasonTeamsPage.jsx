import React from 'react';
import { useParams } from 'react-router-dom';
import Teams from '../Teams';
import SeasonSectionPage from './SeasonSectionPage';

const SeasonTeamsPage = () => {
    const { id } = useParams();

    return (
        <SeasonSectionPage title="Equipos de temporada">
            <Teams seasonId={id} />
        </SeasonSectionPage>
    );
};

export default SeasonTeamsPage;
