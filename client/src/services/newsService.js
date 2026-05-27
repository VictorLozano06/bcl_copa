// client/src/services/newsService.js
import apiClient from './apiClient';

const newsService = {
    async getAll(limit = 20) {
        return await apiClient.get(`/news.php?action=list&limit=${limit}`);
    },

    async getDetails(id) {
        return await apiClient.get(`/news.php?action=detail&id=${id}`);
    }
};

export default newsService;
