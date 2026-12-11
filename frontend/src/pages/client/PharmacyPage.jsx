import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarPlus, Eye, FileCheck2, Pill, Search, ShieldCheck, X } from "lucide-react";
import { pharmacyService } from "../../services/pharmacyService";
import { formatCurrency, formatDate } from "../../utils/formatters";
import clinicPharmacyImg from "../../assets/images/clinic-pharmacy.jpg";
import MedicineCard from "../../components/MedicineCard";
import SectionTitle from "../../components/SectionTitle";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import Pagination from "../../components/Pagination";

const PHARMACY_CAPABILITIES = [
  {
    category: "Cấp phát theo đơn",
    title: "Thuốc kê đơn sau thăm khám",
    description: "Đối chiếu trực tiếp đơn thuốc của bác sĩ MediCare, đảm bảo đúng hàm lượng, liều dùng và an toàn sử dụng.",
    badgeText: "Theo đơn bác sĩ"
  },
  {
    category: "Tư vấn dược lâm sàng",
    title: "Dược sĩ hướng dẫn trực tiếp",
    description: "Hướng dẫn chi tiết thời điểm uống thuốc trước/sau bữa ăn, lưu ý khi dùng và bảo quản thuốc tại nhà.",
    badgeText: "Tận tâm"
  },
  {
    category: "Chăm sóc gia đình",
    title: "Vitamin, khoáng chất & vật tư y tế",
    description: "Danh mục hỗ trợ phục hồi sức khỏe với nguồn gốc rõ ràng, hạn sử dụng được quản lý chặt chẽ theo từng lô.",
    badgeText: "Chính hãng"
  }
];

