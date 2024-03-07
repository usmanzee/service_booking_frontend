import * as React from "react";

import {
  Button,
  Col,
  DatePicker,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Typography,
  message,
} from "antd";
import {
  UAEFormatNumber,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  searchAppointments,
  updateBooking,
} from "../../redux/BookingTransactionActions";
import moment from "moment";
import types from "../../redux/types";

const { Title, Text } = Typography;

export const AppointmentsSearchModal = (props) => {
  const dateFormat = "DD-MM-YYYY";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { open, onOk, onCancel, selectedAppointment, setSelectedAppointment } =
    props;

  const { loading: searchAppointmentsLoading, list: searchAppointmentsData } =
    useSelector((state) => state.searchAppointments);

  const [appointmentToUpdate, setAppointmentToUpdate] = React.useState(null);
  const [updatedStatusId, setUpdatedStatusId] = React.useState(null);
  const [date, setDate] = React.useState(null);
  const [dateStr, setDateStr] = React.useState(null);
  const [customerName, setCustomerName] = React.useState(null);
  const [customerMobileNumber, setCustomerMobileNumber] = React.useState(null);
  const [vehicleRegNumber, setVehicleRegNumber] = React.useState(null);

  const columns = [
    {
      title: "Booking Date",
      dataIndex: "bookingDate",
      key: "bookingDate",
    },
    {
      title: "Booking Time",
      dataIndex: "slotStartTime",
      key: "slotStartTime",
      render: (value) => {
        return twenty4HourTo12Hour(value);
      },
    },
    {
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
    },
    {
      title: "Customer Mobile",
      dataIndex: "customerMobile",
      key: "customerMobile",
    },
    {
      title: "Customer Email",
      dataIndex: "customerEmail",
      key: "customerEmail",
    },
    {
      title: "Vehicle Reg. Number",
      dataIndex: "vehicleRegNumber",
      key: "vehicleRegNumber",
    },
    {
      title: "Vehicle Model",
      dataIndex: "vehicleModelName",
      key: "vehicleModelName",
    },
    {
      title: "Vehicle Model Year",
      dataIndex: "vehicleModelYear",
      key: "vehicleModelYear",
    },
    {
      title: "Vehicle Milage(KM)",
      dataIndex: "kmReading",
      key: "kmReading",
      render: (value) => {
        return `${UAEFormatNumber(value)} KM`;
      },
    },
    {
      title: "Booking Created At",
      dataIndex: "bookingDateTime",
      key: "bookingDateTime",
    },
    {
      title: "Booking Created By",
      dataIndex: "bookingBy",
      key: "bookingBy",
    },
    // {
    //   title: "Status",
    //   dataIndex: "statusId",
    //   key: "statusId",
    // },
    {
      title: "Booking Status",
      dataIndex: "statusName",
      key: "statusName",
      fixed: "right",
      width: 200,
      // render: (value, row) => {
      //   return (
      //     <Select
      //       style={{ width: "100%" }}
      //       defaultValue={row.statusId}
      //       disabled={row.statusId === 5}
      //       onChange={(newValue) => handleStatusChange(newValue, row)}
      //     >
      //       {/* {bookingStatuses.map((item) => {
      //         return <Select.Option value={item.id}>{item.name}</Select.Option>;
      //       })} */}
      //     </Select>
      //   );
      // },
    },
    // {
    //   title: "Action",
    //   key: "action",
    //   fixed: "right",
    //   render: (row, value) => {
    //     return (
    //       <Space size="middle">
    //         <Button
    //           type="link"
    //           onClick={() => {
    //             var now = new Date().getTime();
    //             setSelectedAppointment({ ...row, uuid: now });
    //             onOk();
    //           }}
    //         >
    //           Update
    //         </Button>
    //       </Space>
    //     );
    //   },
    // },
  ];

  const resetFormAndData = () => {
    setDate(null);
    setDateStr(null);
    setCustomerMobileNumber(null);
    setCustomerName(null);
    setVehicleRegNumber(null);
    dispatch({
      type: types.SEARCH_APPOINTMENTS_RESET,
    });
  };

  return (
    <>
      <Modal
        title="Search Bookings"
        maskClosable={false}
        open={open}
        onOk={() => {
          onOk();
          resetFormAndData();
        }}
        onCancel={() => {
          onCancel();
          resetFormAndData();
        }}
        width={1200}
        cancelButtonProps={{ style: { display: "none" } }}
      >
        <Row gutter={8} style={{ margin: "16px 0px" }}>
          <Col span={5}>
            <Text strong>Date</Text>
            <DatePicker
              value={date}
              style={{ width: "100%" }}
              format={dateFormat}
              onChange={(date, dateString) => {
                setDate(date);
                setDateStr(dateString);
              }}
            />
          </Col>
          <Col span={5}>
            <Text strong>Customer Name</Text>
            <Input
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
              }}
            />
          </Col>
          <Col span={5}>
            <Text strong>Customer Mobile Number</Text>
            <Input
              value={customerMobileNumber}
              onChange={(e) => {
                setCustomerMobileNumber(e.target.value);
              }}
            />
          </Col>
          <Col span={5}>
            <Text strong>Vehicle Registeration Number</Text>
            <Input
              value={vehicleRegNumber}
              onChange={(e) => {
                setVehicleRegNumber(e.target.value);
              }}
            />
          </Col>
          <Col span={2}>
            <Button
              disabled={searchAppointmentsLoading}
              type="primary"
              block
              style={{ marginTop: "20px" }}
              onClick={() => {
                if (
                  !date &&
                  !customerName &&
                  !customerMobileNumber &&
                  !vehicleRegNumber
                ) {
                  message.error("Please add atleast one filter to search!");
                  return;
                }
                dispatch(
                  searchAppointments(
                    navigate,
                    dateStr,
                    vehicleRegNumber,
                    customerMobileNumber,
                    customerName
                  )
                );
              }}
            >
              Filter
            </Button>
          </Col>
          <Col span={2}>
            <Button
              disabled={searchAppointmentsLoading}
              block
              style={{ marginTop: "20px" }}
              onClick={resetFormAndData}
            >
              Reset
            </Button>
          </Col>
        </Row>
        <Table
          bordered
          rowKey="id"
          size="middle"
          scroll={{ x: "fit-content" }}
          columns={columns}
          dataSource={searchAppointmentsData}
          pagination={false}
          loading={searchAppointmentsLoading}
        />
      </Modal>
    </>
  );
};
