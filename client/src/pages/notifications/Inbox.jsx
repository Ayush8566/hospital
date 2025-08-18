// client/src/pages/notifications/Inbox.jsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

function Pill({ text, color = "bg-slate-100 text-slate-700" }) {
  return <span className={`text-xs px-2 py-1 rounded ${color}`}>{text}</span>;
}

export default function Inbox() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState(""); // "", "unread", "read"
  const [channel, setChannel] = useState(""); // "", "inbox", "sms", "email"

  const {
    data = { items: [], total: 0 },
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["inbox", filter, channel],
    queryFn: async () => {
      try {
        const params = {};
        if (filter) params.read = filter === "read" ? true : false;
        if (channel) params.channel = channel;
        const res = await api.get("/notifications", { params });
        return res.data || { items: [], total: 0 };
      } catch {
        return { items: [], total: 0 };
      }
    },
    staleTime: 10_000,
    retry: false,
  });

  const markRead = useMutation({
    mutationFn: ({ id, read }) =>
      api.patch(`/notifications/${id}/read`, { read }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["inbox"] }),
  });

  const remove = useMutation({
    mutationFn: (id) => api.delete(`/notifications/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["inbox"] }),
  });

  const sendTest = useMutation({
    mutationFn: (payload) => api.post("/notifications", payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["inbox"] });
      alert("Test notification sent");
    },
    onError: (e) => alert(e?.response?.data?.message || "Not allowed"),
  });

  const items = data.items || [];

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 space-y-4 max-w-4xl">
          <div className="flex items-center justify-between">
            <div className="text-xl font-semibold">Inbox</div>
            <div className="flex gap-2">
              <select
                className="border rounded p-2 text-sm"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">All</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
              </select>
              <select
                className="border rounded p-2 text-sm"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
              >
                <option value="">All channels</option>
                <option value="inbox">Inbox</option>
                <option value="sms">SMS</option>
                <option value="email">Email</option>
              </select>
              <button
                className="px-3 py-2 border rounded"
                onClick={() => refetch()}
                disabled={isFetching}
              >
                {isFetching ? "Loading..." : "Reload"}
              </button>
            </div>
          </div>

          <div className="bg-white rounded shadow p-3 flex gap-2 items-center">
            <button
              className="px-3 py-2 bg-blue-600 text-white rounded"
              onClick={() =>
                sendTest.mutate({
                  title: "System notice",
                  body: "This is a test notification.",
                  channel: "inbox",
                  // omit `to` for broadcast, or set to a specific user id
                })
              }
            >
              Send Test
            </button>
            <span className="text-xs text-slate-500">
              Requires permission (e.g., admin/reception) on the server.
            </span>
          </div>

          <div className="bg-white rounded shadow">
            {items.length === 0 ? (
              <div className="p-4 text-slate-500">No notifications.</div>
            ) : (
              <div className="divide-y">
                {items.map((n) => (
                  <div
                    key={n._id}
                    className="p-4 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="font-semibold">{n.title}</div>
                        {n.channel && <Pill text={n.channel} />}
                        {!n.read && (
                          <Pill
                            text="unread"
                            color="bg-blue-100 text-blue-700"
                          />
                        )}
                      </div>
                      <div className="text-sm text-slate-700">{n.body}</div>
                      <div className="text-xs text-slate-400">
                        {n.createdAt
                          ? new Date(n.createdAt).toLocaleString()
                          : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {n.read ? (
                        <button
                          className="px-2 py-1 text-xs border rounded"
                          onClick={() =>
                            markRead.mutate({ id: n._id, read: false })
                          }
                        >
                          Mark unread
                        </button>
                      ) : (
                        <button
                          className="px-2 py-1 text-xs border rounded"
                          onClick={() =>
                            markRead.mutate({ id: n._id, read: true })
                          }
                        >
                          Mark read
                        </button>
                      )}
                      <button
                        className="px-2 py-1 text-xs border rounded text-rose-700"
                        onClick={() => remove.mutate(n._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
