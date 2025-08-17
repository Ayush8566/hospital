import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function RadiologyOrders() {
  const [encounter, setEncounter] = useState("");
  const qc = useQueryClient();
  const { data: catalog } = useQuery(
    ["rad:catalog"],
    async () => (await api.get("/radiology/catalog")).data
  );
  const { data: orders } = useQuery(
    ["rad:orders", encounter],
    async () =>
      (await api.get("/radiology/orders", { params: { encounter } })).data
  );

  const create = useMutation({
    mutationFn: (payload) => api.post("/radiology/orders", payload),
    onSuccess: () => qc.invalidateQueries(["rad:orders", encounter]),
  });

  const [selected, setSelected] = useState([]);
  const [orderedBy, setOrderedBy] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!encounter || selected.length === 0) return;
    create.mutate({ encounter, studies: selected, orderedBy, scheduledAt });
  };

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 grid md:grid-cols-2 gap-4">
          <form
            onSubmit={submit}
            className="bg-white rounded shadow p-4 space-y-3"
          >
            <div className="font-semibold">New Radiology Order</div>
            <input
              value={encounter}
              onChange={(e) => setEncounter(e.target.value)}
              placeholder="Encounter ID"
              className="border rounded p-2 w-full"
            />
            <input
              value={orderedBy}
              onChange={(e) => setOrderedBy(e.target.value)}
              placeholder="Doctor User ID"
              className="border rounded p-2 w-full"
            />
            <input
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              placeholder="Schedule (ISO)"
              className="border rounded p-2 w-full"
            />
            <div className="max-h-48 overflow-auto border rounded">
              {(catalog || []).map((t) => (
                <label key={t._id} className="flex items-center gap-2 p-2">
                  <input
                    type="checkbox"
                    checked={selected.includes(t._id)}
                    onChange={(e) =>
                      setSelected((s) =>
                        e.target.checked
                          ? [...s, t._id]
                          : s.filter((x) => x !== t._id)
                      )
                    }
                  />
                  <span>
                    {t.name} (${t.price})
                  </span>
                </label>
              ))}
            </div>
            <button className="px-3 py-2 bg-blue-600 text-white rounded">
              Place Order
            </button>
          </form>

          <div className="bg-white rounded shadow p-4">
            <div className="font-semibold mb-2">Orders</div>
            <div className="divide-y">
              {(orders || []).map((o) => (
                <div key={o._id} className="p-3">
                  <div className="text-sm text-slate-500">{o._id}</div>
                  {(o.studies || []).map((t, i) => (
                    <div key={i} className="text-sm">
                      • {t.study?.name} — {t.status}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
