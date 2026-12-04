import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function SectionTitle({ title, subtitle, linkTo, linkText = "Xem tất cả" }) {
  return (
    <div className="section-header">
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="section-subtitle">{subtitle}</p>}
      </div>
      {linkTo && (
        <Link to={linkTo} style={{ color: "#2563EB", fontWeight: 600, fontSize: "0.92rem", display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span>{linkText}</span>
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
