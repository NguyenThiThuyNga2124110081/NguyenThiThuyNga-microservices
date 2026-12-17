import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, ClipboardCheck, FileText, Pencil, Pill, Plus, Receipt, Search, Stethoscope, Trash2 } from "lucide-react";
import { examinationService } from "../../services/examinationService";
import { patientService } from "../../services/patientService";
import { doctorService } from "../../services/doctorService";
import { appointmentService } from "../../services/appointmentService";
import { pharmacyService } from "../../services/pharmacyService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import ConfirmModal from "../../components/ConfirmModal";
import Pagination from "../../components/Pagination";

const emptyExamForm = {
  appointmentId: "", patientId: "", doctorId: "", symptoms: "",
  diagnosis: "", conclusion: "", treatmentPlan: "", consultationFee: "", status: "IN_PROGRESS"
};

const emptyPrescForm = {
  examinationId: "", followUpDate: "", notes: "",
  items: [{ medicineId: "", quantity: 1, dosage: "2 viên/ngày chia 2 lần", usageInstructions: "Uống sau bữa ăn" }]
};

const emptyRecordForm = {
  patientId: "", examinationId: "", chiefComplaint: "",
  vitalSigns: "HA: 120/80 mmHg, Mạch: 76 l/p, Nhiệt độ: 36.6°C",
  summary: "", recommendations: "", followUpDate: ""
};

