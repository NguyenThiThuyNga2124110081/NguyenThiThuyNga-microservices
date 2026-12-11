import { appointmentApi } from "./api";

export const appointmentService = {
  getAll: async () => (await appointmentApi.get("/appointments")).data,
  search: async (params) => (await appointmentApi.get("/appointments/search", { params })).data,
  getById: async (id) => (await appointmentApi.get(`/appointments/${id}`)).data,
  getByPatientId: async (patientId) => (await appointmentApi.get(`/appointments/patient/${patientId}`)).data,
  getFullDetails: async (id) => (await appointmentApi.get(`/appointments/${id}/full-details`)).data,
  create: async (data) => (await appointmentApi.post("/appointments", data)).data,
  update: async (id, data) => (await appointmentApi.put(`/appointments/${id}`, data)).data,
  updateStatus: async (id, data) => (await appointmentApi.patch(`/appointments/${id}/status`, data)).data,
  confirm: async (id, data = {}) => (await appointmentApi.patch(`/appointments/${id}/confirm`, data)).data,
  checkIn: async (id, data = {}) => (await appointmentApi.patch(`/appointments/${id}/check-in`, data)).data,
  cancel: async (id, data = {}) => (await appointmentApi.patch(`/appointments/${id}/cancel`, data)).data,
  remove: async (id) => { await appointmentApi.delete(`/appointments/${id}`); },

  // Appointment Details
  getAllDetails: async () => (await appointmentApi.get("/appointment-details")).data,
  getDetailsByAppointment: async (appointmentId) => (await appointmentApi.get(`/appointment-details/appointment/${appointmentId}`)).data,
  createDetail: async (data) => (await appointmentApi.post("/appointment-details", data)).data,
  updateDetail: async (id, data) => (await appointmentApi.put(`/appointment-details/${id}`, data)).data,
  deleteDetail: async (id) => { await appointmentApi.delete(`/appointment-details/${id}`); },

  // Appointment Notes
  getAllNotes: async () => (await appointmentApi.get("/appointment-notes")).data,
  getNotesByAppointment: async (appointmentId) => (await appointmentApi.get(`/appointment-notes/appointment/${appointmentId}`)).data,
  createNote: async (data) => (await appointmentApi.post("/appointment-notes", data)).data,
  updateNote: async (id, data) => (await appointmentApi.put(`/appointment-notes/${id}`, data)).data,
  deleteNote: async (id) => { await appointmentApi.delete(`/appointment-notes/${id}`); },

  // Status Histories
  getAllStatusHistories: async () => (await appointmentApi.get("/appointment-status-histories")).data,
  getStatusHistories: async (id) => (await appointmentApi.get(`/appointments/${id}/status-histories`)).data
};
