import React from "react";
import { Modal, Table, Typography, Progress, Tooltip } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";

const { Text } = Typography;

export const AdvisorBreakdownModal = ({
  open,
  onOk,
  onCancel,
  bookings,
  title = "Bookings by Service Advisor",
  themeToken,
}) => {
  // Calculate advisor breakdown
  const advisorData = React.useMemo(() => {
    const advisorMap = {};

    bookings.forEach((booking) => {
      const advisorName = booking.serviceAdvisorName || "Unassigned";
      if (!advisorMap[advisorName]) {
        advisorMap[advisorName] = {
          advisorName,
          bookingCount: 0,
          bookings: [],
        };
      }
      advisorMap[advisorName].bookingCount += 1;
      advisorMap[advisorName].bookings.push(booking);
    });

    const data = Object.values(advisorMap).sort(
      (a, b) => b.bookingCount - a.bookingCount
    );

    return data;
  }, [bookings]);

  const totalBookings = bookings.length;
  const maxBookings = advisorData.length > 0 ? advisorData[0].bookingCount : 0;

  const columns = [
    {
      title: "#",
      dataIndex: "index",
      key: "index",
      width: 50,
      render: (_, __, index) => index + 1,
    },
    {
      title: "Service Advisor",
      dataIndex: "advisorName",
      key: "advisorName",
      width: 200,
      render: (value) => (
        <Text strong style={{ color: value === "Unassigned" ? themeToken?.colorTextSecondary : undefined }}>
          {value}
        </Text>
      ),
    },
    {
      title: "Bookings",
      dataIndex: "bookingCount",
      key: "bookingCount",
      width: 100,
      sorter: (a, b) => a.bookingCount - b.bookingCount,
      render: (value) => <Text strong>{value}</Text>,
    },
    {
      title: "Percentage",
      dataIndex: "bookingCount",
      key: "percentage",
      width: 200,
      render: (value) => {
        const percentage = totalBookings > 0 ? ((value / totalBookings) * 100).toFixed(1) : 0;
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Progress
              percent={parseFloat(percentage)}
              size="small"
              showInfo={false}
              strokeColor={themeToken?.colorPrimary}
              style={{ width: "100px", marginBottom: 0 }}
            />
            <Text>{percentage}%</Text>
          </div>
        );
      },
    },
    {
      title: "Performance",
      dataIndex: "bookingCount",
      key: "performance",
      width: 150,
      render: (value) => {
        const relativePerformance = maxBookings > 0 ? ((value / maxBookings) * 100).toFixed(0) : 0;
        let color = themeToken?.colorSuccess;
        if (relativePerformance < 50) {
          color = themeToken?.colorError;
        } else if (relativePerformance < 75) {
          color = themeToken?.colorWarning;
        }
        return (
          <Progress
            type="circle"
            percent={parseFloat(relativePerformance)}
            size={40}
            strokeColor={color}
            format={(percent) => `${percent}%`}
          />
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
                The Average Bookings per Advisor is calculated by:
                <br />
                1. Counting the total number of bookings
                <br />
                2. Dividing by the number of service advisors
                <br />
                <br />
                This table shows how bookings are distributed among advisors.
                The "Performance" column shows each advisor's bookings compared
                to the top performer.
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
      width="60%"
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
          Total: {totalBookings} bookings across {advisorData.length} advisors
        </Text>
      </div>
      <Table
        bordered
        rowKey="advisorName"
        size="middle"
        columns={columns}
        dataSource={advisorData}
        pagination={{
          pageSize: 10,
          showSizeChanger: false,
        }}
      />
    </Modal>
  );
};
