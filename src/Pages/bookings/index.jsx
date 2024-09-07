import * as React from "react";
import dayjs from "dayjs";
import {
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  Popover,
  Row,
  Select,
  Spin,
  Table,
  Typography,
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
import { AppointmentsModal, AppointmentsSearchModal } from "../../components";
import { useDispatch, useSelector } from "react-redux";
import {
  getSlotsFetch,
  getBookingTransactions,
  getServiceStaff,
  getBookingStatusesFetch,
  getVehicleOprationsAction,
  getMasterHolidaysByMonth,
  serviceCenterEmployeeLeavesByMonth,
  getStaffHolidaysByServiceCenter,
} from "../../redux/actions";
import { useNavigate } from "react-router-dom";
import { storageConstants } from "../../constants";

var isSameOrBefore = require("dayjs/plugin/isSameOrBefore");
var isSameOrAfter = require("dayjs/plugin/isSameOrAfter");

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

const { Title, Text } = Typography;

const Bookings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { token } = theme.useToken();
  const dayRef = React.useRef(null);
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
    updateLoading: updateBookingLoading,
    updateSuccess: updateBookingSuccess,
    byMonthAndServiceCenter: byMonthAndServiceCenterBookings,
  } = useSelector((state) => state.bookingTransactions);

  const { loading: bookingTransactionsLoading, list: bookingTransactions } =
    byMonthAndServiceCenterBookings;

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

  const [selectedAppointmentToUpdate, setSelectedAppointmentToUpdate] =
    React.useState(null);

  const [serviceAdvisors, setServiceAdvisors] = React.useState([]);
  const [serviceTechnicians, setServiceTechnicians] = React.useState([]);

  const [serviceCenterEmployeeIds, setServiceCenterEmployeeIds] =
    React.useState([]);

  React.useEffect(() => {
    dispatch(getSlotsFetch(navigate));
    dispatch(getBookingStatusesFetch(navigate));
    dispatch(getVehicleOprationsAction(navigate));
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
      dispatch(serviceCenterEmployeeLeavesByMonth(navigate, obj));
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
      console.log("allDatesInMonth: ", allDatesInMonth);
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
        ...vehicleOperations.map((item) => item.timeHours)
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
  ]);

  /**
   * SET TABLE COLUMNS
   */
  React.useEffect(() => {
    if (selectedMonth && selectedYear && monthFormatedDates.length) {
      renderColumnsCallback(selectedMonth, selectedYear, monthFormatedDates);

      // console.log("CALL HERE!!!");
      // const columns = monthFormatedDates.map((date, index) => {
      //   const currentMonth = dayjs().month() + 1;
      //   const currentYear = dayjs().year();
      //   let divRef = null;
      //   if (
      //     dayjs().date() - 2 === new Date(date.key).getDate() &&
      //     currentMonth === selectedMonth &&
      //     currentYear === selectedYear
      //   ) {
      //     divRef = dayRef;
      //   } else if (
      //     (currentMonth !== selectedMonth || currentYear !== selectedYear) &&
      //     index === 0
      //   ) {
      //     divRef = dayRef;
      //   }
      //   return {
      //     title: () => {
      //       return (
      //         <div ref={divRef} style={{ cursor: "pointer" }}>
      //           <Popover
      //             overlayStyle={{ whiteSpace: "pre-line" }}
      //             placement="top"
      //             title="Day Details"
      //             content={
      //               <>
      //                 <div
      //                   style={{
      //                     display: "flex",
      //                     flexDirection: "column",
      //                   }}
      //                 >
      //                   {!date.disabled && (
      //                     <Text>
      //                       Remaining Hours:{" "}
      //                       {`${convertFloatToHoursMinutes(
      //                         date.remainingHours
      //                       )}`}
      //                     </Text>
      //                   )}
      //                   <Text>
      //                     Booked Hours:{" "}
      //                     {`${convertFloatToHoursMinutes(date.bookedHours)}`}
      //                   </Text>
      //                 </div>
      //               </>
      //             }
      //           >
      //             <Text>{`${date.value} (${date.dayName}) `}</Text>
      //             <br />
      //             <Text
      //               style={{
      //                 color:
      //                   date.remainingHours < 0
      //                     ? token.colorError
      //                     : token.colorTextBase,
      //               }}
      //             >
      //               {`Remaining: ${convertFloatToHoursMinutes(
      //                 date.remainingHours
      //               )}`}
      //             </Text>
      //             <br />
      //             <Text>{`Booked: ${date.transactionsCount}`}</Text>
      //           </Popover>
      //         </div>
      //       );
      //     },
      //     dataIndex: date.key,
      //     key: date.key,
      //     // height: 120,
      //     width: 130,
      //     render: (value, row, index) => {
      //       const slotPopoverContent = (
      //         <div style={{ display: "flex", flexDirection: "column" }}>
      //           <Text>Date: {`${date.value}, ${selectedYear}`}</Text>
      //           <Text>Time: {twenty4HourTo12Hour(row.time)}</Text>
      //           <Text>Booked: {value.transactionsCount}</Text>
      //           {!value.disabled && value.isAvailable && (
      //             <Text>Available: {value.availableSlots}</Text>
      //           )}
      //         </div>
      //       );

      //       let backgroundColor = token.colorSuccessBgHover;
      //       if (value.disabled) {
      //         backgroundColor = token.colorBgContainerDisabled;
      //       } else {
      //         if (!value.isAvailable) {
      //           backgroundColor = token.colorErrorBgHover;
      //         } else {
      //           backgroundColor = token.colorSuccessBgHover;
      //         }
      //       }

      //       return {
      //         data: row,
      //         props: {
      //           style: {
      //             background: backgroundColor,
      //             cursor: "pointer",
      //             alignItems: "center",
      //             border: `1px dotted ${token.colorBorder}`,
      //             // width: "120px",
      //           },
      //         },
      //         children: (
      //           <Popover
      //             overlayStyle={{ whiteSpace: "pre-line" }}
      //             placement="top"
      //             title="Slot Details"
      //             content={slotPopoverContent}
      //           >
      //             <>
      //               <div
      //                 style={{ textAlign: "center" }}
      //                 onClick={() => {
      //                   const clickedDate = date.key;
      //                   const slotCode = value.slot.code;
      //                   handleAppointmentsViewClick(clickedDate, slotCode);
      //                 }}
      //               >
      //                 <Badge
      //                   size="default"
      //                   count={value.transactionsCount}
      //                 ></Badge>
      //               </div>
      //               {!value.disabled && value.isAvailable && (
      //                 <PlusOutlined
      //                   style={{
      //                     fontSize: "12px",
      //                     color: token.colorIcon,
      //                     position: "absolute",
      //                     bottom: 0,
      //                     right: 0,
      //                     padding: "8px",

      //                     cursor:
      //                       !value.disabled && value.isAvailable
      //                         ? "pointer"
      //                         : "not-allowed",
      //                   }}
      //                   onClick={() => {
      //                     // setSelectedDate(date.key);
      //                     // setSelectedTimeSlot(value.slot);
      //                     // dispatch(setScreenLoader(true));
      //                     // console.log(selectedDate, selectedTimeSlot);
      //                   }}
      //                 />
      //               )}
      //             </>
      //           </Popover>
      //         ),
      //       };
      //     },
      //   };
      // });
      // const slotColumn = {
      //   title: "Slot",
      //   dataIndex: "time",
      //   width: 120,
      //   key: "time",
      //   fixed: true,
      //   render: (value, row, index) => {
      //     return twenty4HourTo12Hour(value);
      //   },
      // };
      // setTableColumns([slotColumn, ...columns]);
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
  }, [timeSlots, monthFormatedDates, bookingTransactions]);

  const renderColumnsCallback = React.useCallback(() => {
    if (selectedMonth && selectedYear && monthFormatedDates.length) {
      console.log("SET COLUMNS DATA!!!");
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
                          // setSelectedDate(date.key);
                          // setSelectedTimeSlot(value.slot);
                          // dispatch(setScreenLoader(true));
                          // console.log(selectedDate, selectedTimeSlot);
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
      setTableColumns([slotColumn, ...columns]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, selectedYear, monthFormatedDates]);

  /**
   * SCROLL TO FIRST AVAILABLE DATE
   */

  React.useEffect(() => {
    if (tableColumns.length && dayRef.current) {
      dayRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
        inline: "start",
      });
    }
  }, [tableColumns]);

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

  const onCarryForwardClick = (booking) => {
    // setIsCarryForward(true);
    // const firstAvailable = monthFormatedDates.find((item) => !item.disabled);
    // if (firstAvailable) {
    // setSelectedDate(firstAvailable.key);
    // const formatDate = moment(firstAvailable.key).format("YYYY-MM-DD");
    // fetchAvailableSlot(formatDate, selectedServiceCenter.code);
    // } else {
    // setSelectedDate(dayjs().format("YYYY-MM-DD"));
    // }
    // searchByMobileNumber(booking.customerMobile);
    // handleAppointmentsModalOk();
    // const extraOperation = vehicleOperations.find((item) => item.id === 13);
    // if (extraOperation) {
    // setShowExtraHoursField(true);
    // customerForm.setFieldsValue({
    //   vehicleOperationIds: [extraOperation.id],
    // });
    // setSelectedVehicleOperations((prevArray) => [
    //   ...prevArray,
    //   extraOperation,
    // ]);
    // }
    // const bookingStatus = bookingStatuses.find((item) => item.id === 3);
    // if (bookingStatus) {
    //   // setSelectedBookingStatus(bookingStatus);
    //   customerForm.setFieldsValue({
    //     statusId: 3,
    //   });
    // }
  };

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
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => {
                    // setSelectedDate(dayjs().format("YYYY-MM-DD"));
                  }}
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
                  rowKey="id"
                  size="middle"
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
                      masterHolidaysLoading,
                  }}
                  pagination={false}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      <AppointmentsModal
        open={appointmentsModalOpen}
        onOk={handleAppointmentsModalOk}
        onCancel={handleAppointmentsCancel}
        appointments={selectedDateSlotAppointments}
        setAppointments={setSelectedDateSlotAppointments}
        selectedAppointment={selectedAppointmentToUpdate}
        setSelectedAppointment={setSelectedAppointmentToUpdate}
        bookingStatusesLoading={bookingStatusesLoading}
        bookingStatuses={bookingStatuses}
        updateBookingLoading={updateBookingLoading}
        updateBookingSuccess={updateBookingSuccess}
        onCarryForwardClick={onCarryForwardClick}
      />

      <AppointmentsSearchModal
        open={searchModalOpen}
        onOk={handleSearchModalOk}
        onCancel={handleSearchCancel}
        selectedAppointment={selectedAppointmentToUpdate}
        setSelectedAppointment={setSelectedAppointmentToUpdate}
      />
    </>
  );
};

export default Bookings;
