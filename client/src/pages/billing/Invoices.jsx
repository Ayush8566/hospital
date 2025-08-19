import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function Invoices() {
  const qc = useQueryClient();

  const [patientFilter, setPatientFilter] = useState("");
  const [patient, setPatient] = useState("");
  const [items, setItems] = useState([
    { description: "Consultation", qty: 1, unitPrice: 500 },
  ]);
  const [msg, setMsg] = useState("");

  const {
    data: invoices = [],
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["invoices", patientFilter],
    queryFn: async () => {
      try {
        const res = await api.get("/billing", {
          params: patientFilter ? { encounter: patientFilter } : {},
        });
        return Array.isArray(res.data) ? res.data : [];
      } catch {
        return [];
      }
    },
    staleTime: 10000,
    retry: false,
  });

  const createMutation = useMutation({
    mutationFn: (payload) => api.post("/billing", payload),
    onSuccess: () => {
      setMsg("Invoice created");
      qc.invalidateQueries(["invoices"]);
      setItems([{ description: "Consultation", qty: 1, unitPrice: 500 }]);
      setPatient("");
    },
    onError: (e) => setMsg(e?.response?.data?.message || "Create failed"),
  });

  const addItem = () =>
    setItems((prev) => [...prev, { description: "", qty: 1, unitPrice: 0 }]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setMsg("");
    if (!patient) {
      setMsg("Enter Patient ID or MRN");
      return;
    }
    if (
      items.length === 0 ||
      items.some((i) => !i.description || i.qty <= 0 || i.unitPrice < 0)
    ) {
      setMsg("Add at least one valid item");
      return;
    }
    createMutation.mutate({ patient, items });
  };

  return (
    <div className="md:flex min-h-screen bg-gradient-to-br from-blue-50 to-blue-200">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="max-w-6xl mx-auto p-6 space-y-6">
          {/* Invoice Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl shadow-lg p-6 space-y-6"
          >
            <h2 className="text-2xl font-bold text-blue-700">
              Create New Invoice
            </h2>

            {msg && (
              <div
                className={`text-center text-sm ${
                  msg.includes("created") ? "text-green-600" : "text-red-600"
                }`}
              >
                {msg}
              </div>
            )}

            <input
              type="text"
              placeholder="Patient ID or MRN"
              value={patient}
              onChange={(e) => setPatient(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
              spellCheck={false}
            />

            {/* Invoice Items List */}
            {items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-6 gap-3 items-center">
                <input
                  type="text"
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) => {
                    const value = e.target.value;
                    setItems((prev) =>
                      prev.map((i, iIdx) =>
                        iIdx === idx ? { ...i, description: value } : i
                      )
                    );
                  }}
                  className="col-span-3 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  spellCheck={false}
                />
                <input
                  type="number"
                  min={1}
                  value={item.qty}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setItems((prev) =>
                      prev.map((i, iIdx) =>
                        iIdx === idx ? { ...i, qty: value } : i
                      )
                    );
                  }}
                  className="col-span-1 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={item.unitPrice}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setItems((prev) =>
                      prev.map((i, iIdx) =>
                        iIdx === idx ? { ...i, unitPrice: value } : i
                      )
                    );
                  }}
                  className="col-span-2 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            ))}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={addItem}
                className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition"
              >
                Add Item
              </button>

              <button
                type="submit"
                disabled={createMutation.isLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                {createMutation.isLoading ? "Creating..." : "Create Invoice"}
              </button>
            </div>
          </form>

          {/* Invoices List */}
          <section className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-blue-700">Invoices</h2>

              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Filter by Patient ID or MRN"
                  value={patientFilter}
                  onChange={(e) => setPatientFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <button
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition disabled:opacity-50"
                >
                  {isFetching ? "Loading..." : "Reload"}
                </button>
              </div>
            </div>

            {invoices.length === 0 ? (
              <p className="text-center text-gray-500">No invoices found.</p>
            ) : (
              <div className="divide-y">
                {invoices.map((inv) => (
                  <div key={inv._id} className="flex justify-between py-3 px-4">
                    <div className="break-all">{inv._id}</div>
                    <div className="text-gray-600">
                      {inv.status} • ₹{Number(inv.total || 0).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
