import * as React from "react";
import {
  Button,
  Col,
  DatePicker,
  Input,
  Row,
  Select,
  Table,
  Typography,
  message,
  Card,
  Avatar,
  theme,
  Popover,
  Modal,
} from "antd";
import dayjs from "dayjs";

import {
  convertFloatToHoursMinutes,
  hexToRgba,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  searchAppointments,
  updateBooking,
} from "../../redux/BookingTransactionActions";
import moment from "moment";
import types from "../../redux/types";
import { getBookingStatusesFetch, getServiceStaff } from "../../redux/actions";

import customParseFormat from "dayjs/plugin/customParseFormat";
import {
  ArrowRightOutlined,
  EditOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { bookingStatusConstants, rolesConstants } from "../../constants";
import appConfig from "../../appConfig";

dayjs.extend(customParseFormat);

const dateFormat = "DD-MM-YYYY";
const currentDate = dayjs();
const currentDateString = currentDate.format(dateFormat);

const { Title, Text } = Typography;

const appCode = process.env.REACT_APP_CODE;
const { showSendSMS } = appConfig[appCode] || {};

const {
  SUPER_ADMIN,
  ADMIN,
  RECEPTIONIST,
  SERVICE_ADVISOR,
  SERVICE_TECHNICIAN,
  VIEW_ONLY,
} = rolesConstants;

const DayViewBookings = (props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = theme.useToken();

  const { loading: profileLoading, data: profile } = useSelector(
    (state) => state.profile
  );

  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);

  const { loading: serviceCenterStaffLoading, list: serviceCenterStaff } =
    useSelector((state) => state.serviceCenterStaff);

  const { searchAppointments: searchAppointmentsBookings } = useSelector(
    (state) => state.bookingTransactions
  );

  const {
    loading: searchAppointmentsLoading,
    refreshing: searchAppointmentsRefreshing,
    list: searchAppointmentsData,
  } = searchAppointmentsBookings;

  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);
  const [serviceAdvisors, setServiceAdvisors] = React.useState([]);
  const [selectedServiceAdvisor, setSelectedServiceAdvisor] =
    React.useState(null);
  const [selectedServiceAdvisorId, setSelectedServiceAdvisorId] =
    React.useState(null);

  const [date, setDate] = React.useState(dayjs(currentDate, dateFormat));
  const [dateStr, setDateStr] = React.useState(currentDateString);
  const [customerName, setCustomerName] = React.useState(null);
  const [customerMobileNumber, setCustomerMobileNumber] = React.useState(null);
  const [vehicleRegNumber, setVehicleRegNumber] = React.useState(null);
  const [selectedBookingStatusCodes, setSelectedBookingStatusCodes] =
    React.useState([
      bookingStatusConstants.APPOINTMENT_BOOKED,
      bookingStatusConstants.CUSTOMER_ARRIVED,
      bookingStatusConstants.WORK_IN_PROGRESS,
      bookingStatusConstants.COMPLETED,
    ]);
  const [selectedOnce, setSelectedOnce] = React.useState(false);
  const [sendSmsToCustomer, setSendSmsToCustomer] = React.useState(false);

  React.useEffect(() => {
    dispatch(getBookingStatusesFetch(navigate));
  }, [dispatch, navigate]);

  React.useEffect(() => {
    if (profile && profile.serviceCenters.length) {
      setSelectedServiceCenter(profile.serviceCenters[0]);
    }
  }, [profile]);

  React.useEffect(() => {
    if (selectedServiceCenter) {
      dispatch(getServiceStaff(navigate, selectedServiceCenter.code));
    }
  }, [dispatch, navigate, selectedServiceCenter]);

  React.useEffect(() => {
    if (
      selectedServiceCenter &&
      dateStr &&
      !selectedOnce &&
      selectedBookingStatusCodes
    ) {
      dispatch(
        searchAppointments(
          navigate,
          dateStr,
          null,
          null,
          null,
          selectedServiceCenter ? selectedServiceCenter.code : null,
          null,
          selectedBookingStatusCodes
        )
      );
      setSelectedOnce(true);
    } else {
      // console.log("Component re-rendered or waiting for selection");
    }
    return () => {};
  }, [
    dispatch,
    navigate,
    selectedServiceCenter,
    dateStr,
    selectedOnce,
    selectedBookingStatusCodes,
  ]);

  React.useEffect(() => {
    let intervalId;
    const refreshAppointments = async () => {
      try {
        dispatch(
          searchAppointments(
            navigate,
            dateStr ? dateStr : null,
            vehicleRegNumber ? vehicleRegNumber : null,
            null,
            null,
            selectedServiceCenter ? selectedServiceCenter.code : null,
            selectedServiceAdvisor ? selectedServiceAdvisor.userId : null,
            selectedBookingStatusCodes.length ? selectedBookingStatusCodes : [],
            true
          )
        );
      } catch (error) {
        console.error("Error while interval data fetch:", error);
      }
    };
    if (selectedServiceCenter) {
      intervalId = setInterval(refreshAppointments, 10000);
    }
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [
    selectedServiceCenter,
    dispatch,
    navigate,
    dateStr,
    vehicleRegNumber,
    selectedServiceAdvisor,
    selectedBookingStatusCodes,
  ]);

  React.useEffect(() => {
    if (serviceCenterStaff.length) {
      const advisors = serviceCenterStaff.filter(
        (item) => item.roleCode === SERVICE_ADVISOR
      );
      setServiceAdvisors(advisors);
    }
  }, [serviceCenterStaff]);

  const handleStatusChange = async (newStatusCode, appointment) => {
    if (newStatusCode === appointment.statusCode) {
      return;
    }
    const showSMSOption =
      showSendSMS &&
      (newStatusCode == bookingStatusConstants.CANCELLED ||
        newStatusCode === bookingStatusConstants.COMPLETED ||
        newStatusCode === bookingStatusConstants.DELIVERED);

    const modalInstance = Modal.confirm({
      width: showSMSOption ? "30%" : "25%",
      title: !showSMSOption
        ? `Update Status`
        : `Update Status & Send SMS Confirmation"`,
      content: !showSMSOption
        ? `Are you sure you want to update the status to  "${newStatusCode}"?`
        : `Are you sure you want to update the status & notify customer via SMS alert about the new "${newStatusCode}" status?`,
      closable: true,
      footer: (
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: 16,
          }}
        >
          <Button danger type="primary" onClick={() => modalInstance.destroy()}>
            Cancel
          </Button>

          <div>
            {showSMSOption && (
              <Button
                type="primary"
                onClick={() => {
                  updateBookingStatus(newStatusCode, appointment, true);
                  modalInstance.destroy();
                }}
                style={{
                  marginLeft: 8,
                  background: token.colorWarningText,
                }}
              >
                Update & Send SMS
              </Button>
            )}

            <Button
              type="default"
              onClick={() => {
                updateBookingStatus(newStatusCode, appointment, false);
                modalInstance.destroy();
              }}
              style={{
                marginLeft: 8,
                background: token.colorSuccessText,
                color: token.colorWhite,
                borderColor: "transparent",
              }}
            >
              {!showSMSOption ? "Update" : "Only Update"}
            </Button>
          </div>
        </div>
      ),
    });
  };

  const updateBookingStatus = (
    newStatusCode,
    appointment,
    sendSmsToCustomer
  ) => {
    const requestData = {
      ...appointment,
      date: moment(appointment.bookingDate).format("MMM,DD YYYY"),
      location: appointment.locationCode,
      timeSlot: appointment.slotCode,
      vehicleModel: appointment.vehicleModelCode.toString(),
      vehicleModelYear: appointment.vehicleModelYear.toString(),
      vehicleRegNo: appointment.vehicleRegNumber.toString(),
      statusCode: newStatusCode,
      sendSmsToCustomer,
      actionType: "updateStatus",
    };
    dispatch(updateBooking(navigate, requestData));
  };

  const initialColumns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 100,
      render(value, row) {
        return {
          props: {
            style: {
              backgroundColor: row.statusColorCode
                ? hexToRgba(row.statusColorCode, 0.1)
                : "transparent",
            },
          },
          children: (
            <div style={{ cursor: "pointer" }}>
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
                <Text style={{ textDecoration: "underline" }}>{value}</Text>
              </Popover>
            </div>
          ),
        };
      },
    },
    {
      title: "Booking Date",
      dataIndex: "bookingDate",
      key: "bookingDate",
      width: 90,
      render(value, row) {
        return {
          props: {
            style: {
              backgroundColor: row.statusColorCode
                ? hexToRgba(row.statusColorCode, 0.1)
                : "transparent",
            },
          },
          children: <>{` ${value}`}</>,
        };
      },
      sorter: (a, b) => new Date(a.bookingDate) - new Date(b.bookingDate),
      defaultSortOrder: "ascend",
    },
    {
      title: "Booking Time",
      dataIndex: "slotStartTime",
      key: "slotStartTime",
      width: 90,
      render(value, row) {
        return {
          props: {
            style: {
              backgroundColor: row.statusColorCode
                ? hexToRgba(row.statusColorCode, 0.1)
                : "transparent",
            },
          },
          children: twenty4HourTo12Hour(value),
        };
      },
      sorter: (a, b) => a.slotStartTime.localeCompare(b.slotStartTime),
      defaultSortOrder: "ascend",
    },
    {
      title: "Service Advisor",
      dataIndex: "serviceAdvisorName",
      key: "serviceAdvisorName",
      render: (value) => {
        return value ? value : "N/A";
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
      title: "Vin. Number",
      dataIndex: "vinNumber",
      key: "vinNumber",
    },
    {
      title: "Reg. Number",
      dataIndex: "vehicleRegNumber",
      key: "vehicleRegNumber",
    },
    {
      title: "Model",
      dataIndex: "vehicleModelName",
      key: "vehicleModelName",
    },
    {
      title: "Model Year",
      dataIndex: "vehicleModelYear",
      key: "vehicleModelYear",
      width: 90,
    },
    {
      title: "Milage(KM)",
      dataIndex: "kmReading",
      key: "kmReading",
      render: (value) => {
        return `${value} KM`;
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
      render: (value, row) => {
        return row.bookingUserName ? row.bookingUserName : value;
      },
    },
    {
      title: "Remarks/Notes",
      dataIndex: "remarks",
      key: "remarks",
      fixed: "right",
      render: (value) => (value ? value : "---"),
    },
    {
      title: "Booking Status",
      dataIndex: "statusName",
      key: "statusName",
      fixed: "right",
      width: 220,
      render: (value, row) => {
        return profile && profile.roleCode === VIEW_ONLY ? (
          value
        ) : (
          <>
            <Select
              style={{ width: "100%" }}
              // defaultValue={row.statusCode}
              value={value}
              disabled={row.statusCode === bookingStatusConstants.CANCELLED}
              onChange={(newValue) => handleStatusChange(newValue, row)}
            >
              {bookingStatuses.map((item) => {
                return (
                  <Select.Option value={item.code}>{item.name}</Select.Option>
                );
              })}
            </Select>
          </>
        );
      },
      sorter: (a, b) => a.statusCode.localeCompare(b.statusCode),
    },
  ];

  const actionColumns = [
    {
      title: "Actions",
      key: "action",
      fixed: "right",
      width: 160,
      render: (row, value) => {
        return (
          <>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <Link
                to={`/update-booking/${row.id}`}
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
                to={`/add-booking?carryForward=${row.id}&serviceCenterCode=${
                  selectedServiceCenter ? selectedServiceCenter.code : ""
                }`}
                style={{ color: "inherit" }}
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
          </>
        );
      },
    },
  ];

  const resetFormAndData = () => {
    setDate(null);
    setDateStr(null);
    setSelectedServiceAdvisor(null);
    setSelectedServiceAdvisorId(null);
    setCustomerMobileNumber(null);
    setCustomerName(null);
    setVehicleRegNumber(null);
    dispatch({
      type: types.SEARCH_APPOINTMENTS_RESET,
    });
  };

  const onRow = (record) => ({
    style: {
      backgroundColor: record.statusColorCode
        ? hexToRgba(record.statusColorCode, 0.5)
        : "transparent",
    },
  });

  return (
    <>
      <Card>
        <Row justify="end"></Row>
        <Row gutter={8} style={{ margin: "16px 0px" }}>
          <Col span={4}>
            <Text strong>Service Center</Text>
            {selectedServiceCenter && (
              <Select
                style={{ width: "100%" }}
                defaultValue={selectedServiceCenter.code}
                onChange={(value) => {
                  const selected = profile.serviceCenters.find(
                    (item) => item.code === value
                  );
                  setSelectedServiceCenter(selected);
                }}
                options={
                  profile &&
                  profile.serviceCenters.map((serviceCenter) => {
                    return {
                      value: serviceCenter.code,
                      label: serviceCenter.name,
                    };
                  })
                }
              />
            )}
          </Col>
          <Col span={4}>
            <Text strong>Service Advisor</Text>
            <Select
              loading={serviceCenterStaffLoading}
              placeholder="ALL SERVICE ADVISORS"
              allowClear={true}
              onClear={() => {
                setSelectedServiceAdvisor(null);
                setSelectedServiceAdvisorId(null);
              }}
              value={selectedServiceAdvisorId}
              style={{ width: "100%" }}
              onChange={(value) => {
                const selected = serviceAdvisors.find(
                  (item) => item.userId === value
                );
                if (selected) {
                  setSelectedServiceAdvisor(selected);
                  setSelectedServiceAdvisorId(selected.userId);
                }
              }}
              options={serviceAdvisors.map((serviceAdvisor) => {
                return {
                  value: serviceAdvisor.userId,
                  label: serviceAdvisor.userName,
                };
              })}
            />
          </Col>
          <Col span={4}>
            <Text strong>Date</Text>
            <DatePicker
              allowClear
              placeholder="ALL DATE BOOKING"
              value={date}
              style={{ width: "100%" }}
              format={dateFormat}
              onChange={(date, dateString) => {
                console.log("date", date);
                console.log("dateString", dateString);
                setDate(date ? date : null);
                setDateStr(dateString ? dateString : null);
              }}
            />
          </Col>
          <Col span={4}>
            <Text strong>Vehicle Registeration Number</Text>
            <Input
              placeholder="TYPE REG. NUMBER"
              value={vehicleRegNumber}
              onChange={(e) => {
                setVehicleRegNumber(e.target.value);
              }}
            />
          </Col>
          <Col span={6}>
            <Text strong>Booking Status</Text>
            <Select
              allowClear
              placeholder="ALL BOOKING STATUSES"
              mode="multiple"
              style={{ width: "100%" }}
              defaultValue={selectedBookingStatusCodes}
              onChange={(newValues) => {
                setSelectedBookingStatusCodes(newValues);
              }}
            >
              {bookingStatuses.map((item) => {
                return (
                  <Select.Option value={item.code}>{item.name}</Select.Option>
                );
              })}
            </Select>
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
                  selectedServiceCenter &&
                  !date &&
                  //   !customerName &&
                  //   !customerMobileNumber &&
                  !vehicleRegNumber &&
                  !selectedServiceCenter &&
                  !selectedServiceAdvisor
                ) {
                  message.error("Please add atleast one filter to search!");
                  return;
                }
                dispatch(
                  searchAppointments(
                    navigate,
                    dateStr,
                    vehicleRegNumber,
                    null,
                    null,
                    selectedServiceCenter ? selectedServiceCenter.code : null,
                    selectedServiceAdvisor
                      ? selectedServiceAdvisor.userId
                      : null,
                    selectedBookingStatusCodes
                  )
                );
              }}
            >
              Filter
            </Button>
          </Col>
          {/* <Col span={2}>
            <Button
              disabled={searchAppointmentsLoading}
              block
              style={{ marginTop: "20px" }}
              onClick={resetFormAndData}
            >
              Reset
            </Button>
          </Col> */}
        </Row>
        <Row justify="space-between" style={{ alignItems: "center" }}>
          <Col>
            <Title
              level={5}
              style={{ marginTop: "1em" }}
            >{`Appointments Count: (${searchAppointmentsData.length})`}</Title>
          </Col>
          {profile &&
            [SUPER_ADMIN, ADMIN, RECEPTIONIST].includes(profile.roleCode) && (
              <Col
                span={4}
                style={{ display: "flex", justifyContent: "flex-end" }}
              >
                <Link
                  to={`/add-booking${
                    selectedServiceCenter
                      ? `?serviceCenterCode=${selectedServiceCenter.code}`
                      : ""
                  }`}
                  style={{ color: "inherit" }}
                  target="_blank"
                >
                  <Button type="primary" icon={<PlusOutlined />}>
                    Add Booking
                  </Button>
                </Link>
              </Col>
            )}
        </Row>
        <Table
          bordered
          rowKey="id"
          size="middle"
          columns={
            profile &&
            [SUPER_ADMIN, ADMIN, RECEPTIONIST].includes(profile.roleCode)
              ? [...initialColumns, ...actionColumns]
              : initialColumns
          }
          // scroll={{ x: "fit-content" }}
          scroll={{ x: "calc(1000px + 70%)" }}
          dataSource={searchAppointmentsData}
          loading={
            profileLoading ||
            searchAppointmentsLoading ||
            bookingStatusesLoading
          }
          onRow={onRow}
          rowHoverable={false}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
          }}
        />
      </Card>
    </>
  );
};

export default DayViewBookings;
