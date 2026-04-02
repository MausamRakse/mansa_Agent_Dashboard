import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import PurposeCard from "../components/PurposeCard";

const purposes = [
  { key: "leads", icon: "🎯", title: "Leads", description: "Generate and qualify leads through AI-powered conversations." },
  { key: "promotions", icon: "📣", title: "Promotions", description: "Run promotional offers with customers." },
  { key: "customer_care", icon: "🎧", title: "Customer Care", description: "Handle customer queries, complaints, and support requests." },
  { key: "order_booking", icon: "🛒", title: "Order Booking", description: "Take orders and manage bookings through voice agents." },
];

export default function CreateAgent() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState("");

  return (
    <Layout>
      <div className="mx-auto max-w-3xl">
        <button type="button" onClick={() => navigate(-1)} className="mb-5 text-gray-500">
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-[28px] font-bold">What are you looking for?</h1>
        <p className="mt-2 text-sm text-gray-500">Select the primary purpose for your AI agent</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {purposes.map((p) => (
            <PurposeCard key={p.key} option={p} selected={selected === p.key} onClick={() => setSelected(p.key)} />
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            disabled={!selected}
            onClick={() => navigate("/agents/create/configure", { state: { purpose: selected } })}
            className="h-10 rounded-lg bg-teal px-6 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50 hover:bg-teal-hover"
          >
            Continue
          </button>
        </div>
      </div>
    </Layout>
  );
}
