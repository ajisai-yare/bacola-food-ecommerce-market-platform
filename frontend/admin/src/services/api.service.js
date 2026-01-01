import axios from 'axios';

axios.defaults.withCredentials = true;
axios.defaults.credentials = 'include';

const commonConfig = {
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
};

const formDataConfig = {
    headers: {
        'Content-Type': 'multipart/form-data',
        Accept: 'application/json',
    },
};

export default (baseURL) => {
    const jsonInstance = axios.create({
        baseURL: import.meta.env.MODE === 'development'
            ? `${import.meta.env.VITE_DEVELOPMENT_BACKEND_URL}${baseURL}`
            : `${import.meta.env.VITE_PRODUCTION_BACKEND_URL}${baseURL}`,
        ...commonConfig,
    });

    // Interceptor tự động gắn token từ localStorage
    jsonInstance.interceptors.request.use((config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });

    const formDataInstance = axios.create({
        baseURL: import.meta.env.MODE === 'development'
            ? `${import.meta.env.VITE_DEVELOPMENT_BACKEND_URL}${baseURL}`
            : `${import.meta.env.VITE_PRODUCTION_BACKEND_URL}${baseURL}`,
        ...formDataConfig,
    });

    // Nếu muốn, bạn cũng có thể gắn token cho formData
    formDataInstance.interceptors.request.use((config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });

    return {
        json: jsonInstance,
        formData: formDataInstance,
    };
};