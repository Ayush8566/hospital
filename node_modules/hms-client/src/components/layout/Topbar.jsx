// client/src/components/layout/Topbar.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ScheduleModal from "../../pages/appointments/ScheduleModal";

export default function Topbar() {
  const nav = useNavigate();
  const authed = !!localStorage.getItem("token");
  const [openSchedule, setOpenSchedule] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    nav("/"); // return to landing after logout
  };

  // Professional hospital theme tokens
  const shell =
    "bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 sticky top-0 z-30";
  const wrap = "max-w-[1400px] mx-auto px-4 md:px-6";
  const bar = "h-16 md:h-20 flex items-center justify-between";
  const title =
    "text-[18px] md:text-[20px] font-semibold tracking-tight text-neutral-900";
  const subtitle = "hidden md:block text-[12px] text-neutral-600";
  const btnPrimary =
    "hidden md:inline-flex items-center gap-2 rounded-lg bg-sky-700 text-white px-4 py-2.5 text-[14px] font-medium shadow-sm hover:bg-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600/30";
  const btnOutline =
    "inline-flex items-center gap-2 rounded-lg border border-neutral-300 text-neutral-800 px-3.5 py-2.5 text-[14px] bg-white hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/30";

  return (
    <>
      <header className={shell} role="banner">
        <div className={wrap}>
          <div className={bar}>
            {/* Left: Brand and context */}
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-md bg-sky-50 text-sky-800 flex items-center justify-center text-[12px] font-semibold border border-sky-100">
                HMS
              </div>
              <div>
                <h1 className={title}>Hospital Dashboard</h1>
                <p className={subtitle}>
                  Welcome back. Here’s what’s happening today.
                </p>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 md:gap-3">
              <button
                type="button"
                className={btnPrimary}
                onClick={() => setOpenSchedule(true)}
                aria-label="Schedule appointment"
                title="Schedule appointment"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="opacity-90"
                >
                  <path
                    d="M7 2v3M17 2v3M3.5 9h17M6 13h6M6 17h12M4 4h16a1 1 0 0 1 1 1v15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Schedule
              </button>

              {authed ? (
                <button
                  onClick={logout}
                  className={btnOutline}
                  aria-label="Logout"
                  title="Logout"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="opacity-80"
                  >
                    <path
                      d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3M16 17l5-5-5-5M21 12H9"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Logout
                </button>
              ) : (
                <button
                  onClick={() => nav("/login")}
                  className={btnOutline}
                  aria-label="Login or Sign up"
                  title="Login or Sign up"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="opacity-80"
                  >
                    <path
                      d="M15 21h3a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-3M10 17l-5-5 5-5M5 12h12"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Login / Sign up
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="border-b border-neutral-200" />
      </header>

      <ScheduleModal
        open={openSchedule}
        onClose={() => setOpenSchedule(false)}
      />
    </>
  );
}
