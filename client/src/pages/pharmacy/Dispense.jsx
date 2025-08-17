import { useQuery } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function Dispense() {
  const { data } = useQuery(
    ["prescriptions"],
    async () => (await api.get("/pharmacy/prescriptions")).data
  );
  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 bg-white rounded shadow">
          <div className="font-semibold mb-2">Prescriptions</div>
          <div className="divide-y">
            {(data || []).map((p) => (
              <div key={p._id} className="p-3">
                <div className="text-sm text-slate-500">{p._id}</div>
                {(p.items || []).map((it, i) => (
                  <div key={i}>
                    • {it.medication?.name} — {it.qty}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
