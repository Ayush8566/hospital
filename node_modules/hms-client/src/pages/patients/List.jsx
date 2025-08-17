import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function PatientsList() {
  const [q, setQ] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["patients", q],
    queryFn: async () => (await api.get("/patients", { params: { q } })).data,
    staleTime: 5000,
  });

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search patients..."
              className="border rounded p-2 flex-1"
            />
            <Link
              to="/patients/new"
              className="px-3 py-2 bg-blue-600 text-white rounded"
            >
              New Patient
            </Link>
          </div>

          <div className="bg-white rounded shadow divide-y">
            {isLoading && <div className="p-4 text-slate-500">Loading...</div>}
            {error && (
              <div className="p-4 text-rose-600">Failed to load patients.</div>
            )}
            {(data?.items || []).map((p) => (
              <Link
                key={p._id}
                to={`/patients/${p._id}`}
                className="p-3 flex justify-between hover:bg-slate-50"
              >
                <span>
                  {p.firstName} {p.lastName} - MRN {p.mrn}
                </span>
                <span className="text-slate-500">{p.phone || ""}</span>
              </Link>
            ))}
            {data?.items?.length === 0 && !isLoading && !error && (
              <div className="p-4 text-slate-500">No patients found.</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
