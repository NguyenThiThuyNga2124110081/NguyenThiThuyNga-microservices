import { Outlet } from "react-router-dom";
import ClientHeader from "../components/ClientHeader";
import ClientFooter from "../components/ClientFooter";

export default function ClientLayout({ selectedCount = 0 }) {
  return (
    <div>
      <ClientHeader selectedCount={selectedCount} />
      <main className="main-content">
        <Outlet />
      </main>
      <ClientFooter />
    </div>
  );
}
