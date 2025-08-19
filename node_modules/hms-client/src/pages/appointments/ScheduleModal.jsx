// client/src/components/appointments/ScheduleModal.jsx
import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";

export default function ScheduleModal({ open, onClose }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    patient: "",
    doctor: "",
    department: "",
    reason: "",
    start: "",
    end: "",
  });
  const [patientSearch, setPatientSearch] = useState("");
  const [docQuery, setDocQuery] = useState("");
  const [docPage, setDocPage] = useState(1);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const {
    data: patients = [],
    refetch: refetchPatients,
    isFetching: loadingPatients,
  } = useQuery({
    queryKey: ["patients:pick", patientSearch],
    queryFn: async () => {
      const res = await api.get("/patients", {
        params: { q: patientSearch, limit: 50 },
      });
      const data = res.data;
      return Array.isArray(data) ? data : data?.items || [];
    },
    enabled: false,
    staleTime: 30_000,
    retry: false,
  });

  const { data: doctorsData, isLoading: loadingDocs } = useQuery({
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
  const doctors = Array.isArray(doctorsData)
    ? doctorsData
    : doctorsData?.items ?? [];

  useEffect(() => {
    if (open) refetchPatients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open && !form.doctor && doctors.length > 0) {
      setForm((f) => ({ ...f, doctor: doctors[0]._id }));
    }
  }, [open, doctors, form.doctor]);

  const selectedPatientLabel = useMemo(() => {
    const p = patients.find((x) => x._id === form.patient);
    if (!p) return "";
    const name = [p.firstName, p.lastName].filter(Boolean).join(" ");
    return `${name} • MRN ${p.mrn || "-"}`;
  }, [patients, form.patient]);

  const createMut = useMutation({
    mutationFn: async (payload) => api.post("/appointments", payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["appointments:list"] });
      setMsg("Appointment created");
      setTimeout(() => {
        setMsg("");
        onClose?.();
      }, 800);
    },
    onError: (e) => setMsg(e?.response?.data?.message || "Create failed"),
  });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");

    if (!form.patient) {
      setBusy(false);
      return setMsg("Please select a patient.");
    }
    if (!form.doctor) {
      setBusy(false);
      return setMsg("Please select a doctor.");
    }
    if (!form.start || !form.end) {
      setBusy(false);
      return setMsg("Please pick start and end time.");
    }

    try {
      await createMut.mutateAsync(form);
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
      <div className="bg-white w-full max-w-2xl rounded-lg shadow-lg">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="font-semibold">Schedule Appointment</div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <form onSubmit={submit} className="p-4 space-y-3">
          {msg && (
            <div
              className={`text-sm ${
                msg.includes("created") ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {msg}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm text-slate-600">Patient</label>
            <div className="flex gap-2">
              <input
                className="border p-2 rounded flex-1"
                placeholder="Search by name or MRN"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    refetchPatients();
                  }
                }}
              />
              <button
                type="button"
                onClick={() => refetchPatients()}
                className="px-3 py-2 border rounded"
                disabled={loadingPatients}
              >
                {loadingPatients ? "Searching..." : "Search"}
              </button>
            </div>
            <select
              className="border p-2 w-full rounded"
              value={form.patient}
              onChange={(e) => setForm({ ...form, patient: e.target.value })}
            >
              <option value="">Select patient</option>
              {patients.map((p) => {
                const name = [p.firstName, p.lastName]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <option key={p._id} value={p._id}>
                    {name} • MRN {p.mrn || "-"}
                  </option>
                );
              })}
            </select>
            {form.patient && (
              <div className="text-xs text-slate-500">
                Selected: {selectedPatientLabel}
              </div>
            )}
          </div>

          <div className="grid gap-2 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm text-slate-600">Search Doctor</label>
              <input
                className="border p-2 w-full rounded"
                placeholder="Type name or department"
                value={docQuery}
                onChange={(e) => {
                  setDocQuery(e.target.value);
                  setDocPage(1);
                }}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-slate-600">Doctor</label>
              <select
                className="border p-2 w-full rounded"
                value={form.doctor}
                onChange={(e) => setForm({ ...form, doctor: e.target.value })}
                disabled={loadingDocs}
              >
                <option value="">
                  {loadingDocs ? "Loading..." : "Select doctor"}
                </option>
                {(Array.isArray(doctors) ? doctors : []).map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name} {d.department ? `• ${d.department}` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-2 md:grid-cols-2">
            <input
              className="border p-2 rounded"
              placeholder="Department (optional)"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            />
            <input
              className="border p-2 rounded"
              placeholder="Reason"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
          </div>

          <div className="grid gap-2 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm text-slate-600">Start</label>
              <input
                className="border p-2 w-full rounded"
                type="datetime-local"
                value={form.start}
                onChange={(e) => setForm({ ...form, start: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-slate-600">End</label>
              <input
                className="border p-2 w-full rounded"
                type="datetime-local"
                value={form.end}
                onChange={(e) => setForm({ ...form, end: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 border rounded"
            >
              Cancel
            </button>
            <button
              disabled={busy}
              className="px-3 py-2 bg-blue-600 text-white rounded"
            >
              {busy ? "Saving..." : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
