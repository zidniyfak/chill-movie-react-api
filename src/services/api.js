import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

API.interceptors.response.use(
  (response) => {
    console.log(
      `[API] ${response.config.method?.toUpperCase()} ${response.config.url} -> ${response.status}`,
    );
    return response;
  },
  (error) => {
    const { response, config } = error;

    if (response) {
      console.error(
        `[API ERROR] ${config?.method?.toUpperCase()} ${config?.url} -> ${response.status}`,
        response.data,
      );
    } else if (config) {
      console.error(
        `[API ERROR] ${config.method?.toUpperCase()} ${config.url} ->`,
        error.message,
      );
    } else {
      console.error('[API ERROR]', error.message);
    }

    return Promise.reject(error);
  },
);

export const fetchContentsAPI = async () => {
  const { data } = await API.get('/contents');
  return data;
};

export const fetchContentByIdAPI = async (id) => {
  const { data } = await API.get(`/contents/${id}`);
  return data;
};

export const updateContentAPI = async (id, data) => {
  const { data: updated } = await API.put(`/contents/${id}`, data);
  return updated;
};

export const fetchMyListAPI = async () => {
  const { data } = await API.get('/my-list');
  return data;
};

export const addToMyListAPI = async (itemData) => {
  const { data } = await API.post('/my-list', itemData);
  return data;
};

export const removeFromMyListAPI = async (id) => {
  const { data } = await API.delete(`/my-list/${id}`);
  return data;
};

export default API;
