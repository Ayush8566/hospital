// client/src/pages/radiology/Orders.jsx
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function RadiologyOrders() {
  const qc = useQueryClient();
  const [encounterId, setEncounterId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [studyId, setStudyId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [msg, setMsg] = useState("");

  // Doctor picker
  const [docQuery, setDocQuery] = useState("");
  const [docPage, setDocPage] = useState(1);

  const { data: studies = [] } = useQuery({
    queryKey: ["rad:studies"],
    queryFn: async () => {
      try {
        const res = await api.get("/radiology/studies");
        return res.data || [];
      } catch {
        return [];
      }
    },
    staleTime: 60_000,
    retry: false,
  });

  const {
    data: orders = [],
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["rad:orders", encounterId],
    queryFn: async () => {
      try {
        const params = encounterId ? { encounter: encounterId } : {};
        const res = await api.get("/radiology/orders", { params });
        return Array.isArray(res.data) ? res.data : res.data?.items || [];
      } catch {
        return [];
      }
    },
    staleTime: 10_000,
    retry: false,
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

  const canCreate = encounterId && doctorId && studyId;

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 space-y-4 max-w-5xl">
          <div className="text-xl font-semibold">Radiology Orders</div>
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
            <div className="grid md:grid-cols-5 gap-3">
              <input
                className="border rounded p-2"
                placeholder="Encounter ID"
                value={encounterId}
                onChange={(e) => setEncounterId(e.target.value)}
              />

              {/* doctor search + select */}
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
              >
                <option value="">Select Study</option>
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
                disabled={!canCreate}
                onClick={() =>
                  createMut.mutate({
                    encounter: encounterId,
                    orderedBy: doctorId,
                    studies: [studyId],
                    scheduledAt: scheduledAt || undefined,
                  })
                }
              >
                Create
              </button>
            </div>
          </div>

          <div className="bg-white rounded shadow">
            <div className="p-4 flex items-center justify-between">
              <div className="font-semibold">Recent Orders</div>
              <button
                onClick={() => refetch()}
                className="px-3 py-2 border rounded"
                disabled={isFetching}
              >
                {isFetching ? "Loading..." : "Reload"}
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
