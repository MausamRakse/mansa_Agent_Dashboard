import { Download, Play } from "lucide-react";
import { useState } from "react";
import Layout from "../components/Layout";
import TranscriptModal from "../components/TranscriptModal";
import { useCalls } from "../hooks";

export default function CallLogs() {
  const { calls, loading } = useCalls();
  const [selected, setSelected] = useState("");

  const downloadTxt = (text, id) => {
    const blob = new Blob([text || ""], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${id || "transcript"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <h1 className="mb-4 text-2xl font-bold">Call Logs</h1>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr>
              <th className="p-3">Call ID</th><th>Phone</th><th>Date & Time</th><th>Duration</th><th>Transcript</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="p-4 text-gray-500" colSpan={6}>Loading...</td></tr>
            ) : calls.map((c, i) => (
              <tr key={i} className="border-t border-gray-100">
                <td className="p-3">{c.participant_identity || "-"}</td>
                <td>{c.called_to || "-"}</td>
                <td>{c.created_at || "-"}</td>
                <td>{c.duration || "-"}</td>
                <td><button className="text-teal hover:underline" type="button" onClick={() => setSelected(c.call_transcript || "")}>View Transcript</button></td>
                <td>
                  <div className="flex items-center gap-2">
                    {c.recording_url && <audio controls src={c.recording_url} className="h-8 w-36" />}
                    {!c.recording_url && <Play size={14} className="text-gray-400" />}
                    <button type="button" onClick={() => downloadTxt(c.call_transcript || "", c.participant_identity)} className="text-gray-500 hover:text-gray-700"><Download size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TranscriptModal open={!!selected} transcript={selected} onClose={() => setSelected("")} />
    </Layout>
  );
}
