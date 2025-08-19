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
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        backgroundImage: "url('/background.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="flex w-full max-w-4xl items-stretch rounded-2xl">
        {/* Left Glass Panel - Branding and Form */}
        <div
          className="w-1/2 flex flex-col justify-center items-center px-10 py-12
          bg-white/70 backdrop-blur-xl rounded-l-2xl shadow-2xl border-r border-blue-100"
        >
          <div className="flex flex-col items-center mb-8 space-y-2">
            <img
              src="/logo.jpg"
              alt="Essence Care Logo"
              className="h-12 w-auto rounded shadow-lg"
            />
            <span className="text-4xl font-extrabold text-blue-700 font-serif tracking-tight drop-shadow-sm">
              Essence Care
            </span>
          </div>
          <form onSubmit={submit} className="space-y-6 w-full">
            <div className="text-2xl font-bold text-blue-700 text-center mb-1 tracking-tight">
              Sign In
            </div>
            <input
              className="w-full border border-blue-300 bg-white/85 rounded-xl px-4 py-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition duration-150 text-base"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
            />
            <input
              className="w-full border border-blue-300 bg-white/85 rounded-xl px-4 py-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition duration-150 text-base"
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              disabled={busy}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold uppercase rounded-xl py-3 shadow-lg transition duration-150"
            >
              {busy ? "Signing in..." : "Log In"}
            </button>
            {err && (
              <div className="text-center text-sm text-red-600 mt-2">{err}</div>
            )}
          </form>
          <div className="w-full flex justify-between items-center mt-4 text-sm">
            <Link to="/forgot" className="text-blue-600 hover:underline">
              Forgot Password?
            </Link>
            <span className="text-slate-500">
              New here?{" "}
              <Link
                to="/register"
                className="text-blue-600 font-medium hover:underline"
              >
                Create an account
              </Link>
            </span>
          </div>
        </div>
        {/* Right Glass Panel - Info and Illustration */}
        <div
          className="w-1/2 flex flex-col justify-center items-center px-8 py-12
          bg-gradient-to-br from-blue-400/60 via-blue-600/70 to-blue-500/80
          backdrop-blur-2xl rounded-r-2xl shadow-2xl"
        >
          <div className="flex flex-col items-center gap-5">
            <img
              src="/doctor.jpg"
              alt="Doctor"
              className="h-28 w-28 rounded-xl shadow-lg bg-white/60 object-cover"
            />
            <div className="bg-white/80 backdrop-blur-xl rounded-lg shadow-xl px-6 py-4 text-center">
              <div className="text-blue-700 font-bold text-lg mb-2">
                Connect with a Doctor
              </div>
              <div className="text-sm text-slate-600">
                Start by signing in to access live doctor support and hospital
                resources.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
