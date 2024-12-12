import React from "react";
import {
  Button,
  Card,
  Col,
  Image,
  Modal,
  Popover,
  Row,
  Select,
  Table,
  theme,
  Typography,
} from "antd";
import {
  convertFloatToHoursMinutes,
  hexToRgba,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";
import {
  DatabaseOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  getBookingTransactionsByTodayAndServiceCenter,
  updateBooking,
} from "../../redux/BookingTransactionActions";
import { getBookingStatusesFetch } from "../../redux/actions";
import { FullScreen, useFullScreenHandle } from "react-full-screen";
import processGIF from "../../assets/images/process.gif";
import moment from "moment";
import { bookingStatusConstants, rolesConstants } from "../../constants";
import appConfig from "../../appConfig";

const appCode = process.env.REACT_APP_CODE;
const { showSendSMS } = appConfig[appCode] || {};

const { Text } = Typography;

const {
  SUPER_ADMIN,
  ADMIN,
  RECEPTIONIST,
  SERVICE_ADVISOR,
  SERVICE_TECHNICIAN,
  VIEW_ONLY,
} = rolesConstants;

const Services = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = theme.useToken();

  const handleFullScreen = useFullScreenHandle();

  const { loading: profileLoading, data: profile } = useSelector(
    (state) => state.profile
  );
  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);
  const { byTodayAndServiceCenter: byTodayAndServiceCenterBookings } =
    useSelector((state) => state.bookingTransactions);
  const { loading: bookingTransactionsLoading, list: bookingTransactions } =
    byTodayAndServiceCenterBookings;

  const [isFullScreen, setIsFullScreen] = React.useState(false);
  const [todayDate] = React.useState(moment().format("DD-MM-YYYY"));
  // const [todayDate] = React.useState("29-09-2024");
  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);

  const [filteredTransactions, setFilteredTransactions] = React.useState([]);

  React.useEffect(() => {
    dispatch(getBookingStatusesFetch(navigate));
  }, [dispatch, navigate]);

  React.useEffect(() => {
    if (profile && profile.serviceCenters.length) {
      setSelectedServiceCenter(profile.serviceCenters[0]);
    }
  }, [profile]);

  React.useEffect(() => {
    if (todayDate && selectedServiceCenter) {
      dispatch(
        getBookingTransactionsByTodayAndServiceCenter(
          navigate,
          todayDate,
          selectedServiceCenter.code
        )
      );
    }
  }, [dispatch, navigate, todayDate, selectedServiceCenter]);

  React.useEffect(() => {
    const intervalCall = setInterval(() => {
      dispatch(
        getBookingTransactionsByTodayAndServiceCenter(
          navigate,
          todayDate,
          selectedServiceCenter.code,
          true
        )
      );
    }, 5000);
    return () => {
      clearInterval(intervalCall);
    };
  }, [dispatch, navigate, todayDate, selectedServiceCenter]);

  React.useEffect(() => {
    if (bookingTransactions.length) {
      //   setSelectedServiceCenter(profile.serviceCenters[0]);
      const sortedTransaction = bookingTransactions
        .filter(
          (transaction) =>
            transaction.statusCode !== bookingStatusConstants.CANCELLED ||
            transaction.statusCode !== bookingStatusConstants.NO_SHOW
        )
        .sort((a, b) =>
          // b.statusCode - a.statusCode &&
          a.customerName.localeCompare(b.customerName)
        );
      setFilteredTransactions(sortedTransaction);
    } else {
      setFilteredTransactions([]);
    }
  }, [bookingTransactions]);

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

  const updateBookingStatus = async (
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
    await dispatch(updateBooking(navigate, requestData));
  };

  const renderIdText = (row) => {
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
        <Text style={{ textDecoration: "underline" }}>{row.id}</Text>
      </Popover>
    );
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 100,
      render: (value, row) => {
        return (
          <div style={{ cursor: "pointer" }}>
            {row.statusCode === bookingStatusConstants.WORK_IN_PROGRESS ? (
              <>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Image width={20} src={processGIF} preview={false} />
                  <div style={{ marginLeft: "5px" }}>{renderIdText(row)}</div>
                </div>
              </>
            ) : (
              renderIdText(row)
            )}
          </div>
        );
      },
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
    // {
    //   title: "Customer Name",
    //   dataIndex: "customerName",
    //   key: "customerName",
    //   sorter: (a, b) => a.customerName.localeCompare(b.customerName),
    //   sortOrder: "ascend",
    //   showSorterTooltip: false,
    //   sortIcon: () => null,
    //   onHeaderCell: () => ({
    //     style: {
    //       cursor: "default",
    //       // background: token.colorBorder,
    //     },
    //   }),
    //   render(value, row) {
    //     return {
    //       props: {
    //         style: {
    //           backgroundColor: row.statusColorCode
    //             ? hexToRgba(row.statusColorCode, 0.1)
    //             : "transparent",
    //         },
    //       },
    //       children: value,
    //     };
    //   },
    // },
    {
      title: "Customer Mobile",
      dataIndex: "customerMobile",
      key: "customerMobile",
    },
    {
      title: "Reg. Number",
      dataIndex: "vehicleRegNumber",
      key: "vehicleRegNumber",
    },
    {
      title: "VIN. Number",
      dataIndex: "vinNumber",
      key: "vinNumber",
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
      title: "Remarks/Notes",
      dataIndex: "remarks",
      key: "remarks",
      render: (value) => (value ? value : "---"),
    },
    {
      title: "Booking Status",
      dataIndex: "statusName",
      key: "statusName",
      fixed: "right",
      render: (value, row) => {
        return {
          props: {
            style: {
              backgroundColor: row.statusColorCode
                ? hexToRgba(row.statusColorCode, 0.1)
                : "transparent",
            },
          },
          children:
            profile && profile.roleCode === VIEW_ONLY ? (
              value
            ) : (
              <Select
                style={{ width: "100%" }}
                defaultValue={row.statusCode}
                disabled={row.statusCode === bookingStatusConstants.CANCELLED}
                onChange={(newValue) => handleStatusChange(newValue, row)}
              >
                {bookingStatuses.map((item) => {
                  return (
                    <Select.Option value={item.code}>{item.name}</Select.Option>
                  );
                })}
              </Select>
            ),
        };
      },
      sorter: (a, b) => a.statusCode.localeCompare(b.statusCode),
    },
  ];

  const onRow = (record) => ({
    style: {
      backgroundColor: record.statusColorCode
        ? hexToRgba(record.statusColorCode, 0.5)
        : "transparent",
    },
  });

  return (
    <>
      <Row gutter={[4]} style={{ marginBottom: "8px" }}>
        <Col span={6}>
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
      </Row>
      <FullScreen
        handle={handleFullScreen}
        onChange={(state, handle) => {
          setIsFullScreen(state);
        }}
      >
        <Row>
          <Col span={24}>
            <Card
              style={{ height: isFullScreen ? "100vh" : "100%" }}
              title={
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <div>
                    <DatabaseOutlined />{" "}
                    <Text>
                      {`Today Appointments(${filteredTransactions.length})`}{" "}
                    </Text>
                  </div>
                  {isFullScreen ? (
                    <FullscreenExitOutlined
                      style={{ fontSize: 20, cursor: "pointer" }}
                      onClick={handleFullScreen.exit}
                    />
                  ) : (
                    <FullscreenOutlined
                      style={{ fontSize: 20, cursor: "pointer" }}
                      onClick={handleFullScreen.enter}
                    />
                  )}
                </div>
              }
              bordered={false}
            >
              <Table
                bordered
                rowKey="id"
                size="middle"
                columns={columns}
                dataSource={filteredTransactions}
                loading={
                  profileLoading ||
                  bookingTransactionsLoading ||
                  bookingStatusesLoading
                }
                pagination={false}
                rowHoverable={false}
                onRow={onRow}
              />
            </Card>
          </Col>
        </Row>
      </FullScreen>
    </>
  );
};

export default Services;
