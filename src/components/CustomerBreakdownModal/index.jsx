import React from "react";
import { Modal, Table, Typography, Tag, Badge, Tooltip } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";

const { Text } = Typography;

export const CustomerBreakdownModal = ({
  open,
  onOk,
  onCancel,
  bookings,
  title = "Repeat Customers",
  themeToken,
  showOnlyRepeat = true,
}) => {
  // Calculate customer breakdown
  const customerData = React.useMemo(() => {
    const customerMap = {};

    bookings.forEach((booking) => {
      const customerKey = booking.customerMobile;
      if (!customerKey) return;

      if (!customerMap[customerKey]) {
        customerMap[customerKey] = {
          customerKey,
          customerName: booking.customerName,
          customerEmail: booking.customerEmail,
          customerMobile: booking.customerMobile,
          bookingCount: 0,
          bookings: [],
          vehicles: new Set(),
        };
      }
      customerMap[customerKey].bookingCount += 1;
      customerMap[customerKey].bookings.push(booking);
      if (booking.vehicleRegNumber) {
        customerMap[customerKey].vehicles.add(booking.vehicleRegNumber);
      }
    });

    let data = Object.values(customerMap);

    // Filter to show only repeat customers if specified
    if (showOnlyRepeat) {
      data = data.filter((customer) => customer.bookingCount > 1);
    }

    // Convert vehicles Set to array and count
    data = data.map((customer) => ({
      ...customer,
      vehicleCount: customer.vehicles.size,
      vehicles: Array.from(customer.vehicles),
    }));

    // Sort by booking count descending
    return data.sort((a, b) => b.bookingCount - a.bookingCount);
  }, [bookings, showOnlyRepeat]);

  const totalRepeatBookings = customerData.reduce(
    (sum, customer) => sum + customer.bookingCount,
    0
  );

  const columns = [
    {
      title: "#",
      dataIndex: "index",
      key: "index",
      width: 50,
      render: (_, __, index) => index + 1,
    },
    {
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
      width: 180,
      render: (value, row) => (
        <div>
          <Text strong>{value}</Text>
          {row.bookingCount >= 5 && (
            <Tag color="gold" style={{ marginLeft: "8px" }}>
              VIP
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: "Contact",
      dataIndex: "customerMobile",
      key: "customerMobile",
      width: 150,
      render: (value, row) => (
        <div>
          <div>{value}</div>
          {row.customerEmail && (
            <Text type="secondary" style={{ fontSize: "12px" }}>
              {row.customerEmail}
            </Text>
          )}
        </div>
      ),
    },
    {
      title: "Total Bookings",
      dataIndex: "bookingCount",
      key: "bookingCount",
      width: 120,
      sorter: (a, b) => a.bookingCount - b.bookingCount,
      render: (value) => (
        <Badge
          count={value}
          showZero
          style={{
            backgroundColor:
              value >= 5
                ? themeToken?.colorSuccess
                : value >= 3
                ? themeToken?.colorWarning
                : themeToken?.colorPrimary,
          }}
        />
      ),
    },
    {
      title: "Vehicles",
      dataIndex: "vehicleCount",
      key: "vehicleCount",
      width: 100,
      render: (value) => <Text>{value} vehicle(s)</Text>,
    },
    {
      title: "Vehicle Reg. Numbers",
      dataIndex: "vehicles",
      key: "vehicles",
      width: 200,
      render: (vehicles) => (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
          {vehicles.slice(0, 3).map((regNo) => (
            <Tag key={regNo} color="blue">
              {regNo}
            </Tag>
          ))}
          {vehicles.length > 3 && (
            <Tag color="default">+{vehicles.length - 3} more</Tag>
          )}
        </div>
      ),
    },
  ];

  return (
    <Modal
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span>{title}</span>
          <Tooltip
            title={
              <div>
                <strong>How is this calculated?</strong>
                <br />
                <br />
                The Repeat Customer Rate is calculated by:
                <br />
                1. Grouping customers by their mobile number
                <br />
                2. Counting customers who have more than 1 booking
                <br />
                3. Dividing repeat customers by total unique customers
                <br />
                <br />
                This table shows customers who have visited more than once.
                Customers with 5+ bookings are marked as VIP.
              </div>
            }
            placement="right"
          >
            <QuestionCircleOutlined
              style={{ color: themeToken?.colorTextSecondary, cursor: "help" }}
            />
          </Tooltip>
        </div>
      }
      maskClosable={false}
      open={open}
      onOk={onOk}
      onCancel={onCancel}
      width="70%"
      cancelButtonProps={{ style: { display: "none" } }}
      styles={{
        body: {
          maxHeight: "70vh",
          overflowY: "auto",
        },
      }}
    >
      <div style={{ marginBottom: "16px" }}>
        <Text type="secondary">
          {showOnlyRepeat
            ? `${customerData.length} repeat customers with ${totalRepeatBookings} total bookings`
            : `${customerData.length} customers with ${totalRepeatBookings} total bookings`}
        </Text>
      </div>
      <Table
        bordered
        rowKey="customerKey"
        size="middle"
        columns={columns}
        dataSource={customerData}
        pagination={{
          pageSize: 10,
          showSizeChanger: false,
        }}
      />
    </Modal>
  );
};
