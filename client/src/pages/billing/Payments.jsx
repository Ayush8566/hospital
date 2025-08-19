// client/src/pages/billing/Payments.jsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function Payments() {
  const qc = useQueryClient();
  const [invoiceId, setInvoiceId] = useState("");
  const [method, setMethod] = useState("cash");
  const [amount, setAmount] = useState(0);
  const [txnId, setTxnId] = useState("");
  const [msg, setMsg] = useState("");

  const {
    data: invoices = [],
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["invoices:listAll"],
    queryFn: async () => {
      try {
        const res = await api.get("/billing");
        return Array.isArray(res.data) ? res.data : [];
      } catch {
        return [];
      }
    },
    staleTime: 10_000,
    retry: false,
  });

  const pay = useMutation({
    mutationFn: async ({ id, method, amount, txnId }) =>
      api.post(`/billing/${id}/pay`, {
        method,
        amount: Number(amount),
        txnId: txnId || undefined,
      }),
    onSuccess: async () => {
      setMsg("Payment recorded");
      setAmount(0);
      setTxnId("");
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["invoices:listAll"] }),
        qc.invalidateQueries({ queryKey: ["invoices"] }),
      ]);
    },
    onError: (e) => setMsg(e?.response?.data?.message || "Payment failed"),
  });

  const submit = (e) => {
    e.preventDefault();
    setMsg("");
    if (!invoiceId || !method || Number(amount) <= 0) {
      setMsg("Enter invoice, method, and amount>0");
      return;
    }
    pay.mutate({ id: invoiceId, method, amount, txnId });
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
            <div className="font-semibold">Record Payment</div>
            {msg && (
              <div
                className={`text-sm ${
                  msg.includes("recorded")
                    ? "text-emerald-700"
                    : "text-rose-600"
                }`}
              >
                {msg}
              </div>
            )}
            <select
              className="border rounded p-2 w-full"
              value={invoiceId}
              onChange={(e) => setInvoiceId(e.target.value)}
            >
              <option value="">Select Invoice</option>
              {invoices.map((inv) => (
                <option key={inv._id} value={inv._id}>
                  {inv._id} • ₹{Number(inv.total || 0).toFixed(2)} •{" "}
                  {inv.status}
                </option>
              ))}
            </select>

            <select
              className="border rounded p-2 w-full"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
            >
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="upi">UPI</option>
              <option value="insurance">Insurance</option>
            </select>

            <input
              className="border rounded p-2 w-full"
              type="number"
              min={0.01}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              placeholder="Amount"
            />

            <input
              className="border rounded p-2 w-full"
              value={txnId}
              onChange={(e) => setTxnId(e.target.value)}
              placeholder="Txn ID (optional)"
            />

            <button className="px-3 py-2 bg-blue-600 text-white rounded">
              Save
            </button>
          </form>

          <div className="bg-white rounded shadow p-4">
            <div className="font-semibold mb-2">
              Invoices (for quick selection)
            </div>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-3 py-2 border rounded mb-3"
              disabled={isFetching}
            >
              {isFetching ? "Loading..." : "Reload"}
            </button>
            <div className="divide-y">
              {invoices.length === 0 ? (
                <div className="p-3 text-slate-500">No invoices found.</div>
              ) : (
                invoices.map((inv) => (
                  <div key={inv._id} className="p-3 flex justify-between">
                    <div>{inv._id}</div>
                    <div className="text-slate-600">
                      {inv.status} • ₹{Number(inv.total || 0).toFixed(2)}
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
