import React from "react";
import { Modal, Table, Typography, Tag, Badge, Tooltip } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";

const { Text } = Typography;

export const CustomerBreakdownModal = ({
  open,
  onOk,
  onCancel,
  bookings,
  title = "Repeat Vehicles",
  themeToken,
  showOnlyRepeat = true,
}) => {
  // Calculate customer breakdown
  const customerData = React.useMemo(() => {
    const customerMap = {};

    bookings.forEach((booking) => {
      const vehicleKey = booking.vinNumber;
      if (!vehicleKey) return;

      if (!customerMap[vehicleKey]) {
        customerMap[vehicleKey] = {
          vehicleKey,
          vinNumber: booking.vinNumber,
          vehicleRegNumber: booking.vehicleRegNumber,
          customerName: booking.customerName,
          customerEmail: booking.customerEmail,
          customerMobile: booking.customerMobile,
          bookingCount: 0,
          bookings: [],
        };
      }
      customerMap[vehicleKey].bookingCount += 1;
      customerMap[vehicleKey].bookings.push(booking);
    });

    let data = Object.values(customerMap);

    // Filter to show only repeat vehicles if specified
    if (showOnlyRepeat) {
      data = data.filter((vehicle) => vehicle.bookingCount > 1);
    }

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
      title: "VIN Number",
      dataIndex: "vinNumber",
      key: "vinNumber",
      width: 180,
      render: (value, row) => (
        <div>
          <Text strong>{value}</Text>
          {row.bookingCount >= 5 && (
            <Tag color="gold" style={{ marginLeft: "8px" }}>
              Frequent
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: "Vehicle Reg. Number",
      dataIndex: "vehicleRegNumber",
      key: "vehicleRegNumber",
      width: 150,
      render: (value) => (
        <Tag color="blue">{value || "N/A"}</Tag>
      ),
    },
    {
      title: "Customer",
      dataIndex: "customerName",
      key: "customerName",
      width: 150,
      render: (value, row) => (
        <div>
          <div>{value}</div>
          {row.customerMobile && (
            <Text type="secondary" style={{ fontSize: "12px" }}>
              {row.customerMobile}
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
                The Repeat Vehicle Rate is calculated by:
                <br />
                1. Grouping vehicles by their VIN number
                <br />
                2. Counting vehicles that have more than 1 booking
                <br />
                3. Dividing repeat vehicles by total unique vehicles
                <br />
                <br />
                This table shows vehicles that have been serviced more than once.
                Vehicles with 5+ bookings are marked as Frequent.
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
            ? `${customerData.length} repeat vehicles with ${totalRepeatBookings} total bookings`
            : `${customerData.length} vehicles with ${totalRepeatBookings} total bookings`}
        </Text>
      </div>
      <Table
        bordered
        rowKey="vehicleKey"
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
