// client/src/pages/ipd/Beds.jsx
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

  // Doctor picker state
  const [docQuery, setDocQuery] = useState("");
  const [docPage, setDocPage] = useState(1);

  const { data: availability } = useQuery({
    queryKey: ["beds:availability"],
    queryFn: async () => {
      const res = await api.get("/beds/availability");
      return res.data || { total: 0, available: 0 };
    },
    staleTime: 30_000,
  });

  const { data: wards = [] } = useQuery({
    queryKey: ["beds:wards"],
    queryFn: async () => {
      const res = await api.get("/beds/wards");
      return res.data || [];
    },
    staleTime: 60_000,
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
    staleTime: 10_000,
  });

  // Doctors dropdown
  const { data: doctorsData = { items: [] }, isLoading: doctorsLoading } =
    useQuery({
      queryKey: ["users:doctors", docQuery, docPage],
      queryFn: async () => {
        const res = await api.get("/users/doctors", {
          params: { q: docQuery, limit: 50, page: docPage },
        });
        return res.data || { items: [] };
      },
      staleTime: 60_000,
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
    return Array.from(map.entries()).sort((a, b) =>
      String(a[0]).localeCompare(String(b))
    );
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
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xl font-semibold">IPD Beds</div>
            <div className="flex items-center gap-2">
              <div className="text-sm text-slate-600">
                Available:{" "}
                <span className="font-semibold">
                  {availability?.available ?? 0}/{availability?.total ?? 0}
                </span>
              </div>
              <select
                className="border rounded p-2 text-sm"
                value={wardFilter}
                onChange={(e) => setWardFilter(e.target.value)}
              >
                <option value="">All wards</option>
                {wards.map((w) => (
                  <option key={w._id} value={w._id}>
                    {w.name} {w.type ? `• ${w.type}` : ""}
                  </option>
                ))}
              </select>
              <button
                onClick={() => refetch()}
                className="px-3 py-2 rounded border text-slate-700 hover:bg-slate-50"
                disabled={isFetching}
              >
                {isFetching ? "Loading..." : "Reload"}
              </button>
              <button
                onClick={() => seedMut.mutate()}
                className="px-3 py-2 rounded border text-slate-700 hover:bg-slate-50"
              >
                Seed 500
              </button>
            </div>
          </div>

          <div className="flex gap-2 items-center text-sm">
            <input
              className="border rounded p-2"
              placeholder="Patient ID"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
            />
            {/* Doctor search + select */}
            <input
              className="border rounded p-2"
              placeholder="Search doctor"
              value={docQuery}
              onChange={(e) => {
                setDocQuery(e.target.value);
                setDocPage(1);
              }}
            />
            <select
              className="border rounded p-2"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              disabled={doctorsLoading}
            >
              <option value="">
                {doctorsLoading ? "Loading doctors..." : "Select Doctor"}
              </option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} {d.department ? `• ${d.department}` : ""} ({d.email})
                </option>
              ))}
            </select>

            <span className="text-slate-500">
              Select a patient and doctor, then click “Allot” on a bed card.
            </span>
          </div>

          {grouped.length === 0 ? (
            <div className="text-slate-500">No beds found.</div>
          ) : (
            <div className="space-y-6">
              {grouped.map(([ward, items]) => (
                <div key={ward} className="bg-white rounded-lg shadow">
                  <div className="p-4 border-b">
                    <div className="font-semibold">
                      Ward: {ward}{" "}
                      <span className="text-slate-500 font-normal">
                        ({items.length})
                      </span>
                    </div>
                  </div>
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {items.map((b) => (
                      <div
                        key={b._id}
                        className="border rounded p-3 flex items-center justify-between"
                      >
                        <div>
                          <div className="font-medium">{b.code || "Bed"}</div>
                          <div className="text-xs text-slate-500">
                            {b.wardType ? `Type: ${b.wardType}` : ""}
                          </div>
                          <div className="mt-1">
                            <Badge status={String(b.status || "available")} />
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {b.status === "available" ? (
                            <button
                              className="px-2 py-1 text-xs border rounded hover:bg-slate-50"
                              onClick={() => {
                                if (!patientId || !doctorId) {
                                  alert("Select Patient ID and Doctor first.");
                                  return;
                                }
                                allotMut.mutate({
                                  bedId: b._id,
                                  patientId,
                                  doctorId,
                                });
                              }}
                            >
                              Allot
                            </button>
                          ) : (
                            <button
                              className="px-2 py-1 text-xs border rounded hover:bg-slate-50"
                              onClick={() =>
                                releaseMut.mutate({ bedId: b._id })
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
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
