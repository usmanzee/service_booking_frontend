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
  Card,
} from "antd";
import dayjs from "dayjs";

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
import { getBookingStatusesFetch, getServiceStaff } from "../../redux/actions";

import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);
// const dateFormat = "YYYY-MM-DD";
const dateFormat = "DD-MM-YYYY";
const currentDate = dayjs();
const currentDateString = currentDate.format(dateFormat);

const { Title, Text } = Typography;

const DayViewBookings = (props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading: profileLoading, data: profile } = useSelector(
    (state) => state.profile
  );

  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);

  const { loading: serviceCenterStaffLoading, list: serviceCenterStaff } =
    useSelector((state) => state.serviceCenterStaff);

  const { loading: searchAppointmentsLoading, list: searchAppointmentsData } =
    useSelector((state) => state.searchAppointments);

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
  const [selectedOnce, setSelectedOnce] = React.useState(false);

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
    if (selectedServiceCenter && dateStr && !selectedOnce) {
      dispatch(
        searchAppointments(
          navigate,
          dateStr,
          null,
          null,
          null,
          selectedServiceCenter ? selectedServiceCenter.code : null,
          null
        )
      );
      setSelectedOnce(true);
    } else {
      console.log("Component re-rendered or waiting for selection");
    }
    return () => {};
  }, [dispatch, navigate, selectedServiceCenter, dateStr, selectedOnce]);

  React.useEffect(() => {
    if (serviceCenterStaff.length) {
      const advisors = serviceCenterStaff.filter((item) => item.roleId === 3);
      setServiceAdvisors(advisors);
    }
  }, [serviceCenterStaff]);

  const handleStatusChange = async (newStatusId, appointment) => {
    const requestData = {
      ...appointment,
      date: moment(appointment.bookingDate).format("MMM,DD YYYY"),
      location: appointment.locationCode,
      timeSlot: appointment.slotCode,
      vehicleModel: appointment.vehicleModelCode.toString(),
      vehicleModelYear: appointment.vehicleModelYear.toString(),
      vehicleRegNo: appointment.vehicleRegNumber.toString(),
      statusId: newStatusId,
    };
    await dispatch(updateBooking(navigate, requestData));
  };

  const columns = [
    {
      title: "Booking Date",
      dataIndex: "bookingDate",
      key: "bookingDate",
      sorter: (a, b) => new Date(a.bookingDate) - new Date(b.bookingDate),
      defaultSortOrder: "ascend",
    },
    {
      title: "Booking Time",
      dataIndex: "slotStartTime",
      key: "slotStartTime",
      render: (value) => {
        return twenty4HourTo12Hour(value);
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
      render: (value, row) => {
        return (
          <Select
            style={{ width: "100%" }}
            defaultValue={row.statusId}
            disabled={row.statusId === 5}
            onChange={(newValue) => handleStatusChange(newValue, row)}
          >
            {bookingStatuses.map((item) => {
              return <Select.Option value={item.id}>{item.name}</Select.Option>;
            })}
          </Select>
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

  return (
    <>
      <Card>
        <Row gutter={8} style={{ margin: "16px 0px" }}>
          <Col span={5}>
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
          <Col span={5}>
            <Text strong>Service Advisor</Text>
            <Select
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
                      : null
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
      </Card>
    </>
  );
};

export default DayViewBookings;
