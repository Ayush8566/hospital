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
    <div className="md:flex min-h-screen bg-gradient-to-br from-blue-50 to-blue-200">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-6 max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-blue-700">Appointments</h2>
            <Link
              to="/appointments/new"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow transition"
            >
              New
            </Link>
          </div>

          <div className="bg-white/90 backdrop-blur rounded-xl shadow divide-y">
            {isLoading && (
              <div className="p-4 text-slate-500 text-center">
                Loading appointments...
              </div>
            )}
            {error && (
              <div className="p-4 text-rose-600 text-center">
                Failed to load appointments.
              </div>
            )}

            {(data || []).map((a) => (
              <div
                key={a._id}
                className="p-4 flex justify-between items-center hover:bg-blue-50 transition cursor-pointer rounded-md"
              >
                <div className="text-blue-900 font-medium">
                  {a.patient?.firstName} {a.patient?.lastName}{" "}
                  <span className="text-slate-500 font-normal">
                    • {a.department || "-"}
                  </span>
                </div>
                <div className="text-slate-600 text-sm">
                  {a.start ? new Date(a.start).toLocaleString() : "-"}
                </div>
              </div>
            ))}

            {data?.length === 0 && !isLoading && !error && (
              <div className="p-4 text-center text-slate-500">
                No appointments.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
