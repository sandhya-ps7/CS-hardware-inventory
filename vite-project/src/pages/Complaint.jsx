import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";

export default function Complaint() {
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    assetTag: params.get("asset") || "",
    name: "", contact: "", description: "", priority: "Medium",
  });
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/complaints", form);
      setDone(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Submit failed");
    } finally {
      setSaving(false);
    }
  };

  const input = "w-full border rounded p-2";

  if (done)
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="bg-white p-8 rounded-xl shadow text-center max-w-sm">
          <h1 className="text-xl font-bold mb-2">Complaint submitted</h1>
          <p className="text-slate-600 mb-4">Technician jaldi dekhega. Dhanyavaad.</p>
          <button onClick={() => { setDone(false); setForm({ ...form, description: "" }); }} className="text-blue-600">
            Ek aur complaint
          </button>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <form onSubmit={submit} className="bg-white p-6 rounded-xl shadow w-full max-w-md space-y-3">
        <h1 className="text-2xl font-bold text-center">Hardware Complaint</h1>
        <input className={input} placeholder="Asset tag (e.g. CS-PC-001)" required value={form.assetTag} onChange={set("assetTag")} />
        <input className={input} placeholder="Aapka naam" required value={form.name} onChange={set("name")} />
        <input className={input} placeholder="Roll no ya email" required value={form.contact} onChange={set("contact")} />
        <select className={input} value={form.priority} onChange={set("priority")}>
          <option>Low</option><option>Medium</option><option>High</option>
        </select>
        <textarea className={input} rows="4" placeholder="Problem kya hai?" required value={form.description} onChange={set("description")} />
        <button disabled={saving} className="w-full bg-blue-600 text-white rounded p-2 disabled:opacity-60">
          {saving ? "Submitting..." : "Submit"}
        </button>
        <div className="text-center text-sm"><Link to="/login" className="text-slate-500">Staff login</Link></div>
      </form>
    </div>
  );
}