
import { Routes, Route } from "react-router-dom";

import Auth from "./auth/Auth";
import Home from "./Home/Home";
import Rooms from "./Rooms/Rooms";
import Bookingform from "./Bookingform/Bookingform";
import Payment from "./Payment/Payment";
import Confirmation from "./Confirmation/Confirmation";
import ProtectedRoute from "./ProtectedRoute/ProtectedRoute";
import Admin from "./Admin/Admin_main/Admin";
import ReceptionDashboard from "./reception/ReceptionDashboard";
import UserInfo from "./UserInfo/UserInfo";
import EditProfile from "./editProfile/editProfile";
import MyBookings from "./MyBookings/MyBookings";
import Wishlist from "./Wishlist/Wishlist";

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/auth" element={<Auth />} />

        {/* USER PAGES */}

        <Route
          path="/room"
          element={
            <ProtectedRoute>
              <Rooms />
            </ProtectedRoute>
          }
        />

        <Route
          path="/Bookingform"
          element={
            <ProtectedRoute>
              <Bookingform />
            </ProtectedRoute>
          }
        />

        <Route
          path="/Payment"
          element={
            <ProtectedRoute>
              <Payment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/Confirmation"
          element={
            <ProtectedRoute>
              <Confirmation />
            </ProtectedRoute>
          }
        />

        {/* MY BOOKINGS PAGE */}

        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          }
        />

        {/* ADMIN PAGE */}

        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly={true}>
              <Admin />
            </ProtectedRoute>
          }
        />

        {/* RECEPTION PAGE */}

        <Route
          path="/reception"
          element={
            <ProtectedRoute receptionOnly={true}>
              <ReceptionDashboard />
            </ProtectedRoute>
          }
        />

        {/* USER PROFILE */}

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <UserInfo />
            </ProtectedRoute>
          }
        />

        <Route
          path="/EditProfile"
          element={<EditProfile />}
        />
      </Routes>
    </>
  );
}

export default App;
