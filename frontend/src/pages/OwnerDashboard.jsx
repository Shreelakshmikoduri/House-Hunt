// frontend/src/pages/OwnerDashboard.jsx
import React, { useEffect, useState } from "react";
import API from "../api/api";
import { useNavigate } from "react-router-dom";

function BookingCard({ booking, onAction, onReply, onDelete }) {
  const { _id, type, messages = [], status, createdAt, user, house } = booking;
  const [reply, setReply] = useState("");

  return (
    <div
      style={{
        border: "1px solid #e2e8f0",
        borderRadius: 8,
        padding: 12,
        marginBottom: 12,
        display: "flex",
        justifyContent: "space-between",
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700 }}>{house?.title}</div>
        <div style={{ color: "#555" }}>
          {house?.location} • ₹{house?.price} • {house?.bedrooms} bed
        </div>

        <div>
          <strong>From:</strong> {user?.name} ({user?.email})
        </div>
        <div>
          <strong>Status:</strong> {status} • {type}
        </div>

        <div style={{ marginTop: 10 }}>
          <strong>Conversation:</strong>
          {messages.map((m, i) => (
            <div key={i} style={{ marginTop: 6 }}>
              <small>
                {m.from.toUpperCase()} •{" "}
                {new Date(m.createdAt).toLocaleString()}
              </small>
              <div
                style={{
                  padding: 8,
                  background:
                    m.from === "owner"
                      ? "#eef"
                      : m.from === "system"
                      ? "#f5f5f5"
                      : "#fff",
                  borderRadius: 6,
                  marginTop: 4,
                }}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
          <button onClick={() => onAction(_id, "accepted")}>Accept</button>
          <button onClick={() => onAction(_id, "rejected")}>Reject</button>

          {/* DELETE BOOKING */}
          <button
            onClick={() => onDelete(_id)}
            style={{
              padding: "6px 12px",
              background: "#fff",
              border: "1px solid #f66",
              color: "#c00",
              borderRadius: 6,
            }}
          >
            Remove
          </button>
        </div>

        <div style={{ marginTop: 12 }}>
          <textarea
            rows={3}
            value={reply}
            placeholder="Reply to user"
            onChange={(e) => setReply(e.target.value)}
            style={{ width: "100%" }}
          />
          <button
            onClick={() => {
              onReply(_id, reply);
              setReply("");
            }}
            style={{ marginTop: 8, padding: "6px 12px" }}
          >
            Send Reply
          </button>
        </div>
      </div>

      <div style={{ width: 140, textAlign: "right" }}>
        <small>Created</small>
        <div>{new Date(createdAt).toLocaleString()}</div>
      </div>
    </div>
  );
}

export default function OwnerDashboard() {
  const [bookings, setBookings] = useState([]);
  const [houses, setHouses] = useState([]); // ⬅ NEW
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState("");
  const navigate = useNavigate();

  const fetchBookings = async () => {
    try {
      const res = await API.get("/bookings/owner");
      setBookings(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchHouses = async () => {
    try {
      const res = await API.get("/houses");
      const user = JSON.parse(localStorage.getItem("user"));
      const ownerHouses = res.data.filter(
        (h) => String(h.owner?._id) === String(user.id)
      );
      setHouses(ownerHouses);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchHouses();
  }, []);

  const handleAction = async (id, status) => {
    try {
      const res = await API.put(`/bookings/${id}/status`, { status });
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? res.data : b))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleReply = async (id, text) => {
    try {
      const res = await API.post(`/bookings/${id}/reply`, { text });
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? res.data : b))
      );
    } catch (err) {
      console.error(err);
    }
  };

  // DELETE BOOKING
  const handleDeleteBooking = async (id) => {
    if (!confirm("Delete booking permanently?")) return;
    try {
      await API.delete(`/bookings/${id}`);
      setBookings((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // DELETE HOUSE
  const handleDeleteHouse = async (id) => {
    if (!confirm("Delete this house permanently?")) return;
    try {
      await API.delete(`/houses/${id}`);
      setHouses((prev) => prev.filter((h) => h._id !== id));
      alert("House deleted successfully.");
    } catch (err) {
      console.error(err);
      alert("Failed to delete house.");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Owner Dashboard</h2>

      {/* ====================== HOUSES SECTION ====================== */}
      <h3 style={{ marginTop: 30 }}>Your Houses</h3>

      {houses.length === 0 && <div>No houses added yet.</div>}

      {houses.map((h) => (
  <div
    key={h._id}
    style={{
      border: "1px solid #ccc",
      padding: 10,
      margin: "10px 0",
      borderRadius: 8,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}
  >
    <div>
      <div style={{ fontWeight: 700 }}>{h.title}</div>
      <div>{h.location}</div>
      <div>₹{h.price}</div>
      <div>{h.bedrooms} bedrooms</div>
    </div>

    <div style={{ display: "flex", gap: 8 }}>
      <button
        onClick={() => navigate(`/owner/edit-house/${h._id}`)}
        style={{
          padding: "6px 12px",
          background: "#fff",
          border: "1px solid #2b6cb0",
          color: "#2b6cb0",
          borderRadius: 6,
          height: 40,
        }}
      >
        Edit House
      </button>
    </div>
  </div>
))}


      {/* ====================== BOOKINGS SECTION ====================== */}
      <h3 style={{ marginTop: 30 }}>Bookings & Inquiries</h3>

      {bookings.length === 0 && <div>No bookings yet.</div>}

      {bookings.map((b) => (
        <BookingCard
          key={b._id}
          booking={b}
          onAction={handleAction}
          onReply={handleReply}
          onDelete={handleDeleteBooking}
        />
      ))}
    </div>
  );
}
