import React from 'react';
import { useParams } from 'react-router-dom';
import SeasonScorers from '../SeasonScorers';
import SeasonSectionPage from './SeasonSectionPage';

const SeasonScorersPage = () => {
    const { id } = useParams();

    return (
        <SeasonSectionPage title="Goleadores de temporada">
            <SeasonScorers seasonId={id} />
        </SeasonSectionPage>
    );
};

export default SeasonScorersPage;
