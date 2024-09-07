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
} from "@ant-design/icons";

export const storageConstants = {
  selectedBookingServiceCenter: "selectedBookingServiceCenter",
  selectedDashboardServiceCenter: "selectedDashboardServiceCenter",
};

export const roles = [
  { id: 1, name: "ADMIN" },
  { id: 2, name: "USER" },
  { id: 3, name: "SERVICE_ADVISOR" },
  { id: 4, name: "SERVICE_TECHNICIAN" },
];

export const weekDays = [
  {
    value: "Monday",
    name: "Monday",
  },
  {
    value: "Tuesday",
    name: "Tuesday",
  },
  {
    value: "Wednesday",
    name: "Wednesday",
  },
  {
    value: "Thursday",
    name: "Thursday",
  },
  {
    value: "Friday",
    name: "Friday",
  },
  {
    value: "Saturday",
    name: "Saturday",
  },
  {
    value: "Sunday",
    name: "Sunday",
  },
];

export const pgRoutes = (roleId) => {
  const userRoutes = [
    {
      name: "Services",
      path: "/services",
      icon: <FundProjectionScreenOutlined />,
    },
    { name: "Bookings", path: "/bookings", icon: <TableOutlined /> },
    {
      name: "Bookings(Search)",
      path: "/day-view-bookings",
      icon: <LayoutOutlined />,
    },
  ];
  const adminRoutes = [
    { name: "Dashboard", path: "/", icon: <HomeOutlined /> },
    {
      name: "Services",
      path: "/services",
      icon: <FundProjectionScreenOutlined />,
    },
    { name: "Users", path: "/users", icon: <UserAddOutlined /> },
    {
      name: "Vehicle Models",
      path: "/vehicle-models",
      icon: <CarOutlined />,
    },
    {
      name: "Service Centers",
      path: "/service-centers",
      icon: <DatabaseOutlined />,
    },
    {
      name: "Staff Management",
      path: "/staff-management",
      icon: <UserSwitchOutlined />,
    },
    { name: "Bookings", path: "/bookings", icon: <TableOutlined /> },
    {
      name: "Bookings(Search)",
      path: "/day-view-bookings",
      icon: <LayoutOutlined />,
    },
  ];

  switch (roleId) {
    case 1:
      return adminRoutes;
    case 2:
      return userRoutes;
    case 3:
      return userRoutes;
    case 4:
      return userRoutes;
    default:
      return userRoutes;
  }
};
