import { Menu, Phone, UserCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

export default function TopBar() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      <div className="flex items-center gap-3">
        <Menu size={18} className="text-gray-500" />
        <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">Admin</span>
      </div>
      <div className="flex items-center gap-3">
        <Link
          to="/send-call"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          <Phone size={16} /> Send a Call
        </Link>
        <UserCircle2 className="text-gray-500" />
      </div>
    </header>
  );
}
