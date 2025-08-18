// client/src/pages/labs/Orders.jsx
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function LabOrders() {
  const qc = useQueryClient();
  const [encounterId, setEncounterId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [selectedTestIds, setSelectedTestIds] = useState([]);
  const [msg, setMsg] = useState("");

  // Doctor picker state
  const [docQuery, setDocQuery] = useState("");
  const [docPage, setDocPage] = useState(1);

  const { data: tests = [] } = useQuery({
    queryKey: ["labs:tests"],
    queryFn: async () => {
      try {
        const res = await api.get("/labs/tests");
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
    queryKey: ["labs:orders", encounterId],
    queryFn: async () => {
      try {
        const params = encounterId ? { encounter: encounterId } : {};
        const res = await api.get("/labs/orders", { params });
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
    mutationFn: async ({ encounter, orderedBy, tests }) =>
      api.post("/labs/orders", { encounter, orderedBy, tests }),
    onSuccess: async () => {
      setMsg("Lab order created");
      setSelectedTestIds([]);
      await qc.invalidateQueries({ queryKey: ["labs:orders"] });
    },
    onError: (e) => {
      setMsg(e?.response?.data?.message || "Create failed");
    },
  });

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(""), 3000);
    return () => clearTimeout(t);
  }, [msg]);

  const toggle = (id) =>
    setSelectedTestIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const canCreate = encounterId && doctorId && selectedTestIds.length > 0;

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 space-y-4 max-w-5xl">
          <div className="text-xl font-semibold">Lab Orders</div>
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
            <div className="grid md:grid-cols-4 gap-3">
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

              <button
                className="px-3 py-2 border rounded disabled:opacity-50"
                disabled={!canCreate}
                onClick={() =>
                  createMut.mutate({
                    encounter: encounterId,
                    orderedBy: doctorId,
                    tests: selectedTestIds,
                  })
                }
              >
                Create
              </button>
            </div>

            <div className="grid md:grid-cols-4 gap-2">
              {tests.length === 0 ? (
                <div className="text-xs text-slate-500">
                  No tests yet. Ask admin/lab to add tests.
                </div>
              ) : (
                tests.map((t) => (
                  <label
                    key={t._id}
                    className="border rounded p-2 flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedTestIds.includes(t._id)}
                      onChange={() => toggle(t._id)}
                    />
                    <span className="text-sm">
                      {t.name} • {t.code} {t.price ? `• ₹${t.price}` : ""}
                    </span>
                  </label>
                ))
              )}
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
              <div className="p-4 text-slate-500">No lab orders found.</div>
            ) : (
              <div className="divide-y">
                {orders.map((o) => (
                  <div key={o._id} className="p-4">
                    <div className="font-medium">
                      {(o.tests || [])
                        .map((x) => x?.test?.name || x?.test?.code || "-")
                        .join(", ")}{" "}
                      • {o.tests?.[0]?.status || "ordered"}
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
