import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../../lib/api";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("admin@hms.local");
  const [password, setPassword] = useState("Passw0rd!");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      setBusy(true);
      const { data } = await api.post("/auth/login", { email, password });
      if (data?.token) localStorage.setItem("token", data.token);
      nav("/");
    } catch (e) {
      setErr(e?.response?.data?.message || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-slate-50">
      <form
        onSubmit={submit}
        className="bg-white p-6 rounded-lg shadow w-[380px] space-y-3"
      >
        <div className="text-2xl font-semibold text-center">Sign in</div>

        {err && <div className="text-sm text-rose-600">{err}</div>}

        <input
          className="w-full border rounded p-2"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="w-full border rounded p-2"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          disabled={busy}
          className="w-full bg-blue-600 text-white rounded p-2"
        >
          {busy ? "Signing in..." : "Login"}
        </button>

        <div className="text-center text-sm text-slate-600">
          New here?{" "}
          <Link to="/register" className="text-blue-600">
            Create an account
          </Link>
        </div>
      </form>
    </div>
  );
}
