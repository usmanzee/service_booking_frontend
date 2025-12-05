import React, { useState, useEffect, useMemo, useCallback } from "react";
import "./calendar.css";
import {
  Card,
  Row,
  Col,
  DatePicker,
  Select,
  Button,
  Typography,
  Badge,
  Spin,
  Modal,
  Popover,
  Tooltip,
  theme,
  message,
} from "antd";
import { PlusOutlined, LeftOutlined, RightOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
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
  bookingStatusConstants,
  rolesConstants,
  storageConstants,
} from "../../constants";
import { AppointmentsModal } from "../../components";

var isSameOrBefore = require("dayjs/plugin/isSameOrBefore");
var isSameOrAfter = require("dayjs/plugin/isSameOrAfter");
var isBetween = require("dayjs/plugin/isBetween");

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);
dayjs.extend(isBetween);

const { Title, Text } = Typography;

const CalendarViewBookings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = theme.useToken();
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

  const [selectedYear, setSelectedYear] = useState(dayjs().year());
  const [selectedMonth, setSelectedMonth] = useState(dayjs().month() + 1);
  const [selectedServiceCenter, setSelectedServiceCenter] = useState(null);
  const [monthDates, setMonthDates] = useState([]);
  const [monthFormatedDates, setMonthFormatedDates] = useState([]);
  const [serviceAdvisors, setServiceAdvisors] = useState([]);
  const [serviceTechnicians, setServiceTechnicians] = useState([]);
  const [serviceCenterEmployeeIds, setServiceCenterEmployeeIds] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [appointmentsModalOpen, setAppointmentsModalOpen] = useState(false);
  const [selectedDateSlotAppointments, setSelectedDateSlotAppointments] =
    useState([]);
  const [daySlotData, setDaySlotData] = useState({});

  // Dynamically generate excludeStatusCodes based on affectsCapacity
  const excludeStatusCodes = React.useMemo(() => {
    return bookingStatuses
      .filter((status) => status.affectsCapacity === false)
      .map((status) => status.code)
      .join(", ");
  }, [bookingStatuses]);

  // Effects for data fetching - EXACT COPY from bookings screen
  useEffect(() => {
    const currentYear = dayjs().year();
    if (selectedBrand) {
      dispatch(getBookingStatusesFetch(navigate, selectedBrand?.brandCode));
      dispatch(getVehicleOprationsAction(navigate, selectedBrand?.brandCode));
      dispatch(
        getRamadanPeriod(navigate, currentYear, selectedBrand?.brandCode)
      );
    }
  }, [dispatch, navigate, selectedBrand]);

  useEffect(() => {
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

  useEffect(() => {
    if (selectedBrand && selectedBrand.serviceCenters.length) {
      setSelectedServiceCenter(selectedBrand.serviceCenters[0]);
    }
  }, [selectedBrand]);

  useEffect(() => {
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

  useEffect(() => {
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

  useEffect(() => {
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

  useEffect(() => {
    if (selectedMonth && selectedYear && serviceCenterEmployeeIds.length) {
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

  useEffect(() => {
    if (selectedMonth && selectedYear) {
      const allDatesInMonth = getAllDaysInMonth(selectedMonth, selectedYear);
      setMonthDates(allDatesInMonth);
    }
  }, [selectedMonth, selectedYear]);

  // EXACT COPY of the complex calculation logic from bookings screen
  useEffect(() => {
    if (
      selectedServiceCenter &&
      monthDates.length &&
      vehicleOperations.length
    ) {
      const operationMinHours = Math.min(
        ...vehicleOperations
          .filter((item) => !item.isExtraService)
          .map((item) => item.timeHours)
      );

      const formatedDatesInMonth = monthDates.map((date) => {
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
        const carryForwardDateTransactions = getCarryForwardTransactionsByDate(
          bookingTransactions,
          dateKey
        );
        const availableTechnicians = getAvailableTechniciansByDate(
          serviceTechnicians,
          dateKey,
          staffHolidays,
          serviceCenterEmployeesLeaves
        );

        const isRamadanPeriod = ramadanPeriod
          ? formattedDateKey.isBetween(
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
        const techniciansInitialAvailableTime =
          getTechniciansTotalAvailableTime(
            availableTechnicians.length,
            85,
            isRamadanPeriod
          );
        const allTransactions = dateTransactions.concat(
          carryForwardDateTransactions
        );
        const dateBookedHours =
          getTransactionsBookedHoursByDate(allTransactions);
        const remainingHours = techniciansTotalAvailableTime - dateBookedHours;

        const dayWorkingTime =
          selectedServiceCenter.workingTimes &&
          selectedServiceCenter.workingTimes.find(
            (item) =>
              item.dayName.toLocaleLowerCase() ===
              dayLongName.toLocaleLowerCase()
          );

        // Check if current day's last slot has passed
        const isCurrentDaySlotsPassed =
          dateKey === dayjs().format("YYYY-MM-DD") &&
          timeSlots.length > 0 &&
          dayjs().isAfter(
            dayjs(`${dateKey} ${timeSlots[timeSlots.length - 1].endTime}`)
          );

        const returnObj = {
          key: dateKey,
          value: dateValue,
          dayValue,
          dayName,
          dayLongName,
          transactionsCount: dateTransactions.length,
          carryForwardTransactionsCount: carryForwardDateTransactions.length,
          availableAdvisors: availableAdvisors,
          availableTechnicians: availableTechnicians,
          totalAvailableHours: techniciansTotalAvailableTime,
          remainingHours: remainingHours,
          bookedHours: dateBookedHours,
          dayWorkingTime,
          isDayInitialHoursPassed:
            techniciansInitialAvailableTime <=
            dateBookedHours + operationMinHours,
          isAvailable: remainingHours >= operationMinHours,
          operationMinHours,
          disabled:
            isMasterHolidy ||
            !isSameOrFutureDate ||
            isServiceCenterOffDay ||
            isServiceCenterHoliday ||
            isCurrentDaySlotsPassed,
        };

        return returnObj;
      });
      setMonthFormatedDates(formatedDatesInMonth);
    }
  }, [
    selectedServiceCenter,
    monthDates,
    vehicleOperations,
    bookingTransactions,
    serviceTechnicians,
    serviceAdvisors,
    staffHolidays,
    masterHolidays,
    serviceCenterEmployeesLeaves,
    ramadanPeriod,
    timeSlots,
  ]);

  useEffect(() => {
    if (timeSlots.length && monthFormatedDates.length) {
      const slotDataByDate = {};

      monthFormatedDates.forEach((monthDate) => {
        const dateSlots = timeSlots.map((slot) => {
          const slotTransactions = getTransactionsByDateAndSlot(
            bookingTransactions,
            monthDate.key,
            slot.code
          );
          const slotCarryForwardTransactions =
            getCarryForwardTransactionsByDateAndSlot(
              bookingTransactions,
              monthDate.key,
              slot.code
            );

          let slotAvailableAdvisors = monthDate.availableAdvisors.filter(
            (advisor) => {
              return !bookingTransactions.find(
                (transaction) =>
                  Number(transaction.serviceAdvisorId) === advisor.userId &&
                  transaction.bookingDate === monthDate.key &&
                  transaction.slotCode === slot.code
              );
            }
          );

          const isInWorkingTime = monthDate.dayWorkingTime
            ? slot.startTime >= monthDate.dayWorkingTime.startTime &&
              slot.endTime <= monthDate.dayWorkingTime.endTime
            : true;

          const isSlotTimePassed =
            monthDate.key === dayjs().format("YYYY-MM-DD") &&
            dayjs().isAfter(dayjs(`${monthDate.key} ${slot.startTime}`));

          return {
            slotCode: slot.code,
            slot: slot,
            disabled:
              monthDate.disabled || !isInWorkingTime || isSlotTimePassed,
            transactionsCount: slotTransactions.length,
            carryForwardTransactionsCount: slotCarryForwardTransactions.length,
            slotAvailableAdvisors: slotAvailableAdvisors,
            availableSlots:
              monthDate.availableAdvisors.length - slotTransactions.length,
            isAvailable:
              monthDate.availableAdvisors.length > slotTransactions.length &&
              monthDate.isAvailable,
            appointments: slotTransactions.concat(slotCarryForwardTransactions),
          };
        });

        slotDataByDate[monthDate.key] = dateSlots;
      });

      setDaySlotData(slotDataByDate);
    }
  }, [timeSlots, monthFormatedDates, bookingTransactions]);

  // Memoized calendar data calculation for weeks
  const calendarData = useMemo(() => {
    if (!monthFormatedDates.length) return { weeks: [] };

    const weeks = [];
    const startOfMonth = dayjs()
      .year(selectedYear)
      .month(selectedMonth - 1)
      .startOf("month");
    const endOfMonth = dayjs()
      .year(selectedYear)
      .month(selectedMonth - 1)
      .endOf("month");

    // Get start of calendar (including days from previous month)
    const startOfCalendar = startOfMonth.startOf("week");
    const endOfCalendar = endOfMonth.endOf("week");

    const allCalendarDays = [];
    let current = startOfCalendar;

    while (current.isBefore(endOfCalendar) || current.isSame(endOfCalendar)) {
      const dateKey = current.format(dateFormat);
      const monthFormattedDay = monthFormatedDates.find(
        (d) => d.key === dateKey
      );

      allCalendarDays.push({
        date: dateKey,
        dayjs: current,
        isCurrentMonth: current.month() === selectedMonth - 1,
        isToday: current.isSame(dayjs(), "day"),
        data: monthFormattedDay || null,
      });
      current = current.add(1, "day");
    }

    // Group days into weeks
    for (let i = 0; i < allCalendarDays.length; i += 7) {
      weeks.push(allCalendarDays.slice(i, i + 7));
    }

    return { weeks };
  }, [monthFormatedDates, selectedMonth, selectedYear]);

  // Event handlers

  const handleDateChange = useCallback((date) => {
    setSelectedMonth(date.month() + 1);
    setSelectedYear(date.year());
  }, []);

  const handleServiceCenterChange = useCallback(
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

  const navigateMonth = useCallback(
    (direction) => {
      const currentDate = dayjs()
        .year(selectedYear)
        .month(selectedMonth - 1);
      const newDate =
        direction === "prev"
          ? currentDate.subtract(1, "month")
          : currentDate.add(1, "month");

      setSelectedMonth(newDate.month() + 1);
      setSelectedYear(newDate.year());
    },
    [selectedMonth, selectedYear]
  );

  const handleDayClick = useCallback(
    (day, slotCode = null) => {
      if (!day.isCurrentMonth || !day.data) return;
      if (day.data.disabled) return;

      // If clicked on specific slot, show appointments for that slot
      if (slotCode) {
        const appointments = bookingTransactions
          .filter(
            (bookingTransaction) =>
              bookingTransaction.bookingDate === day.date &&
              bookingTransaction.slotCode === slotCode
          )
          .map((item) => {
            return {
              ...item,
              uuid: new Date().getTime(),
            };
          });
        setSelectedDateSlotAppointments(appointments);
      } else {
        // Show all appointments for the day
        const appointments = bookingTransactions
          .filter(
            (bookingTransaction) => bookingTransaction.bookingDate === day.date
          )
          .map((item) => {
            return {
              ...item,
              uuid: new Date().getTime(),
            };
          });
        setSelectedDateSlotAppointments(appointments);
      }
      setAppointmentsModalOpen(true);
    },
    [bookingTransactions]
  );

  const handleAppointmentsModalOk = useCallback(() => {
    setAppointmentsModalOpen(false);
  }, []);

  const handleAppointmentsCancel = useCallback(() => {
    setAppointmentsModalOpen(false);
  }, []);

  const getDayBackgroundColor = useCallback(
    (day) => {
      if (!day.isCurrentMonth) return token.colorBgContainer;
      if (!day.data) return token.colorBgContainer;
      if (day.data.disabled) return token.colorBgContainerDisabled;

      if (!day.data.isAvailable) {
        return token.colorErrorBgHover;
      } else {
        if (day.data.isDayInitialHoursPassed) {
          return token.colorWarningBgHover;
        } else {
          return token.colorSuccessBgHover;
        }
      }
    },
    [token]
  );

  const renderDay = useCallback(
    (day) => {
      const backgroundColor = getDayBackgroundColor(day);
      const dayData = day.data;
      const slotData = daySlotData[day.date] || [];

      const dayStats = dayData ? (
        <div>
          <div>
            <strong>Day Summary:</strong>
          </div>
          <div>Bookings: {dayData.transactionsCount}</div>
          <div>Carry Forward: {dayData.carryForwardTransactionsCount}</div>
          <div>Available Advisors: {dayData.availableAdvisors.length}</div>
          <div>Technicians: {dayData.availableTechnicians.length}</div>
          <div>
            Total Hours:{" "}
            {convertFloatToHoursMinutes(dayData.totalAvailableHours)}
          </div>
          <div>
            Booked Hours:{" "}
            {convertFloatToHoursMinutes(
              dayData.totalAvailableHours - dayData.remainingHours
            )}
          </div>
          <div>
            Remaining Hours:{" "}
            <span
              style={{
                color: dayData.remainingHours < 0 ? "#ff4d4f" : "#ffffffff",
              }}
            >
              {convertFloatToHoursMinutes(dayData.remainingHours)}
            </span>
          </div>
          {dayData.isDayInitialHoursPassed && (
            <div style={{ color: "#faad14", fontWeight: "bold" }}>
              ⚠️ 85%+ hours used
            </div>
          )}
        </div>
      ) : null;

      return (
        <Tooltip
          title={day.isCurrentMonth && dayStats ? dayStats : null}
          placement="topLeft"
          overlayStyle={{ maxWidth: "300px" }}
        >
          <div
            key={day.date}
            className={`calendar-day ${
              !day.isCurrentMonth ? "other-month" : ""
            } ${day.isToday ? "today" : ""}`}
            style={{
              backgroundColor,
              border: `1px solid ${token.colorBorder}`,
              padding: "4px",
              minHeight: "120px",
              cursor: "pointer",
              opacity: !day.isCurrentMonth ? 0.5 : 1,
            }}
            onClick={() => handleDayClick(day)}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "4px",
              }}
            >
              <Text
                strong={day.isToday}
                style={{
                  fontSize: "14px",
                  fontWeight: day.isToday ? "bold" : "normal",
                }}
              >
                {day.dayjs.date()}
              </Text>
              {day.isCurrentMonth &&
                dayData &&
                dayData.isAvailable &&
                !dayData.disabled && (
                  <Link
                    to={`/add-booking?brandCode=${selectedBrand?.brandCode}&serviceCenterCode=${selectedServiceCenter.code}&date=${day.date}`}
                    target="_blank"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      type="primary"
                      size="small"
                      icon={<PlusOutlined />}
                      style={{
                        fontSize: "10px",
                        padding: "1px 2px",
                        height: "16px",
                        minWidth: "16px",
                      }}
                    />
                  </Link>
                )}
            </div>

            {day.isCurrentMonth && dayData && (
              <div
                style={{
                  fontSize: "11px",
                  color: token.colorTextSecondary,
                  marginBottom: "2px",
                }}
              >
                <span>Total: {dayData.transactionsCount}</span>
                {dayData.carryForwardTransactionsCount > 0 && (
                  <span
                    style={{ marginLeft: "4px", color: token.colorWarning }}
                  >
                    CF: {dayData.carryForwardTransactionsCount}
                  </span>
                )}
              </div>
            )}

            {/* Time Slots */}
            {day.isCurrentMonth && slotData.length > 0 && (
              <div
                style={{
                  maxHeight: "90px",
                  overflowY: "auto",
                  fontSize: "10px",
                }}
              >
                {slotData.slice(0, 8).map((slot, index) => {
                  // Show first 8 slots to fit in calendar cell
                  const hasAppointments =
                    slot.transactionsCount > 0 ||
                    slot.carryForwardTransactionsCount > 0;
                  const slotColor = slot.disabled
                    ? token.colorTextDisabled
                    : hasAppointments
                    ? token.colorSuccess
                    : token.colorTextSecondary;

                  return (
                    <div
                      key={slot.slotCode}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "1px",
                        padding: "1px 2px",
                        borderRadius: "2px",
                        cursor: "pointer",
                        // color: slotColor,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDayClick(day, slot.slotCode);
                      }}
                    >
                      <span>{twenty4HourTo12Hour(slot.slot.startTime)}</span>
                      <div>
                        {slot.transactionsCount > 0 && (
                          <Badge
                            count={slot.transactionsCount}
                            size="small"
                            style={{
                              fontSize: "8px",
                              minWidth: "12px",
                              height: "12px",
                            }}
                          />
                        )}
                        {slot.carryForwardTransactionsCount > 0 && (
                          <Badge
                            count={slot.carryForwardTransactionsCount}
                            size="small"
                            style={{
                              backgroundColor: token.colorWarning,
                              fontSize: "8px",
                              minWidth: "12px",
                              height: "12px",
                              marginLeft: "2px",
                            }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
                {slotData.length > 8 && (
                  <div
                    style={{
                      textAlign: "center",
                      color: token.colorTextSecondary,
                      fontSize: "9px",
                    }}
                  >
                    +{slotData.length - 8} more slots
                  </div>
                )}
              </div>
            )}
          </div>
        </Tooltip>
      );
    },
    [
      getDayBackgroundColor,
      handleDayClick,
      selectedBrand,
      selectedServiceCenter,
      token,
      daySlotData,
      convertFloatToHoursMinutes,
      twenty4HourTo12Hour,
    ]
  );

  const isLoading =
    profileLoading ||
    timeSlotsLoading ||
    bookingTransactionsLoading ||
    staffHolidaysLoading ||
    serviceCenterEmployeesLeavesLoading ||
    serviceCenterStaffLoading ||
    vehicleOperationsLoading ||
    masterHolidaysLoading ||
    ramadanPeriodLoading;

  return (
    <Card
      title={
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={3} style={{ margin: 0 }}>
              Calendar View - Bookings
            </Title>
          </Col>
          <Col>
            <Button type="dashed" onClick={() => navigate("/bookings")}>
              Switch to Table View
            </Button>
          </Col>
        </Row>
      }
      style={{ borderRadius: "8px" }}
    >
      {/* Controls */}
      <Row gutter={[16, 16]} style={{ marginBottom: "24px" }}>
        <Col span={6}>
          <Text strong>Month</Text>
          <Row gutter={8}>
            <Col flex="auto">
              <DatePicker
                style={{ width: "100%" }}
                allowClear={false}
                picker="month"
                value={dayjs()
                  .year(selectedYear)
                  .month(selectedMonth - 1)}
                format="YYYY-MM"
                onChange={handleDateChange}
              />
            </Col>
            <Col>
              <Button
                icon={<LeftOutlined />}
                onClick={() => navigateMonth("prev")}
              />
            </Col>
            <Col>
              <Button
                icon={<RightOutlined />}
                onClick={() => navigateMonth("next")}
              />
            </Col>
          </Row>
        </Col>

        <Col span={6}>
          <Text strong>Service Center</Text>
          {selectedBrand && selectedServiceCenter && (
            <Select
              style={{ width: "100%" }}
              value={selectedServiceCenter.code}
              onChange={handleServiceCenterChange}
              options={selectedBrand.serviceCenters.map((serviceCenter) => ({
                value: serviceCenter.code,
                label: serviceCenter.name,
              }))}
            />
          )}
        </Col>
      </Row>

      {/* Calendar Grid */}
      <Spin spinning={isLoading}>
        <div
          className="calendar-view-grid"
          style={{
            border: `1px solid ${token.colorBorder}`,
            borderRadius: "6px",
            overflow: "hidden",
            width: "100%",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              backgroundColor: token.colorBgContainer,
            }}
          >
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
              (day, index) => (
                <div
                  key={day}
                  className="calendar-header"
                  style={{
                    textAlign: "center",
                    padding: "12px",
                    fontWeight: "bold",
                    borderRight:
                      index < 6 ? `1px solid ${token.colorBorder}` : "none",
                    backgroundColor: token.colorBgContainer,
                  }}
                >
                  {day}
                </div>
              )
            )}
          </div>

          {/* Calendar Body */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              minHeight: "auto",
            }}
          >
            {calendarData.weeks.flat().map((day, index) => (
              <div
                key={day.date}
                style={{
                  borderRight:
                    (index + 1) % 7 !== 0
                      ? `1px solid ${token.colorBorder}`
                      : "none",
                  borderBottom:
                    Math.floor(index / 7) < calendarData.weeks.length - 1
                      ? `1px solid ${token.colorBorder}`
                      : "none",
                }}
              >
                {renderDay(day)}
              </div>
            ))}
          </div>
        </div>
      </Spin>

      {/* Legend */}
      <Row style={{ marginTop: "16px" }} gutter={16}>
        <Col span={24}>
          <Text strong>Legend: </Text>
          <span
            style={{
              backgroundColor: token.colorSuccessBgHover,
              padding: "2px 8px",
              marginRight: "8px",
              borderRadius: "4px",
            }}
          >
            Available
          </span>
          <span
            style={{
              backgroundColor: token.colorWarningBgHover,
              padding: "2px 8px",
              marginRight: "8px",
              borderRadius: "4px",
            }}
          >
            Warning (85%+ tech hours used)
          </span>
          <span
            style={{
              backgroundColor: token.colorErrorBgHover,
              padding: "2px 8px",
              marginRight: "8px",
              borderRadius: "4px",
            }}
          >
            Not Available
          </span>
          <span
            style={{
              backgroundColor: token.colorBgContainerDisabled,
              padding: "2px 8px",
              marginRight: "8px",
              borderRadius: "4px",
            }}
          >
            Disabled (Past/Holiday)
          </span>
        </Col>
      </Row>

      {/* Appointments Modal - Same as bookings screen */}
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
    </Card>
  );
};

// Memoize the entire component for better performance
export default React.memo(CalendarViewBookings);
