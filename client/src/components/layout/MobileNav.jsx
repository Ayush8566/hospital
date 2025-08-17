import { Link } from "react-router-dom";
export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t flex justify-around py-2">
      <Link to="/" className="px-3 py-1 rounded text-slate-700">
        Home
      </Link>
      <Link to="/patients" className="px-3 py-1 rounded text-slate-700">
        Patients
      </Link>
      <Link to="/appointments" className="px-3 py-1 rounded text-slate-700">
        Appts
      </Link>
    </nav>
  );
}
