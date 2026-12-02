import { doctorApi } from "./api";

export const doctorService = {
  getAll: async (specialty = "") => {
    const params = specialty ? { specialty } : {};
    const response = await doctorApi.get("/doctors", { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await doctorApi.get(`/doctors/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await doctorApi.post("/doctors", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await doctorApi.put(`/doctors/${id}`, data);
    return response.data;
  },
  remove: async (id) => {
    await doctorApi.delete(`/doctors/${id}`);
  },
  getSchedules: async (date = "") => {
    const params = date ? { date } : {};
    const response = await doctorApi.get("/doctor-schedules", { params });
    return response.data;
  },
  getSchedulesByDoctor: async (doctorId) => {
    const response = await doctorApi.get(`/doctor-schedules/doctor/${doctorId}`);
    return response.data;
  },
  createSchedule: async (data) => {
    const response = await doctorApi.post("/doctor-schedules", data);
    return response.data;
  },
  updateSchedule: async (id, data) => {
    const response = await doctorApi.put(`/doctor-schedules/${id}`, data);
    return response.data;
  },
  deleteSchedule: async (id) => {
    await doctorApi.delete(`/doctor-schedules/${id}`);
  }
};
