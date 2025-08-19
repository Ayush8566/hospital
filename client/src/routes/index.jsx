import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register"; // NEW
import Dashboard from "../pages/Dashboard";

// Patients
import PatientsList from "../pages/patients/List";
import PatientNew from "../pages/patients/New";
import PatientProfile from "../pages/patients/Profile";

// Appointments
import AppointmentsCalendar from "../pages/appointments/Calendar";
import NewAppointment from "../pages/appointments/New";
import Queue from "../pages/appointments/Queue";

// Other modules
import Beds from "../pages/ipd/Beds";
import LabOrders from "../pages/labs/Orders";
import RadiologyOrders from "../pages/radiology/Orders";
import Invoices from "../pages/billing/Invoices";
import Items from "../pages/pharmacy/Items";
import Dispense from "../pages/pharmacy/Dispense";
import Analytics from "../pages/reports/Analytics";
import Inbox from "../pages/notifications/Inbox";
import Payments from "../pages/billing/Payments";

// ...

function Private({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}

export default function RoutesApp() {
  return (
    <Routes>
      {/* Auth (public) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Public landing */}
      <Route path="/" element={<Dashboard />} />

      {/* Patients (protected) */}
      <Route
        path="/patients"
        element={
          <Private>
            <PatientsList />
          </Private>
        }
      />
      <Route
        path="/patients/new"
        element={
          <Private>
            <PatientNew />
          </Private>
        }
      />
      <Route
        path="/patients/:id"
        element={
          <Private>
            <PatientProfile />
          </Private>
        }
      />

      {/* Appointments (protected) */}
      <Route
        path="/appointments"
        element={
          <Private>
            <AppointmentsCalendar />
          </Private>
        }
      />
      <Route
        path="/appointments/new"
        element={
          <Private>
            <NewAppointment />
          </Private>
        }
      />
      <Route
        path="/billing/payments"
        element={
          <Private>
            <Payments />
          </Private>
        }
      />
      <Route
        path="/appointments/queue"
        element={
          <Private>
            <Queue />
          </Private>
        }
      />

      {/* Other modules (protected) */}
      <Route
        path="/ipd/beds"
        element={
          <Private>
            <Beds />
          </Private>
        }
      />
      <Route
        path="/labs/orders"
        element={
          <Private>
            <LabOrders />
          </Private>
        }
      />
      <Route
        path="/radiology/orders"
        element={
          <Private>
            <RadiologyOrders />
          </Private>
        }
      />
      <Route
        path="/billing/invoices"
        element={
          <Private>
            <Invoices />
          </Private>
        }
      />
      <Route
        path="/pharmacy/items"
        element={
          <Private>
            <Items />
          </Private>
        }
      />
      <Route
        path="/pharmacy/dispense"
        element={
          <Private>
            <Dispense />
          </Private>
        }
      />
      <Route
        path="/reports/analytics"
        element={
          <Private>
            <Analytics />
          </Private>
        }
      />
      <Route
        path="/notifications"
        element={
          <Private>
            <Inbox />
          </Private>
        }
      />

      {/* Fallback: any unknown path -> dashboard */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
