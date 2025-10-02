import React, { useEffect, useRef, useState } from "react";
import "./user_booking.css";
import {
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Empty,
  Form,
  Input,
  Layout,
  message,
  Row,
  Select,
  theme,
  Typography,
  Grid,
  Spin,
} from "antd";

import dayjs from "dayjs";
import bgImage from "../../assets/images/user_booking_image.jpg";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  customerOTPVerify,
  customerSendOTP,
  getAvailableSlotsFetch,
  getBookingTransactionsByDateAndServiceCenter,
  getMasterHolidaysByMonth,
  getServiceCentersFetch,
  getServiceStaff,
  getStaffHolidaysByServiceCenter,
  getVehicleModelsFetch,
  getVehicleOprationsAction,
  getVehicleOprationsByMillageAction,
  searchCustomersByMobileRegOrVinNumber,
  getServiceCenterEmployeeLeaves,
  createNewPublicBooking,
  getRamadanPeriod,
  getBrandsAction,
  setSelectedBrand,
} from "../../redux/actions";
import {
  getAvailableTechniciansByDate,
  getTechniciansTotalAvailableTime,
  getTransactionsBookedHoursByDate,
  getTransactionsByDate,
  padTo2Digits,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  RightOutlined,
} from "@ant-design/icons";
import types from "../../redux/types";
import { rolesConstants } from "../../constants";

import moment from "moment";
import { useLocation } from "react-router-dom";

var isBetween = require("dayjs/plugin/isBetween");
dayjs.extend(isBetween);

const { useBreakpoint } = Grid;
const { Content } = Layout;
const { Title, Text } = Typography;

