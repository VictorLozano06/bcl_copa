// client/src/services/authService.js
import apiClient from './apiClient';

const authService = {
    async login(username, password) {
        const data = await apiClient.post('/login.php', { username, password });
        if (data.success) {
            localStorage.setItem('user_data', JSON.stringify(data.user));
            localStorage.setItem('admin_auth', data.role === 'admin' ? 'true' : 'false');
        }
        return data;
    },

    async googleLogin(payload) {
        const data = await apiClient.post('/google_auth.php', payload);
        if (data.success) {
            localStorage.setItem('user_data', JSON.stringify(data.user));
            localStorage.setItem('admin_auth', data.role === 'admin' ? 'true' : 'false');
        }
        return data;
    },

    async logout() {
        await apiClient.get('/logout.php');
        localStorage.removeItem('user_data');
        localStorage.removeItem('admin_auth');
    },

    async checkAuth() {
        try {
            return await apiClient.get('/auth_status.php');
        } catch (error) {
            return { authenticated: false, isAdmin: false };
        }
    },

    async register(userData) {
        return await apiClient.post('/register.php', userData);
    }
};

export default authService;
