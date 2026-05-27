import React from 'react';
import { useParams } from 'react-router-dom';
import Matches from '../Matches';
import SeasonSectionPage from './SeasonSectionPage';

const SeasonMatchesPage = () => {
    const { id } = useParams();

    return (
        <SeasonSectionPage title="Partidos de temporada">
            <Matches seasonId={id} />
        </SeasonSectionPage>
    );
};

export default SeasonMatchesPage;
