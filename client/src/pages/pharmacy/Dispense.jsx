// client/src/pages/pharmacy/Dispense.jsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function Dispense() {
  const qc = useQueryClient();
  const [encounter, setEncounter] = useState("");
  const [searchSku, setSearchSku] = useState("");
  const [dispenseQty, setDispenseQty] = useState(1);

  // Inventory for quick dispense
  const { data: items = [] } = useQuery({
    queryKey: ["pharm:items"],
    queryFn: async () => {
      try {
        const res = await api.get("/pharmacy/items");
        return res.data || [];
      } catch {
        return [];
      }
    },
    staleTime: 10_000,
    retry: false,
  });

  // Prescriptions for encounter
  const {
    data: rx = [],
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["pharm:rx", encounter],
    queryFn: async () => {
      if (!encounter) return [];
      try {
        const res = await api.get("/pharmacy/prescriptions", {
          params: { encounter },
        });
        return res.data || [];
      } catch {
        return [];
      }
    },
    enabled: !!encounter,
    staleTime: 10_000,
    retry: false,
  });

  const move = useMutation({
    mutationFn: (payload) => api.post("/pharmacy/stock", payload),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["pharm:items"] }),
        qc.invalidateQueries({ queryKey: ["pharm:rx"] }),
      ]);
      alert("Dispensed");
    },
    onError: (e) => alert(e?.response?.data?.message || "Action failed"),
  });

  const quickDispense = (itemId) => {
    if (dispenseQty <= 0) return alert("Qty must be > 0");
    move.mutate({
      item: itemId,
      type: "out",
      qty: Number(dispenseQty),
      ref: "dispense",
    });
  };

  const filtered = searchSku
    ? items.filter(
        (i) =>
          (i.sku || "").toLowerCase().includes(searchSku.toLowerCase()) ||
          (i.name || "").toLowerCase().includes(searchSku.toLowerCase())
      )
    : items;

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 space-y-6">
          <div className="text-xl font-semibold">Dispense</div>

          <div className="bg-white p-4 rounded shadow space-y-3">
            <div className="font-semibold">Find Prescriptions</div>
            <div className="flex gap-2">
              <input
                className="border rounded p-2 w-full"
                placeholder="Encounter ID"
                value={encounter}
                onChange={(e) => setEncounter(e.target.value)}
              />
              <button
                className="px-3 py-2 border rounded"
                onClick={() => refetch()}
                disabled={isFetching}
              >
                {isFetching ? "Loading..." : "Search"}
              </button>
            </div>
            {rx.length === 0 ? (
              <div className="text-sm text-slate-500">
                No prescriptions found.
              </div>
            ) : (
              <div className="divide-y">
                {rx.map((p) => (
                  <div key={p._id} className="py-3">
                    <div className="font-medium">Rx #{p._id}</div>
                    <div className="grid md:grid-cols-2 gap-2 mt-2">
                      {p.items?.map((it, idx) => (
                        <div
                          key={idx}
                          className="border rounded p-2 flex items-center justify-between"
                        >
                          <div>
                            <div className="font-medium">
                              {it.medication?.name || "-"}
                            </div>
                            <div className="text-xs text-slate-500">
                              {it.dose || ""} {it.freq || ""}{" "}
                              {it.days ? `• ${it.days}d` : ""}
                              {it.qty ? ` • Qty: ${it.qty}` : ""}
                            </div>
                          </div>
                          {it.qty ? (
                            <button
                              className="px-2 py-1 text-xs bg-emerald-600 text-white rounded"
                              onClick={() => {
                                // Optional: map medication->inventory item by SKU/name if you maintain linkage
                                alert(
                                  "Use quick dispense below to deduct stock by SKU/Item"
                                );
                              }}
                            >
                              Mark Dispensed
                            </button>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-4 rounded shadow space-y-3">
            <div className="font-semibold">Quick Dispense from Inventory</div>
            <div className="flex gap-2">
              <input
                className="border rounded p-2"
                placeholder="Search by SKU or Name"
                value={searchSku}
                onChange={(e) => setSearchSku(e.target.value)}
              />
              <input
                className="border rounded p-2 w-24"
                type="number"
                min={1}
                value={dispenseQty}
                onChange={(e) => setDispenseQty(Number(e.target.value))}
              />
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtered.length === 0 ? (
                <div className="text-sm text-slate-500">No matching items.</div>
              ) : (
                filtered.map((i) => (
                  <div
                    key={i._id}
                    className="border rounded p-3 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-medium">
                        {i.name} • {i.sku}
                      </div>
                      <div className="text-xs text-slate-500">
                        Stock: {i.stock} • ₹{Number(i.price || 0).toFixed(2)}
                      </div>
                    </div>
                    <button
                      className="px-2 py-1 text-xs bg-rose-600 text-white rounded"
                      onClick={() => quickDispense(i._id)}
                    >
                      Dispense
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
