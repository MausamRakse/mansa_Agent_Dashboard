import { Bot, Logs, Settings, Sparkles } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const items = [
  { to: "/agents", label: "Agents", icon: Bot },
  { to: "/call-logs", label: "Call Logs", icon: Logs },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const { pathname } = useLocation();
  return (
    <aside className="fixed left-0 top-0 h-screen w-60 border-r border-gray-200 bg-white">
      <div className="h-16 border-b border-gray-100 px-4 py-2">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded bg-teal text-white">
            <Sparkles size={16} />
          </div>
          <div>
            <p className="font-semibold">lead.ai</p>
            <p className="text-xs text-gray-500">Voice AI Platform</p>
          </div>
        </div>
      </div>
      <nav className="p-3">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`mb-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                active ? "bg-[#E6FBFA] text-teal" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Icon size={16} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
