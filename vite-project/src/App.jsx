import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Assets from "./pages/Assets";
import AssetForm from "./pages/AssetForm";
import Users from "./pages/Users";
import Complaint from "./pages/Complaint";
import ComplaintList from "./pages/ComplaintList";
import ProtectedRoute from "./components/ProtectedRoute";
import AssetDetail from "./pages/AssetDetail";
import Dashboard from "./pages/Dashboard";
import QrLabels from "./pages/QrLabels";


export default function App() {
  return (
    <Routes>
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/login" element={<Login />} />
      <Route path="/complaint" element={<Complaint />} />
      <Route path="/assets" element={<ProtectedRoute><Assets /></ProtectedRoute>} />
      <Route path="/assets/new" element={<ProtectedRoute roles={["admin", "technician"]}><AssetForm /></ProtectedRoute>} />
      <Route path="/assets/:id" element={<ProtectedRoute><AssetDetail /></ProtectedRoute>} />
      <Route path="/assets/:id/edit" element={<ProtectedRoute roles={["admin", "technician"]}><AssetForm /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute roles={["admin"]}><Users /></ProtectedRoute>} />
      <Route path="/complaints" element={<ProtectedRoute><ComplaintList /></ProtectedRoute>} />
      <Route path="/qr-labels" element={<ProtectedRoute roles={["admin", "technician"]}><QrLabels /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}