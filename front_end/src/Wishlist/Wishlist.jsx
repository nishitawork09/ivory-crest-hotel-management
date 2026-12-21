import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Wishlist.css";

const API = import.meta.env.VITE_API_URL || "https://ivory-crest-backend.onrender.com/api";

export default function Wishlist() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const loadWishlist = async () => {
    try {
      setError("");
      const response = await axios.get(`${API}/wishlist`, { headers: { Authorization: `Bearer ${token}` } });
      setRooms(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Wishlist load nahi ho payi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) { navigate("/auth"); return; }
    loadWishlist();
  }, []);

  const removeRoom = async (roomId) => {
    try {
      await axios.delete(`${API}/wishlist/${roomId}`, { headers: { Authorization: `Bearer ${token}` } });
      setRooms((current) => current.filter((room) => room._id !== roomId));
    } catch (err) {
      setError(err.response?.data?.message || "Room remove nahi hua.");
    }
  };

  const bookRoom = (room) => {
    localStorage.setItem("selectedRoom", JSON.stringify(room));
    navigate("/Bookingform");
  };

  return (
    <main className="wishlist-page">
      <header className="wishlist-header">
        <button onClick={() => navigate(-1)}>← Back</button>
        <h1>My Wishlist</h1>
        <span>{rooms.length} saved</span>
      </header>
      {loading ? <p className="wishlist-message">Loading your saved rooms...</p> : null}
      {error ? <p className="wishlist-error">{error}</p> : null}
      {!loading && rooms.length === 0 && !error ? (
        <section className="wishlist-empty"><div>♡</div><h2>Your wishlist is empty</h2><p>Save rooms you love and find them here anytime.</p><button onClick={() => navigate("/room")}>Explore Rooms</button></section>
      ) : null}
      <section className="wishlist-grid">
        {rooms.map((room) => (
          <article className="wishlist-card" key={room._id}>
            <img src={room.img} alt={room.title || "Hotel room"} />
            <div className="wishlist-card-content">
              <h2>{room.title}</h2><p>{room.desc}</p>
              <strong>₹{Number(room.price || 0).toLocaleString("en-IN")} / night</strong>
              <div className="wishlist-actions"><button onClick={() => bookRoom(room)}>Book Now</button><button className="wishlist-remove" onClick={() => removeRoom(room._id)}>Remove</button></div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
