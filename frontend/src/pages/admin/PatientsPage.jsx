import { useEffect, useState } from "react";
import { patientService } from "../../services/patientService";
import { extractApiError } from "../../utils/errorHelper";
import ErrorAlert from "../../components/ErrorAlert";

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
  const [subDetails, setSubDetails] = useState({ addresses: [], contacts: [], histories: [] });
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  async function loadPatients() {
    try {
      const data = await patientService.getAll();
      setPatients(data);
    } catch (err) {
      const parsed = extractApiError(err, "Không thể tải danh sách bệnh nhân.");
      setErrorMessage(parsed.message);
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
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Bạn có chắc muốn xóa bệnh nhân #${id}?`)) return;
    setErrorMessage("");
    setSuccessMsg("");
    try {
      await patientService.remove(id);
      setSuccessMsg(`Đã xóa bệnh nhân #${id}.`);
      if (selectedPatient?.id === id) setSelectedPatient(null);
      await loadPatients();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể xóa bệnh nhân.");
      setErrorMessage(parsed.message);
    }
  };

  const handleViewDetail = async (p) => {
    setSelectedPatient(p);
    try {
      const [addresses, contacts, histories] = await Promise.all([
        patientService.getAddressesByPatient(p.id),
        patientService.getContactsByPatient(p.id),
        patientService.getMedicalHistoriesByPatient(p.id)
      ]);
      setSubDetails({ addresses, contacts, histories });
    } catch {
      setSubDetails({ addresses: [], contacts: [], histories: [] });
    }
  };

  const filtered = patients.filter(
    (p) =>
      p.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      p.phoneNumber?.includes(search) ||
      p.identityCardNumber?.includes(search)
  );

  return (
    <div>
      <h1 className="section-title">Quản lý Bệnh nhân (Patient Service - MySQL)</h1>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 14 }}>{editingId ? `Cập nhật Bệnh nhân #${editingId}` : "Thêm Bệnh nhân mới"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Họ và tên *</label>
              <input
                type="text"
                className="form-control"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Nguyễn Văn An"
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
              <label className="form-label">Số CCCD/CMND *</label>
              <input
                type="text"
                className="form-control"
                value={form.identityCardNumber}
                onChange={(e) => setForm({ ...form, identityCardNumber: e.target.value })}
                placeholder="079202001234"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Số điện thoại *</label>
              <input
                type="text"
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
                placeholder="benhnhan@gmail.com"
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? "Lưu thay đổi" : "+ Thêm bệnh nhân"}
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

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 12, flexWrap: "wrap" }}>
          <h3>Danh sách Bệnh nhân ({filtered.length})</h3>
          <input
            type="text"
            className="form-control"
            style={{ width: 280 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, CCCD hoặc SĐT..."
          />
        </div>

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
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>#{p.id}</td>
                  <td><strong>{p.fullName}</strong></td>
                  <td>{p.dateOfBirth}</td>
                  <td>{p.gender}</td>
                  <td>{p.identityCardNumber}</td>
                  <td>{p.phoneNumber}</td>
                  <td>{p.email || "-"}</td>
                  <td style={{ display: "flex", gap: 6 }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => handleViewDetail(p)}>
                      Hồ sơ
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEdit(p)}>
                      Sửa
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedPatient && (
        <div className="card" style={{ marginTop: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3>Hồ sơ Chi tiết: {selectedPatient.fullName} (#{selectedPatient.id})</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedPatient(null)}>
              Đóng
            </button>
          </div>
          <div className="grid-3">
            <div>
              <h4 style={{ marginBottom: 6, color: "#0f766e" }}>Địa chỉ ({subDetails.addresses.length})</h4>
              {subDetails.addresses.length === 0 ? <p>Chưa có</p> : subDetails.addresses.map((a) => (
                <p key={a.id}>{a.addressLine}, {a.ward}, {a.district}, {a.city}</p>
              ))}
            </div>
            <div>
              <h4 style={{ marginBottom: 6, color: "#0f766e" }}>Người liên hệ ({subDetails.contacts.length})</h4>
              {subDetails.contacts.length === 0 ? <p>Chưa có</p> : subDetails.contacts.map((c) => (
                <p key={c.id}>{c.contactName} ({c.relationship}) - {c.phoneNumber}</p>
              ))}
            </div>
            <div>
              <h4 style={{ marginBottom: 6, color: "#0f766e" }}>Tiền sử bệnh ({subDetails.histories.length})</h4>
              {subDetails.histories.length === 0 ? <p>Chưa có</p> : subDetails.histories.map((h) => (
                <p key={h.id}><strong>{h.conditionName}:</strong> {h.notes || h.treatment || "-"}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
