import { patientApi } from "./api";

export const patientService = {
  getAll: async () => (await patientApi.get("/patients")).data,
  search: async (params) => (await patientApi.get("/patients/search", { params })).data,
  getById: async (id) => (await patientApi.get(`/patients/${id}`)).data,
  lookup: async ({ phoneNumber, identityCardNumber }) => {
    const params = {};
    if (phoneNumber) params.phoneNumber = phoneNumber;
    if (identityCardNumber) params.identityCardNumber = identityCardNumber;
    const data = (await patientApi.get("/patients/lookup", { params })).data;
    if (Array.isArray(data)) {
      if (data.length === 0) throw new Error("Không tìm thấy bệnh nhân phù hợp");
      return data[0];
    }
    return data;
  },
  lookupList: async ({ phoneNumber, identityCardNumber }) => {
    const params = {};
    if (phoneNumber) params.phoneNumber = phoneNumber;
    if (identityCardNumber) params.identityCardNumber = identityCardNumber;
    const data = (await patientApi.get("/patients/lookup", { params })).data;
    return Array.isArray(data) ? data : data ? [data] : [];
  },
  create: async (data) => (await patientApi.post("/patients", data)).data,
  update: async (id, data) => (await patientApi.put(`/patients/${id}`, data)).data,
  remove: async (id) => { await patientApi.delete(`/patients/${id}`); },

  // Addresses
  getAllAddresses: async () => (await patientApi.get("/patient-addresses")).data,
  getAddressesByPatient: async (patientId) => (await patientApi.get(`/patient-addresses/patient/${patientId}`)).data,
  createAddress: async (data) => (await patientApi.post("/patient-addresses", data)).data,
  updateAddress: async (id, data) => (await patientApi.put(`/patient-addresses/${id}`, data)).data,
  deleteAddress: async (id) => { await patientApi.delete(`/patient-addresses/${id}`); },

  // Contacts
  getAllContacts: async () => (await patientApi.get("/patient-contacts")).data,
  getContactsByPatient: async (patientId) => (await patientApi.get(`/patient-contacts/patient/${patientId}`)).data,
  createContact: async (data) => (await patientApi.post("/patient-contacts", data)).data,
  updateContact: async (id, data) => (await patientApi.put(`/patient-contacts/${id}`, data)).data,
  deleteContact: async (id) => { await patientApi.delete(`/patient-contacts/${id}`); },

  // Medical Histories
  getAllMedicalHistories: async () => (await patientApi.get("/patient-medical-histories")).data,
  getMedicalHistoriesByPatient: async (patientId) => (await patientApi.get(`/patient-medical-histories/patient/${patientId}`)).data,
  createMedicalHistory: async (data) => (await patientApi.post("/patient-medical-histories", data)).data,
  updateMedicalHistory: async (id, data) => (await patientApi.put(`/patient-medical-histories/${id}`, data)).data,
  deleteMedicalHistory: async (id) => { await patientApi.delete(`/patient-medical-histories/${id}`); },

  // Insurances (BHYT)
  getAllInsurances: async () => (await patientApi.get("/patient-insurances")).data,
  getInsurancesByPatient: async (patientId) => (await patientApi.get(`/patient-insurances/patient/${patientId}`)).data,
  createInsurance: async (data) => (await patientApi.post("/patient-insurances", data)).data,
  updateInsurance: async (id, data) => (await patientApi.put(`/patient-insurances/${id}`, data)).data,
  deleteInsurance: async (id) => { await patientApi.delete(`/patient-insurances/${id}`); },

  // Appointment Histories (RabbitMQ)
  getAllAppointmentHistories: async () => (await patientApi.get("/patient-appointment-histories")).data,
  getAppointmentHistoriesByPatient: async (patientId) => (await patientApi.get(`/patient-appointment-histories/patient/${patientId}`)).data,
  deleteAppointmentHistory: async (id) => { await patientApi.delete(`/patient-appointment-histories/${id}`); }
};
