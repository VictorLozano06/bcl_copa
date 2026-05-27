import apiClient from './apiClient';

const rulesService = {
    async getPublicRules() {
        return await apiClient.get('/rules.php');
    },

    async getAdminRules() {
        return await apiClient.get('/admin/rules.php');
    },

    async saveRules(data) {
        return await apiClient.post('/admin/rules.php', data);
    }
};

export default rulesService;
