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
  Tooltip,
} from "antd";
import {
  AddBookingModal,
  StatusChangeModal,
  RemarksModal,
  RecoveryRequestModal,
} from "../../components";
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
  updateInternalNotes,
  resetInternalNotesState,
  updateRemarks,
  resetRemarksState,
} from "../../redux/BookingTransactionActions";
import {
  getRecoveryCompanies,
  getRecoveryStatuses,
} from "../../redux/RecoveryActions";
import { getBookingStatusesFetch, getServiceStaff } from "../../redux/actions";
import customParseFormat from "dayjs/plugin/customParseFormat";
import {
  ArrowRightOutlined,
  EditOutlined,
  PlusOutlined,
  UserSwitchOutlined,
  PrinterOutlined,
  FormOutlined,
  CarOutlined,
} from "@ant-design/icons";
import { bookingStatusConstants, rolesConstants } from "../../constants";
import { useReactToPrint } from "react-to-print";
import { BookingPrintComponent } from "../../components/BookingPrintComponent";
import { BookingExportComponent, InternalNotesModal } from "../../components";

dayjs.extend(customParseFormat);

const dateTimeFormat = "MMM DD, YYYY hh:mm A";
const dateFormat = "YYYY-MM-DD";
const currentDate = dayjs();
const currentDateString = currentDate.format(dateFormat);

const { Title, Text } = Typography;

const {
  SUPER_ADMIN,
  ADMIN,
  RECEPTIONIST,
  SERVICE_ADVISOR,
  SERVICE_TECHNICIAN,
  VIEW_ONLY,
} = rolesConstants;

