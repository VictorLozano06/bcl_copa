// client/src/services/apiClient.js

const BASE_URL = '/api';

const apiClient = {
    async request(endpoint, options = {}) {
        const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;

        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
            },
            // CRITICAL: Esto permite que el navegador envíe y reciba cookies de sesión (SESSIONS)
            credentials: 'include',
            ...options
        };

        try {
            const response = await fetch(url, defaultOptions);
            const text = await response.text();
            let data;
            try {
                data = JSON.parse(text);
            } catch (e) {
                console.error("Invalid response format:", text.substring(0, 100));
                throw new Error("Respuesta del servidor no válida (no es JSON).");
            }

            if (!response.ok) {
                throw new Error(data.error || data.message || `Error ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            throw error;
        }
    },

    get(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'GET' });
    },

    post(endpoint, data, options = {}) {
        return this.request(endpoint, {
            ...options,
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    put(endpoint, data, options = {}) {
        return this.request(endpoint, {
            ...options,
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    delete(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'DELETE' });
    }
};

export default apiClient;
