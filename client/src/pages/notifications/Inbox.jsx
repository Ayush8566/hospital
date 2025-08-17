import { useQuery } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";

export default function Inbox() {
  const { data } = useQuery(["inbox"], async () => {
    const { data } = await api.get("/notifications");
    return data;
  });
  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 bg-white rounded shadow">
          <div className="font-semibold mb-2">Inbox</div>
          <div className="divide-y">
            {(data || []).map((n) => (
              <div key={n._id} className="p-3">
                <div className="font-medium">{n.title}</div>
                <div className="text-slate-600">{n.body}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
