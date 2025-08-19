import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../../lib/api";

export default function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    role: "user",
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (!form.name.trim()) return setMsg("Name is required.");
    if (!form.email.trim()) return setMsg("Email is required.");
    if (form.password.length < 6)
      return setMsg("Password must be at least 6 characters.");
    if (form.password !== form.confirm)
      return setMsg("Passwords do not match.");

    try {
      setBusy(true);
      await api.post("/auth/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      setMsg("Account created. Redirecting to sign in...");
      setTimeout(() => nav("/login"), 900);
    } catch (err) {
      setMsg(err?.response?.data?.message || "Registration failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-100 via-blue-300 to-blue-500">
      <form
        onSubmit={submit}
        className="bg-white p-8 rounded-lg shadow-2xl max-w-md w-full space-y-6"
      >
        <div className="text-3xl font-semibold text-center text-blue-700">
          Create Account
        </div>

        {msg && (
          <div
            className={`text-sm ${
              msg.includes("created") ? "text-emerald-700" : "text-rose-600"
            } text-center`}
          >
            {msg}
          </div>
        )}

        <div className="space-y-1">
          <label className="text-sm text-slate-600 font-medium">
            Full Name
          </label>
          <input
            className="w-full border border-blue-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Jane Doe"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm text-slate-600 font-medium">Email</label>
          <input
            type="email"
            className="w-full border border-blue-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="jane@hospital.local"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm text-slate-600 font-medium">
              Password
            </label>
            <input
              type="password"
              className="w-full border border-blue-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm text-slate-600 font-medium">
              Confirm Password
            </label>
            <input
              type="password"
              className="w-full border border-blue-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="••••••••"
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm text-slate-600 font-medium">Role</label>
          <select
            className="w-full border border-blue-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="user">User</option>
            <option value="reception">Reception</option>
            <option value="doctor">Doctor</option>
            <option value="nurse">Nurse</option>
            <option value="billing">Billing</option>
            <option value="pharmacy">Pharmacy</option>
            <option value="lab">Lab</option>
            <option value="radiology">Radiology</option>
            <option value="ot">OT</option>
            <option value="insurance">Insurance</option>
            <option value="admin">Admin</option>
          </select>
          <div className="text-xs text-slate-500 mt-1">
            The backend enforces final permissions; this selection is a request.
          </div>
        </div>

        <button
          disabled={busy}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg p-3 font-semibold"
        >
          {busy ? "Creating..." : "Sign up"}
        </button>

        <div className="text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 hover:underline">
            Sign in
          </Link>
        </div>
      </form>
    </div>
  );
}