const UserBooking = () => {
  const location = useLocation();
  const screens = useBreakpoint();
  const {
    token: { colorPrimary, colorSuccess, colorError, colorInfo },
  } = theme.useToken();

  const [mobileNumberForm] = Form.useForm();
  const [otpForm] = Form.useForm();
  const [userForm] = Form.useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dateFormat = "YYYY-MM-DD";
  const queryParams = new URLSearchParams(location.search);
  const brandCodeFromQuery = queryParams.get("brandCode");

  const { loading: brandsLoading, list: brands } = useSelector(
    (state) => state.brands
  );

  const { loading: availableSlotsLoading, list: availableSlots } = useSelector(
    (state) => state.availableTimeSlots
  );

  const { loading: vehicleModelsLoading, list: vehicleModels } = useSelector(
    (state) => state.vehicleModels
  );

  const { loading: serviceCentersLoading, list: serviceCenters } = useSelector(
    (state) => state.serviceCenters
  );

  const { loading: vehicleOperationsLoading, list: vehicleOperations } =
    useSelector((state) => state.vehicleOperations);

  const { loading: serviceCenterStaffLoading, list: serviceCenterStaff } =
    useSelector((state) => state.serviceCenterStaff);

  const { loading: staffHolidaysLoading, list: staffHolidays } = useSelector(
    (state) => state.staffHolidays.byMonthAndServiceCenter
  );

  const {
    loading: serviceCenterEmployeesLeavesLoading,
    list: serviceCenterEmployeesLeaves,
  } = useSelector((state) => state.serviceCenterEmployeesLeaves);

  const { byDateAndServiceCenter: byDateAndServiceCenterBookings } =
    useSelector((state) => state.bookingTransactions);

  const { loading: ramadanPeriodLoading, data: ramadanPeriod } = useSelector(
    (state) => state.ramadanPeriod
  );

  const {
    otpSentLoading,
    otpSentSuccess,
    otpVerifyLoading,
    otpVerifySuccess,
    bookingLoading,
    bookingSuccess,
    bookingErrorMessage,
  } = useSelector((state) => state.publicUserBooking);

  const { loading: bookingTransactionsLoading, list: bookingTransactions } =
    byDateAndServiceCenterBookings;

  const { loading: customerLoading, data: customer } = useSelector(
    (state) => state.customerDetail
  );
  const {
    loading: vehicleOperationsByMillageLoading,
    list: vehicleOperationsByMillage,
  } = useSelector((state) => state.vehicleOperationsByMillage);

  const [selectedDate, setSelectedDate] = useState(dayjs().format(dateFormat));
  const [screenSelectedBrand, setScreenSelectedBrand] = React.useState(null);
  const [filteredServiceCenters, setFilteredServiceCenters] = React.useState(
    []
  );
  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);

  const [serviceAdvisors, setServiceAdvisors] = React.useState([]);
  const [serviceTechnicians, setServiceTechnicians] = React.useState([]);
  const [serviceCenterEmployeeIds, setServiceCenterEmployeeIds] =
    React.useState([]);

  const [initialRemainingHours, setInitialRemainingHours] = React.useState(0);
  const [remainingHours, setRemainingHours] = React.useState(0);
  const [whatsappChanged, setWhatsappChanged] = React.useState(false);
  const [searchBy, setSearchBy] = React.useState("");
  const [userPhoneNumber, setUserPhoneNumber] = React.useState(null);
  const [step, setStep] = React.useState(1);
  const [selectedVehicleModel, setSelectedVehicleModel] = React.useState(null);
  const [kmReading, setkmReading] = React.useState("");

  const [timeLeft, setTimeLeft] = useState(0);
  const otpInputRef = useRef(null);

  React.useEffect(() => {
    dispatch(getBrandsAction(navigate));
  }, [dispatch, navigate]);

  React.useEffect(() => {
    if (brands && brands.length) {
      let brand;
      if (brandCodeFromQuery) {
        brand = brands.find(
          (b) =>
            b.brandCode?.toLowerCase() === brandCodeFromQuery.toLowerCase() ||
            b.code?.toLowerCase() === brandCodeFromQuery.toLowerCase()
        );
      }
      if (!brand) {
        brand = brands[0];
      }
      dispatch(setSelectedBrand(brand));
      setScreenSelectedBrand(brand);
      // Sync the form field with the selected brand
      mobileNumberForm.setFieldsValue({
        brandCode: brand.brandCode,
      });
    }
  }, [brands, brandCodeFromQuery, mobileNumberForm, dispatch]);

  React.useEffect(() => {
    if (screenSelectedBrand) {
      dispatch(getVehicleModelsFetch(navigate, screenSelectedBrand.brandCode));
      dispatch(getServiceCentersFetch(navigate, screenSelectedBrand.brandCode));
      dispatch(
        getVehicleOprationsAction(navigate, screenSelectedBrand.brandCode)
      );
      dispatch(
        getVehicleOprationsByMillageAction(
          navigate,
          screenSelectedBrand.brandCode
        )
      );
      const currentYear = dayjs().year();
      dispatch(getRamadanPeriod(navigate, currentYear));
    }
  }, [dispatch, navigate, screenSelectedBrand]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setTimeout(0);
    }
  }, [timeLeft]);

  React.useEffect(() => {
    if (serviceCenters.length) {
      setSelectedServiceCenter(serviceCenters[0]);
      userForm.setFieldsValue({
        serviceCenterCode: serviceCenters[0].code,
      });
      setFilteredServiceCenters(serviceCenters);
    }
  }, [userForm, serviceCenters]);

  React.useEffect(() => {
    if (screenSelectedBrand && selectedServiceCenter) {
      dispatch(
        getServiceStaff(
          navigate,
          selectedServiceCenter.code,
          screenSelectedBrand.brandCode
        )
      );
    }
  }, [dispatch, navigate, selectedServiceCenter, screenSelectedBrand]);

  React.useEffect(() => {
    if (screenSelectedBrand && selectedDate && selectedServiceCenter) {
      const code = selectedServiceCenter.code;
      const fdate = dayjs(selectedDate).format("MMM,DD YYYY");
      const startDate = dayjs(selectedDate).format("YYYY-MM-DD");
      const endDate = dayjs(selectedDate).format("YYYY-MM-DD");
      userForm.setFieldsValue({
        slotCode: null,
      });
      dispatch(
        getBookingTransactionsByDateAndServiceCenter(navigate, {
          startDate,
          endDate,
          serviceCenterCode: code,
          brandCode: screenSelectedBrand?.brandCode,
        })
      );
      dispatch(
        getAvailableSlotsFetch(
          navigate,
          fdate,
          code,
          screenSelectedBrand.brandCode
        )
      );

      dispatch(
        getStaffHolidaysByServiceCenter(
          navigate,
          startDate,
          code,
          screenSelectedBrand.brandCode,
          "date"
        )
      );

      dispatch(
        getMasterHolidaysByMonth(
          navigate,
          screenSelectedBrand.brandCode,
          startDate,
          "date"
        )
      );
    }
  }, [
    dispatch,
    navigate,
    screenSelectedBrand,
    screenSelectedBrand?.brandCode,
    selectedDate,
    selectedServiceCenter,
    userForm,
  ]);

  React.useEffect(() => {
    if (
      selectedDate &&
      serviceCenterEmployeeIds.length &&
      screenSelectedBrand
    ) {
      const date = dayjs(selectedDate).format("YYYY-MM-DD");
      const obj = {
        date: date,
        employeeIds: serviceCenterEmployeeIds,
        brandCode: screenSelectedBrand.brandCode,
      };
      dispatch(getServiceCenterEmployeeLeaves(navigate, obj, "date"));
    }
  }, [
    dispatch,
    navigate,
    selectedDate,
    serviceCenterEmployeeIds,
    screenSelectedBrand,
  ]);

  React.useEffect(() => {
    const employeeIds = [];
    if (serviceCenterStaff.length) {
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
    }
  }, [serviceCenterStaff]);

  React.useEffect(() => {
    if (selectedDate && serviceTechnicians.length) {
      const availableTechnicians = serviceTechnicians.filter((technician) => {
        return !staffHolidays.find(
          (holiday) =>
            holiday.userId === technician.userId &&
            holiday.date === selectedDate
        );
      });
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
      const transactions = bookingTransactions.filter(
        (bookingTransaction) => bookingTransaction.bookingDate === selectedDate
      );
      let dateBookedHours = 0;
      for (var transaction of transactions) {
        let transactionDoneTime = 0;
        const transactionOperations = transaction.vehicleOperations;
        transactionDoneTime = transactionOperations.reduce(
          (accumulator, operationItem) => {
            return (accumulator += operationItem.timeHours);
          },
          0
        );
        dateBookedHours += transactionDoneTime;
      }
      const remainingHours = techniciansAvailableTime - dateBookedHours;
      setRemainingHours(remainingHours);
      setInitialRemainingHours(remainingHours);
    } else {
      setRemainingHours(0);
      setInitialRemainingHours(0);
    }
  }, [
    selectedDate,
    staffHolidays,
    serviceTechnicians,
    bookingTransactions,
    ramadanPeriod,
  ]);

  useEffect(() => {
    if (step === 1 && otpSentSuccess) {
      setStep(2);
    }
  }, [step, otpSentSuccess]);

  useEffect(() => {
    if (step === 2) {
      if (otpSentSuccess) {
        setTimeLeft(30);
        otpInputRef.current?.focus();
      }
      if (otpVerifySuccess) {
        dispatch(
          searchCustomersByMobileRegOrVinNumber(navigate, {
            mobileNumber: userPhoneNumber,
            brandCode: screenSelectedBrand?.brandCode,
          })
        );
        setStep(3);
      }
    }
  }, [
    dispatch,
    navigate,
    userPhoneNumber,
    step,
    otpVerifySuccess,
    otpSentSuccess,
    screenSelectedBrand,
  ]);

  React.useEffect(() => {
    if (customer && step === 3) {
      const vehicleModelCode = customer.vehicleModelCode
        ? Number(customer.vehicleModelCode)
        : "";
      const model = vehicleModels.find((item) => item.id === vehicleModelCode);
      setSelectedVehicleModel(model);
      setkmReading(customer.kmReading);
      const formDataValues = {
        customerMobile: customer.customerMobile
          ? customer.customerMobile
          : userPhoneNumber,
        customerName: customer.customerName,
        vehicleRegNo: customer.vehicleRegNo,
        vinNumber: customer.vinNumber,
        customerEmail: customer.customerEmail,
        customerWhatsappNumber: customer.customerWhatsappNumber
          ? customer.customerWhatsappNumber
          : customer.mobileNumber
          ? customer.mobileNumber
          : userPhoneNumber,
        vehicleModelId: vehicleModelCode,
        vehicleModelYear: customer.vehicleModelYear,
        KmReading: customer.kmReading,
      };
      userForm.setFieldsValue(formDataValues);
    }
  }, [step, userForm, searchBy, customer, vehicleModels, userPhoneNumber]);

  useEffect(() => {
    if (bookingSuccess) {
      setStep(4);
    }
  }, [bookingSuccess]);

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

  const submitForm = async (values) => {
    const requestData = {
      ...values,
      date: values.date.format("MMM,DD YYYY"),
      location: selectedServiceCenter.code,
      timeslot: values.slotCode,
      vehicleModel: values.vehicleModelId.toString(),
      vehicleModelYear: values.vehicleModelYear.toString(),
      sendSmsToCustomer: true,
      isPublicUser: true,
      brandCode: screenSelectedBrand.brandCode,
    };

    const searchedVehicleOperations = vehicleOperationsByMillage.filter(
      (item) => {
        return (
          item.vehicleModelType === selectedVehicleModel.type &&
          requestData["KmReading"] >= item.fromKmMillage &&
          requestData["KmReading"] <= item.toKmMillage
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
    const defaultId = 3;
    let defaultHours = 0;
    const defaultOperation = vehicleOperations.find(
      (item) => item.id === defaultId
    );
    if (defaultOperation) {
      defaultHours = defaultOperation.timeHours;
    }
    requestData["vehicleOperationIds"] = searchedVehicleOperationIds.length
      ? searchedVehicleOperationIds
      : [defaultId];
    const selectedTimeHours = searchedHours ? searchedHours : defaultHours;
    const dateTransactions = getTransactionsByDate(
      bookingTransactions,
      selectedDate
    );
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
    const dateBookedHours = getTransactionsBookedHoursByDate(dateTransactions);
    const technicianRemainingHours = techniciansAvailableTime - dateBookedHours;
    if (technicianRemainingHours < selectedTimeHours) {
      message.error(
        "Unfortunately, booking can not be done on this date, please change the date and slot and try again."
      );
      return;
    }
    dispatch(createNewPublicBooking(navigate, requestData));
    const startDate = dayjs(selectedDate).format("YYYY-MM-DD");
    const endDate = dayjs(selectedDate).format("YYYY-MM-DD");
    dispatch(
      getBookingTransactionsByDateAndServiceCenter(navigate, {
        startDate,
        endDate,
        serviceCenterCode: selectedServiceCenter.code,
        brandCode: screenSelectedBrand?.brandCode,
      })
    );
  };

  const handleResendOTP = () => {
    const payload = {
      mobileNumber: `971${userPhoneNumber}`,
      brandCode: screenSelectedBrand?.brandCode,
    };
    dispatch(customerSendOTP(navigate, payload)); // Resend OTP action
  };

  if (brandsLoading || !screenSelectedBrand) {
    return (
      <Layout>
        <Content
          style={{
            height: "100vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
            background: `url(${bgImage})`,
            backgroundSize: "cover",
          }}
        >
          <Spin size="large" style={{ marginBottom: "16px" }} />
          <Typography.Text>Loading brands, please wait...</Typography.Text>
        </Content>
      </Layout>
    );
  }

  const renderStepOne = () => {
    return (
      <Form
        form={mobileNumberForm}
        layout="vertical"
        className="row-col"
        autoComplete="off"
        scrollToFirstError={true}
        onFinish={(values) => {
          const payload = {
            mobileNumber: `971${values.verifyMobileNumber}`,
            brandCode: screenSelectedBrand?.brandCode,
          };
          setUserPhoneNumber(values.verifyMobileNumber);
          dispatch(customerSendOTP(navigate, payload));
        }}
      >
        <Row>
          <Col span={24}>
            <Form.Item
              style={{ marginBottom: 4 }}
              label="Vehicle Brand"
              name="brandCode"
              rules={[
                {
                  required: true,
                  message: "Please select Vehicle Brand!",
                },
              ]}
            >
              <Select
                size="large"
                value={
                  screenSelectedBrand
                    ? screenSelectedBrand.brandCode
                    : undefined
                }
                onChange={(value) => {
                  const brand = brands.find((item) => item.brandCode === value);
                  setScreenSelectedBrand(brand);
                  dispatch(setSelectedBrand(brand));
                }}
              >
                {brands.map((brand) => (
                  <Select.Option key={brand.brandCode} value={brand.brandCode}>
                    {brand.brandName}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Form.Item
              label="Mobile Number"
              name="verifyMobileNumber"
              type="text"
              rules={[
                {
                  required: true,
                  message: "Please input Mobile Number",
                },
                // {
                //   pattern: /^(?:2|3|4|6|7|9|50|51|52|55|56|57|58|59)[0-9]{7}$/,
                //   message: "Please enter a valid Mobile number",
                // },
              ]}
            >
              <Input
                autoFocus={true}
                size="large"
                addonBefore="+971"
                type="number"
                placeholder="Mobile Number(9 Digits) e.g; 50xxxxxxx"
                count={{
                  show: true,
                  len: 9,
                }}
                onChange={(e) => {
                  if (!whatsappChanged) {
                    userForm.setFieldsValue({
                      customerWhatsappNumber: e.target.value,
                    });
                  }
                }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Form.Item style={{ marginBottom: "0px" }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={otpSentLoading}
              >
                Send OTP
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    );
  };
  const renderStepTwo = () => {
    return (
      <Form
        form={otpForm}
        layout="vertical"
        className="row-col"
        autoComplete="off"
        scrollToFirstError={true}
        onFinish={(values) => {
          if (!/^\d*$/.test(values.otp)) {
            message.error(
              "Invalid OTP, Please enter the four digits valid OTP."
            );
            return;
          }
          const payload = {
            mobileNumber: `971${userPhoneNumber}`,
            otp: values.otp,
          };
          dispatch(customerOTPVerify(navigate, payload));
        }}
      >
        <Row style={{ textAlign: "left" }}>
          <Col span={24}>
            <Text italic>
              A FOUR digits OTP has been sent to this mobile number
              <Text strong> +971{userPhoneNumber}</Text>, please check your
              Phone and enter the OTP here.
            </Text>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Form.Item
              label="OTP"
              name="otp"
              type="text"
              rules={[
                {
                  required: true,
                  message: "Please enter four digits OTP",
                },
                { len: 4, message: "OTP must be four digits." },
              ]}
              style={{ marginBottom: 8 }}
            >
              <Input.OTP
                ref={otpInputRef}
                length={4}
                autoFocus={true}
                size="large"
                type="tel"
                pattern="[0-9]*"
                placeholder="Enter OTP"
                count={{
                  show: true,
                  len: 4,
                }}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row style={{ marginBottom: 16, textAlign: "center" }} justify="center">
          <Col span={24}>
            {timeLeft > 0 ? (
              <>
                <Text>{`Resend OTP In : `}</Text>
                <Text
                  strong
                  style={{ color: colorPrimary }}
                >{`${timeLeft} Seconds`}</Text>
              </>
            ) : (
              <>
                <Text>{`Didn't get the code? `}</Text>
                <Text
                  disabled={otpSentLoading}
                  strong
                  underline
                  onClick={otpSentLoading ? () => null : handleResendOTP}
                  style={{
                    color: colorPrimary,
                    cursor: otpSentLoading ? "not-allowed" : "pointer",
                  }}
                >
                  {otpSentLoading
                    ? "Sending OTP, Please wait..."
                    : "Clik to resend"}
                </Text>
              </>
            )}
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Form.Item style={{ marginBottom: "0px" }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={otpVerifyLoading}
              >
                SUBMIT
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    );
  };

  const renderStepThree = () => {
    const isSmallScreen = screens.xs;
    return (
      <Form
        form={userForm}
        layout="vertical"
        className="row-col"
        autoComplete="off"
        scrollToFirstError={true}
        initialValues={{
          date: dayjs(selectedDate, dateFormat),
        }}
        onFinish={submitForm}
      >
        <Row>
          <Col span={24}>
            <Form.Item
              style={{ marginBottom: 4 }}
              label="Mobile Number"
              labelStyle={{ fontSize: "10px" }}
              name="customerMobile"
              type="text"
              rules={[
                {
                  required: true,
                  message: "Please input Mobile Number",
                },
                // {
                //   pattern: /^(?:2|3|4|6|7|9|50|51|52|55|56|57|58|59)[0-9]{7}$/,
                //   message: "Please enter a valid Mobile number",
                // },
              ]}
            >
              <Input
                disabled={true}
                size={isSmallScreen ? "middle" : "large"}
                addonBefore="+971"
                type="number"
                placeholder="Mobile Number(9 Digits) e.g; 50xxxxxxx"
                count={{
                  show: true,
                  len: 9,
                }}
                onChange={(e) => {
                  if (!whatsappChanged) {
                    userForm.setFieldsValue({
                      customerWhatsappNumber: e.target.value,
                    });
                  }
                }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Form.Item
              style={{ marginBottom: 4 }}
              label="Whatsapp Number"
              name="customerWhatsappNumber"
              autoFocus={true}
              rules={[
                {
                  required: true,
                  message: "Please input Whatsapp number!",
                },
                // {
                //   pattern: /^(?:2|3|4|6|7|9|50|51|52|55|56|57|58|59)[0-9]{7}$/,
                //   message: "Please enter a valid Whatsapp number",
                // },
              ]}
            >
              <Input
                // size="large"
                size={isSmallScreen ? "middle" : "large"}
                addonBefore="+971"
                type="number"
                placeholder="Whatsapp Number(9 Digits) e.g; 503817063"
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
              style={{ marginBottom: 4 }}
              label="Full Name"
              name="customerName"
              type="text"
              rules={[
                {
                  required: true,
                  message: "Please input Full Name!",
                },
              ]}
            >
              <Input
                // size="large"
                size={isSmallScreen ? "middle" : "large"}
                placeholder="Full Name"
              />
            </Form.Item>
          </Col>
        </Row>

        <Row>
          <Col span={24}>
            <Form.Item
              style={{ marginBottom: 4 }}
              label="Email Address"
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
              <Input
                // size="large"
                size={isSmallScreen ? "middle" : "large"}
                placeholder="Email Address"
              />
            </Form.Item>
          </Col>
        </Row>

        {selectedServiceCenter && (
          <Row>
            <Col span={24}>
              <Form.Item
                style={{ marginBottom: 4 }}
                label="Service Center"
                name="serviceCenterCode"
                rules={[
                  {
                    required: true,
                    message: "Please select ServiceCenter!",
                  },
                ]}
              >
                <Select
                  // defaultValue={selectedServiceCenter.code}
                  // size="large"
                  size={isSmallScreen ? "middle" : "large"}
                  placeholder="Service Center"
                  onChange={(value) => {
                    const center = filteredServiceCenters.find(
                      (item) => item.code === value
                    );
                    setSelectedServiceCenter(center);
                  }}
                >
                  {filteredServiceCenters.map((serviceCenter) => {
                    return (
                      <Select.Option value={serviceCenter.code}>
                        {serviceCenter.name}
                      </Select.Option>
                    );
                  })}
                </Select>
              </Form.Item>
            </Col>
          </Row>
        )}
        <Row>
          <Col span={24}>
            <Form.Item
              style={{ marginBottom: 4 }}
              label="Vehicle Registeration Number"
              name="vehicleRegNo"
              type="text"
              rules={[
                {
                  required: true,
                  message: "Please input Vehicle Registeration Number!",
                },
              ]}
            >
              <Input
                // size="large"
                size={isSmallScreen ? "middle" : "large"}
                placeholder="Vehicle Registeration Number"
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Form.Item
              style={{ marginBottom: 4 }}
              label="Vehicle Identification Number(VIN NUMBER)"
              name="vinNumber"
              type="text"
              rules={[
                {
                  required: true,
                  message: "Please input Vehicle Identification Number!",
                },
              ]}
            >
              <Input
                placeholder="Vehicle Identification Number"
                // disabled={customerLoading}
                // onPressEnter={(e) => {
                //   setSearchBy("VIN_NUMBER");
                //   const value = e.target.value;
                //   if (
                //     userForm.getFieldError("vinNumber")?.length === 0 &&
                //     value !== ""
                //   ) {
                //     dispatch(
                //       searchCustomersByMobileRegOrVinNumber(
                //         navigate,
                //         null,
                //         null,
                //         value
                //       )
                //     );
                //   }
                // }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Form.Item
              style={{ marginBottom: 4 }}
              label="Vehicle Model"
              name="vehicleModelId"
              rules={[
                {
                  required: true,
                  message: "Please select Vehicle Model!",
                },
              ]}
            >
              <Select
                // size="large"
                size={isSmallScreen ? "middle" : "large"}
                placeholder="Vehicle Model"
                onChange={(value) => {
                  const model = vehicleModels.find((item) => item.id === value);
                  setSelectedVehicleModel(model);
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
              style={{ marginBottom: 4 }}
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
              <Input
                // size="large"
                size={isSmallScreen ? "middle" : "large"}
                type="number"
                placeholder="Vehicle Model Year"
              />
            </Form.Item>
          </Col>
        </Row>

        <Row>
          <Col span={24}>
            <Form.Item
              style={{ marginBottom: 4 }}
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
                // size="large"
                size={isSmallScreen ? "middle" : "large"}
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
        <Row>
          <Col span={24}>
            <Form.Item
              style={{ marginBottom: 4 }}
              label="Service Date"
              name="date"
              rules={[
                {
                  required: true,
                  message: "Please select date!",
                },
              ]}
            >
              <DatePicker
                allowClear={false}
                // defaultValue={dayjs(selectedDate, dateFormat)}
                // size="large"
                disabledDate={(current) => {
                  let customDate = moment().format("YYYY-MM-DD");
                  return current && current < moment(customDate, "YYYY-MM-DD");
                }}
                size={isSmallScreen ? "middle" : "large"}
                style={{ width: "100%" }}
                onChange={(date, dateString) => {
                  const todayDate = date.date();
                  const month = date.month() + 1;
                  const year = date.year();
                  const dateStr = `${padTo2Digits(year)}-${padTo2Digits(
                    month
                  )}-${padTo2Digits(todayDate)}`;
                  setSelectedDate(dateStr);
                }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Form.Item
              style={{ marginBottom: 4 }}
              label="Select Time Slot"
              name="slotCode"
              rules={[
                {
                  required: true,
                  message: "Please select time slot!",
                },
              ]}
            >
              <Select
                // size="large"
                size={isSmallScreen ? "middle" : "large"}
                placeholder={
                  availableSlotsLoading
                    ? "Loading Time Slots, Please Wait..."
                    : "Select Time Slot"
                }
                disabled={availableSlotsLoading}
                loading={availableSlotsLoading}
                notFoundContent={
                  <div
                    style={{
                      padding: "16px 0px",
                      textAlign: "center",
                    }}
                  >
                    <Empty
                      description={
                        <div class="ant-empty-description">
                          <span>{`No slot available at `}</span>
                          <span
                            style={{ color: colorPrimary, fontWeight: "600" }}
                          >
                            {selectedServiceCenter &&
                              selectedServiceCenter.name}
                          </span>
                          <span>{` on `}</span>
                          <span
                            style={{ color: colorPrimary, fontWeight: "600" }}
                          >
                            {dayjs(selectedDate).format("MMM, DD YYYY")}.
                          </span>
                        </div>
                      }
                    />
                  </div>
                }
              >
                {availableSlots.map((slot) => {
                  return (
                    <Select.Option value={slot.code}>
                      {twenty4HourTo12Hour(slot.startTime)}
                    </Select.Option>
                  );
                })}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row className="terms-row">
          <Col span={24}>
            <Text>
              I agree to receive emails or SMS messages from Inter Emirates
              Motors. By joining via SMS or Email, I agree to receive recurring
              marketing messages from Inter Emirates Motors on the mobile number
              or email id provided. View our Terms of Service and Privacy
            </Text>
          </Col>
        </Row>

        <Row>
          <Col>
            <Form.Item
              style={{ marginBottom: 4 }}
              name="terms_checked"
              valuePropName="checked"
              rules={[
                {
                  required: true,
                  message: "Please check the terms to proceed!",
                },
              ]}
            >
              <Checkbox>I Agree</Checkbox>
            </Form.Item>
          </Col>
        </Row>

        {bookingErrorMessage && (
          <Row>
            <Col span={24} style={{ display: "flex", flexDirection: "column" }}>
              <Text strong style={{ color: colorError, marginBottom: 8 }}>
                {bookingErrorMessage}
              </Text>
              {screenSelectedBrand?.userBookingNumber && (
                <Text strong style={{ color: colorInfo, marginBottom: 8 }}>
                  {`For Further assistance please contact us on ${screenSelectedBrand.userBookingNumber}`}
                </Text>
              )}
            </Col>
          </Row>
        )}
        <Row>
          <Col span={24}>
            <Form.Item style={{ marginBottom: "0px" }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={bookingLoading}
              >
                SUBMIT
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    );
  };

  const renderForms = () => {
    return (
      <Card
        title={
          step === 2 && (
            <div
              style={{
                display: "flex",
                justifyContent: "flex-start",
                cursor: "pointer",
              }}
              onClick={() => {
                dispatch({
                  type: types.CUSTOMER_SEND_OTP_RESET,
                });
                setStep(step - 1);
              }}
            >
              <ArrowLeftOutlined style={{ color: colorPrimary }} />
              <Text style={{ marginLeft: 4, color: colorPrimary }}>
                Go Back
              </Text>
            </div>
          )
        }
        style={{ borderRadius: "2px" }}
      >
        <div style={{ display: step === 1 ? "" : "none" }}>
          {renderStepOne()}
        </div>
        <div style={{ display: step === 2 ? "" : "none" }}>
          {renderStepTwo()}
        </div>
        <div style={{ display: step === 3 ? "" : "none" }}>
          {renderStepThree()}
        </div>
        <div style={{ display: step === 4 ? "" : "none" }}>
          {renderBookingSuccess()}
        </div>

        {step === 3 &&
          (availableSlotsLoading ||
            vehicleModelsLoading ||
            staffHolidaysLoading ||
            serviceCentersLoading ||
            vehicleOperationsLoading ||
            serviceCenterStaffLoading ||
            bookingTransactionsLoading ||
            vehicleOperationsByMillageLoading ||
            serviceCenterEmployeesLeavesLoading ||
            customerLoading) && (
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                backgroundColor: "rgba(255, 255, 255, 0.7)",
                zIndex: 1000,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "column",
              }}
            >
              <Spin style={{ marginBottom: "16px" }} />{" "}
              {/* Spinner with margin */}
              <Typography.Text>Loading, please wait...</Typography.Text>{" "}
              {/* Loading text */}
            </div>
          )}
      </Card>
    );
  };

  const renderBookingSuccess = () => {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <CheckCircleOutlined
          style={{ fontSize: "100px", color: colorSuccess }}
        />
        <Text style={{ marginTop: "16px", fontSize: "18px" }} strong>
          Your Booking has been successfully completed!
        </Text>
        <div>
          <Button
            type="primary"
            style={{
              marginTop: "12px",
              // color: colorPrimary,
              paddingRight: 16,
              paddingLeft: 16,
            }}
            onClick={() => {
              // mobileNumberForm.resetFields();
              // mobileNumberForm.setFieldsValue({
              //   brandCode: selectedServiceCenter.brandCode,
              // });
              // otpForm.resetFields();
              // userForm.resetFields();
              // setSelectedDate(dayjs().format(dateFormat));
              // userForm.setFieldValue("date", dayjs());
              // // setSelectedServiceCenter(null);
              // setSelectedVehicleModel(null);
              // setWhatsappChanged(false);
              // setStep(1);
              // dispatch({
              //   type: types.CUSTOMER_SEND_OTP_RESET,
              // });
              // dispatch({
              //   type: types.CUSTOMER_VERIFY_OTP_RESET,
              // });
              // dispatch({
              //   type: types.AVAILABLE_SLOTS_RESET,
              // });
              // dispatch({
              //   type: types.PUBLIC_BOOKING_CREATE_RESET,
              // });

              window.location.reload();
            }}
          >
            Continue
            <RightOutlined style={{ fontSize: "12px" }} />
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Layout>
      <Content
        style={{
          height: step === 3 ? "100%" : "100vh",
          background: `url(${bgImage})`,
          backgroundSize: "cover",
        }}
      >
        <Row justify="center">
          <Col span={16}>
            <div
              className="public-header"
              style={{
                background: "transparent",
              }}
            >
              <div className="demo-logo" />
            </div>
          </Col>
        </Row>
        <Row justify="center" className="content-row">
          <Col xs={24} sm={24} md={24} lg={20} xl={16}>
            <Row gutter={16}>
              <Col xs={24} sm={24} md={12} lg={12} xl={12}>
                <Row>
                  <Col span={24}>
                    <Title className="page-title">Book a Service</Title>
                  </Col>
                  {screens.xs && (
                    <Col span={24} className="mobile-forms">
                      {renderForms()}
                    </Col>
                  )}

                  <Col span={24}>
                    <div className="page-desc">
                      <Text strong style={{ fontSize: "18px" }}>
                        {screenSelectedBrand?.userBookingText}
                      </Text>
                    </div>
                  </Col>
                </Row>

                <div className="page-desc-tc" style={{ margin: "10px 0px" }}>
                  <Text italic>T&C*:</Text>
                </div>
                <div className="page-desc-tc" style={{ margin: "10px 0px" }}>
                  <Text italic style={{ fontSize: "18px" }}>
                    {screenSelectedBrand?.userBookingTC}
                  </Text>
                </div>
                {screenSelectedBrand?.userBookingNumber && (
                  <div className="page-desc-tc" style={{ margin: "10px 0px" }}>
                    <Text italic style={{ fontSize: "18px" }}>
                      {`For Further assistance please contact us on ${screenSelectedBrand?.userBookingNumber}`}
                    </Text>
                  </div>
                )}
              </Col>
              {!screens.xs && (
                // <Col span={24} className="web-forms">
                //   {renderForms()}
                // </Col>

                <Col
                  xs={24}
                  sm={24}
                  md={12}
                  lg={12}
                  xl={12}
                  className="web-forms"
                >
                  <Card style={{ borderRadius: "2px" }}>{renderForms()}</Card>
                </Col>
              )}
            </Row>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};
export default UserBooking;
