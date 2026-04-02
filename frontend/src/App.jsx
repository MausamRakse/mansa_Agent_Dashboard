import { Navigate, Route, Routes } from "react-router-dom";
import Agents from "./pages/Agents";
import CallLogs from "./pages/CallLogs";
import ConfigureAgent from "./pages/ConfigureAgent";
import CreateAgent from "./pages/CreateAgent";
import EditAgent from "./pages/EditAgent";
import SendCall from "./pages/SendCall";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/agents" />} />
      <Route path="/agents" element={<Agents />} />
      <Route path="/agents/create" element={<CreateAgent />} />
      <Route path="/agents/create/configure" element={<ConfigureAgent />} />
      <Route path="/agents/:id/edit" element={<EditAgent />} />
      <Route path="/send-call" element={<SendCall />} />
      <Route path="/call-logs" element={<CallLogs />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  );
}