const SearchBookings = (props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = theme.useToken();

  const {
    loading: profileLoading,
    data: profile,
    selectedBrand,
  } = useSelector((state) => state.profile);
  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);
  const { loading: serviceCenterStaffLoading, list: serviceCenterStaff } =
    useSelector((state) => state.serviceCenterStaff);
  const { searchAppointments: searchAppointmentsBookings } = useSelector(
    (state) => state.bookingTransactions,
  );
  const {
    loading: searchAppointmentsLoading,
    refreshing: searchAppointmentsRefreshing,
    list: searchAppointmentsData,
  } = searchAppointmentsBookings;

  const {
    loading: internalNotesLoading,
    success: internalNotesSuccess,
    data: internalNotesData,
  } = useSelector((state) => state.internalNotes);

  const {
    loading: remarksLoading,
    success: remarksSuccess,
    data: remarksData,
  } = useSelector((state) => state.remarks);

  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);
  const [serviceAdvisors, setServiceAdvisors] = React.useState([]);
  const [selectedServiceAdvisor, setSelectedServiceAdvisor] =
    React.useState(null);
  const [dateRange, setDateRange] = React.useState([
    dayjs(currentDate, dateFormat),
    dayjs(currentDate, dateFormat),
  ]);
  const [startDateStr, setStartDateStr] = React.useState(currentDateString);
  const [endDateStr, setEndDateStr] = React.useState(currentDateString);
  const [customerName, setCustomerName] = React.useState(null);
  const [customerMobileNumber, setCustomerMobileNumber] = React.useState(null);
  const [vehicleRegNumber, setVehicleRegNumber] = React.useState(null);
  const [vinNumber, setVinNumber] = React.useState(null);
  const [selectedBookingStatusCodes, setSelectedBookingStatusCodes] =
    React.useState([]);
  const [bookingId, setBookingId] = React.useState(null);
  const [printModalVisible, setPrintModalVisible] = React.useState(false);
  const [selectedBookingToPrint, setSelectedBookingToPrint] =
    React.useState(null);
  const [notesModalVisible, setNotesModalVisible] = React.useState(false);
  const [selectedBookingForNotes, setSelectedBookingForNotes] =
    React.useState(null);
  const [remarksModalVisible, setRemarksModalVisible] = React.useState(false);
  const [selectedBookingForRemarks, setSelectedBookingForRemarks] =
    React.useState(null);
  const printRef = React.useRef(null);

  // Status change modal state
  const [statusChangeModalVisible, setStatusChangeModalVisible] =
    React.useState(false);
  const [statusChangeAppointment, setStatusChangeAppointment] =
    React.useState(null);
  const [statusChangeNewCode, setStatusChangeNewCode] = React.useState(null);

  // Recovery modal state
  const [recoveryModalVisible, setRecoveryModalVisible] = React.useState(false);
  const [selectedBookingForRecovery, setSelectedBookingForRecovery] =
    React.useState(null);

  const [addBookingModalOpen, setAddBookingModalOpen] = React.useState(false);
  const [addBookingModalParams, setAddBookingModalParams] = React.useState({
    initialServiceCenterCode: null,
    carryForwardId: null,
  });

  const serviceCenterChangedByBrand = React.useRef(false);
  const staffFetchedForBrandChange = React.useRef(false);

  // Combined effect to handle brand change, set service center, and make auto API call
  React.useEffect(() => {
    setVehicleRegNumber(null);
    setVinNumber(null);
    setSelectedBookingStatusCodes([]);
    setSelectedServiceAdvisor(null);
    setSelectedServiceCenter(null);
    setCustomerMobileNumber(null);
    setCustomerName(null);
    setBookingId(null);

    if (selectedBrand && selectedBrand.serviceCenters.length) {
      console.log(
        "Brand changed - setting service center and making auto API call",
        {
          brandCode: selectedBrand.brandCode,
          serviceCenterCode: selectedBrand.serviceCenters[0].code,
        },
      );

      const newServiceCenter = selectedBrand.serviceCenters[0];
      const defaultBookingStatusCodes = [
        bookingStatusConstants.APPOINTMENT_BOOKED,
        bookingStatusConstants.CUSTOMER_ARRIVED,
        bookingStatusConstants.WORK_IN_PROGRESS,
        bookingStatusConstants.COMPLETED,
      ];

      // Set flags to indicate changes are due to brand change
      serviceCenterChangedByBrand.current = true;
      staffFetchedForBrandChange.current = true;

      setSelectedServiceCenter(newServiceCenter);
      setSelectedBookingStatusCodes(defaultBookingStatusCodes);

      // Fetch service staff for the new service center
      dispatch(
        getServiceStaff(
          navigate,
          newServiceCenter.code,
          selectedBrand.brandCode,
        ),
      );

      // Make auto API call with new brand and service center
      if (startDateStr && endDateStr) {
        const requestData = {
          navigate,
          startDate: startDateStr,
          endDate: endDateStr,
          vehicleRegNumber: null,
          vinNumber: null,
          customerMobileNumber: null,
          customerName: null,
          bookingId: null,
          serviceCenterCode: newServiceCenter.code,
          serviceAdvisorUserId: null,
          statusCodes: defaultBookingStatusCodes,
          isRefresh: false,
          brandCode: selectedBrand.brandCode,
        };

        dispatch(searchAppointments(requestData));
      }
    }
  }, [selectedBrand?.brandCode]); // Only depend on brandCode to avoid re-runs

  React.useEffect(() => {
    if (selectedBrand) {
      dispatch(getBookingStatusesFetch(navigate, selectedBrand.brandCode));
    }
  }, [dispatch, navigate, selectedBrand]);

  // Fetch recovery companies and statuses on brand change (if recovery is enabled)
  React.useEffect(() => {
    if (selectedBrand?.isRecoveryEnabled && selectedBrand?.brandCode) {
      dispatch(getRecoveryCompanies(navigate, selectedBrand.brandCode));
      dispatch(getRecoveryStatuses(navigate, selectedBrand.brandCode));
    }
  }, [
    dispatch,
    navigate,
    selectedBrand?.brandCode,
    selectedBrand?.isRecoveryEnabled,
  ]);

  // Effect for fetching service staff (manual service center changes only)
  React.useEffect(() => {
    if (!selectedServiceCenter || !selectedBrand) return;

    // Skip if staff was already fetched due to brand change
    if (staffFetchedForBrandChange.current) {
      console.log("Skipping staff fetch - already fetched due to brand change");
      staffFetchedForBrandChange.current = false;
      return;
    }

    console.log("Fetching staff for manual service center change", {
      serviceCenterCode: selectedServiceCenter.code,
      brandCode: selectedBrand.brandCode,
    });

    dispatch(
      getServiceStaff(
        navigate,
        selectedServiceCenter.code,
        selectedBrand.brandCode,
      ),
    );
  }, [
    dispatch,
    navigate,
    selectedServiceCenter?.code,
    selectedBrand?.brandCode,
  ]);

  // Effect for date changes, manual service center changes, and auto-fetching
  React.useEffect(() => {
    if (
      !selectedServiceCenter ||
      !selectedBrand ||
      !startDateStr ||
      !endDateStr
    )
      return;

    // Skip API call if service center change was due to brand change
    if (serviceCenterChangedByBrand.current) {
      console.log(
        "Skipping API call - service center changed due to brand change",
      );
      serviceCenterChangedByBrand.current = false;
      return;
    }

    console.log("Date/Service center changed - making auto API call", {
      startDate: startDateStr,
      endDate: endDateStr,
      serviceCenterCode: selectedServiceCenter.code,
      brandCode: selectedBrand.brandCode,
    });

    const requestData = {
      navigate,
      startDate: startDateStr,
      endDate: endDateStr,
      vehicleRegNumber: null,
      vinNumber: null,
      customerMobileNumber: null,
      customerName: null,
      bookingId: null,
      serviceCenterCode: selectedServiceCenter.code,
      serviceAdvisorUserId: selectedServiceAdvisor
        ? selectedServiceAdvisor.userId
        : null,
      statusCodes: selectedBookingStatusCodes.length
        ? selectedBookingStatusCodes
        : [],
      isRefresh: false,
      brandCode: selectedBrand.brandCode,
    };

    dispatch(searchAppointments(requestData));
  }, [
    dispatch,
    navigate,
    startDateStr,
    endDateStr,
    selectedBookingStatusCodes,
    selectedServiceCenter,
    selectedBrand,
    selectedServiceAdvisor,
  ]);

  // Auto-refresh interval effect
  React.useEffect(() => {
    let intervalId;
    const refreshAppointments = async () => {
      try {
        if (
          !selectedServiceCenter ||
          !selectedBrand ||
          !startDateStr ||
          !endDateStr
        )
          return;

        // Skip if searchAppointments is already loading
        if (searchAppointmentsLoading) {
          console.log(
            "Skipping auto-refresh - search appointments already loading",
          );
          return;
        }

        console.log("Auto-refresh: Making interval API call");

        const requestData = {
          navigate,
          startDate: startDateStr,
          endDate: endDateStr,
          vehicleRegNumber: vehicleRegNumber || null,
          vinNumber: vinNumber || null,
          customerMobileNumber: customerMobileNumber || null,
          customerName: customerName || null,
          bookingId: bookingId || null,
          serviceCenterCode: selectedServiceCenter.code,
          serviceAdvisorUserId: selectedServiceAdvisor
            ? selectedServiceAdvisor.userId
            : null,
          statusCodes: selectedBookingStatusCodes.length
            ? selectedBookingStatusCodes
            : [],
          isRefresh: true,
          brandCode: selectedBrand.brandCode,
        };
        dispatch(searchAppointments(requestData));
      } catch (error) {
        console.error("Error while interval data fetch:", error);
      }
    };

    if (selectedServiceCenter && selectedBrand && startDateStr && endDateStr) {
      intervalId = setInterval(refreshAppointments, 10000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [
    selectedServiceCenter?.code,
    selectedBrand?.brandCode,
    startDateStr,
    endDateStr,
    vehicleRegNumber,
    vinNumber,
    selectedServiceAdvisor?.userId,
    selectedBookingStatusCodes.join(","),
    customerMobileNumber,
    customerName,
    bookingId,
    searchAppointmentsLoading, // Add loading state as dependency
  ]);

  React.useEffect(() => {
    if (serviceCenterStaff.length) {
      const advisors = serviceCenterStaff.filter(
        (item) => item.roleCode === SERVICE_ADVISOR,
      );
      setSelectedServiceAdvisor(null);
      setServiceAdvisors(advisors);
    }
  }, [serviceCenterStaff]);

  // Handle internal notes update success
  React.useEffect(() => {
    if (internalNotesSuccess && internalNotesData) {
      setNotesModalVisible(false);
      setSelectedBookingForNotes(null);
      dispatch(resetInternalNotesState());
    }
  }, [internalNotesSuccess, internalNotesData, dispatch]);

  // Handle remarks update success
  React.useEffect(() => {
    if (remarksSuccess && remarksData) {
      setRemarksModalVisible(false);
      setSelectedBookingForRemarks(null);
      dispatch(resetRemarksState());
    }
  }, [remarksSuccess, remarksData, dispatch]);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: selectedBookingToPrint
      ? `Booking_${selectedBookingToPrint.id}_${
          selectedBookingToPrint.customerName || "Details"
        }`
      : "Booking_Details",
    pageStyle: `
      @page {
        size: A4;
        margin: 0;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      }
    `,
  });

  const handlePrintBooking = (booking) => {
    setSelectedBookingToPrint(booking);
    setPrintModalVisible(true);
  };

  const handleOpenNotesModal = (booking) => {
    setSelectedBookingForNotes(booking);
    setNotesModalVisible(true);
  };

  const handleSaveNotes = (bookingId, notes) => {
    if (!selectedBookingForNotes) return;
    const requestData = {
      bookingId,
      internalNotes: notes,
      appCode: selectedBookingForNotes.appCode,
    };
    dispatch(updateInternalNotes(navigate, requestData));
  };

  const handleOpenRemarksModal = (booking) => {
    setSelectedBookingForRemarks(booking);
    setRemarksModalVisible(true);
  };

  const handleSaveRemarks = (bookingId, remarks) => {
    if (!selectedBookingForRemarks) return;
    const requestData = {
      bookingId,
      remarks,
      appCode: selectedBookingForRemarks.appCode,
    };
    dispatch(updateRemarks(navigate, requestData));
  };

  const handleStatusChange = async (newStatusCode, appointment) => {
    if (newStatusCode === appointment.statusCode) {
      return;
    }
    setStatusChangeAppointment(appointment);
    setStatusChangeNewCode(newStatusCode);
    setStatusChangeModalVisible(true);
  };

  const handleStatusChangeConfirm = async ({
    statusCode,
    subStatusCode,
    sendSmsToCustomer,
    appointment,
  }) => {
    const requestData = {
      ...appointment,
      date: dayjs(appointment.bookingDate).format("MMM,DD YYYY"),
      location: appointment.locationCode,
      timeSlot: appointment.slotCode,
      vehicleModel: appointment.vehicleModelCode.toString(),
      vehicleModelYear: appointment.vehicleModelYear.toString(),
      vehicleRegNo: appointment.vehicleRegNumber.toString(),
      statusCode,
      subStatusCode,
      sendSmsToCustomer,
      actionType: "updateStatus",
      brandCode: appointment?.appCode,
    };
    dispatch(updateBooking(navigate, requestData));
  };

  const handleOpenAddBookingModal = (carryForwardId = null) => {
    setAddBookingModalParams({
      initialServiceCenterCode: selectedServiceCenter?.code || null,
      carryForwardId,
    });
    setAddBookingModalOpen(true);
  };

  const handleCloseAddBookingModal = () => {
    setAddBookingModalOpen(false);
    setAddBookingModalParams({
      initialServiceCenterCode: null,
      carryForwardId: null,
    });
  };

  const handleBookingSuccess = () => {
    // Refresh search results after successful booking
    if (selectedServiceCenter && selectedBrand && startDateStr && endDateStr) {
      const requestData = {
        navigate,
        startDate: startDateStr,
        endDate: endDateStr,
        vehicleRegNumber: vehicleRegNumber || null,
        vinNumber: vinNumber || null,
        customerMobileNumber: customerMobileNumber || null,
        customerName: customerName || null,
        bookingId: bookingId || null,
        serviceCenterCode: selectedServiceCenter.code,
        serviceAdvisorUserId: selectedServiceAdvisor
          ? selectedServiceAdvisor.userId
          : null,
        statusCodes: selectedBookingStatusCodes.length
          ? selectedBookingStatusCodes
          : [],
        isRefresh: true,
        brandCode: selectedBrand.brandCode,
      };
      dispatch(searchAppointments(requestData));
    }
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
                              item.isExtraService
                                ? item.extraServiceHours
                                : item.timeHours,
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
      title: "Created By",
      dataIndex: "bookingBy",
      key: "bookingBy",
      render: (value, row) => {
        return row.bookingUserName ? row.bookingUserName : value;
      },
    },
    {
      title: "Created At",
      dataIndex: "bookingDateTime",
      key: "bookingDateTime",
      render: (value, row) => {
        const dateRaw = row.bookingDateTime ? row.bookingDateTime : value;
        const dateFormated = dateRaw
          ? dayjs(dateRaw).format(dateTimeFormat)
          : "---";
        return dateFormated;
      },
    },
    {
      title: "Last Updated By",
      dataIndex: "lastUpdatedUserName",
      key: "lastUpdatedUserName",
      render: (value, row) => {
        return row.lastUpdatedUserName ? row.lastUpdatedUserName : value;
      },
    },
    {
      title: "Last Updated At",
      dataIndex: "lastUpdatedAt",
      key: "lastUpdatedAt",
      render: (value, row) => {
        const dateRaw = row.lastUpdatedAt
          ? row.lastUpdatedAt
          : row.bookingDateTime
            ? row.bookingDateTime
            : value;
        const dateFormated = dateRaw
          ? dayjs(dateRaw).format(dateTimeFormat)
          : "---";
        return dateFormated;
      },
    },
    {
      title: "Internal Notes",
      dataIndex: "internalNotes",
      key: "internalNotes",
      width: 200,
      fixed: "right",
      render: (value, row) => {
        // Extract text content from HTML for preview
        const getTextPreview = (html) => {
          if (!html) return "---";
          const div = document.createElement("div");
          div.innerHTML = html;
          const text = div.textContent || div.innerText || "";
          return text.trim() || "---";
        };
        const textPreview = getTextPreview(value);
        const hasContent = value && textPreview !== "---";

        // Render HTML content in tooltip
        const tooltipContent = hasContent ? (
          <div
            style={{
              maxWidth: "300px",
              maxHeight: "200px",
              overflow: "auto",
            }}
            dangerouslySetInnerHTML={{ __html: value }}
          />
        ) : null;

        return (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Popover
              content={tooltipContent}
              title="Internal Notes"
              trigger="hover"
              placement="left"
              overlayStyle={{ maxWidth: "350px" }}
            >
              <span
                style={{
                  maxWidth: "140px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  display: "inline-block",
                  cursor: hasContent ? "pointer" : "default",
                }}
              >
                {textPreview}
              </span>
            </Popover>
            <Tooltip title="Edit internal notes">
              <Button
                type="text"
                size="small"
                icon={<FormOutlined />}
                onClick={() => handleOpenNotesModal(row)}
                style={{
                  color: token.colorPrimary,
                  padding: "2px 6px",
                }}
              />
            </Tooltip>
          </div>
        );
      },
    },
    {
      title: "Remarks/Notes",
      dataIndex: "remarks",
      key: "remarks",
      width: 200,
      fixed: "right",
      render: (value, row) => {
        const hasContent = value && value.trim();
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Popover
              content={hasContent ? value : null}
              title="Remarks/Notes"
              trigger="hover"
              placement="left"
              overlayStyle={{ maxWidth: "350px" }}
            >
              <span
                style={{
                  maxWidth: "140px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  display: "inline-block",
                  cursor: hasContent ? "pointer" : "default",
                }}
              >
                {value ? value : "---"}
              </span>
            </Popover>
            <Tooltip title="Edit remarks">
              <Button
                type="text"
                size="small"
                icon={<FormOutlined />}
                onClick={() => handleOpenRemarksModal(row)}
                style={{
                  color: token.colorPrimary,
                  padding: "2px 6px",
                }}
              />
            </Tooltip>
          </div>
        );
      },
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
                {row.subStatusName && (
                  <div style={{ fontSize: "12px", color: token.colorPrimary }}>
                    Reason: {row.subStatusName}
                  </div>
                )}
                <div style={{ fontSize: "12px", color: "#888" }}>
                  Last Updated: {statusDate}
                </div>
              </div>
            ) : (
              <>
                <Select
                  style={{ width: "100%" }}
                  value={value}
                  disabled={!row.statusIsUpdatable}
                  onChange={(newValue) => handleStatusChange(newValue, row)}
                >
                  {bookingStatuses.map((item) => (
                    <Select.Option value={item.code}>{item.name}</Select.Option>
                  ))}
                </Select>
                {row.subStatusName && (
                  <div
                    style={{
                      fontSize: "12px",
                      color: token.colorPrimary,
                      marginTop: "4px",
                    }}
                  >
                    Reason: {row.subStatusName}
                  </div>
                )}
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

  const actionColumns = [
    {
      title: "Actions",
      key: "action",
      fixed: "right",
      width: 180,
      render: (row, value) => {
        return (
          <>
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
              <Button
                type="dashed"
                icon={<ArrowRightOutlined />}
                iconPosition="start"
                style={{ marginBottom: "8px" }}
                onClick={() => handleOpenAddBookingModal(row.id)}
              >
                Carry Forward
              </Button>
              <Button
                type="default"
                iconPosition="start"
                onClick={() => handlePrintBooking(row)}
                style={{ width: "140px", marginBottom: "8px" }}
              >
                Details
              </Button>
              {selectedBrand?.isRecoveryEnabled && (
                <Button
                  type="default"
                  icon={<CarOutlined />}
                  iconPosition="start"
                  onClick={() => {
                    setSelectedBookingForRecovery(row);
                    setRecoveryModalVisible(true);
                  }}
                  style={{ width: "140px" }}
                >
                  Recovery
                </Button>
              )}
            </div>
          </>
        );
      },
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
      <Card>
        <Row justifyContent="start" gutter={8} style={{ marginBottom: "16px" }}>
          <Col span={3}>
            <Text strong>Booking ID</Text>
            <Input
              allowClear
              placeholder="TYPE BOOKING ID"
              value={bookingId}
              onChange={(e) => {
                setBookingId(e.target.value);
              }}
            />
          </Col>
          <Col span={3}>
            <Text strong>Service Center</Text>
            {selectedBrand && selectedServiceCenter && (
              <Select
                style={{ width: "100%" }}
                value={
                  selectedServiceCenter ? selectedServiceCenter.code : undefined
                }
                onChange={(value) => {
                  const selected = selectedBrand.serviceCenters.find(
                    (item) => item.code === value,
                  );
                  // This is a manual change, so clear both flags
                  serviceCenterChangedByBrand.current = false;
                  staffFetchedForBrandChange.current = false;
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
          <Col span={3}>
            <Text strong>Service Advisor</Text>
            <Select
              loading={serviceCenterStaffLoading}
              placeholder="ALL SERVICE ADVISORS"
              allowClear={true}
              onClear={() => {
                setSelectedServiceAdvisor(null);
              }}
              value={
                selectedServiceAdvisor
                  ? selectedServiceAdvisor.userId
                  : undefined
              }
              style={{ width: "100%" }}
              onChange={(value) => {
                const selected = serviceAdvisors.find(
                  (item) => item.userId === value,
                );
                if (selected) {
                  setSelectedServiceAdvisor(selected);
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
            <Text strong>Date Range</Text>
            <DatePicker.RangePicker
              allowClear
              placeholder={["Start Date", "End Date"]}
              value={dateRange}
              style={{ width: "100%" }}
              format={dateFormat}
              onChange={(dates, dateStrings) => {
                setDateRange(dates ? dates : null);
                setStartDateStr(dates ? dateStrings[0] : null);
                setEndDateStr(dates ? dateStrings[1] : null);
              }}
            />
          </Col>
          <Col span={3}>
            <Text strong>Customer Mobile Number</Text>
            <Input
              placeholder="TYPE MOBILE NUMBER"
              value={customerMobileNumber}
              onChange={(e) => {
                setCustomerMobileNumber(e.target.value);
              }}
            />
          </Col>
          <Col span={3}>
            <Text strong>Customer Name</Text>
            <Input
              placeholder="TYPE CUSTOMER NAME"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
              }}
            />
          </Col>
          <Col span={3}>
            <Text strong>Reg. Number</Text>
            <Input
              placeholder="TYPE REG. NUMBER"
              value={vehicleRegNumber}
              onChange={(e) => {
                setVehicleRegNumber(e.target.value);
              }}
            />
          </Col>
        </Row>

        <Row justifyContent="start" gutter={8} style={{ marginBottom: "8px" }}>
          <Col span={3}>
            <Text strong>Vin. Number</Text>
            <Input
              placeholder="TYPE VIN NUMBER"
              value={vinNumber}
              onChange={(e) => {
                setVinNumber(e.target.value);
              }}
            />
          </Col>
          <Col span={7}>
            <Text strong>Booking Status</Text>
            <Select
              allowClear
              placeholder="ALL BOOKING STATUSES"
              mode="multiple"
              style={{ width: "100%" }}
              value={selectedBookingStatusCodes}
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
                  !startDateStr &&
                  !endDateStr &&
                  !vehicleRegNumber &&
                  !vinNumber &&
                  !customerMobileNumber &&
                  !customerName &&
                  !selectedServiceCenter &&
                  !selectedServiceAdvisor &&
                  !selectedBookingStatusCodes.length &&
                  !bookingId
                ) {
                  message.error("Please add at least one filter to search!");
                  return;
                }
                const requestData = {
                  navigate,
                  startDate: startDateStr,
                  endDate: endDateStr,
                  vehicleRegNumber: vehicleRegNumber,
                  vinNumber: vinNumber,
                  customerMobileNumber: customerMobileNumber
                    ? customerMobileNumber
                    : null,
                  customerName: customerName ? customerName : null,
                  bookingId: bookingId ? bookingId : null,
                  serviceCenterCode: selectedServiceCenter
                    ? selectedServiceCenter.code
                    : null,
                  serviceAdvisorUserId: selectedServiceAdvisor
                    ? selectedServiceAdvisor.userId
                    : null,
                  statusCodes: selectedBookingStatusCodes.length
                    ? selectedBookingStatusCodes
                    : [],
                  isRefresh: false,
                  brandCode: selectedBrand?.brandCode,
                };
                dispatch(searchAppointments(requestData));
              }}
            >
              Filter
            </Button>
          </Col>
        </Row>
        <Row justify="space-between" style={{ alignItems: "center" }}>
          <Col>
            <Title
              level={5}
              style={{ marginTop: "1em" }}
            >{`Appointments Count: (${searchAppointmentsData.length})`}</Title>
          </Col>
          <Col flex="none">
            <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
              <BookingExportComponent
                data={searchAppointmentsData}
                filename="Bookings_Export"
              />

              {profile &&
                [SUPER_ADMIN, ADMIN, RECEPTIONIST].includes(
                  profile.roleCode,
                ) && (
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => handleOpenAddBookingModal()}
                  >
                    Add Booking
                  </Button>
                )}
            </div>
          </Col>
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

      {/* Details Modal */}
      <Modal
        title="Booking Details"
        open={printModalVisible}
        onCancel={() => setPrintModalVisible(false)}
        width={900}
        footer={[
          <Button key="close" onClick={() => setPrintModalVisible(false)}>
            Close
          </Button>,
          <Button
            key="print"
            type="primary"
            icon={<PrinterOutlined />}
            onClick={handlePrint}
          >
            Print
          </Button>,
        ]}
        className="booking-print-modal"
      >
        {/* Modal view - shows all details */}
        <BookingPrintComponent
          bookingData={selectedBookingToPrint}
          printOnly={false}
        />
        {/* Print view - hidden, only shows essential details */}
        <div style={{ display: "none" }}>
          <BookingPrintComponent
            ref={printRef}
            bookingData={selectedBookingToPrint}
            printOnly={true}
          />
        </div>
      </Modal>

      {/* Internal Notes Modal */}
      <InternalNotesModal
        open={notesModalVisible}
        onCancel={() => {
          setNotesModalVisible(false);
          setSelectedBookingForNotes(null);
          dispatch(resetInternalNotesState());
        }}
        onSave={handleSaveNotes}
        bookingId={selectedBookingForNotes?.id}
        initialNotes={selectedBookingForNotes?.internalNotes}
        loading={internalNotesLoading}
        themeToken={token}
      />

      {/* Remarks Modal */}
      <RemarksModal
        open={remarksModalVisible}
        onCancel={() => {
          setRemarksModalVisible(false);
          setSelectedBookingForRemarks(null);
          dispatch(resetRemarksState());
        }}
        onSave={handleSaveRemarks}
        bookingId={selectedBookingForRemarks?.id}
        initialRemarks={selectedBookingForRemarks?.remarks}
        loading={remarksLoading}
      />

      {/* Status Change Modal */}
      <StatusChangeModal
        visible={statusChangeModalVisible}
        onClose={() => {
          setStatusChangeModalVisible(false);
          setStatusChangeAppointment(null);
          setStatusChangeNewCode(null);
        }}
        appointment={statusChangeAppointment}
        newStatusCode={statusChangeNewCode}
        bookingStatuses={bookingStatuses}
        onConfirm={handleStatusChangeConfirm}
      />

      {/* Recovery Request Modal */}
      <RecoveryRequestModal
        open={recoveryModalVisible}
        onCancel={() => {
          setRecoveryModalVisible(false);
          setSelectedBookingForRecovery(null);
        }}
        booking={selectedBookingForRecovery}
        brandCode={selectedBrand?.brandCode}
      />

      {/* Add Booking Modal */}
      <AddBookingModal
        open={addBookingModalOpen}
        onClose={handleCloseAddBookingModal}
        initialServiceCenterCode={addBookingModalParams.initialServiceCenterCode}
        carryForwardId={addBookingModalParams.carryForwardId}
        onBookingSuccess={handleBookingSuccess}
      />
    </>
  );
};

export default SearchBookings;
