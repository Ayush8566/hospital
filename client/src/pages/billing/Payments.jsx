import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function Payments() {
  const qc = useQueryClient();
  const [invoiceId, setInvoiceId] = useState("");
  const [method, setMethod] = useState("cash");
  const [amount, setAmount] = useState("");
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
    staleTime: 10000,
  });

  const payMutation = useMutation(
    ({ id, method, amount, txnId }) =>
      api.post(`/billing/${id}/pay`, {
        method,
        amount: Number(amount),
        txnId: txnId || undefined,
      }),
    {
      onSuccess: () => {
        setMsg("Payment recorded");
        setAmount("");
        setTxnId("");
        qc.invalidateQueries(["invoices:listAll"]);
        qc.invalidateQueries(["invoices"]);
      },
      onError: (e) => setMsg(e?.response?.data?.message || "Payment failed"),
    }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setMsg("");
    if (!invoiceId) {
      setMsg("Please select an invoice.");
      return;
    }
    if (!method) {
      setMsg("Please select a payment method.");
      return;
    }
    if (!amount || amount <= 0) {
      setMsg("Please enter a valid amount.");
      return;
    }
    payMutation.mutate({ id: invoiceId, method, amount, txnId });
  };

  return (
    <div className="min-h-screen md:flex bg-gradient-to-br from-blue-50 to-blue-100">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="max-w-5xl mx-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Payment Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl shadow-lg p-6 space-y-6"
          >
            <h2 className="text-2xl font-semibold text-blue-700 text-center">
              Record Payment
            </h2>

            {msg && (
              <div
                className={`text-center text-sm ${
                  msg.includes("recorded") ? "text-green-600" : "text-red-600"
                }`}
              >
                {msg}
              </div>
            )}

            <select
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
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
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
            >
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="upi">UPI</option>
              <option value="insurance">Insurance</option>
            </select>

            <input
              type="number"
              min="0.01"
              step="0.01"
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />

            <input
              type="text"
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
              placeholder="Transaction ID (optional)"
              value={txnId}
              onChange={(e) => setTxnId(e.target.value)}
              spellCheck="false"
            />

            <button
              type="submit"
              disabled={payMutation.isLoading}
              className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold shadow hover:bg-blue-700 transition disabled:opacity-50"
            >
              {payMutation.isLoading ? "Saving..." : "Save Payment"}
            </button>
          </form>

          {/* Invoice List */}
          <section className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-blue-700 mb-4">
              Invoices
            </h2>

            <div className="flex items-center gap-3 mb-4">
              <input
                type="text"
                className="flex-1 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
                placeholder="Filter by Patient (ID or MRN)"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
              />
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition disabled:opacity-50"
              >
                {isFetching ? "Loading..." : "Reload"}
              </button>
            </div>

            {invoices.length === 0 ? (
              <p className="text-center text-gray-500">No invoices found.</p>
            ) : (
              <div className="divide-y">
                {invoices.map(({ _id, status, total }) => (
                  <div key={_id} className="flex justify-between py-3 px-2">
                    <span className="break-all">{_id}</span>
                    <span className="text-gray-600">
                      {status} • ₹{Number(total || 0).toFixed(2)}
                    </span>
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
