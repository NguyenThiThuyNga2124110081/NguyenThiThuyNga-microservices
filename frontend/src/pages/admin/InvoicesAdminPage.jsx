import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Ban, CreditCard, Eye, FileSpreadsheet, Plus, Printer, Receipt, Search, Trash2 } from "lucide-react";
import { billingService } from "../../services/billingService";
import { getCurrentUser } from "../../services/authService";
import { examinationService } from "../../services/examinationService";
import { pharmacyService } from "../../services/pharmacyService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import ConfirmModal from "../../components/ConfirmModal";
import Pagination from "../../components/Pagination";

export default function InvoicesAdminPage() {
  const [searchParams] = useSearchParams();
  const [invoices, setInvoices] = useState([]);
  const [exams, setExams] = useState([]);
  const [dispenses, setDispenses] = useState([]);
  const [methods, setMethods] = useState([]);
  const [payments, setPayments] = useState([]);

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [histories, setHistories] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const defaultCashier = getCurrentUser().role === "Cashier" ? getCurrentUser().fullName : "Lê Hoàng Phương";
  const [clinicForm, setClinicForm] = useState({ examinationId: "", applyInsurance: true, additionalDiscount: 0, notes: "" });
  const [pharmacyForm, setPharmacyForm] = useState({ dispenseId: "", applyInsurance: false, additionalDiscount: 0, notes: "" });
  const [payForm, setPayForm] = useState({ invoiceId: "", paymentMethodCode: "CASH", cashierName: defaultCashier, note: "" });
  const [deleteId, setDeleteId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function loadAll() {
    setLoading(true);
    try {
      const [invRes, exRes, disRes, pmRes, payRes] = await Promise.allSettled([
        billingService.getAllInvoices(),
        examinationService.getAll(),
        pharmacyService.getDispenses(),
        billingService.getPaymentMethods(),
        billingService.getPayments()
      ]);
      if (invRes.status === "fulfilled") setInvoices(invRes.value);
      if (exRes.status === "fulfilled") setExams(exRes.value);
      if (disRes.status === "fulfilled") setDispenses(disRes.value);
      if (pmRes.status === "fulfilled") setMethods(pmRes.value);
      if (payRes.status === "fulfilled") setPayments(payRes.value);
      if (invRes.status === "rejected") setErrorMsg("Chưa kết nối được Billing Service (cổng 8086).");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    const examParam = searchParams.get("examinationId");
    const dispParam = searchParams.get("dispenseId");
    if (examParam) {
      const existing = invoices.find((i) => String(i.examinationId) === String(examParam));
      if (existing) {
        setSelectedInvoice(existing);
        if (existing.paymentStatus === "UNPAID") {
          setPayForm((prev) => ({ ...prev, invoiceId: existing.id }));
        }
      } else {
        setClinicForm((prev) => ({ ...prev, examinationId: examParam }));
      }
    }
    if (dispParam) {
      const existing = invoices.find((i) => String(i.dispenseId) === String(dispParam));
      if (existing) {
        setSelectedInvoice(existing);
        if (existing.paymentStatus === "UNPAID") {
          setPayForm((prev) => ({ ...prev, invoiceId: existing.id }));
        }
      } else {
        setPharmacyForm((prev) => ({ ...prev, dispenseId: dispParam }));
      }
    }
  }, [searchParams, invoices]);

  const handleCreateClinicInvoice = async (e) => {
    e.preventDefault();
    setErrorMsg(""); setSuccessMsg("");
    try {
      const created = await billingService.createClinicInvoice({
        examinationId: Number(clinicForm.examinationId),
        applyInsurance: clinicForm.applyInsurance,
        additionalDiscount: Number(clinicForm.additionalDiscount || 0),
        notes: clinicForm.notes
      });
      setSuccessMsg(`Đã lập hóa đơn khám ${created.invoiceCode} thành công!`);
      setClinicForm({ examinationId: "", applyInsurance: true, additionalDiscount: 0, notes: "" });
      await loadAll();
    } catch (err) {
      setErrorMsg(extractApiError(err, "Không thể lập hóa đơn khám bệnh.").message);
    }
  };

  const handleCreatePharmacyInvoice = async (e) => {
    e.preventDefault();
    setErrorMsg(""); setSuccessMsg("");
    try {
      const created = await billingService.createPharmacyInvoice({
        dispenseId: Number(pharmacyForm.dispenseId),
        applyInsurance: pharmacyForm.applyInsurance,
        additionalDiscount: Number(pharmacyForm.additionalDiscount || 0),
        notes: pharmacyForm.notes
      });
      setSuccessMsg(`Đã lập hóa đơn thuốc ${created.invoiceCode} thành công!`);
      setPharmacyForm({ dispenseId: "", applyInsurance: false, additionalDiscount: 0, notes: "" });
      await loadAll();
    } catch (err) {
      setErrorMsg(extractApiError(err, "Không thể lập hóa đơn thuốc.").message);
    }
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    setErrorMsg(""); setSuccessMsg("");
    try {
      await billingService.confirmPayment({
        invoiceId: Number(payForm.invoiceId),
        paymentMethodCode: payForm.paymentMethodCode,
        cashierName: payForm.cashierName,
        note: payForm.note
      });
      setSuccessMsg(`Đã xác nhận thanh toán thành công cho hóa đơn #${payForm.invoiceId}!`);
      setPayForm({ invoiceId: "", paymentMethodCode: "CASH", cashierName: defaultCashier, note: "" });
      await loadAll();
      if (selectedInvoice?.id) {
        const updated = await billingService.getInvoiceById(selectedInvoice.id);
        setSelectedInvoice(updated);
      }
    } catch (err) {
      setErrorMsg(extractApiError(err, "Không thể xác nhận thanh toán.").message);
    }
  };

  const handleSelectInvoice = async (inv) => {
    setSelectedInvoice(inv);
    setPayForm((p) => ({ ...p, invoiceId: inv.id }));
    try {
      const h = await billingService.getInvoiceHistories(inv.id);
      setHistories(h);
    } catch {
      setHistories([]);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await billingService.deleteInvoice(deleteId);
      setSuccessMsg(`Đã xóa hóa đơn #${deleteId}.`);
      setDeleteId(null);
      if (selectedInvoice?.id === deleteId) setSelectedInvoice(null);
      await loadAll();
    } catch (err) {
      setDeleteId(null);
      setErrorMsg(extractApiError(err, "Không thể xóa hóa đơn.").message);
    }
  };

  const filtered = invoices.filter((i) => {
    if (statusFilter && i.paymentStatus !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (i.invoiceCode || "").toLowerCase().includes(q) || (i.patientName || "").toLowerCase().includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / 8));
  const paged = filtered.slice((page - 1) * 8, page * 8);

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: "1.45rem", color: "#142B50" }}>Quản lý Hóa đơn &amp; Thanh toán</h2>
          <p style={{ color: "#64748B", fontSize: "0.9rem" }}>
            Lập hóa đơn khám bệnh / hóa đơn thuốc tự động tính BHYT, xác nhận thanh toán và in phiếu thu
          </p>
        </div>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      <ErrorAlert errorMessage={errorMsg} />

      <div className="grid-3" style={{ marginBottom: 20 }}>
        <div className="card">
          <h4 style={{ color: "#142B50", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}><Plus size={16} color="#2563EB" /> Lập hóa đơn khám</h4>
          <form onSubmit={handleCreateClinicInvoice} style={{ display: "grid", gap: 8 }}>
            <select value={clinicForm.examinationId} onChange={(e) => setClinicForm({ ...clinicForm, examinationId: e.target.value })} required>
              <option value="">-- Chọn phiếu khám COMPLETED --</option>
              {exams.filter((e) => e.status === "COMPLETED").map((ex) => (
                <option key={ex.id} value={ex.id}>PK #{ex.id} · {ex.patientName} ({formatCurrency(ex.consultationFee)})</option>
              ))}
            </select>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.84rem" }}>
              <input type="checkbox" checked={clinicForm.applyInsurance} onChange={(e) => setClinicForm({ ...clinicForm, applyInsurance: e.target.checked })} /> Tự động áp dụng thẻ BHYT
            </label>
            <button type="submit" className="btn btn-primary btn-sm">Lập hóa đơn khám</button>
          </form>
        </div>

        <div className="card">
          <h4 style={{ color: "#142B50", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}><FileSpreadsheet size={16} color="#0EA5E9" /> Lập hóa đơn thuốc</h4>
          <form onSubmit={handleCreatePharmacyInvoice} style={{ display: "grid", gap: 8 }}>
            <select value={pharmacyForm.dispenseId} onChange={(e) => setPharmacyForm({ ...pharmacyForm, dispenseId: e.target.value })} required>
              <option value="">-- Chọn phiếu xuất thuốc --</option>
              {dispenses.map((d) => (
                <option key={d.id} value={d.id}>PX #{d.id} · {d.patientName} ({formatCurrency(d.totalAmount)})</option>
              ))}
            </select>
            <input type="number" min="0" value={pharmacyForm.additionalDiscount} onChange={(e) => setPharmacyForm({ ...pharmacyForm, additionalDiscount: e.target.value })} placeholder="Giảm giá thêm (VNĐ)" />
            <button type="submit" className="btn btn-primary btn-sm">Lập hóa đơn thuốc</button>
          </form>
        </div>

        <div className="card">
          <h4 style={{ color: "#142B50", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}><CreditCard size={16} color="#16A34A" /> Xác nhận thanh toán</h4>
          <form onSubmit={handleConfirmPayment} style={{ display: "grid", gap: 8 }}>
            <select value={payForm.invoiceId} onChange={(e) => setPayForm({ ...payForm, invoiceId: e.target.value })} required>
              <option value="">-- Chọn hóa đơn chưa thanh toán --</option>
              {invoices.filter((i) => i.paymentStatus === "UNPAID").map((i) => (
                <option key={i.id} value={i.id}>{i.invoiceCode} · {i.patientName} ({formatCurrency(i.totalAmount)})</option>
              ))}
            </select>
            <select value={payForm.paymentMethodCode} onChange={(e) => setPayForm({ ...payForm, paymentMethodCode: e.target.value })} required>
              {methods.length > 0 ? methods.map((m) => <option key={m.code} value={m.code}>{m.name}</option>) : <option value="CASH">Tiền mặt tại quầy</option>}
            </select>
            <button type="submit" className="btn btn-primary btn-sm">Xác nhận thu tiền</button>
          </form>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 10, flex: 1 }}>
            <div style={{ position: "relative", flex: 1 }}>
              <Search size={16} color="#64748B" style={{ position: "absolute", left: 12, top: 11 }} />
              <input style={{ width: "100%", paddingLeft: 36 }} placeholder="Tìm theo mã hóa đơn hoặc tên bệnh nhân..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </div>
            <select style={{ width: 180 }} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
              <option value="">Tất cả trạng thái</option>
              <option value="UNPAID">Chưa thanh toán</option>
              <option value="PAID">Đã thanh toán</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>
          </div>
          <span className="badge badge-primary">{filtered.length} hóa đơn</span>
        </div>

        {loading ? <LoadingSpinner text="Đang tải hóa đơn..." /> : paged.length === 0 ? <EmptyState title="Không có hóa đơn phù hợp" /> : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th>Mã hóa đơn</th><th>Loại</th><th>Bệnh nhân</th><th>Tạm tính</th><th>BHYT / Giảm</th><th>Phải thu</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
              <tbody>
                {paged.map((inv) => (
                  <tr key={inv.id}>
                    <td><strong>{inv.invoiceCode}</strong><div style={{ fontSize: "0.75rem", color: "#64748B" }}>{formatDateTime(inv.createdAt)}</div></td>
                    <td><span className="badge badge-info">{inv.invoiceType === "CLINIC" ? "Khám bệnh" : "Quầy thuốc"}</span></td>
                    <td>{inv.patientName}</td>
                    <td>{formatCurrency(inv.subtotalAmount)}</td>
                    <td>{formatCurrency(Number(inv.insuranceDiscount || 0) + Number(inv.additionalDiscount || 0))}</td>
                    <td style={{ fontWeight: 700, color: "#142B50" }}>{formatCurrency(inv.totalAmount)}</td>
                    <td><StatusBadge status={inv.paymentStatus} /></td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleSelectInvoice(inv)}><Eye size={14} /></button>
                        {inv.paymentStatus === "UNPAID" && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            title="Hủy hóa đơn"
                            onClick={async () => {
                              try {
                                await billingService.cancelInvoice(inv.id, "Hủy hóa đơn từ Admin");
                                setSuccessMsg(`Đã hủy hóa đơn ${inv.invoiceCode}.`);
                                await loadAll();
                              } catch (err) {
                                setErrorMsg(extractApiError(err, "Không thể hủy hóa đơn.").message);
                              }
                            }}
                          >
                            <Ban size={14} color="#D97706" />
                          </button>
                        )}
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setDeleteId(inv.id)}><Trash2 size={14} color="#DC2626" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {selectedInvoice && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ color: "#142B50", display: "flex", alignItems: "center", gap: 8 }}>
              <Receipt size={18} color="#2563EB" /> Chi tiết hóa đơn {selectedInvoice.invoiceCode}
            </h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
              <Printer size={14} /> In hóa đơn
            </button>
          </div>
          <p style={{ marginBottom: 12, color: "#475569" }}>
            Bệnh nhân: <strong>{selectedInvoice.patientName}</strong> · Trạng thái: <StatusBadge status={selectedInvoice.paymentStatus} />
          </p>
          <div className="table-wrap" style={{ marginBottom: 14 }}>
            <table className="admin-table">
              <thead><tr><th>Hạng mục</th><th>Loại</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>
              <tbody>
                {(selectedInvoice.items || []).map((it) => (
                  <tr key={it.id}><td>{it.description}</td><td>{it.itemType}</td><td>{it.quantity}</td><td>{formatCurrency(it.unitPrice)}</td><td>{formatCurrency(it.lineTotal)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ fontSize: "0.86rem", color: "#64748B" }}>
            <strong>Lịch sử trạng thái:</strong>{" "}
            {histories.map((h) => `${h.newStatus} (${h.changedBy} - ${formatDateTime(h.changedAt)})`).join(" → ") || "—"}
          </div>
        </div>
      )}

      <div className="card">
        <h3 style={{ fontSize: "1.02rem", color: "#142B50", marginBottom: 12 }}>Lịch sử thanh toán gần đây</h3>
        {payments.length === 0 ? <EmptyState title="Chưa có giao dịch thanh toán" /> : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th>Mã TT</th><th>Hóa đơn</th><th>Phương thức</th><th>Số tiền</th><th>Thu ngân</th><th>Thời gian</th></tr></thead>
              <tbody>
                {payments.slice(0, 10).map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.paymentCode}</strong></td>
                    <td>#{p.invoiceId}</td>
                    <td>{p.paymentMethodName}</td>
                    <td style={{ fontWeight: 700, color: "#16A34A" }}>{formatCurrency(p.amount)}</td>
                    <td>{p.cashierName}</td>
                    <td>{formatDateTime(p.paidAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Xóa hóa đơn"
        message={`Bạn có chắc chắn muốn xóa hóa đơn #${deleteId}? Hệ thống sẽ từ chối xóa hóa đơn đã thanh toán.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
