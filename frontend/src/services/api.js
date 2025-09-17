import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://10.0.2.2:8000';
// 'http://10.0.2.2:8000'
// 'http://127.0.0.1:8000'
// 'http://localhost:8000/'
// 'http://10.0.201.5:8000'

const api = axios.create({
  baseURL: API_URL + '/api/',
  timeout: 10000,
});

api.interceptors.request.use(async config => {
  const token = await AsyncStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let failedQveve = []; //qveve queue

const processQueue = (error, token = null) => {
  failedQveve.forEach(prom => {
    if (error) prom.reject(еrror);
    else prom.resolve(token);
  });
  failedQveve = [];
};

api.interceptors.response.use(
  response => response,
  async error => {
    const ogRequest = error.config;
    if (!ogRequest) return Promise.reject(error);

    const status = error.response ? error.response.status : null;
    if (status === 401 && !ogRequest._retry) {
      ogRequest._retry = true;

      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQveve
            .push({ resolve, reject })
            .then(token => {
              ogRequest.headers.Authorization = 'Bearer' + token;
              return api(ogRequest);
            })
            .catch(err => Promise.reject(err));
        });
      }

      isRefreshing = true;
      try {
        const refresh = await AsyncStorage.getItem('refreshToken');
        if (!refresh) {
          isRefreshing = false;
          return Promise.reject(error);
        }

        const resp = await axios.post(API_URL + '/api/token/refresh/', {
          refresh,
        });
        const newAccess = resp.data.access;
        await AsyncStorage.setItem('accessToken', newAccess);

        api.defaults.headers.common['Authorization'] = 'Bearer ' + newAccess;
        processQueue(null, newAccess);
        return api(ogRequest);
      } catch (err) {
        processQueue(err, null);
        await AsyncStorage.removeItem('accessToken');
        await AsyncStorage.removeItem('refreshToken');
        isRefreshing = false;
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;
