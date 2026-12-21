
const nodemailer = require("nodemailer");
const generateBookingPDF = require("./generateBookingPDF");

// ── Gmail Transporter ─────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

// ── Booking Confirmation Email ────────────────────────────
async function sendBookingConfirmationEmail(booking) {
  const to = booking.guestEmail;
  const name = booking.guestName || "Guest";
  const room = booking.roomId;
  const roomLabel = room?.title || room?.roomNumber || "Your Room";
  const roomNumber = room?.roomNumber || null;

  const pdfBuffer = await generateBookingPDF(booking);

  await transporter.sendMail({
    from: `"Ivory Crest Hotel" <${process.env.MAIL_USER}>`,
    to,
    subject: `Booking Confirmed — ${roomLabel} | Check-in: ${booking.checkin}`,
    html: buildHtml({
      name,
      roomLabel,
      roomNumber,
      bookingId: booking._id,
      checkin: booking.checkin,
      checkout: booking.checkout,
      nights: booking.nights,
      total: booking.totalPrice,
      type: "confirmation",
    }),
    attachments: [
      {
        filename: `IvoryCrest-${booking._id}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  });

  console.log(`[Mailer] Confirmation sent → ${to}`);
}

// ── Check-in Reminder Email ───────────────────────────────
async function sendCheckinReminderEmail(booking) {
  const to = booking.guestEmail;
  const name = booking.guestName || "Guest";
  const room = booking.roomId;
  const roomLabel = room?.title || room?.roomNumber || "Your Room";
  const roomNumber = room?.roomNumber || null;

  if (!to) {
    console.warn(`[Mailer] No guest email for booking ${booking._id}`);
    return;
  }

  const pdfBuffer = await generateBookingPDF(booking);

  await transporter.sendMail({
    from: `"Ivory Crest Hotel" <${process.env.MAIL_USER}>`,
    to,
    subject: `Reminder: Check-in Tomorrow — ${roomLabel}`,
    html: buildHtml({
      name,
      roomLabel,
      roomNumber,
      bookingId: booking._id,
      checkin: booking.checkin,
      checkout: booking.checkout,
      nights: booking.nights,
      total: booking.totalPrice,
      type: "reminder",
    }),
    attachments: [
      {
        filename: `IvoryCrest-${booking._id}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  });

  console.log(`[Mailer] Reminder sent → ${to}`);
}

// ── Forgot Password OTP Email ─────────────────────────────
async function sendPasswordResetOTP(email, otp) {
  await transporter.sendMail({
    from: `"Ivory Crest Hotel" <${process.env.MAIL_USER}>`,
    to: email,
    subject: "Password Reset OTP - Ivory Crest Hotel",

    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 520px;
        margin: auto;
        border: 1px solid #ddc878;
        border-radius: 8px;
        overflow: hidden;
      ">

        <div style="
          background: #1e1a12;
          padding: 25px;
          text-align: center;
        ">
          <h2 style="color: #c1a032; margin: 0;">
            IVORY CREST
          </h2>
          <p style="color: white;">
            Luxury Hotel
          </p>
        </div>

        <div style="
          background: #faf6ed;
          padding: 30px;
          text-align: center;
        ">
          <h2 style="color: #1e1a12;">
            Password Reset Request
          </h2>

          <p style="color: #555;">
            We received a request to reset your password.
            Use the OTP below to continue.
          </p>

          <h1 style="
            color: #b18b32;
            letter-spacing: 10px;
            font-size: 32px;
          ">
            ${otp}
          </h1>

          <p style="color: #555;">
            This OTP is valid for 5 minutes.
          </p>

          <p style="color: #777; font-size: 13px;">
            If you did not request a password reset,
            please ignore this email.
          </p>
        </div>

        <div style="
          background: #f2ece0;
          padding: 15px;
          text-align: center;
        ">
          <p style="color: #a09070; font-size: 11px;">
            Automated email from Ivory Crest Hotel.
            Please do not reply.
          </p>
        </div>

      </div>
    `,
  });

  console.log(`[Mailer] Password reset OTP sent → ${email}`);
}

// ── Shared Booking Email HTML ──────────────────────────────
function buildHtml({
  name,
  roomLabel,
  roomNumber,
  bookingId,
  checkin,
  checkout,
  nights,
  total,
  type,
}) {
  const isReminder = type === "reminder";

  const headerColor = isReminder ? "#c17a22" : "#1e1a12";

  const headerText = isReminder
    ? "Check-In Reminder"
    : "Booking Confirmed";

  const intro = isReminder
    ? `Your check-in at Ivory Crest is tomorrow, ${checkin}.`
    : "Your booking has been confirmed. Your PDF receipt is attached.";

  const closing = isReminder
    ? "See you tomorrow — we can't wait to welcome you!"
    : "We look forward to welcoming you to Ivory Crest.";

  const row = (label, value) => `
    <tr>
      <td style="padding:10px 16px;font-weight:600;color:#6b5c38;font-size:12px;">
        ${label}
      </td>
      <td style="padding:10px 16px;color:#1e1a12;font-size:13px;">
        ${value || "—"}
      </td>
    </tr>
  `;

  return `
    <div style="
      font-family:Georgia,serif;
      max-width:580px;
      margin:auto;
      border:1px solid #ddc878;
      border-radius:4px;
      overflow:hidden;
    ">

      <div style="
        background:${headerColor};
        padding:28px 24px;
        text-align:center;
      ">
        <p style="
          font-family:Arial,sans-serif;
          font-size:11px;
          letter-spacing:3px;
          color:#c1a032;
        ">
          IVORY CREST LUXURY HOTEL
        </p>

        <h2 style="color:#fff;font-weight:normal;">
          ${headerText}
        </h2>
      </div>

      <div style="padding:28px 24px;background:#faf6ed;">

        <p style="color:#2e2718;">
          Dear <strong>${name}</strong>,
        </p>

        <p style="color:#555;font-size:14px;">
          ${intro}
        </p>

        <table style="
          width:100%;
          border-collapse:collapse;
          margin:20px 0;
          background:#fff;
        ">
          ${row("Booking ID", bookingId)}
          ${row("Room", roomLabel)}
          ${row("Room Number", roomNumber)}
          ${row("Check-In", checkin)}
          ${row("Check-Out", checkout)}
          ${row("Nights", nights != null ? `${nights} nights` : null)}
        </table>

        <div style="
          background:#1e1a12;
          padding:14px 20px;
          color:#ffe680;
        ">
          TOTAL PAID (INR):
          ₹${total != null ? Number(total).toLocaleString("en-IN") : "—"}
        </div>

        <p style="color:#6b5c38;font-style:italic;">
          ${closing}
        </p>

      </div>

      <div style="
        background:#f2ece0;
        padding:12px;
        text-align:center;
      ">
        <p style="font-size:11px;color:#a09070;">
          This is an automated email. Please do not reply.
        </p>
      </div>

    </div>
  `;
}

// ── Export All Email Functions ────────────────────────────
module.exports = {
  sendBookingConfirmationEmail,
  sendCheckinReminderEmail,
  sendPasswordResetOTP,
};
