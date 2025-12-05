import React from "react";
import { Button, Dropdown } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import * as XLSX from "xlsx";
import dayjs from "dayjs";

export const BookingExportComponent = ({ data, filename = "Bookings" }) => {
  const formatDateTime = (dateTime) => {
    return dateTime ? dayjs(dateTime).format("MMM DD, YYYY hh:mm A") : "---";
  };

  const formatDate = (date) => {
    return date ? dayjs(date).format("MMM DD, YYYY") : "---";
  };

  const formatTime = (time) => {
    if (!time) return "---";
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const prepareExportData = () => {
    return data.map((booking) => {
      // Prepare services list
      const services =
        booking.vehicleOperations && booking.vehicleOperations.length > 0
          ? booking.vehicleOperations
              .map((op) => {
                const hours = op.isExtraService
                  ? op.extraServiceHours
                  : op.timeHours;
                return `${op.name} (${hours}h)`;
              })
              .join(", ")
          : "---";

      return {
        "Booking ID": booking.id || "---",
        "Booking Date": formatDate(booking.bookingDate),
        "Time Slot": `${formatTime(booking.slotStartTime)} - ${formatTime(
          booking.slotEndTime
        )}`,
        Status: booking.statusName || "---",
        "Service Center": booking.serviceCenterName || "---",
        "Customer Name": booking.customerName || "---",
        "Customer Mobile": booking.customerMobile || "---",
        "Customer WhatsApp": booking.customerWhatsAppNumber || "---",
        "Customer Email": booking.customerEmail || "---",
        "Vehicle Reg No": booking.vehicleRegNumber || "---",
        "VIN Number": booking.vinNumber || "---",
        "Vehicle Model": booking.vehicleModelName || "---",
        "Model Year": booking.vehicleModelYear || "---",
        "Mileage (KM)": booking.kmReading || "---",
        "Service Advisor": booking.serviceAdvisorName || "---",
        "Service Advisor Email": booking.serviceAdvisorEmail || "---",
        "Requested Services": services,
        "Booking Source": booking.bookingSource || "---",
        "Walk-in": booking.isWalkin ? "Yes" : "No",
        "Carry Forward From":
          booking.carryForwardBookingId || "---",
        "CSR Name": booking.csrName || "---",
        "CSR Mobile": booking.csrMobile || "---",
        Remarks: booking.remarks || "---",
        "Created By": booking.bookingUserName || booking.bookingBy || "---",
        "Created At": formatDateTime(booking.bookingDateTime),
        "Last Updated By": booking.lastUpdatedUserName || "---",
        "Last Updated At": formatDateTime(booking.lastUpdatedAt),
      };
    });
  };

  const exportToCSV = () => {
    const exportData = prepareExportData();

    // Convert to CSV
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const csv = XLSX.utils.sheet_to_csv(worksheet);

    // Create blob and download
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `${filename}_${dayjs().format("YYYY-MM-DD_HHmmss")}.csv`
    );
    link.style.visibility = "hidden";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = () => {
    const exportData = prepareExportData();

    // Create workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(exportData);

    // Set column widths
    const columnWidths = [
      { wch: 12 }, // Booking ID
      { wch: 15 }, // Booking Date
      { wch: 20 }, // Time Slot
      { wch: 15 }, // Status
      { wch: 25 }, // Service Center
      { wch: 20 }, // Customer Name
      { wch: 15 }, // Customer Mobile
      { wch: 15 }, // Customer WhatsApp
      { wch: 25 }, // Customer Email
      { wch: 15 }, // Vehicle Reg No
      { wch: 20 }, // VIN Number
      { wch: 15 }, // Vehicle Model
      { wch: 12 }, // Model Year
      { wch: 12 }, // Mileage
      { wch: 20 }, // Service Advisor
      { wch: 25 }, // Service Advisor Email
      { wch: 40 }, // Requested Services
      { wch: 15 }, // Booking Source
      { wch: 10 }, // Walk-in
      { wch: 20 }, // Carry Forward From
      { wch: 20 }, // CSR Name
      { wch: 15 }, // CSR Mobile
      { wch: 30 }, // Remarks
      { wch: 20 }, // Created By
      { wch: 20 }, // Created At
      { wch: 20 }, // Last Updated By
      { wch: 20 }, // Last Updated At
    ];

    worksheet["!cols"] = columnWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Bookings");

    // Generate Excel file and download
    XLSX.writeFile(
      workbook,
      `${filename}_${dayjs().format("YYYY-MM-DD_HHmmss")}.xlsx`
    );
  };

  const menuItems = [
    {
      key: "csv",
      label: "Export as CSV",
      onClick: exportToCSV,
    },
    {
      key: "excel",
      label: "Export as Excel",
      onClick: exportToExcel,
    },
  ];

  return (
    <Dropdown menu={{ items: menuItems }} placement="bottomRight">
      <Button type="primary" icon={<DownloadOutlined />}>
        Export
      </Button>
    </Dropdown>
  );
};
