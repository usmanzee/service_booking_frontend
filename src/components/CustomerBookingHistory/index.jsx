// import { Table, Divider, Skeleton } from "antd";
// import dayjs from "dayjs";

// export const CustomerBookingHistory = ({ loading, data }) => {
//   const formatDate = (value) => {
//     if (!value) return "--";
//     const d = dayjs(value);
//     return d.isValid() ? d.format("MMM DD, YYYY") : "--";
//   };

//   const columns = [
//     {
//       title: "Order Number",
//       dataIndex: "orderNumber",
//       key: "orderNumber",
//     },
//     {
//       title: "Visit Date",
//       dataIndex: "visitDate",
//       key: "visitDate",
//       render: (value) => formatDate(value),
//     },
//     {
//       title: "Service AdvisorName",
//       dataIndex: "serviceAdvisorName",
//       key: "serviceAdvisorName",
//     },
//     {
//       title: "Parts Advisor Name",
//       dataIndex: "partsAdvisorName",
//       key: "partsAdvisorName",
//     },
//     {
//       title: "Mileage (KM)",
//       dataIndex: "kmReading",
//       key: "kmReading",
//     },
//   ];

//   const nestedColumns = [
//     {
//       title: "Task Number",
//       dataIndex: "taskNumber",
//       key: "taskNumber",
//     },
//     {
//       title: "Description",
//       dataIndex: "description",
//       key: "description",
//     },
//   ];

//   const expandedRowRender = (record) => (
//     <Table
//       size="small"
//       rowKey={(task) => task.taskNumber}
//       columns={nestedColumns}
//       dataSource={record.tasks}
//       pagination={false}
//     />
//   );

//   if (loading) {
//     return <Skeleton active />;
//   }

//   if (!data || !data.length) {
//     return null;
//   }

//   return (
//     <div style={{ marginTop: "16px" }}>
//       <Divider>Customer Booking History(SAP)</Divider>
//       <Table
//         bordered
//         rowKey="visitDate"
//         size="small"
//         scroll={{ x: "fit-content" }}
//         columns={columns}
//         dataSource={data}
//         pagination={false}
//         expandable={{
//           expandedRowRender,
//           defaultExpandAllRows: false,
//         }}
//       />
//     </div>
//   );
// };

import React, { useState } from "react";
import { Table, Divider, Skeleton, Button, Space, Collapse } from "antd";
import dayjs from "dayjs";

export const CustomerBookingHistory = ({ loading, data }) => {
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);
  const [tableVisible, setTableVisible] = useState(false);

  const formatDate = (value) => {
    if (!value) return "--";
    const d = dayjs(value);
    return d.isValid() ? d.format("MMM DD, YYYY") : "--";
  };

  const columns = [
    { title: "Order Number", dataIndex: "orderNumber", key: "orderNumber" },
    {
      title: "Visit Date",
      dataIndex: "visitDate",
      key: "visitDate",
      render: (value) => formatDate(value),
    },
    {
      title: "Service Advisor Name",
      dataIndex: "serviceAdvisorName",
      key: "serviceAdvisorName",
    },
    {
      title: "Parts Advisor Name",
      dataIndex: "partsAdvisorName",
      key: "partsAdvisorName",
    },
    { title: "Mileage (KM)", dataIndex: "kmReading", key: "kmReading" },
  ];

  const nestedColumns = [
    { title: "Task Number", dataIndex: "taskNumber", key: "taskNumber" },
    { title: "Description", dataIndex: "description", key: "description" },
  ];

  const expandedRowRender = (record) => (
    <Table
      size="small"
      rowKey={(task) => task.taskNumber}
      columns={nestedColumns}
      dataSource={record.tasks}
      pagination={false}
    />
  );

  const handleExpandAll = () => {
    if (expandedRowKeys.length === data.length) {
      setExpandedRowKeys([]);
    } else {
      setExpandedRowKeys(data.map((item) => item.visitDate));
    }
  };

  if (loading) return <Skeleton active />;
  if (!data || !data.length) return null;

  return (
    <div style={{ marginTop: "16px" }}>
      <Divider orientation="left">
        <Space>
          Customer Booking History (SAP)
          <Button size="small" onClick={() => setTableVisible(!tableVisible)}>
            {tableVisible ? "Hide History" : "Show History"}
          </Button>
          {tableVisible && (
            <Button size="small" onClick={handleExpandAll}>
              {expandedRowKeys.length === data.length
                ? "Collapse All Rows"
                : "Expand All Rows"}
            </Button>
          )}
        </Space>
      </Divider>

      <Collapse activeKey={tableVisible ? ["1"] : []} ghost>
        <Collapse.Panel header={null} key="1" showArrow={false}>
          <Table
            bordered
            rowKey="visitDate"
            size="small"
            scroll={{ x: "fit-content" }}
            columns={columns}
            dataSource={data}
            pagination={false}
            expandable={{
              expandedRowRender,
              expandedRowKeys,
              onExpandedRowsChange: (keys) => setExpandedRowKeys(keys),
            }}
          />
        </Collapse.Panel>
      </Collapse>
    </div>
  );
};
