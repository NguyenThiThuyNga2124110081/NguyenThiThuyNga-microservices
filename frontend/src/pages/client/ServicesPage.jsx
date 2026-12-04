import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Search } from "lucide-react";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import { doctorService } from "../../services/doctorService";
import MedicalServiceCard from "../../components/MedicalServiceCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";
import { formatCurrency } from "../../utils/formatters";

export default function ServicesPage({ onQuickAddService }) {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [search, setSearch] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailService, setDetailService] = useState(null);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [srv, sp] = await Promise.all([
        medicalServiceApi.getAll(),
        doctorService.getSpecialties()
      ]);
      setServices(srv);
      setSpecialties(sp);
    } catch {
      setError("Không thể tải danh sách dịch vụ y tế.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filtered = services.filter((srv) => {
    const matchName = srv.name?.toLowerCase().includes(search.toLowerCase());
    const matchSpec = !specialtyFilter || srv.specialty === specialtyFilter;
    return matchName && matchSpec;
  });

  const handleBook = (srv) => {
    if (onQuickAddService) onQuickAddService(srv);
    navigate("/booking");
  };

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <ChevronRight size={14} />
        <span>Dịch vụ y tế</span>
      </div>

      <div className="section-header">
        <div>
          <h1 className="section-title">Dịch vụ Khám &amp; Xét nghiệm</h1>
          <p className="section-subtitle">Chọn các dịch vụ khám và cận lâm sàng cần thực hiện khi đặt lịch</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="grid-2">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Tìm dịch vụ y tế</label>
            <div className="admin-search-box" style={{ minWidth: "unset", width: "100%" }}>
              <Search size={16} color="#64748B" />
              <input
                type="text"
                placeholder="Nhập tên dịch vụ khám, xét nghiệm..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Lọc theo chuyên khoa</label>
            <select
              className="form-control"
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
            >
              <option value="">Tất cả chuyên khoa</option>
              {specialties.map((sp) => (
                <option key={sp.id} value={sp.name}>{sp.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : filtered.length === 0 ? (
        <EmptyState title="Không tìm thấy dịch vụ" description="Chưa có dịch vụ y tế nào phù hợp với từ khóa của bạn." />
      ) : (
        <div className="grid-3">
          {filtered.map((srv) => (
            <MedicalServiceCard
              key={srv.id}
              service={srv}
              onViewDetail={setDetailService}
              onBook={handleBook}
            />
          ))}
        </div>
      )}

      {detailService && (
        <div className="modal-backdrop" onClick={() => setDetailService(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <span className="badge badge-primary" style={{ marginBottom: 10 }}>{detailService.specialty}</span>
            <h3 style={{ fontSize: "1.2rem", color: "#142B50", marginBottom: 8 }}>{detailService.name}</h3>
            <p style={{ color: "#475569", marginBottom: 14 }}>{detailService.description || "Dịch vụ y tế tại MediCare."}</p>
            <p style={{ marginBottom: 6 }}><strong>Thời lượng dự kiến:</strong> {detailService.durationMinutes || 30} phút</p>
            <p style={{ marginBottom: 20 }}><strong>Chi phí:</strong> <span className="price-text">{formatCurrency(detailService.price)}</span></p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => setDetailService(null)}>Đóng</button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const s = detailService;
                  setDetailService(null);
                  handleBook(s);
                }}
              >
                Đặt lịch dịch vụ này
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
