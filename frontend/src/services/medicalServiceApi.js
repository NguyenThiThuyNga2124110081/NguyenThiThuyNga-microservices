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
  },
  create: async (data) => {
    const response = await doctorApi.post("/medical-services", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await doctorApi.put(`/medical-services/${id}`, data);
    return response.data;
  },
  remove: async (id) => {
    await doctorApi.delete(`/medical-services/${id}`);
  }
};
