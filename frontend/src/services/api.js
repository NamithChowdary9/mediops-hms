import axios from 'axios';

const API = axios.create({
  baseURL: '/api'
});

API.interceptors.request.use((req) => {
  const user = localStorage.getItem('mediopsUser');
  if (user) {
    req.headers.Authorization = `Bearer ${JSON.parse(user).token}`;
  }
  return req;
});

export const loginUser = (data) => API.post('/auth/login', data);
export const registerUser = (data) => API.post('/auth/register', data);
export const getProfile = () => API.get('/auth/profile');

export default API;