# Ivory Crest – Upgrade Notes

This archive is based on the uploaded project and keeps the existing MERN structure.

## Included in this upgrade
- Floating appearance controls on every page: Light/Dark theme, saved in browser localStorage.
- Language selector for English, Hindi and Gujarati. The selector labels are localized; the existing page copy is not yet fully translated.
- Staff Dashboard shortcut appears on the home page for users whose stored role is `admin` or `reception`.
- Booking invoice PDF download on each My Bookings card (uses the existing `jspdf` dependency).
- Personal wishlist: save/unsave room cards, view saved rooms, remove saved rooms, and book directly from the wishlist. This uses authenticated MongoDB-backed API routes.
- Reception dashboard and booking row API URLs now use `VITE_API_URL`, so they can work in local and deployed environments.
- Example environment files are included; real `.env` credentials are intentionally excluded.

## Existing features retained
- Customer login/signup and forgot-password OTP flow.
- Room browsing and booking flow.
- My Bookings, cancellation and reschedule flows already present in the source.
- Admin and Reception route components already present in the source.
- Reception check-in/check-out endpoints and review submission flow already present in the source.

## Run locally
1. Install Node.js LTS.
2. Backend: `cd back_end`, run `npm install`, copy `.env.example` to `.env`, fill in your own values, then run `npm run dev`.
3. Frontend: `cd front_end`, run `npm install`, copy `.env.example` to `.env`, then run `npm run dev`.
4. Open the Vite URL shown in the terminal.

## Important setup notes
- Reception dashboard URL: `/reception`. Sign in with an account whose database role is `reception` or `admin`; normal customer accounts are correctly blocked.
- Admin dashboard URL: `/admin`; requires database role `admin`.
- Set `VITE_API_URL` to your deployed backend API base in Vercel, for example `https://YOUR-RENDER-SERVICE.onrender.com/api`.
- Set a strong unique `JWT_SECRET` in backend environment variables and use the same value consistently across deployments.
- The uploaded archive contained a backend `.env`; it has been removed from this upgraded archive for safety. If those credentials were ever shared, rotate them in MongoDB/Gmail and update Render environment variables.
- The language selector currently provides localized settings controls and a framework for adding translations. Full translation of every existing page is not claimed as complete.
- Wishlist is now included. Online payment gateway integration and room-page public review display are not included; they require provider credentials and further UI integration/testing.

## Build verification
A dependency installation attempt timed out in the build environment, so a complete Vite production build could not be verified here. Run `npm install` followed by `npm run build` in `front_end` on your computer before deployment. Test wishlist add/remove with a logged-in account and confirm the database connection is active.
