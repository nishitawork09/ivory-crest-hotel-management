import { useEffect, useState } from "react";
import "./Ourrooms.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "https://ivory-crest-backend.onrender.com/api";

export default function Ourrooms({ showButton }) {
  const nav = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [wishlistError, setWishlistError] = useState("");

  useEffect(() => {
    const checkin = localStorage.getItem("checkin");
    const checkout = localStorage.getItem("checkout");
    const url = checkin && checkout
      ? `${API}/rooms/available?checkin=${encodeURIComponent(checkin)}&checkout=${encodeURIComponent(checkout)}`
      : `${API}/rooms`;

    fetch(url)
      .then((res) => { if (!res.ok) throw new Error("Unable to load rooms"); return res.json(); })
      .then((data) => {
        const seen = new Set();
        const unique = (Array.isArray(data) ? data : []).sort((a, b) => a.price - b.price).filter((room) => {
          if (seen.has(room.title)) return false;
          seen.add(room.title);
          return true;
        });
        setRooms(unique);
      })
      .catch((error) => console.error("Room loading error:", error));

    const token = localStorage.getItem("token");
    if (token) {
      axios.get(`${API}/wishlist`, { headers: { Authorization: `Bearer ${token}` } })
        .then((response) => setSavedIds((response.data || []).map((room) => room._id)))
        .catch((error) => console.error("Wishlist status error:", error));
    }
  }, []);

  function handleBooking(room) {
    localStorage.setItem("selectedRoom", JSON.stringify(room));
    nav(localStorage.getItem("token") ? "/Bookingform" : "/auth");
  }

  async function toggleWishlist(room) {
    const token = localStorage.getItem("token");
    if (!token) { nav("/auth"); return; }
    const isSaved = savedIds.includes(room._id);
    try {
      setWishlistError("");
      if (isSaved) {
        await axios.delete(`${API}/wishlist/${room._id}`, { headers: { Authorization: `Bearer ${token}` } });
        setSavedIds((current) => current.filter((id) => id !== room._id));
      } else {
        await axios.post(`${API}/wishlist/${room._id}`, {}, { headers: { Authorization: `Bearer ${token}` } });
        setSavedIds((current) => [...current, room._id]);
      }
    } catch (error) {
      setWishlistError(error.response?.data?.message || "Wishlist update failed. Please try again.");
    }
  }

  return (
    <>
      <div className="section-title"><h3>Our Rooms</h3></div>
      {wishlistError && <p role="alert" style={{ textAlign: "center", color: "#b33" }}>{wishlistError}</p>}
      <div className="rooms-container">
        {rooms.map((room) => (
          <div className="room-card" key={room._id}>
            <div style={{ position: "relative" }}>
              <img className="room-img" src={room.img} alt={room.title} />
              <button type="button" aria-label={savedIds.includes(room._id) ? "Remove from wishlist" : "Add to wishlist"}
                onClick={() => toggleWishlist(room)}
                style={{ position: "absolute", top: 12, right: 12, width: 42, height: 42, border: 0, borderRadius: "50%", background: "#fff", color: "#a33", fontSize: 25, cursor: "pointer", boxShadow: "0 2px 10px #0003" }}>
                {savedIds.includes(room._id) ? "♥" : "♡"}
              </button>
            </div>
            <div className="room-content">
              <h2 className="room-title">{room.title}</h2>
              <p className="room-desc">{room.desc}</p>
              <h3 className="room-price">₹{room.price} / night</h3>
              <p className="room-capacity">Guests: {room.capacity}</p>
              {showButton && <button className="book-btn" onClick={() => handleBooking(room)}>Book Now</button>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
