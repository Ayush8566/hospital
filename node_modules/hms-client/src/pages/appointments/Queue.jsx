import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

function QueueRow({ appt, onMove, onAction, onNameChange }) {
  return (
    <div className="p-3 flex items-center justify-between hover:bg-slate-50 rounded-md transition">
      <div className="flex items-center gap-3 min-w-[250px]">
        <div className="w-10 text-center font-semibold">
          {appt.queueNumber ?? "-"}
        </div>
        <div className="flex flex-col min-w-0">
          {/* Editable name if status completed */}
          {appt.status === "completed" ? (
            <input
              type="text"
              value={`${appt.patient?.firstName || ""} ${
                appt.patient?.lastName || ""
              }`.trim()}
              onChange={(e) => onNameChange(appt._id, e.target.value)}
              className="border rounded px-2 py-1 text-blue-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400"
              spellCheck={false}
            />
          ) : (
            <div className="font-medium truncate">
              {appt.patient?.firstName} {appt.patient?.lastName}
            </div>
          )}
          <div className="text-slate-500 text-sm truncate">
            {appt.department || "-"} •{" "}
            {appt.start
              ? new Date(appt.start).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "-"}
          </div>
          <div className="text-xs mt-1">
            <span
              className={`px-2 py-0.5 rounded select-none ${
                appt.status === "checkedin"
                  ? "bg-emerald-100 text-emerald-700"
                  : appt.status === "scheduled"
                  ? "bg-blue-100 text-blue-700"
                  : appt.status === "completed"
                  ? "bg-slate-100 text-slate-700"
                  : "bg-rose-100 text-rose-700"
              }`}
            >
              {appt.status}
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 min-w-[180px] justify-end">
        <button
          onClick={() => onMove(appt._id, "up")}
          className="px-3 py-1 text-xs border rounded hover:bg-slate-100 transition"
          title="Move up"
        >
          ↑
        </button>
        <button
          onClick={() => onMove(appt._id, "down")}
          className="px-3 py-1 text-xs border rounded hover:bg-slate-100 transition"
          title="Move down"
        >
          ↓
        </button>
        <div className="w-px h-6 bg-slate-200 mx-2" />
        {appt.status !== "checkedin" && appt.status !== "completed" && (
          <button
            onClick={() => onAction(appt._id, "checkedin")}
            className="px-3 py-1 text-xs bg-emerald-600 text-white rounded hover:bg-emerald-700 transition"
          >
            Check-in
          </button>
        )}
        {appt.status !== "completed" && (
          <button
            onClick={() => onAction(appt._id, "completed")}
            className="px-3 py-1 text-xs bg-slate-800 text-white rounded hover:bg-slate-900 transition"
          >
            Complete
          </button>
        )}
        {appt.status !== "cancelled" && (
          <button
            onClick={() => onAction(appt._id, "cancelled")}
            className="px-3 py-1 text-xs bg-rose-600 text-white rounded hover:bg-rose-700 transition"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

export default function Queue() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("active"); // active => scheduled + checkedin
  const [localOrder, setLocalOrder] = useState({}); // { apptId: queueNumber }
  const [nameEdits, setNameEdits] = useState({}); // { apptId: newName }

  // Build date range for “today”
  const todayRange = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }, []);

  // Load appointments for today
  const { data, isLoading, error } = useQuery({
    queryKey: ["appts:queue", todayRange.start.toISOString()],
    queryFn: async () => {
      const res = await api.get("/appointments", {
        params: {
          from: todayRange.start.toISOString(),
          to: todayRange.end.toISOString(),
        },
      });
      return res.data; // array
    },
    staleTime: 10_000,
    retry: false,
  });

  // Mutations to update status on server
  const statusMut = useMutation({
    mutationFn: ({ id, status }) =>
      api.patch(`/appointments/${id}/status`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appts:queue"] }),
  });

  // Mutation to update patient name on completed appointment
  const nameMut = useMutation({
    mutationFn: ({ id, fullName }) =>
      api.patch(`/appointments/${id}/patient-name`, { fullName }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appts:queue"] });
      setNameEdits((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    },
    onError: () => alert("Failed to update patient name."),
  });

  const onAction = (id, status) => statusMut.mutate({ id, status });

  const onMove = (id, dir) => {
    const items = (data || [])
      .map((a) => ({
        ...a,
        q: localOrder[a._id] ?? a.queueNumber ?? 9999,
      }))
      .sort((a, b) => (a.q ?? 9999) - (b.q ?? 9999));

    const idx = items.findIndex((x) => x._id === id);
    if (idx === -1) return;

    const swapIdx = dir === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= items.length) return;

    const a = items[idx];
    const b = items[swapIdx];

    const newOrder = { ...localOrder };
    const aQ = localOrder[a._id] ?? a.queueNumber ?? idx + 1;
    const bQ = localOrder[b._id] ?? b.queueNumber ?? swapIdx + 1;
    newOrder[a._id] = bQ;
    newOrder[b._id] = aQ;
    setLocalOrder(newOrder);
  };

  // Handle patient name change input
  const onNameChange = (id, value) => {
    setNameEdits((prev) => ({ ...prev, [id]: value }));
  };

  // Submit updated patient name when user leaves input (blur) or presses Enter
  const onNameSubmit = (id) => {
    const newName = nameEdits[id];
    if (newName && newName.trim()) {
      nameMut.mutate({ id, fullName: newName.trim() });
    }
  };

  const visible = useMemo(() => {
    let items = (data || []).slice();

    if (statusFilter === "active") {
      items = items.filter(
        (a) => a.status === "scheduled" || a.status === "checkedin"
      );
    } else if (statusFilter === "checkedin") {
      items = items.filter((a) => a.status === "checkedin");
    } else if (statusFilter === "completed") {
      items = items.filter((a) => a.status === "completed");
    } else if (statusFilter === "cancelled") {
      items = items.filter((a) => a.status === "cancelled");
    }

    items = items
      .map((a) => ({
        ...a,
        q: localOrder[a._id] ?? a.queueNumber ?? 9999,
      }))
      .sort((a, b) => (a.q ?? 9999) - (b.q ?? 9999));

    return items;
  }, [data, statusFilter, localOrder]);

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 space-y-3 max-w-4xl mx-auto">
          <div className="bg-white rounded shadow p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="font-semibold text-lg">Queue Management</div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-slate-600">Filter:</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border rounded p-2"
              >
                <option value="active">Active (Scheduled + Check-in)</option>
                <option value="checkedin">Checked-in</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="all">All</option>
              </select>
              <button
                onClick={() => setLocalOrder({})}
                className="px-3 py-2 text-sm border rounded"
                title="Reset order to server queue"
              >
                Reset Order
              </button>
            </div>
          </div>
          <div className="bg-white rounded shadow divide-y max-h-[60vh] overflow-auto">
            {isLoading && <div className="p-4 text-slate-500">Loading...</div>}
            {error && (
              <div className="p-4 text-rose-600">Failed to load queue.</div>
            )}
            {visible.map((appt) => (
              <QueueRow
                key={appt._id}
                appt={{
                  ...appt,
                  patient: {
                    ...appt.patient,
                    firstName:
                      nameEdits[appt._id] !== undefined
                        ? nameEdits[appt._id].split(" ").slice(0, 1).join(" ")
                        : appt.patient?.firstName,
                    lastName:
                      nameEdits[appt._id] !== undefined
                        ? nameEdits[appt._id].split(" ").slice(1).join(" ")
                        : appt.patient?.lastName,
                  },
                }}
                onMove={onMove}
                onAction={onAction}
                onNameChange={onNameChange}
                onNameSubmit={() => onNameSubmit(appt._id)}
              />
            ))}
            {visible.length === 0 && !isLoading && !error && (
              <div className="p-4 text-slate-500">No appointments found.</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
