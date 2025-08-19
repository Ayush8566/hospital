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

  // Orders list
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

  // Doctors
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

  // Seed studies if empty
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
      encounter,
      orderedBy: doctorId,
      studies: [studyId],
      scheduledAt: scheduledAt || undefined,
    });
  };

  const debugInfo = `Studies: ${studies.length} • Doctors: ${doctors.length}`;

  // Color-tuned, screenshot-matching UI tokens (Tailwind)
  const bgPage = "min-h-screen bg-[#f3f7ff]"; // very light blue page background
  const container = "max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-8 space-y-6";
  const heading = "text-[26px] md:text-[28px] font-bold text-slate-800";
  const sub = "text-sm text-slate-500";
  const card = "bg-white rounded-2xl shadow-sm ring-1 ring-slate-100";
  const cardPad = "p-4 md:p-6";
  const input =
    "border border-slate-200 rounded-full px-4 py-2.5 text-sm bg-white placeholder:text-slate-400 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/20 focus:border-[#1d4ed8]";
  const select =
    "border border-slate-200 rounded-full px-4 py-2.5 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/20 focus:border-[#1d4ed8]";
  const primary =
    "inline-flex items-center justify-center rounded-full bg-[#2563eb] text-white px-5 py-2.5 text-sm font-medium shadow hover:bg-[#1d4ed8] transition";
  const ghost =
    "inline-flex items-center justify-center rounded-full border border-slate-200 text-slate-700 px-4 py-2.5 text-sm bg-white hover:bg-slate-50 transition";

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />

        <div className={bgPage}>
          <div className={container}>
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h1 className={heading}>Radiology Orders</h1>
                <p className={sub}>{debugInfo}</p>
              </div>
            </div>

            {/* Create Order */}
            <div className={`${card} ${cardPad}`}>
              <div className="font-semibold text-slate-700 mb-4">
                Create Order
              </div>

              <div className="grid gap-3 md:grid-cols-7">
                <input
                  className={input}
                  placeholder="Patient (ID or MRN, e.g., 'MRN P765867')"
                  value={encounter}
                  onChange={(e) => setEncounter(e.target.value)}
                />

                <input
                  className={input}
                  placeholder="Search doctor"
                  value={docQuery}
                  onChange={(e) => {
                    setDocQuery(e.target.value);
                    setDocPage(1);
                  }}
                />

                <select
                  className={select}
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
                  className={select}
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
                  className={input}
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                />

                <button
                  className={primary + " disabled:opacity-50"}
                  disabled={!canCreate || createMut.isLoading}
                  onClick={submit}
                >
                  {createMut.isLoading ? "Creating..." : "Create"}
                </button>

                {Array.isArray(studies) && studies.length === 0 && (
                  <button
                    type="button"
                    className={ghost}
                    onClick={() => seedStudies.mutate()}
                    disabled={seedStudies.isLoading}
                  >
                    {seedStudies.isLoading ? "Seeding..." : "Seed Studies"}
                  </button>
                )}
              </div>

              {msg && (
                <div
                  className={`mt-3 text-sm ${
                    msg.includes("created")
                      ? "text-emerald-700"
                      : "text-rose-600"
                  }`}
                >
                  {msg}
                </div>
              )}
            </div>

            {/* Recent Orders */}
            <div className={card}>
              <div className="flex items-center justify-between p-4 md:p-6">
                <div className="font-semibold text-slate-700">
                  Recent Orders
                </div>
                <button
                  onClick={() => refetchOrders()}
                  className={ghost}
                  disabled={ordersLoading}
                >
                  {ordersLoading ? "Loading..." : "Reload"}
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="px-4 pb-6 md:px-6 text-slate-500 text-sm">
                  No radiology orders found.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <div
                      key={o._id}
                      className="p-4 md:p-6 hover:bg-slate-50/60"
                    >
                      <div className="font-medium text-slate-800">
                        {(o.studies || [])
                          .map((x) => x?.study?.name || x?.study?.code || "-")
                          .join(", ")}{" "}
                        • {o.studies?.[0]?.status || "ordered"}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Encounter: {o.encounter?._id || "-"} • By:{" "}
                        {o.orderedBy?.name || "-"}
                      </div>
                      <div className="text-xs text-slate-400">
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
        </div>
      </main>
    </div>
  );
}
