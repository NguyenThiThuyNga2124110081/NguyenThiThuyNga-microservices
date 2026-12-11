import { useState } from "react";
import { CheckCircle2, CreditCard, FileText, Pill, Receipt, Search, Stethoscope } from "lucide-react";
import { patientService } from "../../services/patientService";
import { examinationService } from "../../services/examinationService";
import { billingService } from "../../services/billingService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency, formatDate, formatDateTime } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

export default function PatientRecordsPage() {
  const [phoneInput, setPhoneInput] = useState("0901234567");
  const [cccdInput, setCccdInput] = useState("");
  const [patient, setPatient] = useState(null);
  const [exams, setExams] = useState([]);
  const [records, setRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [methods, setMethods] = useState([]);

  const [activeTab, setActiveTab] = useState("EXAMS"); // EXAMS | PRESCRIPTIONS | INVOICES | PAYMENTS
  const [payMethod, setPayMethod] = useState("VNPAY_MOCK");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function lookupPatientData(e) {
    if (e) e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!phoneInput.trim() && !cccdInput.trim()) {
      setErrorMsg("Vui lòng nhập Số điện thoại hoặc CCCD mẫu (ví dụ: 0901234567) để tra cứu.");
      return;
    }

    setLoading(true);
    try {
      const p = await patientService.lookup({
        phoneNumber: phoneInput.trim() || undefined,
        identityCardNumber: cccdInput.trim() || undefined
      });
      setPatient(p);

      const [exRes, recRes, prRes, invRes, payRes, pmRes] = await Promise.allSettled([
        examinationService.getByPatient(p.id),
        examinationService.getRecordsByPatient(p.id),
        examinationService.getPrescriptionsByPatient(p.id),
        billingService.getInvoicesByPatient(p.id),
        billingService.getPaymentsByPatient(p.id),
        billingService.getPaymentMethods()
      ]);

      setExams(exRes.status === "fulfilled" ? exRes.value : []);
      setRecords(recRes.status === "fulfilled" ? recRes.value : []);
      setPrescriptions(prRes.status === "fulfilled" ? prRes.value : []);
      setInvoices(invRes.status === "fulfilled" ? invRes.value : []);
      setPayments(payRes.status === "fulfilled" ? payRes.value : []);
      if (pmRes.status === "fulfilled") setMethods(pmRes.value);
    } catch (err) {
      setPatient(null);
      setErrorMsg(extractApiError(err, "Không tìm thấy hồ sơ bệnh nhân phù hợp.").message);
    } finally {
      setLoading(false);
    }
  }

  const handleSimulatedPayment = async (invoiceId) => {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await billingService.confirmPayment({
        invoiceId,
        paymentMethodCode: payMethod,
        cashierName: "Cổng thanh toán mô phỏng Client",
        note: "Thanh toán mô phỏng trực tuyến trên trang khách hàng"
      });
      setSuccessMsg(`Thanh toán mô phỏng thành công cho hóa đơn #${invoiceId}!`);
      await lookupPatientData();
    } catch (err) {
      setErrorMsg(extractApiError(err, "Không thể thực hiện thanh toán.").message);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
      <h1 className="section-title">Hồ sơ khám bệnh, Đơn thuốc &amp; Hóa đơn</h1>
      <p className="section-subtitle">
        Chế độ tra cứu dữ liệu mẫu thực hành (hệ thống hiện chưa áp dụng đăng nhập/phân quyền — vui lòng chỉ tra cứu dữ liệu giả lập như SĐT mẫu <code>0901234567</code>).
      </p>

      <div className="card" style={{ marginBottom: 20 }}>
        <form onSubmit={lookupPatientData} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label className="form-label">Số điện thoại bệnh nhân</label>
            <input className="form-control" value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} placeholder="VD: 0901234567" />
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label className="form-label">Hoặc số CCCD</label>
            <input className="form-control" value={cccdInput} onChange={(e) => setCccdInput(e.target.value)} placeholder="VD: 079190001234" />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Search size={16} /> {loading ? "Đang tải..." : "Tra cứu hồ sơ"}
          </button>
        </form>
      </div>

      <ErrorAlert errorMessage={errorMsg} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {loading ? <LoadingSpinner /> : patient && (
        <>
          <div className="alert alert-info" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              Bệnh nhân: <strong>{patient.fullName}</strong> (#{patient.id}) · SĐT: {patient.phoneNumber} · Ngày sinh: {formatDate(patient.dateOfBirth)}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[
                ["EXAMS", `Kết quả khám (${exams.length})`, Stethoscope],
                ["PRESCRIPTIONS", `Đơn thuốc (${prescriptions.length})`, Pill],
                ["INVOICES", `Hóa đơn (${invoices.length})`, Receipt],
                ["PAYMENTS", `Lịch sử thanh toán (${payments.length})`, CreditCard]
              ].map(([k, label, IconComp]) => (
                <button key={k} type="button" className={`btn btn-sm ${activeTab === k ? "btn-primary" : "btn-outline"}`} onClick={() => setActiveTab(k)}>
                  <IconComp size={14} /> {label}
                </button>
              ))}
            </div>
          </div>

          {activeTab === "EXAMS" && (
            <div style={{ display: "grid", gap: 16 }}>
              {exams.length === 0 ? <EmptyState title="Chưa có lượt khám bệnh nào" /> : exams.map((ex) => (
                <div key={ex.id} className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <h3 style={{ color: "#142B50" }}>Phiếu khám #{ex.id} · {ex.department}</h3>
                    <StatusBadge status={ex.status} />
                  </div>
                  <div style={{ fontSize: "0.88rem", color: "#64748B", marginBottom: 10 }}>
                    Bác sĩ: <strong>{ex.doctorName}</strong> · Ngày khám: {formatDateTime(ex.examinationDate)}
                  </div>
                  <div className="grid-2">
                    <div><strong>Triệu chứng:</strong> {ex.symptoms}</div>
                    <div><strong>Chẩn đoán:</strong> {ex.diagnosis || "Đang cập nhật"}</div>
                    <div><strong>Kết luận:</strong> {ex.conclusion || "—"}</div>
                    <div><strong>Hướng điều trị:</strong> {ex.treatmentPlan || "—"}</div>
                  </div>
                </div>
              ))}

              {records.length > 0 && (
                <div className="card" style={{ background: "#F8FBFF" }}>
                  <h3 style={{ color: "#142B50", marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
                    <FileText size={18} color="#2563EB" /> Tóm tắt hồ sơ bệnh án ({records.length})
                  </h3>
                  {records.map((r) => (
                    <div key={r.id} style={{ padding: "10px 0", borderBottom: "1px solid #E2E8F0" }}>
                      <strong>{r.recordCode}</strong> · {r.vitalSigns}
                      <div style={{ fontSize: "0.9rem", color: "#334155" }}>{r.summary}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "PRESCRIPTIONS" && (
            <div style={{ display: "grid", gap: 16 }}>
              {prescriptions.length === 0 ? <EmptyState title="Chưa có đơn thuốc nào" /> : prescriptions.map((pr) => (
                <div key={pr.id} className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <h3 style={{ color: "#142B50" }}>Đơn thuốc #{pr.id} (Bác sĩ {pr.doctorName})</h3>
                    <StatusBadge status={pr.status} />
                  </div>
                  <div className="table-wrap" style={{ marginBottom: 10 }}>
                    <table>
                      <thead><tr><th>Tên thuốc</th><th>SL</th><th>Liều lượng</th><th>Hướng dẫn</th><th>Thành tiền</th></tr></thead>
                      <tbody>
                        {(pr.items || []).map((it) => (
                          <tr key={it.id}>
                            <td><strong>{it.medicineName}</strong></td>
                            <td>{it.quantity} {it.unit}</td>
                            <td>{it.dosage}</td>
                            <td>{it.usageInstructions || "—"}</td>
                            <td>{formatCurrency(it.lineTotal)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={{ fontSize: "0.88rem", color: "#475569" }}>
                    <strong>Lời dặn:</strong> {pr.notes || "Tuân thủ đúng liều bác sĩ kê"} · <strong>Tạm tính:</strong> {formatCurrency(pr.totalEstimatedAmount)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "INVOICES" && (
            <div style={{ display: "grid", gap: 16 }}>
              <div className="card" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <strong>Chọn cổng thanh toán mô phỏng:</strong>
                <select className="form-control" style={{ width: 260 }} value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                  {methods.length > 0 ? methods.map((m) => <option key={m.code} value={m.code}>{m.name}</option>) : (
                    <>
                      <option value="VNPAY_MOCK">Ví VNPAY (Mô phỏng)</option>
                      <option value="MOMO_MOCK">Ví MoMo (Mô phỏng)</option>
                      <option value="BANK_TRANSFER">Chuyển khoản VietQR</option>
                    </>
                  )}
                </select>
              </div>
              {invoices.length === 0 ? <EmptyState title="Chưa có hóa đơn nào" /> : invoices.map((inv) => (
                <div key={inv.id} className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <div>
                      <h3 style={{ color: "#142B50" }}>{inv.invoiceCode}</h3>
                      <span style={{ fontSize: "0.82rem", color: "#64748B" }}>{inv.invoiceType === "CLINIC" ? "Hóa đơn khám bệnh" : "Hóa đơn quầy thuốc"} · {formatDateTime(inv.createdAt)}</span>
                    </div>
                    <StatusBadge status={inv.paymentStatus} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                    <div>
                      Tạm tính: {formatCurrency(inv.subtotalAmount)} · Giảm BHYT/Khác: {formatCurrency(Number(inv.insuranceDiscount || 0) + Number(inv.additionalDiscount || 0))} ·{" "}
                      <strong className="price-text" style={{ fontSize: "1.05rem" }}>Cần thanh toán: {formatCurrency(inv.totalAmount)}</strong>
                    </div>
                    {inv.paymentStatus === "UNPAID" ? (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => handleSimulatedPayment(inv.id)}>
                        <CreditCard size={15} /> Thanh toán mô phỏng ngay
                      </button>
                    ) : inv.paymentStatus === "PAID" ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#16A34A", fontWeight: 700 }}>
                        <CheckCircle2 size={16} /> Đã thanh toán
                      </span>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "PAYMENTS" && (
            <div className="card">
              {payments.length === 0 ? <EmptyState title="Chưa có giao dịch thanh toán nào" /> : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Mã giao dịch</th><th>Hóa đơn</th><th>Phương thức</th><th>Số tiền</th><th>Trạng thái</th><th>Thời gian</th></tr></thead>
                    <tbody>
                      {payments.map((p) => (
                        <tr key={p.id}>
                          <td><strong>{p.paymentCode}</strong></td>
                          <td>#{p.invoiceId}</td>
                          <td>{p.paymentMethodName}</td>
                          <td className="price-text">{formatCurrency(p.amount)}</td>
                          <td><StatusBadge status={p.status} /></td>
                          <td>{formatDateTime(p.paidAt)}</td>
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
    </div>
  );
}
