// client/src/services/teamService.js
import apiClient from './apiClient';

const teamService = {
    async getAll(seasonId = null) {
        const url = seasonId ? `/teams.php?season_id=${seasonId}` : '/teams.php';
        return await apiClient.get(url);
    },

    async getDetails(id, seasonId = null) {
        const url = seasonId ? `/team_details.php?id=${id}&season_id=${seasonId}` : `/team_details.php?id=${id}`;
        return await apiClient.get(url);
    }
};

export default teamService;
