// client/src/pages/reports/Analytics.jsx
import { useQuery } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";
import { useMemo } from "react";

function Card({ label, value, sub }) {
  return (
    <div className="bg-white rounded p-4 shadow">
      <div className="text-slate-500 text-sm">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
      {sub ? <div className="text-emerald-600 text-xs mt-1">{sub}</div> : null}
    </div>
  );
}

// Tiny inline line chart using SVG so no extra deps are needed
function MiniLine({ series = [], color = "#2563eb", height = 80 }) {
  const { points, min, max } = useMemo(() => {
    const values = series.map((s) => Number(s.value || 0));
    const min = Math.min(...values, 0);
    const max = Math.max(...values, 1);
    const w = Math.max(series.length - 1, 1);
    const pts = series.map((s, i) => {
      const x = (i / w) * 300;
      const y =
        height - ((Number(s.value || 0) - min) / (max - min || 1)) * height;
      return `${x},${y}`;
    });
    return { points: pts.join(" "), min, max };
  }, [series, height]);

  return (
    <svg viewBox={`0 0 300 ${height}`} className="w-full h-20">
      <polyline fill="none" stroke={color} strokeWidth="2" points={points} />
    </svg>
  );
}

export default function Analytics() {
  const {
    data: summary = {
      totalPatients: 0,
      appointmentsToday: 0,
      availableBeds: 0,
      monthlyRevenue: 0,
    },
  } = useQuery({
    queryKey: ["analytics:summary"],
    queryFn: async () => {
      try {
        const res = await api.get("/analytics/summary");
        return res.data || {};
      } catch {
        return {
          totalPatients: 0,
          appointmentsToday: 0,
          availableBeds: 0,
          monthlyRevenue: 0,
        };
      }
    },
    staleTime: 30_000,
    retry: false,
  });

  const {
    data: trends = { patientsSeries: [], apptSeries: [], revenueSeries: [] },
  } = useQuery({
    queryKey: ["analytics:trends"],
    queryFn: async () => {
      try {
        const res = await api.get("/analytics/trends", { params: { days: 7 } });
        return res.data || {};
      } catch {
        return { patientsSeries: [], apptSeries: [], revenueSeries: [] };
      }
    },
    staleTime: 30_000,
    retry: false,
  });

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card label="Total Patients" value={summary.totalPatients} />
            <Card
              label="Today's Appointments"
              value={summary.appointmentsToday}
            />
            <Card label="Available Beds" value={summary.availableBeds} />
            <Card
              label="Monthly Revenue"
              value={`₹${Number(summary.monthlyRevenue || 0).toFixed(2)}`}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-white rounded shadow p-4">
              <div className="font-semibold mb-2">New Patients (7d)</div>
              <MiniLine series={trends.patientsSeries || []} color="#16a34a" />
              <div className="text-xs text-slate-500 mt-1">
                {trends.patientsSeries?.map((p) => p.value).join(", ") || "0"}
              </div>
            </div>

            <div className="bg-white rounded shadow p-4">
              <div className="font-semibold mb-2">Appointments (7d)</div>
              <MiniLine series={trends.apptSeries || []} color="#2563eb" />
              <div className="text-xs text-slate-500 mt-1">
                {trends.apptSeries?.map((p) => p.value).join(", ") || "0"}
              </div>
            </div>

            <div className="bg-white rounded shadow p-4">
              <div className="font-semibold mb-2">Revenue (7d)</div>
              <MiniLine series={trends.revenueSeries || []} color="#9333ea" />
              <div className="text-xs text-slate-500 mt-1">
                {trends.revenueSeries
                  ?.map((p) => Number(p.value || 0).toFixed(0))
                  .join(", ") || "0"}
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400">
            Data refreshes every 30s or when Reload is clicked in the browser.
          </div>
        </div>
      </main>
    </div>
  );
}
