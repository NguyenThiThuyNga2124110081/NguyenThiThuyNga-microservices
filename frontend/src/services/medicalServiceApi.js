import { doctorApi } from "./api";

export const medicalServiceApi = {
  getAll: async (specialty = "") => {
    const params = specialty ? { specialty } : {};
    const response = await doctorApi.get("/medical-services", { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await doctorApi.get(`/medical-services/${id}`);
    return response.data;
  }
};
