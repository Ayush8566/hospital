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
  // Public-safe count: shows 0 if unauthenticated or API fails
  const { data: patients = 0 } = useQuery({
    queryKey: ["patients:count:public"],
    queryFn: async () => {
      try {
        const res = await api.get("/patients", { params: { limit: 1 } });
        return Number(res?.data?.count ?? 0);
      } catch {
        return 0;
      }
    },
    staleTime: 10_000,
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
              value={patients}
              sub="+12% from last month"
            />
            <Stat label="Today's Appointments" value="42" sub="6 pending" />
            <Stat label="Available Beds" value="127" sub="85% occupancy" />
            <Stat
              label="Monthly Revenue"
              value="$485,200"
              sub="+8.2% from last month"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 font-semibold">Recent Patients</div>
              <div className="divide-y">
                <div className="p-4">John Smith - Cardiology - 2h ago</div>
                <div className="p-4">Sarah Johnson - Emergency - 45m ago</div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow">
              <div className="p-4 font-semibold">Today's Appointments</div>
              <div className="divide-y">
                <div className="p-4">Anna Wilson - 09:00</div>
                <div className="p-4">Robert Lee - 10:30</div>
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
