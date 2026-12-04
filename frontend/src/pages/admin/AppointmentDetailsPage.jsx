import { useEffect, useState } from "react";
import { FileText, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { appointmentService } from "../../services/appointmentService";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const emptyForm = {
  appointmentId: "",
  medicalServiceId: "",
  consultationType: "",
  quantity: 1,
  estimatedDurationMinutes: 30,
  symptoms: "",
  fee: ""
};

export default function AppointmentDetailsPage() {
  const [details, setDetails] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  async function loadAll() {
    setLoading(true);
    try {
      const [detData, appData, svcData] = await Promise.all([
        appointmentService.getAllDetails(),
        appointmentService.getAll(),
        medicalServiceApi.getAll()
      ]);
      setDetails(detData);
      setAppointments(appData);
      setServices(svcData);
      if (!form.appointmentId && appData.length > 0) {
        const firstSvc = svcData[0];
        setForm((prev) => ({
          ...prev,
          appointmentId: String(appData[0].id),
          medicalServiceId: firstSvc ? String(firstSvc.id) : "",
          consultationType: firstSvc ? firstSvc.name : "",
          fee: firstSvc ? String(firstSvc.price) : ""
        }));
      }
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải chi tiết dịch vụ lịch hẹn.").message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const handleServiceSelect = (svcId) => {
    const matched = services.find((s) => String(s.id) === String(svcId));
    setForm((prev) => ({
      ...prev,
      medicalServiceId: svcId,
      consultationType: matched ? matched.name : prev.consultationType,
      estimatedDurationMinutes: matched ? matched.durationMinutes : prev.estimatedDurationMinutes,
      fee: matched ? String(Number(matched.price) * Number(prev.quantity || 1)) : prev.fee
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");
    const payload = {
      appointmentId: Number(form.appointmentId),
      medicalServiceId: form.medicalServiceId ? Number(form.medicalServiceId) : null,
      consultationType: form.consultationType,
      quantity: Number(form.quantity),
      estimatedDurationMinutes: Number(form.estimatedDurationMinutes),
      symptoms: form.symptoms,
      fee: Number(form.fee)
    };
    try {
      if (editingId) {
        await appointmentService.updateDetail(editingId, payload);
        setSuccessMsg("Cập nhật chi tiết dịch vụ thành công!");
      } else {
        await appointmentService.createDetail(payload);
        setSuccessMsg("Thêm chi tiết dịch vụ vào lịch hẹn thành công!");
      }
      setEditingId(null);
      setForm({ ...emptyForm, appointmentId: appointments[0] ? String(appointments[0].id) : "" });
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu chi tiết dịch vụ.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await appointmentService.deleteDetail(deleteTargetId);
      setSuccessMsg(`Đã xóa chi tiết #${deleteTargetId}.`);
      setDeleteTargetId(null);
      await loadAll();
    } catch (err) {
      setDeleteTargetId(null);
      setErrorMessage(extractApiError(err, "Không thể xóa chi tiết.").message);
    }
  };

  const filtered = details.filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(d.appointmentId).includes(q) ||
      d.consultationType?.toLowerCase().includes(q) ||
      d.symptoms?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 className="section-title" style={{ marginBottom: 4 }}>Quản lý Chi tiết Dịch vụ Hẹn</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Xem, bổ sung hoặc điều chỉnh danh mục dịch vụ khám gắn trong từng lịch hẹn.
        </p>
      </div>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <FileText size={18} color="#2563EB" />
          <h3 style={{ fontSize: "1.06rem", color: "#142B50" }}>
            {editingId ? `Cập nhật Chi tiết #${editingId}` : "Thêm Chi tiết Dịch vụ vào Lịch hẹn"}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Lịch hẹn *</label>
              <select
                className="form-control"
                value={form.appointmentId}
                onChange={(e) => setForm({ ...form, appointmentId: e.target.value })}
              >
                {appointments.map((a) => (
                  <option key={a.id} value={a.id}>#{a.id} - {a.doctorName} ({a.department})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Chọn dịch vụ y tế</label>
              <select
                className="form-control"
                value={form.medicalServiceId}
                onChange={(e) => handleServiceSelect(e.target.value)}
              >
                <option value="">-- Nhập thủ công --</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({formatCurrency(s.price)})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tên dịch vụ hiển thị *</label>
              <input
                className="form-control"
                value={form.consultationType}
                onChange={(e) => setForm({ ...form, consultationType: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Số lượng *</label>
              <input
                type="number"
                min={1}
                className="form-control"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Thời lượng (phút) *</label>
              <input
                type="number"
                min={5}
                className="form-control"
                value={form.estimatedDurationMinutes}
                onChange={(e) => setForm({ ...form, estimatedDurationMinutes: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Thành tiền (VNĐ) *</label>
              <input
                type="number"
                className="form-control"
                value={form.fee}
                onChange={(e) => setForm({ ...form, fee: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">Triệu chứng / Ghi chú dịch vụ</label>
              <input
                className="form-control"
                value={form.symptoms}
                onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> {editingId ? "Lưu cập nhật" : "Thêm chi tiết"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm({ ...emptyForm, appointmentId: appointments[0] ? String(appointments[0].id) : "" });
                }}
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
          <h3 style={{ fontSize: "1.05rem", color: "#142B50" }}>Danh sách Chi tiết Dịch vụ ({filtered.length})</h3>
          <div className="admin-search-box">
            <Search size={16} color="#64748B" />
            <input placeholder="Tìm mã lịch hẹn, tên dịch vụ..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? <LoadingSpinner /> : filtered.length === 0 ? <EmptyState title="Chưa có chi tiết dịch vụ nào" /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Mã lịch hẹn</th>
                  <th>Dịch vụ</th>
                  <th>SL</th>
                  <th>Thời lượng</th>
                  <th>Triệu chứng</th>
                  <th>Thành tiền</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id}>
                    <td style={{ fontWeight: 700 }}>#{d.id}</td>
                    <td><span className="badge badge-primary">#{d.appointmentId}</span></td>
                    <td style={{ fontWeight: 600 }}>{d.consultationType}</td>
                    <td>{d.quantity}</td>
                    <td>{d.estimatedDurationMinutes} phút</td>
                    <td>{d.symptoms || "—"}</td>
                    <td className="price-text">{formatCurrency(d.fee)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-pastel btn-sm"
                          onClick={() => {
                            setEditingId(d.id);
                            setForm({
                              appointmentId: String(d.appointmentId),
                              medicalServiceId: d.medicalServiceId ? String(d.medicalServiceId) : "",
                              consultationType: d.consultationType || "",
                              quantity: d.quantity || 1,
                              estimatedDurationMinutes: d.estimatedDurationMinutes || 30,
                              symptoms: d.symptoms || "",
                              fee: d.fee ?? ""
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Pencil size={14} /> Sửa
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTargetId(d.id)}>
                          <Trash2 size={14} /> Xóa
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

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Xác nhận xóa chi tiết"
        message={`Bạn có chắc muốn xóa chi tiết dịch vụ #${deleteTargetId}?`}
        confirmText="Xóa"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
