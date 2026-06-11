// frontend/src/pages/AddHousePage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

export default function AddHousePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    location: "",
    price: "",
    bedrooms: "",
    description: "",
    images: "", // comma separated URLs
  });
  const [info, setInfo] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setInfo("");
    try {
      const payload = {
        title: form.title,
        location: form.location,
        price: Number(form.price),
        bedrooms: Number(form.bedrooms),
        description: form.description,
        images: form.images
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await API.post("/houses", payload);
      setInfo("House added successfully!");
      // go to houses list
      setTimeout(() => navigate("/houses"), 800);
    } catch (err) {
      setInfo(err.response?.data?.message || "Failed to add house");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Add House</h2>
      {info && <div style={{ marginBottom: 12, color: info.startsWith("Failed") ? "red" : "green" }}>{info}</div>}
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 8, width: 480 }}>
        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
        <input name="location" placeholder="Location" value={form.location} onChange={handleChange} required />
        <input name="price" type="number" placeholder="Price" value={form.price} onChange={handleChange} required />
        <input name="bedrooms" type="number" placeholder="Bedrooms" value={form.bedrooms} onChange={handleChange} required />
        <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} />
        <input name="images" placeholder="Image URLs (comma separated)" value={form.images} onChange={handleChange} />
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" style={{ padding: "8px 14px" }}>Add House</button>
          <button type="button" onClick={() => navigate("/houses")} style={{ padding: "8px 14px" }}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
