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
  },
  updateStatus: async (id, data) => {
    const response = await appointmentApi.patch(`/appointments/${id}/status`, data);
    return response.data;
  },
  getStatusHistories: async (id) => {
    const response = await appointmentApi.get(`/appointments/${id}/status-histories`);
    return response.data;
  },
  remove: async (id) => {
    await appointmentApi.delete(`/appointments/${id}`);
  },
  getNotesByAppointment: async (appointmentId) => {
    const response = await appointmentApi.get(`/appointment-notes/appointment/${appointmentId}`);
    return response.data;
  },
  createNote: async (data) => {
    const response = await appointmentApi.post("/appointment-notes", data);
    return response.data;
  },
  deleteNote: async (id) => {
    await appointmentApi.delete(`/appointment-notes/${id}`);
  }
};
