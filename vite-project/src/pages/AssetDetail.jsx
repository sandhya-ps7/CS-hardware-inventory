import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const badge = {
  Working: "bg-green-100 text-green-700",
  Faulty: "bg-red-100 text-red-700",
  "Under Repair": "bg-yellow-100 text-yellow-700",
  Retired: "bg-gray-200 text-gray-600",
};

const cBadge = {
  Open: "bg-red-100 text-red-700",
  "In Progress": "bg-yellow-100 text-yellow-700",
  Resolved: "bg-green-100 text-green-700",
};

const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-IN") : "-");

export default function AssetDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [asset, setAsset] = useState(null);
  const [components, setComponents] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/assets/${id}`)
      .then(({ data }) => {
        setAsset(data.asset);
        setComponents(data.components);
      })
      .catch(() => setError("Asset not found"));
  }, [id]);

  useEffect(() => {
    api.get(`/complaints/asset/${id}`)
      .then((r) => setComplaints(r.data))
      .catch(() => {});
  }, [id]);

  const downloadPdf = async () => {
    try {
      const res = await api.get(`/reports/asset/${id}`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${asset.assetTag}-report.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("PDF download failed");
    }
  };

  if (error) return <div className="p-6">{error} <Link to="/assets" className="text-blue-600">Back</Link></div>;
  if (!asset) return <div className="p-6 text-slate-500">Loading...</div>;

  const complaintUrl = `${window.location.origin}/complaint?asset=${asset.assetTag}`;
  const row = (k, v) => (
    <div className="flex justify-between border-b py-2 text-sm">
      <span className="text-slate-500">{k}</span>
      <span className="font-medium">{v || "-"}</span>
    </div>
  );

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <Navbar />

      <div className="flex justify-between items-center mb-4 bg-blue-700 px-4 py-3 rounded-xl shadow text-white">
        <h1 className="text-2xl font-bold text-white">{asset.assetTag}</h1>
        <div className="flex items-center gap-3 text-sm">
          <button onClick={downloadPdf} className="bg-white text-blue-700 px-3 py-1 rounded">Download PDF</button>
          {user?.role !== "faculty" && (
            <Link to={`/assets/${asset._id}/edit`} className="border border-white/60 px-3 py-1 rounded">Edit</Link>
          )}
          <Link to="/assets" className="border border-white/60 px-3 py-1 rounded">Back</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 bg-white rounded-xl shadow p-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-lg">Details</h2>
            <span className={`px-2 py-1 rounded text-xs ${badge[asset.status]}`}>{asset.status}</span>
          </div>
          {row("Type", asset.type)}
          {row("Brand", asset.brand)}
          {row("Model", asset.model)}
          {row("Serial No", asset.serialNo)}
          {row("Lab", asset.lab?.name)}
          {row("Purchase Date", fmt(asset.purchaseDate))}
          {row("Warranty Expiry", fmt(asset.warrantyExpiry))}
          {row("Cost", asset.cost ? `Rs. ${asset.cost}` : "")}
          {asset.parentAsset && row("Attached to", asset.parentAsset.assetTag)}
          {asset.remarks && row("Remarks", asset.remarks)}

          {asset.type === "PC" && (
            <>
              <h2 className="font-semibold text-lg mt-5 mb-2">Specs</h2>
              {row("CPU", asset.specs?.cpu)}
              {row("RAM", asset.specs?.ram)}
              {row("Storage", asset.specs?.storage)}
              {row("OS", asset.specs?.os)}
            </>
          )}
        </div>

        <div className="bg-white rounded-xl shadow p-5 text-center">
          <h2 className="font-semibold text-lg mb-3">Complaint QR</h2>
          <div className="flex justify-center"><QRCodeSVG value={complaintUrl} size={160} /></div>
          <p className="text-xs text-slate-500 mt-3">Scan karke is asset ki complaint karo</p>
          <button onClick={() => window.print()} className="mt-3 text-blue-600 text-sm">Print label</button>
        </div>
      </div>

      {asset.type === "PC" && (
        <div className="bg-white rounded-xl shadow p-5 mt-4">
          <h2 className="font-semibold text-lg mb-3">Attached Components ({components.length})</h2>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr><th className="p-2">Tag</th><th>Type</th><th>Brand / Model</th><th>Status</th></tr>
            </thead>
            <tbody>
              {components.map((c) => (
                <tr key={c._id} className="border-t">
                  <td className="p-2 font-medium"><Link to={`/assets/${c._id}`} className="text-blue-600">{c.assetTag}</Link></td>
                  <td>{c.type}</td>
                  <td>{c.brand} {c.model}</td>
                  <td><span className={`px-2 py-1 rounded text-xs ${badge[c.status]}`}>{c.status}</span></td>
                </tr>
              ))}
              {!components.length && <tr><td colSpan="4" className="p-4 text-center text-slate-400">No components attached</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <div className="bg-white rounded-xl shadow p-5 mt-4">
        <h2 className="font-semibold text-lg mb-3">Complaint History ({complaints.length})</h2>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-2">Date</th><th>By</th><th>Problem</th><th>Status</th><th>Fix</th></tr>
          </thead>
          <tbody>
            {complaints.map((c) => (
              <tr key={c._id} className="border-t align-top">
                <td className="p-2">{fmt(c.createdAt)}</td>
                <td>{c.submittedBy?.name}<div className="text-xs text-slate-500">{c.submittedBy?.contact}</div></td>
                <td className="max-w-xs">{c.description}</td>
                <td><span className={`px-2 py-1 rounded text-xs ${cBadge[c.status]}`}>{c.status}</span></td>
                <td className="text-xs">{c.resolutionNote || "-"}{c.resolvedAt && <div className="text-slate-500">{fmt(c.resolvedAt)}</div>}</td>
              </tr>
            ))}
            {!complaints.length && <tr><td colSpan="5" className="p-4 text-center text-slate-400">No complaints for this asset</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}