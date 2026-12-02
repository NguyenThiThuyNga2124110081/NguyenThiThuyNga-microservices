import { patientApi } from "./api";

export const patientService = {
  getAll: async () => {
    const response = await patientApi.get("/patients");
    return response.data;
  },
  getById: async (id) => {
    const response = await patientApi.get(`/patients/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await patientApi.post("/patients", data);
    return response.data;
  }
};
