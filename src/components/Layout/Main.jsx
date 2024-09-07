import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { getProfileAction } from "../../redux/actions";
import ProtectedRoutes from "./ProtectedRoutes";
import AddUser from "../../Pages/users/add_user";
import Login from "../../Pages/login";
import Unauthorized from "../../Pages/unauthorized";
import Auth from "../../Pages/auth";
import Bookings from "../../Pages/bookings";
import Dashboard from "../../Pages/dashboard";
import EditUser from "../../Pages/users/edit_user";
import ServiceCenters from "../../Pages/service_centers";
import VehicleModels from "../../Pages/vehicle_models";
import StaffManagement from "../../Pages/saff_management";
import Services from "../../Pages/services";
import UserBooking from "../../Pages/user_booking";
import DayViewBookings from "../../Pages/bookings(day-view)";
import UpdateServiceCenter from "../../Pages/service_centers/update";
import BookAppointment from "../../Pages/book_appointment";

export const Main = ({ children }) => {
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem("token") ? true : false;

  const location = useLocation();
  const search = location.search;
  let urlParams = new URLSearchParams(search);
  const currentUrl = window.location.pathname;

  useEffect(() => {
    if (urlParams.get("token")) {
      const token = urlParams.get("token");
      //Do Authentication
      if (currentUrl !== "/auth") {
        localStorage.setItem("redirectUrl", currentUrl);
        navigate("/auth?token=" + token);
      }
    }
  }, []);

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" /> : <Login />}
      />
      <Route path="/auth" element={<Auth />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoutes />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="users" element={<AddUser />} />
        <Route path="service-centers" element={<ServiceCenters />} />
        <Route
          path="service-centers/update/:code"
          element={<UpdateServiceCenter />}
        />
        <Route path="vehicle-models" element={<VehicleModels />} />
        <Route path="staff-management" element={<StaffManagement />} />
        <Route path="users/edit/:id" element={<EditUser />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="book-appointment" element={<BookAppointment />} />
        <Route path="services" element={<Services />} />
        <Route path="day-view-bookings" element={<DayViewBookings />} />
      </Route>
      <Route path="/book-service" element={<UserBooking />} />
    </Routes>
  );
};
