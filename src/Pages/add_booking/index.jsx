import * as React from "react";

import dayjs from "dayjs";
import {
  Button,
  Card,
  Checkbox,
  Col,
  Descriptions,
  Divider,
  Form,
  Input,
  InputNumber,
  List,
  Modal,
  Result,
  Row,
  Select,
  Skeleton,
  Steps,
  Table,
  Tag,
  Typography,
  message,
  theme,
} from "antd";
import moment from "moment/moment";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import {
  convertFloatToHoursMinutes,
  getAvailableTechniciansByDate,
  getTechniciansTotalAvailableTime,
  getTransactionsBookedHoursByDate,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";

/**
 * STATIC DATA IMPORTS
 */
import { useDispatch, useSelector } from "react-redux";
import {
  getSlotsFetch,
  getServiceStaff,
  getVehicleModelsFetch,
  getAvailableSlotsFetch,
  getBookingStatusesFetch,
  getVehicleOprationsAction,
  getVehicleOprationsByMillageAction,
  createNewBooking,
  searchCustomersByMobileRegOrVinNumber,
  getCustomerHistory,
  getCustomersByRegNumber,
  getMasterHolidaysByMonth,
  getServiceCenterEmployeeLeaves,
  getStaffHolidaysByServiceCenter,
  getBookingTransactionsByDateAndServiceCenter,
  getBookingTransactionsDetails,
  getRamadanPeriod,
} from "../../redux/actions";
import { useLocation, useNavigate } from "react-router-dom";
import types from "../../redux/types";
import ReactDatePicker, { CalendarContainer } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "../../assets/styles/datepicker.css";
import { PageLoader } from "../../components";
import { rolesConstants } from "../../constants";
import appConfig from "../../appConfig";

var isSameOrBefore = require("dayjs/plugin/isSameOrBefore");
var isSameOrAfter = require("dayjs/plugin/isSameOrAfter");
var isBetween = require("dayjs/plugin/isBetween");

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);
dayjs.extend(isBetween);

