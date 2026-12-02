import { useEffect, useState } from "react";
import { doctorService } from "../../services/doctorService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency } from "../../components/ServiceCard";
import ErrorAlert from "../../components/ErrorAlert";

const emptyForm = {
  fullName: "",
  specialty: "",
  phoneNumber: "",
  email: "",
  consultationFee: "250000",
  isActive: true
};

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  async function loadDoctors() {
    try {
      const data = await doctorService.getAll();
      setDoctors(data);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách bác sĩ.").message);
    }
  }

  useEffect(() => {
    loadDoctors();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");

    const payload = {
      ...form,
      consultationFee: form.consultationFee ? Number(form.consultationFee) : null
    };

    try {
      if (editingId) {
        await doctorService.update(editingId, payload);
        setSuccessMsg("Cập nhật thông tin bác sĩ thành công!");
      } else {
        await doctorService.create(payload);
        setSuccessMsg("Thêm bác sĩ mới thành công!");
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadDoctors();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu thông tin bác sĩ.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleEdit = (doc) => {
    setEditingId(doc.id);
    setForm({
      fullName: doc.fullName || "",
      specialty: doc.specialty || "",
      phoneNumber: doc.phoneNumber || "",
      email: doc.email || "",
      consultationFee: doc.consultationFee ?? "",
      isActive: Boolean(doc.isActive)
    });
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Xác nhận xóa bác sĩ #${id}?`)) return;
    setErrorMessage("");
    setSuccessMsg("");
    try {
      await doctorService.remove(id);
      setSuccessMsg(`Đã xóa bác sĩ #${id}.`);
      await loadDoctors();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể xóa bác sĩ.").message);
    }
  };

  return (
    <div>
      <h1 className="section-title">Quản lý Bác sĩ (Doctor Service - MySQL)</h1>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 14 }}>{editingId ? `Cập nhật Bác sĩ #${editingId}` : "Thêm Bác sĩ mới"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Họ tên bác sĩ *</label>
              <input
                type="text"
                className="form-control"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="BS.CKI Nguyễn Văn Bình"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Chuyên khoa *</label>
              <input
                type="text"
                className="form-control"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                placeholder="Khoa Tim Mạch"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phí khám (VNĐ)</label>
              <input
                type="number"
                className="form-control"
                value={form.consultationFee}
                onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Số điện thoại</label>
              <input
                type="text"
                className="form-control"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                placeholder="0903111222"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="bacsi@clinic.com"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Trạng thái làm việc</label>
              <select
                className="form-control"
                value={form.isActive ? "true" : "false"}
                onChange={(e) => setForm({ ...form, isActive: e.target.value === "true" })}
              >
                <option value="true">Đang hoạt động</option>
                <option value="false">Tạm nghỉ</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? "Lưu thay đổi" : "+ Thêm bác sĩ"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                  setFieldErrors({});
                  setErrorMessage("");
                }}
              >
                Hủy sửa
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card table-wrap">
        <h3 style={{ marginBottom: 14 }}>Danh sách Bác sĩ ({doctors.length})</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Họ tên</th>
              <th>Chuyên khoa</th>
              <th>SĐT</th>
              <th>Email</th>
              <th>Phí khám</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d.id}>
                <td>#{d.id}</td>
                <td><strong>{d.fullName}</strong></td>
                <td>{d.specialty}</td>
                <td>{d.phoneNumber || "-"}</td>
                <td>{d.email || "-"}</td>
                <td style={{ fontWeight: 600 }}>{formatCurrency(d.consultationFee)}</td>
                <td>
                  <span className={`badge ${d.isActive ? "badge-success" : "badge-muted"}`}>
                    {d.isActive ? "Hoạt động" : "Tạm nghỉ"}
                  </span>
                </td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEdit(d)}>
                    Sửa
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}>
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
