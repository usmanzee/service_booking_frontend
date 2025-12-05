import React from "react";
import { Modal, Table, Typography, Tooltip, Progress } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";

const { Text } = Typography;

export const ServiceHoursBreakdownModal = ({
  open,
  onOk,
  onCancel,
  bookings,
  avgServiceHours,
  title = "Service Hours Breakdown",
  themeToken,
}) => {
  // Calculate service hours breakdown by service type
  const serviceHoursData = React.useMemo(() => {
    const serviceMap = {};

    bookings.forEach((booking) => {
      if (booking.vehicleOperations && booking.vehicleOperations.length > 0) {
        booking.vehicleOperations.forEach((op) => {
          const serviceName = op.name || "Unknown Service";
          const hours = op.isExtraService
            ? parseFloat(op.extraServiceHours) || 0
            : parseFloat(op.timeHours) || 0;

          if (!serviceMap[serviceName]) {
            serviceMap[serviceName] = {
              serviceName,
              totalHours: 0,
              bookingCount: 0,
            };
          }
          serviceMap[serviceName].totalHours += hours;
          serviceMap[serviceName].bookingCount += 1;
        });
      }
    });

    const data = Object.values(serviceMap).map((service) => ({
      ...service,
      avgHours:
        service.bookingCount > 0
          ? (service.totalHours / service.bookingCount).toFixed(1)
          : 0,
    }));

    // Sort by total hours descending
    return data.sort((a, b) => b.totalHours - a.totalHours);
  }, [bookings]);

  const totalServiceHours = serviceHoursData.reduce(
    (sum, service) => sum + service.totalHours,
    0
  );
  const maxHours =
    serviceHoursData.length > 0 ? serviceHoursData[0].totalHours : 0;

  const columns = [
    {
      title: "#",
      dataIndex: "index",
      key: "index",
      width: 50,
      render: (_, __, index) => index + 1,
    },
    {
      title: "Service Type",
      dataIndex: "serviceName",
      key: "serviceName",
      width: 250,
      render: (value) => <Text strong>{value}</Text>,
    },
    {
      title: "Times Requested",
      dataIndex: "bookingCount",
      key: "bookingCount",
      width: 120,
      sorter: (a, b) => a.bookingCount - b.bookingCount,
      render: (value) => <Text>{value}</Text>,
    },
    {
      title: "Total Hours",
      dataIndex: "totalHours",
      key: "totalHours",
      width: 120,
      sorter: (a, b) => a.totalHours - b.totalHours,
      render: (value) => <Text strong>{value.toFixed(1)} hrs</Text>,
    },
    {
      title: "Avg. Hours/Booking",
      dataIndex: "avgHours",
      key: "avgHours",
      width: 140,
      render: (value) => <Text>{value} hrs</Text>,
    },
    {
      title: "% of Total",
      dataIndex: "totalHours",
      key: "percentage",
      width: 180,
      render: (value) => {
        const percentage =
          totalServiceHours > 0
            ? ((value / totalServiceHours) * 100).toFixed(1)
            : 0;
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Progress
              percent={parseFloat(percentage)}
              size="small"
              showInfo={false}
              strokeColor={themeToken?.colorInfo}
              style={{ width: "80px", marginBottom: 0 }}
            />
            <Text>{percentage}%</Text>
          </div>
        );
      },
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
                The Average Service Hours is calculated by:
                <br />
                1. Adding up all service hours from each booking
                <br />
                2. Dividing by the total number of bookings
                <br />
                <br />
                This table shows the breakdown by service type - which services
                take the most time overall.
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
          Total: {totalServiceHours.toFixed(1)} service hours across{" "}
          {bookings.length} bookings (Avg: {avgServiceHours} hrs/booking)
        </Text>
      </div>
      <Table
        bordered
        rowKey="serviceName"
        size="middle"
        columns={columns}
        dataSource={serviceHoursData}
        pagination={{
          pageSize: 10,
          showSizeChanger: false,
        }}
      />
    </Modal>
  );
};
