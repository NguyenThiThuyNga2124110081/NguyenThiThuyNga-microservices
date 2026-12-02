import { appointmentApi } from "./api";

export const appointmentService = {
  getAll: async () => {
    const response = await appointmentApi.get("/appointments");
    return response.data;
  },
  getById: async (id) => {
    const response = await appointmentApi.get(`/appointments/${id}`);
    return response.data;
  },
  getByPatientId: async (patientId) => {
    const response = await appointmentApi.get(`/appointments/patient/${patientId}`);
    return response.data;
  },
  getFullDetails: async (id) => {
    const response = await appointmentApi.get(`/appointments/${id}/full-details`);
    return response.data;
  },
  create: async (data) => {
    const response = await appointmentApi.post("/appointments", data);
    return response.data;
  }
};
