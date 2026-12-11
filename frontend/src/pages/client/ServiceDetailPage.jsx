import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarPlus, Clock, Stethoscope } from "lucide-react";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import { formatCurrency } from "../../utils/formatters";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorState from "../../components/ErrorState";

export default function ServiceDetailPage({ onQuickAddService }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadService() {
    setLoading(true);
    setError("");
    try {
      const data = await medicalServiceApi.getById(id);
      setService(data);
    } catch {
      setError("Không tìm thấy dịch vụ y tế hoặc không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadService();
  }, [id]);

  if (loading) return <div className="container" style={{ paddingTop: 32 }}><LoadingSpinner /></div>;
  if (error || !service) return <div className="container" style={{ paddingTop: 32 }}><ErrorState message={error} onRetry={loadService} /></div>;

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
      <Link to="/services" className="btn btn-outline btn-sm" style={{ marginBottom: 18 }}>
        <ArrowLeft size={15} /> Quay lại danh sách dịch vụ
      </Link>

      <div className="card" style={{ padding: 28 }}>
        <span className="badge badge-primary" style={{ marginBottom: 10 }}>{service.specialty}</span>
        <h1 style={{ fontSize: "1.8rem", color: "#142B50", marginBottom: 10 }}>{service.name}</h1>
        <p style={{ color: "#475569", marginBottom: 20, lineHeight: 1.7 }}>
          {service.description || "Dịch vụ khám và chẩn đoán cận lâm sàng thực hiện bởi đội ngũ chuyên môn MediCare."}
        </p>

        <div style={{ display: "flex", gap: 24, flexWrap: "wrap", padding: 16, borderRadius: 12, background: "#F8FBFF", marginBottom: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Stethoscope size={18} color="#2563EB" />
            <span>Chuyên khoa: <strong>{service.specialty}</strong></span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Clock size={18} color="#2563EB" />
            <span>Thời gian dự kiến: <strong>{service.durationMinutes || 30} phút</strong></span>
          </div>
          <div>
            <span>Chi phí dịch vụ: <strong className="price-text" style={{ fontSize: "1.1rem" }}>{formatCurrency(service.price)}</strong></span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            onQuickAddService?.(service);
            navigate("/booking");
          }}
        >
          <CalendarPlus size={16} /> Đặt lịch kèm dịch vụ này
        </button>
      </div>
    </div>
  );
}
