// client/src/services/playerService.js
import apiClient from './apiClient';

const playerService = {
    async getAll() {
        return await apiClient.get('/players.php');
    },

    async getDetails(id) {
        return await apiClient.get(`/player_details.php?id=${id}`);
    },

    async getFreeAgents() {
        return await apiClient.get('/free_agents.php');
    },

    async requestJoin(data) {
        return await apiClient.post('/join_request.php', data);
    },

    async postFreeAgent(data) {
        return await apiClient.post('/free_agents.php', data);
    }
};

export default playerService;
