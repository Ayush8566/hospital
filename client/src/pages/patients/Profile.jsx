import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function PatientProfile() {
  const { id } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ["patient", id],
    queryFn: async () => (await api.get(`/patients/${id}`)).data,
    enabled: !!id, // wait for id
    staleTime: 5_000,
    retry: false,
  });

  return (
    <div className="md:flex min-h-screen bg-gradient-to-br from-blue-50 to-blue-200">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 max-w-3xl mx-auto space-y-6">
          <div className="text-2xl font-bold text-blue-700 mb-2">
            Patient Profile
          </div>
          {isLoading && (
            <div className="text-slate-500 bg-white rounded-lg shadow p-4">
              Loading...
            </div>
          )}

          {error && (
            <div className="text-rose-600 bg-white rounded-lg shadow p-4">
              Failed to load patient details.
            </div>
          )}

          {data && (
            <>
              <div className="bg-white p-6 rounded-xl shadow flex flex-col gap-3">
                <div className="text-xl font-semibold text-blue-800">
                  {data.firstName} {data.lastName}{" "}
                  <span className="text-slate-500 font-normal">
                    • MRN {data.mrn}
                  </span>
                </div>
                <div className="text-slate-600">
                  <span className="font-medium">Gender:</span>{" "}
                  {data.gender || "-"}{" "}
                  <span className="inline-block mx-2 text-slate-400">|</span>
                  <span className="font-medium">Phone:</span>{" "}
                  {data.phone || "-"}
                </div>
                {data.email && (
                  <div className="text-slate-600">
                    <span className="font-medium">Email:</span> {data.email}
                  </div>
                )}
              </div>

              <div className="bg-white p-6 rounded-xl shadow">
                <div className="font-bold mb-2 text-blue-700">EMR Notes</div>
                <div className="text-slate-500">
                  Attach encounters and add notes in the EMR module.
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