const appCode = process.env.REACT_APP_CODE;
const { showSendSMS } = appConfig[appCode] || {};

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
  statusCode: "APPOINTMENT_BOOKED",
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
  {
    title: "Appointment Booked",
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

const AddBooking = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { token } = theme.useToken();
  const [bookingForm] = Form.useForm();

  const location = useLocation();
  const search = location.search;
  const urlParams = new URLSearchParams(search);
  const urlServiceCenterCode = urlParams.get("serviceCenterCode");
  const urlDate = urlParams.get("date");
  const urlSlotCode = urlParams.get("slotCode");
  const carryForwardId = urlParams.get("carryForward");

  const { loading: profileLoading, data: profile } = useSelector(
    (state) => state.profile
  );
  const { loading: timeSlotsLoading, list: timeSlots } = useSelector(
    (state) => state.timeSlots
  );
  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);

  const { loading: ramadanPeriodLoading, data: ramadanPeriod } = useSelector(
    (state) => state.ramadanPeriod
  );

  const {
    // loading: bookingTransactionsLoading,
    // list: bookingTransactions,
    addLoading: createBookingLoading,
    addSuccess: createBookingSuccess,
    updateLoading: updateBookingLoading,
    detail: appointmentDetailObj,
    byDateAndServiceCenter: byDateAndServiceCenterBookings,
  } = useSelector((state) => state.bookingTransactions);

  const { loading: appointmentDetailLoading, data: appointmentDetail } =
    appointmentDetailObj;

  const { loading: bookingTransactionsLoading, list: bookingTransactions } =
    byDateAndServiceCenterBookings;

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

  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);
  const [selectedDate, setSelectedDate] = React.useState(
    urlDate ? urlDate : dayjs().format("YYYY-MM-DD")
  );
  const [selectedTimeSlot, setSelectedTimeSlot] = React.useState(null);

  const [serviceAdvisors, setServiceAdvisors] = React.useState([]);
  const [availableServiceAdvisors, setAvailableServiceAdvisors] =
    React.useState([]);
  const [serviceTechnicians, setServiceTechnicians] = React.useState([]);

  const [morningSlots, setMorningSlots] = React.useState([]);
  const [afternoonSlots, setAfternoonSlots] = React.useState([]);

  const [currentStep, setCurrentStep] = React.useState(0);
  const [bookingFormValues, setBookingFormValues] =
    React.useState(formInitialState);

  //   const [isEditing, setisEditing] = React.useState(false);
  const [selectedVehicleModel, setSelectedVehicleModel] = React.useState(null);
  const [selectedVehicleOperations, setSelectedVehicleOperations] =
    React.useState([]);
  const [showExtraHoursField, setShowExtraHoursField] = React.useState(false);
  const [selectedBookingStatus, setSelectedBookingStatus] =
    React.useState(null);

  const [extraHoursInput, setExtraHoursInput] = React.useState(0);
  const [selectedHours, setSelectedHours] = React.useState(0);
  const [initialDateAvailableHours, setInitialDateAvailableHours] =
    React.useState(0);
  const [searchBy, setSearchBy] = React.useState("");
  const [whatsappChanged, setWhatsappChanged] = React.useState(false);
  const [kmReading, setkmReading] = React.useState("");
  const [filteredCustomersByRegNumber, setFilteredCustomersByRegNumber] =
    React.useState([]);

  const [regNumberCustomersModalOpen, setRegNumberCustomersModalOpen] =
    React.useState(false);
  const [serviceCenterEmployeeIds, setServiceCenterEmployeeIds] =
    React.useState([]);
  // const [isCarryForward, setIsCarryForward] = React.useState(false);
  const [selectedServiceAdvisor, setSelectedServiceAdvisor] =
    React.useState(null);
  const [sendSmsToCustomer, setSendSmsToCustomer] = React.useState(false);

  React.useEffect(() => {
    dispatch(getSlotsFetch(navigate));
    dispatch(getBookingStatusesFetch(navigate));
    dispatch(getVehicleModelsFetch(navigate));
    dispatch(getVehicleOprationsAction(navigate));
    dispatch(getVehicleOprationsByMillageAction(navigate));

    const currentYear = dayjs().year();
    dispatch(getRamadanPeriod(navigate, currentYear));
  }, [dispatch, navigate]);

  /**
   * SELECT FIRST SERVICE CENTER FROM PROFILE
   */
  React.useEffect(() => {
    if (profile && profile.serviceCenters.length) {
      let urlServiceCenter = null;
      if (urlServiceCenterCode) {
        const profileServiceCenters = profile.serviceCenters;
        urlServiceCenter = profileServiceCenters.find(
          (item) => item.code === urlServiceCenterCode
        );
      }
      setSelectedServiceCenter(
        urlServiceCenter ? urlServiceCenter : profile.serviceCenters[0]
      );
    }
  }, [profile, urlServiceCenterCode]);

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
    if (selectedDate && selectedServiceCenter) {
      const formatedDate = dayjs(selectedDate).format("DD-MM-YYYY");
      dispatch(
        getBookingTransactionsByDateAndServiceCenter(
          navigate,
          formatedDate,
          selectedServiceCenter.code
        )
      );

      const code = selectedServiceCenter.code;
      const fdate = dayjs(selectedDate).format("MMM,DD YYYY");
      dispatch(getAvailableSlotsFetch(navigate, fdate, code));
      dispatch(
        getStaffHolidaysByServiceCenter(
          navigate,
          formatedDate,
          selectedServiceCenter.code,
          "date"
        )
      );
      dispatch(getMasterHolidaysByMonth(navigate, formatedDate));
    }
  }, [dispatch, navigate, selectedDate, selectedServiceCenter]);

  /**
   * GET EMPLOEE LEAVES BY MONTH AND SERVICE CENTER EMPLOYEES(IDs)
   */
  React.useEffect(() => {
    if (selectedDate && serviceCenterEmployeeIds.length) {
      const formatedDate = dayjs(selectedDate).format("DD-MM-YYYY");
      const obj = {
        date: formatedDate,
        employeeIds: serviceCenterEmployeeIds,
      };
      dispatch(getServiceCenterEmployeeLeaves(navigate, obj, "date"));
    }
  }, [dispatch, navigate, serviceCenterEmployeeIds, selectedDate]);

  /**
   * SET MORNING AND AFTERNOON SLOTS
   */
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

  /**
   * SET AVAILABLE ADVISORS
   */
  React.useEffect(() => {
    if (
      selectedDate &&
      selectedTimeSlot &&
      selectedServiceCenter &&
      serviceAdvisors.length
    ) {
      /**
       * SET AVAILABLE SERVICE ADVISIORS ON DATE AND TIME SLOT
       */
      const formattedDateKey = dayjs(selectedDate);
      let availableAdvisors = serviceAdvisors.filter((advisor) => {
        return (
          !staffHolidays.find(
            (holiday) =>
              holiday.userId === advisor.userId && holiday.date === selectedDate
          ) &&
          !bookingTransactions.find(
            (transaction) =>
              Number(transaction.serviceAdvisorId) === advisor.userId &&
              transaction.slotCode === selectedTimeSlot.code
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

      setAvailableServiceAdvisors(availableAdvisors);
    }
  }, [
    dispatch,
    navigate,
    selectedDate,
    selectedTimeSlot,
    selectedServiceCenter,
    serviceAdvisors,
    staffHolidays,
    bookingTransactions,
    serviceCenterEmployeesLeaves,
  ]);

  /**
   * SHOW EXTRA HOURS FIELD
   */
  React.useEffect(() => {
    const extraOperation = selectedVehicleOperations.find(
      (item) => item.timeHours === 0
    );
    if (extraOperation) {
      setShowExtraHoursField(true);
    } else {
      setShowExtraHoursField(false);
      bookingForm.setFieldsValue({
        extraServiceHours: "",
      });
    }
  }, [bookingForm, selectedVehicleOperations]);

  /**
   * SET FIRST BOOKING STATUS
   */
  React.useEffect(() => {
    if (bookingStatuses.length) {
      setSelectedBookingStatus(bookingStatuses[0]);
    }
  }, [bookingStatuses]);

  React.useEffect(() => {
    if (createBookingSuccess) {
      setCurrentStep(3);
    }
  }, [createBookingSuccess]);

  /**
   * SET DATA AFTER SEARCH
   */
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
  }, [bookingForm, searchBy, customer, vehicleModels]);

  /**
   * SET DAY REMAINING HOURS
   */
  React.useEffect(() => {
    if (selectedDate) {
      if (serviceTechnicians.length) {
        const availableTechnicians = getAvailableTechniciansByDate(
          serviceTechnicians,
          selectedDate,
          staffHolidays,
          serviceCenterEmployeesLeaves
        );

        const formattedDate = dayjs(selectedDate);
        const isRamadanPeriod = ramadanPeriod
          ? formattedDate.isBetween(
              dayjs(ramadanPeriod.fromDate),
              dayjs(ramadanPeriod.toDate),
              null,
              "[]"
            )
          : false;

        const techniciansAvailableTime = getTechniciansTotalAvailableTime(
          availableTechnicians.length,
          100,
          isRamadanPeriod
        );
        // const simpleBookingTransaction = bookingTransactions.filter(
        //   (item) => !item.carryForwardBookingId
        // );
        const dateBookedHours =
          getTransactionsBookedHoursByDate(bookingTransactions);
        const rHours = techniciansAvailableTime - dateBookedHours;
        setInitialDateAvailableHours(rHours);
      } else {
        setInitialDateAvailableHours(0);
      }
    }
  }, [
    selectedDate,
    bookingTransactions,
    serviceTechnicians,
    staffHolidays,
    serviceCenterEmployeesLeaves,
    ramadanPeriod,
  ]);

  React.useEffect(() => {
    if (!carryForwardId) {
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
        // const searchedHours = searchedVehicleOperations.reduce(
        //   (accumulator, operation) => {
        //     return accumulator + Number(operation.operationHours);
        //   },
        //   0
        // );
        // setRemainingHours((prev) => prev - searchedHours);
        bookingForm.setFieldsValue({
          vehicleOperationIds: searchedVehicleOperationIds,
          extraServiceHours: "",
        });
        // RESET PREVIOUS EXTRA HOURS AND SELETED OPERATIONS
        setExtraHoursInput(0);
        setShowExtraHoursField(false);
        bookingForm.setFieldsValue({
          extraServiceHours: "",
        });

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
        return () => {};
      } else {
        bookingForm.setFieldsValue({
          vehicleOperationIds: [],
          extraServiceHours: "",
        });
        // RESET PREVIOUS EXTRA HOURS AND SELETED OPERATIONS
        setShowExtraHoursField(false);
        setSelectedVehicleOperations([]);
      }
    }
  }, [
    bookingForm,
    selectedVehicleModel,
    kmReading,
    vehicleOperationsByMillage,
    vehicleOperations,
    carryForwardId,
  ]);

  React.useEffect(() => {
    if (selectedVehicleOperations.length) {
      const extraServiceHours = extraHoursInput ? Number(extraHoursInput) : 0;
      var serviceHours = selectedVehicleOperations.reduce(function (acc, item) {
        return item.timeHours === 0
          ? acc + extraServiceHours
          : acc + item.timeHours;
      }, 0);
      setSelectedHours(serviceHours);
    } else {
      setSelectedHours(0);
    }
  }, [
    selectedVehicleOperations,
    initialDateAvailableHours,
    selectedDate,
    bookingTransactions,
    serviceTechnicians,
    staffHolidays,
    serviceCenterEmployeesLeaves,
    bookingForm,
    extraHoursInput,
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
   * SET SLOT FROM URL PRAMS
   */
  React.useEffect(() => {
    if (urlSlotCode && availableSlots.length) {
      const urlSlot = availableSlots.find((item) => item.code === urlSlotCode);
      setSelectedTimeSlot(urlSlot);
    }
  }, [urlSlotCode, availableSlots]);

  /**
   * INCASE OF CARRY FORWARD/SELECT
   * FIRST AVAILABLE SLOT AND MOVE TO NEXT STEP
   */

  React.useEffect(() => {
    if (carryForwardId) {
      dispatch(getBookingTransactionsDetails(navigate, carryForwardId));
    }
  }, [carryForwardId, dispatch, navigate]);

  React.useEffect(() => {
    if (carryForwardId && appointmentDetail) {
      searchByMobileNumber(appointmentDetail.customerMobile);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carryForwardId, appointmentDetail]);

  React.useEffect(() => {
    if (carryForwardId && availableSlots.length) {
      setSelectedTimeSlot(availableSlots[0]);
      setCurrentStep(0);
    }
  }, [carryForwardId, availableSlots]);

  React.useEffect(() => {
    if (carryForwardId && vehicleOperations.length) {
      const extraOperation = vehicleOperations.find(
        (item) => item.timeHours === 0
      );
      if (extraOperation) {
        setShowExtraHoursField(true);
        bookingForm.setFieldsValue({
          vehicleOperationIds: [extraOperation.id],
        });
        setSelectedVehicleOperations([extraOperation]);
      }
    }
  }, [carryForwardId, vehicleOperations, bookingForm]);

  React.useEffect(() => {
    if (carryForwardId && bookingStatuses.length) {
      const bookingStatus = bookingStatuses.find((item) => item.id === 3);
      if (bookingStatus) {
        setSelectedBookingStatus(bookingStatus);
        bookingForm.setFieldsValue({
          statusCode: "WORK_IN_PROGRESS",
        });
      }
    }
  }, [carryForwardId, bookingStatuses, bookingForm]);

  const handleOperationValuesSelect = (value) => {
    if (value) {
      const operation = vehicleOperations.find((item) => item.id === value);
      if (operation) {
        setSelectedVehicleOperations((prevArray) => [...prevArray, operation]);
      }
    }
  };

  const handleOperationValuesDeSelect = (value) => {
    if (value) {
      const operation = vehicleOperations.find((item) => item.id === value);
      if (operation) {
        setSelectedVehicleOperations(
          selectedVehicleOperations.filter((item) => item.id !== value)
        );
        if (operation.timeHours === 0) {
          setExtraHoursInput(0);
        }
      }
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

  //   const searchByRegisterationNumber = (value) => {
  //     setSearchBy("REG_NUMBER");
  //     if (
  //       bookingForm.getFieldError("vehicleRegNo")?.length === 0 &&
  //       value !== ""
  //     ) {
  //       dispatch(searchCustomersByMobileRegOrVinNumber(navigate, null, value));
  //       dispatch(getCustomerHistory(navigate, null, value));
  //     }
  //   };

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
        : "",
      extraServiceHours: bookingFormValues.extraServiceHours
        ? bookingFormValues.extraServiceHours.toString()
        : ""
        ? bookingFormValues.serviceAdvisor.toString()
        : null,
      ...(carryForwardId && { carryForwardBookingId: carryForwardId }),
      sendSmsToCustomer,
    };
    // console.log("requestData: ", requestData);
    await dispatch(createNewBooking(navigate, requestData));
  };

  const handleStepNext = async () => {
    if (currentStep === 0) {
      if (!selectedServiceCenter) {
        message.error("Please select service center!");
        return;
      }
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
        grid={{ gutter: 8, column: 6 }}
        dataSource={Array.from({ length: 25 }, () =>
          Math.floor(Math.random() * 10)
        )}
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
        grid={{ gutter: 8, column: 6 }}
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
              <Text strong>Service Center:</Text>
              <div style={{ marginBottom: "16px" }}>
                {selectedServiceCenter && (
                  <>
                    <Select
                      disabled={carryForwardId}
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
                    {carryForwardId && (
                      <>
                        <Text type="warning">
                          You can not switch service center when carry forward
                        </Text>
                        <Button
                          type="link"
                          onClick={() => {
                            const searchParams = new URLSearchParams(
                              location.search
                            );
                            searchParams.delete("carryForward");
                            const newUrl = `${
                              location.pathname
                            }?${searchParams.toString()}`;
                            navigate(newUrl, { replace: true });
                            window.location.reload();
                          }}
                        >
                          (Click Here To Book Normal)
                        </Button>
                      </>
                    )}
                  </>
                )}
              </div>
              <Text strong>Date:</Text>
              <ReactDatePicker
                selected={selectedDate ? new Date(selectedDate) : new Date()}
                inline
                minDate={moment().toDate()}
                // disabled={true}
                filterDate={() => !(timeSlotsLoading || availableSlotsLoading)} // to disable the date when loading slots
                calendarContainer={DatePickerContainer}
                dateFormat="YYYY-MM-DD"
                onChange={(date) => {
                  const formatDate = moment(date).format("YYYY-MM-DD");
                  setSelectedDate(formatDate);
                  const searchParams = new URLSearchParams(location.search);
                  searchParams.delete("slotCode");
                  searchParams.delete("date");
                  // searchParams.delete("carryForward");
                  const newUrl = `${
                    location.pathname
                  }?${searchParams.toString()}`;
                  navigate(newUrl, { replace: true });
                  setSelectedTimeSlot(null);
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
                <Text strong>Morning Slots:</Text>
                <Text type="secondary">
                  {timeSlotsLoading || availableSlotsLoading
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
                <Text strong>Afternoon Slots:</Text>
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
            ...(bookingStatuses.length && {
              statusCode: bookingStatuses[0].code,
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
                    extra={
                      carryForwardId && (
                        <Text type="warning">
                          You can not select advisor when adding carry forward
                          appointment
                        </Text>
                      )
                    }
                  >
                    <Select
                      disabled={carryForwardId}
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
                      showSearch
                      optionFilterProp="children"
                      filterOption={(input, option) => {
                        return (
                          option.children
                            .toLowerCase()
                            .indexOf(input.toLowerCase()) >= 0
                        );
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
                    extra={
                      <Text
                        style={{
                          color:
                            initialDateAvailableHours - selectedHours < 0
                              ? "red"
                              : "",
                        }}
                      >{`Remaining: ${convertFloatToHoursMinutes(
                        initialDateAvailableHours - selectedHours
                      )}`}</Text>
                    }
                    rules={[
                      {
                        required: true,
                        message: "Please select Vehicle Service Operations",
                      },
                      {
                        validator: async (rule, values, cb) => {
                          if (values) {
                            if (initialDateAvailableHours - selectedHours < 0) {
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
                              {operation.timeHours !== 0 ? (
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
                      label="Extra Service Hours"
                      name="extraServiceHours"
                      rules={[
                        {
                          required: true,
                          message: "Please input extra hours!",
                        },
                        {
                          validator: async (rule, value) => {
                            if (
                              value === null ||
                              value === undefined ||
                              value <= 0
                            ) {
                              return Promise.reject(
                                new Error("The value must be greater than 0!")
                              );
                            }
                            if (value) {
                              if (value <= 0) {
                                return Promise.reject(
                                  new Error(
                                    "Please input a value greater than 0!"
                                  )
                                );
                              }
                              if (
                                initialDateAvailableHours - selectedHours <
                                0
                              ) {
                                return Promise.reject(
                                  new Error(
                                    "Extra time should not exceed the remaining time!"
                                  )
                                );
                              }
                              return Promise.resolve();
                            }

                            return Promise.reject();
                          },
                        },
                      ]}
                      extra="Extra service hours must be a positive number, nagavite or invalid number will not be accepted"
                    >
                      <InputNumber
                        style={{ width: "100%" }}
                        // min={0.1}
                        value={extraHoursInput}
                        placeholder="Extra Service Time"
                        onChange={(value) => {
                          setExtraHoursInput(value);
                        }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              )}

              <Row>
                <Col span={24}>
                  <Form.Item
                    name="statusCode"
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
                      loading={bookingStatusesLoading}
                      onChange={(value) => {
                        const status = bookingStatuses.find(
                          (item) => item.code === value
                        );
                        setSelectedBookingStatus(status);
                      }}
                    >
                      {bookingStatuses.map((bookingStatus) => {
                        return (
                          <Select.Option value={bookingStatus.code}>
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
          {showSendSMS && (
            <Row>
              <Col span={24}>
                <Checkbox
                  checked={sendSmsToCustomer}
                  onChange={(e) => setSendSmsToCustomer(e.target.checked)}
                >
                  Send SMS To Customer
                </Checkbox>
              </Col>
            </Row>
          )}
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
              {showSendSMS && (
                <>
                  <Divider style={{ margin: "10px 0px" }} orientation="left">
                    Notifications
                  </Divider>
                  <div style={divContainer}>
                    <Text type="secondary">Send SMS To Customer:</Text>
                    <Text strong>{sendSmsToCustomer ? "YES" : "NO"}</Text>
                  </div>
                </>
              )}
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
                          operation.timeHours === 0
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

  const renderStepFourContent = () => {
    return (
      <>
        <Result
          status="success"
          title="Appointment Booked Successfully!"
          // subTitle="Order number: 2017182818828182881 Cloud server configuration takes 1-5 minutes, please wait."
          extra={[
            <Button
              type="primary"
              key="book-another"
              onClick={() => {
                const searchParams = new URLSearchParams(location.search);
                searchParams.delete("slotCode");
                searchParams.delete("date");
                searchParams.delete("carryForward");
                const newUrl = `${
                  location.pathname
                }?${searchParams.toString()}`;
                navigate(newUrl, { replace: true });
                window.location.reload();
              }}
            >
              Book Another
            </Button>,
          ]}
        />
      </>
    );
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return renderStepOneContent();
      case 1:
        return renderStepTwoContent();
      case 2:
        return renderStepThreeContent();
      default:
        return renderStepFourContent();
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
                {carryForwardId ? "Carry Forward " : "Book "} Appointment
              </Title>
            </Col>
          </Row>
        }
        style={{ borderRadius: "8px" }}
      >
        {profileLoading || ramadanPeriodLoading ? (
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
          <div>
            {currentStep !== 3 && (
              <Row justify="end" gutter={12}>
                {currentStep > 0 && (
                  <Col span={3}>
                    <Button
                      icon={<ArrowLeftOutlined />}
                      style={{
                        width: "100%",
                      }}
                      onClick={() => handleStepPrev()}
                    >
                      Previous
                    </Button>
                  </Col>
                )}
                {currentStep < 2 && (
                  <Col span={3}>
                    <Button
                      type="primary"
                      icon={<ArrowRightOutlined />}
                      style={{
                        width: "100%",
                      }}
                      onClick={() => handleStepNext()}
                    >
                      Next
                    </Button>
                  </Col>
                )}
                {currentStep === 2 && (
                  <Col span={3}>
                    <Button
                      type="primary"
                      icon={<SaveOutlined />}
                      loading={createBookingLoading || updateBookingLoading}
                      style={{
                        width: "100%",
                      }}
                      onClick={() => submitCustomerForm()}
                    >
                      {"Submit"}
                    </Button>
                  </Col>
                )}
              </Row>
            )}
            <Steps
              size="small"
              current={currentStep}
              items={stepsItems}
              style={{ marginTop: "25px" }}
            />
            <div style={{}}>{renderStepContent()}</div>
          </div>
        )}
      </Card>

      <Modal
        title="Customers By Registeration Number"
        open={regNumberCustomersModalOpen}
        onOk={() => setRegNumberCustomersModalOpen(false)}
        onCancel={() => setRegNumberCustomersModalOpen(false)}
        footer={null}
        width={600}
      >
        <Table
          size="small"
          dataSource={filteredCustomersByRegNumber}
          columns={regNumberCustomersModalTableColumns}
          pagination={false}
        />
      </Modal>
    </>
  );
};

export default AddBooking;
