import { formatCurrency } from "./ServiceCard";

export default function AppointmentSummary({
  selectedDoctor,
  selectedSchedule,
  selectedServices,
  onUpdateQuantity,
  onRemoveService,
  onSubmit,
  loading
}) {
  const doctorFee = Number(selectedDoctor?.consultationFee || 0);
  const servicesFee = selectedServices.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );
  const totalFee = doctorFee + servicesFee;

  return (
    <div className="card" style={{ position: "sticky", top: 82 }}>
      <h3 style={{ fontSize: "1.15rem", marginBottom: 14, display: "flex", justifyContent: "space-between" }}>
        <span>Phiếu đăng ký khám</span>
        <span className="badge badge-primary">{selectedServices.length} dịch vụ</span>
      </h3>

      {selectedDoctor ? (
        <div style={{ background: "#f0fdfa", padding: 12, borderRadius: 8, marginBottom: 14, border: "1px solid #99f6e4" }}>
          <div style={{ fontWeight: 700, color: "#115e59" }}>{selectedDoctor.fullName}</div>
          <div style={{ fontSize: "0.86rem", color: "#334155" }}>
            {selectedDoctor.specialty} &bull; Phí khám: <strong>{formatCurrency(doctorFee)}</strong>
          </div>
          {selectedSchedule && (
            <div style={{ fontSize: "0.84rem", color: "#0369a1", marginTop: 4 }}>
              Ca trực: {selectedSchedule.workDate} ({selectedSchedule.shift}) &bull; {selectedSchedule.roomNumber}
            </div>
          )}
        </div>
      ) : (
        <div className="alert alert-error" style={{ marginBottom: 14 }}>
          Vui lòng chọn bác sĩ khám ở bên trái.
        </div>
      )}

      {selectedServices.length === 0 ? (
        <p style={{ color: "#64748b", fontSize: "0.9rem", padding: "12px 0" }}>
          Chưa có dịch vụ khám nào được chọn. Hãy chọn ít nhất 1 dịch vụ ở danh sách bên trái.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
          {selectedServices.map((item) => (
            <div
              key={item.id}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: 8,
                padding: 10,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: "0.92rem" }}>{item.name}</div>
                <div style={{ fontSize: "0.83rem", color: "#dc2626", fontWeight: 600 }}>
                  {formatCurrency(item.price)} &times; {item.quantity}
                </div>
                {item.symptoms && (
                  <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Triệu chứng: {item.symptoms}</div>
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                >
                  -
                </button>
                <span style={{ minWidth: 22, textAlign: "center", fontWeight: 600 }}>{item.quantity}</span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => onRemoveService(item.id)}
                  title="Xóa dịch vụ"
                >
                  &times;
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: 12, marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", marginBottom: 6 }}>
          <span>Phí khám bác sĩ:</span>
          <span>{formatCurrency(doctorFee)}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", marginBottom: 8 }}>
          <span>Phí dịch vụ ({selectedServices.length}):</span>
          <span>{formatCurrency(servicesFee)}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.15rem", fontWeight: 700 }}>
          <span>Tổng chi phí dự kiến:</span>
          <span className="price-text">{formatCurrency(totalFee)}</span>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-primary"
        style={{ width: "100%", padding: "12px 18px", fontSize: "1rem" }}
        disabled={loading}
        onClick={onSubmit}
      >
        {loading ? "Đang xử lý đặt lịch..." : "Xác nhận đặt lịch khám"}
      </button>
    </div>
  );
}
