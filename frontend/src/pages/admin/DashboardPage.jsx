import { useEffect, useState } from "react";
import { patientService } from "../../services/patientService";
import { doctorService } from "../../services/doctorService";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import { appointmentService } from "../../services/appointmentService";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    patients: 0,
    doctors: 0,
    services: 0,
    appointments: 0
  });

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
        <div className="stat-card">
          <div className="stat-label">Tổng số Bệnh nhân (MySQL 8081)</div>
          <div className="stat-value">{stats.patients}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Tổng số Bác sĩ (MySQL 8083)</div>
          <div className="stat-value">{stats.doctors}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Dịch vụ khám (MySQL 8083)</div>
          <div className="stat-value">{stats.services}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Lịch hẹn khám (SQL Server 8082)</div>
          <div className="stat-value">{stats.appointments}</div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 10 }}>Trạng thái Kết nối Microservices</h3>
        <p style={{ color: "#475569" }}>
          Giao diện Admin và Client kết nối đồng thời tới 3 Microservices qua Axios và CORS tập trung (`CorsConfig.java`).
          Chọn các mục ở thanh điều hướng bên trái để quản lý từng phân hệ.
        </p>
      </div>
    </div>
  );
}
