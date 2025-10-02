import React from "react";
import {
  Avatar,
  Button,
  Card,
  Col,
  DatePicker,
  Image,
  Modal,
  Popover,
  Row,
  Select,
  Table,
  theme,
  Tooltip,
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
  UserSwitchOutlined,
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
import dayjs from "dayjs";
import { bookingStatusConstants, rolesConstants } from "../../constants";

const { Text } = Typography;

const dateTimeFormat = "MMM DD, YYYY hh:mm A";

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
  const dateFormat = "YYYY-MM-DD";

  const {
    loading: profileLoading,
    data: profile,
    selectedBrand,
  } = useSelector((state) => state.profile);
  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);
  const { byTodayAndServiceCenter: byTodayAndServiceCenterBookings } =
    useSelector((state) => state.bookingTransactions);
  const { loading: bookingTransactionsLoading, list: bookingTransactions } =
    byTodayAndServiceCenterBookings;

  const [isFullScreen, setIsFullScreen] = React.useState(false);
  const [selectedDate, setSelectedDate] = React.useState(dayjs());
  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);
  const [filteredTransactions, setFilteredTransactions] = React.useState([]);
  const serviceCenterChangedByBrand = React.useRef(false);

  React.useEffect(() => {
    if (selectedBrand) {
      dispatch(getBookingStatusesFetch(navigate, selectedBrand.brandCode));
    }
  }, [dispatch, navigate, selectedBrand]);

  // Combined effect to handle brand change and set service center
  React.useEffect(() => {
    if (selectedBrand && selectedBrand.serviceCenters.length) {
      const newServiceCenter = selectedBrand.serviceCenters[0];
      console.log(
        "Brand changed - setting service center and making API call",
        {
          brandCode: selectedBrand.brandCode,
          serviceCenterCode: newServiceCenter.code,
        }
      );

      // Set flag to indicate service center is changing due to brand change
      serviceCenterChangedByBrand.current = true;
      setSelectedServiceCenter(newServiceCenter);

      // Make API call immediately with new brand and service center
      if (selectedDate) {
        const startDate = selectedDate.startOf("day").format(dateFormat);
        const endDate = selectedDate.endOf("day").format(dateFormat);

        dispatch(
          getBookingTransactionsByTodayAndServiceCenter(navigate, {
            startDate,
            endDate,
            serviceCenterCode: newServiceCenter.code,
            brandCode: selectedBrand.brandCode,
          })
        );
      }
    } else {
      setSelectedServiceCenter(null);
    }
  }, [selectedBrand?.brandCode]); // Only depend on brandCode to avoid re-runs

  // Effect for date changes and manual service center changes
  React.useEffect(() => {
    if (!selectedServiceCenter || !selectedBrand || !selectedDate) return;

    // Skip API call if service center change was due to brand change
    if (serviceCenterChangedByBrand.current) {
      console.log(
        "Skipping API call - service center changed due to brand change"
      );
      serviceCenterChangedByBrand.current = false;
      return;
    }

    console.log("Date/Service center changed - making API call", {
      date: selectedDate.format(dateFormat),
      serviceCenterCode: selectedServiceCenter.code,
      brandCode: selectedBrand.brandCode,
    });

    const startDate = selectedDate.startOf("day").format(dateFormat);
    const endDate = selectedDate.endOf("day").format(dateFormat);

    dispatch(
      getBookingTransactionsByTodayAndServiceCenter(navigate, {
        startDate,
        endDate,
        serviceCenterCode: selectedServiceCenter.code,
        brandCode: selectedBrand.brandCode,
      })
    );

    const intervalId = setInterval(() => {
      dispatch(
        getBookingTransactionsByTodayAndServiceCenter(navigate, {
          startDate,
          endDate,
          serviceCenterCode: selectedServiceCenter.code,
          brandCode: selectedBrand.brandCode,
          isUpdate: true,
        })
      );
    }, 5000);

    return () => clearInterval(intervalId);
  }, [dispatch, navigate, selectedDate, selectedServiceCenter?.code]); // Don't include selectedBrand

  React.useEffect(() => {
    if (bookingTransactions.length) {
      const sortedTransaction = bookingTransactions
        .filter(
          (transaction) =>
            transaction.statusCode !== bookingStatusConstants.CANCELLED ||
            transaction.statusCode !== bookingStatusConstants.NO_SHOW
        )
        .sort((a, b) => a.customerName.localeCompare(b.customerName));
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
      selectedBrand.sendSMS &&
      (newStatusCode == bookingStatusConstants.CANCELLED ||
        newStatusCode === bookingStatusConstants.COMPLETED ||
        newStatusCode === bookingStatusConstants.DELIVERED);

    const modalInstance = Modal.confirm({
      width: showSMSOption ? "30%" : "25%",
      title: !showSMSOption
        ? `Update Status`
        : `Update Status & Send SMS Confirmation"`,
      content: !showSMSOption
        ? `Are you sure you want to update the status to "${newStatusCode}"?`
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
      date: dayjs(appointment.bookingDate).format("MMM,DD YYYY"),
      location: appointment.locationCode,
      timeSlot: appointment.slotCode,
      vehicleModel: appointment.vehicleModelCode.toString(),
      vehicleModelYear: appointment.vehicleModelYear.toString(),
      vehicleRegNo: appointment.vehicleRegNumber.toString(),
      statusCode: newStatusCode,
      sendSmsToCustomer,
      actionType: "updateStatus",
      brandCode: appointment?.appCode,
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
    // {
    //   title: "ID",
    //   dataIndex: "id",
    //   key: "id",
    //   width: 100,
    //   render: (value, row) => {
    //     return (
    //       <div style={{ cursor: "pointer" }}>
    //         {row.statusCode === bookingStatusConstants.WORK_IN_PROGRESS ? (
    //           <>
    //             <div
    //               style={{
    //                 display: "flex",
    //                 flexDirection: "row",
    //                 alignItems: "center",
    //               }}
    //             >
    //               <Image width={20} src={processGIF} preview={false} />
    //               <div style={{ marginLeft: "5px" }}>{renderIdText(row)}</div>
    //             </div>
    //           </>
    //         ) : (
    //           renderIdText(row)
    //         )}
    //       </div>
    //     );
    //   },
    // },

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
                <Tooltip placement="top" title={"Carry Forward"}>
                  <Avatar
                    style={{
                      backgroundColor: token.colorWarningBorder,
                      color: token.colorWarningTextActive,
                      marginRight: 4,
                    }}
                  >
                    CF
                  </Avatar>
                </Tooltip>
              )}
              {row.isWalkin && (
                <Tooltip placement="top" title={"Walk-In"}>
                  <Avatar
                    style={{
                      backgroundColor: token.colorInfoBorder,
                      color: token.colorInfoTextActive,
                      marginRight: 4,
                    }}
                  >
                    WI
                  </Avatar>
                </Tooltip>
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
      render: (value, row) => {
        const hasCsr = row.csrName || row.csrMobile;
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span>{value}</span>
            {hasCsr && (
              <Tooltip
                title={
                  <div>
                    <div>
                      <strong>Customer Service Representative:</strong>
                    </div>
                    <div>Name: {row.csrName || "N/A"}</div>
                    <div>
                      Mobile: {row.csrMobile ? `+971 ${row.csrMobile}` : "N/A"}
                    </div>
                  </div>
                }
                placement="top"
              >
                <Button
                  type="text"
                  size="small"
                  style={{
                    padding: 0,
                    minWidth: "auto",
                    height: "auto",
                    color: token.colorPrimary,
                    fontSize: "14px",
                  }}
                  icon={<UserSwitchOutlined />}
                />
              </Tooltip>
            )}
          </div>
        );
      },
    },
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
      width: 220,
      render: (value, row) => {
        const statusDateRaw =
          row.lastStatusChangedAt && row.lastStatusChangedAt !== "null"
            ? row.lastStatusChangedAt
            : row.bookingDateTime;

        const statusDate = statusDateRaw
          ? dayjs(statusDateRaw).format(dateTimeFormat)
          : "---";

        return (
          <>
            {profile && profile.roleCode === VIEW_ONLY ? (
              <div>
                <div>{value}</div>
                <div style={{ fontSize: "12px", color: "#888" }}>
                  Last Updated: {statusDate}
                </div>
              </div>
            ) : (
              <>
                <Select
                  style={{ width: "100%" }}
                  value={value}
                  disabled={row.statusCode === bookingStatusConstants.CANCELLED}
                  onChange={(newValue) => handleStatusChange(newValue, row)}
                >
                  {bookingStatuses.map((item) => (
                    <Select.Option value={item.code}>{item.name}</Select.Option>
                  ))}
                </Select>
                <div
                  style={{ fontSize: "12px", color: "#888", marginTop: "4px" }}
                >
                  Last Updated: {statusDate}
                </div>
              </>
            )}
          </>
        );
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
        <Col span={3}>
          <DatePicker
            style={{ width: "100%" }}
            allowClear={false}
            picker="date"
            defaultValue={dayjs()}
            format={dateFormat}
            onChange={(date) => {
              if (date) {
                setSelectedDate(date);
              }
            }}
          />
        </Col>
        <Col span={3}>
          {selectedBrand?.serviceCenters.length && selectedServiceCenter && (
            <Select
              style={{ width: "100%" }}
              value={
                selectedServiceCenter ? selectedServiceCenter.code : undefined
              }
              onChange={(value) => {
                const selected = selectedBrand.serviceCenters.find(
                  (item) => item.code === value
                );
                // This is a manual change, so don't set the flag
                serviceCenterChangedByBrand.current = false;
                setSelectedServiceCenter(selected);
              }}
              options={selectedBrand.serviceCenters.map((serviceCenter) => {
                return {
                  value: serviceCenter.code,
                  label: serviceCenter.name,
                };
              })}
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
                      {`Appointments for ${selectedDate.format(dateFormat)} (${
                        filteredTransactions.length
                      })`}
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
