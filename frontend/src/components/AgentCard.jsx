import { Pencil, PlayCircle } from "lucide-react";

export default function AgentCard({ agent, onEdit, onTest, onClick }) {
  return (
    <div
      onClick={onClick}
      className="cursor-pointer rounded-xl border border-gray-200 bg-white p-5 hover:shadow-sm"
    >
      <h3 className="text-base font-semibold">{agent.agent_name}</h3>
      <p className="mt-2 line-clamp-2 text-sm text-gray-500">{agent.prompt_text || "No prompt preview"}</p>
      <p className="mt-5 text-[13px] text-gray-400">{agent.updated_at || "Nov 19, 2024"}</p>
      <div className="mt-4 flex items-center gap-3 text-sm">
        <span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-600">Active</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className="inline-flex items-center gap-1 text-gray-500 hover:underline"
        >
          <Pencil size={14} /> Edit
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTest();
          }}
          className="inline-flex items-center gap-1 text-gray-500 hover:underline"
        >
          <PlayCircle size={14} /> Test Agent
        </button>
      </div>
    </div>
  );
}
