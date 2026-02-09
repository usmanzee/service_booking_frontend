import React, { useEffect } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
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
import SearchBookings from "../../Pages/search-bookings";
import CalendarViewBookings from "../../Pages/calendar-view";
import UpdateServiceCenter from "../../Pages/service_centers/update";
import AddBooking from "../../Pages/add_booking";
import UpdateBooking from "../../Pages/update_booking";
import BookingsUpdated from "../../Pages/bookings_updated";
import Recoveries from "../../Pages/recoveries";
import RecoveryInvoices from "../../Pages/recovery-invoices";
import PublicRecoveryPage from "../../Pages/public-recovery";
import InvoicePortal from "../../Pages/invoice-portal";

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
        {/* <Route path="updated-bookings" element={<BookingsUpdated />} /> */}
        <Route
          path="calendar-view-bookings"
          element={<CalendarViewBookings />}
        />
        <Route path="add-booking" element={<AddBooking />} />
        <Route path="update-booking/:id" element={<UpdateBooking />} />
        <Route path="services" element={<Services />} />
        <Route path="search-bookings" element={<SearchBookings />} />
        <Route path="recoveries" element={<Recoveries />} />
        <Route path="recovery-invoices" element={<RecoveryInvoices />} />
      </Route>
      <Route path="/book-service" element={<UserBooking />} />
      <Route path="/recovery-authorization" element={<PublicRecoveryPage />} />
      <Route path="/invoice-portal/:token" element={<InvoicePortal />} />
    </Routes>
  );
};
