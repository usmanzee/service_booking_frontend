import React, { useState } from "react";
import { Table, Divider, Skeleton, Button, Space, Collapse, Tag, Alert } from "antd";
import dayjs from "dayjs";

export const ExistingVehicleBookings = ({ loading, data }) => {
  const [tableVisible, setTableVisible] = useState(true);

  const formatDate = (value) => {
    if (!value) return "--";
    const d = dayjs(value);
    return d.isValid() ? d.format("MMM DD, YYYY") : "--";
  };

  const getStatusColor = (status) => {
    const statusColors = {
      APPOINTMENT_BOOKED: "blue",
      CUSTOMER_ARRIVED: "green",
      WORK_IN_PROGRESS: "orange",
      COMPLETED: "cyan",
      DELIVERED: "purple",
    };
    return statusColors[status] || "default";
  };

  const columns = [
    {
      title: "Booking Date",
      dataIndex: "bookingDate",
      key: "bookingDate",
      render: (value) => formatDate(value),
    },
    {
      title: "Time Slot",
      dataIndex: "timeSlotName",
      key: "timeSlotName",
    },
    {
      title: "Location",
      dataIndex: "locationCode",
      key: "locationCode",
    },
    {
      title: "Customer",
      dataIndex: "customerName",
      key: "customerName",
    },
    {
      title: "Mobile",
      dataIndex: "customerMobile",
      key: "customerMobile",
    },
    {
      title: "Plate",
      dataIndex: "vehicleRegNo",
      key: "vehicleRegNo",
    },
    {
      title: "Status",
      dataIndex: "statusCode",
      key: "statusCode",
      render: (value) => (
        <Tag color={getStatusColor(value)}>
          {value?.replace(/_/g, " ")}
        </Tag>
      ),
    },
    {
      title: "Remarks",
      dataIndex: "remarks",
      key: "remarks",
      ellipsis: true,
    },
  ];

  if (loading) return <Skeleton active />;
  if (!data || !data.length) return null;

  return (
    <div style={{ marginTop: "16px" }}>
      <Divider orientation="left">
        <Space>
          <span style={{ color: "#fa8c16" }}>Existing/Upcoming Bookings for this Vehicle</span>
          <Button size="small" onClick={() => setTableVisible(!tableVisible)}>
            {tableVisible ? "Hide Bookings" : "Show Bookings"}
          </Button>
        </Space>
      </Divider>

      {tableVisible && (
        <>
          <Alert
            message={`This vehicle has ${data.length} existing/upcoming booking(s). Please review before creating a new booking.`}
            type="warning"
            showIcon
            style={{ marginBottom: "16px" }}
          />
          <Table
            bordered
            rowKey="bookingId"
            size="small"
            scroll={{ x: "fit-content" }}
            columns={columns}
            dataSource={data}
            pagination={false}
          />
        </>
      )}
    </div>
  );
};
