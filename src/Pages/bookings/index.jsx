import * as React from "react";
import dayjs from "dayjs";
import {
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Popover,
  Row,
  Select,
  Spin,
  Table,
  Typography,
  message,
  theme,
  Modal,
} from "antd";
import moment from "moment/moment";
import { PlusOutlined } from "@ant-design/icons";
import {
  convertFloatToHoursMinutes,
  getAllDaysInMonth,
  getAvailableTechniciansByDate,
  getBookedHoursByDate,
  getDaysInWeek,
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
  getStaffHolidatByMonthAndServiceCenter,
  getVehicleOprationsByMillageAction,
  createNewBooking,
  updateBooking,
  searchCustomersByMobileRegOrVinNumber,
  getCustomerHistory,
  getCustomersByRegNumber,
} from "../../redux/actions";
import { useNavigate } from "react-router-dom";
import types from "../../redux/types";
import { storageConstants } from "../../constants";

const { Title, Text } = Typography;

const BookAppointment = () => {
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

  const { loading: vehicleModelsLoading, list: vehicleModels } = useSelector(
    (state) => state.vehicleModels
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

  const [selectedYear, setSelectedYear] = React.useState(moment().year());
  const [selectedMonth, setSelectedMonth] = React.useState(
    moment().month() + 1
  );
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
  const [availableServiceAdvisorsOnDate, setAvailableServiceAdvisorsOnDate] =
    React.useState([]);
  const [serviceTechnicians, setServiceTechnicians] = React.useState([]);

  const [monthDatesColumns, setMonthDatesColumns] = React.useState([]);
  const [morningSlots, setMorningSlots] = React.useState([]);
  const [afternoonSlots, setAfternoonSlots] = React.useState([]);
  const [tableData, setTableData] = React.useState([]);

  const [customerForm] = Form.useForm();
  const [currentBookingStep, setCurrentBookingStep] = React.useState(0);
  const [customerFormValues, setCustomerFormValues] = React.useState({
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
    statusId: 1,
    remarks: "",
  });

  const [isEditing, setisEditing] = React.useState(false);
  const [selectedVehicleModel, setSelectedVehicleModel] = React.useState(null);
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
    if (localSelectedCenterStr && localSelectedCenter) {
      setSelectedServiceCenter(localSelectedCenter);
    } else {
      if (profile && profile.serviceCenters.length) {
        setSelectedServiceCenter(profile.serviceCenters[0]);
      }
    }
  }, [profile]);

  React.useEffect(() => {
    if (selectedServiceCenter) {
      dispatch(getServiceStaff(navigate, selectedServiceCenter.code));
    }
  }, [dispatch, navigate, selectedServiceCenter]);

  React.useEffect(() => {
    if (serviceCenterStaff.length) {
      const advisors = serviceCenterStaff.filter((item) => item.roleId === 3);
      const technicians = serviceCenterStaff.filter(
        (item) => item.roleId === 4
      );
      setServiceAdvisors(advisors);
      setServiceTechnicians(technicians);
    }
  }, [serviceCenterStaff]);

  React.useEffect(() => {
    if (selectedMonth && selectedYear && selectedServiceCenter) {
      const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
      dispatch(
        getBookingTransactions(navigate, date, selectedServiceCenter.code)
      );
      dispatch(
        getStaffHolidatByMonthAndServiceCenter(
          navigate,
          date,
          selectedServiceCenter.code
        )
      );
    }
  }, [dispatch, navigate, selectedMonth, selectedYear, selectedServiceCenter]);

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
        if (
          moment({ hour: hours, minute: mints }).isSameOrBefore(
            moment({ hour: "12", minute: "00" })
          )
        ) {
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
      !bookingTransactionsLoading
    ) {
      setLoadingMonthsDates(true);
      var operationMinHours = Math.min(
        ...vehicleOperations.map((item) => item.timeHours)
      );
      // const allDatesInMonth = getAllDaysInMonth(selectedMonth, selectedYear);
      const allDatesInMonth = getDaysInWeek(new Date());
      const formatedDatesInMonth = allDatesInMonth.map((date) => {
        const dateKey = `${padTo2Digits(date.getFullYear())}-${padTo2Digits(
          date.getMonth() + 1
        )}-${padTo2Digits(date.getDate())}`;
        const dateValue = date.toLocaleDateString([], {
          month: "short",
          day: "numeric",
        });

        const todayDate = moment().format("YYYY-MM-DD");
        const dayValue = date.getDay();
        const dayName = date.toLocaleDateString("en-us", {
          weekday: "short",
        });
        const isSunday = date.getDay() === 0;
        const isSameOfFutureDate = moment(todayDate).isSameOrBefore(
          moment(dateKey)
        );
        const availableAdvisors = serviceAdvisors.filter((advisor) => {
          return !staffHolidays.find(
            (holiday) =>
              holiday.userId === advisor.userId && holiday.date === dateKey
          );
        });
        const dateTransactions = getTransactionsByDate(
          bookingTransactions,
          dateKey
        );
        const availableTechnicians = getAvailableTechniciansByDate(
          serviceTechnicians,
          dateKey,
          staffHolidays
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
          disabled: isSunday || !isSameOfFutureDate,
        };
      });
      setMonthDates(formatedDatesInMonth);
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
        const currentMonth = moment().month() + 1;
        const currentYear = moment().year();
        let divRef = null;
        if (
          moment().date() - 2 === new Date(date.key).getDate() &&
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
                  <Text
                    style={{
                      color:
                        date.remainingHours < 0
                          ? token.colorError
                          : token.colorTextBase,
                    }}
                  >
                    {/* {`Remaining: ${date.remainingHours}
                  ${date.remainingHours === 1 ? "Hr" : "Hrs"}`} */}
                    {`Remaining: ${convertFloatToHoursMinutes(
                      date.remainingHours
                    )}`}
                  </Text>
                </Popover>
              </div>
            );
          },
          dataIndex: date.key,
          key: date.key,
          // height: 120,
          width: 120,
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
      setSelectedAppointmentOperationIds(selectedOperationIds);
      updateFormValues["vehicleOperationIds"] = selectedOperationIds;
      customerForm.setFieldsValue(updateFormValues);
      showAppointmentBookingModal();
    }
  }, [selectedAppointmentToUpdate, timeSlots, customerForm]);

  /**
   * BOOKING FORM USE_EFFECTS
   */

  React.useEffect(() => {
    if (appointmentBookingModalOpen && selectedDate && selectedServiceCenter) {
      const code = selectedServiceCenter.code;
      const fdate = moment(selectedDate).format("MMM,DD YYYY");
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
      selectedServiceCenter &&
      serviceAdvisors.length
    ) {
      /**
       * SET AVAILABLE SERVICE ADVISIORS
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
              transaction.bookingDate === selectedDate
          )
        );
      });
      setAvailableServiceAdvisorsOnDate(availableAdvisors);
    }
  }, [
    dispatch,
    navigate,
    appointmentBookingModalOpen,
    selectedDate,
    selectedServiceCenter,
    serviceAdvisors,
    staffHolidays,
    bookingTransactions,
  ]);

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
    if (customerForm && customer && vehicleModels.length && searchBy) {
      const vehicleModelCode = customer.vehicleModelCode
        ? Number(customer.vehicleModelCode)
        : "";
      const model = vehicleModels.find((item) => item.id === vehicleModelCode);
      setSelectedVehicleModel(model);
      setkmReading(customer.kmReading);

      customerForm.setFieldsValue({
        customerName: customer.customerName,
        customerMobile: customer.customerMobile,
        vehicleRegNo: customer.vehicleRegNo,
        vinNumber: customer.vinNumber,
        ...(searchBy === "MOBILE_NUMBER" &&
          !customer.customerMobile && {
            customerMobile: customerForm.getFieldValue("customerMobile"),
          }),
        ...(searchBy === "REG_NUMBER" &&
          !customer.vehicleRegNo && {
            vehicleRegNo: customerForm.getFieldValue("vehicleRegNo"),
          }),
        ...(searchBy === "VIN_NUMBER" &&
          !customer.vinNumber && {
            vinNumber: customerForm.getFieldValue("vinNumber"),
          }),
        customerEmail: customer.customerEmail,
        customerWhatsappNumber: customer.customerWhatsappNumber
          ? customer.customerWhatsappNumber
          : customer.customerMobile
          ? customer.customerMobile
          : customerFilledMobile,
        vehicleModel: vehicleModelCode,
        vehicleModelYear: customer.vehicleModelYear,
        KmReading: customer.kmReading,
        // vinNumber: customer.vinNumber,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerForm, searchBy, customer, vehicleModels]);

  React.useEffect(() => {
    if (selectedDate && serviceTechnicians.length) {
      const dateTransactions = getTransactionsByDate(
        bookingTransactions,
        selectedDate
      );
      const availableTechnicians = getAvailableTechniciansByDate(
        serviceTechnicians,
        selectedDate,
        staffHolidays
      );
      const techniciansAvailableTime = getTechniciansTotalAvailableTime(
        availableTechnicians.length
      );
      const dateBookedHours = getBookedHoursByDate(dateTransactions);
      const rHours = techniciansAvailableTime - dateBookedHours;
      setRemainingHours(rHours);
      setInitialDateRemainingHours(rHours);
    }
  }, [selectedDate, staffHolidays, serviceTechnicians, bookingTransactions]);

  React.useEffect(() => {
    if (!isEditing) {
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
        customerForm.setFieldsValue({
          vehicleOperationIds: searchedVehicleOperationIds,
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
        customerForm.setFieldsValue({
          vehicleOperationIds: [],
        });
      }
    }
  }, [
    customerForm,
    isEditing,
    selectedVehicleModel,
    kmReading,
    vehicleOperationsByMillage,
    initialDateRemainingHours,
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
    setCurrentBookingStep(0);
    setisEditing(false);
    setAppointmentBookingModalOpen(false);
  };

  const handleAppointmentBookingCancel = () => {
    setCurrentBookingStep(0);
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
    }
  };

  const handleOperationValuesDeSelect = (value) => {
    if (value) {
      const operation = vehicleOperations.find((item) => item.id === value);
      const operationHours = operation ? operation.timeHours : 0;
      setRemainingHours((prev) => prev + operationHours);
    }
  };

  const searchByMobileNumber = (value) => {
    setSearchBy("MOBILE_NUMBER");
    if (
      customerForm.getFieldError("customerMobile")?.length === 0 &&
      value !== ""
    ) {
      dispatch(searchCustomersByMobileRegOrVinNumber(navigate, value));
      dispatch(getCustomerHistory(navigate, value));
    }
  };

  const searchByVinNumber = (value) => {
    setSearchBy("VIN_NUMBER");
    if (customerForm.getFieldError("vinNumber")?.length === 0 && value !== "") {
      dispatch(
        searchCustomersByMobileRegOrVinNumber(navigate, null, null, value)
      );
      dispatch(getCustomerHistory(navigate, null, null, value));
    }
  };

  const searchByRegisterationNumber = (value) => {
    setSearchBy("REG_NUMBER");
    if (
      customerForm.getFieldError("vehicleRegNo")?.length === 0 &&
      value !== ""
    ) {
      dispatch(searchCustomersByMobileRegOrVinNumber(navigate, null, value));
      dispatch(getCustomerHistory(navigate, null, value));
    }
  };
  const searchCustomersByRegNumber = (value) => {
    setSearchBy("REG_NUMBER");
    if (
      customerForm.getFieldError("vehicleRegNo")?.length === 0 &&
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
    const fdate = moment(date).format("MMM,DD YYYY");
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
      ...customerFormValues,
      date: moment(selectedDate).format("MMM,DD YYYY"),
      location: selectedServiceCenter.code,
      timeSlot: selectedTimeSlot.code,
      vehicleModel: customerFormValues.vehicleModel.toString(),
      vehicleModelYear: customerFormValues.vehicleModelYear.toString(),
      serviceAdvisorId: customerFormValues.serviceAdvisor
        ? customerFormValues.serviceAdvisor.toString()
        : null,
    };
    if (!isEditing) {
      await dispatch(createNewBooking(navigate, requestData));
    } else {
      requestData["isEditing"] = true;
      requestData["id"] = selectedAppointmentToUpdate.id;

      let operationsIdsToAdd = [];
      let operationsIdsToDelete = [];

      if (customerFormValues.vehicleOperationIds.length) {
        customerFormValues.vehicleOperationIds.forEach((id) => {
          if (!selectedAppointmentOperationIds.includes(id)) {
            operationsIdsToAdd.push(id);
          }
        });
      }

      if (customerFormValues.vehicleOperationIds.length) {
        selectedAppointmentOperationIds.forEach((id) => {
          if (!customerFormValues.vehicleOperationIds.includes(id)) {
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
    if (currentBookingStep === 0) {
      if (!selectedDate) {
        message.error("Please select date!");
        return;
      }
      if (!selectedTimeSlot) {
        message.error("Please select Time Slot!");
        return;
      }
      setCurrentBookingStep(currentBookingStep + 1);
    } else if (currentBookingStep === 1) {
      const validated = await isCustomFormValidated();
      if (validated) {
        const values = customerForm.getFieldsValue();
        setCustomerFormValues((prevState) => ({
          ...prevState,
          ...values,
        }));
        setCurrentBookingStep(currentBookingStep + 1);
      }
    }
  };
  const handleStepPrev = () => {
    setCurrentBookingStep(currentBookingStep - 1);
  };

  const isCustomFormValidated = React.useCallback(async () => {
    try {
      await customerForm.validateFields();
      console.log("validated");
      return true;
    } catch (errors) {
      console.log("Not validated: ", errors);
      return false;
    }
  }, [customerForm]);

  const resetBookingModalAndForm = () => {
    setSelectedDate(null);
    setSelectedTimeSlot(null);
    setSelectedAppointmentToUpdate(null);
    setSelectedVehicleModel(null);
    setWhatsappChanged(false);
    setFilteredCustomersByRegNumber([]);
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
    setCurrentBookingStep(0);
    customerForm.resetFields();
    handleAppointmentBookingModalOk();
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
            {/* <Row justify="center">
              <Col span={6}>
                <Select
                  style={{ width: "100%" }}
                  // defaultValue={selectedServiceCenter.code}
                  onChange={(value) => {
                    // const selected = profile.serviceCenters.find(
                    //   (item) => item.code === value
                    // );
                    // setSelectedServiceCenter(selected);
                  }}
                  options={serviceAdvisors.map((serviceAdvisor) => {
                    return {
                      value: serviceAdvisor.userId,
                      label: serviceAdvisor.userName,
                    };
                  })}
                />
              </Col>
            </Row> */}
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
                      // disabledDate={(current) => {
                      //   let customDate = moment().format(dateMonthFormat);
                      //   return (
                      //     current && current < moment(customDate, dateMonthFormat)
                      //   );
                      // }}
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
                    setSelectedDate(moment().format("YYYY-MM-DD"));
                    showAppointmentBookingModal();
                  }}
                >
                  Add Booking
                </Button>
              </Col>
            </Row>

            <Row>
              <Col span={24}>
                <Table
                  columns={monthDatesColumns}
                  dataSource={tableData}
                  bordered
                  rowKey="id"
                  size="middle"
                  // scroll={{
                  //   x: 3000,
                  // }}
                  scroll={{ x: "fit-content" }}
                  // components={{
                  //   body: {
                  //     cell: CustomTableCell,
                  //   },
                  // }}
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
                      loadingMonthsDates ||
                      serviceCenterStaffLoading,
                  }}
                  pagination={false}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      <AppointmentBookingModal
        open={appointmentBookingModalOpen}
        onOk={handleAppointmentBookingModalOk}
        onCancel={handleAppointmentBookingCancel}
        morningSlots={morningSlots}
        afternoonSlots={afternoonSlots}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        selectedSlot={selectedTimeSlot}
        setSelectedSlot={setSelectedTimeSlot}
        selectedServiceCenter={selectedServiceCenter}
        availableSlotsLoading={availableSlotsLoading}
        availableSlots={availableSlots}
        vehicleModelsLoading={vehicleModelsLoading}
        vehicleModels={vehicleModels}
        serviceAdvisors={serviceAdvisors}
        availableServiceAdvisors={availableServiceAdvisorsOnDate}
        createBookingLoading={createBookingLoading}
        updateBookingLoading={updateBookingLoading}
        form={customerForm}
        currentStep={currentBookingStep}
        formValues={customerFormValues}
        isEditing={isEditing}
        selectedAppointment={selectedAppointmentToUpdate}
        bookingStatusesLoading={bookingStatusesLoading}
        bookingStatuses={bookingStatuses}
        vehicleOperationsLoading={vehicleOperationsLoading}
        vehicleOperations={vehicleOperations}
        customerLoading={customerLoading}
        customer={customer}
        customersByRegNumberLoading={customersByRegNumberLoading}
        customersByRegNumber={customersByRegNumber}
        filteredCustomersByRegNumber={filteredCustomersByRegNumber}
        customerHistoryLoading={customerHistoryLoading}
        customerHistory={customerHistory}
        selectedVehicleModel={selectedVehicleModel}
        setSelectedVehicleModel={setSelectedVehicleModel}
        selectedBookingStatus={selectedBookingStatus}
        setSelectedBookingStatus={setSelectedBookingStatus}
        remainingHours={remainingHours}
        whatsappChanged={whatsappChanged}
        setWhatsappChanged={setWhatsappChanged}
        kmReading={kmReading}
        setkmReading={setkmReading}
        customerFilledMobile={customerFilledMobile}
        setCustomerFilledMobile={setCustomerFilledMobile}
        handleOperationValuesSelect={handleOperationValuesSelect}
        handleOperationValuesDeSelect={handleOperationValuesDeSelect}
        searchByMobileNumber={searchByMobileNumber}
        searchByVinNumber={searchByVinNumber}
        searchByRegisterationNumber={searchByRegisterationNumber}
        searchCustomersByRegNumber={searchCustomersByRegNumber}
        handleSlotClick={handleSlotClick}
        fetchAvailableSlot={fetchAvailableSlot}
        onVehicleRegNumberTagClick={onVehicleRegNumberTagClick}
        handleStepNext={handleStepNext}
        handleStepPrev={handleStepPrev}
        submitCustomerForm={submitCustomerForm}
        resetBookingModalAndForm={resetBookingModalAndForm}
        regNumberCustomersModalOpen={regNumberCustomersModalOpen}
        setRegNumberCustomersModalOpen={setRegNumberCustomersModalOpen}
      />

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
      />

      <AppointmentsSearchModal
        open={searchModalOpen}
        onOk={handleSearchModalOk}
        onCancel={handleSearchCancel}
        selectedAppointment={selectedAppointmentToUpdate}
        setSelectedAppointment={setSelectedAppointmentToUpdate}
      />

      <Modal
        title="Customers By Registeration Number"
        open={regNumberCustomersModalOpen}
        onOk={() => setRegNumberCustomersModalOpen(false)}
        onCancel={() => setRegNumberCustomersModalOpen(false)}
      >
        <Table
          size="small"
          dataSource={filteredCustomersByRegNumber}
          columns={regNumberCustomersModalTableColumns}
          pagination={false}
        />
        ;
      </Modal>
    </>
  );
};

export default BookAppointment;
