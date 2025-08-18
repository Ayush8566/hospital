// client/src/pages/billing/Invoices.jsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function Invoices() {
  const [encounter, setEncounter] = useState("");
  const qc = useQueryClient();

  const {
    data: invoices = [],
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["invoices", encounter],
    queryFn: async () => {
      try {
        const res = await api.get("/billing", {
          params: encounter ? { encounter } : {},
        });
        return Array.isArray(res.data) ? res.data : [];
      } catch {
        return [];
      }
    },
    staleTime: 10_000,
    retry: false,
  });

  const create = useMutation({
    mutationFn: (payload) => api.post("/billing", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invoices"] }),
  });

  const [items, setItems] = useState([
    { description: "Consultation", qty: 1, unitPrice: 500 },
  ]);

  const add = () =>
    setItems((s) => [...s, { description: "", qty: 1, unitPrice: 0 }]);

  const submit = (e) => {
    e.preventDefault();
    if (!encounter) {
      alert("Enter encounter ID");
      return;
    }
    if (
      !items.length ||
      items.some((i) => !i.description || i.qty <= 0 || i.unitPrice < 0)
    ) {
      alert("Add at least one valid item");
      return;
    }
    create.mutate({ encounter, items });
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
            <div className="font-semibold">New Invoice</div>
            <div className="flex gap-2">
              <input
                value={encounter}
                onChange={(e) => setEncounter(e.target.value)}
                placeholder="Encounter ID"
                className="border rounded p-2 w-full"
              />
              <button
                type="button"
                className="px-3 py-2 border rounded"
                onClick={() => refetch()}
                disabled={isFetching}
              >
                {isFetching ? "Loading..." : "Reload"}
              </button>
            </div>

            {items.map((it, i) => (
              <div key={i} className="grid grid-cols-6 gap-2">
                <input
                  className="col-span-3 border p-2 rounded"
                  value={it.description}
                  onChange={(e) =>
                    setItems((xs) =>
                      xs.map((x, ix) =>
                        ix === i ? { ...x, description: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Description"
                />
                <input
                  className="col-span-1 border p-2 rounded"
                  value={it.qty}
                  onChange={(e) =>
                    setItems((xs) =>
                      xs.map((x, ix) =>
                        ix === i ? { ...x, qty: +e.target.value } : x
                      )
                    )
                  }
                  type="number"
                  min={1}
                />
                <input
                  className="col-span-2 border p-2 rounded"
                  value={it.unitPrice}
                  onChange={(e) =>
                    setItems((xs) =>
                      xs.map((x, ix) =>
                        ix === i ? { ...x, unitPrice: +e.target.value } : x
                      )
                    )
                  }
                  type="number"
                  min={0}
                  step="0.01"
                />
              </div>
            ))}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={add}
                className="px-3 py-2 border rounded"
              >
                Add Item
              </button>
              <button className="px-3 py-2 bg-blue-600 text-white rounded">
                Create Invoice
              </button>
            </div>
          </form>

          <div className="bg-white rounded shadow p-4">
            <div className="font-semibold mb-2">Invoices</div>
            <div className="divide-y">
              {(invoices || []).map((inv) => (
                <div key={inv._id} className="p-3 flex justify-between">
                  <div>{inv._id}</div>
                  <div className="text-slate-600">
                    {inv.status} • ₹{Number(inv.total || 0).toFixed(2)}
                  </div>
                </div>
              ))}
              {(!invoices || invoices.length === 0) && (
                <div className="p-3 text-slate-500">No invoices found.</div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
