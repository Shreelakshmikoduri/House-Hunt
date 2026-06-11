// frontend/src/pages/EditHousePage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../api/api";

export default function EditHousePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    location: "",
    price: "",
    bedrooms: "",
    description: "",
    images: "", // comma-separated URLs in UI
  });
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState("");

  useEffect(() => {
    const fetchHouse = async () => {
      try {
        const res = await API.get(`/houses/${id}`);
        const h = res.data;
        setForm({
          title: h.title || "",
          location: h.location || "",
          price: h.price != null ? String(h.price) : "",
          bedrooms: h.bedrooms != null ? String(h.bedrooms) : "",
          description: h.description || "",
          images: (h.images || []).join(", "),
        });
      } catch (err) {
        console.error(err);
        setInfo("Failed to load house.");
      } finally {
        setLoading(false);
      }
    };
    fetchHouse();
  }, [id]);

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
      const res = await API.put(`/houses/${id}`, payload);
      setInfo("House updated successfully!");
      setTimeout(() => navigate("/owner"), 900);
    } catch (err) {
      console.error(err);
      setInfo(err.response?.data?.message || "Failed to update house");
    }
  };

  if (loading) return <div style={{ padding: 20 }}>Loading house...</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Edit House</h2>
      {info && <div style={{ marginBottom: 12, color: info.startsWith("Failed") ? "red" : "green" }}>{info}</div>}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 8, width: 600 }}>
        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
        <input name="location" placeholder="Location" value={form.location} onChange={handleChange} required />
        <input name="price" type="number" placeholder="Price" value={form.price} onChange={handleChange} required />
        <input name="bedrooms" type="number" placeholder="Bedrooms" value={form.bedrooms} onChange={handleChange} required />
        <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} />
        <input name="images" placeholder="Image URLs (comma separated)" value={form.images} onChange={handleChange} />
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" style={{ padding: "8px 14px" }}>Save</button>
          <button type="button" onClick={() => navigate("/owner")} style={{ padding: "8px 14px" }}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
