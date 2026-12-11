import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";

const TYPES = ["PC", "Monitor", "Keyboard", "Mouse", "RAM", "HDD", "SSD", "Projector", "Switch", "Router", "Printer", "UPS", "Other"];
const STATUSES = ["Working", "Faulty", "Under Repair", "Retired"];

const empty = {
  assetTag: "", type: "PC", brand: "", model: "", serialNo: "", status: "Working",
  lab: "", parentAsset: "", purchaseDate: "", warrantyExpiry: "", cost: "", remarks: "",
  specs: { cpu: "", ram: "", storage: "", os: "" },
};

const d = (v) => (v ? String(v).slice(0, 10) : "");

export default function AssetForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [labs, setLabs] = useState([]);
  const [pcs, setPcs] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/labs").then((r) => setLabs(r.data));
    api.get("/assets", { params: { type: "PC", limit: 100 } }).then((r) => setPcs(r.data.data));
  }, []);

  useEffect(() => {
    if (!id) return;
    api.get(`/assets/${id}`).then(({ data }) => {
      const a = data.asset;
      setForm({
        ...empty, ...a,
        lab: a.lab?._id || "",
        parentAsset: a.parentAsset?._id || "",
        purchaseDate: d(a.purchaseDate),
        warrantyExpiry: d(a.warrantyExpiry),
        cost: a.cost ?? "",
        specs: { ...empty.specs, ...(a.specs || {}) },
      });
    });
  }, [id]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setSpec = (k) => (e) => setForm({ ...form, specs: { ...form.specs, [k]: e.target.value } });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    // khali strings hata do (unique serialNo aur ObjectId fields ke liye zaroori)
    const payload = {};
    Object.entries(form).forEach(([k, v]) => {
      if (["_id", "__v", "createdAt", "updatedAt"].includes(k)) return;
      if (k === "specs") payload.specs = v;
      else if (v !== "") payload[k] = v;
    });
    if (!form.parentAsset) payload.parentAsset = null;
    try {
      if (id) await api.put(`/assets/${id}`, payload);
      else await api.post("/assets", payload);
      toast.success(id ? "Asset updated" : "Asset added");
      navigate("/assets");
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const input = "w-full border rounded p-2";
  const label = "block text-sm text-slate-600 mb-1";

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">{id ? "Edit Asset" : "Add Asset"}</h1>
        <Link to="/assets" className="text-blue-600">Back</Link>
      </div>

      <form onSubmit={submit} className="bg-white p-6 rounded-xl shadow grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><label className={label}>Asset Tag *</label>
          <input className={input} required value={form.assetTag} onChange={set("assetTag")} placeholder="CS-PC-031" /></div>
        <div><label className={label}>Type *</label>
          <select className={input} value={form.type} onChange={set("type")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div><label className={label}>Brand</label><input className={input} value={form.brand} onChange={set("brand")} /></div>
        <div><label className={label}>Model</label><input className={input} value={form.model} onChange={set("model")} /></div>
        <div><label className={label}>Serial No</label><input className={input} value={form.serialNo} onChange={set("serialNo")} /></div>
        <div><label className={label}>Status</label>
          <select className={input} value={form.status} onChange={set("status")}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div><label className={label}>Lab</label>
          <select className={input} value={form.lab} onChange={set("lab")}>
            <option value="">-- none --</option>{labs.map((l) => <option key={l._id} value={l._id}>{l.name}</option>)}</select></div>
        <div><label className={label}>Attached to PC (components ke liye)</label>
          <select className={input} value={form.parentAsset} onChange={set("parentAsset")}>
            <option value="">-- none --</option>
            {pcs.filter((p) => p._id !== id).map((p) => <option key={p._id} value={p._id}>{p.assetTag}</option>)}</select></div>
        <div><label className={label}>Purchase Date</label><input type="date" className={input} value={form.purchaseDate} onChange={set("purchaseDate")} /></div>
        <div><label className={label}>Warranty Expiry</label><input type="date" className={input} value={form.warrantyExpiry} onChange={set("warrantyExpiry")} /></div>
        <div><label className={label}>Cost</label><input type="number" className={input} value={form.cost} onChange={set("cost")} /></div>

        {form.type === "PC" && (
          <div className="md:col-span-2 grid grid-cols-2 gap-4 border-t pt-4">
            <div><label className={label}>CPU</label><input className={input} value={form.specs.cpu} onChange={setSpec("cpu")} /></div>
            <div><label className={label}>RAM</label><input className={input} value={form.specs.ram} onChange={setSpec("ram")} /></div>
            <div><label className={label}>Storage</label><input className={input} value={form.specs.storage} onChange={setSpec("storage")} /></div>
            <div><label className={label}>OS</label><input className={input} value={form.specs.os} onChange={setSpec("os")} /></div>
          </div>
        )}

        <div className="md:col-span-2"><label className={label}>Remarks</label>
          <textarea className={input} rows="2" value={form.remarks} onChange={set("remarks")} /></div>

        <button disabled={saving} className="md:col-span-2 bg-blue-600 text-white rounded p-2 disabled:opacity-60">
          {saving ? "Saving..." : id ? "Update Asset" : "Add Asset"}
        </button>
      </form>
    </div>
  );
}