export default function Badge({ color = "blue", children }) {
  const map = {
    blue: "bg-blue-100 text-blue-800",
    green: "bg-emerald-100 text-emerald-700",
    red: "bg-rose-100 text-rose-700",
    gray: "bg-slate-100 text-slate-700",
  };
  return (
    <span className={`px-2 py-0.5 text-xs rounded ${map[color]}`}>
      {children}
    </span>
  );
}
