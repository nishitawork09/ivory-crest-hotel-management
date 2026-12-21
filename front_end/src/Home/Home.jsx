
import "./Home.css";
import { useNavigate } from "react-router-dom";
import Abtus from "../abtus/Abtus";
import Ourrooms from "../ourrooms/Ourrooms";
import Amenities from "../Amenities/Amenities";
import Footer from "../Footer/Footer";
import CTA from "../CTA/Cta";
import Profile_avatar from "../profile-avatar/profile-avatar";

export default function Home() {
  const nav = useNavigate();

  function handleExplore() {
    const token = localStorage.getItem("token");

    if (!token) {
      nav("/auth");
    } else {
      nav("/room");
    }
  }

  function handleMyBookings() {
    const token = localStorage.getItem("token");

    if (!token) {
      nav("/auth");
    } else {
      nav("/my-bookings");
    }
  }

  return (
    <>
      <div className="landpage">
        <div className="Home">
          <div className="orb orb1"></div>
          <div className="orb orb2"></div>
          <div className="orb orb3"></div>

          <Profile_avatar />

          <div className="middleTxt">
            <h1>Welcome to IVORY CREST</h1>
            <p>Experience Luxury & Comfort Like Never Before</p>

            <button onClick={handleExplore}>
              Explore Rooms
            </button>

            {(localStorage.getItem("role") === "reception" || localStorage.getItem("role") === "admin") && (
              <button
                onClick={() => nav(localStorage.getItem("role") === "admin" ? "/admin" : "/reception")}
                style={{ marginLeft: "15px", backgroundColor: "#5b5141", color: "#fff", padding: "12px 22px", border: "none", cursor: "pointer", fontWeight: "bold" }}
              >
                Staff Dashboard
              </button>
            )}

            <button
              onClick={() => nav(localStorage.getItem("token") ? "/wishlist" : "/auth")}
              style={{ marginLeft: "15px", backgroundColor: "#f4eee2", color: "#211e19", padding: "12px 22px", border: "none", cursor: "pointer", fontWeight: "bold" }}
            >
              ♡ My Wishlist
            </button>

            <button
              onClick={handleMyBookings}
              style={{
                marginLeft: "15px",
                backgroundColor: "#c9aa72",
                color: "#211e19",
                padding: "12px 22px",
                border: "none",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              My Bookings
            </button>
          </div>
        </div>

        <Abtus />
        <Ourrooms />
        <Amenities />
        <CTA />
      </div>

      <Footer />
    </>
  );
}
