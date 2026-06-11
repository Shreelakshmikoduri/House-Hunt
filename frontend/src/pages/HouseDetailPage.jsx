import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api/api";

export default function HouseDetailPage() {
  const { id } = useParams();
  const [house, setHouse] = useState(null);
  const [message, setMessage] = useState("");
  const [type, setType] = useState("inquiry");
  const [info, setInfo] = useState("");

  useEffect(() => {
    const fetchHouse = async () => {
      const res = await API.get(`/houses/${id}`);
      setHouse(res.data);
    };
    fetchHouse();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setInfo("");
    try {
      await API.post("/bookings", { houseId: id, type, message });
      setInfo("Request sent to owner!");
      setMessage("");
    } catch (err) {
      setInfo(err.response?.data?.message || "Failed to send request");
    }
  };

  if (!house) return <div style={{ padding: 20 }}>Loading...</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2>{house.title}</h2>
      <p>{house.location} • ₹{house.price} • {house.bedrooms} bed</p>
      <p>{house.description}</p>

      <h3>Contact Owner</h3>
      {info && <div>{info}</div>}
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 8, width: 400 }}>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="inquiry">Inquiry</option>
          <option value="booking">Booking</option>
        </select>
        <textarea placeholder="Your message" value={message} onChange={(e) => setMessage(e.target.value)} />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
