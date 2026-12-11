import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";

const empty = { name: "", email: "", password: "", role: "technician" };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => api.get("/users").then((r) => setUsers(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/users", form);
      toast.success("User created");
      setForm(empty);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setSaving(false);
    }
  };

  const resetPassword = async (u) => {
    const password = window.prompt(`${u.name} ka naya password (min 6 characters):`);
    if (!password) return;
    try {
      await api.patch(`/users/${u._id}/password`, { password });
      toast.success("Password updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const remove = async (u) => {
    if (!window.confirm(`${u.name} ko delete karna hai?`)) return;
    try {
      await api.delete(`/users/${u._id}`);
      toast.success("Deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const input = "w-full border rounded p-2";

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Manage Users</h1>
        <Link to="/assets" className="text-blue-600">Back</Link>
      </div>

      <form onSubmit={submit} className="bg-white p-4 rounded-xl shadow grid grid-cols-1 md:grid-cols-5 gap-3 mb-6">
        <input className={input} placeholder="Name" required value={form.name} onChange={set("name")} />
        <input className={input} type="email" placeholder="Email" required value={form.email} onChange={set("email")} />
        <input className={input} type="password" placeholder="Password" required value={form.password} onChange={set("password")} />
        <select className={input} value={form.role} onChange={set("role")}>
          <option value="technician">Technician</option>
          <option value="faculty">Faculty</option>
        </select>
        <button disabled={saving} className="bg-blue-600 text-white rounded p-2 disabled:opacity-60">
          {saving ? "Adding..." : "Add User"}
        </button>
      </form>

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-3">Name</th><th>Email</th><th>Role</th><th>Action</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t">
                <td className="p-3 font-medium">{u.name}</td>
                <td>{u.email}</td>
                <td className="capitalize">{u.role}</td>
                <td>
                  <button onClick={() => resetPassword(u)} className="text-blue-600 mr-3">Reset password</button>
                  {u.role !== "admin" && <button onClick={() => remove(u)} className="text-red-600">Delete</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}