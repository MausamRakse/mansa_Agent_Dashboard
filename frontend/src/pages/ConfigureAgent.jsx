import { ArrowLeft, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import { createAgent } from "../api/leadai";
import Layout from "../components/Layout";
import Toggle from "../components/Toggle";

const promptByPurpose = {
  leads: "You are an expert lead qualification voice agent. Ask discovery questions and classify lead quality.",
  promotions: "You are a campaign voice agent. Explain the current offer clearly and collect customer intent.",
  customer_care: "You are a support voice agent. Resolve issues empathetically and escalate when needed.",
  order_booking:
    "You are Mansa, a professional AI calling assistant for Mansa Infotech. Help customers with booking, confirmations, and order details with clarity and politeness.",
};

export default function ConfigureAgent() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [loading, setLoading] = useState(false);
  const purpose = state?.purpose || "leads";

  const [form, setForm] = useState({
    agent_name: "",
    custom_first_line: "",
    prompt_text: promptByPurpose[purpose],
    voice_id: 1,
    stt_language: "en",
    enable_calendar_booking: false,
    cal_api_key: "",
    cal_event_type_id: "",
  });

  const canSubmit = useMemo(
    () => form.agent_name && form.custom_first_line && form.prompt_text,
    [form]
  );

  const onCreate = async () => {
    if (!canSubmit) return;
    setLoading(true);
    try {
      const res = await createAgent(form);
      toast.success(`Agent created! ID: ${res.agent_id}`);
      setTimeout(() => navigate("/agents"), 2000);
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
        <h1 className="text-2xl font-bold">Configure your agent</h1>
        <p className="mt-1 text-sm text-gray-500">Set up your AI voice agent details</p>

        <div className="mt-6 space-y-4 rounded-xl border border-gray-200 bg-white p-5">
          <Field label="Agent Name *">
            <input className="w-full rounded-lg border border-gray-200 p-2" placeholder="e.g. Sales Agent Maya" value={form.agent_name} onChange={(e) => setForm({ ...form, agent_name: e.target.value })} />
          </Field>
          <Field label="Greeting Message *">
            <textarea className="w-full rounded-lg border border-gray-200 p-2" rows={3} placeholder="First thing the agent says..." value={form.custom_first_line} onChange={(e) => setForm({ ...form, custom_first_line: e.target.value })} />
          </Field>
          <Field label="Agent Prompt *" helper="Define your agent's behavior, personality and workflow">
            <textarea className="w-full rounded-lg border border-gray-200 p-2 font-mono text-sm" rows={8} value={form.prompt_text} onChange={(e) => setForm({ ...form, prompt_text: e.target.value })} />
          </Field>
          <Field label="Voice ID" helper="Voice ID from lead.ai (1 = default)">
            <input type="number" min={1} className="w-full rounded-lg border border-gray-200 p-2" value={form.voice_id} onChange={(e) => setForm({ ...form, voice_id: Number(e.target.value) })} />
          </Field>
          <Field label="Language">
            <select className="w-full rounded-lg border border-gray-200 p-2" value={form.stt_language} onChange={(e) => setForm({ ...form, stt_language: e.target.value })}>
              <option value="en">English (en)</option>
              <option value="hi">Hindi (hi)</option>
              <option value="es">Spanish (es)</option>
            </select>
          </Field>
          <Field label="Calendar Booking" helper="Enable Cal.com calendar integration">
            <Toggle checked={form.enable_calendar_booking} onChange={(v) => setForm({ ...form, enable_calendar_booking: v })} />
          </Field>
          {form.enable_calendar_booking && (
            <>
              <Field label="Cal.com API Key">
                <input type="password" className="w-full rounded-lg border border-gray-200 p-2" placeholder="cal_..." value={form.cal_api_key} onChange={(e) => setForm({ ...form, cal_api_key: e.target.value })} />
              </Field>
              <Field label="Cal.com Event Type ID">
                <input className="w-full rounded-lg border border-gray-200 p-2" value={form.cal_event_type_id} onChange={(e) => setForm({ ...form, cal_event_type_id: e.target.value })} />
              </Field>
            </>
          )}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => navigate("/agents")} className="h-10 rounded-lg border border-gray-200 px-4 text-sm">Cancel</button>
            <button type="button" onClick={onCreate} disabled={!canSubmit || loading} className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal px-4 text-sm text-white disabled:opacity-60 hover:bg-teal-hover">
              {loading && <Loader2 size={14} className="animate-spin" />}
              Create Agent
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function Field({ label, helper, children }) {
  return (
    <label className="block">
      <p className="mb-1 text-sm font-medium">{label}</p>
      {children}
      {helper && <p className="mt-1 text-xs text-gray-500">{helper}</p>}
    </label>
  );
}
