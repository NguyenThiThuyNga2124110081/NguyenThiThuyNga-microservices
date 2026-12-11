import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { patientService } from "../../services/patientService";
import { extractApiError } from "../../utils/errorHelper";
import { formatDate } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const emptyForm = {
  fullName: "",
  dateOfBirth: "",
  gender: "Nam",
  identityCardNumber: "",
  phoneNumber: "",
  email: ""
};

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [subDetails, setSubDetails] = useState({ addresses: [], contacts: [], histories: [], insurances: [], appointmentHistories: [] });
  const [insForm, setInsForm] = useState({ insuranceNumber: "", providerName: "BHXH TP. Hồ Chí Minh", coveragePercent: 80, validFrom: "2026-01-01", validTo: "2027-12-31" });
  const [loading, setLoading] = useState(true);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  async function loadPatients() {
    setLoading(true);
    try {
      const data = await patientService.getAll();
      setPatients(data);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách bệnh nhân.").message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPatients();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");

    try {
      if (editingId) {
        await patientService.update(editingId, form);
        setSuccessMsg("Cập nhật thông tin bệnh nhân thành công!");
      } else {
        await patientService.create(form);
        setSuccessMsg("Thêm bệnh nhân mới thành công!");
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadPatients();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu thông tin bệnh nhân.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setForm({
      fullName: p.fullName || "",
      dateOfBirth: p.dateOfBirth || "",
      gender: p.gender || "Nam",
      identityCardNumber: p.identityCardNumber || "",
      phoneNumber: p.phoneNumber || "",
      email: p.email || ""
    });
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    setErrorMessage("");
    setSuccessMsg("");
    try {
      await patientService.remove(deleteTargetId);
      setSuccessMsg(`Đã xóa bệnh nhân #${deleteTargetId}.`);
      if (selectedPatient?.id === deleteTargetId) setSelectedPatient(null);
      setDeleteTargetId(null);
      await loadPatients();
    } catch (err) {
      setDeleteTargetId(null);
      setErrorMessage(extractApiError(err, "Không thể xóa bệnh nhân.").message);
    }
  };

  const handleViewDetail = async (p) => {
    setSelectedPatient(p);
    try {
      const [addresses, contacts, histories, insurances, appointmentHistories] = await Promise.all([
        patientService.getAddressesByPatient(p.id),
        patientService.getContactsByPatient(p.id),
        patientService.getMedicalHistoriesByPatient(p.id),
        patientService.getInsurancesByPatient(p.id).catch(() => []),
        patientService.getAppointmentHistoriesByPatient(p.id).catch(() => [])
      ]);
      setSubDetails({ addresses, contacts, histories, insurances, appointmentHistories });
    } catch {
      setSubDetails({ addresses: [], contacts: [], histories: [], insurances: [], appointmentHistories: [] });
    }
  };

  const handleAddInsurance = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return;
    setErrorMessage("");
    setSuccessMsg("");
    try {
      await patientService.createInsurance({
        patientId: selectedPatient.id,
        ...insForm,
        coveragePercent: Number(insForm.coveragePercent)
      });
      setSuccessMsg("Đã thêm thẻ bảo hiểm y tế thành công!");
      setInsForm({ insuranceNumber: "", providerName: "BHXH TP. Hồ Chí Minh", coveragePercent: 80, validFrom: "2026-01-01", validTo: "2027-12-31" });
      await handleViewDetail(selectedPatient);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể thêm thẻ BHYT.").message);
    }
  };

  const filteredPatients = patients.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(p.id).includes(q) ||
      p.fullName?.toLowerCase().includes(q) ||
      p.phoneNumber?.toLowerCase().includes(q) ||
      p.identityCardNumber?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 className="section-title" style={{ marginBottom: 4 }}>Quản lý Bệnh nhân</h1>
          <p className="section-subtitle" style={{ marginBottom: 0 }}>
            Thêm mới, chỉnh sửa, tra cứu và xem chi tiết hồ sơ bệnh nhân ({patients.length} hồ sơ).
          </p>
        </div>
      </div>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <Users size={18} color="#2563EB" />
          <h3 style={{ fontSize: "1.06rem", color: "#142B50" }}>
            {editingId ? `Cập nhật Bệnh nhân #${editingId}` : "Thêm Bệnh nhân mới"}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Họ và tên *</label>
              <input
                className="form-control"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Nguyễn Văn A"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Ngày sinh *</label>
              <input
                type="date"
                className="form-control"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Giới tính *</label>
              <select
                className="form-control"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Số CCCD (9–12 chữ số) *</label>
              <input
                className="form-control"
                value={form.identityCardNumber}
                onChange={(e) => setForm({ ...form, identityCardNumber: e.target.value })}
                placeholder="079200001234"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Số điện thoại *</label>
              <input
                className="form-control"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                placeholder="0901234567"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="example@gmail.com"
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> {editingId ? "Lưu cập nhật" : "Thêm bệnh nhân"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                  setFieldErrors({});
                }}
              >
                Hủy chỉnh sửa
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
          <h3 style={{ fontSize: "1.05rem", color: "#142B50" }}>
            Danh sách Bệnh nhân ({filteredPatients.length})
          </h3>
          <div className="admin-search-box" style={{ minWidth: 280 }}>
            <Search size={16} color="#64748B" />
            <input
              placeholder="Tìm theo họ tên, SĐT, CCCD..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : filteredPatients.length === 0 ? (
          <EmptyState title="Không tìm thấy bệnh nhân phù hợp" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Họ và tên</th>
                  <th>Ngày sinh</th>
                  <th>Giới tính</th>
                  <th>CCCD</th>
                  <th>Số điện thoại</th>
                  <th>Email</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 700, color: "#142B50" }}>#{p.id}</td>
                    <td style={{ fontWeight: 600 }}>{p.fullName}</td>
                    <td>{formatDate(p.dateOfBirth)}</td>
                    <td>{p.gender}</td>
                    <td>{p.identityCardNumber}</td>
                    <td>{p.phoneNumber}</td>
                    <td>{p.email || "—"}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleViewDetail(p)}>
                          <Eye size={14} /> Xem
                        </button>
                        <button type="button" className="btn btn-pastel btn-sm" onClick={() => handleEdit(p)}>
                          <Pencil size={14} /> Sửa
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTargetId(p.id)}>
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

      {selectedPatient && (
        <div className="card" style={{ borderColor: "#93C5FD" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ fontSize: "1.08rem", color: "#142B50" }}>
              Hồ sơ chi tiết: {selectedPatient.fullName} (#{selectedPatient.id})
            </h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedPatient(null)}>
              Đóng
            </button>
          </div>
          <div className="grid-3">
            <div style={{ padding: 14, borderRadius: 12, background: "#F8FAFC" }}>
              <h4 style={{ fontSize: "0.92rem", color: "#142B50", marginBottom: 8 }}>
                Địa chỉ ({subDetails.addresses.length})
              </h4>
              {subDetails.addresses.length === 0 ? (
                <p style={{ fontSize: "0.84rem", color: "#64748B" }}>Chưa có dữ liệu địa chỉ.</p>
              ) : (
                subDetails.addresses.map((a) => (
                  <p key={a.id} style={{ fontSize: "0.85rem", marginBottom: 6 }}>
                    • {a.addressLine}, {a.ward}, {a.district}, {a.city}
                  </p>
                ))
              )}
            </div>
            <div style={{ padding: 14, borderRadius: 12, background: "#F8FAFC" }}>
              <h4 style={{ fontSize: "0.92rem", color: "#142B50", marginBottom: 8 }}>
                Liên hệ khẩn cấp ({subDetails.contacts.length})
              </h4>
              {subDetails.contacts.length === 0 ? (
                <p style={{ fontSize: "0.84rem", color: "#64748B" }}>Chưa có dữ liệu người liên hệ.</p>
              ) : (
                subDetails.contacts.map((c) => (
                  <p key={c.id} style={{ fontSize: "0.85rem", marginBottom: 6 }}>
                    • {c.contactName} ({c.relationship}) – {c.phoneNumber}
                  </p>
                ))
              )}
            </div>
            <div style={{ padding: 14, borderRadius: 12, background: "#F8FAFC" }}>
              <h4 style={{ fontSize: "0.92rem", color: "#142B50", marginBottom: 8 }}>
                Tiền sử bệnh ({subDetails.histories.length})
              </h4>
              {subDetails.histories.length === 0 ? (
                <p style={{ fontSize: "0.84rem", color: "#64748B" }}>Chưa ghi nhận tiền sử bệnh.</p>
              ) : (
                subDetails.histories.map((h) => (
                  <p key={h.id} style={{ fontSize: "0.85rem", marginBottom: 6 }}>
                    • <strong>{h.conditionName}</strong>: {h.treatment || "Theo dõi định kỳ"}
                  </p>
                ))
              )}
            </div>
          </div>

          <div style={{ marginTop: 16, padding: 14, borderRadius: 12, background: "#F0FDF4", border: "1px solid #BBF7D0" }}>
            <h4 style={{ fontSize: "0.94rem", color: "#142B50", marginBottom: 8 }}>
              Thẻ Bảo hiểm Y tế ({subDetails.insurances?.length || 0})
            </h4>
            {(subDetails.insurances || []).map((ins) => (
              <div key={ins.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.85rem", marginBottom: 6 }}>
                <span>• Số thẻ: <strong>{ins.insuranceNumber}</strong> ({ins.providerName}) — Hưởng <strong>{ins.coveragePercent}%</strong> (HSD: {formatDate(ins.validTo)})</span>
                <button type="button" className="btn btn-outline btn-sm" onClick={async () => { await patientService.deleteInsurance(ins.id); await handleViewDetail(selectedPatient); }}>Xóa</button>
              </div>
            ))}
            <form onSubmit={handleAddInsurance} style={{ display: "grid", gridTemplateColumns: "1.2fr 1.4fr 0.6fr 0.9fr 0.9fr auto", gap: 8, marginTop: 10 }}>
              <input value={insForm.insuranceNumber} onChange={(e) => setInsForm({ ...insForm, insuranceNumber: e.target.value })} placeholder="Số thẻ BHYT *" required />
              <input value={insForm.providerName} onChange={(e) => setInsForm({ ...insForm, providerName: e.target.value })} placeholder="Nơi cấp BHYT *" required />
              <input type="number" min="0" max="100" value={insForm.coveragePercent} onChange={(e) => setInsForm({ ...insForm, coveragePercent: e.target.value })} placeholder="%" required />
              <input type="date" value={insForm.validFrom} onChange={(e) => setInsForm({ ...insForm, validFrom: e.target.value })} required />
              <input type="date" value={insForm.validTo} onChange={(e) => setInsForm({ ...insForm, validTo: e.target.value })} required />
              <button type="submit" className="btn btn-primary btn-sm">Thêm BHYT</button>
            </form>
          </div>

          <div style={{ marginTop: 16, padding: 14, borderRadius: 12, background: "#EFF6FF", border: "1px solid #BFDBFE" }}>
            <h4 style={{ fontSize: "0.94rem", color: "#142B50", marginBottom: 8 }}>
              Lịch sử đặt lịch khám đồng bộ qua RabbitMQ ({subDetails.appointmentHistories?.length || 0})
            </h4>
            {!subDetails.appointmentHistories || subDetails.appointmentHistories.length === 0 ? (
              <p style={{ fontSize: "0.84rem", color: "#64748B" }}>
                Chưa có sự kiện đặt lịch nào được ghi nhận tại Patient Service.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {subDetails.appointmentHistories.map((ah) => (
                  <div key={ah.id} style={{ fontSize: "0.85rem", color: "#1E293B" }}>
                    • Lịch hẹn <strong>#{ah.appointmentId}</strong> – {ah.doctorName} ({ah.department}) | Trạng thái: <strong>{ah.status}</strong> | Sự kiện: <code>{ah.eventType}</code>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Xóa hồ sơ bệnh nhân"
        message={`Bạn có chắc muốn xóa bệnh nhân #${deleteTargetId}? Dữ liệu đã xóa sẽ không thể khôi phục.`}
        confirmText="Xóa hồ sơ"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
