import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronRight, Search } from "lucide-react";
import { doctorService } from "../../services/doctorService";
import DoctorCard from "../../components/DoctorCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 8;

export default function DoctorsPage() {
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [search, setSearch] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState(searchParams.get("specialty") || "");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [docData, specData] = await Promise.all([
        doctorService.getAll(),
        doctorService.getSpecialties()
      ]);
      setDoctors(docData);
      setSpecialties(specData);
    } catch {
      setError("Không thể tải danh sách bác sĩ từ hệ thống.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const paramSpec = searchParams.get("specialty");
    if (paramSpec) setSpecialtyFilter(paramSpec);
  }, [searchParams]);

  const filtered = doctors.filter((doc) => {
    const matchesName = doc.fullName?.toLowerCase().includes(search.toLowerCase());
    const matchesSpec = !specialtyFilter || doc.specialty === specialtyFilter;
    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && doc.isActive) ||
      (statusFilter === "INACTIVE" && !doc.isActive);
    return matchesName && matchesSpec && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentDoctors = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <ChevronRight size={14} />
        <span>Đội ngũ bác sĩ</span>
      </div>

      <div className="section-header">
        <div>
          <h1 className="section-title">Đội ngũ Bác sĩ</h1>
          <p className="section-subtitle">Tìm kiếm bác sĩ theo tên, chuyên khoa hoặc trạng thái làm việc</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="grid-3">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Tìm theo tên bác sĩ</label>
            <div className="admin-search-box" style={{ minWidth: "unset", width: "100%" }}>
              <Search size={16} color="#64748B" />
              <input
                type="text"
                placeholder="Nhập tên bác sĩ..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Lọc theo chuyên khoa</label>
            <select
              className="form-control"
              value={specialtyFilter}
              onChange={(e) => { setSpecialtyFilter(e.target.value); setPage(1); }}
            >
              <option value="">Tất cả chuyên khoa</option>
              {specialties.map((sp) => (
                <option key={sp.id} value={sp.name}>{sp.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Trạng thái làm việc</label>
            <select
              className="form-control"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              <option value="ALL">Tất cả</option>
              <option value="ACTIVE">Đang làm việc</option>
              <option value="INACTIVE">Tạm nghỉ</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : filtered.length === 0 ? (
        <EmptyState title="Không tìm thấy bác sĩ" description="Không có bác sĩ nào phù hợp với điều kiện lọc hiện tại." />
      ) : (
        <>
          <div className="grid-4">
            {currentDoctors.map((doc) => (
              <DoctorCard key={doc.id} doctor={doc} />
            ))}
          </div>
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
