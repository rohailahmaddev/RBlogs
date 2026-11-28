import axios from "axios";
import { toast } from "sonner";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});


const WRITE_METHODS = ["post", "put", "patch", "delete"];
api.interceptors.response.use(
  (response) => {
    const method = response.config.method?.toLowerCase();
    const message = response.data?.message;
    if (message && WRITE_METHODS.includes(method) && !response.config.silent) {
      toast.success(message);
    }

    return response;
  },
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      "Something went wrong";

    if (!error.config?.silent) {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

export default api;