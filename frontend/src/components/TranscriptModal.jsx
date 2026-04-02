import { X } from "lucide-react";

const parse = (t = "") =>
  t
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.startsWith("Agent:")) return { role: "agent", text: line.slice(6).trim() };
      if (line.startsWith("User:")) return { role: "user", text: line.slice(5).trim() };
      return { role: "user", text: line };
    });

export default function TranscriptModal({ open, transcript, onClose }) {
  if (!open) return null;
  const lines = parse(transcript);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div className="max-h-[80vh] w-full max-w-2xl overflow-auto rounded-xl bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Transcript</h3>
          <button onClick={onClose} type="button">
            <X size={18} />
          </button>
        </div>
        <div className="space-y-3">
          {lines.map((line, i) => (
            <div key={i} className={`flex ${line.role === "agent" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${
                  line.role === "agent"
                    ? "border border-[#4ECDC4]/30 bg-[#4ECDC4]/10 text-gray-800"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {line.text}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
