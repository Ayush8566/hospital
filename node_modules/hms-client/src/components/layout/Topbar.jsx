import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ScheduleModal from "../../pages/appointments/ScheduleModal";
export default function Topbar() {
  const nav = useNavigate();
  const authed = !!localStorage.getItem("token");
  const [openSchedule, setOpenSchedule] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    nav("/"); // return to dashboard after logout
  };

  return (
    <>
      <header className="bg-white sticky top-0 z-10">
        <div className="max-w-[1400px] mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight">
              Hospital Dashboard
            </h1>
            <p className="text-slate-500 text-sm">
              Welcome back! Here's what's happening today.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="hidden md:inline-flex px-4 py-2 rounded-md bg-blue-600 text-white font-medium shadow hover:bg-blue-700"
              onClick={() => setOpenSchedule(true)}
            >
              Schedule Appointment
            </button>

            {authed ? (
              <button
                onClick={logout}
                className="px-3 py-2 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                Logout
              </button>
            ) : (
              <button
                onClick={() => nav("/login")}
                className="px-3 py-2 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                Login / Sign up
              </button>
            )}
          </div>
        </div>
        <div className="border-b" />
      </header>

      <ScheduleModal
        open={openSchedule}
        onClose={() => setOpenSchedule(false)}
      />
    </>
  );
}
