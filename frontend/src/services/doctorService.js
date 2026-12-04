import { doctorApi } from "./api";

export const doctorService = {
  getAll: async (specialty = "") => {
    const params = specialty ? { specialty } : {};
    return (await doctorApi.get("/doctors", { params })).data;
  },
  getById: async (id) => (await doctorApi.get(`/doctors/${id}`)).data,
  create: async (data) => (await doctorApi.post("/doctors", data)).data,
  update: async (id, data) => (await doctorApi.put(`/doctors/${id}`, data)).data,
  remove: async (id) => { await doctorApi.delete(`/doctors/${id}`); },

  // Specialties
  getSpecialties: async () => (await doctorApi.get("/specialties")).data,
  getSpecialtyById: async (id) => (await doctorApi.get(`/specialties/${id}`)).data,
  createSpecialty: async (data) => (await doctorApi.post("/specialties", data)).data,
  updateSpecialty: async (id, data) => (await doctorApi.put(`/specialties/${id}`, data)).data,
  deleteSpecialty: async (id) => { await doctorApi.delete(`/specialties/${id}`); },

  // Doctor Schedules
  getSchedules: async (date = "") => {
    const params = date ? { date } : {};
    return (await doctorApi.get("/doctor-schedules", { params })).data;
  },
  getSchedulesByDoctor: async (doctorId) => (await doctorApi.get(`/doctor-schedules/doctor/${doctorId}`)).data,
  createSchedule: async (data) => (await doctorApi.post("/doctor-schedules", data)).data,
  updateSchedule: async (id, data) => (await doctorApi.put(`/doctor-schedules/${id}`, data)).data,
  deleteSchedule: async (id) => { await doctorApi.delete(`/doctor-schedules/${id}`); }
};
