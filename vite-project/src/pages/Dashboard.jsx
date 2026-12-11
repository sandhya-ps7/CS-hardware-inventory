import { useEffect, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import toast from "react-hot-toast";
import api from "../api/axios";
import Navbar from "../components/Navbar";

const COLORS = { Working: "#16a34a", Faulty: "#dc2626", "Under Repair": "#eab308", Retired: "#6b7280" };

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/dashboard/summary").then((r) => setData(r.data)).catch(() => toast.error("Dashboard load failed"));
  }, []);

  const downloadExcel = async () => {
    try {
      const res = await api.get("/reports/inventory.xlsx", { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "inventory.xlsx";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Excel download failed");
    }
  };

  if (!data) return <div className="p-6 max-w-6xl mx-auto"><Navbar />Loading...</div>;

  const count = (s) => data.byStatus.find((x) => x._id === s)?.count || 0;
  const statusData = data.byStatus.map((x) => ({ name: x._id, value: x.count }));
  const typeData = data.byType.map((x) => ({ name: x._id, count: x.count }));
  const labData = data.byLab.map((x) => ({ name: x.name, count: x.count }));

  const stat = (label, value, color) => (
    <div className="bg-white rounded-xl shadow p-5">
      <div className="text-sm text-slate-500">{label}</div>
      <div className={`text-3xl font-bold mt-1 ${color}`}>{value}</div>
    </div>
  );

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <Navbar />

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Dashboard</h2>
        <button onClick={downloadExcel} className="bg-green-600 text-white px-4 py-2 rounded">
          Download Excel
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {stat("Total Assets", data.total, "text-blue-700")}
        {stat("Working", count("Working"), "text-green-600")}
        {stat("Faulty / Under Repair", count("Faulty") + count("Under Repair"), "text-red-600")}
        {stat("Open Complaints", data.openComplaints, "text-yellow-600")}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow p-4">
          <h3 className="font-semibold mb-2">Assets by Status</h3>
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={95} label>
                  {statusData.map((s) => <Cell key={s.name} fill={COLORS[s.name] || "#2563eb"} />)}
                </Pie>
                <Tooltip /><Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-4">
          <h3 className="font-semibold mb-2">Assets by Lab</h3>
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={labData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip />
                <Bar dataKey="count" fill="#1d4ed8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-4 md:col-span-2">
          <h3 className="font-semibold mb-2">Assets by Type</h3>
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={typeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip />
                <Bar dataKey="count" fill="#0891b2" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}