import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getSettings, saveSettings } from "../api/leadai";
import Layout from "../components/Layout";

const fields = [
  "TABBLY_API_KEY",
  "TABBLY_ORG_ID",
  "TABBLY_AGENT_ID",
  "TABBLY_CALL_FROM_NUMBER",
  "CAL_API_KEY",
  "CAL_EVENT_TYPE_ID",
];

export default function Settings() {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    getSettings().then(setForm).catch((e) => toast.error(e.message));
  }, []);

  const onSave = async () => {
    setSaving(true);
    try {
      await saveSettings(form);
      toast.success("Settings saved.");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const onTest = async () => {
    const pass = !!form.TABBLY_API_KEY && !!form.TABBLY_ORG_ID;
    setStatus(pass ? "ok" : "fail");
  };

  return (
    <Layout>
      <div className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-5">
        <h1 className="text-2xl font-bold">Settings</h1>
        <div className="mt-4 space-y-3">
          {fields.map((f) => (
            <label key={f} className="block">
              <p className="mb-1 text-sm font-medium">{f}</p>
              <input
                type={f.includes("KEY") ? "password" : "text"}
                className="w-full rounded-lg border border-gray-200 p-2"
                value={form[f] || ""}
                onChange={(e) => setForm({ ...form, [f]: e.target.value })}
              />
            </label>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="button" disabled={saving} onClick={onSave} className="rounded-lg bg-teal px-4 py-2 text-sm text-white disabled:opacity-60 hover:bg-teal-hover">Save Settings</button>
            <button type="button" onClick={onTest} className="rounded-lg border border-gray-200 px-4 py-2 text-sm">Test Connection</button>
          </div>
          {status === "ok" && <p className="text-sm text-green-600">Connection test passed.</p>}
          {status === "fail" && <p className="text-sm text-red-600">Connection test failed.</p>}
        </div>
      </div>
    </Layout>
  );
}
