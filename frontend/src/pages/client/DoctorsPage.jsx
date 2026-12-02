import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doctorService } from "../../services/doctorService";
import { formatCurrency } from "../../components/ServiceCard";

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [specialty, setSpecialty] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [d, s] = await Promise.all([
          doctorService.getAll(),
          doctorService.getSchedules()
        ]);
        setDoctors(d);
        setSchedules(s);
      } catch {
        setError("Không thể kết nối đến Doctor Service (cổng 8083).");
      }
    }
    load();
  }, []);

  const specialties = [...new Set(doctors.map((d) => d.specialty))];
  const filteredDoctors = specialty
    ? doctors.filter((d) => d.specialty === specialty)
    : doctors;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <h1 className="section-title" style={{ marginBottom: 0 }}>Danh sách Bác sĩ &amp; Lịch trực</h1>
        <select
          className="form-control"
          style={{ width: 240 }}
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
        >
          <option value="">Tất cả chuyên khoa</option>
          {specialties.map((sp) => (
            <option key={sp} value={sp}>{sp}</option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-3">
        {filteredDoctors.map((doc) => {
          const docSchedules = schedules.filter((s) => s.doctorId === doc.id);
          return (
            <div key={doc.id} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span className="badge badge-primary">{doc.specialty}</span>
                  <span className={`badge ${doc.isActive ? "badge-success" : "badge-muted"}`}>
                    {doc.isActive ? "Sẵn sàng" : "Tạm nghỉ"}
                  </span>
                </div>
                <h3 style={{ fontSize: "1.1rem", marginBottom: 6 }}>{doc.fullName}</h3>
                <p style={{ fontSize: "0.86rem", color: "#64748b", marginBottom: 8 }}>
                  SĐT: {doc.phoneNumber} &bull; Email: {doc.email}
                </p>
                <div className="price-text" style={{ marginBottom: 10 }}>
                  Phí khám: {formatCurrency(doc.consultationFee)}
                </div>

                <div style={{ fontSize: "0.84rem", background: "#f8fafc", padding: 10, borderRadius: 8 }}>
                  <strong>Lịch trực sắp tới ({docSchedules.length}):</strong>
                  {docSchedules.length === 0 ? (
                    <div style={{ color: "#64748b" }}>Chưa có lịch trực</div>
                  ) : (
                    <ul style={{ paddingLeft: 16, marginTop: 4 }}>
                      {docSchedules.slice(0, 3).map((s) => (
                        <li key={s.id}>
                          {s.workDate} ({s.shift}) - {s.bookedPatients}/{s.maxPatients} ({s.status})
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <Link to={`/booking?doctorId=${doc.id}`} className="btn btn-primary" style={{ width: "100%" }}>
                Đặt lịch với bác sĩ này
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
