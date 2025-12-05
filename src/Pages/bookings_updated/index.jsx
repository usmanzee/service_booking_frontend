import * as React from "react";
import dayjs from "dayjs";
import {
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  Modal,
  Popover,
  Result,
  Row,
  Select,
  Spin,
  Table,
  Typography,
  theme,
} from "antd";
import { FileSyncOutlined, PlusOutlined } from "@ant-design/icons";
import {
  convertFloatToHoursMinutes,
  getAllDaysInMonth,
  getAvailableTechniciansByDate,
  getCarryForwardTransactionsByDate,
  getCarryForwardTransactionsByDateAndSlot,
  getDaysInWeek,
  getTechniciansTotalAvailableTime,
  getTransactionsBookedHoursByDate,
  getTransactionsByDate,
  getTransactionsByDateAndSlot,
  padTo2Digits,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";
import {
  AppointmentsModal,
  AppointmentsSearchModal,
  PageLoader,
  AddBookingModal,
} from "../../components";
import { useDispatch, useSelector } from "react-redux";
import {
  getSlotsFetch,
  getBookingTransactionsByMonthAndServiceCenter,
  getServiceStaff,
  getBookingStatusesFetch,
  getVehicleOprationsAction,
  getMasterHolidaysByMonth,
  getServiceCenterEmployeeLeaves,
  getStaffHolidaysByServiceCenter,
  getRamadanPeriod,
} from "../../redux/actions";
import { useNavigate } from "react-router-dom";
import {
  bookingStatusConstants,
  rolesConstants,
  storageConstants,
} from "../../constants";

var isSameOrBefore = require("dayjs/plugin/isSameOrBefore");
var isSameOrAfter = require("dayjs/plugin/isSameOrAfter");
var isBetween = require("dayjs/plugin/isBetween");

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);
dayjs.extend(isBetween);

const { Title, Text } = Typography;

