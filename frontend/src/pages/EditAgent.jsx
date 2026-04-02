import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import { updateAgent } from "../api/leadai";
import Layout from "../components/Layout";

export default function EditAgent() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(
    state?.agent || {
      agent_name: "",
      custom_first_line: "",
      prompt_text: "",
      voice_id: 1,
      stt_language: "en",
    }
  );
  const agentId = state?.agent?.agent_id;

  const onSave = async () => {
    if (!agentId) return toast.error("Missing agent ID.");
    setLoading(true);
    try {
      await updateAgent(agentId, form);
      toast.success("Changes saved.");
      navigate("/agents");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-2xl">
        <button type="button" onClick={() => navigate(-1)} className="mb-5 text-gray-500">
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-2xl font-bold">Edit Agent</h1>
        <p className="mt-1 text-sm text-gray-500">Update your AI voice agent details</p>
        <div className="mt-6 space-y-4 rounded-xl border border-gray-200 bg-white p-5">
          <input className="w-full rounded-lg border border-gray-200 p-2" value={form.agent_name} onChange={(e) => setForm({ ...form, agent_name: e.target.value })} />
          <textarea className="w-full rounded-lg border border-gray-200 p-2" rows={3} value={form.custom_first_line} onChange={(e) => setForm({ ...form, custom_first_line: e.target.value })} />
          <textarea className="w-full rounded-lg border border-gray-200 p-2 font-mono text-sm" rows={8} value={form.prompt_text} onChange={(e) => setForm({ ...form, prompt_text: e.target.value })} />
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => navigate("/agents")} className="h-10 rounded-lg border border-gray-200 px-4 text-sm">Cancel</button>
            <button disabled={loading} type="button" onClick={onSave} className="h-10 rounded-lg bg-teal px-4 text-sm text-white hover:bg-teal-hover disabled:opacity-60">Save Changes</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
