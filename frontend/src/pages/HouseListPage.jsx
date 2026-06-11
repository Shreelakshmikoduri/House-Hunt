// frontend/src/pages/HouseListPage.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

export default function HouseListPage() {
  const [filters, setFilters] = useState({
    location: "",
    minPrice: "",
    maxPrice: "",
    bedrooms: "",
  });
  const [houses, setHouses] = useState([]);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleChange = (e) =>
    setFilters({ ...filters, [e.target.name]: e.target.value });

  const fetchHouses = async () => {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params[k] = v;
    });
    try {
      const res = await API.get("/houses", { params });
      setHouses(res.data);
    } catch (err) {
      console.error("Failed to fetch houses", err);
    }
  };

  useEffect(() => {
    fetchHouses();
    // eslint-disable-next-line
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchHouses();
  };

  const canDeleteHouse = (house) => {
    if (!user) return false;
    if (user.role === "admin") return true;
    if (user.role === "owner" && String(house.owner?._id || house.owner) === String(user.id || user._id)) return true;
    return false;
  };

 // const handleDelete = async (houseId) => {
   // if (!confirm("Delete this house? This will also remove related bookings.")) return;
    //try {
      //await API.delete(`/houses/${houseId}`);
      // update UI by removing the house locally
      //setHouses((prev) => prev.filter((h) => h._id !== houseId));
      //alert("House deleted");
    //} catch (err) {
      //alert("hi",err.response?.data?.message || "Failed to delete house");
      //console.error(err);
    //}
  //};

  return (
    <div style={{ padding: 20 }}>
      <h2>Search Houses</h2>
      <form onSubmit={handleSearch} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input
          name="location"
          placeholder="Location"
          value={filters.location}
          onChange={handleChange}
        />
        <input
          name="minPrice"
          type="number"
          placeholder="Min Price"
          value={filters.minPrice}
          onChange={handleChange}
        />
        <input
          name="maxPrice"
          type="number"
          placeholder="Max Price"
          value={filters.maxPrice}
          onChange={handleChange}
        />
        <input
          name="bedrooms"
          type="number"
          placeholder="Bedrooms"
          value={filters.bedrooms}
          onChange={handleChange}
        />
        <button type="submit">Search</button>
      </form>

      <div>
        {houses.map((h) => (
          <div
            key={h._id}
            style={{ border: "1px solid #ccc", margin: "10px", padding: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}
          >
            <div style={{ cursor: "pointer" }} onClick={() => navigate(`/houses/${h._id}`)}>
              <h3>{h.title}</h3>
              <p>{h.location}</p>
              <p>₹{h.price}</p>
              <p>{h.bedrooms} bedrooms</p>
            </div>

           
          </div>
        ))}
      </div>
    </div>
  );
}
