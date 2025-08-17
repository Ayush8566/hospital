import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import { api } from "../../lib/api";
import Badge from "../../components/ui/Badge";

export default function Beds() {
  const qc = useQueryClient();
  const { data } = useQuery(["beds"], async () => {
    const { data } = await api.get("/beds/beds");
    return data;
  });
  const mut = useMutation({
    mutationFn: ({ id, status }) =>
      api.patch(`/beds/beds/${id}/status`, { status }),
    onSuccess: () => qc.invalidateQueries(["beds"]),
  });
  return (
    <div className="md:flex">
      <Sidebar />
      <main className="flex-1">
        <Topbar />
        <div className="p-4 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data || []).map((b) => (
            <div key={b._id} className="bg-white rounded shadow p-4">
              <div className="flex justify-between">
                <div className="font-semibold">{b.code}</div>
                <Badge
                  color={
                    b.status === "available"
                      ? "green"
                      : b.status === "occupied"
                      ? "red"
                      : "gray"
                  }
                >
                  {b.status}
                </Badge>
              </div>
              <div className="mt-3">
                <button
                  onClick={() => mut.mutate({ id: b._id, status: "available" })}
                  className="px-2 py-1 text-xs bg-emerald-600 text-white rounded mr-2"
                >
                  Set Available
                </button>
                <button
                  onClick={() =>
                    mut.mutate({ id: b._id, status: "maintenance" })
                  }
                  className="px-2 py-1 text-xs bg-slate-700 text-white rounded"
                >
                  Maintenance
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
