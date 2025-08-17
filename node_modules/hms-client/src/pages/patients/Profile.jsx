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
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 space-y-4">
          {isLoading && <div className="text-slate-500">Loading...</div>}

          {error && (
            <div className="text-rose-600">Failed to load patient details.</div>
          )}

          {data && (
            <>
              <div className="bg-white p-4 rounded shadow">
                <div className="text-lg font-semibold">
                  {data.firstName} {data.lastName} • MRN {data.mrn}
                </div>
                <div className="text-slate-600">
                  Gender: {data.gender || "-"} • Phone: {data.phone || "-"}
                </div>
                {data.email && (
                  <div className="text-slate-600">Email: {data.email}</div>
                )}
              </div>

              <div className="bg-white p-4 rounded shadow">
                <div className="font-semibold mb-2">EMR Notes</div>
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
