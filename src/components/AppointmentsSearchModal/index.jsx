import * as React from "react";
import {
  Avatar,
  Button,
  Col,
  DatePicker,
  Input,
  Modal,
  Popover,
  Row,
  Space,
  Table,
  Typography,
  message,
  theme,
} from "antd";
import {
  convertFloatToHoursMinutes,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { searchAppointments } from "../../redux/BookingTransactionActions";
import types from "../../redux/types";
import { ArrowRightOutlined, EditOutlined } from "@ant-design/icons";

const { Text } = Typography;

export const AppointmentsSearchModal = (props) => {
  const dateFormat = "YYYY-MM-DD";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = theme.useToken();

  const { open, onOk, onCancel, profile, selectedBrand } = props;

  const { searchAppointments: searchAppointmentsBookings } = useSelector(
    (state) => state.bookingTransactions
  );

  const {
    loading: searchAppointmentsLoading,
    refreshing: searchAppointmentsRefreshing,
    list: searchAppointmentsData,
  } = searchAppointmentsBookings;

  const [dateRange, setDateRange] = React.useState(null);
  const [startDateStr, setStartDateStr] = React.useState(null);
  const [endDateStr, setEndDateStr] = React.useState(null);
  const [customerName, setCustomerName] = React.useState(null);
  const [customerMobileNumber, setCustomerMobileNumber] = React.useState(null);
  const [vehicleRegNumber, setVehicleRegNumber] = React.useState(null);
  const [vinNumber, setVinNumber] = React.useState(null);

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      fixed: "left",
      width: 80,
      render: (_, row) => {
        return (
          <Popover
            overlayStyle={{ whiteSpace: "pre-line" }}
            placement="top"
            title="Services"
            content={
              <>
                <ul style={{ paddingLeft: "24px" }}>
                  {row.vehicleOperations &&
                    row.vehicleOperations.map((item) => (
                      <li>
                        {`${item.name} (${convertFloatToHoursMinutes(
                          item.timeHours === 0
                            ? item.extraServiceHours
                            : item.timeHours
                        )})`}
                        <br />
                      </li>
                    ))}
                </ul>
              </>
            }
          >
            <Text style={{ textDecoration: "underline", cursor: "pointer" }}>
              {row.id}
            </Text>
          </Popover>
        );
      },
    },
    {
      title: "Booking Date",
      dataIndex: "bookingDate",
      key: "bookingDate",
      width: 100,
      render: (value, row) => {
        return (
          <>
            {row.carryForwardBookingId && (
              <Avatar
                style={{
                  backgroundColor: token.colorWarningBorder,
                  color: token.colorWarningTextActive,
                }}
              >
                CF
              </Avatar>
            )}
            {` ${value}`}
          </>
        );
      },
      sorter: (a, b) => new Date(a.bookingDate) - new Date(b.bookingDate),
      defaultSortOrder: "descend",
    },
    {
      title: "Booking Time",
      dataIndex: "slotStartTime",
      key: "slotStartTime",
      width: 80,
      render: (value) => {
        return twenty4HourTo12Hour(value);
      },
      sorter: (a, b) => a.slotStartTime.localeCompare(b.slotStartTime),
    },
    {
      title: "Service Center",
      dataIndex: "serviceCenterName",
      key: "serviceCenterName",
      width: 120,
      render: (value) => {
        return value ? value : "N/A";
      },
    },
    {
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
      width: 180,
    },
    {
      title: "Customer Mobile",
      dataIndex: "customerMobile",
      key: "customerMobile",
      width: 100,
    },
    {
      title: "Reg. Number",
      dataIndex: "vehicleRegNumber",
      key: "vehicleRegNumber",
      width: 120,
    },
    {
      title: "VIN. Number",
      dataIndex: "vinNumber",
      key: "vinNumber",
      width: 120,
    },
    {
      title: "Model",
      dataIndex: "vehicleModelName",
      key: "vehicleModelName",
      width: 150,
    },
    {
      title: "Year",
      dataIndex: "vehicleModelYear",
      key: "vehicleModelYear",
      width: 50,
    },
    {
      title: "Milage(KM)",
      dataIndex: "kmReading",
      key: "kmReading",
      width: 100,
      render: (value) => {
        return `${value} KM`;
      },
    },
    {
      title: "Created At",
      dataIndex: "bookingDateTime",
      key: "bookingDateTime",
      width: 180,
    },
    {
      title: "Booking Created By",
      dataIndex: "bookingBy",
      key: "bookingBy",
      width: 180,
      render: (value, row) => {
        return row.bookingUserName ? row.bookingUserName : value;
      },
    },
    {
      title: "Remarks/Notes",
      dataIndex: "remarks",
      key: "remarks",
      fixed: "right",
      width: 180,
      render: (value) => (value ? value : "---"),
    },
    {
      title: "Booking Status",
      dataIndex: "statusName",
      key: "statusName",
      fixed: "right",
      width: 180,
    },
    {
      title: "Action",
      key: "action",
      fixed: "right",
      width: 160,
      render: (row, value) => {
        const userCanEdit = selectedBrand.serviceCenters.find(
          (item) => item.code === row.locationCode
        );
        return (
          <Space size="middle">
            {userCanEdit && (
              <div style={{ display: "flex", flexDirection: "column" }}>
                <Link
                  to={`/update-booking/${row.id}?brandCode=${value?.appCode}`}
                  target="_blank"
                  style={{ marginBottom: "8px" }}
                >
                  <Button
                    type="primary"
                    icon={<EditOutlined />}
                    iconPosition="start"
                    style={{ width: "140px" }}
                  >
                    Update
                  </Button>
                </Link>
                <Link
                  to={`/add-booking?brandCode=${value?.appCode}&serviceCenterCode=${row.locationCode}&carryForward=${row.id}`}
                  target="_blank"
                >
                  <Button
                    type="dashed"
                    icon={<ArrowRightOutlined />}
                    iconPosition="start"
                  >
                    Carry Forward
                  </Button>
                </Link>
              </div>
            )}
          </Space>
        );
      },
    },
  ];

  const resetFormAndData = () => {
    setDateRange(null);
    setStartDateStr(null);
    setEndDateStr(null);
    setCustomerMobileNumber(null);
    setCustomerName(null);
    setVehicleRegNumber(null);
    setVinNumber(null);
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
        width={"90%"}
        cancelButtonProps={{ style: { display: "none" } }}
        styles={{
          body: {
            maxHeight: "70vh",
            overflowY: "auto",
          },
        }}
      >
        <Row gutter={8} style={{ margin: "16px 0px" }}>
          <Col span={5}>
            <Text strong>Date Range</Text>
            <DatePicker.RangePicker
              value={dateRange}
              style={{ width: "100%" }}
              format={dateFormat}
              onChange={(dates, dateStrings) => {
                setDateRange(dates);
                setStartDateStr(dateStrings[0] || null);
                setEndDateStr(dateStrings[1] || null);
              }}
            />
          </Col>
          <Col span={3}>
            <Text strong>Customer Name</Text>
            <Input
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
              }}
            />
          </Col>
          <Col span={3}>
            <Text strong>Customer Mobile Number</Text>
            <Input
              value={customerMobileNumber}
              onChange={(e) => {
                setCustomerMobileNumber(e.target.value);
              }}
            />
          </Col>
          <Col span={3}>
            <Text strong>Vehicle Registration Number</Text>
            <Input
              value={vehicleRegNumber}
              onChange={(e) => {
                setVehicleRegNumber(e.target.value);
              }}
            />
          </Col>
          <Col span={3}>
            <Text strong>VIN Number</Text>
            <Input
              value={vinNumber}
              onChange={(e) => {
                setVinNumber(e.target.value);
              }}
            />
          </Col>
          <Col span={2}>
            <Button
              disabled={
                searchAppointmentsLoading || searchAppointmentsRefreshing
              }
              type="primary"
              block
              style={{ marginTop: "20px" }}
              onClick={() => {
                if (
                  !startDateStr &&
                  !endDateStr &&
                  !customerName &&
                  !customerMobileNumber &&
                  !vehicleRegNumber &&
                  !vinNumber
                ) {
                  message.error("Please add at least one filter to search!");
                  return;
                }
                const requestData = {
                  navigate,
                  startDate: startDateStr,
                  endDate: endDateStr,
                  vehicleRegNumber: vehicleRegNumber || null,
                  vinNumber: vinNumber || null,
                  customerMobileNumber: customerMobileNumber || null,
                  customerName: customerName || null,
                  brandCode: selectedBrand?.brandCode,
                };
                dispatch(searchAppointments(requestData));
              }}
            >
              Filter
            </Button>
          </Col>
          <Col span={2}>
            <Button
              disabled={
                searchAppointmentsLoading || searchAppointmentsRefreshing
              }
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
          loading={searchAppointmentsLoading}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
          }}
        />
      </Modal>
    </>
  );
};
