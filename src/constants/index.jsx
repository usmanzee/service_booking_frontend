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
  TruckOutlined,
  FileTextOutlined,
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
    path: "/search-bookings",
    icon: <LayoutOutlined />,
  },
  recoveries: {
    name: "Recoveries",
    path: "/recoveries",
    icon: <TruckOutlined />,
    children: [
      {
        key: "recovery-requests",
        name: "Requests",
        path: "/recoveries",
      },
      {
        key: "recovery-invoices",
        name: "Invoices",
        path: "/recovery-invoices",
        icon: <FileTextOutlined />,
      },
    ],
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

// 🔹 Roles that can access recoveries
const recoveryAllowedRoles = [
  rolesConstants.SUPER_ADMIN,
  rolesConstants.ADMIN,
  rolesConstants.RECEPTIONIST,
];

// 🔹 Final function
export const pgRoutes = (roleCode, selectedBrand) => {
  const brandCode = selectedBrand?.brandCode || "";
  const isRecoveryEnabled = selectedBrand?.isRecoveryEnabled || false;

  let baseRoutes =
    routesByRole[roleCode] || routesByRole[rolesConstants.RECEPTIONIST];

  // Add recoveries route if brand has recovery enabled and user has permission
  if (isRecoveryEnabled && recoveryAllowedRoles.includes(roleCode)) {
    baseRoutes = [...baseRoutes, "recoveries"];
  }

  return baseRoutes.map((key) => {
    const route = routesBase[key];

    // Handle routes with children (submenus)
    if (route.children && route.children.length > 0) {
      return {
        ...route,
        path: withBrand(route.path, brandCode),
        children: route.children.map((child) => ({
          ...child,
          path: withBrand(child.path, brandCode),
        })),
      };
    }

    return {
      ...route,
      path: withBrand(route.path, brandCode),
    };
  });
};
