import React from 'react';
import { useParams } from 'react-router-dom';
import Bracket from '../../components/Bracket';
import SeasonSectionPage from './SeasonSectionPage';

const SeasonBracketPage = () => {
    const { id } = useParams();

    return (
        <SeasonSectionPage title="Eliminatorias de temporada">
            <Bracket seasonId={id} />
        </SeasonSectionPage>
    );
};

export default SeasonBracketPage;
