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
  getSchedules: async (date = "") => {
    const params = date ? { date } : {};
    const response = await doctorApi.get("/doctor-schedules", { params });
    return response.data;
  },
  getSchedulesByDoctor: async (doctorId) => {
    const response = await doctorApi.get(`/doctor-schedules/doctor/${doctorId}`);
    return response.data;
  }
};
