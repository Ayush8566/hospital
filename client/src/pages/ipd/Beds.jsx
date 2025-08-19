import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

function Badge({ status }) {
  const map = {
    available: "bg-emerald-50 text-emerald-700 border-emerald-200",
    occupied: "bg-amber-50 text-amber-700 border-amber-200",
    cleaning: "bg-sky-50 text-sky-700 border-sky-200",
    maintenance: "bg-rose-50 text-rose-700 border-rose-200",
  };
  const cls = map[status] || "bg-slate-50 text-slate-700 border-slate-200";
  return (
    <span className={`text-xs px-2 py-1 rounded border ${cls}`}>{status}</span>
  );
}

export default function Beds() {
  const qc = useQueryClient();
  const [wardFilter, setWardFilter] = useState("");
  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [docQuery, setDocQuery] = useState("");
  const [docPage, setDocPage] = useState(1);

  const { data: availability } = useQuery({
    queryKey: ["beds:availability"],
    queryFn: async () => {
      const res = await api.get("/beds/availability");
      return res.data || { total: 0, available: 0 };
    },
    staleTime: 30000,
  });

  const { data: wards } = useQuery({
    queryKey: ["beds:wards"],
    queryFn: async () => {
      const res = await api.get("/beds/wards");
      return res.data || [];
    },
    staleTime: 60000,
  });

  const {
    data: beds = [],
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["beds:beds", wardFilter],
    queryFn: async () => {
      const params = wardFilter
        ? { wardId: wardFilter, limit: 1000 }
        : { limit: 1000 };
      const res = await api.get("/beds/beds", { params });
      const data = res.data;
      return Array.isArray(data) ? data : data?.items || [];
    },
    staleTime: 10000,
  });

  const { data: doctorsData = { items: [] }, isLoading: doctorsLoading } =
    useQuery({
      queryKey: ["beds:doctors", docQuery, docPage],
      queryFn: async () => {
        const res = await api.get("/users/doctors", {
          params: { q: docQuery, page: docPage, limit: 50 },
        });
        return res.data || { items: [] };
      },
      staleTime: 60000,
      retry: false,
    });
  const doctors = doctorsData.items || [];

  useEffect(() => {
    if (!doctorId && doctors.length > 0) setDoctorId(doctors[0]._id);
  }, [doctors, doctorId]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const b of beds) {
      const ward = b.wardName || "Unknown";
      if (!map.has(ward)) map.set(ward, []);
      map.get(ward).push(b);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b));
  }, [beds]);

  const allotMut = useMutation({
    mutationFn: ({ bedId, patientId, doctorId }) =>
      api.post("/beds/allot", { bedId, patientId, doctorId }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["beds:beds"] }),
        qc.invalidateQueries({ queryKey: ["beds:availability"] }),
      ]);
      alert("Bed allotted");
    },
    onError: (e) => alert(e?.response?.data?.message || "Allot failed"),
  });

  const releaseMut = useMutation({
    mutationFn: ({ bedId }) => api.post("/beds/release", { bedId }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["beds:beds"] }),
        qc.invalidateQueries({ queryKey: ["beds:availability"] }),
      ]);
      alert("Bed released");
    },
    onError: (e) => alert(e?.response?.data?.message || "Release failed"),
  });

  const seedMut = useMutation({
    mutationFn: () => api.post("/beds/seed", { count: 500 }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["beds:beds"] }),
        qc.invalidateQueries({ queryKey: ["beds:availability"] }),
        qc.invalidateQueries({ queryKey: ["beds:wards"] }),
      ]);
      alert("Seeded 500 beds");
    },
    onError: (e) => alert(e?.response?.data?.message || "Seed failed"),
  });

  return (
    <div className="md:flex min-h-screen bg-gradient-to-br from-blue-50 to-blue-200">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="max-w-6xl mx-auto p-6 space-y-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="text-lg font-semibold">
              Beds Available:{" "}
              <span className="font-bold text-blue-700">
                {availability?.available ?? 0}/{availability?.total ?? 0}
              </span>
            </div>
            <select
              className="border border-blue-300 rounded p-2 text-sm"
              value={wardFilter}
              onChange={(e) => setWardFilter(e.target.value)}
            >
              <option value="">All wards</option>
              {wards?.map((w) => (
                <option key={w._id} value={w._id}>
                  {w.name} {w.type ? `• ${w.type}` : ""}
                </option>
              ))}
            </select>
            <input
              className="border border-blue-300 rounded p-2 text-sm w-40"
              placeholder="Patient ID"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
            />
            <input
              className="border border-blue-300 rounded p-2 text-sm w-40"
              placeholder="Search Doctor"
              value={docQuery}
              onChange={(e) => setDocQuery(e.target.value)}
            />
            <select
              className="border border-blue-300 rounded p-2 text-sm w-40"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              disabled={doctorsLoading}
            >
              <option value="">
                {doctorsLoading ? "Loading Doctors..." : "Select Doctor"}
              </option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} {d.department ? `• ${d.department}` : ""}{" "}
                  {d.email ? `(${d.email})` : ""}
                </option>
              ))}
            </select>
            <button
              className="bg-blue-600 text-white rounded px-4 py-2 shadow hover:bg-blue-700 transition"
              onClick={() => seedMut.mutate()}
            >
              Seed 500 Beds
            </button>
          </div>

          {beds.length === 0 ? (
            <div className="p-6 bg-white rounded shadow text-center text-gray-500">
              No beds found.
            </div>
          ) : (
            grouped.map(([wardName, wardBeds]) => (
              <div key={wardName} className="mb-8">
                <h2 className="text-xl font-semibold mb-4 border-b border-gray-200 pb-2">
                  Ward: {wardName}{" "}
                  <span className="text-sm text-gray-500">
                    ({wardBeds.length} beds)
                  </span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {wardBeds.map((bed) => (
                    <div
                      key={bed._id}
                      className={`border rounded p-4 flex flex-col justify-between shadow-sm ${
                        bed.status === "available"
                          ? "bg-emerald-50"
                          : bed.status === "occupied"
                          ? "bg-amber-50"
                          : bed.status === "cleaning"
                          ? "bg-sky-50"
                          : bed.status === "maintenance"
                          ? "bg-rose-50"
                          : "bg-gray-50"
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-lg mb-1 truncate">
                          {bed.code || "Bed"}
                        </div>
                        <div className="text-gray-600 text-sm truncate">
                          {bed.wardType ? `Type: ${bed.wardType}` : ""}
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <Badge status={bed.status || "available"} />
                        {bed.status === "available" ? (
                          <button
                            className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700 transition shadow"
                            onClick={() => {
                              if (!patientId || !doctorId) {
                                alert(
                                  "Please select Patient ID and Doctor first."
                                );
                                return;
                              }
                              allotMut.mutate({
                                bedId: bed._id,
                                patientId,
                                doctorId,
                              });
                            }}
                          >
                            Allot
                          </button>
                        ) : (
                          <button
                            className="px-3 py-1 text-white bg-red-600 rounded hover:bg-red-700 transition shadow"
                            onClick={() =>
                              releaseMut.mutate({ bedId: bed._id })
                            }
                          >
                            Release
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
