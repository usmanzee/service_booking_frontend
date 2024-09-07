import * as React from "react";
import dayjs from "dayjs";
import {
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Divider,
  Form,
  Input,
  List,
  Popover,
  Row,
  Select,
  Skeleton,
  Spin,
  Steps,
  Table,
  Tag,
  Typography,
  message,
  theme,
} from "antd";
import moment from "moment/moment";
import { PlusOutlined } from "@ant-design/icons";
import {
  convertFloatToHoursMinutes,
  getAllDaysInMonth,
  getAvailableTechniciansByDate,
  getBookedHoursByDate,
  getDaysInWeek,
  getDatesForWeek,
  getTechniciansTotalAvailableTime,
  getTransactionsByDate,
  padTo2Digits,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";

/**
 * STATIC DATA IMPORTS
 */
import {
  AppointmentBookingModal,
  AppointmentsModal,
  AppointmentsSearchModal,
} from "../../components";
import { useDispatch, useSelector } from "react-redux";
import {
  getSlotsFetch,
  getBookingTransactions,
  getServiceStaff,
  getVehicleModelsFetch,
  getAvailableSlotsFetch,
  getBookingStatusesFetch,
  getVehicleOprationsAction,
  getVehicleOprationsByMillageAction,
  createNewBooking,
  updateBooking,
  searchCustomersByMobileRegOrVinNumber,
  getCustomerHistory,
  getCustomersByRegNumber,
  getMasterHolidaysByMonth,
  serviceCenterEmployeeLeavesByMonth,
  getStaffHolidaysByServiceCenter,
} from "../../redux/actions";
import { useNavigate } from "react-router-dom";
import types from "../../redux/types";
import { storageConstants } from "../../constants";

import ReactDatePicker, { CalendarContainer } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ArrowRightOutlined } from "@ant-design/icons";

var isSameOrBefore = require("dayjs/plugin/isSameOrBefore");
var isSameOrAfter = require("dayjs/plugin/isSameOrAfter");

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

const formInitialState = {
  customerName: "",
  customerMobile: "",
  customerWhatsappNumber: "",
  customerEmail: "",
  vinNumber: "",
  vehicleRegNo: "",
  vehicleModel: "",
  vehicleModelYear: "",
  KmReading: "",
  vehicleOperationIds: [],
  extraServiceHours: "",
  statusId: 1,
  remarks: "",
};

const steps = [
  {
    title: "Confirm Date & Time",
  },
  {
    title: "Customer Details",
  },
  {
    title: "Confirm Booking",
  },
];

const DatePickerContainer = ({ className, children }) => {
  return (
    <div style={{ width: "100%" }}>
      <CalendarContainer className={className}>
        <div style={{ position: "relative", width: "100%" }}>{children}</div>
      </CalendarContainer>
    </div>
  );
};

const { Title, Text } = Typography;

