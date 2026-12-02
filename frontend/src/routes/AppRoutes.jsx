import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ClientLayout from "../layouts/ClientLayout";
import AdminLayout from "../layouts/AdminLayout";
import HomePage from "../pages/client/HomePage";
import DoctorsPage from "../pages/client/DoctorsPage";
import BookingPage from "../pages/client/BookingPage";
import BookingSuccessPage from "../pages/client/BookingSuccessPage";
import MyAppointmentsPage from "../pages/client/MyAppointmentsPage";
import DashboardPage from "../pages/admin/DashboardPage";
import PatientsPage from "../pages/admin/PatientsPage";
import DoctorsAdminPage from "../pages/admin/DoctorsPage";
import SchedulesPage from "../pages/admin/SchedulesPage";
import ServicesPage from "../pages/admin/ServicesPage";
import AppointmentsPage from "../pages/admin/AppointmentsPage";

export default function AppRoutes() {
  const [selectedServices, setSelectedServices] = useState([]);

  return (
    <Routes>
      {/* Giao diện Client */}
      <Route element={<ClientLayout selectedCount={selectedServices.length} />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/doctors" element={<DoctorsPage />} />
        <Route
          path="/booking"
          element={
            <BookingPage
              selectedServices={selectedServices}
              setSelectedServices={setSelectedServices}
            />
          }
        />
        <Route path="/booking-success" element={<BookingSuccessPage />} />
        <Route path="/appointments" element={<MyAppointmentsPage />} />
      </Route>

      {/* Giao diện Admin */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="doctors" element={<DoctorsAdminPage />} />
        <Route path="schedules" element={<SchedulesPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
