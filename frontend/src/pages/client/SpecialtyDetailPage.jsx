import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarPlus, Stethoscope } from "lucide-react";
import { doctorService } from "../../services/doctorService";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import DoctorCard from "../../components/DoctorCard";
import MedicalServiceCard from "../../components/MedicalServiceCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";

export default function SpecialtyDetailPage({ onQuickAddService }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [specialty, setSpecialty] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDetail() {
    setLoading(true);
    setError("");
    try {
      const sp = await doctorService.getSpecialtyById(id);
      setSpecialty(sp);
      const [docList, svcList] = await Promise.all([
        doctorService.getAll(sp.name),
        medicalServiceApi.getAll(sp.name)
      ]);
      setDoctors(docList);
      setServices(svcList);
    } catch {
      setError("Không tìm thấy thông tin chuyên khoa hoặc không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetail();
  }, [id]);

  if (loading) return <div className="container" style={{ paddingTop: 32 }}><LoadingSpinner /></div>;
  if (error || !specialty) return <div className="container" style={{ paddingTop: 32 }}><ErrorState message={error} onRetry={loadDetail} /></div>;

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
      <Link to="/specialties" className="btn btn-outline btn-sm" style={{ marginBottom: 18 }}>
        <ArrowLeft size={15} /> Danh sách chuyên khoa
      </Link>

      <div className="card" style={{ marginBottom: 28, background: "linear-gradient(135deg, #F8FBFF 0%, #E8F3FF 100%)", borderColor: "#BFDBFE" }}>
        <span className="hero-badge" style={{ marginBottom: 10 }}><Stethoscope size={15} /> Chuyên khoa MediCare</span>
        <h1 style={{ fontSize: "1.8rem", color: "#142B50", marginBottom: 8 }}>{specialty.name}</h1>
        <p style={{ color: "#475569", marginBottom: 18 }}>{specialty.description || "Chuyên khoa khám và điều trị chuyên sâu tại MediCare."}</p>
        <Link to={`/booking?specialty=${encodeURIComponent(specialty.name)}`} className="btn btn-primary">
          <CalendarPlus size={16} /> Đặt lịch khám {specialty.name}
        </Link>
      </div>

      <h2 className="section-title" style={{ marginBottom: 16 }}>Bác sĩ thuộc {specialty.name} ({doctors.length})</h2>
      {doctors.length === 0 ? (
        <EmptyState title="Chưa có bác sĩ nào trong chuyên khoa này" />
      ) : (
        <div className="grid-3" style={{ marginBottom: 32 }}>
          {doctors.map((doc) => <DoctorCard key={doc.id} doctor={doc} />)}
        </div>
      )}

      <h2 className="section-title" style={{ marginBottom: 16 }}>Dịch vụ khám &amp; xét nghiệm liên quan ({services.length})</h2>
      {services.length === 0 ? (
        <EmptyState title="Chưa có dịch vụ y tế riêng cho chuyên khoa này" />
      ) : (
        <div className="grid-3">
          {services.map((svc) => (
            <MedicalServiceCard
              key={svc.id}
              service={svc}
              onViewDetail={(s) => navigate(`/services/${s.id}`)}
              onBook={(s) => {
                onQuickAddService?.(s);
                navigate("/booking");
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
