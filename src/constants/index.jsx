import {
  HomeOutlined,
  UserAddOutlined,
  TableOutlined,
  LayoutOutlined,
  DatabaseOutlined,
  CarOutlined,
  UserSwitchOutlined,
  FundProjectionScreenOutlined,
  CalendarOutlined,
} from "@ant-design/icons";

export const storageConstants = {
  selectedBookingServiceCenter: "selectedBookingServiceCenter",
  selectedDashboardServiceCenter: "selectedDashboardServiceCenter",
};

export const rolesConstants = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  RECEPTIONIST: "RECEPTIONIST",
  SERVICE_ADVISOR: "SERVICE_ADVISOR",
  SERVICE_TECHNICIAN: "SERVICE_TECHNICIAN",
  VIEW_ONLY: "VIEW_ONLY",
};

export const bookingStatusConstants = {
  APPOINTMENT_BOOKED: "APPOINTMENT_BOOKED",
  CUSTOMER_ARRIVED: "CUSTOMER_ARRIVED",
  WORK_IN_PROGRESS: "WORK_IN_PROGRESS",
  COMPLETED: "COMPLETED",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
  NO_SHOW: "NO_SHOW",
};

export const weekDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
].map((day) => ({ value: day, name: day }));

// 🔹 Helper to append brandCode to any path
const withBrand = (path, brandCode) =>
  `${path}${path.includes("?") ? "&" : "?"}brandCode=${brandCode}`;

// 🔹 Base route definitions (without brandCode)
const routesBase = {
  dashboard: { name: "Dashboard", path: "/", icon: <HomeOutlined /> },
  todayServices: {
    name: "Today Services",
    path: "/services",
    icon: <FundProjectionScreenOutlined />,
  },
  users: { name: "Users", path: "/users", icon: <UserAddOutlined /> },
  serviceCenters: {
    name: "Service Centers",
    path: "/service-centers",
    icon: <DatabaseOutlined />,
  },
  staffManagement: {
    name: "Staff Management",
    path: "/staff-management",
    icon: <UserSwitchOutlined />,
  },
  bookings: { name: "Bookings", path: "/bookings", icon: <TableOutlined /> },
  // calendarView: {
  //   name: "Calendar View",
  //   path: "/calendar-view-bookings",
  //   icon: <CalendarOutlined />,
  // },
  bookingSearch: {
    name: "Bookings(Search)",
    path: "/day-view-bookings",
    icon: <LayoutOutlined />,
  },
};

// 🔹 Routes per role (base keys)
const routesByRole = {
  [rolesConstants.RECEPTIONIST]: [
    "dashboard",
    "todayServices",
    "staffManagement",
    "bookings",
    // "calendarView",
    "bookingSearch",
  ],
  [rolesConstants.SERVICE_ADVISOR]: [
    "todayServices", //"calendarView",
    "bookingSearch",
  ],
  [rolesConstants.SERVICE_TECHNICIAN]: [
    "todayServices",
    // "calendarView",
    "bookingSearch",
  ],
  [rolesConstants.VIEW_ONLY]: [
    "todayServices",
    // "calendarView",
    "bookingSearch",
  ],
  [rolesConstants.ADMIN]: [
    "dashboard",
    "todayServices",
    "staffManagement",
    "bookings",
    // "calendarView",
    "bookingSearch",
  ],
  [rolesConstants.SUPER_ADMIN]: [
    "dashboard",
    "todayServices",
    "users",
    "serviceCenters",
    "staffManagement",
    "bookings",
    // "calendarView",
    "bookingSearch",
  ],
};

// 🔹 Final function
export const pgRoutes = (roleCode, selectedBrand) => {
  const brandCode = selectedBrand?.brandCode || "";

  const baseRoutes =
    routesByRole[roleCode] || routesByRole[rolesConstants.RECEPTIONIST];

  return baseRoutes.map((key) => {
    const route = routesBase[key];
    return {
      ...route,
      path: withBrand(route.path, brandCode),
    };
  });
};
