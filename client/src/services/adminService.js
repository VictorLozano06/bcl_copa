// client/src/services/adminService.js
import apiClient from './apiClient';

const adminService = {
    // Equipos
    async getTeams() {
        return await apiClient.get('/admin/teams.php');
    },
    async createTeam(data) {
        return await apiClient.post('/admin/teams.php', data);
    },
    async updateTeam(data) {
        return await apiClient.put('/admin/teams.php', data);
    },
    async deleteTeam(id) {
        return await apiClient.delete(`/admin/teams.php?id=${id}`);
    },

    // Temporadas y Fases
    async getSeasons() {
        return await apiClient.get('/admin/seasons.php');
    },
    async createSeason(data) {
        return await apiClient.post('/admin/seasons.php', data);
    },
    async updateSeason(data) {
        return await apiClient.put('/admin/seasons.php', data);
    },
    async deleteSeason(id) {
        return await apiClient.delete(`/admin/seasons.php?id=${id}`);
    },

    // Noticias
    async getNews() {
        return await apiClient.get('/admin/news_mgmt.php');
    },
    async postNews(data) {
        return await apiClient.post('/admin/news_mgmt.php', { ...data, action: 'create' });
    },
    async updateNews(data) {
        return await apiClient.post('/admin/news_mgmt.php', { ...data, action: 'update' });
    },
    async deleteNews(id) {
        return await apiClient.post('/admin/news_mgmt.php', { id_noticia: id, action: 'delete' });
    },

    // Usuarios
    async getUsers() {
        return await apiClient.get('/admin/user_mgmt.php');
    },
    async updateUser(data) {
        return await apiClient.post('/admin/user_mgmt.php', data);
    },
    async deleteUser(id) {
        return await apiClient.delete(`/admin/user_mgmt.php?id=${id}`);
    },

    // Solicitudes (Inscripciones y Patrocinios)
    async getRequests() {
        return await apiClient.get('/admin/requests_mgmt.php?action=list');
    },
    async deleteTeamRequest(id) {
        return await apiClient.get(`/admin/requests_mgmt.php?action=delete_team&id=${id}`);
    },
    async deleteSponsorRequest(id) {
        return await apiClient.get(`/admin/requests_mgmt.php?action=delete_sponsor&id=${id}`);
    },

    // Patrocinadores
    async getSponsors() {
        return await apiClient.get('/admin/patrocinadores.php');
    },
    async createSponsor(data) {
        return await apiClient.post('/admin/patrocinadores.php', { ...data, action: 'create' });
    },
    async updateSponsor(data) {
        return await apiClient.post('/admin/patrocinadores.php', { ...data, action: 'update' });
    },
    async deleteSponsor(id) {
        return await apiClient.post('/admin/patrocinadores.php', { id_patrocinador: id, action: 'delete' });
    },

    // Normas
    async getRules() {
        return await apiClient.get('/admin/rules.php');
    },
    async saveRules(data) {
        return await apiClient.post('/admin/rules.php', data);
    },

    // Plantillas y Jugadores
    async getSquad(teamId) {
        return await apiClient.get(`/admin/squad.php?id_equipo_temporada=${teamId}`);
    },
    async addPlayer(data) {
        return await apiClient.post('/admin/squad.php', data);
    },
    async updatePlayer(data) {
        return await apiClient.put('/admin/squad.php', data);
    },
    async deletePlayer(id) {
        return await apiClient.delete(`/admin/squad.php?id=${id}`);
    },
    async bulkImportPlayers(data) {
        return await apiClient.post('/admin/bulk_players.php', data);
    },

    // Jugadores Globales (por equipo)
    async getGlobalPlayers(teamId) {
        return await apiClient.get(`/admin/players.php?id_equipo=${teamId}`);
    },
    async addGlobalPlayer(data) {
        return await apiClient.post('/admin/players.php', data);
    },
    async deleteGlobalPlayer(id) {
        return await apiClient.delete(`/admin/players.php?id=${id}`);
    },

    // Gestión de Partidos
    async getAdminMatch(id) {
        return await apiClient.get(`/admin/match_mgmt.php?id=${id}`);
    },
    async updateMatchInfo(data) {
        return await apiClient.post('/admin/match_mgmt.php', { ...data, action: 'update_match_info' });
    },
    async addMatchEvent(data) {
        return await apiClient.post('/admin/match_mgmt.php', { ...data, action: 'add_event' });
    },
    async deleteMatchEvent(id) {
        return await apiClient.post('/admin/match_mgmt.php', { id_evento: id, action: 'delete_event' });
    },
    async forfeitMatch(data) {
        return await apiClient.post('/admin/match_mgmt.php', { ...data, action: 'forfeit_match' });
    },
    async finishMatch(id) {
        return await apiClient.post('/admin/match_mgmt.php', { id_partido: id, action: 'finish_match' });
    },

    // Equipos de Temporada
    async getSeasonTeams(seasonId) {
        return await apiClient.get(`/admin/season_teams.php?id_temporada=${seasonId}`);
    },
    async addTeamToSeason(data) {
        return await apiClient.post('/admin/season_teams.php', data);
    },
    async removeTeamFromSeason(id_et) {
        return await apiClient.delete(`/admin/season_teams.php?id=${id_et}`);
    },

    // Competición (Fases, Jornadas, Rondas, Partidos)
    async getPhases(seasonId) {
        return await apiClient.get(`/admin/phases.php?id_temporada=${seasonId}`);
    },
    async createPhase(data) {
        return await apiClient.post('/admin/phases.php', data);
    },
    async deletePhase(id) {
        return await apiClient.delete(`/admin/phases.php?id=${id}`);
    },
    async addJornada(data) {
        return await apiClient.post('/admin/jornadas.php', data);
    },
    async deleteJornada(id) {
        return await apiClient.delete(`/admin/jornadas.php?id=${id}`);
    },
    async addRonda(data) {
        return await apiClient.post('/admin/rounds.php', data);
    },
    async deleteRonda(id) {
        return await apiClient.delete(`/admin/rounds.php?id=${id}`);
    },
    async createMatchManual(data) {
        return await apiClient.post('/admin/match_manual.php', data);
    },
    async deleteMatch(id) {
        return await apiClient.delete(`/admin/matches.php?id=${id}`);
    }
};

export default adminService;
