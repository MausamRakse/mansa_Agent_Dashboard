export default function PurposeCard({ option, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex gap-4 rounded-xl bg-white p-5 text-left ${
        selected ? "border-2 border-teal shadow-selected" : "border border-gray-200"
      }`}
    >
      <div className="grid h-11 w-11 place-items-center rounded-lg bg-gray-100 text-xl">{option.icon}</div>
      <div>
        <h4 className="text-base font-semibold">{option.title}</h4>
        <p className="mt-1 text-sm text-gray-500">{option.description}</p>
      </div>
    </button>
  );
}
