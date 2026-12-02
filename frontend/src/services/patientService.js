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
  },
  update: async (id, data) => {
    const response = await patientApi.put(`/patients/${id}`, data);
    return response.data;
  },
  remove: async (id) => {
    await patientApi.delete(`/patients/${id}`);
  },
  getAddressesByPatient: async (patientId) => {
    const response = await patientApi.get(`/patient-addresses/patient/${patientId}`);
    return response.data;
  },
  createAddress: async (data) => {
    const response = await patientApi.post("/patient-addresses", data);
    return response.data;
  },
  getContactsByPatient: async (patientId) => {
    const response = await patientApi.get(`/patient-contacts/patient/${patientId}`);
    return response.data;
  },
  createContact: async (data) => {
    const response = await patientApi.post("/patient-contacts", data);
    return response.data;
  },
  getMedicalHistoriesByPatient: async (patientId) => {
    const response = await patientApi.get(`/patient-medical-histories/patient/${patientId}`);
    return response.data;
  },
  createMedicalHistory: async (data) => {
    const response = await patientApi.post("/patient-medical-histories", data);
    return response.data;
  }
};
