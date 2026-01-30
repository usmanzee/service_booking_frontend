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
  Result,
  Row,
  Select,
  Skeleton,
  Space,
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
  searchCustomersByMobileRegOrVinNumber,
  getCustomerHistory,
  getCustomersByRegNumber,
  getMasterHolidaysByMonth,
  getServiceCenterEmployeeLeaves,
  getStaffHolidaysByServiceCenter,
  getBookingTransactionsByDateAndServiceCenter,
  getBookingTransactionsDetails,
  updateBooking,
  getRamadanPeriod,
  getBookingSubStatusesByStatusCodeFetch,
  resetBookingSubStatusesByStatusCode,
} from "../../redux/actions";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import types from "../../redux/types";
import ReactDatePicker, { CalendarContainer } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "../../assets/styles/datepicker.css";
import {
  CustomerBookingHistory,
  CustomersByRegNumberModal,
  PageLoader,
} from "../../components";
import { bookingStatusConstants, rolesConstants } from "../../constants";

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
  statusCode: bookingStatusConstants.APPOINTMENT_BOOKED,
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

const UpdateBooking = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const [bookingForm] = Form.useForm();
  const location = useLocation();
  const params = useParams();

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
    updateLoading: updateBookingLoading,
    updateSuccess: updateBookingSuccess,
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
  const { loading: customerLoading, data: customer } = useSelector(
    (state) => state.customerDetail,
  );
  const { loading: customersByRegNumberLoading, list: customersByRegNumber } =
    useSelector((state) => state.customersByRegNumber);
  const { loading: customerHistoryLoading, list: customerHistory } =
    useSelector((state) => state.customerHistory);
  const { byStatus: subStatusState } = useSelector(
    (state) => state.bookingSubStatuses,
  );

  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);
  const [selectedDate, setSelectedDate] = React.useState();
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
  const [selectedAppointmentOperationIds, setSelectedAppointmentOperationIds] =
    React.useState([]);
  const [selectedVehicleOperations, setSelectedVehicleOperations] =
    React.useState([]);
  const [showExtraHoursField, setShowExtraHoursField] = React.useState(false);
  const [selectedBookingStatus, setSelectedBookingStatus] =
    React.useState(null);
  const [extraHoursInput, setExtraHoursInput] = React.useState(0);
  const [selectedHours, setSelectedHours] = React.useState(0);
  const [initialDateHours, setInitialDateHours] = React.useState(0);
  const [searchBy, setSearchBy] = React.useState("");
  const [whatsappChanged, setWhatsappChanged] = React.useState(false);
  const [kmReading, setkmReading] = React.useState("");
  const [filteredCustomersByRegNumber, setFilteredCustomersByRegNumber] =
    React.useState([]);
  const [regNumberCustomersModalOpen, setRegNumberCustomersModalOpen] =
    React.useState(false);
  const [serviceCenterEmployeeIds, setServiceCenterEmployeeIds] =
    React.useState([]);
  const [isCarryForward, setIsCarryForward] = React.useState(false);
  const [selectedServiceAdvisor, setSelectedServiceAdvisor] =
    React.useState(null);
  const [sendSmsToCustomer, setSendSmsToCustomer] = React.useState(false);
  const [isWalkin, setIsWalkin] = React.useState(false);
  const [selectedSubStatusCode, setSelectedSubStatusCode] =
    React.useState(null);

  // Dynamically generate excludeStatusCodes based on affectsCapacity
  const excludeStatusCodes = React.useMemo(() => {
    return bookingStatuses
      .filter((status) => status.affectsCapacity === false)
      .map((status) => status.code)
      .join(", ");
  }, [bookingStatuses]);

  const resetBookingModalAndForm = React.useCallback(() => {
    setSelectedDate(dayjs().format("YYYY-MM-DD"));
    setSelectedTimeSlot(null);
    setSelectedVehicleModel(null);
    setWhatsappChanged(false);
    setFilteredCustomersByRegNumber([]);
    setSelectedVehicleOperations([]);
    setShowExtraHoursField(false);
    setSelectedHours(false);
    setInitialDateHours(0);
    setIsCarryForward(false);
    setSelectedServiceAdvisor(null);
    setIsWalkin(false);
    setSelectedSubStatusCode(null);
    dispatch({
      type: types.CUSTOMER_HISTORY_RESET,
    });
    dispatch({
      type: types.GET_CUSTOMER_RESET,
    });
    dispatch({
      type: types.CUSTOMERS_BY_REG_NUMBER_RESET,
    });
    dispatch(resetBookingSubStatusesByStatusCode());
    if (bookingStatuses.length) {
      setSelectedBookingStatus(bookingStatuses[0]);
    }
    setCurrentStep(0);
    setBookingFormValues(formInitialState);
    bookingForm.resetFields();
  }, [dispatch, bookingStatuses, bookingForm]);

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
    if (
      selectedBrand &&
      selectedBrand.serviceCenters.length &&
      appointmentDetail
    ) {
      const serviceCenterCode = appointmentDetail.locationCode;
      const serviceCenter = selectedBrand.serviceCenters.find(
        (item) => item.code === serviceCenterCode,
      );
      setSelectedServiceCenter(
        serviceCenter || selectedBrand.serviceCenters[0],
      );
    }
  }, [selectedBrand, appointmentDetail]);

  React.useEffect(() => {
    if (selectedBrand) {
      dispatch(
        getBookingTransactionsDetails(
          navigate,
          params.id,
          selectedBrand?.brandCode,
        ),
      );
    }
  }, [dispatch, navigate, params.id, selectedBrand]);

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

    console.log("advisors: ", advisors);
    setServiceAdvisors(advisors);
    setServiceTechnicians(technicians);
    setServiceCenterEmployeeIds(employeeIds);
  }, [serviceCenterStaff]);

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
    console.log("selectedVehicleOperations: ", selectedVehicleOperations);
    const extraOperation = selectedVehicleOperations.find(
      (item) => item.isExtraService,
    );
    if (extraOperation) {
      setShowExtraHoursField(true);
    } else {
      setExtraHoursInput(0);
      setShowExtraHoursField(false);
      bookingForm.setFieldsValue({
        extraServiceHours: "",
      });
    }
  }, [bookingForm, selectedVehicleOperations]);

  React.useEffect(() => {
    if (bookingStatuses.length && appointmentDetail) {
      const status = bookingStatuses.find(
        (item) => item.code === appointmentDetail.statusCode,
      );
      setSelectedBookingStatus(status ? status : bookingStatuses[0]);
    }
  }, [bookingStatuses, appointmentDetail]);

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
      // Don't reset if this is the initial load and appointmentDetail has a subStatusCode
      if (
        !appointmentDetail?.subStatusCode ||
        selectedBookingStatus.code !== appointmentDetail?.statusCode
      ) {
        setSelectedSubStatusCode(null);
        bookingForm.setFieldsValue({ subStatusCode: undefined });
      }
    }
  }, [
    dispatch,
    navigate,
    selectedBookingStatus,
    selectedBrand,
    bookingForm,
    appointmentDetail?.subStatusCode,
    appointmentDetail?.statusCode,
  ]);

  // Set initial sub-status from appointment detail or auto-select first
  React.useEffect(() => {
    if (subStatusState.list.length > 0) {
      if (
        appointmentDetail?.subStatusCode &&
        subStatusState.statusCode === appointmentDetail?.statusCode
      ) {
        // Use the sub-status from appointment detail if status matches
        setSelectedSubStatusCode(appointmentDetail.subStatusCode);
        bookingForm.setFieldsValue({
          subStatusCode: appointmentDetail.subStatusCode,
        });
      } else if (!selectedSubStatusCode) {
        // Auto-select first sub-status
        const firstSubStatus = subStatusState.list[0];
        setSelectedSubStatusCode(firstSubStatus.code);
        bookingForm.setFieldsValue({ subStatusCode: firstSubStatus.code });
      }
    }
  }, [
    subStatusState.list,
    subStatusState.statusCode,
    appointmentDetail?.subStatusCode,
    appointmentDetail?.statusCode,
    bookingForm,
    selectedSubStatusCode,
  ]);

  React.useEffect(() => {
    if (updateBookingSuccess) {
      setCurrentStep(3);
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
        const filteredBookings = bookingTransactions.filter(
          (item) => item.id !== appointmentDetail.id,
        );
        const dateBookedHours =
          getTransactionsBookedHoursByDate(filteredBookings);
        const rHours = techniciansAvailableTime - dateBookedHours;
        setInitialDateHours(rHours);
      } else {
        setInitialDateHours(0);
      }
    }
  }, [
    selectedDate,
    bookingTransactions,
    serviceTechnicians,
    staffHolidays,
    serviceCenterEmployeesLeaves,
    appointmentDetail,
    ramadanPeriod,
  ]);

  React.useEffect(() => {
    if (selectedVehicleOperations.length) {
      const extraServiceHours = extraHoursInput ? Number(extraHoursInput) : 0;
      var serviceHours = selectedVehicleOperations.reduce(function (acc, item) {
        return item.isExtraService
          ? acc + Number(extraServiceHours)
          : acc + item.timeHours;
      }, 0);
      setSelectedHours(serviceHours);
    } else {
      setSelectedHours(0);
    }
  }, [
    selectedVehicleOperations,
    initialDateHours,
    selectedDate,
    bookingTransactions,
    serviceTechnicians,
    staffHolidays,
    serviceCenterEmployeesLeaves,
    bookingForm,
    extraHoursInput,
  ]);

  React.useEffect(() => {
    if (appointmentDetail && profile && selectedBrand) {
      const serviceCenterCode = appointmentDetail.locationCode;
      const slotCode = appointmentDetail.slotCode;
      const timeSlot = timeSlots.find((item) => item.code === slotCode);
      setSelectedDate(appointmentDetail.bookingDate);
      setSelectedTimeSlot(timeSlot);
      const serviceCenter = selectedBrand.serviceCenters.find(
        (item) => item.code === serviceCenterCode,
      );
      setSelectedServiceCenter(serviceCenter);
      if (appointmentDetail.serviceAdvisorId) {
        const advisor = serviceAdvisors.find(
          (item) => item.userId === appointmentDetail.serviceAdvisorId,
        );
        setSelectedServiceAdvisor(advisor);
      }

      const vehicleModel = vehicleModels.find(
        (item) => item.id.toString() === appointmentDetail.vehicleModelCode,
      );
      if (vehicleModel) {
        setSelectedVehicleModel(vehicleModel);
      }

      const updateFormValues = {
        serviceAdvisor: appointmentDetail.serviceAdvisorId
          ? Number(appointmentDetail.serviceAdvisorId)
          : null,
        customerName: appointmentDetail.customerName,
        customerMobile: appointmentDetail.customerMobile,
        customerWhatsappNumber: appointmentDetail.customerWhatsAppNumber,
        customerEmail: appointmentDetail.customerEmail,
        csrName: appointmentDetail.csrName || "",
        csrMobile: appointmentDetail.csrMobile || "",
        vinNumber: appointmentDetail.vinNumber,
        vehicleRegNo: appointmentDetail.vehicleRegNumber,
        vehicleModel: Number(appointmentDetail.vehicleModelCode),
        vehicleModelYear: Number(appointmentDetail.vehicleModelYear),
        KmReading: appointmentDetail.kmReading,
        statusCode: appointmentDetail.statusCode,
        isWalkin: appointmentDetail.isWalkin,
        remarks: appointmentDetail.remarks,
      };
      const selectedOperationIds = appointmentDetail.vehicleOperations.map(
        (vehicleOperation) => {
          return vehicleOperation.operationId;
        },
      );
      const extraService = appointmentDetail.vehicleOperations.find(
        (item) => item.isExtraService,
      );
      if (extraService) {
        setExtraHoursInput(extraService.extraServiceHours);
        setShowExtraHoursField(true);
      }

      const vehicleOperations = appointmentDetail.vehicleOperations.map(
        (item) => {
          return {
            id: item.operationId,
            name: item.name,
            timeHours: item.timeHours,
            extraServiceHours: item.extraServiceHours,
            selected: true,
            isExtraService: item.isExtraService,
          };
        },
      );
      setSelectedVehicleOperations(vehicleOperations);
      setSelectedAppointmentOperationIds(selectedOperationIds);
      updateFormValues["vehicleOperationIds"] = selectedOperationIds;
      updateFormValues["extraServiceHours"] = extraService
        ? extraService.extraServiceHours
        : 0;
      bookingForm.setFieldsValue(updateFormValues);
    }
  }, [
    appointmentDetail,
    timeSlots,
    bookingForm,
    vehicleModels,
    serviceAdvisors,
    profile,
    selectedBrand,
  ]);

  React.useEffect(() => {
    if (customersByRegNumber.length) {
      const result = Object.values(
        customersByRegNumber.reduce(
          (acc, obj) => ({ ...acc, [obj.vehicleRegNo]: obj }),
          {},
        ),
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

  React.useEffect(() => {
    if (isCarryForward && availableSlots.length) {
      setSelectedTimeSlot(availableSlots[0]);
      setCurrentStep(1);
    }
  }, [isCarryForward, availableSlots]);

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
        }),
      );
      dispatch(
        getCustomerHistory(navigate, {
          mobileNumber: value,
          brandCode: selectedBrand?.brandCode,
        }),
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
        }),
      );
      dispatch(
        getCustomerHistory(navigate, {
          vinNumber: value,
          brandCode: selectedBrand?.brandCode,
        }),
      );
    }
  };

  const searchCustomersByRegNumber = (value) => {
    setSearchBy("REG_NUMBER");
    if (
      bookingForm.getFieldError("vehicleRegNo")?.length === 0 &&
      value !== ""
    ) {
      dispatch(
        getCustomersByRegNumber(navigate, {
          regNumber: value,
          brandCode: selectedBrand?.brandCode,
        }),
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
      }),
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
        : null,
      subStatusCode: selectedSubStatusCode || "",
      sendSmsToCustomer,
      brandCode: selectedBrand?.brandCode,
    };

    requestData["id"] = appointmentDetail.id;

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
    requestData["extraServiceHours"] = bookingFormValues.extraServiceHours
      ? bookingFormValues.extraServiceHours.toString()
      : "0";

    await dispatch(updateBooking(navigate, requestData));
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
    return (
      <>
        <Row gutter={16} style={{ marginTop: "16px" }}>
          <Col span={10}>
            <Card>
              <Text strong>Service Center:</Text>
              <div style={{ marginBottom: "16px" }}>
                {selectedBrand && selectedServiceCenter && (
                  <Select
                    style={{ width: "100%" }}
                    value={selectedServiceCenter.code}
                    onChange={(value) => {
                      const selected = selectedBrand.serviceCenters.find(
                        (item) => item.code === value,
                      );
                      setSelectedServiceCenter(selected);
                    }}
                    options={selectedBrand.serviceCenters.map(
                      (serviceCenter) => ({
                        value: serviceCenter.code,
                        label: serviceCenter.name,
                      }),
                    )}
                  />
                )}
              </div>
              <Text strong>Date:</Text>
              <ReactDatePicker
                selected={selectedDate ? new Date(selectedDate) : new Date()}
                inline
                minDate={moment().toDate()}
                calendarContainer={DatePickerContainer}
                dateFormat="YYYY-MM-DD"
                onChange={(date) => {
                  const formatDate = moment(date).format("YYYY-MM-DD");
                  setSelectedDate(formatDate);
                  const searchParams = new URLSearchParams(location.search);
                  searchParams.delete("slotCode");
                  searchParams.delete("date");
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
                          morningSlots[morningSlots.length - 1].startTime,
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
                          afternoonSlots[afternoonSlots.length - 1].startTime,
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
        {/* {customerHistoryLoading ? (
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
        )} */}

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
                      filterOption={(input, option) => {
                        return (
                          option.children
                            .toLowerCase()
                            .indexOf(input.toLowerCase()) >= 0
                        );
                      }}
                      onChange={(value) => {
                        const advisor = serviceAdvisors.find(
                          (item) => item.userId === value,
                        );
                        setSelectedServiceAdvisor(advisor);
                      }}
                    >
                      {serviceAdvisors.map((serviceAdvisor) => {
                        const isAvailable = availableServiceAdvisors.find(
                          (advisor) => advisor.userId === serviceAdvisor.userId,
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
                          (item) => item.id === value,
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
                            initialDateHours - selectedHours < 0 ? "red" : "",
                        }}
                      >{`Remaining: ${convertFloatToHoursMinutes(
                        initialDateHours - selectedHours,
                      )}`}</Text>
                    }
                    rules={[
                      {
                        required: true,
                        message: "Please select Vehicle Service Operations",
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
                              {operation.timeHours !== 0 ? (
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
                          (item) => item.code === value,
                        );
                        setSelectedBookingStatus(status);
                        setSendSmsToCustomer(false);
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
                        filterOption={(input, option) => {
                          return (
                            option.children
                              .toLowerCase()
                              .indexOf(input.toLowerCase()) >= 0
                          );
                        }}
                        onChange={(value) => {
                          setSelectedSubStatusCode(value);
                        }}
                      >
                        {subStatusState.list.map((subStatus) => {
                          return (
                            <Select.Option
                              key={subStatus.code}
                              value={subStatus.code}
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
          title="Appointment Updated Successfully!"
          extra={[
            <Button
              type="primary"
              key="bookings"
              onClick={() => {
                navigate("/add-booking", { replace: true });
                window.location.reload();
              }}
            >
              Book New Appointment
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
                Update Appointment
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
                      loading={updateBookingLoading}
                      style={{
                        width: "100%",
                      }}
                      onClick={() => submitCustomerForm()}
                    >
                      {"Update"}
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
        onSelectCustomer={onVehicleRegNumberTagClick}
      />
    </>
  );
};

export default UpdateBooking;
