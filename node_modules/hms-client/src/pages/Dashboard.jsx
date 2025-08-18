import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

function Stat({ label, value, sub }) {
  return (
    <div className="bg-white rounded-lg p-4 shadow">
      <div className="text-slate-500 text-sm">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
      {sub && <div className="text-emerald-600 text-xs mt-1">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const {
    data: summary = {
      totalPatients: 0,
      todaysAppointments: 0,
      availableBeds: 0,
      monthlyRevenue: 0,
    },
  } = useQuery({
    queryKey: ["dashboard:summary"],
    queryFn: async () => {
      try {
        const res = await api.get("/dashboard/summary");
        return res.data || {};
      } catch {
        return {
          totalPatients: 0,
          todaysAppointments: 0,
          availableBeds: 0,
          monthlyRevenue: 0,
        };
      }
    },
    staleTime: 30_000,
    retry: false,
  });

  const { data: recent = [] } = useQuery({
    queryKey: ["dashboard:recent-patients"],
    queryFn: async () => {
      try {
        const res = await api.get("/dashboard/recent-patients", {
          params: { limit: 10 },
        });
        return Array.isArray(res.data) ? res.data : [];
      } catch {
        return [];
      }
    },
    staleTime: 30_000,
    retry: false,
  });

  const authed = !!localStorage.getItem("token");

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />

        <div className="p-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Stat
              label="Total Patients"
              value={summary.totalPatients}
              sub="+12% from last month"
            />
            <Stat
              label="Today's Appointments"
              value={summary.todaysAppointments}
              sub="live"
            />
            <Stat
              label="Available Beds"
              value={summary.availableBeds}
              sub="live"
            />
            <Stat
              label="Monthly Revenue"
              value={`₹${Number(summary.monthlyRevenue || 0).toLocaleString(
                "en-IN"
              )}`}
              sub="+8.2% from last month"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 font-semibold">Recent Patients</div>
              <div className="divide-y">
                {recent.length === 0 ? (
                  <div className="p-4 text-slate-500">No recent patients.</div>
                ) : (
                  recent.map((p) => (
                    <div key={p._id} className="p-4">
                      <span>
                        {p.firstName || ""} {p.lastName || ""}
                      </span>
                      {p.mrn ? (
                        <span className="text-slate-500"> • MRN {p.mrn}</span>
                      ) : null}
                      <span className="text-slate-500">
                        {" "}
                        •{" "}
                        {p.createdAt
                          ? new Date(p.createdAt).toLocaleString()
                          : ""}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow">
              <div className="p-4 font-semibold">Today's Appointments</div>
              <div className="divide-y">
                <div className="p-4">
                  Live count: {summary.todaysAppointments}
                </div>
                <div className="p-4 text-slate-500">
                  Connect appointment list if required.
                </div>
              </div>
            </div>
          </div>

          {!authed && (
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-slate-700">
                For full functionality (patients, appointments, billing), please
                sign in or create an account.
              </div>
              <div className="mt-3 flex items-center gap-2">
                <a
                  href="/login"
                  className="px-3 py-2 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  Login
                </a>
                <a
                  href="/register"
                  className="px-3 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
                >
                  Sign up
                </a>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
