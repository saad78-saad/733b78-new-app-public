import { createBrowserRouter } from "react-router-dom";
import Index from "./pages/index";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

// Dashboard Pages - Direct imports without layout wrapper
import AdminDashboard from "./pages/admin/Dashboard";
import AdminStaff from "./pages/admin/Staff";
import AdminAppointments from "./pages/admin/Appointments";
import AdminPatients from "./pages/admin/Patients";
import AdminPrescriptions from "./pages/admin/Prescriptions";
import AdminAnalytics from "./pages/admin/Analytics";
import AdminSettings from "./pages/admin/Settings";
import CloudSettings from "./pages/admin/CloudSettings";
import PrescriptionSettings from "./pages/admin/PrescriptionSettings";
import AppointmentSettings from "./pages/admin/AppointmentSettings";
import BookingCustomization from "./pages/admin/BookingCustomization";

import DoctorDashboard from "./pages/doctor/Dashboard";
import DoctorAppointments from "./pages/doctor/Appointments";
import DoctorPatients from "./pages/doctor/Patients";
import DoctorPrescriptions from "./pages/doctor/Prescriptions";
import DoctorSchedule from "./pages/doctor/Schedule";

import ReceptionistDashboard from "./pages/receptionist/Dashboard";
import ReceptionistAppointments from "./pages/receptionist/Appointments";
import ReceptionistPatients from "./pages/receptionist/Patients";
import ReceptionistCheckin from "./pages/receptionist/Checkin";

const routes = [
  {
    path: "/",
    children: [
      {
        index: true,
        element: <Index />,
      },
      {
        path: "login",
        element: <Login />,
      },
      // DIRECT ADMIN ROUTES - No layout wrapper to avoid 404 errors
      {
        path: "admin/dashboard",
        element: <AdminDashboard />,
      },
      {
        path: "admin/staff",
        element: <AdminStaff />,
      },
      {
        path: "admin/appointments",
        element: <AdminAppointments />,
      },
      {
        path: "admin/patients",
        element: <AdminPatients />,
      },
      {
        path: "admin/prescriptions",
        element: <AdminPrescriptions />,
      },
      {
        path: "admin/prescription-settings",
        element: <PrescriptionSettings />,
      },
      {
        path: "admin/appointment-settings",
        element: <AppointmentSettings />,
      },
      {
        path: "admin/booking-customization",
        element: <BookingCustomization />,
      },
      {
        path: "admin/cloud-settings",
        element: <CloudSettings />,
      },
      {
        path: "admin/analytics",
        element: <AdminAnalytics />,
      },
      {
        path: "admin/settings",
        element: <AdminSettings />,
      },
      // DIRECT DOCTOR ROUTES
      {
        path: "doctor/dashboard",
        element: <DoctorDashboard />,
      },
      {
        path: "doctor/appointments",
        element: <DoctorAppointments />,
      },
      {
        path: "doctor/patients",
        element: <DoctorPatients />,
      },
      {
        path: "doctor/prescriptions",
        element: <DoctorPrescriptions />,
      },
      {
        path: "doctor/schedule",
        element: <DoctorSchedule />,
      },
      // DIRECT RECEPTIONIST ROUTES
      {
        path: "receptionist/dashboard",
        element: <ReceptionistDashboard />,
      },
      {
        path: "receptionist/appointments",
        element: <ReceptionistAppointments />,
      },
      {
        path: "receptionist/patients",
        element: <ReceptionistPatients />,
      },
      {
        path: "receptionist/checkin",
        element: <ReceptionistCheckin />,
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
];

export const router = createBrowserRouter(routes);