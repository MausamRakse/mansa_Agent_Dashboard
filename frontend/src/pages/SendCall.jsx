import { Loader2, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getCallStatus, triggerCall } from "../api/leadai";
import CallStatusBanner from "../components/CallStatusBanner";
import Layout from "../components/Layout";
import Toggle from "../components/Toggle";
import TranscriptModal from "../components/TranscriptModal";
import { useAgents } from "../hooks";

export default function SendCall() {
  const { agents } = useAgents();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [callId, setCallId] = useState("");
  const [transcript, setTranscript] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    agent_id: "",
    called_to: "",
    custom_first_line: "",
    custom_instruction: "",
    custom_identifiers: "",
    fetch_availability: false,
  });

  useEffect(() => {
    if (!form.agent_id && agents[0]) setForm((f) => ({ ...f, agent_id: agents[0].agent_id }));
  }, [agents, form.agent_id]);

  const poll = async (id) => {
    for (let i = 0; i < 40; i += 1) {
      await new Promise((r) => setTimeout(r, 15000));
      const res = await getCallStatus(id);
      if (res.ended) {
        setStatus("ended");
        if (res.transcript) setTranscript(res.transcript);
        return;
      }
    }
    toast.error("Polling timeout reached.");
  };

  const onSubmit = async () => {
    if (!form.called_to) return toast.error("Phone number is required.");
    setLoading(true);
    try {
      const res = await triggerCall(form);
      if (!res.call_id) throw new Error("Call triggered but call ID is missing.");
      setCallId(res.call_id);
      setStatus("progress");
      poll(res.call_id);
      toast.success("Call triggered successfully.");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-xl rounded-xl border border-gray-200 bg-white p-5">
        <h1 className="text-2xl font-bold">Send a Call</h1>
        <div className="mt-4 space-y-4">
          <Field label="Agent">
            <select className="w-full rounded-lg border border-gray-200 p-2" value={form.agent_id} onChange={(e) => setForm({ ...form, agent_id: e.target.value })}>
              {agents.map((a) => (
                <option key={a.agent_id} value={a.agent_id}>{a.agent_name} ({a.agent_id})</option>
              ))}
            </select>
          </Field>
          <Field label="Phone Number to Call *">
            <input type="tel" className="w-full rounded-lg border border-gray-200 p-2" placeholder="+91XXXXXXXXXX" value={form.called_to} onChange={(e) => setForm({ ...form, called_to: e.target.value })} />
          </Field>
          <Field label="Custom Greeting">
            <textarea rows={2} className="w-full rounded-lg border border-gray-200 p-2" value={form.custom_first_line} onChange={(e) => setForm({ ...form, custom_first_line: e.target.value })} />
          </Field>
          <Field label="Fetch Live Availability">
            <Toggle checked={form.fetch_availability} onChange={(v) => setForm({ ...form, fetch_availability: v })} />
          </Field>
          {!form.fetch_availability && (
            <Field label="Custom Instruction">
              <textarea rows={4} className="w-full rounded-lg border border-gray-200 p-2" value={form.custom_instruction} onChange={(e) => setForm({ ...form, custom_instruction: e.target.value })} />
            </Field>
          )}
          <Field label="Call Identifier">
            <input className="w-full rounded-lg border border-gray-200 p-2" placeholder="campaign_001" value={form.custom_identifiers} onChange={(e) => setForm({ ...form, custom_identifiers: e.target.value })} />
          </Field>
          <button type="button" onClick={onSubmit} disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal py-2 text-white hover:bg-teal-hover disabled:opacity-60">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Phone size={16} />}
            Trigger Call
          </button>
          <CallStatusBanner status={status} callId={callId} onView={() => setOpen(true)} />
        </div>
      </div>
      <TranscriptModal open={open} transcript={transcript} onClose={() => setOpen(false)} />
    </Layout>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <p className="mb-1 text-sm font-medium">{label}</p>
      {children}
    </label>
  );
}
