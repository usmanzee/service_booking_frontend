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
  List,
  Result,
  Row,
  Select,
  Skeleton,
  Steps,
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
  getMasterHolidaysByMonth,
  getServiceCenterEmployeeLeaves,
  getStaffHolidaysByServiceCenter,
  getBookingTransactionsByDateAndServiceCenter,
  getBookingTransactionsDetails,
  getRamadanPeriod,
  getBookingSubStatusesByStatusCodeFetch,
  resetBookingSubStatusesByStatusCode,
} from "../../redux/actions";
import { useLocation, useNavigate } from "react-router-dom";
import types from "../../redux/types";
import ReactDatePicker, { CalendarContainer } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "../../assets/styles/datepicker.css";
import {
  PageLoader,
  CustomersByRegNumberModal,
  CustomerBookingHistory,
  ExistingVehicleBookings,
  SearchableFormInput,
} from "../../components";
import { useCustomerSearch } from "../../hooks";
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
  subStatusCode: "",
  remarks: "",
  csrName: "",
  csrMobile: "",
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

  const {
    loading: profileLoading,
    data: profile,
    selectedBrand,
  } = useSelector((state) => state.profile);
  const { loading: timeSlotsLoading, list: timeSlots } = useSelector(
    (state) => state.timeSlots,
  );
  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);
  const { loading: ramadanPeriodLoading, data: ramadanPeriod } = useSelector(
    (state) => state.ramadanPeriod,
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
    (state) => state.availableTimeSlots,
  );
  const { loading: staffHolidaysLoading, list: staffHolidays } = useSelector(
    (state) => state.staffHolidays.byMonthAndServiceCenter,
  );
  const {
    loading: serviceCenterEmployeesLeavesLoading,
    list: serviceCenterEmployeesLeaves,
  } = useSelector((state) => state.serviceCenterEmployeesLeaves);
  const { loading: vehicleModelsLoading, list: vehicleModels } = useSelector(
    (state) => state.vehicleModels,
  );
  const { loading: masterHolidaysLoading, list: masterHolidays } = useSelector(
    (state) => state.masterHolidays,
  );
  const { loading: serviceCenterStaffLoading, list: serviceCenterStaff } =
    useSelector((state) => state.serviceCenterStaff);
  const { loading: vehicleOperationsLoading, list: vehicleOperations } =
    useSelector((state) => state.vehicleOperations);
  const {
    loading: vehicleOperationsByMillageLoading,
    list: vehicleOperationsByMillage,
  } = useSelector((state) => state.vehicleOperationsByMillage);
  const { byStatus: subStatusState } = useSelector(
    (state) => state.bookingSubStatuses,
  );

  // Customer search hook
  const {
    customer,
    customerLoading,
    searchBy,
    setSearchBy,
    customersByRegNumberLoading,
    filteredCustomersByRegNumber,
    regNumberCustomersModalOpen,
    setRegNumberCustomersModalOpen,
    customersByMobileOrVinLoading,
    filteredCustomersByMobileOrVin,
    mobileOrVinCustomersModalOpen,
    setMobileOrVinCustomersModalOpen,
    customerHistoryLoading,
    customerHistory,
    existingBookingsLoading,
    existingBookings,
    resetAllSearchStates,
    searchByMobileNumber,
    searchByVinNumber,
    searchByRegNumber,
    onRegNumberCustomerSelect,
    onMobileOrVinCustomerSelect,
  } = useCustomerSearch({ selectedBrand, bookingForm });

  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);
  const [selectedDate, setSelectedDate] = React.useState(
    urlDate ? urlDate : dayjs().format("YYYY-MM-DD"),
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
  const [whatsappChanged, setWhatsappChanged] = React.useState(false);
  const [kmReading, setkmReading] = React.useState("");
  const [serviceCenterEmployeeIds, setServiceCenterEmployeeIds] =
    React.useState([]);
  const [selectedServiceAdvisor, setSelectedServiceAdvisor] =
    React.useState(null);
  const [sendSmsToCustomer, setSendSmsToCustomer] = React.useState(false);
  const [selectedSubStatusCode, setSelectedSubStatusCode] =
    React.useState(null);

  const resetBookingModalAndForm = React.useCallback(() => {
    setSelectedDate(dayjs().format("YYYY-MM-DD"));
    setSelectedTimeSlot(null);
    setSelectedVehicleModel(null);
    setWhatsappChanged(false);
    setSelectedVehicleOperations([]);
    setShowExtraHoursField(false);
    setSelectedHours(false);
    setSelectedServiceAdvisor(null);
    setSelectedSubStatusCode(null);
    dispatch({
      type: types.GET_CUSTOMER_RESET,
    });
    resetAllSearchStates();
    dispatch(resetBookingSubStatusesByStatusCode());
    if (bookingStatuses.length) {
      setSelectedBookingStatus(bookingStatuses[0]);
    }
    setCurrentStep(0);
    setBookingFormValues(formInitialState);
    bookingForm.resetFields();
  }, [dispatch, bookingStatuses, bookingForm, resetAllSearchStates]);

  // Dynamically generate excludeStatusCodes based on affectsCapacity
  const excludeStatusCodes = React.useMemo(() => {
    return bookingStatuses
      .filter((status) => status.affectsCapacity === false)
      .map((status) => status.code)
      .join(", ");
  }, [bookingStatuses]);

  React.useEffect(() => {
    if (selectedBrand) {
      dispatch(getBookingStatusesFetch(navigate, selectedBrand?.brandCode));
      dispatch(getVehicleModelsFetch(navigate, selectedBrand?.brandCode));
      dispatch(getVehicleOprationsAction(navigate, selectedBrand?.brandCode));
      dispatch(
        getVehicleOprationsByMillageAction(navigate, selectedBrand?.brandCode),
      );
      const currentYear = dayjs().year();
      dispatch(
        getRamadanPeriod(navigate, currentYear, selectedBrand?.brandCode),
      );
    }
  }, [dispatch, navigate, selectedBrand]);

  React.useEffect(() => {
    if (selectedBrand && selectedServiceCenter) {
      dispatch(
        getSlotsFetch(
          navigate,
          selectedBrand?.brandCode,
          selectedServiceCenter.code,
        ),
      );
    }
  }, [dispatch, navigate, selectedBrand, selectedServiceCenter]);

  const prevBrandCode = React.useRef(null);
  React.useEffect(() => {
    if (!selectedBrand) return;

    if (prevBrandCode.current === null) {
      prevBrandCode.current = selectedBrand.brandCode;
      return;
    }

    if (prevBrandCode.current !== selectedBrand.brandCode) {
      resetBookingModalAndForm();
    }

    prevBrandCode.current = selectedBrand.brandCode;
  }, [resetBookingModalAndForm, selectedBrand]);

  React.useEffect(() => {
    if (selectedBrand && selectedBrand.serviceCenters.length) {
      let urlServiceCenter = null;
      if (urlServiceCenterCode) {
        urlServiceCenter = selectedBrand.serviceCenters.find(
          (item) => item.code === urlServiceCenterCode,
        );
      }
      const newServiceCenter =
        urlServiceCenter || selectedBrand.serviceCenters[0];
      setSelectedServiceCenter(newServiceCenter);
      const searchParams = new URLSearchParams(location.search);
      searchParams.set("serviceCenterCode", newServiceCenter.code);
      navigate(`${location.pathname}?${searchParams.toString()}`, {
        replace: true,
      });
    }
  }, [selectedBrand, urlServiceCenterCode, navigate, location.pathname]);

  React.useEffect(() => {
    if (selectedServiceCenter && selectedBrand) {
      dispatch(
        getServiceStaff(
          navigate,
          selectedServiceCenter.code,
          selectedBrand?.brandCode,
        ),
      );
    }
  }, [dispatch, navigate, selectedServiceCenter, selectedBrand]);

  React.useEffect(() => {
    const employeeIds = [];
    // const advisors = serviceCenterStaff.filter((item) => {
    //   if (!employeeIds.includes(item.employeeId)) {
    //     employeeIds.push(item.employeeId);
    //   }
    //   return item.roleCode === rolesConstants.SERVICE_ADVISOR;
    // });

    const advisors = serviceCenterStaff
      .filter((item) => {
        if (!employeeIds.includes(item.employeeId)) {
          employeeIds.push(item.employeeId);
        }
        return item.roleCode === rolesConstants.SERVICE_ADVISOR;
      })
      .map((advisor) => {
        // compute advisor's transactions once
        const advisorTransactions = getTransactionsByServiceAdvisor(
          bookingTransactions,
          advisor.userId,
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
        }),
      );
      const code = selectedServiceCenter.code;
      const fdate = dayjs(selectedDate).format("MMM,DD YYYY");
      dispatch(
        getAvailableSlotsFetch(navigate, fdate, code, selectedBrand?.brandCode),
      );
      dispatch(
        getStaffHolidaysByServiceCenter(
          navigate,
          formatedDate,
          selectedServiceCenter.code,
          selectedBrand?.brandCode,
          "date",
        ),
      );
      dispatch(
        getMasterHolidaysByMonth(
          navigate,
          selectedBrand?.brandCode,
          formatedDate,
          "date",
        ),
      );
    }
  }, [
    dispatch,
    navigate,
    selectedDate,
    selectedServiceCenter,
    selectedBrand,
    bookingStatuses,
    excludeStatusCodes,
  ]);

  React.useEffect(() => {
    if (selectedDate && serviceCenterEmployeeIds.length && selectedBrand) {
      const formatedDate = dayjs(selectedDate).format("YYYY-MM-DD");
      const obj = {
        date: formatedDate,
        employeeIds: serviceCenterEmployeeIds,
        brandCode: selectedBrand?.brandCode,
      };
      dispatch(getServiceCenterEmployeeLeaves(navigate, obj, "date"));
    }
  }, [
    dispatch,
    navigate,
    serviceCenterEmployeeIds,
    selectedDate,
    selectedBrand,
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
              holiday.userId === advisor.userId &&
              holiday.date === selectedDate,
          ) &&
          !bookingTransactions.find(
            (transaction) =>
              Number(transaction.serviceAdvisorId) === advisor.userId &&
              transaction.bookingDate === selectedDate &&
              transaction.slotCode === selectedTimeSlot.code,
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
      (item) => item.isExtraService,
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

  // Fetch sub-statuses when booking status changes
  React.useEffect(() => {
    if (selectedBookingStatus && selectedBrand) {
      dispatch(
        getBookingSubStatusesByStatusCodeFetch(
          navigate,
          selectedBookingStatus.code,
          selectedBrand?.brandCode,
        ),
      );
      setSelectedSubStatusCode(null);
      bookingForm.setFieldsValue({ subStatusCode: undefined });
    }
  }, [dispatch, navigate, selectedBookingStatus, selectedBrand, bookingForm]);

  // Auto-select first sub-status when list is loaded
  React.useEffect(() => {
    if (subStatusState.list.length > 0) {
      const firstSubStatus = subStatusState.list[0];
      setSelectedSubStatusCode(firstSubStatus.code);
      bookingForm.setFieldsValue({ subStatusCode: firstSubStatus.code });
    }
  }, [subStatusState.list, bookingForm]);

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
          serviceCenterEmployeesLeaves,
        );

        const formattedDate = dayjs(selectedDate);
        const isRamadanPeriod = ramadanPeriod
          ? formattedDate.isBetween(
              dayjs(ramadanPeriod.fromDate),
              dayjs(ramadanPeriod.toDate),
              null,
              "[]",
            )
          : false;

        const techniciansAvailableTime = getTechniciansTotalAvailableTime(
          availableTechnicians.length,
          100,
          isRamadanPeriod,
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
          },
        );
        const searchedVehicleOperationIds = searchedVehicleOperations.map(
          (item1) => {
            return item1.operationId;
          },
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
    if (urlSlotCode && availableSlots.length) {
      const urlSlot = availableSlots.find((item) => item.code === urlSlotCode);
      setSelectedTimeSlot(urlSlot);
    }
  }, [urlSlotCode, availableSlots]);

  React.useEffect(() => {
    if (carryForwardId && selectedBrand) {
      dispatch(
        getBookingTransactionsDetails(
          navigate,
          carryForwardId,
          selectedBrand?.brandCode,
        ),
      );
    }
  }, [carryForwardId, dispatch, navigate, selectedBrand]);

  React.useEffect(() => {
    if (carryForwardId && appointmentDetail) {
      searchByMobileNumber(appointmentDetail.customerMobile);
    }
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
        (item) => item.isExtraService,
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
          selectedVehicleOperations.filter((item) => item.id !== value),
        );
        if (operation.isExtraService) {
          setExtraHoursInput(0);
        }
      }
    }
  };

  const handleSlotClick = (slot) => {
    setSelectedTimeSlot(slot);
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
      subStatusCode: selectedSubStatusCode || "",
      ...(carryForwardId && { carryForwardBookingId: carryForwardId }),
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

  const renderSlotsLoading = () => {
    return (
      <List
        grid={{ gutter: 8, column: 6 }}
        dataSource={Array.from({ length: 25 }, () =>
          Math.floor(Math.random() * 10),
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
            (availableSlot) => availableSlot.code === item.code,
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
    const isDateDisabled = (date) => {
      const today = dayjs().startOf("day");
      const checkDate = dayjs(date);

      // Disable past dates
      if (checkDate.isBefore(today)) {
        return true;
      }

      // Check master holidays
      const isHoliday = masterHolidays.some((holiday) => {
        return dayjs(holiday.date).isSame(checkDate, "day");
      });

      if (isHoliday) {
        return true;
      }

      // Check disabled days of week from service center
      if (selectedServiceCenter?.disabledDays) {
        const dayOfWeek = checkDate.day();
        const disabledDays = selectedServiceCenter.disabledDays
          .split(",")
          .map((d) => parseInt(d.trim()));
        if (disabledDays.includes(dayOfWeek)) {
          return true;
        }
      }

      return false;
    };

    return (
      <Row gutter={24} style={{ marginTop: "16px" }}>
        <Col span={8}>
          <Card title="Service Center" size="small">
            {carryForwardId && (
              <div style={{ marginBottom: "8px" }}>
                <Text type="warning" style={{ fontSize: "12px" }}>
                  Service center is locked for carry forward booking.{" "}
                  <Button
                    type="link"
                    size="small"
                    style={{ padding: 0 }}
                    onClick={() => {
                      const searchParams = new URLSearchParams(location.search);
                      searchParams.delete("carryForward");
                      navigate(
                        `${location.pathname}?${searchParams.toString()}`,
                        { replace: true }
                      );
                      window.location.reload();
                    }}
                  >
                    Book Normal Instead
                  </Button>
                </Text>
              </div>
            )}
            <Select
              style={{ width: "100%" }}
              placeholder="Select Service Center"
              value={selectedServiceCenter?.code}
              disabled={carryForwardId}
              onChange={(value) => {
                const serviceCenter = selectedBrand?.serviceCenters.find(
                  (sc) => sc.code === value
                );
                if (serviceCenter) {
                  setSelectedServiceCenter(serviceCenter);
                  setSelectedTimeSlot(null);
                  const searchParams = new URLSearchParams(location.search);
                  searchParams.set("serviceCenterCode", serviceCenter.code);
                  navigate(
                    `${location.pathname}?${searchParams.toString()}`,
                    { replace: true }
                  );
                }
              }}
            >
              {selectedBrand?.serviceCenters.map((serviceCenter) => (
                <Select.Option
                  key={serviceCenter.code}
                  value={serviceCenter.code}
                >
                  {serviceCenter.name}
                </Select.Option>
              ))}
            </Select>
          </Card>

          {selectedServiceCenter && (
            <Card title="Select Date" size="small" style={{ marginTop: "16px" }}>
              <ReactDatePicker
                selected={selectedDate ? new Date(selectedDate) : null}
                onChange={(date) => {
                  const formattedDate = dayjs(date).format("YYYY-MM-DD");
                  setSelectedDate(formattedDate);
                  setSelectedTimeSlot(null);
                  const searchParams = new URLSearchParams(location.search);
                  searchParams.delete("slotCode");
                  searchParams.delete("date");
                  navigate(
                    `${location.pathname}?${searchParams.toString()}`,
                    { replace: true }
                  );
                }}
                filterDate={(date) => !isDateDisabled(date)}
                inline
                calendarContainer={DatePickerContainer}
              />
            </Card>
          )}
        </Col>

        <Col span={16}>
          {selectedServiceCenter && selectedDate && (
            <Card title="Select Time Slot" size="small">
              {selectedDate && (
                <div style={{ marginBottom: "12px" }}>
                  <Tag color="blue">
                    {dayjs(selectedDate).format("dddd, MMM DD, YYYY")}
                  </Tag>
                  {selectedTimeSlot && (
                    <Tag color="green" style={{ marginLeft: "8px" }}>
                      {twenty4HourTo12Hour(selectedTimeSlot.startTime)}
                    </Tag>
                  )}
                </div>
              )}

              {/* Morning Slots */}
              <div style={{ marginBottom: "16px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginBottom: "8px",
                  }}
                >
                  <Text type="secondary" style={{ fontSize: "12px" }}>
                    Morning Slots
                  </Text>
                  <Text
                    type="secondary"
                    style={{ marginLeft: "8px", fontSize: "11px" }}
                  >
                    {timeSlotsLoading || availableSlotsLoading
                      ? "Loading..."
                      : morningSlots.length > 0
                        ? `${twenty4HourTo12Hour(morningSlots[0].startTime)} - ${twenty4HourTo12Hour(morningSlots[morningSlots.length - 1].startTime)}`
                        : "No slots"}
                  </Text>
                </div>
                <div>
                  {availableSlotsLoading
                    ? renderSlotsLoading()
                    : renderSlots(morningSlots)}
                </div>
              </div>

              <Divider style={{ margin: "8px 0" }} />

              {/* Afternoon Slots */}
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginBottom: "8px",
                  }}
                >
                  <Text type="secondary" style={{ fontSize: "12px" }}>
                    Afternoon Slots
                  </Text>
                  <Text
                    type="secondary"
                    style={{ marginLeft: "8px", fontSize: "11px" }}
                  >
                    {availableSlotsLoading
                      ? "Loading..."
                      : afternoonSlots.length > 0
                        ? `${twenty4HourTo12Hour(afternoonSlots[0].startTime)} - ${twenty4HourTo12Hour(afternoonSlots[afternoonSlots.length - 1].startTime)}`
                        : "No slots"}
                  </Text>
                </div>
                <div>
                  {availableSlotsLoading
                    ? renderSlotsLoading()
                    : renderSlots(afternoonSlots)}
                </div>
              </div>
            </Card>
          )}
        </Col>
      </Row>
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
        <ExistingVehicleBookings
          loading={existingBookingsLoading}
          data={existingBookings}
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
                    extra={
                      <>
                        {carryForwardId && (
                          <Text type="warning" style={{ display: "block" }}>
                            You can not select advisor when adding carry forward
                            appointment
                          </Text>
                        )}
                      </>
                    }
                  >
                    <Select
                      disabled={carryForwardId}
                      placeholder="Service Advisor"
                      showSearch
                      optionFilterProp="children"
                      optionLabelProp="label"
                      filterOption={(input, option) =>
                        option.label.includes(input.toLowerCase())
                      }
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
                          (item) => item.userId === value,
                        );
                        setSelectedServiceAdvisor(advisor);
                      }}
                    >
                      {serviceAdvisors.map((serviceAdvisor) => {
                        const searchLabel =
                          `${serviceAdvisor.userName} ${serviceAdvisor.transactionsCount}`.toLowerCase();
                        const isAvailable = availableServiceAdvisors.find(
                          (advisor) => advisor.userId === serviceAdvisor.userId,
                        );

                        return (
                          <Select.Option
                            key={serviceAdvisor.userId}
                            value={serviceAdvisor.userId}
                            label={searchLabel}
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
                  <SearchableFormInput
                    name="customerMobile"
                    label="Customer Mobile"
                    placeholder="Customer Mobile(9 Digits) e.g; 503817063"
                    extra="Enter mobile number and press enter KEY to auto-fill the details"
                    required={true}
                    loading={customersByMobileOrVinLoading}
                    disabled={customersByMobileOrVinLoading || customersByRegNumberLoading}
                    resultsCount={filteredCustomersByMobileOrVin.length}
                    searchType={searchBy}
                    expectedSearchType="MOBILE_NUMBER"
                    onSearch={searchByMobileNumber}
                    onViewResults={() => setMobileOrVinCustomersModalOpen(true)}
                    onChange={(e) => {
                      if (!whatsappChanged) {
                        bookingForm.setFieldsValue({
                          customerWhatsappNumber: e.target.value,
                        });
                      }
                    }}
                    addonBefore="+971"
                    type="number"
                    count={{ show: true, len: 9 }}
                  />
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
                  <SearchableFormInput
                    name="vinNumber"
                    label="Vehicle Identification Number(VIN NUMBER)"
                    placeholder="Vehicle Identification Number"
                    extra="Enter VIN number and press enter KEY to auto-fill the details"
                    required={true}
                    loading={customersByMobileOrVinLoading}
                    disabled={customersByMobileOrVinLoading || customersByRegNumberLoading}
                    resultsCount={filteredCustomersByMobileOrVin.length}
                    searchType={searchBy}
                    expectedSearchType="VIN_NUMBER"
                    onSearch={searchByVinNumber}
                    onViewResults={() => setMobileOrVinCustomersModalOpen(true)}
                  />
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <SearchableFormInput
                    name="vehicleRegNo"
                    label="Vehicle Registeration Number"
                    placeholder="Vehicle Registeration Number"
                    extra="Enter registeration number and press enter KEY to auto-fill the details"
                    required={true}
                    loading={customersByRegNumberLoading}
                    disabled={customersByMobileOrVinLoading || customersByRegNumberLoading}
                    resultsCount={filteredCustomersByRegNumber.length}
                    searchType={searchBy}
                    expectedSearchType="REG_NUMBER"
                    onSearch={searchByRegNumber}
                    onViewResults={() => setRegNumberCustomersModalOpen(true)}
                  />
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
                          (item) => item.id === value,
                        );
                        setSelectedVehicleModel(model);
                      }}
                      showSearch
                      optionFilterProp="children"
                      filterOption={(input, option) =>
                        option.label.includes(input.toLowerCase())
                      }
                    >
                      {vehicleModels.map((vehicleModel) => {
                        return (
                          <Select.Option
                            key={vehicleModel.id}
                            value={vehicleModel.id}
                            label={vehicleModel.desc.toLowerCase()}
                          >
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
                        initialDateAvailableHours - selectedHours,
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
                                new Error(
                                  "Technicians Available Time Exceeds!",
                                ),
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
                      filterOption={(input, option) =>
                        option.label.includes(input.toLowerCase())
                      }
                      style={{ width: "100%" }}
                    >
                      {vehicleOperations.map((operation) => {
                        return (
                          <Select.Option
                            key={operation.id}
                            value={operation.id}
                            label={`${
                              operation.name
                            } ${convertFloatToHoursMinutes(
                              operation.isExtraService
                                ? extraHoursInput || 0
                                : operation.timeHours,
                            )}`.toLowerCase()}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                              }}
                            >
                              <Text>{operation.name}</Text>
                              {!operation.isExtraService ? (
                                <Text type="secondary" italic>
                                  {` ${convertFloatToHoursMinutes(
                                    operation.timeHours,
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
                                new Error("The value must be greater than 0!"),
                              );
                            }
                            if (value) {
                              if (value <= 0) {
                                return Promise.reject(
                                  new Error(
                                    "Please input a value greater than 0!",
                                  ),
                                );
                              }
                              if (
                                initialDateAvailableHours - selectedHours <
                                0
                              ) {
                                return Promise.reject(
                                  new Error(
                                    "Extra time should not exceed the remaining time!",
                                  ),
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
                      showSearch
                      filterOption={(input, option) =>
                        option.label.includes(input.toLowerCase())
                      }
                      onChange={(value) => {
                        const status = bookingStatuses.find(
                          (item) => item.code === value,
                        );
                        setSelectedBookingStatus(status);
                      }}
                    >
                      {bookingStatuses.map((bookingStatus) => {
                        return (
                          <Select.Option
                            id={bookingStatus.code}
                            value={bookingStatus.code}
                            label={bookingStatus.name.toLowerCase()}
                          >
                            {bookingStatus.name}
                          </Select.Option>
                        );
                      })}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              {subStatusState.list.length > 0 && (
                <Row>
                  <Col span={24}>
                    <Form.Item
                      name="subStatusCode"
                      label="Sub Status(Reason)"
                      rules={[
                        {
                          required: true,
                          message: "Please select Sub Status",
                        },
                      ]}
                    >
                      <Select
                        placeholder="Select Sub Status"
                        style={{ width: "100%" }}
                        loading={subStatusState.loading}
                        showSearch
                        filterOption={(input, option) =>
                          option.label.includes(input.toLowerCase())
                        }
                        onChange={(value) => {
                          setSelectedSubStatusCode(value);
                        }}
                      >
                        {subStatusState.list.map((subStatus) => {
                          return (
                            <Select.Option
                              key={subStatus.code}
                              value={subStatus.code}
                              label={subStatus.name.toLowerCase()}
                            >
                              {subStatus.name}
                            </Select.Option>
                          );
                        })}
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
              )}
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
                      (item) => item.id === id,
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
                            : operation.timeHours,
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
              {selectedSubStatusCode && subStatusState.list.length > 0 && (
                <div style={{ ...divContainer, marginTop: "10px" }}>
                  <Text type="secondary">Sub Status:</Text>
                  <Text strong>
                    {subStatusState.list.find(
                      (s) => s.code === selectedSubStatusCode,
                    )?.name || "---"}
                  </Text>
                </div>
              )}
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
                const searchParams = new URLSearchParams(location.search);
                searchParams.delete("slotCode");
                searchParams.delete("date");
                searchParams.delete("carryForward");
                navigate(`${location.pathname}?${searchParams.toString()}`, {
                  replace: true,
                });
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
      <CustomersByRegNumberModal
        open={regNumberCustomersModalOpen}
        onClose={() => setRegNumberCustomersModalOpen(false)}
        data={filteredCustomersByRegNumber}
        onSelectCustomer={onRegNumberCustomerSelect}
      />
      <CustomersByRegNumberModal
        open={mobileOrVinCustomersModalOpen}
        onClose={() => setMobileOrVinCustomersModalOpen(false)}
        data={filteredCustomersByMobileOrVin}
        onSelectCustomer={onMobileOrVinCustomerSelect}
        title={searchBy === "VIN_NUMBER" ? "Customers By VIN Number" : "Customers By Mobile Number"}
      />
    </>
  );
};

export default AddBooking;
