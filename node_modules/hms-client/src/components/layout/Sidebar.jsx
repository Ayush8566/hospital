import { NavLink } from "react-router-dom";
export default function Sidebar() {
  const link = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2 rounded ${
      isActive ? "bg-slate-800 text-white" : "text-slate-300 hover:bg-slate-800"
    }`;
  return (
    <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white min-h-screen sticky top-0">
      <div className="px-4 py-4 text-xl font-semibold">Essence Care</div>
      <nav className="px-2 space-y-1">
        <NavLink className={link} to="/">
          Dashboard
        </NavLink>
        <NavLink className={link} to="/patients">
          Patients
        </NavLink>
        <NavLink className={link} to="/appointments">
          Appointments
        </NavLink>
        <NavLink className={link} to="/ipd/beds">
          Beds
        </NavLink>
        <NavLink className={link} to="/labs/orders">
          Labs
        </NavLink>
        <NavLink className={link} to="/radiology/orders">
          Radiology
        </NavLink>
        <NavLink className={link} to="/billing/invoices">
          Billing
        </NavLink>
        <NavLink className={link} to="/pharmacy/items">
          Pharmacy
        </NavLink>
        <NavLink className={link} to="/reports/analytics">
          Analytics
        </NavLink>
        <NavLink className={link} to="/notifications">
          Inbox
        </NavLink>
      </nav>
    </aside>
  );
}
