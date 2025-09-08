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
const TableCell = React.memo(
  ({
    selectedMonth,
    selectedYear,
    index,
    dayCellRef,
    value,
    date,
    slot,
    token,
    selectedServiceCenter,
    handleAppointmentsViewClick,
  }) => {
    const slotPopoverContent = () => {
      return (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Text>Date: {`${date.value}, ${date.selectedYear}`}</Text>
          <Text>Time: {twenty4HourTo12Hour(value.slot.startTime)}</Text>
          <Text>Booked: {value.transactionsCount}</Text>
          {!value.disabled && value.isAvailable && (
            <Text>Available: {value.availableSlots}</Text>
          )}
          {value.carryForwardTransactionsCount && (
            <Text>Carry Forward: {value.carryForwardTransactionsCount}</Text>
          )}
        </div>
      );
    };

    const currentMonth = dayjs().month() + 1;
    const currentYear = dayjs().year();
    let divRef = null;
    if (
      dayjs().date() - 2 === new Date(date.key).getDate() &&
      currentMonth === selectedMonth &&
      currentYear === selectedYear
    ) {
      divRef = dayCellRef;
    } else if (
      (currentMonth !== selectedMonth || currentYear !== selectedYear) &&
      index === 0
    ) {
      divRef = dayCellRef;
    }

    return (
      <div ref={divRef}>
        <Popover
          overlayStyle={{ whiteSpace: "pre-line" }}
          placement="top"
          title="Slot Details"
          content={slotPopoverContent}
        >
          <div onClick={() => handleAppointmentsViewClick(date.key, slot.code)}>
            <Badge size="default" count={value.transactionsCount} />
            <Badge
              size="default"
              count={value.carryForwardTransactionsCount}
              style={{ backgroundColor: token.colorWarning }}
            />
            {!value.disabled && value.isAvailable && (
              <Link
                to={`/add-booking?serviceCenterCode=${selectedServiceCenter.code}&date=${date.key}&slotCode=${slot.code}`}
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
                    cursor: "pointer",
                  }}
                />
              </Link>
            )}
          </div>
        </Popover>
      </div>
    );
  }
);

