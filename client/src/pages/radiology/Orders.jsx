// client/src/pages/radiology/Orders.jsx
import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function RadiologyOrders() {
  const qc = useQueryClient();

  // Form state
  const [encounter, setEncounter] = useState(""); // Patient ID or MRN
  const [doctorId, setDoctorId] = useState("");
  const [studyId, setStudyId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [msg, setMsg] = useState("");

  // Doctor search
  const [docQuery, setDocQuery] = useState("");
  const [docPage, setDocPage] = useState(1);

  // Studies catalog
  const {
    data: studiesRaw,
    isFetching: studiesLoading,
    refetch: refetchStudies,
  } = useQuery({
    queryKey: ["rad:studies"],
    queryFn: async () => {
      const res = await api.get("/radiology/studies");
      const d = res.data;
      if (Array.isArray(d)) return d;
      if (d?.items && Array.isArray(d.items)) return d.items;
      return d || [];
    },
    staleTime: 60_000,
    retry: false,
  });
  const studies = useMemo(
    () => (Array.isArray(studiesRaw) ? studiesRaw : []),
    [studiesRaw]
  );

  // Orders list (filtered by patient/MRN optionally)
  const {
    data: orders = [],
    isFetching: ordersLoading,
    refetch: refetchOrders,
  } = useQuery({
    queryKey: ["rad:orders", encounter],
    queryFn: async () => {
      const params = encounter ? { encounter } : {};
      const res = await api.get("/radiology/orders", { params });
      const d = res.data;
      if (Array.isArray(d)) return d;
      if (d?.items && Array.isArray(d.items)) return d.items;
      return d || [];
    },
    staleTime: 10_000,
    retry: false,
  });

  // Doctors dropdown (normalize to array)
  const { data: doctorsRaw, isLoading: doctorsLoading } = useQuery({
    queryKey: ["users:doctors", docQuery, docPage],
    queryFn: async () => {
      const res = await api.get("/users/doctors", {
        params: { q: docQuery, limit: 50, page: docPage },
      });
      return res.data ?? [];
    },
    staleTime: 60_000,
    retry: false,
  });
  const doctors = useMemo(() => {
    if (Array.isArray(doctorsRaw)) return doctorsRaw;
    if (doctorsRaw?.items && Array.isArray(doctorsRaw.items))
      return doctorsRaw.items;
    return [];
  }, [doctorsRaw]);

  useEffect(() => {
    if (!doctorId && doctors.length > 0) setDoctorId(doctors[0]._id);
  }, [doctors, doctorId]);

  // Seed studies if empty (helper)
  const seedStudies = useMutation({
    mutationFn: async () => {
      const seeds = [
        { name: "Chest X-Ray", code: "CXR", price: 400 },
        { name: "Abdominal Ultrasound", code: "USG-ABD", price: 1200 },
        { name: "MRI Brain", code: "MRI-BRAIN", price: 8000 },
        { name: "CT Abdomen", code: "CT-ABD", price: 5500 },
      ];
      for (const s of seeds) {
        try {
          await api.post("/radiology/studies", s);
        } catch {}
      }
    },
    onSuccess: async () => {
      await refetchStudies();
      setMsg("Seeded radiology studies");
    },
    onError: (e) => setMsg(e?.response?.data?.message || "Seed failed"),
  });

  const createMut = useMutation({
    mutationFn: async (payload) => api.post("/radiology/orders", payload),
    onSuccess: async () => {
      setMsg("Radiology order created");
      setStudyId("");
      setScheduledAt("");
      await qc.invalidateQueries({ queryKey: ["rad:orders"] });
    },
    onError: (e) => setMsg(e?.response?.data?.message || "Create failed"),
  });

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(""), 3000);
    return () => clearTimeout(t);
  }, [msg]);

  const canCreate = Boolean(encounter && doctorId && studyId);

  const submit = () => {
    setMsg("");
    if (!canCreate) {
      setMsg("Enter Patient (ID/MRN), select Doctor and Study");
      return;
    }
    createMut.mutate({
      encounter, // ID or MRN; backend resolves to patientId
      orderedBy: doctorId,
      studies: [studyId], // backend wraps to [{study}]
      scheduledAt: scheduledAt || undefined,
    });
  };

  const debugInfo = `Studies: ${studies.length} • Doctors: ${doctors.length}`;

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 space-y-4 max-w-6xl">
          <div className="text-xl font-semibold">Radiology Orders</div>
          <div className="text-xs text-slate-500">{debugInfo}</div>
          {msg && (
            <div
              className={`text-sm ${
                msg.includes("created") ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {msg}
            </div>
          )}

          <div className="bg-white rounded shadow p-4 space-y-3">
            <div className="font-semibold">Create Order</div>
            <div className="grid md:grid-cols-7 gap-3">
              <input
                className="border rounded p-2"
                placeholder="Patient (ID or MRN, e.g., 'MRN P765867')"
                value={encounter}
                onChange={(e) => setEncounter(e.target.value)}
              />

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
                  {doctorsLoading ? "Loading..." : "Select Doctor"}
                </option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name} {d.department ? `• ${d.department}` : ""} (
                    {d.email})
                  </option>
                ))}
              </select>

              <select
                className="border rounded p-2"
                value={studyId}
                onChange={(e) => setStudyId(e.target.value)}
                disabled={studiesLoading}
              >
                <option value="">
                  {studiesLoading ? "Loading..." : "Select Study"}
                </option>
                {studies.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} • {s.code}
                  </option>
                ))}
              </select>

              <input
                className="border rounded p-2"
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
              />

              <button
                className="px-3 py-2 border rounded disabled:opacity-50"
                disabled={!canCreate || createMut.isLoading}
                onClick={submit}
              >
                {createMut.isLoading ? "Creating..." : "Create"}
              </button>

              {Array.isArray(studies) && studies.length === 0 && (
                <button
                  type="button"
                  className="px-3 py-2 border rounded"
                  onClick={() => seedStudies.mutate()}
                  disabled={seedStudies.isLoading}
                >
                  {seedStudies.isLoading ? "Seeding..." : "Seed Studies"}
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded shadow">
            <div className="p-4 flex items-center justify-between">
              <div className="font-semibold">Recent Orders</div>
              <button
                onClick={() => refetchOrders()}
                className="px-3 py-2 border rounded"
                disabled={ordersLoading}
              >
                {ordersLoading ? "Loading..." : "Reload"}
              </button>
            </div>
            {orders.length === 0 ? (
              <div className="p-4 text-slate-500">
                No radiology orders found.
              </div>
            ) : (
              <div className="divide-y">
                {orders.map((o) => (
                  <div key={o._id} className="p-4">
                    <div className="font-medium">
                      {(o.studies || [])
                        .map((x) => x?.study?.name || x?.study?.code || "-")
                        .join(", ")}{" "}
                      • {o.studies?.[0]?.status || "ordered"}
                    </div>
                    <div className="text-xs text-slate-500">
                      Encounter: {o.encounter?._id || "-"} • By:{" "}
                      {o.orderedBy?.name || "-"}
                    </div>
                    <div className="text-xs text-slate-500">
                      {o.createdAt
                        ? new Date(o.createdAt).toLocaleString()
                        : ""}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
