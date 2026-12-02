import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { patientService } from "../../services/patientService";
import { doctorService } from "../../services/doctorService";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import { appointmentService } from "../../services/appointmentService";
import { formatCurrency } from "../../components/ServiceCard";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    patients: 0,
    doctors: 0,
    services: 0,
    appointments: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const [p, d, m, a] = await Promise.all([
          patientService.getAll(),
          doctorService.getAll(),
          medicalServiceApi.getAll(),
          appointmentService.getAll()
        ]);
        setStats({
          patients: p.length,
          doctors: d.length,
          services: m.length,
          appointments: a.length
        });
        setRecentAppointments(a.slice(-5).reverse());
      } catch {
        // Ignore if a service is temporarily offline
      }
    }
    load();
  }, []);

  return (
    <div>
      <h1 className="section-title">Tổng quan Hệ thống Quản lý Phòng khám</h1>
      <div className="stat-grid">
        <Link to="/admin/patients" className="stat-card">
          <div className="stat-label">Tổng số Bệnh nhân (MySQL 8081)</div>
          <div className="stat-value">{stats.patients}</div>
        </Link>
        <Link to="/admin/doctors" className="stat-card">
          <div className="stat-label">Tổng số Bác sĩ (MySQL 8083)</div>
          <div className="stat-value">{stats.doctors}</div>
        </Link>
        <Link to="/admin/services" className="stat-card">
          <div className="stat-label">Dịch vụ khám (MySQL 8083)</div>
          <div className="stat-value">{stats.services}</div>
        </Link>
        <Link to="/admin/appointments" className="stat-card">
          <div className="stat-label">Lịch hẹn khám (SQL Server 8082)</div>
          <div className="stat-value">{stats.appointments}</div>
        </Link>
      </div>

      <div className="card table-wrap">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3>Lịch hẹn gần đây nhất</h3>
          <Link to="/admin/appointments" style={{ color: "#0f766e", fontWeight: 600 }}>Quản lý tất cả &rarr;</Link>
        </div>
        <table>
          <thead>
            <tr>
              <th>Mã</th>
              <th>Mã BN</th>
              <th>Bác sĩ</th>
              <th>Chuyên khoa</th>
              <th>Tổng phí</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {recentAppointments.map((app) => (
              <tr key={app.id}>
                <td>#{app.id}</td>
                <td>#{app.patientId}</td>
                <td>{app.doctorName}</td>
                <td>{app.department}</td>
                <td style={{ fontWeight: 600 }}>{formatCurrency(app.totalFee)}</td>
                <td>
                  <span className={`badge ${app.status === "CONFIRMED" || app.status === "COMPLETED" ? "badge-success" : app.status === "CANCELLED" ? "badge-danger" : "badge-warning"}`}>
                    {app.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
