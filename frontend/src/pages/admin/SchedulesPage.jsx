import { useEffect, useState } from "react";
import { doctorService } from "../../services/doctorService";
import { extractApiError } from "../../utils/errorHelper";
import ErrorAlert from "../../components/ErrorAlert";

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

const emptyForm = {
  doctorId: "",
  workDate: getTodayDate(),
  shift: "SÁNG",
  startTime: "08:00",
  endTime: "12:00",
  maxPatients: 20,
  status: "AVAILABLE",
  roomNumber: "P.201 - Lầu 2"
};

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  async function loadAll() {
    try {
      const [sch, doc] = await Promise.all([
        doctorService.getSchedules(),
        doctorService.getAll()
      ]);
      setSchedules(sch);
      setDoctors(doc);
      if (!form.doctorId && doc.length > 0) {
        setForm((prev) => ({ ...prev, doctorId: String(doc[0].id) }));
      }
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải dữ liệu ca trực.").message);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const doctorNameMap = Object.fromEntries(doctors.map((d) => [d.id, d.fullName]));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");

    const normalizeTime = (t) => (t && t.length === 5 ? `${t}:00` : t);
    const payload = {
      doctorId: form.doctorId ? Number(form.doctorId) : null,
      workDate: form.workDate,
      shift: form.shift,
      startTime: normalizeTime(form.startTime),
      endTime: normalizeTime(form.endTime),
      maxPatients: Number(form.maxPatients),
      status: form.status,
      roomNumber: form.roomNumber
    };

    try {
      if (editingId) {
        await doctorService.updateSchedule(editingId, payload);
        setSuccessMsg("Cập nhật ca trực thành công!");
      } else {
        await doctorService.createSchedule(payload);
        setSuccessMsg("Thêm ca trực mới thành công!");
      }
      setEditingId(null);
      setForm({ ...emptyForm, doctorId: doctors[0] ? String(doctors[0].id) : "" });
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu ca trực.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleEdit = (s) => {
    setEditingId(s.id);
    setForm({
      doctorId: String(s.doctorId),
      workDate: s.workDate || getTodayDate(),
      shift: s.shift || "SÁNG",
      startTime: s.startTime ? s.startTime.slice(0, 5) : "08:00",
      endTime: s.endTime ? s.endTime.slice(0, 5) : "12:00",
      maxPatients: s.maxPatients || 20,
      status: s.status || "AVAILABLE",
      roomNumber: s.roomNumber || ""
    });
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Xác nhận xóa ca trực #${id}?`)) return;
    try {
      await doctorService.deleteSchedule(id);
      setSuccessMsg(`Đã xóa ca trực #${id}.`);
      await loadAll();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể xóa ca trực.").message);
    }
  };

  return (
    <div>
      <h1 className="section-title">Quản lý Ca trực &amp; Lịch khám Bác sĩ (Doctor Service)</h1>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 14 }}>{editingId ? `Cập nhật Ca trực #${editingId}` : "Thêm Ca trực mới"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Bác sĩ *</label>
              <select
                className="form-control"
                value={form.doctorId}
                onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
              >
                <option value="">-- Chọn bác sĩ --</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>{d.fullName} ({d.specialty})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Ngày làm việc *</label>
              <input
                type="date"
                className="form-control"
                value={form.workDate}
                onChange={(e) => setForm({ ...form, workDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Ca trực</label>
              <select
                className="form-control"
                value={form.shift}
                onChange={(e) => setForm({ ...form, shift: e.target.value })}
              >
                <option value="SÁNG">SÁNG</option>
                <option value="CHIỀU">CHIỀU</option>
                <option value="TỐI">TỐI</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Giờ bắt đầu</label>
              <input
                type="time"
                className="form-control"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Giờ kết thúc</label>
              <input
                type="time"
                className="form-control"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Số BN tối đa</label>
              <input
                type="number"
                className="form-control"
                value={form.maxPatients}
                onChange={(e) => setForm({ ...form, maxPatients: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phòng khám</label>
              <input
                type="text"
                className="form-control"
                value={form.roomNumber}
                onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Trạng thái</label>
              <select
                className="form-control"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="FULL">FULL</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? "Lưu thay đổi" : "+ Tạo ca trực"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm({ ...emptyForm, doctorId: doctors[0] ? String(doctors[0].id) : "" });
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
        <h3 style={{ marginBottom: 14 }}>Danh sách Ca trực ({schedules.length})</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Bác sĩ</th>
              <th>Ngày</th>
              <th>Ca</th>
              <th>Giờ</th>
              <th>Phòng</th>
              <th>Đã đặt / Tối đa</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {schedules.map((s) => (
              <tr key={s.id}>
                <td>#{s.id}</td>
                <td><strong>{doctorNameMap[s.doctorId] || `BS #${s.doctorId}`}</strong></td>
                <td>{s.workDate}</td>
                <td>{s.shift}</td>
                <td>{s.startTime} - {s.endTime}</td>
                <td>{s.roomNumber}</td>
                <td>{s.bookedPatients} / {s.maxPatients}</td>
                <td>
                  <span className={`badge ${s.status === "AVAILABLE" ? "badge-success" : s.status === "FULL" ? "badge-warning" : "badge-danger"}`}>
                    {s.status}
                  </span>
                </td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEdit(s)}>
                    Sửa
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>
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
