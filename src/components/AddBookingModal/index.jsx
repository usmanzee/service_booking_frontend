import * as React from "react";
import dayjs from "dayjs";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Col,
  Descriptions,
  Divider,
  Form,
  Input,
  InputNumber,
  Modal,
  Result,
  Row,
  Select,
  Skeleton,
  Space,
  Tag,
  Tooltip,
  Typography,
  message,
  theme,
} from "antd";
import moment from "moment/moment";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  QuestionCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import {
  convertFloatToHoursMinutes,
  getAvailableTechniciansByDate,
  getTechniciansTotalAvailableTime,
  getTransactionsBookedHoursByDate,
  twenty4HourTo12Hour,
  getTransactionsByServiceAdvisor,
} from "../../helpers/helping-functions";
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
import {
  CustomersByRegNumberModal,
  CustomerBookingHistory,
  BookingSteps,
  TimeSlotSelector,
  ServiceCenterDateSelector,
} from "../../components";
import { rolesConstants } from "../../constants";

var isSameOrBefore = require("dayjs/plugin/isSameOrBefore");
var isSameOrAfter = require("dayjs/plugin/isSameOrAfter");
var isBetween = require("dayjs/plugin/isBetween");

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);
dayjs.extend(isBetween);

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
  csrName: "",
  csrMobile: "",
};

const { Title, Text } = Typography;

