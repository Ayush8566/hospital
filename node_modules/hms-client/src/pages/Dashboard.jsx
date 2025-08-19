import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

function Stat({ label, value, sub }) {
  return (
    <div className="bg-white rounded-lg p-4 shadow">
      <div className="text-slate-500 text-sm">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
      {sub && <div className="text-emerald-600 text-xs mt-1">{sub}</div>}
    </div>
  );
}

export default function Home() {
  const {
    data: summary = {
      totalPatients: 0,
      todaysAppointments: 0,
      availableBeds: 0,
      monthlyRevenue: 0,
    },
  } = useQuery({
    queryKey: ["dashboard:summary"],
    queryFn: async () => {
      try {
        const res = await api.get("/dashboard/summary");
        return res.data || {};
      } catch {
        return {
          totalPatients: 0,
          todaysAppointments: 0,
          availableBeds: 0,
          monthlyRevenue: 0,
        };
      }
    },
    staleTime: 30_000,
    retry: false,
  });

  const { data: recent = [] } = useQuery({
    queryKey: ["dashboard:recent-patients"],
    queryFn: async () => {
      try {
        const res = await api.get("/dashboard/recent-patients", {
          params: { limit: 10 },
        });
        return Array.isArray(res.data) ? res.data : [];
      } catch {
        return [];
      }
    },
    staleTime: 30_000,
    retry: false,
  });

  const authed = !!localStorage.getItem("token");

  return (
    <div className="md:flex min-h-screen bg-gradient-to-br from-blue-50 to-blue-200">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 space-y-8 max-w-6xl mx-auto">
          {/* About Us Section */}
          <section className="bg-white/90 rounded-xl shadow p-8 mb-8 text-center">
            <img
              src="/logo.jpg"
              alt="Essence Care Logo"
              className="h-16 mx-auto mb-4"
            />
            <h1 className="text-4xl font-bold text-blue-700 mb-3">
              Welcome to Essence Care Hospital Management System
            </h1>
            <p className="text-lg text-slate-700 mb-2">
              Our mission is to deliver advanced healthcare solutions with
              innovation and compassion.
              <br />
              Essence Care empowers hospitals and clinics to manage everything
              from appointments to billing with robust, secure technology — for
              every patient, every provider, every day.
            </p>
          </section>

          {/* Stats as previous dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Stat
              label="Total Patients"
              value={summary.totalPatients}
              sub="+12% from last month"
            />
            <Stat
              label="Today's Appointments"
              value={summary.todaysAppointments}
              sub="live"
            />
            <Stat
              label="Available Beds"
              value={summary.availableBeds}
              sub="live"
            />
            <Stat
              label="Monthly Revenue"
              value={`₹${Number(summary.monthlyRevenue || 0).toLocaleString(
                "en-IN"
              )}`}
              sub="+8.2% from last month"
            />
          </div>

          {/* Previous dashboard widgets */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Patients */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 font-semibold">Recent Patients</div>
              <div className="divide-y">
                {recent.length === 0 ? (
                  <div className="p-4 text-slate-500">No recent patients.</div>
                ) : (
                  recent.map((p) => (
                    <div key={p._id} className="p-4">
                      <span>
                        {p.firstName || ""} {p.lastName || ""}
                      </span>
                      {p.mrn ? (
                        <span className="text-slate-500"> • MRN {p.mrn}</span>
                      ) : null}
                      <span className="text-slate-500">
                        {" "}
                        •{" "}
                        {p.createdAt
                          ? new Date(p.createdAt).toLocaleString()
                          : ""}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
            {/* Today's Appointments */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 font-semibold">Today's Appointments</div>
              <div className="divide-y">
                <div className="p-4">
                  Live count: {summary.todaysAppointments}
                </div>
                <div className="p-4 text-slate-500">
                  Connect appointment list if required.
                </div>
              </div>
            </div>
          </div>

          {/* Contact Us Section */}
          <section className="bg-white rounded-lg shadow p-6 mt-10">
            <h2 className="text-2xl font-bold text-blue-700 mb-2">
              Contact Us
            </h2>
            <div className="text-slate-700 mb-4">
              <p>
                <span className="font-semibold">Address:</span> 123 Healthway
                Ave, Main City, Country 12345
              </p>
              <p>
                <span className="font-semibold">Phone:</span> +91 8888 888 888
              </p>
              <p>
                <span className="font-semibold">Email:</span>{" "}
                <a
                  href="mailto:info@essencecare.com"
                  className="text-blue-700 hover:underline"
                >
                  info@essencecare.com
                </a>
              </p>
              <p>
                <span className="font-semibold">Support:</span>{" "}
                <a
                  href="mailto:support@essencecare.com"
                  className="text-blue-700 hover:underline"
                >
                  support@essencecare.com
                </a>
              </p>
            </div>
            <div>
              <a
                href="/login"
                className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 mr-2"
              >
                Login
              </a>
              <a
                href="/register"
                className="inline-block px-4 py-2 border border-blue-600 text-blue-700 rounded hover:bg-blue-50"
              >
                Signup
              </a>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
