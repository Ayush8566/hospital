// client/src/pages/pharmacy/Items.jsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function Items() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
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

  const mut = useMutation({
    mutationFn: (payload) => api.post("/pharmacy/items", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pharm:items"] }),
  });

  const stock = useMutation({
    mutationFn: (payload) => api.post("/pharmacy/stock", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pharm:items"] }),
  });

  const [item, setItem] = useState({
    name: "",
    sku: "",
    price: 0,
    stock: 0,
    reorderLevel: 10,
    category: "",
  });

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 grid md:grid-cols-2 gap-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!item.sku || !item.name) {
                alert("SKU and Name are required");
                return;
              }
              mut.mutate(item);
            }}
            className="bg-white p-4 rounded shadow space-y-3"
          >
            <div className="font-semibold">New/Update Item</div>
            <input
              className="border p-2 w-full rounded"
              placeholder="SKU"
              value={item.sku}
              onChange={(e) => setItem({ ...item, sku: e.target.value })}
            />
            <input
              className="border p-2 w-full rounded"
              placeholder="Name"
              value={item.name}
              onChange={(e) => setItem({ ...item, name: e.target.value })}
            />
            <input
              className="border p-2 w-full rounded"
              placeholder="Category"
              value={item.category}
              onChange={(e) => setItem({ ...item, category: e.target.value })}
            />
            <input
              className="border p-2 w-full rounded"
              placeholder="Price"
              type="number"
              min={0}
              step="0.01"
              value={item.price}
              onChange={(e) => setItem({ ...item, price: +e.target.value })}
            />
            <input
              className="border p-2 w-full rounded"
              placeholder="Reorder level"
              type="number"
              min={0}
              value={item.reorderLevel}
              onChange={(e) =>
                setItem({ ...item, reorderLevel: +e.target.value })
              }
            />
            <button className="px-3 py-2 bg-blue-600 text-white rounded">
              Save
            </button>
          </form>

          <div className="bg-white p-4 rounded shadow">
            <div className="font-semibold mb-2">Inventory</div>
            <div className="divide-y">
              {data.length === 0 ? (
                <div className="p-3 text-slate-500">No items yet.</div>
              ) : (
                data.map((i) => (
                  <div
                    key={i._id}
                    className="p-3 flex justify-between items-center"
                  >
                    <div>
                      <div className="font-medium">
                        {i.name} • {i.sku}
                      </div>
                      <div className="text-xs text-slate-500">
                        {i.category || "-"} • ₹{Number(i.price || 0).toFixed(2)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-600">Stock: {i.stock}</span>
                      <button
                        onClick={() =>
                          stock.mutate({
                            item: i._id,
                            type: "in",
                            qty: 10,
                            ref: "receive",
                          })
                        }
                        className="px-2 py-1 text-xs bg-emerald-600 text-white rounded"
                      >
                        +10
                      </button>
                      <button
                        onClick={() =>
                          stock.mutate({
                            item: i._id,
                            type: "out",
                            qty: 1,
                            ref: "dispense",
                          })
                        }
                        className="px-2 py-1 text-xs bg-rose-600 text-white rounded"
                      >
                        -1
                      </button>
                    </div>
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
