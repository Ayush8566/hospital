// client/src/pages/appointments/New.jsx
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function NewAppointment() {
  const [form, setForm] = useState({
    patient: "",
    doctor: "",
    department: "",
    reason: "",
    start: "",
    end: "",
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [patientSearch, setPatientSearch] = useState("");

  // Doctors: normalize response to an array in all cases
  const { data: doctorsData, isLoading: loadingDocs } = useQuery({
    queryKey: ["users", "doctors"],
    queryFn: async () => {
      try {
        const res = await api.get("/users/doctors");
        // May be an array OR an object with items
        return res.data ?? [];
      } catch {
        return [];
      }
    },
    staleTime: 30_000,
    retry: false,
  });

  // Use array directly if it's an array; otherwise use .items (paginated)
  const doctors = Array.isArray(doctorsData)
    ? doctorsData
    : doctorsData?.items ?? [];

  // Patients list (searchable)
  const {
    data: patients = [],
    isLoading: loadingPatients,
    refetch: refetchPatients,
  } = useQuery({
    queryKey: ["patients", patientSearch],
    queryFn: async () => {
      try {
        const res = await api.get("/patients", {
          params: { q: patientSearch, limit: 50 },
        });
        const data = res.data;
        return Array.isArray(data) ? data : data?.items || [];
      } catch {
        return [];
      }
    },
    enabled: false, // call manually on search
    staleTime: 30_000,
    retry: false,
  });

  useEffect(() => {
    // initial patients load
    refetchPatients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Optional: auto-select first doctor if none chosen and list present
  useEffect(() => {
    if (!form.doctor && doctors.length > 0) {
      setForm((f) => ({ ...f, doctor: doctors[0]._id }));
    }
  }, [doctors, form.doctor]);

  const selectedPatientLabel = useMemo(() => {
    const p = patients.find((x) => x._id === form.patient);
    if (!p) return "";
    const fullName = [p.firstName, p.lastName].filter(Boolean).join(" ");
    return `${fullName} • MRN ${p.mrn || "-"}`;
  }, [patients, form.patient]);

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
      await api.post("/appointments", form);
      setMsg("Appointment created");
      setForm({
        patient: "",
        doctor: "",
        department: "",
        reason: "",
        start: "",
        end: "",
      });
      setPatientSearch("");
    } catch (err) {
      setMsg(err?.response?.data?.message || err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <form onSubmit={submit} className="p-4 max-w-xl space-y-3">
          <div className="text-xl font-semibold">Schedule Appointment</div>

          {msg && (
            <div
              className={`text-sm ${
                msg.includes("created") ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {msg}
            </div>
          )}

          {/* Patient picker */}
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
                const fullName = [p.firstName, p.lastName]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <option key={p._id} value={p._id}>
                    {fullName} • MRN {p.mrn || "-"}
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

          {/* Doctor dropdown */}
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
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} {d.department ? `• ${d.department}` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Department (optional) */}
          <input
            className="border p-2 w-full rounded"
            placeholder="Department (optional)"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
          />

          {/* Reason */}
          <input
            className="border p-2 w-full rounded"
            placeholder="Reason"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          />

          {/* Start / End */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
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

          <button
            disabled={busy}
            className="px-3 py-2 bg-blue-600 text-white rounded"
          >
            {busy ? "Saving..." : "Create"}
          </button>
        </form>
      </main>
    </div>
  );
}
