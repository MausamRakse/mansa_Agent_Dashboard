import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AgentCard from "../components/AgentCard";
import Layout from "../components/Layout";
import { useAgents } from "../hooks";

export default function Agents() {
  const navigate = useNavigate();
  const { agents, loading } = useAgents();

  return (
    <Layout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Agents</h1>
        <button
          type="button"
          onClick={() => navigate("/agents/create")}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal px-4 text-sm text-white hover:bg-teal-hover"
        >
          <Plus size={16} /> Create an Agent
        </button>
      </div>
      {loading ? (
        <p className="text-sm text-gray-500">Loading agents...</p>
      ) : agents.length === 0 ? (
        <div className="grid min-h-[50vh] place-items-center rounded-xl border border-dashed border-gray-300 bg-white">
          <div className="text-center">
            <p className="text-lg font-semibold">No agents yet</p>
            <button
              type="button"
              onClick={() => navigate("/agents/create")}
              className="mt-3 rounded-lg bg-teal px-4 py-2 text-sm text-white hover:bg-teal-hover"
            >
              + Create your first agent
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {agents.map((agent) => (
            <AgentCard
              key={agent.agent_id}
              agent={agent}
              onClick={() => navigate(`/agents/${agent.agent_id}/edit`, { state: { agent } })}
              onEdit={() => navigate(`/agents/${agent.agent_id}/edit`, { state: { agent } })}
              onTest={() => navigate("/send-call")}
            />
          ))}
        </div>
      )}
    </Layout>
  );
}
