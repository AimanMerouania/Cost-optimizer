import axios from 'axios';

const api = axios.create({
    baseURL: `http://${window.location.hostname}:8081/api`,
});

// Interceptor to add JWT token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Interceptor to handle authentication errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Sur la page de connexion, un 401 veut dire « mauvais identifiants » : la page affiche elle-même l'erreur.
        if (error.response?.status === 401 && window.location.pathname !== '/login') {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
