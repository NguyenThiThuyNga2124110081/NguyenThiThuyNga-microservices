import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarClock, CalendarSearch, Eye, Search, X, XCircle } from "lucide-react";
import { patientService } from "../../services/patientService";
import { appointmentService } from "../../services/appointmentService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import StatusBadge from "../../components/StatusBadge";
import ConfirmModal from "../../components/ConfirmModal";
import EmptyState from "../../components/EmptyState";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";

export default function MyAppointmentsPage() {
  const [searchParams] = useSearchParams();
  const [lookupMode, setLookupMode] = useState(searchParams.get("code") ? "code" : "phone"); // phone | code
  const [phoneInput, setPhoneInput] = useState("");
  const [cccdInput, setCccdInput] = useState("");
  const [codeInput, setCodeInput] = useState(searchParams.get("code") || "");

  const [matchedPatient, setMatchedPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [cancelTargetId, setCancelTargetId] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDateTime, setNewDateTime] = useState("");
  const [newReason, setNewReason] = useState("");

  const searchByCode = async (codeValue) => {
    const cleanId = Number(codeValue);
    if (!cleanId) {
      setError("Vui lòng nhập mã lịch hẹn hợp lệ.");
      return;
    }
    setLoading(true);
    setError("");
    setSuccessMsg("");
    setSelectedDetail(null);
    setMatchedPatient(null);
    try {
      const full = await appointmentService.getFullDetails(cleanId);
      setAppointments([full]);
      setSelectedDetail(full);
    } catch (err) {
      setAppointments([]);
      setError(extractApiError(err, `Không tìm thấy lịch hẹn mã #${cleanId}.`).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialCode = searchParams.get("code");
    if (initialCode) {
      searchByCode(initialCode);
    }
  }, [searchParams]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSelectedDetail(null);

    if (lookupMode === "code") {
      await searchByCode(codeInput);
      return;
    }

    if (!phoneInput.trim() && !cccdInput.trim()) {
      setError("Vui lòng nhập Số điện thoại hoặc Số CCCD để tra cứu lịch hẹn của bạn.");
      return;
    }

    setLoading(true);
    try {
      const patient = await patientService.lookup({
        phoneNumber: phoneInput.trim() || undefined,
        identityCardNumber: cccdInput.trim() || undefined
      });
      setMatchedPatient(patient);
      const list = await appointmentService.getByPatientId(patient.id);
      setAppointments(list);
    } catch (err) {
      setMatchedPatient(null);
      setAppointments([]);
      setError(extractApiError(err, "Không tìm thấy hồ sơ bệnh nhân với thông tin đã nhập.").message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewFullDetails = async (id) => {
    setError("");
    try {
      const full = await appointmentService.getFullDetails(id);
      setSelectedDetail(full);
    } catch (err) {
      setError(extractApiError(err, "Không thể tải chi tiết phiếu khám.").message);
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !newDateTime) return;
    setError("");
    setSuccessMsg("");
    try {
      const updated = await appointmentService.update(rescheduleTarget.id, {
        patientId: rescheduleTarget.patientId,
        doctorId: rescheduleTarget.doctorId,
        doctorScheduleId: rescheduleTarget.doctorScheduleId,
        appointmentDateTime: newDateTime.length === 16 ? `${newDateTime}:00` : newDateTime,
        reason: newReason || rescheduleTarget.reason || "Đổi lịch hẹn khám",
        items: (rescheduleTarget.details && rescheduleTarget.details.length > 0)
          ? rescheduleTarget.details.map((d) => ({ medicalServiceId: d.medicalServiceId || 1, quantity: d.quantity || 1, symptoms: d.symptoms || "" }))
          : [{ medicalServiceId: 1, quantity: 1, symptoms: "" }]
      });
      setAppointments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      if (selectedDetail?.id === updated.id) setSelectedDetail({ ...selectedDetail, ...updated });
      setSuccessMsg(`Đã đổi thời gian lịch hẹn #${updated.id} thành công!`);
      setRescheduleTarget(null);
    } catch (err) {
      setError(extractApiError(err, "Không thể đổi lịch hẹn.").message);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTargetId) return;
    setError("");
    setSuccessMsg("");
    try {
      await appointmentService.updateStatus(cancelTargetId, {
        status: "CANCELLED",
        changedBy: matchedPatient?.fullName || "Bệnh nhân",
        changeReason: "Bệnh nhân yêu cầu hủy lịch trên cổng tra cứu"
      });
      setSuccessMsg(`Đã hủy lịch hẹn #${cancelTargetId} thành công.`);
      const targetId = cancelTargetId;
      setCancelTargetId(null);
      if (lookupMode === "code") {
        await searchByCode(targetId);
      } else if (matchedPatient?.id) {
        const list = await appointmentService.getByPatientId(matchedPatient.id);
        setAppointments(list);
      }
      if (selectedDetail?.id === targetId) {
        await handleViewFullDetails(targetId);
      }
    } catch (err) {
      setCancelTargetId(null);
      setError(extractApiError(err, "Không thể hủy lịch hẹn này.").message);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div style={{ marginBottom: 20 }}>
        <span className="hero-badge" style={{ marginBottom: 8 }}>
          <CalendarSearch size={15} /> Bảo mật thông tin cá nhân
        </span>
        <h1 className="section-title" style={{ marginBottom: 6 }}>Tra cứu lịch hẹn khám bệnh</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Nhập Số điện thoại / CCCD hoặc Mã lịch hẹn để xem trạng thái và chi tiết phiếu khám của riêng bạn.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
          <button
            type="button"
            className={`btn btn-sm ${lookupMode === "phone" ? "btn-primary" : "btn-outline"}`}
            onClick={() => {
              setLookupMode("phone");
              setError("");
            }}
          >
            Tra cứu theo SĐT / CCCD
          </button>
          <button
            type="button"
            className={`btn btn-sm ${lookupMode === "code" ? "btn-primary" : "btn-outline"}`}
            onClick={() => {
              setLookupMode("code");
              setError("");
            }}
          >
            Tra cứu theo Mã lịch hẹn
          </button>
        </div>

        <form onSubmit={handleSearch} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "end" }}>
          {lookupMode === "phone" ? (
            <>
              <div style={{ flex: 1, minWidth: 220 }}>
                <label className="form-label">Số điện thoại</label>
                <input
                  className="form-control"
                  placeholder="Ví dụ: 0901234567"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                />
              </div>
              <div style={{ flex: 1, minWidth: 220 }}>
                <label className="form-label">Hoặc số CCCD</label>
                <input
                  className="form-control"
                  placeholder="Ví dụ: 079200001111"
                  value={cccdInput}
                  onChange={(e) => setCccdInput(e.target.value)}
                />
              </div>
            </>
          ) : (
            <div style={{ flex: 1, minWidth: 240 }}>
              <label className="form-label">Mã phiếu đặt lịch (#)</label>
              <input
                type="number"
                min={1}
                className="form-control"
                placeholder="Nhập mã số lịch hẹn, ví dụ: 1"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Search size={16} /> {loading ? "Đang tra cứu..." : "Tra cứu ngay"}
          </button>
        </form>
      </div>

      <ErrorAlert errorMessage={error} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {matchedPatient && (
        <div className="alert alert-info" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <span>
            Hồ sơ bệnh nhân: <strong>{matchedPatient.fullName}</strong> · SĐT: {matchedPatient.phoneNumber}
          </span>
          <span className="badge badge-primary">{appointments.length} lịch hẹn</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : appointments.length === 0 ? (
        <EmptyState
          title="Chưa có kết quả lịch hẹn nào được hiển thị"
          description="Vui lòng nhập Số điện thoại, CCCD hoặc Mã lịch hẹn của bạn ở biểu mẫu phía trên để xem thông tin."
          action={
            <Link to="/booking" className="btn btn-primary">
              Đặt lịch khám mới
            </Link>
          }
        />
      ) : (
        <div className="card table-wrap" style={{ marginBottom: 24 }}>
          <table>
            <thead>
              <tr>
                <th>Mã</th>
                <th>Bác sĩ</th>
                <th>Chuyên khoa</th>
                <th>Thời gian khám</th>
                <th>Tổng phí</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((app) => (
                <tr key={app.id}>
                  <td style={{ fontWeight: 700, color: "#142B50" }}>#{app.id}</td>
                  <td>{app.doctorName}</td>
                  <td>{app.department}</td>
                  <td>{formatDateTime(app.appointmentDateTime)}</td>
                  <td className="price-text">{formatCurrency(app.totalFee)}</td>
                  <td><StatusBadge status={app.status} /></td>
                  <td>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleViewFullDetails(app.id)}
                      >
                        <Eye size={14} /> Chi tiết
                      </button>
                      {(app.status === "PENDING" || app.status === "CONFIRMED") && (
                        <>
                          <button
                            type="button"
                            className="btn btn-pastel btn-sm"
                            onClick={() => {
                              setRescheduleTarget(app);
                              setNewDateTime((app.appointmentDateTime || "").slice(0, 16));
                              setNewReason(app.reason || "");
                            }}
                          >
                            <CalendarClock size={14} /> Đổi lịch
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => setCancelTargetId(app.id)}
                          >
                            <XCircle size={14} /> Hủy lịch
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedDetail && (
        <div className="card" style={{ borderColor: "#93C5FD" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontSize: "1.15rem", color: "#142B50" }}>
              Chi tiết phiếu khám #{selectedDetail.id}
            </h3>
            <StatusBadge status={selectedDetail.status} />
          </div>

          <div className="grid-3" style={{ marginBottom: 18 }}>
            <div style={{ padding: 14, borderRadius: 12, background: "#F8FAFC" }}>
              <div style={{ fontSize: "0.78rem", color: "#64748B", marginBottom: 4 }}>Bệnh nhân</div>
              <strong style={{ color: "#142B50" }}>{selectedDetail.patient?.fullName || `Mã BN #${selectedDetail.patientId}`}</strong>
              <div style={{ fontSize: "0.84rem", color: "#475569" }}>{selectedDetail.patient?.phoneNumber}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 12, background: "#F8FAFC" }}>
              <div style={{ fontSize: "0.78rem", color: "#64748B", marginBottom: 4 }}>Bác sĩ phụ trách</div>
              <strong style={{ color: "#142B50" }}>{selectedDetail.doctor?.fullName || selectedDetail.doctorName}</strong>
              <div style={{ fontSize: "0.84rem", color: "#2563EB", fontWeight: 600 }}>{selectedDetail.department}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 12, background: "#F8FAFC" }}>
              <div style={{ fontSize: "0.78rem", color: "#64748B", marginBottom: 4 }}>Thời gian &amp; Chi phí</div>
              <strong style={{ color: "#142B50" }}>{formatDateTime(selectedDetail.appointmentDateTime)}</strong>
              <div className="price-text" style={{ marginTop: 2 }}>{formatCurrency(selectedDetail.totalFee)}</div>
            </div>
          </div>

          {selectedDetail.details && selectedDetail.details.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Dịch vụ khám</th>
                    <th>Số lượng</th>
                    <th>Triệu chứng</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedDetail.details.map((d) => (
                    <tr key={d.id}>
                      <td style={{ fontWeight: 600 }}>{d.consultationType}</td>
                      <td>{d.quantity}</td>
                      <td>{d.symptoms || "—"}</td>
                      <td className="price-text">{formatCurrency(d.fee)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {rescheduleTarget && (
        <div className="modal-backdrop" onClick={() => setRescheduleTarget(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ color: "#142B50" }}>Đổi thời gian lịch hẹn #{rescheduleTarget.id}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setRescheduleTarget(null)}><X size={16} /></button>
            </div>
            <form onSubmit={handleRescheduleSubmit} style={{ display: "grid", gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Ngày và giờ khám mới *</label>
                <input type="datetime-local" className="form-control" value={newDateTime} onChange={(e) => setNewDateTime(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Lý do đổi lịch</label>
                <input className="form-control" value={newReason} onChange={(e) => setNewReason(e.target.value)} />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setRescheduleTarget(null)}>Đóng</button>
                <button type="submit" className="btn btn-primary btn-sm">Lưu thay đổi</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTargetId)}
        title="Xác nhận hủy lịch hẹn"
        message={`Bạn có chắc chắn muốn hủy lịch hẹn #${cancelTargetId}? Thao tác này sẽ cập nhật trạng thái phiếu khám sang Đã hủy.`}
        confirmText="Xác nhận hủy"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTargetId(null)}
      />
    </div>
  );
}
