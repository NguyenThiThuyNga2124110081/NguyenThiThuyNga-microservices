import { useEffect, useState } from "react";
import { History, Search } from "lucide-react";
import { appointmentService } from "../../services/appointmentService";
import { extractApiError } from "../../utils/errorHelper";
import { formatDateTime } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

export default function StatusHistoriesPage() {
  const [histories, setHistories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const data = await appointmentService.getAllStatusHistories();
        setHistories([...data].sort((a, b) => b.id - a.id));
      } catch (err) {
        setErrorMessage(extractApiError(err, "Không thể tải lịch sử thay đổi trạng thái.").message);
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  const filtered = histories.filter((h) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(h.appointmentId).includes(q) ||
      h.changedBy?.toLowerCase().includes(q) ||
      h.changeReason?.toLowerCase().includes(q) ||
      h.newStatus?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 className="section-title" style={{ marginBottom: 4 }}>Nhật ký Trạng thái Lịch hẹn</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Theo dõi toàn bộ vết chuyển đổi trạng thái lịch khám phục vụ kiểm soát và đối soát vận hành.
        </p>
      </div>

      <ErrorAlert errorMessage={errorMessage} />

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <History size={18} color="#2563EB" />
            <h3 style={{ fontSize: "1.05rem", color: "#142B50" }}>Nhật ký hệ thống ({filtered.length})</h3>
          </div>
          <div className="admin-search-box" style={{ minWidth: 280 }}>
            <Search size={16} color="#64748B" />
            <input placeholder="Tìm mã lịch hẹn, người thực hiện, lý do..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? <LoadingSpinner /> : filtered.length === 0 ? <EmptyState title="Chưa có lịch sử trạng thái nào" /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Mã lịch hẹn</th>
                  <th>Trạng thái cũ</th>
                  <th>Trạng thái mới</th>
                  <th>Người thực hiện</th>
                  <th>Lý do</th>
                  <th>Thời điểm</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((h) => (
                  <tr key={h.id}>
                    <td style={{ fontWeight: 700 }}>#{h.id}</td>
                    <td><span className="badge badge-primary">#{h.appointmentId}</span></td>
                    <td>{h.oldStatus ? <StatusBadge status={h.oldStatus} /> : <span className="badge badge-muted">MỚI TẠO</span>}</td>
                    <td><StatusBadge status={h.newStatus} /></td>
                    <td>{h.changedBy}</td>
                    <td>{h.changeReason || "—"}</td>
                    <td>{formatDateTime(h.changedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