const BookingsUpdated = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const dayRef = React.useRef(null);
  const dateMonthFormat = "YYYY-MM";
  const dateFormat = "YYYY-MM-DD";

  const {
    loading: profileLoading,
    data: profile,
    selectedBrand,
  } = useSelector((state) => state.profile);
  const { loading: timeSlotsLoading, list: timeSlots } = useSelector(
    (state) => state.timeSlots
  );
  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);
  const {
    updateLoading: updateBookingLoading,
    updateSuccess: updateBookingSuccess,
    byMonthAndServiceCenter: byMonthAndServiceCenterBookings,
  } = useSelector((state) => state.bookingTransactions);
  const {
    loading: bookingTransactionsLoading,
    refreshing: bookingTransactionsRefreshing,
    list: bookingTransactions,
  } = byMonthAndServiceCenterBookings;
  const { loading: staffHolidaysLoading, list: staffHolidays } = useSelector(
    (state) => state.staffHolidays.byMonthAndServiceCenter
  );
  const {
    loading: serviceCenterEmployeesLeavesLoading,
    list: serviceCenterEmployeesLeaves,
  } = useSelector((state) => state.serviceCenterEmployeesLeaves);
  const { loading: masterHolidaysLoading, list: masterHolidays } = useSelector(
    (state) => state.masterHolidays
  );
  const { loading: serviceCenterStaffLoading, list: serviceCenterStaff } =
    useSelector((state) => state.serviceCenterStaff);
  const { loading: vehicleOperationsLoading, list: vehicleOperations } =
    useSelector((state) => state.vehicleOperations);
  const { loading: ramadanPeriodLoading, data: ramadanPeriod } = useSelector(
    (state) => state.ramadanPeriod
  );

  const [selectedYear, setSelectedYear] = React.useState(dayjs().year());
  const [selectedMonth, setSelectedMonth] = React.useState(dayjs().month() + 1);
  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);
  const [monthDates, setMonthDates] = React.useState([]);
  const [monthFormatedDates, setMonthFormatedDates] = React.useState([]);
  const [tableColumns, setTableColumns] = React.useState([]);
  const [tableData, setTableData] = React.useState([]);
  const [appointmentsModalOpen, setAppointmentsModalOpen] =
    React.useState(false);
  const [selectedDateSlotAppointments, setSelectedDateSlotAppointments] =
    React.useState([]);
  const [searchModalOpen, setSearchModalOpen] = React.useState(false);
  const [serviceAdvisors, setServiceAdvisors] = React.useState([]);
  const [serviceTechnicians, setServiceTechnicians] = React.useState([]);
  const [serviceCenterEmployeeIds, setServiceCenterEmployeeIds] =
    React.useState([]);
  const [slotAvailableAdvisors, setSlotAvailableAdvisors] = React.useState([]);
  const [availableAdvisorsModalOpen, setAvailableAdvisorsModalOpen] =
    React.useState(false);
  const [autoRefresh, setAutoRefresh] = React.useState(false);
  const [addBookingModalOpen, setAddBookingModalOpen] = React.useState(false);
  const [selectedBookingDate, setSelectedBookingDate] = React.useState(null);
  const [selectedBookingSlotCode, setSelectedBookingSlotCode] =
    React.useState(null);

  // Dynamically generate excludeStatusCodes based on affectsCapacity
  const excludeStatusCodes = React.useMemo(() => {
    return bookingStatuses
      .filter((status) => status.affectsCapacity === false)
      .map((status) => status.code)
      .join(", ");
  }, [bookingStatuses]);

  // OPTIMIZATION: Indexed data lookup maps for O(1) performance
  const indexedBookingData = React.useMemo(() => {
    if (!bookingTransactions.length) {
      return {
        bookingsByDateSlot: new Map(),
        carryForwardByDateSlot: new Map(),
        bookingsByDate: new Map(),
        carryForwardByDate: new Map(),
      };
    }

    const bookingsMap = new Map();
    const carryForwardMap = new Map();
    const bookingsByDateMap = new Map();
    const carryForwardByDateMap = new Map();

    // Single pass through bookingTransactions to create all lookup maps
    bookingTransactions.forEach((transaction) => {
      const dateSlotKey = `${transaction.bookingDate}-${transaction.slotCode}`;
      const dateKey = transaction.bookingDate;

      // Index by date+slot - using same logic as original: carryForwardBookingId
      if (transaction.carryForwardBookingId) {
        if (!carryForwardMap.has(dateSlotKey)) {
          carryForwardMap.set(dateSlotKey, []);
        }
        carryForwardMap.get(dateSlotKey).push(transaction);

        if (!carryForwardByDateMap.has(dateKey)) {
          carryForwardByDateMap.set(dateKey, []);
        }
        carryForwardByDateMap.get(dateKey).push(transaction);
      } else {
        if (!bookingsMap.has(dateSlotKey)) {
          bookingsMap.set(dateSlotKey, []);
        }
        bookingsMap.get(dateSlotKey).push(transaction);

        if (!bookingsByDateMap.has(dateKey)) {
          bookingsByDateMap.set(dateKey, []);
        }
        bookingsByDateMap.get(dateKey).push(transaction);
      }
    });

    return {
      bookingsByDateSlot: bookingsMap,
      carryForwardByDateSlot: carryForwardMap,
      bookingsByDate: bookingsByDateMap,
      carryForwardByDate: carryForwardByDateMap,
    };
  }, [bookingTransactions]);

  // OPTIMIZATION: Memoized date calculations to avoid repeated dayjs operations
  const memoizedDateCalculations = React.useMemo(() => {
    if (!monthDates.length) return new Map();

    const dateCalcMap = new Map();
    const todayDate = dayjs().format("YYYY-MM-DD");

    monthDates.forEach((date) => {
      const dateKey = `${padTo2Digits(date.getFullYear())}-${padTo2Digits(
        date.getMonth() + 1
      )}-${padTo2Digits(date.getDate())}`;

      const dateValue = date.toLocaleDateString([], {
        month: "short",
        day: "numeric",
      });

      const dayValue = date.getDay();
      const dayName = date.toLocaleDateString("en-us", {
        weekday: "short",
      });
      const dayLongName = new Date(dateKey).toLocaleString("en-us", {
        weekday: "long",
      });

      const formattedDateKeyString = dayjs(dateKey).format("YYYY-MM-DD");
      const formattedDateKey = dayjs(dateKey);

      // FIX: Properly check if date is today or in the future
      const isSameOrFutureDate = dayjs(todayDate).isSameOrBefore(
        dayjs(dateKey)
      );

      dateCalcMap.set(dateKey, {
        dateKey,
        dateValue,
        dayValue,
        dayName,
        dayLongName,
        formattedDateKeyString,
        formattedDateKey,
        isSameOrFutureDate,
      });
    });

    return dateCalcMap;
  }, [monthDates]);

  // OPTIMIZATION: Memoized holiday and leave calculations
  const memoizedHolidayData = React.useMemo(() => {
    if (!memoizedDateCalculations.size) return new Map();

    const holidayMap = new Map();

    memoizedDateCalculations.forEach((dateCalc, dateKey) => {
      const isServiceCenterOffDay = selectedServiceCenter?.holidays?.find(
        (holiday) => holiday.offWeekDay === dateCalc.dayLongName
      );

      const isServiceCenterHoliday = selectedServiceCenter?.holidays?.find(
        (holiday) => {
          const formattedItemDate = holiday.date
            ? dayjs(holiday.date).format("YYYY-MM-DD")
            : "";
          return (
            formattedItemDate &&
            formattedItemDate === dateCalc.formattedDateKeyString
          );
        }
      );

      const isMasterHoliday = masterHolidays.find((masterHoliday) => {
        const formattedFromDate = dayjs(masterHoliday.fromDate);
        const formattedToDate = dayjs(masterHoliday.toDate);
        return (
          dateCalc.formattedDateKey.isSameOrAfter(formattedFromDate, "day") &&
          dateCalc.formattedDateKey.isSameOrBefore(formattedToDate, "day")
        );
      });

      holidayMap.set(dateKey, {
        isServiceCenterOffDay: !!isServiceCenterOffDay,
        isServiceCenterHoliday: !!isServiceCenterHoliday,
        isMasterHoliday: !!isMasterHoliday,
        disabled:
          !!isMasterHoliday ||
          !dateCalc.isSameOrFutureDate ||
          !!isServiceCenterOffDay ||
          !!isServiceCenterHoliday,
      });
    });

    return holidayMap;
  }, [memoizedDateCalculations, selectedServiceCenter, masterHolidays]);

  React.useEffect(() => {
    const currentYear = dayjs().year();
    if (selectedBrand) {
      dispatch(getBookingStatusesFetch(navigate, selectedBrand?.brandCode));
      dispatch(getVehicleOprationsAction(navigate, selectedBrand?.brandCode));
      dispatch(
        getRamadanPeriod(navigate, currentYear, selectedBrand?.brandCode)
      );
    }
  }, [dispatch, navigate, selectedBrand]);

  React.useEffect(() => {
    if (selectedBrand && selectedServiceCenter) {
      dispatch(
        getSlotsFetch(
          navigate,
          selectedBrand?.brandCode,
          selectedServiceCenter.code
        )
      );
    }
  }, [dispatch, navigate, selectedBrand, selectedServiceCenter]);

  React.useEffect(() => {
    if (selectedBrand && selectedBrand.serviceCenters.length) {
      setSelectedServiceCenter(selectedBrand.serviceCenters[0]);
    }
  }, [selectedBrand]);

  React.useEffect(() => {
    if (selectedServiceCenter && selectedBrand) {
      dispatch(
        getServiceStaff(
          navigate,
          selectedServiceCenter.code,
          selectedBrand?.brandCode
        )
      );
    }
  }, [dispatch, navigate, selectedServiceCenter, selectedBrand]);

  React.useEffect(() => {
    const employeeIds = [];
    const advisors = serviceCenterStaff.filter((item) => {
      if (!employeeIds.includes(item.employeeId)) {
        employeeIds.push(item.employeeId);
      }
      return item.roleCode === rolesConstants.SERVICE_ADVISOR;
    });
    const technicians = serviceCenterStaff.filter((item) => {
      if (!employeeIds.includes(item.employeeId)) {
        employeeIds.push(item.employeeId);
      }
      return item.roleCode === rolesConstants.SERVICE_TECHNICIAN;
    });
    setServiceAdvisors(advisors);
    setServiceTechnicians(technicians);
    setServiceCenterEmployeeIds(employeeIds);
  }, [serviceCenterStaff]);

  React.useEffect(() => {
    if (
      selectedMonth &&
      selectedYear &&
      selectedServiceCenter &&
      selectedBrand &&
      bookingStatuses.length > 0
    ) {
      const startDate = dayjs()
        .year(selectedYear)
        .month(selectedMonth - 1)
        .startOf("month")
        .format(dateFormat);
      const endDate = dayjs()
        .year(selectedYear)
        .month(selectedMonth - 1)
        .endOf("month")
        .format(dateFormat);
      dispatch(
        getBookingTransactionsByMonthAndServiceCenter(navigate, {
          startDate,
          endDate,
          serviceCenterCode: selectedServiceCenter.code,
          isRefresh: false,
          brandCode: selectedBrand?.brandCode,
          excludeStatusCodes,
        })
      );
      dispatch(
        getStaffHolidaysByServiceCenter(
          navigate,
          `${padTo2Digits(selectedMonth)}-${selectedYear}`,
          selectedServiceCenter.code,
          selectedBrand?.brandCode,
          "month"
        )
      );
      dispatch(
        getMasterHolidaysByMonth(
          navigate,
          selectedBrand?.brandCode,
          `${padTo2Digits(selectedMonth)}-${selectedYear}`
        )
      );
    }
  }, [
    dispatch,
    navigate,
    selectedMonth,
    selectedYear,
    selectedServiceCenter,
    selectedBrand,
    bookingStatuses,
    excludeStatusCodes,
  ]);

  React.useEffect(() => {
    if (
      selectedBrand &&
      selectedMonth &&
      selectedYear &&
      serviceCenterEmployeeIds.length
    ) {
      const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
      const obj = {
        date: date,
        employeeIds: serviceCenterEmployeeIds,
        brandCode: selectedBrand?.brandCode,
      };
      dispatch(getServiceCenterEmployeeLeaves(navigate, obj));
    }
  }, [
    dispatch,
    navigate,
    serviceCenterEmployeeIds,
    selectedMonth,
    selectedYear,
    selectedBrand,
  ]);

  React.useEffect(() => {
    if (selectedMonth && selectedYear) {
      const allDatesInMonth = getAllDaysInMonth(selectedMonth, selectedYear);
      setMonthDates(allDatesInMonth);
    }
  }, [selectedMonth, selectedYear]);

  // OPTIMIZATION: Single consolidated effect using memoized data
  React.useEffect(() => {
    if (
      !selectedServiceCenter ||
      !memoizedDateCalculations.size ||
      !vehicleOperations.length ||
      !serviceAdvisors.length
    ) {
      return;
    }

    const operationMinHours = Math.min(
      ...vehicleOperations
        .filter((item) => !item.isExtraService)
        .map((item) => item.timeHours)
    );

    const formatedDatesInMonth = Array.from(
      memoizedDateCalculations.entries()
    ).map(([dateKey, dateCalc]) => {
      const holidayData = memoizedHolidayData.get(dateKey) || {
        disabled: false,
      };

      // OPTIMIZATION: Use optimized lookup instead of array.filter
      let availableAdvisors = serviceAdvisors.filter((advisor) => {
        // Check staff holidays
        const hasStaffHoliday = staffHolidays.some(
          (holiday) =>
            holiday.userId === advisor.userId && holiday.date === dateKey
        );
        if (hasStaffHoliday) return false;

        // Check employee leaves
        const hasEmployeeLeave = serviceCenterEmployeesLeaves.some((leave) => {
          const formattedFromDate = dayjs(leave.fromDate);
          const formattedToDate = dayjs(leave.toDate);
          return (
            advisor.employeeId === leave.employeeId &&
            dateCalc.formattedDateKey.isSameOrAfter(formattedFromDate, "day") &&
            dateCalc.formattedDateKey.isSameOrBefore(formattedToDate, "day")
          );
        });
        if (hasEmployeeLeave) return false;

        // Check advisor availability dates
        const availableFromDate = dayjs(advisor.fromDate);
        const availableToDate = dayjs(advisor.toDate);
        return advisor.toDate
          ? dateCalc.formattedDateKey.isSameOrAfter(availableFromDate, "day") &&
              dateCalc.formattedDateKey.isSameOrBefore(availableToDate, "day")
          : dateCalc.formattedDateKey.isSameOrAfter(availableFromDate, "day");
      });

      const dateTransactions =
        indexedBookingData.bookingsByDate.get(dateKey) || [];
      const carryForwardDateTransactions =
        indexedBookingData.carryForwardByDate.get(dateKey) || [];

      const availableTechnicians = getAvailableTechniciansByDate(
        serviceTechnicians,
        dateKey,
        staffHolidays,
        serviceCenterEmployeesLeaves
      );

      const isRamadanPeriod = ramadanPeriod
        ? dateCalc.formattedDateKey.isBetween(
            dayjs(ramadanPeriod.fromDate),
            dayjs(ramadanPeriod.toDate),
            null,
            "[]"
          )
        : false;

      const techniciansTotalAvailableTime = getTechniciansTotalAvailableTime(
        availableTechnicians.length,
        100,
        isRamadanPeriod
      );
      const techniciansInitialAvailableTime = getTechniciansTotalAvailableTime(
        availableTechnicians.length,
        85,
        isRamadanPeriod
      );

      const allTransactions = dateTransactions.concat(
        carryForwardDateTransactions
      );
      const dateBookedHours = getTransactionsBookedHoursByDate(allTransactions);
      const remainingHours = techniciansTotalAvailableTime - dateBookedHours;

      const dayWorkingTime = selectedServiceCenter.workingTimes?.find(
        (item) =>
          item.dayName.toLowerCase() === dateCalc.dayLongName.toLowerCase()
      );

      return {
        key: dateKey,
        value: dateCalc.dateValue,
        dayValue: dateCalc.dayValue,
        dayName: dateCalc.dayName,
        dayLongName: dateCalc.dayLongName,
        transactionsCount: dateTransactions.length,
        carryForwardTransactionsCount: carryForwardDateTransactions.length,
        availableAdvisors,
        availableTechnicians,
        totalAvailableHours: techniciansTotalAvailableTime,
        remainingHours,
        bookedHours: dateBookedHours,
        dayWorkingTime,
        isDayInitialHoursPassed:
          techniciansInitialAvailableTime <=
          dateBookedHours + operationMinHours,
        isAvailable: remainingHours >= operationMinHours,
        operationMinHours,
        disabled: holidayData.disabled,
      };
    });

    setMonthFormatedDates(formatedDatesInMonth);
  }, [
    selectedServiceCenter,
    memoizedDateCalculations,
    memoizedHolidayData,
    vehicleOperations,
    indexedBookingData,
    serviceTechnicians,
    serviceAdvisors,
    staffHolidays,
    serviceCenterEmployeesLeaves,
    ramadanPeriod,
  ]);

  React.useEffect(() => {
    if (selectedMonth && selectedYear && monthFormatedDates.length) {
      renderColumnsCallback(selectedMonth, selectedYear, monthFormatedDates);
    }
  }, [selectedMonth, selectedYear, monthFormatedDates]);

  // OPTIMIZATION: Memoize expensive table data calculation
  const memoizedTableData = React.useMemo(() => {
    if (!timeSlots.length || !monthFormatedDates.length) {
      return [];
    }

    const todayDate = dayjs().format("YYYY-MM-DD");

    return timeSlots.map((slot) => {
      let dataObject = {
        time: slot.startTime,
      };

      const slotDateTime = dayjs(`${todayDate} ${slot.startTime}`);

      for (const monthDate of monthFormatedDates) {
        const dateSlotKey = `${monthDate.key}-${slot.code}`;

        const slotTransactions =
          indexedBookingData.bookingsByDateSlot.get(dateSlotKey) || [];
        const slotCarryForwardTransactions =
          indexedBookingData.carryForwardByDateSlot.get(dateSlotKey) || [];

        const allSlotTransactions = [
          ...slotTransactions,
          ...slotCarryForwardTransactions,
        ];
        const bookedAdvisorIds = new Set(
          allSlotTransactions.map((transaction) =>
            Number(transaction.serviceAdvisorId)
          )
        );

        const slotAvailableAdvisors = monthDate.availableAdvisors.filter(
          (advisor) => !bookedAdvisorIds.has(advisor.userId)
        );

        const isInWorkingTime = monthDate.dayWorkingTime
          ? slot.startTime >= monthDate.dayWorkingTime.startTime &&
            slot.endTime <= monthDate.dayWorkingTime.endTime
          : true;

        const isSlotTimePassed =
          monthDate.key === todayDate && dayjs().isAfter(slotDateTime);

        dataObject[monthDate.key] = {
          date: monthDate.key,
          slot: slot,
          day: monthDate.dayValue,
          disabled: monthDate.disabled || !isInWorkingTime || isSlotTimePassed,
          transactionsCount: slotTransactions.length,
          carryForwardTransactionsCount: slotCarryForwardTransactions.length,
          slotAvailableAdvisors: slotAvailableAdvisors,
          availableSlots:
            monthDate.availableAdvisors.length - slotTransactions.length,
          isAvailable:
            monthDate.availableAdvisors.length > slotTransactions.length &&
            monthDate.isAvailable,
          isDayInitialHoursPassed: monthDate.isDayInitialHoursPassed,
        };
      }
      return dataObject;
    });
  }, [timeSlots, monthFormatedDates, indexedBookingData]);

  React.useEffect(() => {
    setTableData(memoizedTableData);
  }, [memoizedTableData]);

  // OPTIMIZATION: Event handlers with useCallback to prevent re-renders
  const handleAppointmentsViewClick = React.useCallback(
    (date, slotCode) => {
      const now = new Date().getTime();
      const dateSlotKey = `${date}-${slotCode}`;

      // OPTIMIZATION: Use indexed data for O(1) lookup instead of filter
      const normalAppointments =
        indexedBookingData.bookingsByDateSlot.get(dateSlotKey) || [];
      const carryForwardAppointments =
        indexedBookingData.carryForwardByDateSlot.get(dateSlotKey) || [];

      const appointments = [
        ...normalAppointments,
        ...carryForwardAppointments,
      ].map((item) => ({
        ...item,
        uuid: now,
      }));

      setSelectedDateSlotAppointments(appointments);
      setAppointmentsModalOpen(true);
    },
    [indexedBookingData]
  );

  const handleAvailableAdvisorsClick = React.useCallback((advisors) => {
    setSlotAvailableAdvisors(advisors);
    setAvailableAdvisorsModalOpen(true);
  }, []);

  const handleAddBookingClick = React.useCallback(
    (date = null, slotCode = null) => {
      setSelectedBookingDate(date);
      setSelectedBookingSlotCode(slotCode);
      setAddBookingModalOpen(true);
    },
    []
  );

  const handleAddBookingModalClose = React.useCallback(() => {
    setAddBookingModalOpen(false);
    setSelectedBookingDate(null);
    setSelectedBookingSlotCode(null);
    // Refresh bookings after modal close
    if (
      selectedMonth &&
      selectedYear &&
      selectedServiceCenter &&
      selectedBrand
    ) {
      const startDate = dayjs()
        .year(selectedYear)
        .month(selectedMonth - 1)
        .startOf("month")
        .format(dateFormat);
      const endDate = dayjs()
        .year(selectedYear)
        .month(selectedMonth - 1)
        .endOf("month")
        .format(dateFormat);
      dispatch(
        getBookingTransactionsByMonthAndServiceCenter(navigate, {
          startDate,
          endDate,
          serviceCenterCode: selectedServiceCenter.code,
          isRefresh: true,
          brandCode: selectedBrand?.brandCode,
          excludeStatusCodes,
        })
      );
    }
  }, [
    selectedMonth,
    selectedYear,
    selectedServiceCenter,
    selectedBrand,
    dispatch,
    navigate,
    dateFormat,
    excludeStatusCodes,
  ]);

  const renderColumnsCallback = React.useCallback(() => {
    if (selectedMonth && selectedYear && monthFormatedDates.length) {
      const columns = monthFormatedDates.map((date, index) => {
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
                          <>
                            <Text>
                              Remaining Hours:{" "}
                              {`${convertFloatToHoursMinutes(
                                date.remainingHours
                              )}`}
                            </Text>
                            <Text>
                              Booked Hours:{" "}
                              {`${convertFloatToHoursMinutes(
                                date.bookedHours
                              )}`}
                            </Text>
                          </>
                        )}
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
                    {`Remaining: ${
                      date.disabled
                        ? 0
                        : convertFloatToHoursMinutes(date.remainingHours)
                    }`}
                  </Text>
                  <br />
                  <Text>{`Booked: ${date.transactionsCount}`}</Text>
                  <br />
                  <Text>{`Carry Forward: ${date.carryForwardTransactionsCount}`}</Text>
                </Popover>
              </div>
            );
          },
          dataIndex: date.key,
          key: date.key,
          width: 130,
          render: (value, row, index) => {
            const slotPopoverContent = (
              <div style={{ display: "flex", flexDirection: "column" }}>
                <Text>Date: {`${date.value}, ${selectedYear}`}</Text>
                <Text>Time: {twenty4HourTo12Hour(value.slot.startTime)}</Text>
                <Text>Booked: {value.transactionsCount}</Text>
                <Text>Available: {value.availableSlots}</Text>
                {value.carryForwardTransactionsCount ? (
                  <Text>
                    Carry Forward: {value.carryForwardTransactionsCount}
                  </Text>
                ) : null}
                <Text
                  style={{
                    textDecoration: "underline",
                    cursor: "pointer",
                    color: token.colorPrimary,
                  }}
                  onClick={() =>
                    handleAvailableAdvisorsClick(value.slotAvailableAdvisors)
                  }
                >
                  Available Advisors: {value.slotAvailableAdvisors.length}
                </Text>
              </div>
            );

            let backgroundColor = token.colorSuccessBgHover;
            if (value.disabled) {
              backgroundColor = token.colorBgContainerDisabled;
            } else {
              if (!value.isAvailable) {
                backgroundColor = token.colorErrorBgHover;
              } else {
                if (value.isDayInitialHoursPassed) {
                  backgroundColor = token.colorWarningBgHover;
                } else {
                  backgroundColor = token.colorSuccessBgHover;
                }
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
                },
              },
              children: (
                <Popover
                  overlayStyle={{ whiteSpace: "pre-line" }}
                  placement="top"
                  title="Slot Details"
                  content={slotPopoverContent}
                >
                  <div
                    style={{
                      textAlign: "center",
                      position: "relative",
                      minHeight: "40px",
                      padding: "8px",
                    }}
                    onClick={() => {
                      handleAppointmentsViewClick(date.key, value.slot.code);
                    }}
                  >
                    <Badge size="default" count={value.transactionsCount} />
                    <Badge
                      size="default"
                      count={value.carryForwardTransactionsCount}
                      style={{ backgroundColor: token.colorWarning }}
                    />
                    {!value.disabled && value.isAvailable && (
                      <PlusOutlined
                        style={{
                          fontSize: "12px",
                          color: token.colorIcon,
                          position: "absolute",
                          bottom: 0,
                          right: 0,
                          padding: "8px",
                          cursor: "pointer",
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddBookingClick(date.key, value.slot.code);
                        }}
                      />
                    )}
                  </div>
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
      setTableColumns([slotColumn, ...columns]);
    }
  }, [
    selectedMonth,
    selectedYear,
    monthFormatedDates,
    selectedServiceCenter,
    selectedBrand,
    token,
    handleAppointmentsViewClick,
    handleAvailableAdvisorsClick,
    handleAddBookingClick,
  ]);

  React.useEffect(() => {
    if (
      tableColumns.length &&
      tableData.length &&
      dayRef.current &&
      !autoRefresh
    ) {
      dayRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
        inline: "start",
      });
    }
  }, [tableColumns, tableData, autoRefresh]);

  const handleAppointmentsModalOk = React.useCallback(() => {
    setAppointmentsModalOpen(false);
  }, []);

  const handleAppointmentsCancel = React.useCallback(() => {
    setAppointmentsModalOpen(false);
  }, []);

  const showSearchModal = React.useCallback(() => {
    setSearchModalOpen(true);
  }, []);

  const handleSearchModalOk = React.useCallback(() => {
    setSearchModalOpen(false);
  }, []);

  const handleSearchCancel = React.useCallback(() => {
    setSearchModalOpen(false);
  }, []);

  const handleDateChange = React.useCallback((date) => {
    setSelectedMonth(date.month() + 1);
    setSelectedYear(date.year());
  }, []);

  const handleServiceCenterChange = React.useCallback(
    (value) => {
      const selected = selectedBrand.serviceCenters.find(
        (item) => item.code === value
      );
      setSelectedServiceCenter(selected);
      localStorage.setItem(
        storageConstants.selectedBookingServiceCenter,
        JSON.stringify(selected)
      );
    },
    [selectedBrand]
  );

  // OPTIMIZATION: Memoized service center options to prevent recreation on every render
  const serviceCenterOptions = React.useMemo(() => {
    return (
      selectedBrand?.serviceCenters?.map((serviceCenter) => ({
        value: serviceCenter.code,
        label: serviceCenter.name,
      })) || []
    );
  }, [selectedBrand]);

  const slotAvailableAdvisorsColumns = [
    {
      title: "ID",
      dataIndex: "userId",
      key: "userId",
    },
    {
      title: "Advisor Name",
      dataIndex: "userName",
      key: "userName",
    },
  ];

  return (
    <>
      {profileLoading ? (
        <PageLoader />
      ) : profile &&
        ![
          rolesConstants.SUPER_ADMIN,
          rolesConstants.ADMIN,
          rolesConstants.RECEPTIONIST,
        ].includes(profile.roleCode) ? (
        <Result
          status="403"
          title="Unauthorized"
          subTitle="Sorry, you are not authorized to access this page."
        />
      ) : (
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
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                      }}
                    >
                      <Title level={3} style={{ marginTop: "0.5em" }}>
                        Bookings
                      </Title>
                      {!bookingTransactionsLoading && (
                        <Button
                          loading={bookingTransactionsRefreshing}
                          size="small"
                          icon={<FileSyncOutlined />}
                          style={{ marginLeft: "8px", marginTop: "8px" }}
                          onClick={() => {
                            if (
                              selectedMonth &&
                              selectedYear &&
                              selectedServiceCenter &&
                              selectedBrand
                            ) {
                              setAutoRefresh(true);
                              const startDate = dayjs()
                                .year(selectedYear)
                                .month(selectedMonth - 1)
                                .startOf("month")
                                .format(dateFormat);
                              const endDate = dayjs()
                                .year(selectedYear)
                                .month(selectedMonth - 1)
                                .endOf("month")
                                .format(dateFormat);
                              dispatch(
                                getBookingTransactionsByMonthAndServiceCenter(
                                  navigate,
                                  {
                                    startDate,
                                    endDate,
                                    serviceCenterCode:
                                      selectedServiceCenter.code,
                                    isRefresh: true,
                                    brandCode: selectedBrand?.brandCode,
                                    excludeStatusCodes,
                                  }
                                )
                              );
                            }
                          }}
                        >
                          {bookingTransactionsRefreshing
                            ? "Refreshing Appointments"
                            : "Refresh Appointments"}
                        </Button>
                      )}
                    </div>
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
              <Row justify="space-between" style={{ marginBottom: "10px" }}>
                <Col span={20}>
                  <Row gutter={[4]}>
                    <Col span={6}>
                      <DatePicker
                        style={{ width: "100%" }}
                        allowClear={false}
                        picker="month"
                        defaultValue={dayjs(dayjs(), dateMonthFormat)}
                        format={dateMonthFormat}
                        onChange={handleDateChange}
                      />
                    </Col>
                    <Col span={6}>
                      {selectedBrand && selectedServiceCenter && (
                        <Select
                          style={{ width: "100%" }}
                          value={
                            selectedServiceCenter
                              ? selectedServiceCenter.code
                              : undefined
                          }
                          onChange={handleServiceCenterChange}
                          options={serviceCenterOptions}
                          placeholder="Select Service Center"
                        />
                      )}
                    </Col>
                  </Row>
                </Col>
                <Col
                  span={4}
                  style={{ display: "flex", justifyContent: "flex-end" }}
                >
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => handleAddBookingClick()}
                  >
                    Add Booking
                  </Button>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <Table
                    columns={tableColumns}
                    dataSource={tableData}
                    bordered
                    rowKey="time"
                    size="small"
                    virtual
                    // scroll={{ x: "fit-content", y: 600 }}
                    scroll={{ x: "fit-content" }}
                    loading={{
                      indicator: (
                        <div>
                          <Spin />
                        </div>
                      ),
                      spinning:
                        profileLoading ||
                        timeSlotsLoading ||
                        bookingTransactionsLoading ||
                        staffHolidaysLoading ||
                        serviceCenterEmployeesLeavesLoading ||
                        serviceCenterStaffLoading ||
                        vehicleOperationsLoading ||
                        masterHolidaysLoading ||
                        ramadanPeriodLoading,
                    }}
                    pagination={false}
                    // pagination={{
                    //   defaultPageSize: 20,
                    //   showSizeChanger: true,
                    //   pageSizeOptions: ['10', '20', '30', '50'],
                    //   showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} time slots`,
                    // }}
                  />
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      )}
      <AppointmentsModal
        open={appointmentsModalOpen}
        onOk={handleAppointmentsModalOk}
        onCancel={handleAppointmentsCancel}
        appointments={selectedDateSlotAppointments}
        setAppointments={setSelectedDateSlotAppointments}
        bookingStatusesLoading={bookingStatusesLoading}
        bookingStatuses={bookingStatuses}
        updateBookingLoading={updateBookingLoading}
        updateBookingSuccess={updateBookingSuccess}
        themeToken={token}
        bookingStatusConstants={bookingStatusConstants}
        selectedBrand={selectedBrand}
      />
      <AppointmentsSearchModal
        open={searchModalOpen}
        onOk={handleSearchModalOk}
        onCancel={handleSearchCancel}
        profile={profile}
        selectedBrand={selectedBrand}
      />
      <Modal
        title="Slot Available Advisors"
        open={availableAdvisorsModalOpen}
        onOk={() => setAvailableAdvisorsModalOpen(false)}
        onCancel={() => setAvailableAdvisorsModalOpen(false)}
        footer={null}
        width={600}
      >
        <Table
          size="small"
          dataSource={slotAvailableAdvisors}
          columns={slotAvailableAdvisorsColumns}
          pagination={false}
        />
      </Modal>
      <AddBookingModal
        open={addBookingModalOpen}
        onClose={handleAddBookingModalClose}
        initialDate={selectedBookingDate}
        initialSlotCode={selectedBookingSlotCode}
        initialServiceCenterCode={selectedServiceCenter?.code}
      />
    </>
  );
};

export default BookingsUpdated;
