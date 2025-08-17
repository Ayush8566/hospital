import { useState } from "react";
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

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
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
          <input
            className="border p-2 w-full rounded"
            placeholder="Patient ID"
            value={form.patient}
            onChange={(e) => setForm({ ...form, patient: e.target.value })}
          />
          <input
            className="border p-2 w-full rounded"
            placeholder="Doctor User ID"
            value={form.doctor}
            onChange={(e) => setForm({ ...form, doctor: e.target.value })}
          />
          <input
            className="border p-2 w-full rounded"
            placeholder="Department"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
          />
          <input
            className="border p-2 w-full rounded"
            placeholder="Reason"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          />
          <input
            className="border p-2 w-full rounded"
            type="datetime-local"
            value={form.start}
            onChange={(e) => setForm({ ...form, start: e.target.value })}
          />
          <input
            className="border p-2 w-full rounded"
            type="datetime-local"
            value={form.end}
            onChange={(e) => setForm({ ...form, end: e.target.value })}
          />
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
