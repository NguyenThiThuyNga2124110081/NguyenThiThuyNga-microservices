import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Calendar, CalendarPlus, ChevronRight, Clock, MapPin, Stethoscope } from "lucide-react";
import { doctorService } from "../../services/doctorService";
import doctorDefaultImg from "../../assets/images/doctor-default.jpg";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";
import { formatCurrency, formatDate } from "../../utils/formatters";

export default function DoctorDetailPage() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDetail() {
    setLoading(true);
    setError("");
    try {
      const [docData, schData] = await Promise.all([
        doctorService.getById(id),
        doctorService.getSchedulesByDoctor(id)
      ]);
      setDoctor(docData);
      setSchedules(schData);
    } catch {
      setError("Không thể tải thông tin bác sĩ này.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetail();
  }, [id]);

  if (loading) return <div className="container" style={{ paddingTop: 28 }}><LoadingSpinner /></div>;
  if (error) return <div className="container" style={{ paddingTop: 28 }}><ErrorState message={error} onRetry={loadDetail} /></div>;
  if (!doctor) return <div className="container" style={{ paddingTop: 28 }}><EmptyState title="Không tìm thấy bác sĩ" /></div>;

  const todayStr = new Date().toISOString().slice(0, 10);
  const availableSchedules = schedules.filter(
    (s) => s.status === "AVAILABLE" && (!s.workDate || s.workDate >= todayStr)
  );

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <ChevronRight size={14} />
        <Link to="/doctors">Đội ngũ bác sĩ</Link>
        <ChevronRight size={14} />
        <span>{doctor.fullName}</span>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap" }}>
          <img
            src={doctorDefaultImg}
            alt={doctor.fullName}
            style={{ width: 150, height: 150, borderRadius: "50%", objectFit: "cover", border: "5px solid #E8F3FF" }}
          />

          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
              <span className="badge badge-primary">
                <Stethoscope size={13} /> {doctor.specialty}
              </span>
              <span className={`badge ${doctor.isActive ? "badge-success" : "badge-muted"}`}>
                {doctor.isActive ? "Đang làm việc" : "Tạm nghỉ"}
              </span>
            </div>
            <h1 style={{ fontSize: "1.65rem", color: "#142B50", marginBottom: 8 }}>{doctor.fullName}</h1>
            <p style={{ color: "#475569", marginBottom: 12 }}>
              Bác sĩ chuyên trách thăm khám và tư vấn điều trị thuộc <strong>{doctor.specialty}</strong> tại MediCare.
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
              <div>
                <span style={{ color: "#64748B", fontSize: "0.86rem" }}>Phí khám chuyên khoa: </span>
                <span className="price-text" style={{ fontSize: "1.2rem" }}>{formatCurrency(doctor.consultationFee)}</span>
              </div>
              <Link
                to={`/booking?doctorId=${doctor.id}`}
                className="btn btn-primary"
                style={{ pointerEvents: doctor.isActive ? "auto" : "none", opacity: doctor.isActive ? 1 : 0.5 }}
              >
                <CalendarPlus size={17} />
                <span>Đặt lịch khám với bác sĩ</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1.2rem", color: "#142B50", marginBottom: 16 }}>
          Lịch làm việc &amp; Khung giờ khám khả dụng ({availableSchedules.length} ca còn trống)
        </h2>

        {schedules.length === 0 ? (
          <EmptyState title="Chưa có lịch làm việc" description="Bác sĩ hiện chưa có ca trực nào được mở lịch." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ngày khám</th>
                  <th>Ca làm việc</th>
                  <th>Khung giờ</th>
                  <th>Phòng khám</th>
                  <th>Số lượt đã đặt</th>
                  <th>Trạng thái</th>
                  <th>Đăng ký</th>
                </tr>
              </thead>
              <tbody>
                {schedules.map((s) => {
                  const isExpired = s.workDate && s.workDate < todayStr;
                  const canBook = doctor.isActive && s.status === "AVAILABLE" && !isExpired;
                  return (
                    <tr key={s.id}>
                      <td><Calendar size={14} style={{ display: "inline", marginRight: 6 }} />{formatDate(s.workDate)}</td>
                      <td><strong>{s.shift}</strong></td>
                      <td><Clock size={14} style={{ display: "inline", marginRight: 6 }} />{s.startTime} - {s.endTime}</td>
                      <td><MapPin size={14} style={{ display: "inline", marginRight: 6 }} />{s.roomNumber || "-"}</td>
                      <td>{s.bookedPatients} / {s.maxPatients}</td>
                      <td>
                        {isExpired ? <span className="badge badge-muted">Đã qua</span> : <StatusBadge status={s.status} />}
                      </td>
                      <td>
                        {canBook ? (
                          <Link to={`/booking?doctorId=${doctor.id}&scheduleId=${s.id}`} className="btn btn-primary btn-sm">
                            Chọn ca này
                          </Link>
                        ) : (
                          <span style={{ color: "#94A3B8", fontSize: "0.84rem" }}>Không khả dụng</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