export default function PharmacyPage() {
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sortBy, setSortBy] = useState("name_asc");
  const [page, setPage] = useState(1);
  const [selectedMed, setSelectedMed] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offlineError, setOfflineError] = useState("");

  async function loadPharmacyData() {
    setLoading(true);
    setOfflineError("");
    try {
      const [medList, catList] = await Promise.all([
        pharmacyService.getAllMedicines(),
        pharmacyService.getCategories()
      ]);
      setMedicines(medList.filter((m) => m.isActive !== false));
      setCategories(catList);
    } catch {
      setOfflineError("Không thể kết nối đến hệ thống dữ liệu Quầy thuốc (cổng 8085). Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPharmacyData();
  }, []);

  const filtered = medicines
    .filter((m) => {
      if (categoryId && String(m.categoryId) !== String(categoryId)) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        (m.name || "").toLowerCase().includes(q) ||
        (m.code || "").toLowerCase().includes(q) ||
        (m.activeIngredient || "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") return Number(a.price || 0) - Number(b.price || 0);
      if (sortBy === "price_desc") return Number(b.price || 0) - Number(a.price || 0);
      return (a.name || "").localeCompare(b.name || "", "vi");
    });

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 40 }}>
      <div className="card" style={{ padding: 0, overflow: "hidden", marginBottom: 28 }}>
        <div className="grid-2" style={{ gap: 0, alignItems: "stretch" }}>
          <div style={{ padding: 32, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <span className="hero-badge" style={{ width: "fit-content", marginBottom: 14 }}>
              <Pill size={15} /> Quầy thuốc trực thuộc MediCare
            </span>
            <h1 style={{ fontSize: "1.8rem", color: "#142B50", marginBottom: 12 }}>
              Quầy thuốc MediCare – Tra cứu thuốc &amp; tư vấn dược lâm sàng
            </h1>
            <p style={{ color: "#475569", marginBottom: 20 }}>
              Quầy thuốc nằm ngay tại khuôn viên phòng khám, phục vụ cấp phát thuốc theo đơn bác sĩ và tra cứu thông tin thuốc công khai, rõ nguồn gốc.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/booking" className="btn btn-primary">
                <CalendarPlus size={17} /> Đặt lịch khám &amp; tư vấn
              </Link>
              <Link to="/my-records" className="btn btn-outline">
                Xem đơn thuốc &amp; hóa đơn
              </Link>
            </div>
          </div>

          <div style={{ minHeight: 300 }}>
            <img src={clinicPharmacyImg} alt="Quầy thuốc MediCare" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </div>
        </div>
      </div>

      <SectionTitle
        eyebrow="Dịch vụ dược tại phòng khám"
        title="Quy trình cấp phát & tư vấn sử dụng thuốc"
        subtitle="Hoạt động song song cùng đội ngũ bác sĩ chuyên khoa nhằm bảo đảm hiệu quả điều trị tối ưu."
      />

      <div className="grid-3" style={{ marginBottom: 32 }}>
        {PHARMACY_CAPABILITIES.map((item) => (
          <MedicineCard key={item.title} {...item} />
        ))}
      </div>

      <SectionTitle
        eyebrow="Danh mục thuốc công khai"
        title="Tra cứu thông tin thuốc tại Quầy thuốc MediCare"
        subtitle="Thuốc kê đơn chỉ được cấp phát trực tiếp theo chỉ định hợp lệ của bác sĩ tại quầy thuốc."
      />

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
          <div style={{ position: "relative", flex: 1, minWidth: 240 }}>
            <Search size={16} color="#64748B" style={{ position: "absolute", left: 12, top: 12 }} />
            <input
              className="form-control"
              style={{ paddingLeft: 38 }}
              placeholder="Tìm tên thuốc, mã thuốc, hoạt chất..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="form-control" style={{ width: 220 }} value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}>
            <option value="">Tất cả nhóm thuốc</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="form-control" style={{ width: 190 }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name_asc">Tên thuốc A → Z</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner text="Đang tải danh mục thuốc từ quầy thuốc..." />
        ) : offlineError ? (
          <div className="alert alert-warning">{offlineError}</div>
        ) : paged.length === 0 ? (
          <EmptyState title="Không tìm thấy loại thuốc phù hợp" />
        ) : (
          <div className="grid-3">
            {paged.map((med) => (
              <div key={med.id} className="card" style={{ padding: 18, borderColor: "#E2E8F0", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
                    <span className="badge badge-info">{med.categoryName || "Thuốc phòng khám"}</span>
                    <span className={`badge ${med.stockQuantity > 0 ? "badge-success" : "badge-danger"}`}>
                      {med.stockQuantity > 0 ? `Còn ${med.stockQuantity} ${med.unit}` : "Tạm hết hàng"}
                    </span>
                  </div>
                  <h3 style={{ fontSize: "1.04rem", color: "#142B50", marginBottom: 4 }}>{med.name}</h3>
                  <div style={{ fontSize: "0.82rem", color: "#64748B", marginBottom: 6 }}>
                    Hoạt chất: {med.activeIngredient || "—"} · ĐVT: {med.unit}
                  </div>
                  <p style={{ fontSize: "0.85rem", color: "#475569" }}>
                    {med.description || "Sản phẩm phân phối chính thức tại quầy thuốc MediCare."}
                  </p>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTop: "1px solid #F1F5F9" }}>
                  <div>
                    <div className="price-text" style={{ fontSize: "1.02rem" }}>{formatCurrency(med.price)} / {med.unit}</div>
                    {med.prescriptionRequired && (
                      <div style={{ fontSize: "0.74rem", color: "#D97706", fontWeight: 600 }}>Cần đơn thuốc bác sĩ</div>
                    )}
                  </div>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedMed(med)}>
                    <Eye size={14} /> Chi tiết
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {selectedMed && (
        <div className="modal-backdrop" onClick={() => setSelectedMed(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ color: "#142B50" }}>{selectedMed.name}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedMed(null)}><X size={16} /></button>
            </div>
            <div style={{ display: "grid", gap: 8, fontSize: "0.92rem", color: "#334155", marginBottom: 16 }}>
              <div><strong>Mã thuốc:</strong> {selectedMed.code}</div>
              <div><strong>Nhóm thuốc:</strong> {selectedMed.categoryName || "—"}</div>
              <div><strong>Hoạt chất:</strong> {selectedMed.activeIngredient || "—"}</div>
              <div><strong>Nhà sản xuất:</strong> {selectedMed.manufacturer || "—"}</div>
              <div><strong>Đơn vị tính:</strong> {selectedMed.unit}</div>
              <div><strong>Giá tham khảo:</strong> <span className="price-text">{formatCurrency(selectedMed.price)}</span></div>
              <div><strong>Tình trạng kho:</strong> {selectedMed.stockQuantity > 0 ? `Còn hàng (${selectedMed.stockQuantity} ${selectedMed.unit})` : "Tạm hết hàng"}</div>
              <div><strong>Hạn sử dụng lô mới nhất:</strong> {selectedMed.expiryDate ? formatDate(selectedMed.expiryDate) : "—"}</div>
              <div><strong>Loại cấp phát:</strong> {selectedMed.prescriptionRequired ? "Thuốc kê đơn (cấp phát theo đơn bác sĩ)" : "Thuốc tư vấn tại quầy"}</div>
              <div><strong>Công dụng / Hướng dẫn:</strong> {selectedMed.description || "Theo tư vấn của bác sĩ và dược sĩ MediCare."}</div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <Link to="/booking" className="btn btn-primary btn-sm">Đặt lịch khám tư vấn</Link>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedMed(null)}>Đóng</button>
            </div>
          </div>
        </div>
      )}

      <div className="card" style={{ background: "#F8FBFF", borderColor: "#BFDBFE" }}>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", fontSize: "0.88rem", color: "#142B50", fontWeight: 600 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <ShieldCheck size={16} color="#16A34A" /> Tư vấn trực tiếp tại quầy từ 07:30 – 17:30
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <FileCheck2 size={16} color="#2563EB" /> Cấp phát theo đơn bác sĩ MediCare – Không tự bán thuốc kê đơn trái quy định
          </span>
        </div>
      </div>
    </div>
  );
}