export const AddBookingModal = ({
  open,
  onClose,
  initialDate = null,
  initialSlotCode = null,
  initialServiceCenterCode = null,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const [bookingForm] = Form.useForm();
  const location = useLocation();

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
  const { loading: ramadanPeriodLoading, data: ramadanPeriod } = useSelector(
    (state) => state.ramadanPeriod
  );
  const {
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
    dayjs().format("YYYY-MM-DD")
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
  const [selectedServiceAdvisor, setSelectedServiceAdvisor] =
    React.useState(null);
  const [sendSmsToCustomer, setSendSmsToCustomer] = React.useState(false);
  const hasAutoSelectedSlot = React.useRef(false);
  const lastEmployeeLeavesRequest = React.useRef(null);

  // Dynamically generate excludeStatusCodes based on affectsCapacity
  const excludeStatusCodes = React.useMemo(() => {
    return bookingStatuses
      .filter((status) => status.affectsCapacity === false)
      .map((status) => status.code)
      .join(", ");
  }, [bookingStatuses]);

  const resetBookingModalAndForm = React.useCallback(() => {
    hasAutoSelectedSlot.current = false;
    lastEmployeeLeavesRequest.current = null;
    setSelectedDate(initialDate || dayjs().format("YYYY-MM-DD"));
    setSelectedTimeSlot(null);
    setSelectedVehicleModel(null);
    setWhatsappChanged(false);
    setFilteredCustomersByRegNumber([]);
    setSelectedVehicleOperations([]);
    setShowExtraHoursField(false);
    setSelectedHours(false);
    setSelectedServiceAdvisor(null);
    setSendSmsToCustomer(false);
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
  }, [dispatch, bookingStatuses, bookingForm, initialDate]);

  React.useEffect(() => {
    if (open && selectedBrand && selectedBrand.serviceCenters.length) {
      let serviceCenter = null;
      if (initialServiceCenterCode) {
        serviceCenter = selectedBrand.serviceCenters.find(
          (item) => item.code === initialServiceCenterCode
        );
      }
      const newServiceCenter = serviceCenter || selectedBrand.serviceCenters[0];
      setSelectedServiceCenter(newServiceCenter);
    }
  }, [open, selectedBrand, initialServiceCenterCode]);

  // Initialize date when modal opens
  React.useEffect(() => {
    if (open && initialDate) {
      setSelectedDate(initialDate);
    }
  }, [open, initialDate]);

  // Load required data when modal opens (only once per brand)
  React.useEffect(() => {
    if (open && selectedBrand) {
      // Check if data is already loaded to avoid duplicate calls
      if (!vehicleModels.length) {
        dispatch(getVehicleModelsFetch(navigate, selectedBrand?.brandCode));
      }
      if (!vehicleOperations.length) {
        dispatch(getVehicleOprationsAction(navigate, selectedBrand?.brandCode));
      }
      if (!vehicleOperationsByMillage.length) {
        dispatch(
          getVehicleOprationsByMillageAction(navigate, selectedBrand?.brandCode)
        );
      }
      if (!bookingStatuses.length) {
        dispatch(getBookingStatusesFetch(navigate, selectedBrand?.brandCode));
      }
    }
  }, [
    open,
    selectedBrand,
    vehicleModels.length,
    vehicleOperations.length,
    vehicleOperationsByMillage.length,
    bookingStatuses.length,
    dispatch,
    navigate,
  ]);

  React.useEffect(() => {
    if (open && selectedBrand && selectedServiceCenter) {
      dispatch(
        getSlotsFetch(
          navigate,
          selectedBrand?.brandCode,
          selectedServiceCenter.code
        )
      );
    }
  }, [dispatch, navigate, selectedBrand, selectedServiceCenter, open]);

  React.useEffect(() => {
    if (open && selectedServiceCenter && selectedBrand) {
      dispatch(
        getServiceStaff(
          navigate,
          selectedServiceCenter.code,
          selectedBrand?.brandCode
        )
      );
    }
  }, [dispatch, navigate, selectedServiceCenter, selectedBrand, open]);

  React.useEffect(() => {
    const employeeIds = [];
    const advisors = serviceCenterStaff
      .filter((item) => {
        if (!employeeIds.includes(item.employeeId)) {
          employeeIds.push(item.employeeId);
        }
        return item.roleCode === rolesConstants.SERVICE_ADVISOR;
      })
      .map((advisor) => {
        const advisorTransactions = getTransactionsByServiceAdvisor(
          bookingTransactions,
          advisor.userId
        );

        return {
          ...advisor,
          transactions: advisorTransactions,
          transactionsCount: advisorTransactions.length,
        };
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
  }, [bookingTransactions, serviceCenterStaff]);

  React.useEffect(() => {
    if (
      open &&
      selectedDate &&
      selectedServiceCenter &&
      selectedBrand &&
      bookingStatuses.length > 0
    ) {
      const formatedDate = dayjs(selectedDate).format("YYYY-MM-DD");
      const endDate = dayjs(selectedDate).format("YYYY-MM-DD");
      dispatch(
        getBookingTransactionsByDateAndServiceCenter(navigate, {
          startDate: formatedDate,
          endDate,
          serviceCenterCode: selectedServiceCenter.code,
          isUpdate: false,
          brandCode: selectedBrand?.brandCode,
          excludeStatusCodes,
        })
      );
      const code = selectedServiceCenter.code;
      const fdate = dayjs(selectedDate).format("MMM,DD YYYY");
      dispatch(
        getAvailableSlotsFetch(navigate, fdate, code, selectedBrand?.brandCode)
      );
      dispatch(
        getStaffHolidaysByServiceCenter(
          navigate,
          formatedDate,
          selectedServiceCenter.code,
          selectedBrand?.brandCode,
          "date"
        )
      );
      dispatch(
        getMasterHolidaysByMonth(
          navigate,
          selectedBrand?.brandCode,
          formatedDate,
          "date"
        )
      );
    }
  }, [
    dispatch,
    navigate,
    selectedDate,
    selectedServiceCenter,
    selectedBrand,
    open,
    bookingStatuses,
    excludeStatusCodes,
  ]);

  React.useEffect(() => {
    if (
      open &&
      selectedDate &&
      serviceCenterEmployeeIds.length &&
      selectedBrand
    ) {
      const formatedDate = dayjs(selectedDate).format("YYYY-MM-DD");
      const requestKey = `${formatedDate}-${serviceCenterEmployeeIds
        .sort()
        .join(",")}-${selectedBrand?.brandCode}`;

      // Only make the call if it's a different request than the last one
      if (lastEmployeeLeavesRequest.current !== requestKey) {
        lastEmployeeLeavesRequest.current = requestKey;
        const obj = {
          date: formatedDate,
          employeeIds: serviceCenterEmployeeIds,
          brandCode: selectedBrand?.brandCode,
        };
        dispatch(getServiceCenterEmployeeLeaves(navigate, obj, "date"));
      }
    }
  }, [
    dispatch,
    navigate,
    serviceCenterEmployeeIds,
    selectedDate,
    selectedBrand,
    open,
  ]);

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
      selectedDate &&
      selectedTimeSlot &&
      selectedServiceCenter &&
      serviceAdvisors.length
    ) {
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

  React.useEffect(() => {
    const extraOperation = selectedVehicleOperations.find(
      (item) => item.isExtraService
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
      });
    }
  }, [bookingForm, searchBy, customer, vehicleModels]);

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
      bookingForm.setFieldsValue({
        vehicleOperationIds: searchedVehicleOperationIds,
        extraServiceHours: "",
      });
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
      setShowExtraHoursField(false);
      setSelectedVehicleOperations([]);
    }
  }, [
    bookingForm,
    selectedVehicleModel,
    kmReading,
    vehicleOperationsByMillage,
    vehicleOperations,
  ]);

  React.useEffect(() => {
    if (selectedVehicleOperations.length) {
      const extraServiceHours = extraHoursInput ? Number(extraHoursInput) : 0;
      var serviceHours = selectedVehicleOperations.reduce(function (acc, item) {
        return item.isExtraService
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
      setFilteredCustomersByRegNumber([...result]);
    } else {
      setFilteredCustomersByRegNumber([]);
    }
  }, [customersByRegNumber]);

  React.useEffect(() => {
    if (filteredCustomersByRegNumber.length) {
      setRegNumberCustomersModalOpen(true);
    }
  }, [filteredCustomersByRegNumber]);

  // Auto-select slot when modal opens with initialSlotCode
  React.useEffect(() => {
    if (
      open &&
      initialSlotCode &&
      availableSlots.length &&
      !hasAutoSelectedSlot.current
    ) {
      const urlSlot = availableSlots.find(
        (item) => item.code === initialSlotCode
      );
      if (urlSlot) {
        setSelectedTimeSlot(urlSlot);
        hasAutoSelectedSlot.current = true;
      }
    }
  }, [open, initialSlotCode, availableSlots]);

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
        if (operation.isExtraService) {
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
      dispatch(
        searchCustomersByMobileRegOrVinNumber(navigate, {
          mobileNumber: value,
          brandCode: selectedBrand?.brandCode,
        })
      );
      dispatch(
        getCustomerHistory(navigate, {
          mobileNumber: value,
          brandCode: selectedBrand?.brandCode,
        })
      );
    }
  };

  const searchByVinNumber = (value) => {
    setSearchBy("VIN_NUMBER");
    if (bookingForm.getFieldError("vinNumber")?.length === 0 && value !== "") {
      dispatch(
        searchCustomersByMobileRegOrVinNumber(navigate, {
          vinNumber: value,
          brandCode: selectedBrand?.brandCode,
        })
      );
      dispatch(
        getCustomerHistory(navigate, {
          vinNumber: value,
          brandCode: selectedBrand?.brandCode,
        })
      );
    }
  };

  const searchCustomersByRegNumber = (value) => {
    dispatch({
      type: types.CUSTOMERS_BY_REG_NUMBER_RESET,
    });
    setFilteredCustomersByRegNumber([]);
    setRegNumberCustomersModalOpen(false);

    setSearchBy("REG_NUMBER");
    if (
      bookingForm.getFieldError("vehicleRegNo")?.length === 0 &&
      value !== ""
    ) {
      dispatch(
        getCustomersByRegNumber(navigate, {
          regNumber: value,
          brandCode: selectedBrand?.brandCode,
        })
      );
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
    dispatch(
      getCustomerHistory(navigate, {
        regNumber: customerDetails.vehicleRegNo,
        brandCode: selectedBrand?.brandCode,
      })
    );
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
        : "",
      sendSmsToCustomer,
      brandCode: selectedBrand?.brandCode,
    };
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
      return true;
    } catch (errors) {
      return false;
    }
  }, [bookingForm]);

  const handleServiceCenterChange = (value) => {
    const selected = selectedBrand.serviceCenters.find(
      (item) => item.code === value
    );
    setSelectedServiceCenter(selected);
    setSelectedTimeSlot(null);
  };

  const handleDateChange = (date) => {
    const formatDate = moment(date).format("YYYY-MM-DD");
    setSelectedDate(formatDate);
    setSelectedTimeSlot(null);
  };

  const handleModalClose = () => {
    resetBookingModalAndForm();
    onClose();
  };

  const renderStepOneContent = () => {
    return (
      <>
        <Row gutter={16} style={{ marginTop: "16px" }}>
          <Col span={10}>
            <ServiceCenterDateSelector
              selectedBrand={selectedBrand}
              selectedServiceCenter={selectedServiceCenter}
              selectedDate={selectedDate}
              onServiceCenterChange={handleServiceCenterChange}
              onDateChange={handleDateChange}
              carryForwardId={null}
              location={location}
              navigate={navigate}
            />
          </Col>
          <Col span={14}>
            <TimeSlotSelector
              morningSlots={morningSlots}
              afternoonSlots={afternoonSlots}
              availableSlots={availableSlots}
              selectedTimeSlot={selectedTimeSlot}
              selectedDate={selectedDate}
              onSlotClick={handleSlotClick}
              loading={availableSlotsLoading}
              token={token}
            />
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

        <CustomerBookingHistory
          loading={customerHistoryLoading}
          data={customerHistory}
        />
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
                  >
                    <Select
                      placeholder="Service Advisor"
                      showSearch
                      optionFilterProp="children"
                      optionLabelProp="label"
                      dropdownRender={(menu) => (
                        <>
                          <div
                            style={{
                              padding: "4px 12px",
                              fontSize: 12,
                              color: "#888",
                            }}
                          >
                            Advisors (with selected date booking counts)
                          </div>
                          {menu}
                        </>
                      )}
                      onChange={(value) => {
                        const advisor = serviceAdvisors.find(
                          (item) => item.userId === value
                        );
                        setSelectedServiceAdvisor(advisor);
                      }}
                    >
                      {serviceAdvisors.map((serviceAdvisor) => {
                        const isAvailable = availableServiceAdvisors.find(
                          (advisor) => advisor.userId === serviceAdvisor.userId
                        );

                        return (
                          <Select.Option
                            key={serviceAdvisor.userId}
                            value={serviceAdvisor.userId}
                            label={serviceAdvisor.userName}
                            disabled={!isAvailable}
                          >
                            <span
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                              }}
                            >
                              <span>{serviceAdvisor.userName}</span>
                              <Badge
                                showZero
                                count={serviceAdvisor.transactionsCount}
                              />
                            </span>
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
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label={
                      <div style={{ display: "flex", alignItems: "center" }}>
                        <span>Customer Service Representative Name</span>
                        <Tooltip title="Alternative contact person when the main customer is not available for vehicle pickup or communication">
                          <Button
                            type="text"
                            size="small"
                            style={{
                              padding: 0,
                              minWidth: "auto",
                              height: "auto",
                            }}
                            icon={<QuestionCircleOutlined />}
                          />
                        </Tooltip>
                      </div>
                    }
                    name="csrName"
                    type="text"
                    rules={[
                      {
                        required: false,
                        message:
                          "Please input Customer Service Representative Name",
                      },
                    ]}
                  >
                    <Input placeholder="CSR Name" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="CSR Mobile Number"
                    name="csrMobile"
                    type="text"
                    rules={[
                      {
                        required: false,
                        message:
                          "Please input Customer Service Representative Mobile Number",
                      },
                    ]}
                  >
                    <Input
                      addonBefore="+971"
                      type="number"
                      count={{
                        show: true,
                        len: 9,
                      }}
                      disabled={customerLoading}
                      placeholder="CSR Mobile (9 Digits) e.g; 503817063"
                    />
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
                          ) : filteredCustomersByRegNumber.length ? (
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
                    extra="Enter registeration number and press enter KEY to auto-fill the details"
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
                              {operation.isExtraService ? (
                                <Text type="secondary" italic>
                                  {` ${convertFloatToHoursMinutes(
                                    operation.timeHours
                                  )} `}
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
                      extra="Extra service hours must be a positive number, negative or invalid number will not be accepted"
                    >
                      <InputNumber
                        style={{ width: "100%" }}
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
          <Row>
            <Col span={24}>
              <Form.Item
                label={null}
                name="isWalkin"
                valuePropName="checked"
                style={{ marginBottom: "10px" }}
              >
                <Checkbox>Walk-In</Checkbox>
              </Form.Item>
            </Col>
          </Row>
          {selectedBookingStatus?.sendSms && (
            <Row>
              <Col span={24}>
                <Checkbox
                  checked={sendSmsToCustomer}
                  onChange={(e) => setSendSmsToCustomer(e.target.checked)}
                >
                  Send Booking Confirm SMS To Customer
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
              {selectedBookingStatus?.sendSms && (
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
                <Text type="secondary">Service Advisor Name:</Text>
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
                <Text type="secondary">Vehicle Registration No.:</Text>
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
                <Text type="secondary">Mileage(KM):</Text>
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
                          operation.isExtraService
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
                <Text strong>
                  {bookingForm.getFieldValue("remarks")
                    ? bookingForm.getFieldValue("remarks")
                    : "---"}
                </Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Walk-In:</Text>
                <Text strong>{bookingFormValues.isWalkin ? "Yes" : "No"}</Text>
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
          extra={[
            <Button
              type="primary"
              key="book-another"
              onClick={() => {
                resetBookingModalAndForm();
                setCurrentStep(0);
              }}
            >
              Book Another
            </Button>,
            <Button key="close" onClick={handleModalClose}>
              Close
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

  return (
    <>
      <Modal
        title="Book Appointment"
        open={open}
        onCancel={handleModalClose}
        width="90%"
        style={{ top: 20 }}
        footer={
          currentStep !== 3
            ? [
                currentStep > 0 && (
                  <Button
                    key="prev"
                    icon={<ArrowLeftOutlined />}
                    onClick={handleStepPrev}
                  >
                    Previous
                  </Button>
                ),
                currentStep < 2 && (
                  <Button
                    key="next"
                    type="primary"
                    icon={<ArrowRightOutlined />}
                    onClick={handleStepNext}
                  >
                    Next
                  </Button>
                ),
                currentStep === 2 && (
                  <Button
                    key="submit"
                    type="primary"
                    icon={<SaveOutlined />}
                    loading={createBookingLoading || updateBookingLoading}
                    onClick={submitCustomerForm}
                  >
                    Submit
                  </Button>
                ),
              ]
            : null
        }
      >
        <BookingSteps currentStep={currentStep} />
        <div style={{ marginTop: "20px" }}>{renderStepContent()}</div>
      </Modal>
      <CustomersByRegNumberModal
        open={regNumberCustomersModalOpen}
        onClose={() => setRegNumberCustomersModalOpen(false)}
        data={filteredCustomersByRegNumber}
        onSelectCustomer={onVehicleRegNumberTagClick}
      />
    </>
  );
};
