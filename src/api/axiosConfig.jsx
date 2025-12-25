import axios from "axios";

/* ======================
   Axios Instance
====================== */
const api = axios.create({
  baseURL: "https://jsonplaceholder.typicode.com",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/* ======================
   Retry Configuration
====================== */
const MAX_RETRY = 2;
const delay = (ms) => new Promise((res) => setTimeout(res, ms));

/* ======================
   Request Interceptor
====================== */
api.interceptors.request.use(
  (config) => {
    console.log(
      `[REQUEST] ${config.method.toUpperCase()} ${config.url}`,
      config
    );
    return config;
  },
  (error) => Promise.reject(error)
);

/* ======================
   Response Interceptor
   (Logging + Retry)
====================== */
api.interceptors.response.use(
  (response) => {
    console.log(
      `[RESPONSE] ${response.status} ${response.config.url}`,
      response.data
    );
    return response;
  },
  async (error) => {
    const config = error.config;

    if (!config) return Promise.reject(error);

    config.__retryCount = config.__retryCount || 0;

    if (config.__retryCount < MAX_RETRY) {
      config.__retryCount += 1;
      console.log(`Retrying request (${config.__retryCount})...`);
      await delay(500);
      return api(config);
    }

    return Promise.reject(error);
  }
);

/* ======================
   Cancel Token Helpers
====================== */
export const createCancelSource = () => axios.CancelToken.source();
export const isCancel = (error) => axios.isCancel(error);

export default api;
