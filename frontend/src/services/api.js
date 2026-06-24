import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://systeme-bancaire-backend.onrender.com/api',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000 // 10 secondes timeout
});

// Intercepteur de requêtes - ajoute le token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur de réponses - gestion des erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      alert('La requête a expiré. Vérifiez votre connexion.');
      return Promise.reject(error);
    }
    
    if (!error.response) {
      alert('Erreur réseau. Le serveur backend est-il démarré ?');
      return Promise.reject(error);
    }

    const { status, data } = error.response;

    switch (status) {
      case 401:
        localStorage.removeItem('token');
        delete api.defaults.headers.common['Authorization'];
        window.location.href = '/login';
        break;
      case 403:
        alert('Accès refusé');
        break;
      case 404:
        console.error('Ressource non trouvée:', data?.error);
        break;
      case 400:
        // Validation errors - retourner pour gestion dans le composant
        break;
      case 500:
        alert('Erreur serveur interne');
        break;
      default:
        console.error('Erreur API:', data?.error || error.message);
    }

    return Promise.reject(error);
  }
);

export default api;