const BookAppointment = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { token } = theme.useToken();
  const dayRef = React.useRef(null);
  const [bookingForm] = Form.useForm();

  const dateFormat = "YYYY-MM-DD";
  const dateMonthFormat = "YYYY-MM";

  const { loading: profileLoading, data: profile } = useSelector(
    (state) => state.profile
  );
  const { loading: timeSlotsLoading, list: timeSlots } = useSelector(
    (state) => state.timeSlots
  );
  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);
  const {
    // loading: bookingTransactionsLoading,
    // list: bookingTransactions,
    addLoading: createBookingLoading,
    addSuccess: createBookingSuccess,
    updateLoading: updateBookingLoading,
    updateSuccess: updateBookingSuccess,
    byMonthAndServiceCenter: byMonthAndServiceCenterBookings,
  } = useSelector((state) => state.bookingTransactions);

  const { loading: bookingTransactionsLoading, list: bookingTransactions } =
    byMonthAndServiceCenterBookings;

  const { loading: availableSlotsLoading, list: availableSlots } = useSelector(
    (state) => state.availableTimeSlots
  );

  const { loading: staffHolidaysLoading, list: staffHolidays } = useSelector(
    (state) => state.staffHolidays.byMonthAndServiceCenter
  );

  const {
    loading: serviceCenterEmployeesLeavesLoading,
    list: serviceCenterEmployeesLeaves,
  } = useSelector((state) => state.serviceCenterEmployeesLeaves);

  const { loading: vehicleModelsLoading, list: vehicleModels } = useSelector(
    (state) => state.vehicleModels
  );

  const { loading: masterHolidaysLoading, list: masterHolidays } = useSelector(
    (state) => state.masterHolidays
  );

  const { loading: serviceCenterStaffLoading, list: serviceCenterStaff } =
    useSelector((state) => state.serviceCenterStaff);

  const { loading: vehicleOperationsLoading, list: vehicleOperations } =
    useSelector((state) => state.vehicleOperations);

  const {
    loading: vehicleOperationsByMillageLoading,
    list: vehicleOperationsByMillage,
  } = useSelector((state) => state.vehicleOperationsByMillage);

  const { loading: customerLoading, data: customer } = useSelector(
    (state) => state.customerDetail
  );
  const { loading: customersByRegNumberLoading, list: customersByRegNumber } =
    useSelector((state) => state.customersByRegNumber);

  const { loading: customerHistoryLoading, list: customerHistory } =
    useSelector((state) => state.customerHistory);

  const [selectedYear, setSelectedYear] = React.useState(dayjs().year());
  const [selectedMonth, setSelectedMonth] = React.useState(dayjs().month() + 1);

  const [loadingMonthsDates, setLoadingMonthsDates] = React.useState(true);
  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);
  const [appointmentBookingModalOpen, setAppointmentBookingModalOpen] =
    React.useState(false);
  const [appointmentsModalOpen, setAppointmentsModalOpen] =
    React.useState(false);

  const [searchModalOpen, setSearchModalOpen] = React.useState(false);

  const [monthDates, setMonthDates] = React.useState([]);
  const [selectedDate, setSelectedDate] = React.useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = React.useState(null);
  const [selectedDateSlotAppointments, setSelectedDateSlotAppointments] =
    React.useState([]);
  const [selectedAppointmentToUpdate, setSelectedAppointmentToUpdate] =
    React.useState(null);
  const [selectedAppointmentOperationIds, setSelectedAppointmentOperationIds] =
    React.useState([]);

  const [serviceAdvisors, setServiceAdvisors] = React.useState([]);
  const [availableServiceAdvisors, setAvailableServiceAdvisors] =
    React.useState([]);
  const [serviceTechnicians, setServiceTechnicians] = React.useState([]);

  const [monthDatesColumns, setMonthDatesColumns] = React.useState([]);
  const [morningSlots, setMorningSlots] = React.useState([]);
  const [afternoonSlots, setAfternoonSlots] = React.useState([]);
  const [tableData, setTableData] = React.useState([]);

  const [currentStep, setCurrentStep] = React.useState(0);
  const [bookingFormValues, setBookingFormValues] =
    React.useState(formInitialState);

  const [isEditing, setisEditing] = React.useState(false);
  const [selectedVehicleModel, setSelectedVehicleModel] = React.useState(null);
  const [selectedVehicleOperations, setSelectedVehicleOperations] =
    React.useState([]);
  const [showExtraHoursField, setShowExtraHoursField] = React.useState(false);
  const [extraHours, setExtraHours] = React.useState(0);
  const [initialExtraHours, setInitialExtraHours] = React.useState(0);
  const [selectedBookingStatus, setSelectedBookingStatus] =
    React.useState(null);

  const [remainingHours, setRemainingHours] = React.useState(0);
  const [initialDateRemainingHours, setInitialDateRemainingHours] =
    React.useState(0);
  const [searchBy, setSearchBy] = React.useState("");
  const [whatsappChanged, setWhatsappChanged] = React.useState(false);
  const [kmReading, setkmReading] = React.useState("");
  const [customerFilledMobile, setCustomerFilledMobile] = React.useState("");
  const [filteredCustomersByRegNumber, setFilteredCustomersByRegNumber] =
    React.useState([]);

  const [regNumberCustomersModalOpen, setRegNumberCustomersModalOpen] =
    React.useState(false);
  const [serviceCenterEmployeeIds, setServiceCenterEmployeeIds] =
    React.useState([]);
  const [isCarryForward, setIsCarryForward] = React.useState(false);
  const [selectedServiceAdvisor, setSelectedServiceAdvisor] =
    React.useState(null);

  React.useEffect(() => {
    dispatch(getSlotsFetch(navigate));
    dispatch(getBookingStatusesFetch(navigate));
    dispatch(getVehicleModelsFetch(navigate));
    dispatch(getVehicleOprationsAction(navigate));
    dispatch(getVehicleOprationsByMillageAction(navigate));
  }, [dispatch, navigate]);

  React.useEffect(() => {
    const localSelectedCenterStr = localStorage.getItem(
      storageConstants.selectedBookingServiceCenter
    );
    const localSelectedCenter = JSON.parse(localSelectedCenterStr);
    // if (localSelectedCenterStr && localSelectedCenter) {
    //   setSelectedServiceCenter(localSelectedCenter);
    // } else {
    //   if (profile && profile.serviceCenters.length) {
    //     setSelectedServiceCenter(profile.serviceCenters[0]);
    //   }
    // }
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
    const employeeIds = [];
    // if (serviceCenterStaff.length) {
    const advisors = serviceCenterStaff.filter((item) => {
      if (!employeeIds.includes(item.employeeId)) {
        employeeIds.push(item.employeeId);
      }
      return item.roleId === 3;
    });
    const technicians = serviceCenterStaff.filter((item) => {
      if (!employeeIds.includes(item.employeeId)) {
        employeeIds.push(item.employeeId);
      }
      return item.roleId === 4;
    });
    setServiceAdvisors(advisors);
    setServiceTechnicians(technicians);
    setServiceCenterEmployeeIds(employeeIds);
    // }
  }, [serviceCenterStaff]);

  React.useEffect(() => {
    if (selectedMonth && selectedYear && selectedServiceCenter) {
      const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
      dispatch(
        getBookingTransactions(navigate, date, selectedServiceCenter.code)
      );
      dispatch(
        getStaffHolidaysByServiceCenter(
          navigate,
          date,
          selectedServiceCenter.code,
          "month"
        )
      );
      dispatch(getMasterHolidaysByMonth(navigate, date));
    }
  }, [dispatch, navigate, selectedMonth, selectedYear, selectedServiceCenter]);

  React.useEffect(() => {
    if (selectedMonth && selectedYear && serviceCenterEmployeeIds.length) {
      const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
      const obj = {
        date: date,
        employeeIds: serviceCenterEmployeeIds,
      };
      dispatch(serviceCenterEmployeeLeavesByMonth(navigate, obj));
    }
  }, [
    dispatch,
    navigate,
    serviceCenterEmployeeIds,
    selectedMonth,
    selectedYear,
  ]);

  // React.useEffect(() => {
  //   const intervalCall = setInterval(() => {
  //     if (selectedMonth && selectedYear && selectedServiceCenter) {
  //       const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
  //       dispatch(
  //         getBookingTransactions(
  //           navigate,
  //           date,
  //           selectedServiceCenter.code,
  //           true
  //         )
  //       );
  //     }
  //   }, 15000);
  //   return () => {
  //     clearInterval(intervalCall);
  //   };
  // }, [dispatch, navigate, selectedMonth, selectedYear, selectedServiceCenter]);

  React.useEffect(() => {
    if (timeSlots.length) {
      const morningS = [];
      const afternoonS = [];
      for (var timeSlot of timeSlots) {
        const timeArr = timeSlot.startTime.split(":");
        const hours = timeArr[0];
        const mints = timeArr[1];
        const time1 = dayjs(`${hours}:${mints}`, "HH:mm");
        const time2 = dayjs("12:00", "HH:mm");
        if (time1.isSameOrBefore(time2, "minute")) {
          morningS.push(timeSlot);
        } else {
          afternoonS.push(timeSlot);
        }
      }
      setMorningSlots(morningS);
      setAfternoonSlots(afternoonS);
    }
  }, [timeSlots]);

  React.useEffect(() => {
    if (
      selectedMonth &&
      selectedYear &&
      vehicleOperations.length &&
      !serviceCenterStaffLoading &&
      !bookingTransactionsLoading &&
      selectedServiceCenter
    ) {
      setLoadingMonthsDates(true);
      var operationMinHours = Math.min(
        ...vehicleOperations.map((item) => item.timeHours)
      );
      const allDatesInMonth = getAllDaysInMonth(selectedMonth, selectedYear);
      // const allDatesInMonth = getDaysInWeek(new Date());
      // const weekString = "2024-26th";
      // const weekDates = getDatesForWeek(weekString);
      // console.log("weekDates: ", weekDates);
      // console.log("allDatesInMonth: ", allDatesInMonth);
      const formatedDatesInMonth = allDatesInMonth.map((date) => {
        const dateKey = `${padTo2Digits(date.getFullYear())}-${padTo2Digits(
          date.getMonth() + 1
        )}-${padTo2Digits(date.getDate())}`;
        const dateValue = date.toLocaleDateString([], {
          month: "short",
          day: "numeric",
        });

        const todayDate = dayjs().format("YYYY-MM-DD");
        const dayValue = date.getDay();
        const dayName = date.toLocaleDateString("en-us", {
          weekday: "short",
        });
        const isSunday = date.getDay() === 0;
        const dayLongName = new Date(dateKey).toLocaleString("en-us", {
          weekday: "long",
        });
        const formattedDateKeyString = dayjs(dateKey).format("YYYY-MM-DD");
        const formattedDateKey = dayjs(dateKey);

        const isServiceCenterOffDay =
          selectedServiceCenter &&
          selectedServiceCenter.holidays &&
          selectedServiceCenter.holidays.find((holiday) => {
            return holiday.offWeekDay === dayLongName;
          });

        const isServiceCenterHoliday =
          selectedServiceCenter &&
          selectedServiceCenter.holidays &&
          selectedServiceCenter.holidays.find((holiday) => {
            const formattedItemDate = holiday.date
              ? dayjs(holiday.date).format("YYYY-MM-DD")
              : "";
            return (
              formattedItemDate && formattedItemDate === formattedDateKeyString
            );
          });

        const isMasterHolidy = masterHolidays.find((masterHoliday) => {
          const formattedFromDate = dayjs(masterHoliday.fromDate);
          const formattedToDate = dayjs(masterHoliday.toDate);
          return (
            formattedDateKey.isSameOrAfter(formattedFromDate, "day") &&
            formattedDateKey.isSameOrBefore(formattedToDate, "day")
          );
        });
        const isSameOrFutureDate = dayjs(todayDate).isSameOrBefore(
          dayjs(dateKey)
        );

        let availableAdvisors = serviceAdvisors.filter((advisor) => {
          return (
            !staffHolidays.find(
              (holiday) =>
                holiday.userId === advisor.userId && holiday.date === dateKey
            ) &&
            !serviceCenterEmployeesLeaves.find((leave) => {
              const formattedFromDate = dayjs(leave.fromDate);
              const formattedToDate = dayjs(leave.toDate);
              return (
                advisor.employeeId === leave.employeeId &&
                formattedDateKey.isSameOrAfter(formattedFromDate, "day") &&
                formattedDateKey.isSameOrBefore(formattedToDate, "day")
              );
            })
          );
        });

        availableAdvisors = availableAdvisors.filter((advisor) => {
          const availableFromDate = dayjs(advisor.fromDate);
          const availableToDate = dayjs(advisor.toDate);
          return advisor.toDate
            ? formattedDateKey.isSameOrAfter(availableFromDate, "day") &&
                formattedDateKey.isSameOrBefore(availableToDate, "day")
            : formattedDateKey.isSameOrAfter(availableFromDate, "day");
        });

        const dateTransactions = getTransactionsByDate(
          bookingTransactions,
          dateKey
        );
        const availableTechnicians = getAvailableTechniciansByDate(
          serviceTechnicians,
          dateKey,
          staffHolidays,
          serviceCenterEmployeesLeaves
        );
        const techniciansAvailableTime = getTechniciansTotalAvailableTime(
          availableTechnicians.length
        );
        const dateBookedHours = getBookedHoursByDate(dateTransactions);
        const remainingHours = techniciansAvailableTime - dateBookedHours;

        return {
          key: dateKey,
          value: dateValue,
          dayValue,
          dayName,
          transactionsCount: dateTransactions.length,
          availableAdvisors: availableAdvisors,
          availableTechnicians: availableTechnicians,
          totalAvailableHours: techniciansAvailableTime,
          remainingHours: remainingHours,
          bookedHours: dateBookedHours,
          isAvailable: remainingHours >= operationMinHours,
          disabled:
            isMasterHolidy ||
            !isSameOrFutureDate ||
            // isSunday ||
            isServiceCenterOffDay ||
            isServiceCenterHoliday,
        };
      });
      setMonthDates(formatedDatesInMonth);
      setLoadingMonthsDates(false);
    } else {
      setLoadingMonthsDates(false);
    }
  }, [
    selectedMonth,
    selectedYear,
    vehicleOperations,
    bookingTransactions,
    serviceTechnicians,
    serviceAdvisors,
    staffHolidays,
    bookingTransactionsLoading,
    serviceCenterStaffLoading,
    masterHolidays,
    selectedServiceCenter,
    serviceCenterEmployeesLeaves,
  ]);

  React.useEffect(() => {
    if (
      selectedMonth &&
      selectedYear &&
      monthDates.length &&
      !loadingMonthsDates
    ) {
      renderColumnsCallback(
        selectedMonth,
        selectedYear,
        monthDates,
        loadingMonthsDates
      );
    }
  }, [selectedMonth, selectedYear, monthDates, loadingMonthsDates]);

  React.useEffect(() => {
    if (timeSlots.length && monthDates.length) {
      const td = timeSlots.map((slot) => {
        let dataObject = {
          time: slot.startTime,
        };
        for (const monthDate of monthDates) {
          const transactions = bookingTransactions.filter(
            (bookingTransaction) =>
              bookingTransaction.bookingDate === monthDate.key &&
              bookingTransaction.slotCode === slot.code
          );
          dataObject[monthDate.key] = {
            date: monthDate.key,
            slot: slot,
            day: monthDate.dayValue,
            disabled: monthDate.disabled,
            transactionsCount: transactions.length,
            availableSlots:
              monthDate.availableAdvisors.length - transactions.length,
            isAvailable:
              monthDate.availableAdvisors.length > transactions.length &&
              monthDate.isAvailable,
          };
        }
        return dataObject;
      });

      setTableData(td);
    }
  }, [timeSlots, monthDates, bookingTransactions]);

  const renderColumnsCallback = React.useCallback(() => {
    if (
      selectedMonth &&
      selectedYear &&
      monthDates.length &&
      !loadingMonthsDates
    ) {
      // setMonthDatesColumns([]);
      console.log("CALL HERE!!!");
      const columns = monthDates.map((date, index) => {
        const currentMonth = dayjs().month() + 1;
        const currentYear = dayjs().year();
        let divRef = null;
        if (
          dayjs().date() - 2 === new Date(date.key).getDate() &&
          currentMonth === selectedMonth &&
          currentYear === selectedYear
        ) {
          divRef = dayRef;
        } else if (
          (currentMonth !== selectedMonth || currentYear !== selectedYear) &&
          index === 0
        ) {
          divRef = dayRef;
        }
        return {
          title: () => {
            return (
              <div ref={divRef} style={{ cursor: "pointer" }}>
                <Popover
                  overlayStyle={{ whiteSpace: "pre-line" }}
                  placement="top"
                  title="Day Details"
                  content={
                    <>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        {!date.disabled && (
                          <Text>
                            Remaining Hours:{" "}
                            {`${convertFloatToHoursMinutes(
                              date.remainingHours
                            )}`}
                          </Text>
                        )}
                        <Text>
                          Booked Hours:{" "}
                          {`${convertFloatToHoursMinutes(date.bookedHours)}`}
                        </Text>
                      </div>
                    </>
                  }
                >
                  <Text>{`${date.value} (${date.dayName}) `}</Text>
                  <br />
                  <Text
                    style={{
                      color:
                        date.remainingHours < 0
                          ? token.colorError
                          : token.colorTextBase,
                    }}
                  >
                    {`Remaining: ${convertFloatToHoursMinutes(
                      date.remainingHours
                    )}`}
                  </Text>
                  <br />
                  <Text>{`Booked: ${date.transactionsCount}`}</Text>
                </Popover>
              </div>
            );
          },
          dataIndex: date.key,
          key: date.key,
          // height: 120,
          width: 130,
          render: (value, row, index) => {
            const slotPopoverContent = (
              <div style={{ display: "flex", flexDirection: "column" }}>
                <Text>Date: {`${date.value}, ${selectedYear}`}</Text>
                <Text>Time: {twenty4HourTo12Hour(row.time)}</Text>
                <Text>Booked: {value.transactionsCount}</Text>
                {!value.disabled && value.isAvailable && (
                  <Text>Available: {value.availableSlots}</Text>
                )}
              </div>
            );

            let backgroundColor = token.colorSuccessBgHover;
            if (value.disabled) {
              backgroundColor = token.colorBgContainerDisabled;
            } else {
              if (!value.isAvailable) {
                backgroundColor = token.colorErrorBgHover;
              } else {
                backgroundColor = token.colorSuccessBgHover;
              }
            }

            return {
              data: row,
              props: {
                style: {
                  background: backgroundColor,
                  cursor: "pointer",
                  alignItems: "center",
                  border: `1px dotted ${token.colorBorder}`,
                  // width: "120px",
                },
              },
              children: (
                <Popover
                  overlayStyle={{ whiteSpace: "pre-line" }}
                  placement="top"
                  title="Slot Details"
                  content={slotPopoverContent}
                >
                  <>
                    <div
                      style={{ textAlign: "center" }}
                      onClick={() => {
                        const clickedDate = date.key;
                        const slotCode = value.slot.code;
                        handleAppointmentsViewClick(clickedDate, slotCode);
                      }}
                    >
                      <Badge
                        size="default"
                        count={value.transactionsCount}
                      ></Badge>
                    </div>
                    {!value.disabled && value.isAvailable && (
                      <PlusOutlined
                        style={{
                          fontSize: "12px",
                          color: token.colorIcon,
                          position: "absolute",
                          bottom: 0,
                          right: 0,
                          padding: "8px",

                          cursor:
                            !value.disabled && value.isAvailable
                              ? "pointer"
                              : "not-allowed",
                        }}
                        onClick={() => {
                          setSelectedDate(date.key);
                          setSelectedTimeSlot(value.slot);
                          // dispatch(setScreenLoader(true));
                          // console.log(selectedDate, selectedTimeSlot);
                          showAppointmentBookingModal();
                        }}
                      />
                    )}
                  </>
                </Popover>
              ),
            };
          },
        };
      });
      const slotColumn = {
        title: "Slot",
        dataIndex: "time",
        width: 120,
        key: "time",
        fixed: true,
        render: (value, row, index) => {
          return twenty4HourTo12Hour(value);
        },
      };
      setMonthDatesColumns([slotColumn, ...columns]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, selectedYear, monthDates, loadingMonthsDates]);

  React.useEffect(() => {
    if (monthDatesColumns.length && dayRef.current) {
      dayRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
        inline: "start",
      });
    }
  }, [monthDatesColumns]);

  React.useEffect(() => {
    if (selectedAppointmentToUpdate) {
      setisEditing(true);
      const slotCode = selectedAppointmentToUpdate.slotCode;
      const timeSlot = timeSlots.find((item) => item.code === slotCode);
      setSelectedDate(selectedAppointmentToUpdate.bookingDate);
      setSelectedTimeSlot(timeSlot);
      if (selectedAppointmentToUpdate.serviceAdvisorId) {
        const advisor = serviceAdvisors.find(
          (item) => item.userId === selectedAppointmentToUpdate.serviceAdvisorId
        );
        setSelectedServiceAdvisor(advisor);
      }

      const vehicleModel = vehicleModels.find(
        (item) =>
          item.id.toString() === selectedAppointmentToUpdate.vehicleModelCode
      );
      if (vehicleModel) {
        setSelectedVehicleModel(vehicleModel);
      }

      const updateFormValues = {
        serviceAdvisor: selectedAppointmentToUpdate.serviceAdvisorId
          ? Number(selectedAppointmentToUpdate.serviceAdvisorId)
          : null,
        customerName: selectedAppointmentToUpdate.customerName,
        customerMobile: selectedAppointmentToUpdate.customerMobile,
        customerWhatsappNumber:
          selectedAppointmentToUpdate.customerWhatsAppNumber,
        customerEmail: selectedAppointmentToUpdate.customerEmail,
        vinNumber: selectedAppointmentToUpdate.vinNumber,
        vehicleRegNo: selectedAppointmentToUpdate.vehicleRegNumber,
        vehicleModel: Number(selectedAppointmentToUpdate.vehicleModelCode),
        vehicleModelYear: Number(selectedAppointmentToUpdate.vehicleModelYear),
        KmReading: selectedAppointmentToUpdate.kmReading,
        statusId: selectedAppointmentToUpdate.statusId,
        remarks: selectedAppointmentToUpdate.remarks,
      };
      const selectedOperationIds =
        selectedAppointmentToUpdate.vehicleOperations.map(
          (vehicleOperation) => {
            return vehicleOperation.operationId;
          }
        );
      const extraService = selectedAppointmentToUpdate.vehicleOperations.find(
        (item) => item.operationId === 13
      );
      if (extraService) {
        setExtraHours(extraService.extraServiceHours);
        setInitialExtraHours(extraService.extraServiceHours);
        setShowExtraHoursField(true);
      }

      const vehicleOperations =
        selectedAppointmentToUpdate.vehicleOperations.map((item) => {
          return {
            id: item.operationId,
            name: item.name,
            timeHours: item.timeHours,
            extraServiceHours: item.extraServiceHours,
            selected: true,
          };
        });

      console.log("extraService: ", extraService);

      setSelectedVehicleOperations(vehicleOperations);
      setSelectedAppointmentOperationIds(selectedOperationIds);
      updateFormValues["vehicleOperationIds"] = selectedOperationIds;
      updateFormValues["extraServiceHours"] = extraService
        ? extraService.extraServiceHours.toString()
        : 0;
      bookingForm.setFieldsValue(updateFormValues);
      showAppointmentBookingModal();
    }
  }, [
    selectedAppointmentToUpdate,
    timeSlots,
    bookingForm,
    serviceAdvisors,
    vehicleModels,
  ]);

  /**
   * BOOKING FORM USE_EFFECTS
   */

  React.useEffect(() => {
    if (appointmentBookingModalOpen && selectedDate && selectedServiceCenter) {
      const code = selectedServiceCenter.code;
      const fdate = dayjs(selectedDate).format("MMM,DD YYYY");
      dispatch(getAvailableSlotsFetch(navigate, fdate, code));
    }
  }, [
    dispatch,
    navigate,
    appointmentBookingModalOpen,
    selectedDate,
    selectedServiceCenter,
  ]);

  React.useEffect(() => {
    if (
      appointmentBookingModalOpen &&
      selectedDate &&
      selectedTimeSlot &&
      selectedServiceCenter &&
      serviceAdvisors.length
    ) {
      /**
       * SET AVAILABLE SERVICE ADVISIORS ON DATE AND TIME SLOT
       */
      const availableAdvisors = serviceAdvisors.filter((advisor) => {
        return (
          !staffHolidays.find(
            (holiday) =>
              holiday.userId === advisor.userId && holiday.date === selectedDate
          ) &&
          !bookingTransactions.find(
            (transaction) =>
              Number(transaction.serviceAdvisorId) === advisor.userId &&
              transaction.bookingDate === selectedDate &&
              transaction.slotCode === selectedTimeSlot.code
          )
        );
      });
      setAvailableServiceAdvisors(availableAdvisors);
    }
  }, [
    dispatch,
    navigate,
    appointmentBookingModalOpen,
    selectedDate,
    selectedTimeSlot,
    selectedServiceCenter,
    serviceAdvisors,
    staffHolidays,
    bookingTransactions,
  ]);

  React.useEffect(() => {
    const extraOperation = selectedVehicleOperations.find(
      (item) => item.id === 13
    );
    if (extraOperation) {
      setShowExtraHoursField(true);
    } else {
      setExtraHours(0);
      setShowExtraHoursField(false);
      bookingForm.setFieldsValue({
        extraServiceHours: "",
      });
    }
  }, [bookingForm, selectedVehicleOperations]);

  React.useEffect(() => {
    if (bookingStatuses.length) {
      setSelectedBookingStatus(bookingStatuses[0]);
    }
  }, [bookingStatuses]);

  React.useEffect(() => {
    if (createBookingSuccess) {
      resetBookingModalAndForm();
    }
  }, [createBookingSuccess]);

  React.useEffect(() => {
    if (updateBookingSuccess) {
      resetBookingModalAndForm();
    }
  }, [updateBookingSuccess]);

  React.useEffect(() => {
    if (bookingForm && customer && vehicleModels.length && searchBy) {
      const vehicleModelCode = customer.vehicleModelCode
        ? Number(customer.vehicleModelCode)
        : "";
      const model = vehicleModels.find((item) => item.id === vehicleModelCode);
      setSelectedVehicleModel(model);
      setkmReading(customer.kmReading);

      bookingForm.setFieldsValue({
        customerName: customer.customerName,
        customerMobile: customer.customerMobile,
        vehicleRegNo: customer.vehicleRegNo,
        vinNumber: customer.vinNumber,
        ...(searchBy === "MOBILE_NUMBER" &&
          !customer.customerMobile && {
            customerMobile: bookingForm.getFieldValue("customerMobile"),
          }),
        ...(searchBy === "REG_NUMBER" &&
          !customer.vehicleRegNo && {
            vehicleRegNo: bookingForm.getFieldValue("vehicleRegNo"),
          }),
        ...(searchBy === "VIN_NUMBER" &&
          !customer.vinNumber && {
            vinNumber: bookingForm.getFieldValue("vinNumber"),
          }),
        customerEmail: customer.customerEmail,
        customerWhatsappNumber: customer.customerWhatsappNumber
          ? customer.customerWhatsappNumber
          : customer.customerMobile,
        vehicleModel: vehicleModelCode,
        vehicleModelYear: customer.vehicleModelYear,
        KmReading: customer.kmReading,
        // vinNumber: customer.vinNumber,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingForm, searchBy, customer, vehicleModels]);

  React.useEffect(() => {
    if (selectedDate && serviceTechnicians.length) {
      const dateTransactions = getTransactionsByDate(
        bookingTransactions,
        selectedDate
      );
      const availableTechnicians = getAvailableTechniciansByDate(
        serviceTechnicians,
        selectedDate,
        staffHolidays,
        serviceCenterEmployeesLeaves
      );
      const techniciansAvailableTime = getTechniciansTotalAvailableTime(
        availableTechnicians.length
      );
      const dateBookedHours = getBookedHoursByDate(dateTransactions);
      const rHours = techniciansAvailableTime - dateBookedHours;
      setRemainingHours(rHours);
      setInitialDateRemainingHours(rHours);
    }
  }, [
    selectedDate,
    staffHolidays,
    serviceTechnicians,
    bookingTransactions,
    serviceCenterEmployeesLeaves,
  ]);

  React.useEffect(() => {
    if (!isEditing && !isCarryForward) {
      setRemainingHours(initialDateRemainingHours);
      if (
        selectedVehicleModel &&
        kmReading !== "" &&
        vehicleOperationsByMillage.length
      ) {
        const searchedVehicleOperations = vehicleOperationsByMillage.filter(
          (item) => {
            return (
              item.vehicleModelType === selectedVehicleModel.type &&
              kmReading >= item.fromKmMillage &&
              kmReading <= item.toKmMillage
            );
          }
        );
        const searchedVehicleOperationIds = searchedVehicleOperations.map(
          (item1) => {
            return item1.operationId;
          }
        );
        const searchedHours = searchedVehicleOperations.reduce(
          (accumulator, operation) => {
            return accumulator + Number(operation.operationHours);
          },
          0
        );
        setRemainingHours((prev) => prev - searchedHours);
        bookingForm.setFieldsValue({
          vehicleOperationIds: searchedVehicleOperationIds,
          extraServiceHours: "",
        });
        // RESET PREVIOUS EXTRA HOURS AND SELETED OPERATIONS
        setExtraHours(0);
        setShowExtraHoursField(false);
        setSelectedVehicleOperations([]);

        searchedVehicleOperationIds.forEach((id) => {
          const operation = vehicleOperations.find((item) => item.id === id);
          if (operation) {
            setSelectedVehicleOperations((prevArray) => [
              ...prevArray,
              operation,
            ]);
          }
        });
        // Promise.resolve(vehicleOperationsByMillage)
        //   .then((vehicleOperationsByMillageData) => {
        //     const searchedVehicleOperations =
        //       vehicleOperationsByMillageData.filter((item) => {
        //         return (
        //           item.vehicleModelType === selectedVehicleModel.type &&
        //           kmReading >= item.fromKmMillage &&
        //           kmReading <= item.toKmMillage
        //         );
        //       });
        //     return searchedVehicleOperations;
        //   })
        //   .then((searchedVehicleOperations) => {
        //     const searchedVehicleOperationIds = searchedVehicleOperations.map(
        //       (item1) => {
        //         return item1.operationId;
        //       }
        //     );
        //     const searchedHours = searchedVehicleOperations.reduce(
        //       (accumulator, operation) => {
        //         return accumulator + Number(operation.operationHours);
        //       },
        //       0
        //     );
        //     return { ids: searchedVehicleOperationIds, hours: searchedHours };
        //   })
        //   .then((searchedIdsAndHours) => {
        //     setRemainingHours((prev) => prev - searchedIdsAndHours.hours);
        //     customerForm.setFieldsValue({
        //       vehicleOperationIds: searchedIdsAndHours.ids,
        //     });
        //   })
        //   .catch((error) => {
        //     console.error("Error:", error);
        //   });
        return () => {};
      } else {
        bookingForm.setFieldsValue({
          vehicleOperationIds: [],
          extraServiceHours: "",
        });
        // RESET PREVIOUS EXTRA HOURS AND SELETED OPERATIONS
        setExtraHours(0);
        setShowExtraHoursField(false);
        setSelectedVehicleOperations([]);
      }
    }
  }, [
    bookingForm,
    isEditing,
    selectedVehicleModel,
    kmReading,
    vehicleOperationsByMillage,
    initialDateRemainingHours,
    vehicleOperations,
    isCarryForward,
  ]);

  React.useEffect(() => {
    if (customersByRegNumber.length) {
      const result = Object.values(
        customersByRegNumber.reduce(
          (acc, obj) => ({ ...acc, [obj.vehicleRegNo]: obj }),
          {}
        )
      );
      setFilteredCustomersByRegNumber(result);
    } else {
      setFilteredCustomersByRegNumber([]);
    }
  }, [customersByRegNumber]);

  React.useEffect(() => {
    if (filteredCustomersByRegNumber.length) {
      setRegNumberCustomersModalOpen(true);
    }
  }, [filteredCustomersByRegNumber]);

  //INCASE OF CARRY FORWARD/SELECT FIRST AVAILABLE SLOT AND MOVE TO NEXT STEP
  React.useEffect(() => {
    if (isCarryForward && availableSlots.length) {
      setSelectedTimeSlot(availableSlots[0]);
      setCurrentStep(1);
    }
  }, [isCarryForward, availableSlots]);

  /**
   * BOOKING FORM USE_EFFECTS END
   */

  const handleAppointmentsViewClick = (date, slotCode) => {
    var now = new Date().getTime();
    const appointments = bookingTransactions
      .filter(
        (bookingTransaction) =>
          bookingTransaction.bookingDate === date &&
          bookingTransaction.slotCode === slotCode
      )
      .map((item) => {
        return {
          ...item,
          uuid: now,
        };
      });
    setSelectedDateSlotAppointments(appointments);
    showAppointmentsModal();
  };

  const showAppointmentBookingModal = () => {
    setAppointmentBookingModalOpen(true);
  };

  const handleAppointmentBookingModalOk = () => {
    setCurrentStep(0);
    setisEditing(false);
    setAppointmentBookingModalOpen(false);
  };

  const handleAppointmentBookingCancel = () => {
    setCurrentStep(0);
    setisEditing(false);
    setAppointmentBookingModalOpen(false);
  };

  const showAppointmentsModal = () => {
    setAppointmentsModalOpen(true);
  };

  const handleAppointmentsModalOk = () => {
    setAppointmentsModalOpen(false);
  };

  const handleAppointmentsCancel = () => {
    setAppointmentsModalOpen(false);
  };

  const showSearchModal = () => {
    setSearchModalOpen(true);
  };

  const handleSearchModalOk = () => {
    setSearchModalOpen(false);
  };

  const handleSearchCancel = () => {
    setSearchModalOpen(false);
  };

  const handleOperationValuesSelect = (value) => {
    if (value) {
      const operation = vehicleOperations.find((item) => item.id === value);
      const operationHours = operation ? operation.timeHours : 0;
      setRemainingHours((prev) => prev - operationHours);
      if (operation) {
        setSelectedVehicleOperations((prevArray) => [...prevArray, operation]);
      }
    }
  };

  const handleOperationValuesDeSelect = (value) => {
    if (value) {
      const operation = vehicleOperations.find((item) => item.id === value);
      const operationHours = operation
        ? operation.id === 13
          ? Number(extraHours)
          : operation.timeHours
        : 0;
      setRemainingHours((prev) => prev + operationHours);

      if (operation) {
        setSelectedVehicleOperations(
          selectedVehicleOperations.filter((item) => item.id !== value)
        );
      }
    }
  };

  const onExtraHourChange = (value) => {
    var existingRHours = selectedVehicleOperations.reduce(function (acc, item) {
      return item.selected ? acc + 0 : acc + item.timeHours;
    }, 0);
    if (value) {
      const numberValue = Number(value);
      if (!isNaN(numberValue)) {
        setRemainingHours(
          initialDateRemainingHours +
            initialExtraHours -
            (numberValue + existingRHours)
        );
      }
    } else {
      setRemainingHours(
        initialDateRemainingHours + initialExtraHours - existingRHours
      );
    }
  };

  const onCarryForwardClick = (booking) => {
    setIsCarryForward(true);
    const firstAvailable = monthDates.find((item) => !item.disabled);
    if (firstAvailable) {
      setSelectedDate(firstAvailable.key);
      // const formatDate = moment(firstAvailable.key).format("YYYY-MM-DD");
      // fetchAvailableSlot(formatDate, selectedServiceCenter.code);
    } else {
      setSelectedDate(dayjs().format("YYYY-MM-DD"));
    }
    searchByMobileNumber(booking.customerMobile);
    showAppointmentBookingModal();
    handleAppointmentsModalOk();
    setSelectedVehicleOperations([]);
    const extraOperation = vehicleOperations.find((item) => item.id === 13);
    if (extraOperation) {
      setShowExtraHoursField(true);
      bookingForm.setFieldsValue({
        vehicleOperationIds: [extraOperation.id],
      });
      setSelectedVehicleOperations((prevArray) => [
        ...prevArray,
        extraOperation,
      ]);
    }
    const bookingStatus = bookingStatuses.find((item) => item.id === 3);
    if (bookingStatus) {
      setSelectedBookingStatus(bookingStatus);
      bookingForm.setFieldsValue({
        statusId: 3,
      });
    }
  };

  const searchByMobileNumber = (value) => {
    setSearchBy("MOBILE_NUMBER");
    if (
      bookingForm.getFieldError("customerMobile")?.length === 0 &&
      value !== ""
    ) {
      dispatch(searchCustomersByMobileRegOrVinNumber(navigate, value));
      dispatch(getCustomerHistory(navigate, value));
    }
  };

  const searchByVinNumber = (value) => {
    setSearchBy("VIN_NUMBER");
    if (bookingForm.getFieldError("vinNumber")?.length === 0 && value !== "") {
      dispatch(
        searchCustomersByMobileRegOrVinNumber(navigate, null, null, value)
      );
      dispatch(getCustomerHistory(navigate, null, null, value));
    }
  };

  const searchByRegisterationNumber = (value) => {
    setSearchBy("REG_NUMBER");
    if (
      bookingForm.getFieldError("vehicleRegNo")?.length === 0 &&
      value !== ""
    ) {
      dispatch(searchCustomersByMobileRegOrVinNumber(navigate, null, value));
      dispatch(getCustomerHistory(navigate, null, value));
    }
  };
  const searchCustomersByRegNumber = (value) => {
    setSearchBy("REG_NUMBER");
    if (
      bookingForm.getFieldError("vehicleRegNo")?.length === 0 &&
      value !== ""
    ) {
      dispatch(getCustomersByRegNumber(navigate, value));
      // dispatch(getCustomerHistory(navigate, null, value));
    }
  };

  const handleSlotClick = (slot) => {
    setSelectedTimeSlot(slot);
  };

  const fetchAvailableSlot = (date, code) => {
    const fdate = dayjs(date).format("MMM,DD YYYY");
    dispatch(getAvailableSlotsFetch(navigate, fdate, code));
  };

  const onVehicleRegNumberTagClick = (customerDetails) => {
    dispatch({
      type: types.GET_CUSTOMER_DATA,
      payload: customerDetails,
    });
    dispatch(getCustomerHistory(navigate, null, customerDetails.vehicleRegNo));
    setRegNumberCustomersModalOpen(false);
  };

  const submitCustomerForm = async () => {
    const requestData = {
      ...bookingFormValues,
      date: dayjs(selectedDate).format("MMM,DD YYYY"),
      location: selectedServiceCenter.code,
      timeSlot: selectedTimeSlot.code,
      vehicleModel: bookingFormValues.vehicleModel.toString(),
      vehicleModelYear: bookingFormValues.vehicleModelYear.toString(),
      serviceAdvisorId: bookingFormValues.serviceAdvisor
        ? bookingFormValues.serviceAdvisor.toString()
        : null,
    };
    if (!isEditing) {
      await dispatch(createNewBooking(navigate, requestData));
    } else {
      requestData["isEditing"] = true;
      requestData["id"] = selectedAppointmentToUpdate.id;

      let operationsIdsToAdd = [];
      let operationsIdsToDelete = [];

      if (bookingFormValues.vehicleOperationIds.length) {
        bookingFormValues.vehicleOperationIds.forEach((id) => {
          if (!selectedAppointmentOperationIds.includes(id)) {
            operationsIdsToAdd.push(id);
          }
        });
      }

      if (bookingFormValues.vehicleOperationIds.length) {
        selectedAppointmentOperationIds.forEach((id) => {
          if (!bookingFormValues.vehicleOperationIds.includes(id)) {
            operationsIdsToDelete.push(id);
          }
        });
      }
      requestData["vehicleOperationIds"] = operationsIdsToAdd;
      requestData["deleteVehicleOperationIds"] = operationsIdsToDelete;
      await dispatch(updateBooking(navigate, requestData));
    }
  };

  const handleStepNext = async () => {
    if (currentStep === 0) {
      if (!selectedDate) {
        message.error("Please select date!");
        return;
      }
      if (!selectedTimeSlot) {
        message.error("Please select Time Slot!");
        return;
      }
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 1) {
      const validated = await isCustomFormValidated();
      if (validated) {
        const values = bookingForm.getFieldsValue();
        setBookingFormValues((prevState) => ({
          ...prevState,
          ...values,
        }));
        setCurrentStep(currentStep + 1);
      }
    }
  };
  const handleStepPrev = () => {
    setCurrentStep(currentStep - 1);
  };

  const isCustomFormValidated = React.useCallback(async () => {
    try {
      await bookingForm.validateFields();
      console.log("validated");
      return true;
    } catch (errors) {
      console.log("Not validated: ", errors);
      return false;
    }
  }, [bookingForm]);

  const resetBookingModalAndForm = () => {
    setSelectedDate(null);
    setSelectedTimeSlot(null);
    setSelectedAppointmentToUpdate(null);
    setSelectedVehicleModel(null);
    setWhatsappChanged(false);
    setFilteredCustomersByRegNumber([]);
    setSelectedVehicleOperations([]);
    setShowExtraHoursField(false);
    setExtraHours(0);
    setRemainingHours(0);
    setInitialDateRemainingHours(0);
    setInitialExtraHours(0);
    setIsCarryForward(false);
    setSelectedServiceAdvisor(null);
    dispatch({
      type: types.CUSTOMER_HISTORY_RESET,
    });
    dispatch({
      type: types.GET_CUSTOMER_RESET,
    });
    dispatch({
      type: types.CUSTOMERS_BY_REG_NUMBER_RESET,
    });
    if (bookingStatuses.length) {
      setSelectedBookingStatus(bookingStatuses[0]);
    }
    setCurrentStep(0);
    setBookingFormValues(formInitialState);
    bookingForm.resetFields();
    handleAppointmentBookingModalOk();
  };

  const columns = [
    {
      title: "Visit Date",
      dataIndex: "visitDate",
      key: "visitDate",
      render: (value) => {
        return value;
        // return moment(value, "DD/MM/YYYY").format("DD MMM, YYYY");
        // return moment(value, "YYYY-MM-DD").format("DD MMM, YYYY");
      },
    },
    {
      title: "Millage(KM)",
      dataIndex: "kmReading",
      key: "kmReading",
    },
  ];

  const nestedColumns = [
    {
      title: "taskNumber",
      dataIndex: "taskNumber",
      key: "taskNumber",
    },
    {
      title: "description",
      dataIndex: "description",
      key: "description",
    },
  ];

  const firstExpandedRow = (record, index, indent, expanded) => {
    return (
      <Table
        size="small"
        rowKey={record.taskNumber}
        columns={nestedColumns}
        dataSource={record.tasks}
        pagination={false}
      />
    );
  };

  const renderSlotsLoading = () => {
    return (
      <List
        grid={{ gutter: 8, column: 4 }}
        dataSource={[1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15]}
        renderItem={(item) => {
          return (
            <List.Item
              style={{
                marginBlockEnd: "8px",
              }}
            >
              <Card
                bodyStyle={{
                  padding: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Skeleton.Input active={true} size="small" />
                </div>
              </Card>
            </List.Item>
          );
        }}
      />
    );
  };

  const renderSlots = (slots) => {
    const todayDate = moment().format("YYYY-MM-DD");
    const isPassed =
      selectedDate && moment(todayDate).isAfter(moment(selectedDate));

    return (
      <List
        grid={{ gutter: 8, column: 4 }}
        dataSource={slots}
        renderItem={(item) => {
          const availableSlot = availableSlots.find(
            (availableSlot) => availableSlot.code === item.code
          );
          const isAvailable = !isPassed && availableSlot;
          return (
            <List.Item
              key={item.id}
              style={{
                marginBlockEnd: "8px",
              }}
              onClick={() => (isAvailable ? handleSlotClick(item) : null)}
            >
              <Card
                style={{
                  textDecoration: !isAvailable ? "line-through" : "none",
                  cursor: isAvailable ? "pointer" : "not-allowed",
                  background:
                    selectedTimeSlot && selectedTimeSlot.code === item.code
                      ? token.colorPrimary
                      : !isAvailable
                      ? token.colorBgLayout
                      : token.colorBgContainer,
                  color: isAvailable
                    ? selectedTimeSlot && selectedTimeSlot.code === item.code
                      ? token.colorWhite
                      : token.colorText
                    : token.colorTextQuaternary,
                }}
                bodyStyle={{
                  padding: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    // justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {selectedTimeSlot && selectedTimeSlot.code === item.code ? (
                    <ArrowRightOutlined
                      style={{
                        marginRight: "8px",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        height: "15px",
                        width: "15px",
                        borderRadius: "50%",
                        border: "1px dotted",
                        marginRight: "8px",
                      }}
                    ></div>
                  )}

                  {twenty4HourTo12Hour(item.startTime)}
                </div>
              </Card>
            </List.Item>
          );
        }}
      />
    );
  };

  const renderStepOneContent = () => {
    return (
      <>
        <Row gutter={16} style={{ marginTop: "16px" }}>
          <Col span={10}>
            <Card>
              <ReactDatePicker
                selected={selectedDate ? new Date(selectedDate) : new Date()}
                inline
                minDate={moment().toDate()}
                // disabled={true}
                calendarContainer={DatePickerContainer}
                dateFormat="YYYY-MM-DD"
                onChange={(date) => {
                  const formatDate = moment(date).format("YYYY-MM-DD");
                  setSelectedDate(formatDate);
                  setSelectedTimeSlot(null);
                  const code = selectedServiceCenter.code;
                  fetchAvailableSlot(formatDate, code);
                }}
              />
            </Card>
          </Col>
          <Col span={14}>
            <Card>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  marginBottom: "8px",
                }}
              >
                <Text strong underline>
                  Morning Slots:
                </Text>
                <Text type="secondary">
                  {availableSlotsLoading
                    ? "-- -- -- --"
                    : `${
                        morningSlots.length &&
                        twenty4HourTo12Hour(morningSlots[0].startTime)
                      } - ${
                        morningSlots.length &&
                        twenty4HourTo12Hour(
                          morningSlots[morningSlots.length - 1].startTime
                        )
                      }`}
                </Text>
              </div>
              <div>
                {availableSlotsLoading
                  ? renderSlotsLoading()
                  : renderSlots(morningSlots)}
              </div>
              <Divider style={{ margin: "6px 0px 8px 0px" }} />
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  marginBottom: "8px",
                }}
              >
                <Text strong underline>
                  Afternoon Slots:
                </Text>
                <Text type="secondary">
                  {availableSlotsLoading
                    ? "-- -- -- --"
                    : `${
                        afternoonSlots.length &&
                        twenty4HourTo12Hour(afternoonSlots[0].startTime)
                      } - ${
                        afternoonSlots.length &&
                        twenty4HourTo12Hour(
                          afternoonSlots[afternoonSlots.length - 1].startTime
                        )
                      }`}
                </Text>
              </div>
              <div>
                {availableSlotsLoading
                  ? renderSlotsLoading()
                  : renderSlots(afternoonSlots)}
              </div>
            </Card>
          </Col>
        </Row>
      </>
    );
  };

  const renderStepTwoContent = () => {
    return (
      <>
        <Row style={{ marginTop: "16px" }} justify="center">
          <Col span={12} offset={6}>
            <Descriptions>
              <Descriptions.Item label="Date">
                <b> {moment(selectedDate).format("MMM,DD YYYY")}</b>
              </Descriptions.Item>
              <Descriptions.Item label="Slot">
                <b>{twenty4HourTo12Hour(selectedTimeSlot.startTime)}</b>
              </Descriptions.Item>
            </Descriptions>
          </Col>
        </Row>
        {customerHistoryLoading ? (
          <Skeleton />
        ) : customerHistory.length ? (
          <Row style={{ marginTop: "16px" }} justify="center">
            <Col span={24}>
              <Divider>Customer Booking History</Divider>
              <Table
                bordered
                rowKey="visitDate"
                size="small"
                scroll={{ x: "fit-content" }}
                columns={columns}
                dataSource={customerHistory}
                pagination={false}
                loading={customerHistoryLoading}
                expandable={{
                  expandedRowRender: firstExpandedRow,
                  defaultExpandAllRows: false,
                }}
              />
            </Col>
          </Row>
        ) : (
          ""
        )}
        <Form
          form={bookingForm}
          layout="vertical"
          className="row-col"
          autoComplete="off"
          initialValues={{
            ...(!isEditing &&
              bookingStatuses.length && {
                statusId: bookingStatuses[0].id,
              }),
          }}
        >
          <Row gutter={24}>
            <Col span={12}>
              <Divider>Customer Details</Divider>
              <Row>
                <Col span={24}>
                  <Form.Item
                    label="Service Advisor"
                    name="serviceAdvisor"
                    type="text"
                    rules={[
                      {
                        required: false,
                        message: "Please select service advisor!",
                      },
                    ]}
                  >
                    <Select
                      placeholder="Service Advisor"
                      showSearch
                      optionFilterProp="children"
                      filterOption={(input, option) => {
                        return (
                          option.children
                            .toLowerCase()
                            .indexOf(input.toLowerCase()) >= 0
                        );
                      }}
                      onChange={(value) => {
                        const advisor = serviceAdvisors.find(
                          (item) => item.userId === value
                        );
                        setSelectedServiceAdvisor(advisor);
                        //  onFilterChange('company_id', e);
                      }}
                    >
                      {serviceAdvisors.map((serviceAdvisor) => {
                        const isAvailable = availableServiceAdvisors.find(
                          (advisor) => advisor.userId === serviceAdvisor.userId
                        );
                        return (
                          <Select.Option
                            disabled={!isAvailable}
                            value={serviceAdvisor.userId}
                          >
                            {serviceAdvisor.userName}
                          </Select.Option>
                        );
                      })}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <Form.Item
                    label="Customer Mobile"
                    name="customerMobile"
                    rules={[
                      {
                        required: true,
                        message: "Please input Customer Mobile!",
                      },
                      // {
                      //   pattern:
                      //     /^(?:2|3|4|6|7|9|50|51|52|55|56|57|58|59)[0-9]{7}$/,
                      //   message: "Please enter a valid Mobile number",
                      // },
                    ]}
                    extra="Enter mobile number and press enter KEY to auto-fill the details"
                  >
                    <Input.Search
                      addonBefore="+971"
                      type="number"
                      placeholder="Customer Mobile(9 Digits) e.g; 503817063"
                      count={{
                        show: true,
                        len: 9,
                      }}
                      disabled={customerLoading}
                      onChange={(e) => {
                        // setCustomerFilledMobile(e.target.value);
                        if (!whatsappChanged) {
                          bookingForm.setFieldsValue({
                            customerWhatsappNumber: e.target.value,
                          });
                        }
                      }}
                      onSearch={(value) => {
                        searchByMobileNumber(value);
                      }}
                      onPressEnter={(e) => {
                        searchByMobileNumber(e.target.value);
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <Form.Item
                    label="Customer Whatsapp Number"
                    name="customerWhatsappNumber"
                    rules={[
                      {
                        required: true,
                        message: "Please input Whatsapp number!",
                      },
                      // {
                      //   pattern:
                      //     /^(?:2|3|4|6|7|9|50|51|52|55|56|57|58|59)[0-9]{7}$/,
                      //   message: "Please enter a valid Whatsapp number",
                      // },
                    ]}
                  >
                    <Input
                      addonBefore="+971"
                      type="number"
                      placeholder="Customer Whatsapp Number(9 Digits) e.g; 503817063"
                      count={{
                        show: true,
                        len: 9,
                      }}
                      onChange={(e) => {
                        setWhatsappChanged(true);
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <Form.Item
                    label="Customer Name"
                    name="customerName"
                    type="text"
                    rules={[
                      {
                        required: true,
                        message: "Please input Customer Name!",
                      },
                    ]}
                  >
                    <Input placeholder="Customer Name" />
                  </Form.Item>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <Form.Item
                    label="Customer Email"
                    name="customerEmail"
                    type="email"
                    rules={[
                      {
                        required: true,
                        type: "email",
                        message: "Please input a valid Email address",
                      },
                    ]}
                  >
                    <Input placeholder="Customer Email" />
                  </Form.Item>
                </Col>
              </Row>
            </Col>
            <Col span={12}>
              <Divider>Vehicle Details</Divider>
              <Row>
                <Col span={24}>
                  <Form.Item
                    label="Vehicle Identification Number(VIN NUMBER)"
                    name="vinNumber"
                    type="text"
                    rules={[
                      {
                        required: true,
                        message: "Please input Vehicle Identification Number!",
                      },
                    ]}
                    extra="Enter VIN number and press enter KEY to auto-fill the details"
                  >
                    <Input.Search
                      placeholder="Vehicle Identification Number"
                      disabled={customerLoading}
                      onPressEnter={(e) => {
                        searchByVinNumber(e.target.value);
                      }}
                      onSearch={(value) => {
                        searchByVinNumber(value);
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <Form.Item
                    // label="Vehicle Registeration Number"
                    label={
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "row",
                          alignItems: "center",
                        }}
                      >
                        <Text>Vehicle Registeration Number</Text>
                        <div style={{ marginLeft: "8px" }}>
                          {customersByRegNumberLoading ? (
                            [1, 2, 3].map(() => (
                              <Skeleton.Button
                                active={true}
                                size="small"
                                style={{ marginLeft: "4px" }}
                              />
                            ))
                          ) : // filteredCustomersByRegNumber.map((item) => {
                          //     return (
                          //       item.vehicleRegNo && (
                          //         <Tag
                          //           style={{ cursor: "pointer" }}
                          //           onClick={() =>
                          //             // onVehicleRegNumberTagClick(item)
                          //             setRegNumberCustomersModalOpen(true)
                          //           }
                          //         >
                          //           {item.vehicleRegNo}
                          //         </Tag>
                          //       )
                          //     );
                          //   })
                          filteredCustomersByRegNumber.length ? (
                            <Button
                              style={{ padding: "0px" }}
                              type="link"
                              onClick={() =>
                                setRegNumberCustomersModalOpen(true)
                              }
                            >
                              View Customers
                            </Button>
                          ) : (
                            ""
                          )}
                        </div>
                      </div>
                    }
                    name="vehicleRegNo"
                    type="text"
                    rules={[
                      {
                        required: true,
                        message: "Please input Vehicle Registeration Number!",
                      },
                    ]}
                    extra="Enter registeration number and press enter KEY to
                    auto-fill the details"
                  >
                    <Input.Search
                      placeholder="Vehicle Registeration Number"
                      disabled={customerLoading || customersByRegNumberLoading}
                      onPressEnter={(e) => {
                        searchCustomersByRegNumber(e.target.value);
                      }}
                      onSearch={(value) => {
                        searchCustomersByRegNumber(value);
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <Form.Item
                    label="Vehicle Model"
                    name="vehicleModel"
                    rules={[
                      {
                        required: true,
                        message: "Please select Vehicle Model!",
                      },
                    ]}
                  >
                    <Select
                      loading={vehicleModelsLoading}
                      placeholder="Vehicle Model"
                      onChange={(value) => {
                        const model = vehicleModels.find(
                          (item) => item.id === value
                        );
                        setSelectedVehicleModel(model);
                      }}
                    >
                      {vehicleModels.map((vehicleModel) => {
                        return (
                          <Select.Option value={vehicleModel.id}>
                            {vehicleModel.desc}
                          </Select.Option>
                        );
                      })}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <Form.Item
                    label="Vehicle Model Year"
                    name="vehicleModelYear"
                    type="number"
                    rules={[
                      {
                        required: true,
                        message: "Please input Vehicle Model Year!",
                      },
                    ]}
                  >
                    <Input type="number" placeholder="Vehicle Model Year" />
                  </Form.Item>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <Form.Item
                    label="Milage(KM)"
                    name="KmReading"
                    type="text"
                    rules={[
                      {
                        required: true,
                        message: "Please input Vehicle Milage in Kilo Meter!",
                      },
                    ]}
                  >
                    <Input
                      addonAfter="KM"
                      type="number"
                      placeholder="Vehicle Milage(KM)"
                      onChange={(e) => {
                        setkmReading(e.target.value);
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Divider>Booking Operations/Status/Remarks</Divider>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={12}>
              <Row>
                <Col span={24}>
                  <Form.Item
                    name="vehicleOperationIds"
                    label={`Service Operations`}
                    extra={`Remaining: ${convertFloatToHoursMinutes(
                      remainingHours
                    )}`}
                    rules={[
                      {
                        required: true,
                        message: "Please select Vehicle Service Operations",
                      },
                      {
                        validator: async (rule, values, cb) => {
                          if (values) {
                            let selectedOperationsTime = 0;
                            for (const id of values) {
                              const operation = vehicleOperations.find(
                                (item) => item.id === id
                              );
                              selectedOperationsTime += operation
                                ? operation.timeHours
                                : 0;
                            }
                            if (
                              // selectedOperationsTime >
                              // remainingHours + selectedHours
                              remainingHours < 0
                            ) {
                              return Promise.reject(
                                new Error("Technicians Available Time Exceeds!")
                              );
                            }
                            return Promise.resolve();
                          }
                        },
                      },
                    ]}
                  >
                    <Select
                      loading={vehicleOperationsLoading}
                      mode="multiple"
                      placeholder="Select Vehicle Service Operations"
                      showSearch
                      optionFilterProp="children"
                      onSelect={handleOperationValuesSelect}
                      onDeselect={handleOperationValuesDeSelect}
                      filterOption={(input, option) => {
                        return (
                          option.children
                            .toLowerCase()
                            .indexOf(input.toLowerCase()) >= 0
                        );
                      }}
                      style={{ width: "100%" }}
                      disabled={
                        selectedAppointmentToUpdate &&
                        selectedAppointmentToUpdate.statusId === 5
                      }
                    >
                      {vehicleOperations.map((operation) => {
                        return (
                          <Select.Option value={operation.id}>
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                              }}
                            >
                              <Text>{operation.name}</Text>
                              {/** CHECK FOR EXTRA SERVICE */}
                              {operation.id !== 13 ? (
                                <Text type="secondary" italic>
                                  {` ${convertFloatToHoursMinutes(
                                    operation.timeHours
                                  )} 
                                `}
                                </Text>
                              ) : (
                                <Text type="secondary" italic>
                                  User Defined
                                </Text>
                              )}
                            </div>
                          </Select.Option>
                        );
                      })}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              {showExtraHoursField && (
                <Row>
                  <Col span={24}>
                    <Form.Item
                      label="Extra Service Time(Hours)"
                      name="extraServiceHours"
                      type="number"
                      rules={[
                        {
                          required: true,
                          message: "Please input Extra Service Time!",
                        },
                        {
                          validator: async (rule, values, cb) => {
                            if (values) {
                              if (remainingHours < 0) {
                                return Promise.reject(
                                  new Error(
                                    "Extra time should not exceed the remaining time!"
                                  )
                                );
                              }
                              return Promise.resolve();
                            }
                          },
                        },
                      ]}
                    >
                      <Input
                        type="number"
                        placeholder="Extra Service Time"
                        onChange={(e) => {
                          console.log(e.target.value);
                          // setExtraHours(e.target.value);
                          onExtraHourChange(e.target.value);
                        }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              )}

              <Row>
                <Col span={24}>
                  <Form.Item
                    name="statusId"
                    label="Booking Status"
                    rules={[
                      {
                        required: true,
                        message: "Please select Booking Status",
                      },
                    ]}
                  >
                    <Select
                      placeholder="Select Booking Status"
                      style={{ width: "100%" }}
                      disabled={
                        selectedAppointmentToUpdate &&
                        selectedAppointmentToUpdate.statusId === 5
                      }
                      loading={bookingStatusesLoading}
                      onChange={(value) => {
                        const status = bookingStatuses.find(
                          (item) => item.id === value
                        );
                        setSelectedBookingStatus(status);
                      }}
                    >
                      {bookingStatuses.map((bookingStatus) => {
                        return (
                          <Select.Option value={bookingStatus.id}>
                            {bookingStatus.name}
                          </Select.Option>
                        );
                      })}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Remarks"
                name="remarks"
                type="text"
                rules={[
                  {
                    required: false,
                    message: "Please input Remarks!",
                  },
                ]}
              >
                <Input.TextArea
                  placeholder="Enter Remarks"
                  autoSize={{ minRows: 6, maxRows: 5 }}
                  showCount={true}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </>
    );
  };

  const renderStepThreeContent = () => {
    const divContainer = { display: "flex", justifyContent: "space-between" };
    return (
      <>
        <Row justify="center">
          <Col span={24}>
            <Card style={{ marginTop: "20px" }}>
              <Divider style={{ margin: "10px 0px" }} orientation="left">
                Date & Time / Location
              </Divider>
              <div style={divContainer}>
                <Text type="secondary">Date & Time:</Text>
                <Text strong>
                  {moment(selectedDate).format("MMM,DD YYYY")} at{" "}
                  {twenty4HourTo12Hour(selectedTimeSlot.startTime)}
                </Text>
              </div>
              <div
                style={{
                  ...divContainer,
                  marginTop: "10px",
                }}
              >
                <Text type="secondary">Service Center:</Text>
                <Text strong>{selectedServiceCenter.name}</Text>
              </div>
              <Divider style={{ margin: "10px 0px" }} orientation="left">
                Advisor / Customer Details
              </Divider>
              <div style={divContainer}>
                <Text type="secondary">Serivce Advisor Name:</Text>
                <Text strong>
                  {selectedServiceAdvisor
                    ? selectedServiceAdvisor.userName
                    : "---"}
                </Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Customer Name:</Text>
                <Text strong>{bookingFormValues.customerName}</Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Customer Mobile:</Text>
                <Text strong>+971 {bookingFormValues.customerMobile}</Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Customer Email:</Text>
                <Text strong>{bookingFormValues.customerEmail}</Text>
              </div>
              <Divider style={{ margin: "10px 0px" }} orientation="left">
                Vehicle Details
              </Divider>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Vehicle Registeration No.:</Text>
                <Text strong>{bookingFormValues.vehicleRegNo}</Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Vehicle Model:</Text>
                <Text strong>
                  {selectedVehicleModel ? selectedVehicleModel.desc : "N/A"}
                </Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Vehicle Model Year:</Text>
                <Text strong>{bookingFormValues.vehicleModelYear}</Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Milage(KM):</Text>
                <Text strong>{bookingFormValues.KmReading} KM</Text>
              </div>
              <Divider style={{ margin: "10px 0px" }} orientation="left">
                Booking Operations / Status / Remarks
              </Divider>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Booking Operations:</Text>
                <div>
                  {bookingFormValues.vehicleOperationIds.map((id) => {
                    const operation = vehicleOperations.find(
                      (item) => item.id === id
                    );
                    return (
                      <Tag
                        strong
                        style={{
                          marginInlineEnd: "0px",
                          marginInlineStart: "8px",
                        }}
                      >
                        {`${operation.name}(${convertFloatToHoursMinutes(
                          id === 13
                            ? bookingFormValues.extraServiceHours
                            : operation.timeHours
                        )})`}
                      </Tag>
                    );
                  })}
                </div>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Booking Status:</Text>
                <Text strong>{selectedBookingStatus.name}</Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Remarks:</Text>
                <Text strong>{bookingForm.getFieldValue("remarks")}</Text>
              </div>
            </Card>
          </Col>
        </Row>
      </>
    );
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return renderStepOneContent();
      case 1:
        return renderStepTwoContent();
      default:
        return renderStepThreeContent();
    }
  };

  const regNumberCustomersModalTableColumns = [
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
      title: "VIN Number",
      dataIndex: "vinNumber",
      key: "vinNumber",
    },
    {
      title: "Action",
      dataIndex: "vinNumber",
      key: "vinNumber",
      render: (_, record) => (
        <Button type="link" onClick={() => onVehicleRegNumberTagClick(record)}>
          Select
        </Button>
      ),
    },
  ];

  const stepsItems = steps.map((item) => ({
    key: item.title,
    title: item.title,
  }));

  return (
    <>
      <Row>
        <Col span={24}>
          <Card
            title={
              <Row
                justify="space-between"
                style={{
                  alignItems: "center",
                }}
              >
                <Col>
                  <Title level={3} style={{ marginTop: "0.5em" }}>
                    Bookings
                  </Title>
                </Col>
                <Col>
                  <Button
                    type="dashed"
                    onClick={() => {
                      showSearchModal();
                    }}
                  >
                    Search Bookings
                  </Button>
                </Col>
              </Row>
            }
            style={{ borderRadius: "8px" }}
          >
            <Steps
              size="small"
              current={currentStep}
              items={stepsItems}
              style={{ marginTop: "25px" }}
            />

            <div style={{}}>{renderStepContent()}</div>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default BookAppointment;
