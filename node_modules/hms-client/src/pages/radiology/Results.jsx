import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function LabResults() {
  const [encounter, setEncounter] = useState("");
  const [msg, setMsg] = useState("");

  const {
    data: orders = [],
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["labs:orders:results", encounter],
    queryFn: async () => {
      const res = await api.get("/labs/orders", {
        params: encounter ? { encounter } : {},
      });
      const d = res.data;
      if (Array.isArray(d)) return d;
      if (d?.items && Array.isArray(d.items)) return d.items;
      return d || [];
    },
    staleTime: 10000,
    retry: false,
  });

  const updateMut = useMutation({
    mutationFn: async ({ orderId, index, status, result }) =>
      api.patch(`/labs/orders/${orderId}`, { index, status, result }),
    onSuccess: () => setMsg("Updated"),
    onError: (e) => setMsg(e?.response?.data?.message || "Update failed"),
  });

  // Reusable UI classes for consistency
  const pageWrap = "min-h-screen bg-gradient-to-b from-slate-50 to-blue-50/30";
  const container = "max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6";
  const heading = "text-3xl font-semibold text-slate-800";
  const sub = "text-sm text-slate-500";
  const card = "bg-white rounded-2xl shadow ring-1 ring-slate-100";
  const cardPad = "p-6";
  const input =
    "border border-slate-300 rounded-full px-4 py-3 text-sm placeholder-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";
  const buttonPrimary =
    "inline-flex items-center justify-center rounded-full bg-blue-600 text-white px-6 py-2.5 text-sm font-medium shadow hover:bg-blue-700 transition";
  const buttonGhost =
    "inline-flex items-center justify-center rounded-full border border-slate-300 text-slate-700 px-4 py-2.5 text-sm bg-white hover:bg-slate-50 transition";
  const pillSelect =
    "border border-slate-300 rounded-full px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";

  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <div className={pageWrap}>
          <div className={container}>
            {/* Header */}
            <header className="space-y-2">
              <h1 className={heading}>Lab Results</h1>
              <p className={sub}>
                Review, update status, and add result notes for lab tests.
              </p>
              {msg && (
                <p
                  className={`text-sm ${
                    msg === "Updated" ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {msg}
                </p>
              )}
            </header>

            {/* Filter / Actions */}
            <section className={`${card} ${cardPad}`}>
              <div className="flex flex-col md:flex-row md:items-center gap-4">
                <input
                  type="text"
                  placeholder="Patient (ID or MRN, e.g., 'MRN P765867')"
                  value={encounter}
                  onChange={(e) => setEncounter(e.target.value)}
                  className={`${input} md:flex-1`}
                />
                <button
                  onClick={() => refetch()}
                  disabled={isFetching}
                  title="Reload"
                  className={`${buttonGhost} ${
                    isFetching ? "opacity-50 pointer-events-none" : ""
                  }`}
                >
                  {isFetching ? "Loading..." : "Reload"}
                </button>
              </div>
            </section>

            {/* Orders list */}
            <section className={card}>
              {orders.length === 0 ? (
                <div className="px-6 py-12 text-center text-slate-500 text-sm">
                  No lab orders found.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <article
                      key={order._id}
                      className="p-6 hover:bg-slate-50 rounded-lg transition"
                    >
                      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                        <div className="flex-grow">
                          <h2 className="font-medium text-slate-800 text-lg">
                            {(order.tests || [])
                              .map((t) => t?.test?.name || t?.test?.code || "-")
                              .join(", ")}
                          </h2>
                          <p className="text-xs text-slate-500 mt-1">
                            Encounter: {order.encounter?._id ?? "-"} • By:{" "}
                            {order.orderedBy?.name ?? "-"}
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            {order.createdAt
                              ? new Date(order.createdAt).toLocaleString()
                              : ""}
                          </p>
                        </div>
                      </div>

                      {/* Tests details */}
                      <div className="mt-6 grid gap-4">
                        {order.tests?.map((test, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-50/70 rounded-xl border border-slate-100 p-4"
                          >
                            <div className="flex flex-col md:flex-row md:items-center gap-4">
                              <div className="flex-grow">
                                <p className="text-sm font-semibold text-slate-800">
                                  {test.test?.name || test.test?.code || "-"}
                                </p>
                                <p className="text-xs text-slate-500 mt-1">
                                  Current status:{" "}
                                  <span className="capitalize">
                                    {test.status}
                                  </span>
                                </p>
                              </div>
                              <div className="flex items-center gap-3 flex-wrap">
                                <select
                                  className={pillSelect}
                                  defaultValue=""
                                  onChange={(e) =>
                                    updateMut.mutate({
                                      orderId: order._id,
                                      index: idx,
                                      status: e.target.value,
                                      result: test.result,
                                    })
                                  }
                                  title="Update status"
                                >
                                  <option value="" disabled>
                                    Set status
                                  </option>
                                  <option value="ordered">Ordered</option>
                                  <option value="collected">Collected</option>
                                  <option value="completed">Completed</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                                <input
                                  type="text"
                                  className={`${input} w-56 md:w-64`}
                                  placeholder="Result / Notes"
                                  defaultValue={test.result || ""}
                                  onBlur={(e) =>
                                    updateMut.mutate({
                                      orderId: order._id,
                                      index: idx,
                                      status: test.status,
                                      result: e.target.value,
                                    })
                                  }
                                  title="Save result on blur"
                                />
                                <button
                                  className={buttonPrimary}
                                  onClick={() =>
                                    updateMut.mutate({
                                      orderId: order._id,
                                      index: idx,
                                      status: test.status,
                                      result: test.result || "",
                                    })
                                  }
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
