import { examinationApi } from "./api";

export const examinationService = {
  getAll: async () => (await examinationApi.get("/examinations")).data,
  search: async (params) => (await examinationApi.get("/examinations/search", { params })).data,
  getById: async (id) => (await examinationApi.get(`/examinations/${id}`)).data,
  getByPatient: async (patientId) => (await examinationApi.get(`/examinations/patient/${patientId}`)).data,
  create: async (data) => (await examinationApi.post("/examinations", data)).data,
  update: async (id, data) => (await examinationApi.put(`/examinations/${id}`, data)).data,
  complete: async (id) => (await examinationApi.patch(`/examinations/${id}/complete`)).data,
  remove: async (id) => { await examinationApi.delete(`/examinations/${id}`); },

  // Medical Records
  getAllRecords: async () => (await examinationApi.get("/medical-records")).data,
  getRecordsByPatient: async (patientId) => (await examinationApi.get(`/medical-records/patient/${patientId}`)).data,
  createRecord: async (data) => (await examinationApi.post("/medical-records", data)).data,
  updateRecord: async (id, data) => (await examinationApi.put(`/medical-records/${id}`, data)).data,
  deleteRecord: async (id) => { await examinationApi.delete(`/medical-records/${id}`); },

  // Diagnoses & Notes
  getDiagnosesByExam: async (examId) => (await examinationApi.get(`/diagnoses/examination/${examId}`)).data,
  createDiagnosis: async (data) => (await examinationApi.post("/diagnoses", data)).data,
  deleteDiagnosis: async (id) => { await examinationApi.delete(`/diagnoses/${id}`); },
  getNotesByExam: async (examId) => (await examinationApi.get(`/examination-notes/examination/${examId}`)).data,
  createNote: async (data) => (await examinationApi.post("/examination-notes", data)).data,
  deleteNote: async (id) => { await examinationApi.delete(`/examination-notes/${id}`); },

  // Prescriptions
  getAllPrescriptions: async () => (await examinationApi.get("/prescriptions")).data,
  searchPrescriptions: async (params) => (await examinationApi.get("/prescriptions/search", { params })).data,
  getPrescriptionById: async (id) => (await examinationApi.get(`/prescriptions/${id}`)).data,
  getPrescriptionsByPatient: async (patientId) => (await examinationApi.get(`/prescriptions/patient/${patientId}`)).data,
  getPrescriptionsByExam: async (examId) => (await examinationApi.get(`/prescriptions/examination/${examId}`)).data,
  createPrescription: async (data) => (await examinationApi.post("/prescriptions", data)).data,
  updatePrescription: async (id, data) => (await examinationApi.put(`/prescriptions/${id}`, data)).data,
  deletePrescription: async (id) => { await examinationApi.delete(`/prescriptions/${id}`); }
};
