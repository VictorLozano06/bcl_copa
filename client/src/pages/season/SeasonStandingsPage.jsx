import React from 'react';
import { useParams } from 'react-router-dom';
import SponsorAds from '../../components/SponsorAds';
import Standings from '../Standings';
import SeasonSectionPage from './SeasonSectionPage';

const SeasonStandingsPage = () => {
    const { id } = useParams();

    return (
        <SeasonSectionPage title="Clasificacion de temporada">
            <div className="season-grid">
                <div style={{ minWidth: 0 }}>
                    <Standings seasonId={id} />
                </div>
                <div className="season-sidebar">
                    <SponsorAds location="sidebar" />
                </div>
            </div>
            <style>{`
                .season-grid {
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) 300px;
                    gap: 2rem;
                    align-items: start;
                }
                @media (max-width: 1024px) {
                    .season-grid {
                        grid-template-columns: 1fr;
                    }
                    .season-sidebar {
                        display: none;
                    }
                }
            `}</style>
        </SeasonSectionPage>
    );
};

export default SeasonStandingsPage;