const Bookings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { token } = theme.useToken();
  const dayCellRef = React.useRef(null);
  const dayColRef = React.useRef(null);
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
  const computedMonthFormattedDates = React.useMemo(() => {
    if (
      !selectedServiceCenter ||
      !monthDates.length ||
      !vehicleOperations.length
    )
      return [];

    const operationMinHours = Math.min(
      ...vehicleOperations
        .map((item) => item.timeHours)
        .filter((timeHours) => timeHours !== 0)
    );
    return monthDates.map((date) => {
      const dateKey = `${padTo2Digits(date.getFullYear())}-${padTo2Digits(
        date.getMonth() + 1
      )}-${padTo2Digits(date.getDate())}`;
      const dateValue = date.toLocaleDateString([], {
        month: "short",
        day: "numeric",
      });
      const todayDate = dayjs().format("YYYY-MM-DD");
      const dayName = date.toLocaleDateString("en-us", { weekday: "short" });
      const dayLongName = date.toLocaleDateString("en-us", { weekday: "long" });
      const formattedDateKey = dayjs(dateKey);

      const isServiceCenterOffDay = selectedServiceCenter.holidays?.some(
        (holiday) => holiday.offWeekDay === dayLongName
      );
      const isServiceCenterHoliday = selectedServiceCenter.holidays?.some(
        (holiday) => dayjs(holiday.date).format("YYYY-MM-DD") === dateKey
      );
      const isMasterHoliday = masterHolidays.some(
        (holiday) =>
          formattedDateKey.isSameOrAfter(dayjs(holiday.fromDate), "day") &&
          formattedDateKey.isSameOrBefore(dayjs(holiday.toDate), "day")
      );
      const isSameOrFutureDate =
        dayjs(todayDate).isSameOrBefore(formattedDateKey);

      const availableAdvisors = serviceAdvisors.filter((advisor) => {
        return (
          !staffHolidays.some(
            (holiday) =>
              holiday.userId === advisor.userId && holiday.date === dateKey
          ) &&
          !serviceCenterEmployeesLeaves.some(
            (leave) =>
              advisor.employeeId === leave.employeeId &&
              formattedDateKey.isSameOrAfter(dayjs(leave.fromDate), "day") &&
              formattedDateKey.isSameOrBefore(dayjs(leave.toDate), "day")
          ) &&
          (advisor.toDate
            ? formattedDateKey.isSameOrAfter(dayjs(advisor.fromDate), "day") &&
              formattedDateKey.isSameOrBefore(dayjs(advisor.toDate), "day")
            : formattedDateKey.isSameOrAfter(dayjs(advisor.fromDate), "day"))
        );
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

      const totalAvailableHours = getTechniciansTotalAvailableTime(
        availableTechnicians.length,
        100,
        isRamadanPeriod
      );
      const initialAvailableHours = getTechniciansTotalAvailableTime(
        availableTechnicians.length,
        85,
        isRamadanPeriod
      );
      const allTransactions = dateTransactions.concat(
        carryForwardDateTransactions
      );
      const bookedHours = getTransactionsBookedHoursByDate(allTransactions);
      const remainingHours = totalAvailableHours - bookedHours;

      const dayWorkingTime = selectedServiceCenter.workingTimes?.find(
        (item) => item.dayName.toLowerCase() === dayLongName.toLowerCase()
      );

      return {
        key: dateKey,
        value: dateValue,
        dayName,
        dayLongName,
        transactionsCount: dateTransactions.length,
        carryForwardTransactionsCount: carryForwardDateTransactions.length,
        availableAdvisors,
        availableTechnicians,
        totalAvailableHours,
        remainingHours,
        bookedHours,
        dayWorkingTime,
        isDayInitialHoursPassed:
          initialAvailableHours <= bookedHours + operationMinHours,
        isAvailable: remainingHours >= operationMinHours,
        disabled:
          isMasterHoliday ||
          !isSameOrFutureDate ||
          isServiceCenterOffDay ||
          isServiceCenterHoliday,
        selectedServiceCenter,
        selectedYear,
      };
    });
  }, [
    selectedServiceCenter,
    monthDates,
    vehicleOperations,
    masterHolidays,
    serviceAdvisors,
    bookingTransactions,
    serviceTechnicians,
    staffHolidays,
    serviceCenterEmployeesLeaves,
    ramadanPeriod,
    selectedYear,
  ]);

  React.useEffect(() => {
    setMonthFormatedDates(computedMonthFormattedDates);
  }, [computedMonthFormattedDates]);

  const computedTableData = React.useMemo(() => {
    if (!timeSlots.length || !monthFormatedDates.length) return [];

    return timeSlots.map((slot) => {
      const dataObject = { time: slot.startTime };
      monthFormatedDates.forEach((monthDate) => {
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
        const isInWorkingTime = monthDate.dayWorkingTime
          ? slot.startTime >= monthDate.dayWorkingTime.startTime &&
            slot.endTime <= monthDate.dayWorkingTime.endTime
          : true;

        dataObject[monthDate.key] = {
          date: monthDate.key,
          slot,
          disabled: monthDate.disabled || !isInWorkingTime,
          transactionsCount: slotTransactions.length,
          carryForwardTransactionsCount: slotCarryForwardTransactions.length,
          availableSlots:
            monthDate.availableAdvisors.length - slotTransactions.length,
          isAvailable:
            monthDate.availableAdvisors.length > slotTransactions.length &&
            monthDate.isAvailable,
          isDayInitialHoursPassed: monthDate.isDayInitialHoursPassed,
        };
      });
      return dataObject;
    });
  }, [timeSlots, monthFormatedDates, bookingTransactions]);

  React.useEffect(() => {
    setTableData(computedTableData);
  }, [computedTableData]);

  const tableColumnsMemo = React.useMemo(() => {
    if (!selectedMonth || !selectedYear || !monthFormatedDates.length)
      return [];

    const columns = monthFormatedDates.map((date, index) => ({
      title: () => {
        const currentMonth = dayjs().month() + 1;
        const currentYear = dayjs().year();
        let divRef = null;
        if (
          dayjs().date() - 2 === new Date(date.key).getDate() &&
          currentMonth === selectedMonth &&
          currentYear === selectedYear
        ) {
          divRef = dayColRef;
        } else if (
          (currentMonth !== selectedMonth || currentYear !== selectedYear) &&
          index === 0
        ) {
          divRef = dayColRef;
        }

        return (
          <div ref={divRef} style={{ cursor: "pointer" }}>
            <Popover
              overlayStyle={{ whiteSpace: "pre-line" }}
              placement="top"
              title="Day Details"
              content={
                !date.disabled && (
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <Text>
                      Remaining Hours:{" "}
                      {convertFloatToHoursMinutes(date.remainingHours)}
                    </Text>
                    <Text>
                      Booked Hours:{" "}
                      {convertFloatToHoursMinutes(date.bookedHours)}
                    </Text>
                  </div>
                )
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
      render: (value, row) => {
        let backgroundColor = token.colorSuccessBgHover;
        if (value.disabled) {
          backgroundColor = token.colorBgContainerDisabled;
        } else if (!value.isAvailable) {
          backgroundColor = token.colorErrorBgHover;
        } else if (value.isDayInitialHoursPassed) {
          backgroundColor = token.colorWarningBgHover;
        }

        return {
          props: {
            style: {
              background: backgroundColor,
              cursor: "pointer",
              alignItems: "center",
              border: `1px dotted ${token.colorBorder}`,
              textAlign: "center",
            },
          },
          children: (
            <TableCell
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
              dayCellRef={dayCellRef}
              index={index}
              value={value}
              date={date}
              slot={value.slot}
              token={token}
              selectedServiceCenter={selectedServiceCenter}
              handleAppointmentsViewClick={handleAppointmentsViewClick}
            />
          ),
        };
      },
    }));

    return [
      {
        title: "Slot",
        dataIndex: "time",
        width: 120,
        key: "time",
        fixed: true,
        render: (value) => twenty4HourTo12Hour(value),
      },
      ...columns,
    ];
  }, [
    selectedMonth,
    selectedYear,
    monthFormatedDates,
    token,
    selectedServiceCenter,
  ]);

  React.useEffect(() => {
    setTableColumns(tableColumnsMemo);
  }, [tableColumnsMemo]);

  /**
   * SCROLL TO FIRST AVAILABLE DATE
   */

  React.useEffect(() => {
    console.log("COL Scroll Here!!!", tableColumns, dayColRef, autoRefresh);

    if (tableColumns.length && dayColRef.current && !autoRefresh) {
      dayColRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
        inline: "start",
      });
    }
  }, [tableColumns, autoRefresh]);

  React.useEffect(() => {
    console.log(
      "Cell Scoll Here!!!",
      tableColumns,
      tableData,
      dayCellRef,
      autoRefresh
    );

    if (
      tableColumns.length &&
      tableData.length &&
      dayCellRef.current &&
      !autoRefresh
    ) {
      dayCellRef.current.scrollIntoView({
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
                    size="small"
                    virtual
                    scroll={{ x: "max-content", y: 500 }}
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
          virtual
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
