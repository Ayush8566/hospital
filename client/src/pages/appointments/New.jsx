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

  const { data: doctorsData, isLoading: loadingDocs } = useQuery({
    queryKey: ["users", "doctors"],
    queryFn: async () => {
      try {
        const res = await api.get("/users/doctors");
        return res.data ?? [];
      } catch {
        return [];
      }
    },
    staleTime: 30000,
    retry: false,
  });

  const doctors = Array.isArray(doctorsData)
    ? doctorsData
    : doctorsData?.items ?? [];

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
    enabled: false,
    staleTime: 30000,
    retry: false,
  });

  useEffect(() => {
    refetchPatients();
  }, []);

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
    <div className="md:flex min-h-screen bg-gradient-to-br from-blue-50 to-blue-200">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <form
          onSubmit={submit}
          className="p-6 max-w-xl mx-auto bg-white/90 backdrop-blur rounded-xl shadow-xl space-y-5"
        >
          <div className="text-3xl font-bold text-blue-700 text-center">
            Schedule Appointment
          </div>

          {msg && (
            <div
              className={`text-sm text-center ${
                msg.includes("created") ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {msg}
            </div>
          )}

          {/* Patient Picker */}
          <div className="space-y-2">
            <label className="text-sm text-slate-600 font-medium">
              Patient
            </label>
            <div className="flex gap-2">
              <input
                className="border border-blue-300 rounded-lg p-3 flex-1 focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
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
                disabled={loadingPatients}
                className="px-4 py-2 border border-blue-400 rounded-lg text-blue-700 font-medium hover:bg-blue-50 transition"
              >
                {loadingPatients ? "Searching..." : "Search"}
              </button>
            </div>

            <select
              className="border border-blue-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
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
              <div className="text-xs text-slate-500 mt-1">
                Selected: {selectedPatientLabel}
              </div>
            )}
          </div>

          {/* Doctor Selector */}
          <div className="space-y-1">
            <label className="text-sm text-slate-600 font-medium">Doctor</label>
            <select
              className="border border-blue-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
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

          {/* Department Selector with full hospital departments */}
          <div className="space-y-1">
            <label className="text-sm text-slate-600 font-medium">
              Department
            </label>
            <select
              className="border border-blue-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            >
              <option value="">Select Department</option>
              <option value="general-medicine">General Medicine</option>
              <option value="cardiology">Cardiology</option>
              <option value="neurology">Neurology</option>
              <option value="orthopedics">Orthopedics</option>
              <option value="pediatrics">Pediatrics</option>
              <option value="obstetrics-gynecology">
                Obstetrics & Gynecology
              </option>
              <option value="dermatology">Dermatology</option>
              <option value="psychiatry">Psychiatry</option>
              <option value="radiology">Radiology</option>
              <option value="emergency-medicine">Emergency Medicine</option>
              <option value="anesthesiology">Anesthesiology</option>
              <option value="general-surgery">Surgery (General Surgery)</option>
              <option value="urology">Urology</option>
              <option value="nephrology">Nephrology</option>
              <option value="gastroenterology">Gastroenterology</option>
              <option value="pulmonology">Pulmonology</option>
              <option value="endocrinology">Endocrinology</option>
              <option value="rheumatology">Rheumatology</option>
              <option value="oncology">Oncology</option>
              <option value="hematology">Hematology</option>
              <option value="ophthalmology">Ophthalmology</option>
              <option value="ent">Otorhinolaryngology (ENT)</option>
              <option value="dentistry">Dentistry/Oral Surgery</option>
              <option value="pathology">Pathology</option>
              <option value="physical-therapy">
                Physical Therapy / Rehabilitation
              </option>
              <option value="icu">Intensive Care Unit (ICU)</option>
              <option value="neonatology">Neonatology</option>
              <option value="nuclear-medicine">Nuclear Medicine</option>
              <option value="plastic-surgery">Plastic Surgery</option>
              <option value="bariatric-surgery">Bariatric Surgery</option>
              <option value="sleep-medicine">Sleep Medicine</option>
              <option value="allergy-immunology">Allergy & Immunology</option>
              <option value="emergency-room">Emergency Room (ER)/Trauma</option>
              <option value="infectious-disease">Infectious Disease</option>
              <option value="occupational-therapy">Occupational Therapy</option>
              <option value="pain-management">Pain Management</option>
              <option value="pharmacy">Pharmacy</option>
              <option value="laboratory">Laboratory</option>
              <option value="cardiac-surgery">Cardiac Surgery</option>
              <option value="dialysis">Dialysis</option>
              <option value="vascular-surgery">Vascular Surgery</option>
              <option value="nutrition-dietetics">
                Nutrition and Dietetics
              </option>
              <option value="speech-therapy">Speech Therapy</option>
            </select>
          </div>

          {/* Reason */}
          <input
            className="border border-blue-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
            placeholder="Reason"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          />

          {/* Start and End DateTime */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm text-slate-600 font-medium">
                Start
              </label>
              <input
                className="border border-blue-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
                type="datetime-local"
                value={form.start}
                onChange={(e) => setForm({ ...form, start: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-slate-600 font-medium">End</label>
              <input
                className="border border-blue-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
                type="datetime-local"
                value={form.end}
                onChange={(e) => setForm({ ...form, end: e.target.value })}
              />
            </div>
          </div>

          <button
            disabled={busy}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 font-semibold shadow-lg transition"
          >
            {busy ? "Saving..." : "Create"}
          </button>
        </form>
      </main>
    </div>
  );
}
