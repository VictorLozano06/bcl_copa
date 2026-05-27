// client/src/services/matchService.js
import apiClient from './apiClient';

const matchService = {
    async getDetails(id) {
        return await apiClient.get(`/match_details.php?id=${id}`);
    },

    async getH2H(team1, team2) {
        return await apiClient.get(`/h2h.php?team1=${team1}&team2=${team2}`);
    },

    async getMVPStatus(matchId) {
        return await apiClient.get(`/mvp_status.php?id_partido=${matchId}`);
    },

    async voteMVP(matchId, playerId) {
        return await apiClient.post('/vote_mvp.php', { id_partido: matchId, id_jugador: playerId });
    }
};

export default matchService;
