import React from "react";
import { Modal, Table } from "antd";

export const CustomersByRegNumberModal = ({
  open,
  onClose,
  data,
  onSelectCustomer,
  title = "Customers By Registration Number",
}) => {
  const columns = [
    {
      title: "Plate",
      dataIndex: "vehicleRegNo",
      key: "vehicleRegNo",
    },
    {
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
    },
    {
      title: "Mobile",
      dataIndex: "customerMobile",
      key: "customerMobile",
    },
    {
      title: "VIN Number",
      dataIndex: "vinNumber",
      key: "vinNumber",
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <a onClick={() => onSelectCustomer(record)}>Select</a>
      ),
    },
  ];

  return (
    <Modal
      title={title}
      open={open}
      onCancel={onClose}
      footer={null}
      width={800}
      styles={{
        body: {
          maxHeight: "60vh",
          overflowY: "auto",
        },
      }}
    >
      <Table
        size="small"
        dataSource={data}
        columns={columns}
        pagination={false}
      />
    </Modal>
  );
};
