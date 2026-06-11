import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import HouseListPage from "./pages/HouseListPage";
import HouseDetailPage from "./pages/HouseDetailPage";
import OwnerDashboard from "./pages/OwnerDashboard";
import UserDashboard from "./pages/UserDashboard";
import AddHousePage from "./pages/AddHousePage";
import EditHousePage from "./pages/EditHousePage";

export default function App() {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/houses" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/houses" element={<HouseListPage />} />
        <Route path="/houses/:id" element={<HouseDetailPage />} />
        <Route path="/owner" element={<OwnerDashboard />} />
        <Route path="/user" element={<UserDashboard />} />
        <Route path="/owner/add-house" element={<AddHousePage />} />
        <Route path="/owner/edit-house/:id" element={<EditHousePage />} />

        {/* placeholder owner/admin pages can be added later */}
      </Routes>
    </div>
  );
}
