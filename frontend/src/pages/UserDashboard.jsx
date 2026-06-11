// frontend/src/pages/UserDashboard.jsx
import React, { useEffect, useState } from "react";
import API from "../api/api";
import { useNavigate } from "react-router-dom";

export default function UserDashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState("");
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const fetchMy = async () => {
    setLoading(true);
    try {
      const res = await API.get("/bookings/me");
      setBookings(res.data || []);
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
      } else {
        setInfo(err?.response?.data?.message || "Failed to load your requests");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMy();
    // eslint-disable-next-line
  }, []);

  const handleReply = async (bookingId, text, clearFn) => {
    if (!text || text.trim() === "") return alert("Enter a message");
    try {
      const res = await API.post(`/bookings/${bookingId}/reply`, { text });
      // update booking in local state with returned booking (populated)
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? res.data : b)));
      setInfo("Reply sent");
      if (typeof clearFn === "function") clearFn();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to send reply");
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm("Remove this request? This will delete it permanently.")) return;
    try {
      await API.delete(`/bookings/${id}`);
      setBookings((prev) => prev.filter((b) => b._id !== id));
      setInfo("Request removed");
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  if (loading) return <div style={{ padding: 20 }}>Loading...</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Your Inquiries & Bookings</h2>
      {info && <div style={{ color: "green", marginBottom: 12 }}>{info}</div>}
      {bookings.length === 0 && <div>You haven't made any inquiries or bookings yet.</div>}
      <div style={{ marginTop: 12 }}>
        {bookings.map((b) => (
          <BookingThread
            key={b._id}
            booking={b}
            currentUser={currentUser}
            onReply={(text, clear) => handleReply(b._id, text, clear)}
            onRemove={() => handleRemove(b._id)}
          />
        ))}
      </div>
    </div>
  );
}

function BookingThread({ booking, currentUser, onReply, onRemove }) {
  const [text, setText] = useState("");
  const { house, status, type, messages = [], createdAt } = booking;

  const clear = () => setText("");

  return (
    <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8, marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 700 }}>{house?.title}</div>
          <div style={{ color: "#666" }}>{house?.location} • ₹{house?.price}</div>
          <div style={{ marginTop: 6 }}>Status: <strong>{status}</strong> • Type: {type}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <small>Created</small>
          <div>{new Date(createdAt).toLocaleString()}</div>
        </div>
      </div>

      <div style={{ marginTop: 8 }}>
        <strong>Conversation:</strong>
        {messages.length === 0 && <div style={{ marginTop: 6 }}>No messages yet.</div>}
        {messages.map((m, i) => (
          <div key={i} style={{ marginTop: 8 }}>
            <small style={{ color: "#666" }}>{m.from.toUpperCase()} • {new Date(m.createdAt).toLocaleString()}</small>
            <div style={{ padding: 8, borderRadius: 6, background: m.from === "owner" ? "#eef" : m.from === "system" ? "#f5f5f5" : "#fff", marginTop: 6 }}>
              {m.text}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 12 }}>
        <textarea
          rows={3}
          placeholder="Write a reply..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ width: "100%" }}
        />
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button onClick={() => onReply(text, clear)}>Send Reply</button>
          {/* show Remove only if booking is rejected or current user is owner/admin/creator (optional UX) */}
          {(booking.status === "rejected" || String(booking.user?._id) === String(currentUser?.id || currentUser?._id) || String(booking.owner?._id) === String(currentUser?.id || currentUser?._id) || currentUser?.role === "admin") && (
            <button onClick={onRemove} style={{ background: "#fff", border: "1px solid #f66", color: "#c00" }}>Remove</button>
          )}
        </div>
      </div>
    </div>
  );
}
