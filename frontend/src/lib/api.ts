import axios from 'axios';

// Decision: axios over fetch for interceptors + consistent error unwrapping.
// The interceptor throws a plain Error so every caller gets a string message, not AxiosError.
export const api = axios.create({ baseURL: '/api' });

api.interceptors.response.use(
  r => r,
  err => {
    const msg = err.response?.data?.error ?? err.message ?? 'Request failed';
    throw new Error(msg);
  }
);
