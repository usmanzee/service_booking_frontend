// import React from "react";
// import {
//   HomeOutlined,
//   UserAddOutlined,
//   TableOutlined,
//   LayoutOutlined,
//   DatabaseOutlined,
//   CarOutlined,
//   UserSwitchOutlined,
//   FundProjectionScreenOutlined,
// } from "@ant-design/icons";

// export const storageConstants = {
//   selectedBookingServiceCenter: "selectedBookingServiceCenter",
//   selectedDashboardServiceCenter: "selectedDashboardServiceCenter",
// };

// export const rolesConstants = {
//   SUPER_ADMIN: "SUPER_ADMIN",
//   ADMIN: "ADMIN",
//   RECEPTIONIST: "RECEPTIONIST",
//   SERVICE_ADVISOR: "SERVICE_ADVISOR",
//   SERVICE_TECHNICIAN: "SERVICE_TECHNICIAN",
//   VIEW_ONLY: "VIEW_ONLY",
// };

// export const bookingStatusConstants = {
//   APPOINTMENT_BOOKED: "APPOINTMENT_BOOKED",
//   CUSTOMER_ARRIVED: "CUSTOMER_ARRIVED",
//   WORK_IN_PROGRESS: "WORK_IN_PROGRESS",
//   COMPLETED: "COMPLETED",
//   DELIVERED: "DELIVERED",
//   CANCELLED: "CANCELLED",
//   NO_SHOW: "NO_SHOW",
// };

// export const weekDays = [
//   {
//     value: "Monday",
//     name: "Monday",
//   },
//   {
//     value: "Tuesday",
//     name: "Tuesday",
//   },
//   {
//     value: "Wednesday",
//     name: "Wednesday",
//   },
//   {
//     value: "Thursday",
//     name: "Thursday",
//   },
//   {
//     value: "Friday",
//     name: "Friday",
//   },
//   {
//     value: "Saturday",
//     name: "Saturday",
//   },
//   {
//     value: "Sunday",
//     name: "Sunday",
//   },
// ];

// export const pgRoutes = (roleCode, selectedBrand) => {
//   const receiptionRoutes = [
//     { name: "Dashboard", path: "/", icon: <HomeOutlined /> },
//     {
//       name: "Today Services",
//       path: `/services?brandCode=${selectedBrand?.brandCode}`,
//       icon: <FundProjectionScreenOutlined />,
//     },
//     {
//       name: "Staff Management",
//       path: "/staff-management",
//       icon: <UserSwitchOutlined />,
//     },
//     { name: "Bookings", path: "/bookings", icon: <TableOutlined /> },
//     {
//       name: "Bookings(Search)",
//       path: "/day-view-bookings",
//       icon: <LayoutOutlined />,
//     },
//   ];
//   const serviceAdvisorRoutes = [
//     {
//       name: "Today Services",
//       path: `/services?brandCode=${selectedBrand?.brandCode}`,
//       icon: <FundProjectionScreenOutlined />,
//     },
//     {
//       name: "Bookings(Search)",
//       path: "/day-view-bookings",
//       icon: <LayoutOutlined />,
//     },
//   ];
//   const serviceTechnicianRoutes = [
//     {
//       name: "Today Services",
//       path: `/services?brandCode=${selectedBrand?.brandCode}`,
//       icon: <FundProjectionScreenOutlined />,
//     },
//     {
//       name: "Bookings(Search)",
//       path: "/day-view-bookings",
//       icon: <LayoutOutlined />,
//     },
//   ];
//   const viewOnlyRoutes = [
//     {
//       name: "Today Services",
//       path: `/services?brandCode=${selectedBrand?.brandCode}`,
//       icon: <FundProjectionScreenOutlined />,
//     },
//     {
//       name: "Bookings(Search)",
//       path: "/day-view-bookings",
//       icon: <LayoutOutlined />,
//     },
//   ];
//   const adminRoutes = [
//     { name: "Dashboard", path: "/", icon: <HomeOutlined /> },
//     {
//       name: "Today Services",
//       path: `/services?brandCode=${selectedBrand?.brandCode}`,
//       icon: <FundProjectionScreenOutlined />,
//     },
//     {
//       name: "Staff Management",
//       path: "/staff-management",
//       icon: <UserSwitchOutlined />,
//     },
//     { name: "Bookings", path: "/bookings", icon: <TableOutlined /> },
//     {
//       name: "Bookings(Search)",
//       path: "/day-view-bookings",
//       icon: <LayoutOutlined />,
//     },
//   ];
//   const superAdminRoutes = [
//     { name: "Dashboard", path: "/", icon: <HomeOutlined /> },
//     {
//       name: "Today Services",
//       path: `/services?brandCode=${selectedBrand?.brandCode}`,
//       icon: <FundProjectionScreenOutlined />,
//     },
//     { name: "Users", path: "/users", icon: <UserAddOutlined /> },
//     // {
//     //   name: "Vehicle Models",
//     //   path: "/vehicle-models",
//     //   icon: <CarOutlined />,
//     // },
//     {
//       name: "Service Centers",
//       path: "/service-centers",
//       icon: <DatabaseOutlined />,
//     },
//     {
//       name: "Staff Management",
//       path: "/staff-management",
//       icon: <UserSwitchOutlined />,
//     },
//     { name: "Bookings", path: "/bookings", icon: <TableOutlined /> },
//     {
//       name: "Bookings(Search)",
//       path: "/day-view-bookings",
//       icon: <LayoutOutlined />,
//     },
//   ];

//   switch (roleCode) {
//     case rolesConstants.SUPER_ADMIN:
//       return superAdminRoutes;
//     case rolesConstants.ADMIN:
//       return adminRoutes;
//     case rolesConstants.RECEPTIONIST:
//       return receiptionRoutes;
//     case rolesConstants.SERVICE_ADVISOR:
//       return serviceAdvisorRoutes;
//     case rolesConstants.SERVICE_TECHNICIAN:
//       return serviceTechnicianRoutes;
//     case rolesConstants.VIEW_ONLY:
//       return viewOnlyRoutes;
//     default:
//       return receiptionRoutes;
//   }
// };

import React from "react";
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
