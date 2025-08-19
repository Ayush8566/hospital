// client/src/pages/labs/Orders.jsx
import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function LabOrders() {
  const qc = useQueryClient();
  const [encounter, setEncounter] = useState(""); // Patient ID or MRN
  const [doctorId, setDoctorId] = useState("");
  const [selectedTestIds, setSelectedTestIds] = useState([]);
  const [msg, setMsg] = useState("");

  // Doctor picker
  const [docQuery, setDocQuery] = useState("");
  const [docPage, setDocPage] = useState(1);

  // Professional hospital theme (neutral, accessible)
  const pageBg = "min-h-screen bg-neutral-50"; // calmer than vivid blue
  const shell = "max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-8 space-y-6";
  const h1 =
    "text-[24px] md:text-[26px] font-semibold tracking-tight text-neutral-900";
  const sub = "text-sm text-neutral-600";
  const panel = "bg-white rounded-xl shadow-sm ring-1 ring-neutral-200";
  const pad = "p-4 md:p-6";
  const field =
    "border border-neutral-300 rounded-lg px-3.5 py-2.5 text-[14px] bg-white placeholder:text-neutral-400 text-neutral-900 focus:outline-none focus:ring-2 focus:ring-sky-500/25 focus:border-sky-600";
  const select =
    "border border-neutral-300 rounded-lg px-3.5 py-2.5 text-[14px] bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-sky-500/25 focus:border-sky-600";
  const btnPrimary =
    "inline-flex items-center justify-center rounded-lg bg-sky-700 text-white px-4 py-2.5 text-[14px] font-medium shadow-sm hover:bg-sky-800 focus:outline-none focus:ring-2 focus:ring-sky-600/30 disabled:opacity-50";
  const btnGhost =
    "inline-flex items-center justify-center rounded-lg border border-neutral-300 text-neutral-800 px-4 py-2.5 text-[14px] bg-white hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-400/30";
  const chipBase =
    "flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-[13px] text-neutral-800 hover:bg-neutral-50 transition";
  const chipOn = "border-sky-700 bg-sky-50 text-sky-800";
  const sectionTitle = "text-[15px] font-medium text-neutral-900";
  const meta = "text-[12px] text-neutral-500";

  const {
    data: testsRaw,
    isFetching: testsLoading,
    refetch: refetchTests,
  } = useQuery({
    queryKey: ["labs:tests"],
    queryFn: async () => {
      const res = await api.get("/labs/tests");
      const d = res.data;
      if (Array.isArray(d)) return d;
      if (d?.items && Array.isArray(d.items)) return d.items;
      return d || [];
    },
    staleTime: 60_000,
    retry: false,
  });
  const tests = useMemo(
    () => (Array.isArray(testsRaw) ? testsRaw : []),
    [testsRaw]
  );

  const {
    data: orders = [],
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["labs:orders", encounter],
    queryFn: async () => {
      const params = encounter ? { encounter } : {};
      const res = await api.get("/labs/orders", { params });
      const d = res.data;
      if (Array.isArray(d)) return d;
      if (d?.items && Array.isArray(d.items)) return d.items;
      return d || [];
    },
    staleTime: 10_000,
    retry: false,
  });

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

  const seedTests = useMutation({
    mutationFn: async () => {
      const seeds = [
        { name: "CBC", code: "CBC", price: 350 },
        { name: "Blood Sugar Fasting", code: "BSF", price: 120 },
        { name: "Lipid Profile", code: "LIPID", price: 900 },
        { name: "LFT", code: "LFT", price: 700 },
      ];
      for (const s of seeds) {
        try {
          await api.post("/labs/tests", s);
        } catch {}
      }
    },
    onSuccess: async () => {
      await refetchTests();
      setMsg("Seeded lab tests");
    },
    onError: (e) => setMsg(e?.response?.data?.message || "Seed failed"),
  });

  const createMut = useMutation({
    mutationFn: async (payload) => api.post("/labs/orders", payload),
    onSuccess: async () => {
      setMsg("Lab order created");
      setSelectedTestIds([]);
      await qc.invalidateQueries({ queryKey: ["labs:orders"] });
    },
    onError: (e) => setMsg(e?.response?.data?.message || "Create failed"),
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

  const canCreate = encounter && doctorId && selectedTestIds.length > 0;

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />

        <div className={pageBg}>
          <div className={shell}>
            {/* Header */}
            <div className="space-y-1">
              <h1 className={h1}>Lab Orders</h1>
              <p className={sub}>Create and track laboratory investigations</p>
            </div>

            {/* Create Order */}
            <div className={`${panel} ${pad}`}>
              <div className="flex items-center justify-between mb-4">
                <div className={sectionTitle}>Create Order</div>
                <div className="text-[12px] text-neutral-500">
                  All fields marked are required
                </div>
              </div>

              <div className="grid md:grid-cols-5 gap-3">
                {/* Patient/MRN */}
                <div className="flex flex-col gap-1">
                  <label className="text-[12px] text-neutral-700">
                    Patient / MRN
                  </label>
                  <input
                    className={field}
                    placeholder="MRN P765867 or Patient ID"
                    value={encounter}
                    onChange={(e) => setEncounter(e.target.value)}
                    aria-label="Patient ID or MRN"
                  />
                </div>

                {/* Doctor search */}
                <div className="flex flex-col gap-1">
                  <label className="text-[12px] text-neutral-700">
                    Search Doctor
                  </label>
                  <input
                    className={field}
                    placeholder="Type to filter…"
                    value={docQuery}
                    onChange={(e) => {
                      setDocQuery(e.target.value);
                      setDocPage(1);
                    }}
                    aria-label="Search doctor"
                  />
                </div>

                {/* Doctor select */}
                <div className="flex flex-col gap-1">
                  <label className="text-[12px] text-neutral-700">
                    Ordering Clinician
                  </label>
                  <select
                    className={select}
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    disabled={doctorsLoading}
                    aria-label="Select doctor"
                  >
                    <option value="">
                      {doctorsLoading ? "Loading…" : "Select Doctor"}
                    </option>
                    {doctors.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name} {d.department ? `• ${d.department}` : ""} (
                        {d.email})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Test selection */}
                <div className="md:col-span-2 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[12px] text-neutral-700">
                      Investigations
                    </label>
                    {tests.length > 0 && (
                      <span className="text-[12px] text-neutral-500">
                        {selectedTestIds.length} selected
                      </span>
                    )}
                  </div>

                  {tests.length === 0 ? (
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] text-neutral-600">
                        No tests available.
                      </span>
                      <button
                        type="button"
                        className={btnGhost}
                        onClick={() => seedTests.mutate()}
                        disabled={seedTests.isLoading}
                      >
                        {seedTests.isLoading ? "Seeding…" : "Seed Tests"}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {tests.map((t) => {
                        const on = selectedTestIds.includes(t._id);
                        return (
                          <label
                            key={t._id}
                            className={`${chipBase} ${on ? chipOn : ""}`}
                          >
                            <input
                              type="checkbox"
                              className="h-4 w-4 accent-sky-700"
                              checked={on}
                              onChange={() => toggle(t._id)}
                              aria-label={`${t.name} ${t.code}`}
                            />
                            <span>
                              <span className="font-medium">{t.name}</span>{" "}
                              <span className="text-neutral-500">
                                • {t.code}
                              </span>{" "}
                              {t.price ? (
                                <span className="text-neutral-600">
                                  • ₹{t.price}
                                </span>
                              ) : null}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Create */}
                <div className="col-span-full pt-1">
                  <button
                    className={btnPrimary}
                    disabled={!canCreate || createMut.isLoading}
                    onClick={() =>
                      createMut.mutate({
                        encounter,
                        orderedBy: doctorId,
                        tests: selectedTestIds,
                      })
                    }
                  >
                    {createMut.isLoading ? "Creating…" : "Create Order"}
                  </button>
                </div>
              </div>

              {msg && (
                <div
                  className={`mt-3 text-[13px] ${
                    msg.toLowerCase().includes("created")
                      ? "text-emerald-700"
                      : "text-rose-600"
                  }`}
                  role="status"
                >
                  {msg}
                </div>
              )}
            </div>

            {/* Recent Orders */}
            <div className={panel}>
              <div className="flex items-center justify-between border-b border-neutral-200 px-4 md:px-6 py-3">
                <div className={sectionTitle}>Recent Orders</div>
                <button
                  onClick={() => refetch()}
                  className={btnGhost}
                  disabled={isFetching}
                >
                  {isFetching ? "Loading…" : "Reload"}
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="px-4 md:px-6 py-8 text-neutral-600 text-[14px]">
                  No lab orders found.
                </div>
              ) : (
                <div className="divide-y divide-neutral-200">
                  {orders.map((o) => (
                    <div
                      key={o._id}
                      className="px-4 md:px-6 py-4 hover:bg-neutral-50/70"
                    >
                      <div className="flex items-start gap-3">
                        <div className="shrink-0 h-8 w-8 rounded-full bg-sky-50 text-sky-800 flex items-center justify-center text-[11px] font-semibold">
                          LAB
                        </div>
                        <div className="flex-1">
                          <div className="text-[14px] font-medium text-neutral-900">
                            {(o.tests || [])
                              .map((x) => x?.test?.name || x?.test?.code || "-")
                              .join(", ")}{" "}
                            • {o.tests?.[0]?.status || "ordered"}
                          </div>
                          <div className={meta}>
                            Encounter: {o.encounter?._id || "-"} • By:{" "}
                            {o.orderedBy?.name || "-"}
                          </div>
                          <div className={meta}>
                            {o.createdAt
                              ? new Date(o.createdAt).toLocaleString()
                              : ""}
                          </div>
                        </div>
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