export default function ExaminationsAdminPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState("EXAMS"); // EXAMS | PRESCRIPTIONS | RECORDS
  const [exams, setExams] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [medicines, setMedicines] = useState([]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [examForm, setExamForm] = useState(emptyExamForm);
  const [editingExamId, setEditingExamId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'EXAM'|'PRESC'|'RECORD', id }

  const [prescForm, setPrescForm] = useState(emptyPrescForm);
  const [editingPrescId, setEditingPrescId] = useState(null);

  const [recordForm, setRecordForm] = useState(emptyRecordForm);
  const [editingRecordId, setEditingRecordId] = useState(null);

  async function loadAll() {
    setLoading(true);
    try {
      const [examRes, prescRes, recRes, patRes, docRes, appRes, medRes] = await Promise.allSettled([
        examinationService.getAll(),
        examinationService.getAllPrescriptions(),
        examinationService.getAllRecords(),
        patientService.getAll(),
        doctorService.getAll(),
        appointmentService.getAll(),
        pharmacyService.getAllMedicines()
      ]);
      if (examRes.status === "fulfilled") setExams(examRes.value);
      if (prescRes.status === "fulfilled") setPrescriptions(prescRes.value);
      if (recRes.status === "fulfilled") setRecords(recRes.value);
      if (patRes.status === "fulfilled") setPatients(patRes.value);
      if (docRes.status === "fulfilled") setDoctors(docRes.value);
      if (appRes.status === "fulfilled") setAppointments(appRes.value);
      if (medRes.status === "fulfilled") setMedicines(medRes.value);
      if (examRes.status === "rejected") {
        setErrorMsg("Chưa kết nối được Examination Service (cổng 8084). Vui lòng khởi động service để thao tác khám bệnh.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    const appIdParam = searchParams.get("appointmentId");
    if (appIdParam && appointments.length > 0 && !editingExamId) {
      const app = appointments.find((a) => String(a.id) === String(appIdParam));
      if (app) {
        setTab("EXAMS");
        setExamForm((prev) => ({
          ...prev,
          appointmentId: app.id,
          patientId: app.patientId,
          doctorId: app.doctorId || "",
          symptoms: app.reason || prev.symptoms
        }));
      }
    }
  }, [searchParams, appointments, editingExamId]);

  const handleSelectAppointment = (appId) => {
    const app = appointments.find((a) => String(a.id) === String(appId));
    if (app) {
      setExamForm((prev) => ({
        ...prev,
        appointmentId: app.id,
        patientId: app.patientId,
        doctorId: app.doctorId || "",
        symptoms: app.reason || prev.symptoms
      }));
    } else {
      setExamForm((prev) => ({ ...prev, appointmentId: "" }));
    }
  };

  const handleSaveExam = async (e) => {
    e.preventDefault();
    setErrorMsg(""); setFieldErrors({}); setSuccessMsg("");
    try {
      const payload = {
        appointmentId: examForm.appointmentId ? Number(examForm.appointmentId) : null,
        patientId: Number(examForm.patientId),
        doctorId: Number(examForm.doctorId),
        symptoms: examForm.symptoms,
        diagnosis: examForm.diagnosis,
        conclusion: examForm.conclusion,
        treatmentPlan: examForm.treatmentPlan,
        consultationFee: examForm.consultationFee !== "" && examForm.consultationFee !== null ? Number(examForm.consultationFee) : null,
        status: examForm.status || (examForm.diagnosis?.trim() ? "COMPLETED" : "IN_PROGRESS")
      };
      if (editingExamId) {
        await examinationService.update(editingExamId, payload);
        setSuccessMsg(`Đã cập nhật phiếu khám #${editingExamId} thành công!`);
      } else {
        await examinationService.create(payload);
        setSuccessMsg("Đã lập phiếu khám bệnh liên kết Microservices thành công!");
      }
      setExamForm(emptyExamForm);
      setEditingExamId(null);
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu phiếu khám bệnh.");
      setErrorMsg(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleCompleteExam = async (id) => {
    setErrorMsg(""); setSuccessMsg("");
    try {
      await examinationService.complete(id);
      setSuccessMsg(`Đã hoàn thành phiếu khám #${id} và phát sự kiện sang Billing Service.`);
      await loadAll();
    } catch (err) {
      setErrorMsg(extractApiError(err, "Không thể hoàn thành phiếu khám.").message);
    }
  };

  const handleSavePrescription = async (e) => {
    e.preventDefault();
    setErrorMsg(""); setFieldErrors({}); setSuccessMsg("");
    try {
      const payload = {
        examinationId: Number(prescForm.examinationId),
        followUpDate: prescForm.followUpDate || null,
        notes: prescForm.notes,
        items: prescForm.items.map((i) => ({
          medicineId: Number(i.medicineId),
          quantity: Number(i.quantity),
          dosage: i.dosage,
          usageInstructions: i.usageInstructions
        }))
      };
      if (editingPrescId) {
        await examinationService.updatePrescription(editingPrescId, payload);
        setSuccessMsg(`Đã cập nhật đơn thuốc #${editingPrescId} thành công!`);
      } else {
        await examinationService.createPrescription(payload);
        setSuccessMsg("Đã kê đơn thuốc thành công (đã kiểm tra tồn kho thuốc và gửi thông báo sang Quầy thuốc)!");
      }
      setPrescForm(emptyPrescForm);
      setEditingPrescId(null);
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu đơn thuốc.");
      setErrorMsg(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleSaveRecord = async (e) => {
    e.preventDefault();
    setErrorMsg(""); setFieldErrors({}); setSuccessMsg("");
    try {
      const payload = {
        patientId: Number(recordForm.patientId),
        examinationId: recordForm.examinationId ? Number(recordForm.examinationId) : null,
        chiefComplaint: recordForm.chiefComplaint,
        vitalSigns: recordForm.vitalSigns,
        summary: recordForm.summary,
        recommendations: recordForm.recommendations,
        followUpDate: recordForm.followUpDate || null
      };
      if (editingRecordId) {
        await examinationService.updateRecord(editingRecordId, payload);
        setSuccessMsg(`Đã cập nhật hồ sơ bệnh án #${editingRecordId} thành công!`);
      } else {
        await examinationService.createRecord(payload);
        setSuccessMsg("Đã lưu hồ sơ bệnh án thành công!");
      }
      setRecordForm(emptyRecordForm);
      setEditingRecordId(null);
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu hồ sơ bệnh án.");
      setErrorMsg(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setErrorMsg(""); setSuccessMsg("");
    try {
      if (deleteTarget.type === "EXAM") {
        await examinationService.remove(deleteTarget.id);
        setSuccessMsg(`Đã xóa phiếu khám #${deleteTarget.id}.`);
      } else if (deleteTarget.type === "PRESC") {
        await examinationService.deletePrescription(deleteTarget.id);
        setSuccessMsg(`Đã xóa đơn thuốc #${deleteTarget.id}.`);
      } else if (deleteTarget.type === "RECORD") {
        await examinationService.deleteRecord(deleteTarget.id);
        setSuccessMsg(`Đã xóa hồ sơ bệnh án #${deleteTarget.id}.`);
      }
      setDeleteTarget(null);
      await loadAll();
    } catch (err) {
      setDeleteTarget(null);
      setErrorMsg(extractApiError(err, "Không thể xóa dữ liệu.").message);
    }
  };

  const filteredExams = exams.filter((ex) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (ex.patientName || "").toLowerCase().includes(q) ||
      (ex.doctorName || "").toLowerCase().includes(q) ||
      (ex.diagnosis || "").toLowerCase().includes(q)
    );
  });

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredExams.length / pageSize));
  const pagedExams = filteredExams.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: "1.45rem", color: "#142B50" }}>Quản lý Khám bệnh &amp; Kê đơn thuốc</h2>
          <p style={{ color: "#64748B", fontSize: "0.9rem" }}>
            Thêm, sửa, xóa phiếu khám bệnh, hồ sơ bệnh án và đơn thuốc (kiểm tra tồn kho tự động)
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className={`btn btn-sm ${tab === "EXAMS" ? "btn-primary" : "btn-outline"}`} onClick={() => setTab("EXAMS")}>
            <Stethoscope size={15} /> Phiếu khám ({exams.length})
          </button>
          <button type="button" className={`btn btn-sm ${tab === "PRESCRIPTIONS" ? "btn-primary" : "btn-outline"}`} onClick={() => setTab("PRESCRIPTIONS")}>
            <Pill size={15} /> Đơn thuốc ({prescriptions.length})
          </button>
          <button type="button" className={`btn btn-sm ${tab === "RECORDS" ? "btn-primary" : "btn-outline"}`} onClick={() => setTab("RECORDS")}>
            <FileText size={15} /> Hồ sơ bệnh án ({records.length})
          </button>
        </div>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      <ErrorAlert errorMessage={errorMsg} fieldErrors={fieldErrors} />

      {loading ? <LoadingSpinner text="Đang tải dữ liệu khám bệnh..." /> : (
        <>
          {tab === "EXAMS" && (
            <>
              <div className="card" style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  <Plus size={18} color="#2563EB" /> {editingExamId ? `Cập nhật phiếu khám #${editingExamId}` : "Lập phiếu khám bệnh mới"}
                </h3>
                <form onSubmit={handleSaveExam}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Từ lịch hẹn đã tiếp nhận (tùy chọn)</label>
                      <select value={examForm.appointmentId} disabled={Boolean(editingExamId)} onChange={(e) => handleSelectAppointment(e.target.value)}>
                        <option value="">-- Khám trực tiếp không qua lịch hẹn --</option>
                        {appointments.filter((a) => a.status !== "CANCELLED").map((a) => (
                          <option key={a.id} value={a.id}>#{a.id} · BN #{a.patientId} · {a.doctorName} ({a.status})</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Bệnh nhân *</label>
                      <select value={examForm.patientId} disabled={Boolean(editingExamId)} onChange={(e) => setExamForm({ ...examForm, patientId: e.target.value })} required>
                        <option value="">-- Chọn bệnh nhân --</option>
                        {patients.map((p) => (
                          <option key={p.id} value={p.id}>#{p.id} - {p.fullName} ({p.phoneNumber})</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Bác sĩ khám *</label>
                      <select value={examForm.doctorId} disabled={Boolean(editingExamId)} onChange={(e) => setExamForm({ ...examForm, doctorId: e.target.value })} required>
                        <option value="">-- Chọn bác sĩ --</option>
                        {doctors.map((d) => (
                          <option key={d.id} value={d.id}>{d.fullName} ({d.specialty})</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Phí khám (VNĐ)</label>
                      <input type="number" min="0" value={examForm.consultationFee} onChange={(e) => setExamForm({ ...examForm, consultationFee: e.target.value })} placeholder="VD: 300000" />
                    </div>
                    <div className="form-group" style={{ gridColumn: "span 2" }}>
                      <label>Triệu chứng lâm sàng *</label>
                      <input value={examForm.symptoms} onChange={(e) => setExamForm({ ...examForm, symptoms: e.target.value })} placeholder="VD: Ho khan, đau rát họng..." required />
                    </div>
                    <div className="form-group">
                      <label>Chẩn đoán</label>
                      <input value={examForm.diagnosis} onChange={(e) => setExamForm({ ...examForm, diagnosis: e.target.value })} placeholder="VD: Viêm họng cấp (J02)" />
                    </div>
                    <div className="form-group">
                      <label>Kết luận &amp; Hướng điều trị</label>
                      <input value={examForm.treatmentPlan} onChange={(e) => setExamForm({ ...examForm, treatmentPlan: e.target.value })} placeholder="Kháng viêm, hạ sốt khi cần" />
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      <ClipboardCheck size={16} /> {editingExamId ? "Lưu cập nhật" : "Tạo phiếu khám"}
                    </button>
                    {editingExamId && (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingExamId(null); setExamForm(emptyExamForm); }}>
                        Hủy chỉnh sửa
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
                  <div style={{ position: "relative", flex: 1, minWidth: 240 }}>
                    <Search size={16} color="#64748B" style={{ position: "absolute", left: 12, top: 11 }} />
                    <input style={{ width: "100%", paddingLeft: 36 }} placeholder="Tìm theo tên bệnh nhân, bác sĩ, chẩn đoán..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
                  </div>
                  <span className="badge badge-primary">{filteredExams.length} phiếu khám</span>
                </div>

                {pagedExams.length === 0 ? <EmptyState title="Chưa có phiếu khám bệnh nào" /> : (
                  <div className="table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr><th>Mã PK</th><th>Bệnh nhân</th><th>Bác sĩ &amp; Khoa</th><th>Triệu chứng &amp; Chẩn đoán</th><th>Phí khám</th><th>Trạng thái</th><th>Thao tác</th></tr>
                      </thead>
                      <tbody>
                        {pagedExams.map((ex) => (
                          <tr key={ex.id}>
                            <td><strong>#{ex.id}</strong>{ex.appointmentId ? <div style={{ fontSize: "0.75rem", color: "#64748B" }}>Lịch #{ex.appointmentId}</div> : null}</td>
                            <td>{ex.patientName}</td>
                            <td><div style={{ fontWeight: 600 }}>{ex.doctorName}</div><div style={{ fontSize: "0.78rem", color: "#64748B" }}>{ex.department}</div></td>
                            <td><div>{ex.symptoms}</div>{ex.diagnosis && <div style={{ fontSize: "0.8rem", color: "#2563EB", fontWeight: 600 }}>CĐ: {ex.diagnosis}</div>}</td>
                            <td>{formatCurrency(ex.consultationFee)}</td>
                            <td><StatusBadge status={ex.status} /></td>
                            <td>
                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  title="Chỉnh sửa phiếu khám"
                                  onClick={() => {
                                    setEditingExamId(ex.id);
                                    setExamForm({
                                      appointmentId: ex.appointmentId || "",
                                      patientId: ex.patientId || "",
                                      doctorId: ex.doctorId || "",
                                      symptoms: ex.symptoms || "",
                                      diagnosis: ex.diagnosis || "",
                                      conclusion: ex.conclusion || "",
                                      treatmentPlan: ex.treatmentPlan || "",
                                      consultationFee: ex.consultationFee || "",
                                      status: ex.status || "IN_PROGRESS"
                                    });
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                  }}
                                >
                                  <Pencil size={14} />
                                </button>
                                {ex.status === "IN_PROGRESS" && (
                                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleCompleteExam(ex.id)}>
                                    <CheckCircle2 size={14} /> Hoàn thành
                                  </button>
                                )}
                                {ex.status === "COMPLETED" && (
                                  <button type="button" className="btn btn-primary btn-sm" title="Lập hoặc xem hóa đơn khám" onClick={() => navigate(`/admin/invoices?examinationId=${ex.id}`)}>
                                    <Receipt size={14} /> Hóa đơn
                                  </button>
                                )}
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setPrescForm((p) => ({ ...p, examinationId: ex.id })); setTab("PRESCRIPTIONS"); }}>
                                  Kê đơn
                                </button>
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => setDeleteTarget({ type: "EXAM", id: ex.id })}>
                                  <Trash2 size={14} color="#DC2626" />
                                </button>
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
            </>
          )}

          {tab === "PRESCRIPTIONS" && (
            <>
              <div className="card" style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 14 }}>
                  {editingPrescId ? `Chỉnh sửa đơn thuốc #${editingPrescId}` : "Kê đơn thuốc mới (kiểm tra tồn kho Pharmacy Service)"}
                </h3>
                <form onSubmit={handleSavePrescription}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Phiếu khám bệnh *</label>
                      <select value={prescForm.examinationId} onChange={(e) => setPrescForm({ ...prescForm, examinationId: e.target.value })} required>
                        <option value="">-- Chọn phiếu khám --</option>
                        {exams.map((ex) => <option key={ex.id} value={ex.id}>#{ex.id} · {ex.patientName} ({ex.diagnosis || ex.symptoms})</option>)}
                      </select>
                    </div>
                    <div className="form-group"><label>Ngày tái khám</label><input type="date" value={prescForm.followUpDate} onChange={(e) => setPrescForm({ ...prescForm, followUpDate: e.target.value })} /></div>
                    <div className="form-group" style={{ gridColumn: "span 2" }}><label>Lời dặn bác sĩ</label><input value={prescForm.notes} onChange={(e) => setPrescForm({ ...prescForm, notes: e.target.value })} /></div>
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <label style={{ fontWeight: 700, fontSize: "0.86rem", display: "block", marginBottom: 8 }}>Chi tiết thuốc *</label>
                    {prescForm.items.map((item, idx) => (
                      <div key={idx} style={{ display: "grid", gridTemplateColumns: "2fr 0.7fr 1.3fr 1.5fr auto", gap: 8, marginBottom: 8 }}>
                        <select value={item.medicineId} onChange={(e) => { const n = [...prescForm.items]; n[idx].medicineId = e.target.value; setPrescForm({ ...prescForm, items: n }); }} required>
                          <option value="">-- Chọn thuốc từ kho --</option>
                          {medicines.map((m) => <option key={m.id} value={m.id}>{m.name} (Tồn: {m.stockQuantity} {m.unit} - {formatCurrency(m.price)})</option>)}
                        </select>
                        <input type="number" min="1" value={item.quantity} onChange={(e) => { const n = [...prescForm.items]; n[idx].quantity = e.target.value; setPrescForm({ ...prescForm, items: n }); }} required />
                        <input value={item.dosage} onChange={(e) => { const n = [...prescForm.items]; n[idx].dosage = e.target.value; setPrescForm({ ...prescForm, items: n }); }} placeholder="Liều lượng" required />
                        <input value={item.usageInstructions} onChange={(e) => { const n = [...prescForm.items]; n[idx].usageInstructions = e.target.value; setPrescForm({ ...prescForm, items: n }); }} placeholder="Cách dùng" />
                        <button type="button" className="btn btn-outline btn-sm" disabled={prescForm.items.length === 1} onClick={() => setPrescForm({ ...prescForm, items: prescForm.items.filter((_, i) => i !== idx) })}><Trash2 size={14} /></button>
                      </div>
                    ))}
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setPrescForm({ ...prescForm, items: [...prescForm.items, { medicineId: "", quantity: 1, dosage: "1 viên/ngày", usageInstructions: "Sau ăn" }] })}>+ Thêm dòng thuốc</button>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button type="submit" className="btn btn-primary btn-sm"><Pill size={16} /> {editingPrescId ? "Lưu cập nhật đơn thuốc" : "Lưu đơn thuốc"}</button>
                    {editingPrescId && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingPrescId(null); setPrescForm(emptyPrescForm); }}>Hủy chỉnh sửa</button>}
                  </div>
                </form>
              </div>

              <div className="card">
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 12 }}>Danh sách đơn thuốc</h3>
                {prescriptions.length === 0 ? <EmptyState title="Chưa có đơn thuốc nào" /> : (
                  <div className="table-wrap">
                    <table className="admin-table">
                      <thead><tr><th>Mã đơn</th><th>Bệnh nhân</th><th>Bác sĩ kê</th><th>Thuốc kê</th><th>Dự kiến</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                      <tbody>
                        {prescriptions.map((pr) => (
                          <tr key={pr.id}>
                            <td><strong>#{pr.id}</strong> <span style={{ fontSize: "0.76rem", color: "#64748B" }}>(PK #{pr.examinationId})</span></td>
                            <td>{pr.patientName}</td>
                            <td>{pr.doctorName}</td>
                            <td>{(pr.items || []).map((it) => <div key={it.id} style={{ fontSize: "0.82rem" }}>• <strong>{it.medicineName}</strong> x {it.quantity} {it.unit} ({it.dosage})</div>)}</td>
                            <td>{formatCurrency(pr.totalEstimatedAmount)}</td>
                            <td><StatusBadge status={pr.status} /></td>
                            <td>
                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                {pr.status === "PENDING_DISPENSE" && (
                                  <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    title="Chuyển sang Quầy thuốc để cấp phát FEFO"
                                    onClick={() => navigate(`/admin/medicines?tab=DISPENSE&prescriptionId=${pr.id}`)}
                                  >
                                    <Pill size={14} /> Cấp phát
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => {
                                    setEditingPrescId(pr.id);
                                    setPrescForm({
                                      examinationId: pr.examinationId,
                                      followUpDate: pr.followUpDate || "",
                                      notes: pr.notes || "",
                                      items: (pr.items || []).map((i) => ({ medicineId: i.medicineId, quantity: i.quantity, dosage: i.dosage, usageInstructions: i.usageInstructions || "" }))
                                    });
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                  }}
                                >
                                  <Pencil size={14} />
                                </button>
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => setDeleteTarget({ type: "PRESC", id: pr.id })}>
                                  <Trash2 size={14} color="#DC2626" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {tab === "RECORDS" && (
            <>
              <div className="card" style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 14 }}>
                  {editingRecordId ? `Chỉnh sửa hồ sơ bệnh án #${editingRecordId}` : "Tạo hồ sơ bệnh án"}
                </h3>
                <form onSubmit={handleSaveRecord}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Bệnh nhân *</label>
                      <select value={recordForm.patientId} disabled={Boolean(editingRecordId)} onChange={(e) => setRecordForm({ ...recordForm, patientId: e.target.value })} required>
                        <option value="">-- Chọn bệnh nhân --</option>
                        {patients.map((p) => <option key={p.id} value={p.id}>#{p.id} - {p.fullName}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Phiếu khám liên kết</label>
                      <select value={recordForm.examinationId} onChange={(e) => setRecordForm({ ...recordForm, examinationId: e.target.value })}>
                        <option value="">-- Không liên kết --</option>
                        {exams.map((ex) => <option key={ex.id} value={ex.id}>#{ex.id} - {ex.patientName}</option>)}
                      </select>
                    </div>
                    <div className="form-group"><label>Chỉ số sinh hiệu</label><input value={recordForm.vitalSigns} onChange={(e) => setRecordForm({ ...recordForm, vitalSigns: e.target.value })} /></div>
                    <div className="form-group"><label>Ngày tái khám</label><input type="date" value={recordForm.followUpDate} onChange={(e) => setRecordForm({ ...recordForm, followUpDate: e.target.value })} /></div>
                    <div className="form-group" style={{ gridColumn: "span 2" }}><label>Tóm tắt bệnh án *</label><textarea rows={2} value={recordForm.summary} onChange={(e) => setRecordForm({ ...recordForm, summary: e.target.value })} required /></div>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button type="submit" className="btn btn-primary btn-sm">{editingRecordId ? "Lưu cập nhật HSBA" : "Lưu hồ sơ bệnh án"}</button>
                    {editingRecordId && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingRecordId(null); setRecordForm(emptyRecordForm); }}>Hủy chỉnh sửa</button>}
                  </div>
                </form>
              </div>

              <div className="card">
                {records.length === 0 ? <EmptyState title="Chưa có hồ sơ bệnh án" /> : (
                  <div className="table-wrap">
                    <table className="admin-table">
                      <thead><tr><th>Mã HSBA</th><th>Bệnh nhân</th><th>Sinh hiệu</th><th>Tóm tắt</th><th>Ngày tạo</th><th>Thao tác</th></tr></thead>
                      <tbody>
                        {records.map((r) => (
                          <tr key={r.id}>
                            <td><strong>{r.recordCode}</strong></td>
                            <td>{r.patientName}</td>
                            <td style={{ fontSize: "0.82rem" }}>{r.vitalSigns || "—"}</td>
                            <td>{r.summary}</td>
                            <td>{formatDateTime(r.createdAt)}</td>
                            <td>
                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => {
                                    setEditingRecordId(r.id);
                                    setRecordForm({
                                      patientId: r.patientId || "",
                                      examinationId: r.examinationId || "",
                                      chiefComplaint: r.chiefComplaint || "",
                                      vitalSigns: r.vitalSigns || "",
                                      summary: r.summary || "",
                                      recommendations: r.recommendations || "",
                                      followUpDate: r.followUpDate || ""
                                    });
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                  }}
                                >
                                  <Pencil size={14} />
                                </button>
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => setDeleteTarget({ type: "RECORD", id: r.id })}>
                                  <Trash2 size={14} color="#DC2626" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Xác nhận xóa"
        message={`Bạn có chắc muốn xóa dữ liệu #${deleteTarget?.id}? Hệ thống sẽ từ chối nếu dữ liệu đã hoàn thành hoặc đã cấp phát.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
