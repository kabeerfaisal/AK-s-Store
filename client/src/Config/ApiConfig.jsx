import axios from 'axios'


let api = axios.create({
    baseURL: import.meta.env.VITE_backend_url,
    timeout: 90000,
    headers: {
        'Content-Type': 'application/json',
    }
})


api.interceptors.request.use(
    (config)=>{
        try {
            const token = localStorage.getItem('token')
            if (token) {
                config.headers.Authorization = `Bearer ${token}`
            }
            return config
            
        } catch (error) {
           return Promise.reject(error)
           console.log("catch error:", error) 
        }
    }
)

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const safeGet = async (url, config = {}) => {
    try {
        return await api.get(url, config);
    } catch (error) {
        const shouldRetry = !error.response || [502, 503, 504].includes(error.response.status);

        if (shouldRetry) {
            throw error
        }

        console.log('Backend may be waking up. Retrying GET request...');

        await delay(5000); // Wait for 2 seconds before retrying

        return await api.get(url, config);
    }
}

export default api

