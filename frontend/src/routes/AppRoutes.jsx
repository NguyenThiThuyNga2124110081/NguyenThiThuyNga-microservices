import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ClientLayout from "../layouts/ClientLayout";
import AdminLayout from "../layouts/AdminLayout";
import HomePage from "../pages/client/HomePage";
import SpecialtiesPage from "../pages/client/SpecialtiesPage";
import DoctorsPage from "../pages/client/DoctorsPage";
import DoctorDetailPage from "../pages/client/DoctorDetailPage";
import ServicesPage from "../pages/client/ServicesPage";
import PharmacyPage from "../pages/client/PharmacyPage";
import BookingPage from "../pages/client/BookingPage";
import BookingSuccessPage from "../pages/client/BookingSuccessPage";
import MyAppointmentsPage from "../pages/client/MyAppointmentsPage";
import DashboardPage from "../pages/admin/DashboardPage";
import PatientsPage from "../pages/admin/PatientsPage";
import PatientContactsPage from "../pages/admin/PatientContactsPage";
import MedicalHistoriesPage from "../pages/admin/MedicalHistoriesPage";
import PatientAppointmentHistoriesPage from "../pages/admin/PatientAppointmentHistoriesPage";
import SpecialtiesAdminPage from "../pages/admin/SpecialtiesAdminPage";
import DoctorsAdminPage from "../pages/admin/DoctorsPage";
import SchedulesPage from "../pages/admin/SchedulesPage";
import ServicesAdminPage from "../pages/admin/ServicesPage";
import AppointmentsPage from "../pages/admin/AppointmentsPage";
import AppointmentDetailsPage from "../pages/admin/AppointmentDetailsPage";
import AppointmentNotesPage from "../pages/admin/AppointmentNotesPage";
import StatusHistoriesPage from "../pages/admin/StatusHistoriesPage";
import RoadmapPage from "../pages/admin/RoadmapPage";

export default function AppRoutes() {
  const [selectedServices, setSelectedServices] = useState([]);

  const handleQuickAddService = (service) => {
    setSelectedServices((prev) => {
      if (prev.some((item) => item.id === service.id)) {
        return prev;
      }
      return [...prev, { ...service, quantity: 1, symptoms: "" }];
    });
  };

  return (
    <Routes>
      {/* Giao diện Client (Medical Premium) */}
      <Route element={<ClientLayout selectedCount={selectedServices.length} />}>
        <Route path="/" element={<HomePage onQuickAddService={handleQuickAddService} />} />
        <Route path="/specialties" element={<SpecialtiesPage />} />
        <Route path="/doctors" element={<DoctorsPage />} />
        <Route path="/doctors/:id" element={<DoctorDetailPage />} />
        <Route path="/services" element={<ServicesPage onQuickAddService={handleQuickAddService} />} />
        <Route path="/pharmacy" element={<PharmacyPage />} />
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
        <Route path="patient-contacts" element={<PatientContactsPage />} />
        <Route path="medical-histories" element={<MedicalHistoriesPage />} />
        <Route path="patient-appointment-histories" element={<PatientAppointmentHistoriesPage />} />
        <Route path="specialties" element={<SpecialtiesAdminPage />} />
        <Route path="doctors" element={<DoctorsAdminPage />} />
        <Route path="schedules" element={<SchedulesPage />} />
        <Route path="services" element={<ServicesAdminPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="appointment-details" element={<AppointmentDetailsPage />} />
        <Route path="appointment-notes" element={<AppointmentNotesPage />} />
        <Route path="status-histories" element={<StatusHistoriesPage />} />
        <Route path="roadmap" element={<RoadmapPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
