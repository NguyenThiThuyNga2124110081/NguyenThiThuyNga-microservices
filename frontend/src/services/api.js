import axios from "axios";

const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL || "http://localhost:8080/api";

// Kết nối Patient Service qua API Gateway (Port 8080 -> patient-service:8081)
export const patientApi = axios.create({
  baseURL: import.meta.env.VITE_PATIENT_API_URL || API_GATEWAY_URL,
  timeout: 10000
});

// Kết nối Appointment Service qua API Gateway (Port 8080 -> appointment-service:8082)
export const appointmentApi = axios.create({
  baseURL: import.meta.env.VITE_APPOINTMENT_API_URL || API_GATEWAY_URL,
  timeout: 10000
});

// Kết nối Doctor / Employee Service qua API Gateway (Port 8080 -> doctor-service:8083)
export const doctorApi = axios.create({
  baseURL: import.meta.env.VITE_DOCTOR_API_URL || API_GATEWAY_URL,
  timeout: 10000
});

// Kết nối Examination Service qua API Gateway (Port 8080 -> examination-service:8084)
export const examinationApi = axios.create({
  baseURL: import.meta.env.VITE_EXAMINATION_API_URL || API_GATEWAY_URL,
  timeout: 10000
});

// Kết nối Pharmacy Service qua API Gateway (Port 8080 -> pharmacy-service:8085)
export const pharmacyApi = axios.create({
  baseURL: import.meta.env.VITE_PHARMACY_API_URL || API_GATEWAY_URL,
  timeout: 10000
});

// Kết nối Billing Service qua API Gateway (Port 8080 -> billing-service:8086)
export const billingApi = axios.create({
  baseURL: import.meta.env.VITE_BILLING_API_URL || API_GATEWAY_URL,
  timeout: 10000
});
