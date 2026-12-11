import axios from "axios";

// Kết nối Patient Service (Port 8081)
export const patientApi = axios.create({
  baseURL: import.meta.env.VITE_PATIENT_API_URL || "http://localhost:8081/api",
  timeout: 10000
});

// Kết nối Appointment Service (Port 8082)
export const appointmentApi = axios.create({
  baseURL: import.meta.env.VITE_APPOINTMENT_API_URL || "http://localhost:8082/api",
  timeout: 10000
});

// Kết nối Doctor / Employee Service (Port 8083)
export const doctorApi = axios.create({
  baseURL: import.meta.env.VITE_DOCTOR_API_URL || "http://localhost:8083/api",
  timeout: 10000
});

// Kết nối Examination Service (Port 8084)
export const examinationApi = axios.create({
  baseURL: import.meta.env.VITE_EXAMINATION_API_URL || "http://localhost:8084/api",
  timeout: 10000
});

// Kết nối Pharmacy Service (Port 8085)
export const pharmacyApi = axios.create({
  baseURL: import.meta.env.VITE_PHARMACY_API_URL || "http://localhost:8085/api",
  timeout: 10000
});

// Kết nối Billing Service (Port 8086)
export const billingApi = axios.create({
  baseURL: import.meta.env.VITE_BILLING_API_URL || "http://localhost:8086/api",
  timeout: 10000
});
