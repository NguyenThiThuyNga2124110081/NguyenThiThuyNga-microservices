import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, Boxes, History, Pencil, Pill, Plus, Receipt, Search, Trash2 } from "lucide-react";
import { pharmacyService } from "../../services/pharmacyService";
import { getCurrentUser } from "../../services/authService";
import { examinationService } from "../../services/examinationService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency, formatDate, formatDateTime } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import ConfirmModal from "../../components/ConfirmModal";
import Pagination from "../../components/Pagination";

export default function MedicinesAdminPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get("tab") || "MEDICINES"); // MEDICINES | CATALOG | BATCHES | IMPORT_EXPORT | DISPENSE | TRANSACTIONS
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [batches, setBatches] = useState([]);
  const [imports, setImports] = useState([]);
  const [exportsList, setExportsList] = useState([]);
  const [dispenses, setDispenses] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [alerts, setAlerts] = useState({ lowStockMedicines: [], expiringMedicines: [], expiredMedicines: [], expiringBatches: [] });

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);

  const [medForm, setMedForm] = useState({
    code: "", name: "", categoryId: "", activeIngredient: "", unit: "Viên", manufacturer: "",
    price: "", stockQuantity: 0, expiryDate: "", prescriptionRequired: false, description: "", isActive: true
  });
  const [editingMedId, setEditingMedId] = useState(null);
  const [deleteMedId, setDeleteMedId] = useState(null);

  const [catName, setCatName] = useState("");
  const [supplierForm, setSupplierForm] = useState({ name: "", contactPerson: "", phoneNumber: "" });
  const defaultPharmacist = getCurrentUser().role === "Pharmacist" ? getCurrentUser().fullName : "DS. Nguyễn Ngọc Thảo";
  const [importForm, setImportForm] = useState({ medicineId: "", batchNumber: "", quantityImported: 50, importPrice: "", expiryDate: "", supplierName: "", importedBy: defaultPharmacist });
  const [exportForm, setExportForm] = useState({ exportType: "EXPIRED_DISPOSAL", medicineId: "", quantity: 10, reason: "", exportedBy: defaultPharmacist });
  const [dispenseForm, setDispenseForm] = useState({ prescriptionId: "", examinationId: "", patientId: "", patientName: "", pharmacistName: defaultPharmacist, notes: "", items: [{ medicineId: "", quantity: 1 }] });

  async function loadAll() {
    setLoading(true);
    try {
      const [mRes, cRes, uRes, mfRes, sRes, bRes, iRes, eRes, dRes, txRes, aRes, pRes] = await Promise.allSettled([
        pharmacyService.getAllMedicines(),
        pharmacyService.getCategories(),
        pharmacyService.getUnits(),
        pharmacyService.getManufacturers(),
        pharmacyService.getSuppliers(),
        pharmacyService.getBatches(),
        pharmacyService.getImports(),
        pharmacyService.getExports(),
        pharmacyService.getDispenses(),
        pharmacyService.getTransactions(),
        pharmacyService.getAlerts(20, 90),
        examinationService.getAllPrescriptions()
      ]);
      if (mRes.status === "fulfilled") setMedicines(mRes.value);
      if (cRes.status === "fulfilled") setCategories(cRes.value);
      if (uRes.status === "fulfilled") setUnits(uRes.value);
      if (mfRes.status === "fulfilled") setManufacturers(mfRes.value);
      if (sRes.status === "fulfilled") setSuppliers(sRes.value);
      if (bRes.status === "fulfilled") setBatches(bRes.value);
      if (iRes.status === "fulfilled") setImports(iRes.value);
      if (eRes.status === "fulfilled") setExportsList(eRes.value);
      if (dRes.status === "fulfilled") setDispenses(dRes.value);
      if (txRes.status === "fulfilled") setTransactions(txRes.value);
      if (aRes.status === "fulfilled") setAlerts(aRes.value);
      if (pRes.status === "fulfilled") setPrescriptions(pRes.value);
      if (mRes.status === "rejected") setErrorMsg("Chưa kết nối được Pharmacy Service (cổng 8085).");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    const prescParam = searchParams.get("prescriptionId");
    if (tabParam) setTab(tabParam);
    if (prescParam && prescriptions.length > 0) {
      const pr = prescriptions.find((p) => String(p.id) === String(prescParam));
      if (pr) {
        setDispenseForm((prev) => ({
          ...prev,
          prescriptionId: pr.id,
          examinationId: pr.examinationId,
          patientId: pr.patientId,
          patientName: pr.patientName,
          items: (pr.items || []).map((it) => ({ medicineId: it.medicineId, quantity: it.quantity }))
        }));
      }
    }
  }, [searchParams, prescriptions]);

  const handleSaveMedicine = async (e) => {
    e.preventDefault();
    setErrorMsg(""); setFieldErrors({}); setSuccessMsg("");
    try {
      const payload = {
        ...medForm,
        categoryId: medForm.categoryId ? Number(medForm.categoryId) : null,
        price: Number(medForm.price),
        stockQuantity: Number(medForm.stockQuantity),
        expiryDate: medForm.expiryDate || null
      };
      if (editingMedId) {
        await pharmacyService.updateMedicine(editingMedId, payload);
        setSuccessMsg("Cập nhật thuốc thành công!");
      } else {
        await pharmacyService.createMedicine(payload);
        setSuccessMsg("Thêm thuốc mới thành công!");
      }
      setMedForm({ code: "", name: "", categoryId: "", activeIngredient: "", unit: "Viên", manufacturer: "", price: "", stockQuantity: 0, expiryDate: "", prescriptionRequired: false, description: "", isActive: true });
      setEditingMedId(null);
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu thông tin thuốc.");
      setErrorMsg(parsed.message); setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleDeleteMedicine = async () => {
    if (!deleteMedId) return;
    try {
      await pharmacyService.deleteMedicine(deleteMedId);
      setSuccessMsg(`Đã xóa thuốc #${deleteMedId}.`);
      setDeleteMedId(null);
      await loadAll();
    } catch (err) {
      setDeleteMedId(null);
      setErrorMsg(extractApiError(err, "Không thể xóa thuốc.").message);
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    setErrorMsg(""); setSuccessMsg("");
    try {
      await pharmacyService.importStock({
        ...importForm,
        medicineId: Number(importForm.medicineId),
        quantityImported: Number(importForm.quantityImported),
        importPrice: Number(importForm.importPrice)
      });
      setSuccessMsg("Nhập kho theo lô thành công! Tồn kho và lô FEFO đã được cập nhật.");
      await loadAll();
    } catch (err) {
      setErrorMsg(extractApiError(err, "Lỗi nhập kho thuốc.").message);
    }
  };

  const handleExport = async (e) => {
    e.preventDefault();
    setErrorMsg(""); setSuccessMsg("");
    try {
      await pharmacyService.exportStock({
        ...exportForm,
        medicineId: Number(exportForm.medicineId),
        quantity: Number(exportForm.quantity)
      });
      setSuccessMsg("Tạo phiếu xuất kho thành công!");
      await loadAll();
    } catch (err) {
      setErrorMsg(extractApiError(err, "Không thể xuất kho thuốc.").message);
    }
  };

  const handleSelectPrescription = (prescId) => {
    const pr = prescriptions.find((p) => String(p.id) === String(prescId));
    if (pr) {
      setDispenseForm({
        ...dispenseForm,
        prescriptionId: pr.id,
        examinationId: pr.examinationId,
        patientId: pr.patientId,
        patientName: pr.patientName,
        items: (pr.items || []).map((it) => ({ medicineId: it.medicineId, quantity: it.quantity }))
      });
    } else {
      setDispenseForm({ ...dispenseForm, prescriptionId: "", examinationId: "", patientId: "", patientName: "", items: [{ medicineId: "", quantity: 1 }] });
    }
  };

  const handleDispense = async (e) => {
    e.preventDefault();
    setErrorMsg(""); setSuccessMsg("");
    try {
      await pharmacyService.dispense({
        prescriptionId: dispenseForm.prescriptionId ? Number(dispenseForm.prescriptionId) : null,
        examinationId: dispenseForm.examinationId ? Number(dispenseForm.examinationId) : null,
        patientId: dispenseForm.patientId ? Number(dispenseForm.patientId) : null,
        patientName: dispenseForm.patientName,
        pharmacistName: dispenseForm.pharmacistName,
        notes: dispenseForm.notes,
        items: dispenseForm.items.map((i) => ({ medicineId: Number(i.medicineId), quantity: Number(i.quantity) }))
      });
      setSuccessMsg("Cấp phát thuốc theo FEFO thành công và đã phát sự kiện sang Billing Service!");
      await loadAll();
    } catch (err) {
      setErrorMsg(extractApiError(err, "Không thể cấp phát thuốc.").message);
    }
  };

  const filteredMeds = medicines.filter((m) => {
    if (categoryFilter && String(m.categoryId) !== String(categoryFilter)) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (m.name || "").toLowerCase().includes(q) ||
      (m.code || "").toLowerCase().includes(q) ||
      (m.activeIngredient || "").toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredMeds.length / 8));
  const pagedMeds = filteredMeds.slice((page - 1) * 8, page * 8);

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: "1.45rem", color: "#142B50" }}>Quản lý Quầy thuốc &amp; Kho dược (FEFO)</h2>
          <p style={{ color: "#64748B", fontSize: "0.9rem" }}>
            Thuốc, danh mục, lô hạn dùng FEFO, nhập kho, xuất kho, cấp phát theo đơn và lịch sử giao dịch kho
          </p>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {[
            ["MEDICINES", "Thuốc", Pill],
            ["CATALOG", "Danh mục & NCC", Boxes],
            ["BATCHES", `Lô & Cảnh báo (${(alerts.lowStockMedicines?.length || 0) + (alerts.expiringMedicines?.length || 0)})`, AlertTriangle],
            ["IMPORT_EXPORT", "Nhập / Xuất kho", ArrowDownToLine],
            ["DISPENSE", "Cấp phát đơn thuốc", ArrowUpFromLine],
            ["TRANSACTIONS", "Lịch sử kho", History]
          ].map(([k, label, IconComp]) => (
            <button key={k} type="button" className={`btn btn-sm ${tab === k ? "btn-primary" : "btn-outline"}`} onClick={() => setTab(k)}>
              <IconComp size={14} /> {label}
            </button>
          ))}
        </div>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      <ErrorAlert errorMessage={errorMsg} fieldErrors={fieldErrors} />

      {loading ? <LoadingSpinner text="Đang tải dữ liệu quầy thuốc..." /> : (
        <>
          {tab === "MEDICINES" && (
            <>
              <div className="card" style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 12 }}>
                  <Plus size={16} /> {editingMedId ? `Cập nhật thuốc #${editingMedId}` : "Thêm thuốc mới"}
                </h3>
                <form onSubmit={handleSaveMedicine}>
                  <div className="form-grid">
                    <div className="form-group"><label>Mã thuốc *</label><input value={medForm.code} onChange={(e) => setMedForm({ ...medForm, code: e.target.value })} placeholder="MED-009" required /></div>
                    <div className="form-group"><label>Tên thuốc *</label><input value={medForm.name} onChange={(e) => setMedForm({ ...medForm, name: e.target.value })} required /></div>
                    <div className="form-group">
                      <label>Danh mục</label>
                      <select value={medForm.categoryId} onChange={(e) => setMedForm({ ...medForm, categoryId: e.target.value })}>
                        <option value="">-- Chọn danh mục --</option>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div className="form-group"><label>Đơn vị tính *</label><input value={medForm.unit} onChange={(e) => setMedForm({ ...medForm, unit: e.target.value })} required /></div>
                    <div className="form-group"><label>Hoạt chất</label><input value={medForm.activeIngredient} onChange={(e) => setMedForm({ ...medForm, activeIngredient: e.target.value })} /></div>
                    <div className="form-group"><label>Nhà sản xuất</label><input value={medForm.manufacturer} onChange={(e) => setMedForm({ ...medForm, manufacturer: e.target.value })} /></div>
                    <div className="form-group"><label>Giá bán (VNĐ) *</label><input type="number" min="1" value={medForm.price} onChange={(e) => setMedForm({ ...medForm, price: e.target.value })} required /></div>
                    <div className="form-group"><label>Tồn kho ban đầu *</label><input type="number" min="0" value={medForm.stockQuantity} onChange={(e) => setMedForm({ ...medForm, stockQuantity: e.target.value })} required /></div>
                    <div className="form-group"><label>Hạn sử dụng</label><input type="date" value={medForm.expiryDate} onChange={(e) => setMedForm({ ...medForm, expiryDate: e.target.value })} /></div>
                    <div className="form-group"><label>Mô tả công dụng</label><input value={medForm.description} onChange={(e) => setMedForm({ ...medForm, description: e.target.value })} /></div>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button type="submit" className="btn btn-primary btn-sm">{editingMedId ? "Lưu cập nhật" : "Thêm thuốc"}</button>
                    {editingMedId && <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingMedId(null)}>Hủy</button>}
                  </div>
                </form>
              </div>

              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", gap: 10, flex: 1 }}>
                    <div style={{ position: "relative", flex: 1 }}>
                      <Search size={16} color="#64748B" style={{ position: "absolute", left: 12, top: 11 }} />
                      <input style={{ width: "100%", paddingLeft: 36 }} placeholder="Tìm theo mã thuốc, tên thuốc, hoạt chất..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
                    </div>
                    <select style={{ width: 220 }} value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}>
                      <option value="">Tất cả danh mục</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <span className="badge badge-primary">{filteredMeds.length} thuốc</span>
                </div>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr><th>Mã</th><th>Tên thuốc</th><th>Danh mục</th><th>Đơn vị</th><th>Giá bán</th><th>Tồn kho</th><th>Hạn dùng</th><th>Thao tác</th></tr>
                    </thead>
                    <tbody>
                      {pagedMeds.map((m) => (
                        <tr key={m.id}>
                          <td><strong>{m.code}</strong></td>
                          <td><div style={{ fontWeight: 700 }}>{m.name}</div><div style={{ fontSize: "0.78rem", color: "#64748B" }}>{m.activeIngredient}</div></td>
                          <td>{m.categoryName || "—"}</td>
                          <td>{m.unit}</td>
                          <td>{formatCurrency(m.price)}</td>
                          <td><span className={`badge ${m.stockQuantity <= 20 ? "badge-warning" : "badge-success"}`}>{m.stockQuantity}</span></td>
                          <td>{m.expiryDate ? formatDate(m.expiryDate) : "—"}</td>
                          <td>
                            <div style={{ display: "flex", gap: 6 }}>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingMedId(m.id); setMedForm({ ...m, categoryId: m.categoryId || "", expiryDate: m.expiryDate || "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Pencil size={14} /></button>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => setDeleteMedId(m.id)}><Trash2 size={14} color="#DC2626" /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            </>
          )}

          {tab === "CATALOG" && (
            <div className="grid-2">
              <div className="card">
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 12 }}>Danh mục thuốc ({categories.length})</h3>
                <form onSubmit={async (e) => { e.preventDefault(); try { await pharmacyService.createCategory({ name: catName }); setCatName(""); setSuccessMsg("Đã thêm danh mục thuốc!"); loadAll(); } catch (err) { setErrorMsg(extractApiError(err, "Lỗi thêm danh mục").message); } }} style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                  <input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Tên danh mục mới..." required />
                  <button type="submit" className="btn btn-primary btn-sm">Thêm</button>
                </form>
                {categories.map((c) => (
                  <div key={c.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #EEF2F7" }}>
                    <span>{c.name}</span>
                    <button type="button" className="btn btn-outline btn-sm" onClick={async () => { try { await pharmacyService.deleteCategory(c.id); loadAll(); } catch (err) { setErrorMsg(extractApiError(err, "Không thể xóa danh mục").message); } }}><Trash2 size={14} color="#DC2626" /></button>
                  </div>
                ))}
                <div style={{ marginTop: 18 }}>
                  <strong>Đơn vị tính ({units.length}):</strong> {units.map((u) => u.name).join(", ") || "—"}
                </div>
                <div style={{ marginTop: 8 }}>
                  <strong>Nhà sản xuất ({manufacturers.length}):</strong> {manufacturers.map((mf) => mf.name).join(", ") || "—"}
                </div>
              </div>

              <div className="card">
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 12 }}>Nhà cung cấp dược phẩm ({suppliers.length})</h3>
                <form onSubmit={async (e) => { e.preventDefault(); try { await pharmacyService.createSupplier(supplierForm); setSupplierForm({ name: "", contactPerson: "", phoneNumber: "" }); setSuccessMsg("Đã thêm nhà cung cấp!"); loadAll(); } catch (err) { setErrorMsg(extractApiError(err, "Lỗi thêm NCC").message); } }} style={{ display: "grid", gap: 8, marginBottom: 14 }}>
                  <input value={supplierForm.name} onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })} placeholder="Tên nhà cung cấp *" required />
                  <div style={{ display: "flex", gap: 8 }}>
                    <input value={supplierForm.contactPerson} onChange={(e) => setSupplierForm({ ...supplierForm, contactPerson: e.target.value })} placeholder="Người liên hệ" />
                    <input value={supplierForm.phoneNumber} onChange={(e) => setSupplierForm({ ...supplierForm, phoneNumber: e.target.value })} placeholder="Số điện thoại" />
                    <button type="submit" className="btn btn-primary btn-sm">Thêm</button>
                  </div>
                </form>
                {suppliers.map((s) => (
                  <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #EEF2F7" }}>
                    <div><strong>{s.name}</strong><div style={{ fontSize: "0.78rem", color: "#64748B" }}>{s.contactPerson} · {s.phoneNumber}</div></div>
                    <button type="button" className="btn btn-outline btn-sm" onClick={async () => { try { await pharmacyService.deleteSupplier(s.id); loadAll(); } catch (err) { setErrorMsg(extractApiError(err, "Không thể xóa NCC").message); } }}><Trash2 size={14} color="#DC2626" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "BATCHES" && (
            <div className="grid-2">
              <div className="card">
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 12 }}>Cảnh báo tồn kho &amp; Hạn sử dụng</h3>
                <p style={{ fontSize: "0.85rem", fontWeight: 700, color: "#D97706", marginBottom: 6 }}>Thuốc sắp hết hàng (&le; 20):</p>
                {alerts.lowStockMedicines?.length === 0 ? <p style={{ fontSize: "0.84rem", color: "#64748B" }}>Không có thuốc sắp hết hàng.</p> :
                  alerts.lowStockMedicines.map((m) => <div key={m.id} className="alert alert-warning" style={{ padding: "8px 12px", marginBottom: 6 }}>{m.name} — Còn <strong>{m.stockQuantity}</strong> {m.unit}</div>)}
                <p style={{ fontSize: "0.85rem", fontWeight: 700, color: "#DC2626", margin: "12px 0 6px" }}>Thuốc đã hết hạn / Sắp hết hạn (90 ngày):</p>
                {[...(alerts.expiredMedicines || []), ...(alerts.expiringMedicines || [])].length === 0
                  ? <p style={{ fontSize: "0.84rem", color: "#64748B" }}>Chưa có cảnh báo hạn sử dụng.</p>
                  : [...(alerts.expiredMedicines || []), ...(alerts.expiringMedicines || [])].map((m) => (
                    <div key={`exp-${m.id}`} className="alert alert-error" style={{ padding: "8px 12px", marginBottom: 6 }}>{m.name} — HSD: {formatDate(m.expiryDate)}</div>
                  ))}
              </div>

              <div className="card">
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 12 }}>Lô thuốc theo thứ tự xuất FEFO</h3>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Số lô</th><th>Thuốc</th><th>Còn lại</th><th>Hạn dùng</th><th>Trạng thái</th></tr></thead>
                    <tbody>
                      {batches.map((b) => (
                        <tr key={b.id}>
                          <td><strong>{b.batchNumber}</strong></td>
                          <td>{b.medicineName}</td>
                          <td>{b.quantityRemaining}/{b.quantityInitial}</td>
                          <td>{formatDate(b.expiryDate)}</td>
                          <td><StatusBadge status={b.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "IMPORT_EXPORT" && (
            <div className="grid-2">
              <div className="card">
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 12 }}>Nhập kho theo lô</h3>
                <form onSubmit={handleImport} style={{ display: "grid", gap: 10, marginBottom: 18 }}>
                  <select value={importForm.medicineId} onChange={(e) => setImportForm({ ...importForm, medicineId: e.target.value })} required>
                    <option value="">-- Chọn thuốc --</option>
                    {medicines.map((m) => <option key={m.id} value={m.id}>{m.code} - {m.name}</option>)}
                  </select>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <input value={importForm.batchNumber} onChange={(e) => setImportForm({ ...importForm, batchNumber: e.target.value })} placeholder="Số lô (VD: LOT-2612) *" required />
                    <input type="number" min="1" value={importForm.quantityImported} onChange={(e) => setImportForm({ ...importForm, quantityImported: e.target.value })} placeholder="Số lượng nhập *" required />
                    <input type="number" min="0" value={importForm.importPrice} onChange={(e) => setImportForm({ ...importForm, importPrice: e.target.value })} placeholder="Giá nhập (VNĐ) *" required />
                    <input type="date" value={importForm.expiryDate} onChange={(e) => setImportForm({ ...importForm, expiryDate: e.target.value })} required />
                  </div>
                  <select value={importForm.supplierName} onChange={(e) => setImportForm({ ...importForm, supplierName: e.target.value })}>
                    <option value="">-- Chọn nhà cung cấp --</option>
                    {suppliers.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                  <button type="submit" className="btn btn-primary btn-sm">Xác nhận nhập kho</button>
                </form>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Số lô</th><th>Thuốc</th><th>SL</th><th>Giá nhập</th><th>Ngày nhập</th></tr></thead>
                    <tbody>{imports.slice(0, 8).map((imp) => <tr key={imp.id}><td>{imp.batchNumber}</td><td>{imp.medicineName}</td><td>+{imp.quantityImported}</td><td>{formatCurrency(imp.importPrice)}</td><td>{formatDateTime(imp.importedAt)}</td></tr>)}</tbody>
                  </table>
                </div>
              </div>

              <div className="card">
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 12 }}>Xuất kho (Hủy hết hạn / Trả NCC)</h3>
                <form onSubmit={handleExport} style={{ display: "grid", gap: 10, marginBottom: 18 }}>
                  <select value={exportForm.exportType} onChange={(e) => setExportForm({ ...exportForm, exportType: e.target.value })}>
                    <option value="EXPIRED_DISPOSAL">Hủy thuốc hết hạn</option>
                    <option value="RETURN_SUPPLIER">Trả lại nhà cung cấp</option>
                    <option value="MANUAL_ADJUST">Điều chỉnh kiểm kê</option>
                  </select>
                  <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 8 }}>
                    <select value={exportForm.medicineId} onChange={(e) => setExportForm({ ...exportForm, medicineId: e.target.value })} required>
                      <option value="">-- Chọn thuốc --</option>
                      {medicines.map((m) => <option key={m.id} value={m.id}>{m.name} (Tồn: {m.stockQuantity})</option>)}
                    </select>
                    <input type="number" min="1" value={exportForm.quantity} onChange={(e) => setExportForm({ ...exportForm, quantity: e.target.value })} required />
                  </div>
                  <input value={exportForm.reason} onChange={(e) => setExportForm({ ...exportForm, reason: e.target.value })} placeholder="Lý do xuất kho *" required />
                  <button type="submit" className="btn btn-primary btn-sm">Tạo phiếu xuất kho</button>
                </form>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Mã xuất</th><th>Thuốc</th><th>SL</th><th>Lý do</th></tr></thead>
                    <tbody>{exportsList.slice(0, 8).map((ex) => <tr key={ex.id}><td>{ex.exportCode}</td><td>{ex.medicineName}</td><td>-{ex.quantity}</td><td>{ex.reason}</td></tr>)}</tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "DISPENSE" && (
            <div className="grid-2">
              <div className="card">
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 12 }}>Cấp phát thuốc theo đơn / bán lẻ</h3>
                <form onSubmit={handleDispense} style={{ display: "grid", gap: 10 }}>
                  <select value={dispenseForm.prescriptionId} onChange={(e) => handleSelectPrescription(e.target.value)}>
                    <option value="">-- Bán lẻ trực tiếp hoặc chọn đơn chờ cấp phát --</option>
                    {prescriptions.filter((p) => p.status === "PENDING_DISPENSE").map((p) => (
                      <option key={p.id} value={p.id}>Đơn #{p.id} · {p.patientName} (BS: {p.doctorName})</option>
                    ))}
                  </select>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <input value={dispenseForm.patientName} onChange={(e) => setDispenseForm({ ...dispenseForm, patientName: e.target.value })} placeholder="Họ tên người nhận thuốc *" required />
                    <input value={dispenseForm.pharmacistName} onChange={(e) => setDispenseForm({ ...dispenseForm, pharmacistName: e.target.value })} placeholder="Dược sĩ cấp phát *" required />
                  </div>
                  {dispenseForm.items.map((it, idx) => (
                    <div key={idx} style={{ display: "grid", gridTemplateColumns: "2fr 1fr auto", gap: 8 }}>
                      <select value={it.medicineId} onChange={(e) => { const n = [...dispenseForm.items]; n[idx].medicineId = e.target.value; setDispenseForm({ ...dispenseForm, items: n }); }} required>
                        <option value="">-- Chọn thuốc --</option>
                        {medicines.map((m) => <option key={m.id} value={m.id}>{m.name} (Tồn: {m.stockQuantity})</option>)}
                      </select>
                      <input type="number" min="1" value={it.quantity} onChange={(e) => { const n = [...dispenseForm.items]; n[idx].quantity = e.target.value; setDispenseForm({ ...dispenseForm, items: n }); }} required />
                      <button type="button" className="btn btn-outline btn-sm" disabled={dispenseForm.items.length === 1} onClick={() => setDispenseForm({ ...dispenseForm, items: dispenseForm.items.filter((_, i) => i !== idx) })}><Trash2 size={14} /></button>
                    </div>
                  ))}
                  <div style={{ display: "flex", gap: 8 }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setDispenseForm({ ...dispenseForm, items: [...dispenseForm.items, { medicineId: "", quantity: 1 }] })}>+ Thêm thuốc</button>
                    <button type="submit" className="btn btn-primary btn-sm">Xác nhận cấp phát (FEFO)</button>
                  </div>
                </form>
              </div>

              <div className="card">
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 12 }}>Phiếu cấp phát gần đây</h3>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Mã</th><th>Bệnh nhân</th><th>Đơn thuốc</th><th>Tổng tiền</th><th>Ngày cấp</th><th>Thao tác</th></tr></thead>
                    <tbody>
                      {dispenses.map((d) => (
                        <tr key={d.id}>
                          <td><strong>#{d.id}</strong></td>
                          <td>{d.patientName}</td>
                          <td>{d.prescriptionId ? `Đơn #${d.prescriptionId}` : "Bán lẻ"}</td>
                          <td>{formatCurrency(d.totalAmount)}</td>
                          <td>{formatDateTime(d.dispensedAt)}</td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              title="Lập hoặc xem hóa đơn quầy thuốc"
                              onClick={() => navigate(`/admin/invoices?dispenseId=${d.id}`)}
                            >
                              <Receipt size={14} /> Hóa đơn
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "TRANSACTIONS" && (
            <div className="card">
              <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 12 }}>Nhật ký nhập / xuất / cấp phát kho</h3>
              {transactions.length === 0 ? <EmptyState title="Chưa có giao dịch kho" /> : (
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Thời gian</th><th>Thuốc</th><th>Số lô</th><th>Loại</th><th>Biến động</th><th>Tồn sau</th><th>Ghi chú</th></tr></thead>
                    <tbody>
                      {transactions.map((t) => (
                        <tr key={t.id}>
                          <td>{formatDateTime(t.createdAt)}</td>
                          <td>{t.medicineName}</td>
                          <td>{t.batchNumber || "—"}</td>
                          <td><span className="badge badge-info">{t.transactionType}</span></td>
                          <td style={{ fontWeight: 700, color: t.quantityChange > 0 ? "#16A34A" : "#DC2626" }}>{t.quantityChange > 0 ? `+${t.quantityChange}` : t.quantityChange}</td>
                          <td>{t.balanceAfter}</td>
                          <td>{t.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(deleteMedId)}
        title="Xóa thuốc"
        message={`Xác nhận xóa thuốc #${deleteMedId}? Hệ thống sẽ chặn xóa nếu thuốc đã phát sinh giao dịch kho.`}
        onConfirm={handleDeleteMedicine}
        onCancel={() => setDeleteMedId(null)}
      />
    </div>
  );
}
