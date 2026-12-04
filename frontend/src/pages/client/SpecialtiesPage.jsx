import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Search } from "lucide-react";
import { doctorService } from "../../services/doctorService";
import SpecialtyCard from "../../components/SpecialtyCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";

export default function SpecialtiesPage() {
  const [specialties, setSpecialties] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSpecialties() {
    setLoading(true);
    setError("");
    try {
      const data = await doctorService.getSpecialties();
      setSpecialties(data.filter((s) => s.isActive !== false));
    } catch {
      setError("Không thể tải danh sách chuyên khoa.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSpecialties();
  }, []);

  const filtered = specialties.filter((s) =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <ChevronRight size={14} />
        <span>Chuyên khoa</span>
      </div>

      <div className="section-header">
        <div>
          <h1 className="section-title">Danh sách Chuyên khoa</h1>
          <p className="section-subtitle">Chọn chuyên khoa để tìm bác sĩ và lịch khám phù hợp</p>
        </div>
        <div className="admin-search-box" style={{ background: "#FFFFFF" }}>
          <Search size={16} color="#64748B" />
          <input
            type="text"
            placeholder="Tìm kiếm chuyên khoa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorState message={error} onRetry={loadSpecialties} />
      ) : filtered.length === 0 ? (
        <EmptyState title="Không tìm thấy chuyên khoa" description="Không có chuyên khoa nào khớp với từ khóa bạn tìm kiếm." />
      ) : (
        <div className="grid-4">
          {filtered.map((sp) => (
            <SpecialtyCard key={sp.id} specialty={sp} />
          ))}
        </div>
      )}
    </div>
  );
}
