import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <main className="ml-60">
        <TopBar />
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
