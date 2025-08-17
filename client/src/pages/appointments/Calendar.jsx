import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function AppointmentsCalendar() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["appts"],
    queryFn: async () => (await api.get("/appointments")).data,
    staleTime: 5_000,
    retry: false,
  });

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 bg-white rounded shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="font-semibold">Appointments</div>
            <Link
              to="/appointments/new"
              className="px-3 py-2 bg-blue-600 text-white rounded"
            >
              New
            </Link>
          </div>

          {isLoading && (
            <div className="p-3 text-slate-500">Loading appointments...</div>
          )}
          {error && (
            <div className="p-3 text-rose-600">
              Failed to load appointments.
            </div>
          )}

          <div className="divide-y">
            {(data || []).map((a) => (
              <div key={a._id} className="p-3 flex justify-between">
                <div>
                  {a.patient?.firstName} {a.patient?.lastName} •{" "}
                  {a.department || "-"}
                </div>
                <div className="text-slate-500">
                  {a.start ? new Date(a.start).toLocaleString() : "-"}
                </div>
              </div>
            ))}
            {data?.length === 0 && !isLoading && !error && (
              <div className="p-3 text-slate-500">No appointments.</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
