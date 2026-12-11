import { billingApi } from "./api";

export const billingService = {
  getAllInvoices: async () => (await billingApi.get("/invoices")).data,
  searchInvoices: async (params) => (await billingApi.get("/invoices/search", { params })).data,
  getInvoiceById: async (id) => (await billingApi.get(`/invoices/${id}`)).data,
  getInvoicesByPatient: async (patientId) => (await billingApi.get(`/invoices/patient/${patientId}`)).data,
  getInvoiceHistories: async (id) => (await billingApi.get(`/invoices/${id}/histories`)).data,
  createClinicInvoice: async (data) => (await billingApi.post("/invoices/clinic", data)).data,
  createPharmacyInvoice: async (data) => (await billingApi.post("/invoices/pharmacy", data)).data,
  cancelInvoice: async (id, reason) => (await billingApi.patch(`/invoices/${id}/cancel`, { reason })).data,
  deleteInvoice: async (id) => { await billingApi.delete(`/invoices/${id}`); },
  getStatistics: async (params) => (await billingApi.get("/invoices/statistics", { params })).data,

  // Payments & Payment Methods
  getPaymentMethods: async () => (await billingApi.get("/payment-methods")).data,
  createPaymentMethod: async (data) => (await billingApi.post("/payment-methods", data)).data,
  deletePaymentMethod: async (id) => { await billingApi.delete(`/payment-methods/${id}`); },
  getPayments: async () => (await billingApi.get("/payments")).data,
  getPaymentsByPatient: async (patientId) => (await billingApi.get(`/payments/patient/${patientId}`)).data,
  getTransactions: async (invoiceId) => (await billingApi.get("/payments/transactions", { params: invoiceId ? { invoiceId } : {} })).data,
  confirmPayment: async (data) => (await billingApi.post("/payments", data)).data
};
