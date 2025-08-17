import { useQuery } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function Analytics() {
  const { data } = useQuery(
    ["kpis"],
    async () => (await api.get("/reports/kpis")).data
  );
  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 grid md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded shadow">
            <div className="text-slate-500 text-sm">Total Patients</div>
            <div className="text-2xl font-semibold">
              {data?.totalPatients || 0}
            </div>
          </div>
          <div className="bg-white p-4 rounded shadow">
            <div className="text-slate-500 text-sm">Upcoming Appointments</div>
            <div className="text-2xl font-semibold">
              {data?.upcomingAppointments || 0}
            </div>
          </div>
          <div className="bg-white p-4 rounded shadow">
            <div className="text-slate-500 text-sm">Revenue (All-time)</div>
            <div className="text-2xl font-semibold">${data?.revenue || 0}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
