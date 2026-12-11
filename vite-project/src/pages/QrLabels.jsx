import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

const TYPES = ["PC", "Monitor", "Keyboard", "Mouse", "Projector", "Switch", "Router", "Printer", "UPS"];

export default function QrLabels() {
  const [assets, setAssets] = useState([]);
  const [labs, setLabs] = useState([]);
  const [type, setType] = useState("PC");
  const [lab, setLab] = useState("");

  useEffect(() => {
    api.get("/labs").then((r) => setLabs(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    api.get("/assets", { params: { type, lab, limit: 500 } })
      .then((r) => setAssets(r.data.data))
      .catch(() => {});
  }, [type, lab]);

  const base = window.location.origin;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="print:hidden">
        <Navbar />
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <h2 className="text-xl font-bold mr-auto">QR Labels ({assets.length})</h2>
          <select className="border rounded p-2" value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select className="border rounded p-2" value={lab} onChange={(e) => setLab(e.target.value)}>
            <option value="">All labs</option>
            {labs.map((l) => <option key={l._id} value={l._id}>{l.name}</option>)}
          </select>
          <button onClick={() => window.print()} className="bg-blue-600 text-white px-4 py-2 rounded">
            Print labels
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {assets.map((a) => (
          <div key={a._id} className="border rounded-lg bg-white p-3 text-center break-inside-avoid">
            <div className="flex justify-center">
              <QRCodeSVG value={`${base}/complaint?asset=${a.assetTag}`} size={110} />
            </div>
            <div className="font-bold mt-2">{a.assetTag}</div>
            <div className="text-xs text-slate-500">{a.type}{a.lab?.name ? ` | ${a.lab.name}` : ""}</div>
            <div className="text-[10px] text-slate-400 mt-1">Scan to report a problem</div>
          </div>
        ))}
        {!assets.length && <div className="col-span-full text-center text-slate-400 p-6">No assets found</div>}
      </div>
    </div>
  );
}