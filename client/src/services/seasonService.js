// client/src/services/seasonService.js
import apiClient from './apiClient';

const seasonService = {
    async getAll() {
        return await apiClient.get('/seasons.php');
    },

    async getStandings(seasonId) {
        return await apiClient.get(`/standings.php?id_temporada=${seasonId}`);
    },

    async getMatches(seasonId) {
        return await apiClient.get(`/matches.php?id_temporada=${seasonId}`);
    },

    async getScorers(seasonId) {
        return await apiClient.get(`/scorers.php?season_id=${seasonId}`);
    }
};

export default seasonService;
