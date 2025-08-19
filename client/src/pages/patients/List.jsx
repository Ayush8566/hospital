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
    <div className="md:flex min-h-screen bg-gradient-to-br from-blue-50 to-blue-200">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-6 max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search patients..."
              className="border border-blue-300 rounded-lg p-3 flex-grow focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
            />
            <Link
              to="/patients/new"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow transition"
            >
              New Patient
            </Link>
          </div>

          {isLoading && (
            <div className="text-center text-gray-500 py-8">
              Loading patients...
            </div>
          )}

          {error && (
            <div className="text-center text-red-600 py-8">
              Error loading patients.
            </div>
          )}

          <div className="grid gap-4">
            {(data?.items || []).map((p) => (
              <Link
                key={p._id}
                to={`/patients/${p._id}`}
                className="block bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition relative border border-transparent hover:border-blue-300"
              >
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-blue-900">
                    {p.firstName} {p.lastName}
                  </h3>
                  <span className="text-sm text-gray-500">MRN {p.mrn}</span>
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  Phone: {p.phone || "-"}
                </p>
              </Link>
            ))}
            {data?.items?.length === 0 && !isLoading && !error && (
              <div className="text-center text-gray-500 py-8">
                No patients found.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
