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

/**
 * STATIC DATA IMPORTS
 */
import {
  AppointmentsModal,
  AppointmentsSearchModal,
  PageLoader,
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
import { Link, useNavigate } from "react-router-dom";
import {
  bookingStatusConstants,
  rolesConstants,
  storageConstants,
} from "../../constants";
import appConfig from "../../appConfig";

var isSameOrBefore = require("dayjs/plugin/isSameOrBefore");
var isSameOrAfter = require("dayjs/plugin/isSameOrAfter");
var isBetween = require("dayjs/plugin/isBetween");

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);
dayjs.extend(isBetween);

const appCode = process.env.REACT_APP_CODE;
const { showSendSMS } = appConfig[appCode] || {};

const { Title, Text } = Typography;

const Bookings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { token } = theme.useToken();
  const dayRef = React.useRef(null);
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

  React.useEffect(() => {
    const currentYear = dayjs().year();
    dispatch(getSlotsFetch(navigate));
    dispatch(getBookingStatusesFetch(navigate));
    dispatch(getVehicleOprationsAction(navigate));
    dispatch(getRamadanPeriod(navigate, currentYear));
  }, [dispatch, navigate]);

  /**
   * SELECT FIRST SERVICE CENTER FROM PROFILE
   */
  React.useEffect(() => {
    if (profile && profile.serviceCenters.length) {
      setSelectedServiceCenter(profile.serviceCenters[0]);
    }
  }, [profile]);

  /**
   * GET SERVICE CENTER STAFF BY SERVICE CENTER
   */
  React.useEffect(() => {
    if (selectedServiceCenter) {
      dispatch(getServiceStaff(navigate, selectedServiceCenter.code));
    }
  }, [dispatch, navigate, selectedServiceCenter]);

  /**
   * SET SERVICE ADVISORS AND SERVICE TECHNICIANS
   */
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

  /**
   * GET BOOKING TRANSACTIONS BY MONTH AND SERVICE CENTER
   * GET STAFF HOLIDAYS BY MONTH AND SERVICE CENTER
   * GET MASTER HOLIDAYS BY MONTH
   */
  React.useEffect(() => {
    if (selectedMonth && selectedYear && selectedServiceCenter) {
      const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
      dispatch(
        getBookingTransactionsByMonthAndServiceCenter(
          navigate,
          date,
          selectedServiceCenter.code
        )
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

  // React.useEffect(() => {
  //   let intervalId;
  //   const fetchData = async () => {
  //     try {
  //       const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
  //       dispatch(
  //         getBookingTransactionsByMonthAndServiceCenter(
  //           navigate,
  //           date,
  //           selectedServiceCenter.code,
  //           true
  //         )
  //       );
  //     } catch (error) {
  //       console.error("Error while interval data fetch:", error);
  //     }
  //   };

  //   if (selectedMonth && selectedYear && selectedServiceCenter) {
  //     intervalId = setInterval(fetchData, 10000);
  //   }
  //   return () => {
  //     if (intervalId) {
  //       clearInterval(intervalId);
  //     }
  //   };
  // }, [selectedMonth, selectedYear, selectedServiceCenter, dispatch, navigate]);

  /**
   * GET EMPLOEE LEAVES BY MONTH AND SERVICE CENTER EMPLOYEES(IDs)
   */
  React.useEffect(() => {
    if (selectedMonth && selectedYear && serviceCenterEmployeeIds.length) {
      const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
      const obj = {
        date: date,
        employeeIds: serviceCenterEmployeeIds,
      };
      dispatch(getServiceCenterEmployeeLeaves(navigate, obj));
    }
  }, [
    dispatch,
    navigate,
    serviceCenterEmployeeIds,
    selectedMonth,
    selectedYear,
  ]);

  React.useEffect(() => {
    if (selectedMonth && selectedYear) {
      const allDatesInMonth = getAllDaysInMonth(selectedMonth, selectedYear);
      // const allDatesInMonth = getDaysInWeek(new Date());
      // const weekString = "2024-26th";
      // const weekDates = getDatesForWeek(weekString);
      // console.log("weekDates: ", weekDates);
      setMonthDates(allDatesInMonth);
    }
  }, [selectedMonth, selectedYear]);

  /**
   * SET SELECT MONTH DATES
   */
  React.useEffect(() => {
    if (
      selectedServiceCenter &&
      monthDates.length &&
      vehicleOperations.length
    ) {
      var operationMinHours = Math.min(
        ...vehicleOperations
          .map((item) => item.timeHours)
          .filter((timeHours) => timeHours !== 0)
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
        // const isSunday = date.getDay() === 0;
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
        /**
         * INCLUDE BOTH SIMPLE AND CARRY FORWARD FOR TECHNICIAN'S TIME
         */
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

        return {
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
          disabled:
            isMasterHolidy ||
            !isSameOrFutureDate ||
            // isSunday ||
            isServiceCenterOffDay ||
            isServiceCenterHoliday,
        };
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
  ]);

  /**
   * SET TABLE COLUMNS
   */
  React.useEffect(() => {
    if (selectedMonth && selectedYear && monthFormatedDates.length) {
      renderColumnsCallback(selectedMonth, selectedYear, monthFormatedDates);
    }
  }, [selectedMonth, selectedYear, monthFormatedDates]);

  /**
   * SET TABLE ROWS
   */
  React.useEffect(() => {
    if (timeSlots.length && monthFormatedDates.length) {
      const td = timeSlots.map((slot) => {
        let dataObject = {
          time: slot.startTime,
        };
        for (const monthDate of monthFormatedDates) {
          // const slotTransactions = bookingTransactions.filter(
          //   (bookingTransaction) =>
          //     bookingTransaction.bookingDate === monthDate.key &&
          //     bookingTransaction.slotCode === slot.code
          // );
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
          dataObject[monthDate.key] = {
            date: monthDate.key,
            slot: slot,
            day: monthDate.dayValue,
            disabled:
              monthDate.disabled || !isInWorkingTime || isSlotTimePassed,
            transactionsCount: slotTransactions.length,
            carryForwardTransactionsCount: slotCarryForwardTransactions.length,
            // availableSlots: slotAvailableAdvisors.length,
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

      setTableData(td);
    }
  }, [timeSlots, monthFormatedDates, bookingTransactions]);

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
                {value.carryForwardTransactionsCount ? (
                  <Text>
                    Carry Forward: {value.carryForwardTransactionsCount}
                  </Text>
                ) : (
                  ""
                )}

                {!value.disabled &&
                  value.isAvailable &&
                  value.slotAvailableAdvisors.length && (
                    <Text
                      style={{
                        textDecoration: "underline",
                        cursor: "pointer",
                        color: token.colorPrimary,
                      }}
                      onClick={() => {
                        setSlotAvailableAdvisors(value.slotAvailableAdvisors);
                        setAvailableAdvisorsModalOpen(true);
                      }}
                    >
                      Available Advisors: {value.slotAvailableAdvisors.length}
                    </Text>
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
                      <Badge
                        size="default"
                        count={value.carryForwardTransactionsCount}
                        style={{
                          backgroundColor: token.colorWarning,
                        }}
                      ></Badge>
                    </div>
                    {!value.disabled && value.isAvailable && (
                      <Link
                        to={`/add-booking?serviceCenterCode=${selectedServiceCenter.code}&date=${date.key}&slotCode=${value.slot.code}`}
                        style={{ color: "inherit" }}
                        target="_blank"
                      >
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
                          // onClick={() => {
                          //   // setSelectedDate(date.key);
                          //   // setSelectedTimeSlot(value.slot);
                          //   // dispatch(setScreenLoader(true));
                          //   // console.log(selectedDate, selectedTimeSlot);
                          // }}
                        />
                      </Link>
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
      setTableColumns([slotColumn, ...columns]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, selectedYear, monthFormatedDates]);

  /**
   * SCROLL TO FIRST AVAILABLE DATE
   */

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
                          // type="primary"
                          icon={<FileSyncOutlined />}
                          style={{ marginLeft: "8px", marginTop: "8px" }}
                          onClick={() => {
                            if (
                              selectedMonth &&
                              selectedYear &&
                              selectedServiceCenter
                            ) {
                              setAutoRefresh(true);
                              const date = `${padTo2Digits(
                                selectedMonth
                              )}-${selectedYear}`;
                              dispatch(
                                getBookingTransactionsByMonthAndServiceCenter(
                                  navigate,
                                  date,
                                  selectedServiceCenter.code,
                                  true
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
                    {/* <Col span={6}>
                    <DatePicker
                      defaultValue={dayjs(dayjs(), dateMonthFormat)}
                      onChange={(date, dateString) => {
                        console.log(date, dateString);
                      }}
                      picker="week"
                    />
                  </Col> */}
                    <Col span={6}>
                      <DatePicker
                        style={{ width: "100%" }}
                        allowClear={false}
                        picker="month"
                        defaultValue={dayjs(dayjs(), dateMonthFormat)}
                        format={dateMonthFormat}
                        onChange={(date, dateString) => {
                          setSelectedMonth(date.month() + 1);
                          setSelectedYear(date.year());
                        }}
                      />
                    </Col>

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
                            localStorage.setItem(
                              storageConstants.selectedBookingServiceCenter,
                              JSON.stringify(selected)
                            );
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
                </Col>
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
              </Row>

              <Row>
                <Col span={24}>
                  <Table
                    columns={tableColumns}
                    dataSource={tableData}
                    bordered
                    rowKey="id"
                    size="middle"
                    virtual
                    scroll={{ x: "fit-content" }}
                    // scroll={{ x: "fit-content", y: "calc(100vh - 150px)" }}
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
        showSendSMS={showSendSMS}
        themeToken={token}
        bookingStatusConstants={bookingStatusConstants}
      />

      <AppointmentsSearchModal
        open={searchModalOpen}
        onOk={handleSearchModalOk}
        onCancel={handleSearchCancel}
        profile={profile}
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
    </>
  );
};

export default Bookings;
