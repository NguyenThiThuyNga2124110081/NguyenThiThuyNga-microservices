import { pharmacyApi } from "./api";

export const pharmacyService = {
  getAllMedicines: async (categoryId) => {
    const params = categoryId ? { categoryId } : {};
    return (await pharmacyApi.get("/medicines", { params })).data;
  },
  searchMedicines: async (params) => (await pharmacyApi.get("/medicines/search", { params })).data,
  getMedicineById: async (id) => (await pharmacyApi.get(`/medicines/${id}`)).data,
  createMedicine: async (data) => (await pharmacyApi.post("/medicines", data)).data,
  updateMedicine: async (id, data) => (await pharmacyApi.put(`/medicines/${id}`, data)).data,
  deleteMedicine: async (id) => { await pharmacyApi.delete(`/medicines/${id}`); },
  getAlerts: async (lowStockThreshold = 20, daysToExpiry = 60) =>
    (await pharmacyApi.get("/medicines/alerts", { params: { lowStockThreshold, daysToExpiry } })).data,

  // Categories, Units, Manufacturers, Suppliers, Batches
  getCategories: async () => (await pharmacyApi.get("/medicine-categories")).data,
  createCategory: async (data) => (await pharmacyApi.post("/medicine-categories", data)).data,
  updateCategory: async (id, data) => (await pharmacyApi.put(`/medicine-categories/${id}`, data)).data,
  deleteCategory: async (id) => { await pharmacyApi.delete(`/medicine-categories/${id}`); },

  getUnits: async () => (await pharmacyApi.get("/medicine-units")).data,
  createUnit: async (data) => (await pharmacyApi.post("/medicine-units", data)).data,
  deleteUnit: async (id) => { await pharmacyApi.delete(`/medicine-units/${id}`); },

  getManufacturers: async () => (await pharmacyApi.get("/manufacturers")).data,
  createManufacturer: async (data) => (await pharmacyApi.post("/manufacturers", data)).data,
  deleteManufacturer: async (id) => { await pharmacyApi.delete(`/manufacturers/${id}`); },

  getSuppliers: async () => (await pharmacyApi.get("/suppliers")).data,
  createSupplier: async (data) => (await pharmacyApi.post("/suppliers", data)).data,
  deleteSupplier: async (id) => { await pharmacyApi.delete(`/suppliers/${id}`); },

  getBatches: async () => (await pharmacyApi.get("/medicine-batches")).data,
  getBatchesByMedicine: async (medicineId) => (await pharmacyApi.get(`/medicine-batches/medicine/${medicineId}`)).data,

  // Imports, Exports, Dispenses, Transactions
  getImports: async () => (await pharmacyApi.get("/medicine-imports")).data,
  importStock: async (data) => (await pharmacyApi.post("/medicine-imports", data)).data,

  getExports: async () => (await pharmacyApi.get("/stock-exports")).data,
  exportStock: async (data) => (await pharmacyApi.post("/stock-exports", data)).data,

  getDispenses: async () => (await pharmacyApi.get("/medicine-dispenses")).data,
  dispense: async (data) => (await pharmacyApi.post("/medicine-dispenses", data)).data,

  getTransactions: async () => (await pharmacyApi.get("/inventory-transactions")).data
};
