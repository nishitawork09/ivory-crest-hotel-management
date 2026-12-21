
import { useEffect, useState } from "react";
import axios from "axios";
import { jsPDF } from "jspdf";
import { useNavigate } from "react-router-dom";
import "./MyBookings.css";

const API = import.meta.env.VITE_API_URL || "https://ivory-crest-backend.onrender.com/api";

export default function MyBookings() {
  const nav = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [openReview, setOpenReview] = useState(null);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  async function fetchBookings() {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get(`${API}/bookings/my`, { headers });
      setBookings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load bookings.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchReviews() {
    try {
      const res = await axios.get(`${API}/reviews/my`, { headers });
      setReviews(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Unable to load reviews:", err);
    }
  }

  useEffect(() => {
    if (!token) {
      nav("/auth");
      return;
    }

    fetchBookings();
    fetchReviews();
  }, []);


  function downloadInvoice(booking) {
    const doc = new jsPDF();
    const id = String(booking._id || "").slice(-8).toUpperCase();
    doc.setFontSize(22);
    doc.text("IVORY CREST", 20, 22);
    doc.setFontSize(12);
    doc.text("Booking Invoice", 20, 32);
    doc.line(20, 38, 190, 38);
    const rows = [
      `Invoice / Booking ID: ${id}`,
      `Guest: ${booking.guestName || booking.userId?.name || localStorage.getItem("name") || "Guest"}`,
      `Room: ${booking.roomId?.title || "Hotel Room"}`,
      `Room Number: ${booking.roomId?.roomNumber || "Assigned"}`,
      `Check-in: ${formatDate(booking.checkin)}`,
      `Check-out: ${formatDate(booking.checkout)}`,
      `Guests: ${booking.guests || 1}`,
      `Nights: ${booking.nights || 0}`,
      `Payment Method: ${booking.paymentMethod || "N/A"}`,
      `Booking Status: ${booking.status || "N/A"}`,
      `Total Paid / Payable: INR ${Number(booking.totalPrice || 0).toLocaleString("en-IN")}`,
    ];
    let y = 52;
    rows.forEach((line) => { doc.text(line, 20, y); y += 11; });
    doc.line(20, y + 2, 190, y + 2);
    doc.setFontSize(9);
    doc.text("Thank you for choosing Ivory Crest.", 20, y + 14);
    doc.save(`Ivory-Crest-Invoice-${id}.pdf`);
  }

  async function cancelBooking(id) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      await axios.put(`${API}/bookings/${id}/cancel`, {}, { headers });
      alert("Booking cancelled successfully!");
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to cancel booking.");
    }
  }

  async function submitReview(bookingId) {
    const rating = ratings[bookingId] || 0;
    const comment = comments[bookingId] || "";

    if (rating < 1 || rating > 5) {
      alert("Please select a star rating.");
      return;
    }

    if (!comment.trim()) {
      alert("Please write your review.");
      return;
    }

    try {
      setSubmitting(true);

      const res = await axios.post(
        `${API}/reviews`,
        {
          bookingId,
          rating,
          comment: comment.trim(),
        },
        { headers }
      );

      alert(res.data.message || "Review submitted successfully!");

      setOpenReview(null);
      await fetchReviews();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to submit review.");
    } finally {
      setSubmitting(false);
    }
  }

  const filteredBookings = bookings.filter((booking) => {
    if (filter === "All") return true;
    if (filter === "Upcoming") return booking.status === "Booked";
    if (filter === "Completed") return booking.status === "Checked-Out";
    if (filter === "Cancelled") return booking.status === "Cancelled";
    if (filter === "Checked-In") return booking.status === "Checked-In";
    return true;
  });

  function formatDate(date) {
    if (!date) return "N/A";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function statusClass(status) {
    return status?.toLowerCase().replace(/\s+/g, "-");
  }

  function getReview(bookingId) {
    return reviews.find(
      (review) => String(review.bookingId) === String(bookingId)
    );
  }

  return (
    <div className="mybookings-page">
      <header className="mybookings-header">
        <div>
          <h1>Ivory Crest</h1>
          <p>My Bookings</p>
        </div>

        <button onClick={() => nav("/room")}>Explore Rooms</button>
      </header>

      <main className="mybookings-container">
        <div className="mybookings-heading">
          <span>YOUR JOURNEY WITH US</span>
          <h2>My Reservations</h2>
          <p>Manage and view all your hotel reservations.</p>
        </div>

        <div className="booking-filters">
          {["All", "Upcoming", "Checked-In", "Completed", "Cancelled"].map(
            (item) => (
              <button
                key={item}
                className={filter === item ? "active-filter" : ""}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            )
          )}
        </div>

        {loading ? (
          <div className="booking-message">Loading your bookings...</div>
        ) : error ? (
          <div className="booking-message error-message">
            {error}
            <button onClick={fetchBookings}>Try Again</button>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="empty-bookings">
            <h3>No Bookings Found</h3>
            <p>You don't have any reservations in this category yet.</p>
            <button onClick={() => nav("/room")}>Book Your Stay</button>
          </div>
        ) : (
          <div className="booking-list">
            {filteredBookings.map((booking) => {
              const existingReview = getReview(booking._id);

              return (
                <div className="booking-card" key={booking._id}>
                  <div className="booking-card-top">
                    <div>
                      <span className="booking-label">BOOKING ID</span>
                      <h3>#{booking._id.slice(-8).toUpperCase()}</h3>
                    </div>

                    <span
                      className={`booking-status ${statusClass(booking.status)}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="booking-room">
                    <div>
                      <span className="booking-label">ROOM DETAILS</span>
                      <h2>{booking.roomId?.title || "Hotel Room"}</h2>
                      <p>
                        Room No: {booking.roomId?.roomNumber || "Assigned"}
                      </p>
                    </div>
                  </div>

                  <div className="booking-details-grid">
                    <div>
                      <span className="booking-label">CHECK-IN</span>
                      <strong>{formatDate(booking.checkin)}</strong>
                    </div>

                    <div>
                      <span className="booking-label">CHECK-OUT</span>
                      <strong>{formatDate(booking.checkout)}</strong>
                    </div>

                    <div>
                      <span className="booking-label">GUESTS</span>
                      <strong>{booking.guests || "N/A"}</strong>
                    </div>

                    <div>
                      <span className="booking-label">NIGHTS</span>
                      <strong>{booking.nights || 0}</strong>
                    </div>
                  </div>

                  <div className="booking-card-bottom">
                    <div>
                      <span className="booking-label">TOTAL AMOUNT</span>
                      <h2>
                        ₹
                        {Number(booking.totalPrice || 0).toLocaleString("en-IN")}
                      </h2>
                      <p>Payment: {booking.paymentMethod || "N/A"}</p>
                    </div>

                    <button className="write-review-btn" onClick={() => downloadInvoice(booking)}>⬇ Download Invoice</button>

                    {booking.status === "Booked" && (
                      <button
                        className="cancel-booking-btn"
                        onClick={() => cancelBooking(booking._id)}
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>

                  {booking.status === "Checked-Out" && (
                    <div className="review-section">
                      {existingReview ? (
                        <div className="submitted-review">
                          <h3>Your Review</h3>
                          <div className="review-stars">
                            {"★".repeat(existingReview.rating)}
                            {"☆".repeat(5 - existingReview.rating)}
                          </div>
                          <p>{existingReview.comment}</p>
                          <span>Thank you for your feedback!</span>
                        </div>
                      ) : (
                        <>
                          <h3>How was your stay?</h3>
                          <p>Share your experience with Ivory Crest.</p>

                          <button
                            className="write-review-btn"
                            onClick={() =>
                              setOpenReview(
                                openReview === booking._id ? null : booking._id
                              )
                            }
                          >
                            {openReview === booking._id
                              ? "Close Review"
                              : "⭐ Write a Review"}
                          </button>

                          {openReview === booking._id && (
                            <div className="review-form">
                              <label>Your Rating</label>

                              <div className="star-selector">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    type="button"
                                    key={star}
                                    className={
                                      star <= (ratings[booking._id] || 0)
                                        ? "selected-star"
                                        : ""
                                    }
                                    onClick={() =>
                                      setRatings((prev) => ({
                                        ...prev,
                                        [booking._id]: star,
                                      }))
                                    }
                                  >
                                    ★
                                  </button>
                                ))}
                              </div>

                              <label htmlFor={`review-${booking._id}`}>
                                Your Feedback
                              </label>

                              <textarea
                                id={`review-${booking._id}`}
                                rows="4"
                                maxLength="1000"
                                placeholder="Tell us about your stay..."
                                value={comments[booking._id] || ""}
                                onChange={(e) =>
                                  setComments((prev) => ({
                                    ...prev,
                                    [booking._id]: e.target.value,
                                  }))
                                }
                              />

                              <button
                                className="submit-review-btn"
                                disabled={submitting}
                                onClick={() => submitReview(booking._id)}
                              >
                                {submitting ? "Submitting..." : "Submit Review"}
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
