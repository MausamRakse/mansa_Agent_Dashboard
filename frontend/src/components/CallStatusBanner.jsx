export default function CallStatusBanner({ status, callId, onView }) {
  if (!status) return null;
  const inProgress = status === "progress";
  return (
    <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4">
      <p className={`font-medium ${inProgress ? "text-green-600" : "text-emerald-700"}`}>
        {inProgress ? "Call in Progress..." : "Call Ended"}
      </p>
      <p className="mt-1 text-sm text-gray-600">Call ID: {callId}</p>
      {inProgress ? (
        <p className="mt-2 text-sm text-gray-500">Checking for transcript every 15s...</p>
      ) : (
        <button type="button" onClick={onView} className="mt-3 text-sm text-teal hover:underline">
          Transcript ready {"->"} View
        </button>
      )}
    </div>
  );
}
