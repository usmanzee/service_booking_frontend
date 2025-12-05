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
  Steps,
  Divider,
} from "antd";

import dayjs from "dayjs";
import bgImage from "../../assets/images/user_booking_image.jpg";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  customerOTPVerify,
  customerSendOTP,
  getAvailableSlotsFetch,
  getServiceCentersFetch,
  getVehicleModelsFetch,
  createNewPublicBooking,
  getBrandsAction,
  setSelectedBrand,
} from "../../redux/actions";
import {
  padTo2Digits,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  RightOutlined,
  UserOutlined,
  CarOutlined,
  CalendarOutlined,
  CheckOutlined,
} from "@ant-design/icons";
import types from "../../redux/types";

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

  const {
    otpSentLoading,
    otpSentSuccess,
    otpVerifyLoading,
    otpVerifySuccess,
    bookingLoading,
    bookingSuccess,
    bookingErrorMessage,
  } = useSelector((state) => state.publicUserBooking);

  const { loading: customerLoading, data: customer } = useSelector(
    (state) => state.customerDetail
  );

  const [selectedDate, setSelectedDate] = useState(dayjs().format(dateFormat));
  const [screenSelectedBrand, setScreenSelectedBrand] = React.useState(null);
  const [filteredServiceCenters, setFilteredServiceCenters] = React.useState(
    []
  );
  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);

  const [whatsappChanged, setWhatsappChanged] = React.useState(false);
  const [userPhoneNumber, setUserPhoneNumber] = React.useState(null);
  const [step, setStep] = React.useState(1);
  const [subStep, setSubStep] = React.useState(1); // For Step 3 sub-steps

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
      mobileNumberForm.setFieldsValue({
        brandCode: brand.brandCode,
      });
    }
  }, [brands, brandCodeFromQuery, mobileNumberForm, dispatch]);

  React.useEffect(() => {
    if (screenSelectedBrand) {
      dispatch(getVehicleModelsFetch(navigate, screenSelectedBrand.brandCode));
      dispatch(getServiceCentersFetch(navigate, screenSelectedBrand.brandCode));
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
    if (screenSelectedBrand && selectedDate && selectedServiceCenter) {
      const code = selectedServiceCenter.code;
      const fdate = dayjs(selectedDate).format("MMM,DD YYYY");
      userForm.setFieldsValue({
        slotCode: null,
      });

      dispatch(
        getAvailableSlotsFetch(
          navigate,
          fdate,
          code,
          screenSelectedBrand.brandCode
        )
      );
    }
  }, [
    dispatch,
    navigate,
    screenSelectedBrand,
    selectedDate,
    selectedServiceCenter,
    userForm,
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
        setStep(3);
      }
    }
  }, [dispatch, navigate, step, otpVerifySuccess, otpSentSuccess]);

  React.useEffect(() => {
    if (customer && step === 3) {
      const vehicleModelCode = customer.vehicleModelCode
        ? Number(customer.vehicleModelCode)
        : "";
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
  }, [step, userForm, customer, vehicleModels, userPhoneNumber]);

  useEffect(() => {
    if (bookingSuccess) {
      setStep(4);
      setSubStep(1); // Reset sub-step
    }
  }, [bookingSuccess]);

  // Reset sub-step when entering step 3
  useEffect(() => {
    if (step === 3) {
      setSubStep(1);
    }
  }, [step]);

  const handleNextSubStep = async () => {
    try {
      // Validate current sub-step fields
      let fieldsToValidate = [];
      if (subStep === 1) {
        fieldsToValidate = [
          "customerMobile",
          "customerWhatsappNumber",
          "customerName",
          "customerEmail",
        ];
      } else if (subStep === 2) {
        fieldsToValidate = [
          "vehicleRegNo",
          "vinNumber",
          "vehicleModelId",
          "vehicleModelYear",
          "KmReading",
        ];
      } else if (subStep === 3) {
        fieldsToValidate = ["serviceCenterCode", "date", "slotCode"];
      }

      await userForm.validateFields(fieldsToValidate);
      if (subStep < 4) {
        setSubStep(subStep + 1);
      }
    } catch (error) {
      console.log("Validation failed:", error);
    }
  };

  const handlePrevSubStep = () => {
    if (subStep > 1) {
      setSubStep(subStep - 1);
    }
  };

  const submitForm = async (values) => {
    // Only allow submission if on the final sub-step
    if (subStep !== 4) {
      console.log("Preventing submission - not on final step. Current subStep:", subStep);
      return;
    }

    console.log("Submit Form Values:", values);

    // Use selectedDate state if form date is not available
    const bookingDate = values.date
      ? values.date.format("MMM,DD YYYY")
      : dayjs(selectedDate, dateFormat).format("MMM,DD YYYY");

    const requestData = {
      ...values,
      date: bookingDate,
      location: selectedServiceCenter?.code,
      timeslot: values.slotCode,
      vehicleModel: values.vehicleModelId ? values.vehicleModelId.toString() : "",
      vehicleModelYear: values.vehicleModelYear ? values.vehicleModelYear.toString() : "",
      sendSmsToCustomer: true,
      isPublicUser: true,
      brandCode: screenSelectedBrand?.brandCode,
    };

    console.log("Request Data:", requestData);
    dispatch(createNewPublicBooking(navigate, requestData));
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
            brandCode: screenSelectedBrand?.brandCode,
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

  // Progress Indicator Component
  const renderProgressIndicator = () => {
    const steps = [
      { icon: <UserOutlined />, title: "Personal" },
      { icon: <CarOutlined />, title: "Vehicle" },
      { icon: <CalendarOutlined />, title: "Booking" },
      { icon: <CheckOutlined />, title: "Review" },
    ];

    return (
      <div className="sub-step-progress">
        {steps.map((s, index) => (
          <div key={index} className="progress-step-wrapper">
            <div
              className={`progress-step ${
                subStep > index + 1 ? "completed" : ""
              } ${subStep === index + 1 ? "active" : ""}`}
            >
              <div className="progress-icon">{s.icon}</div>
            </div>
            {!screens.xs && <div className="progress-title">{s.title}</div>}
            {index < steps.length - 1 && (
              <div
                className={`progress-line ${
                  subStep > index + 1 ? "completed" : ""
                }`}
              />
            )}
          </div>
        ))}
      </div>
    );
  };

  // Sub-step 1: Personal Information
  const renderSubStep1 = (isSmallScreen) => (
    <div className="sub-step-content">
      <Title level={4} style={{ marginBottom: 16 }}>
        <UserOutlined style={{ marginRight: 8 }} />
        Personal Information
      </Title>
      <Row>
        <Col span={24}>
          <Form.Item
            style={{ marginBottom: 12 }}
            label="Mobile Number"
            name="customerMobile"
            type="text"
            rules={[
              {
                required: true,
                message: "Please input Mobile Number",
              },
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
            style={{ marginBottom: 12 }}
            label="Whatsapp Number"
            name="customerWhatsappNumber"
            autoFocus={true}
            rules={[
              {
                required: true,
                message: "Please input Whatsapp number!",
              },
            ]}
          >
            <Input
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
            style={{ marginBottom: 12 }}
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
              size={isSmallScreen ? "middle" : "large"}
              placeholder="Full Name"
            />
          </Form.Item>
        </Col>
      </Row>
      <Row>
        <Col span={24}>
          <Form.Item
            style={{ marginBottom: 12 }}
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
              size={isSmallScreen ? "middle" : "large"}
              placeholder="Email Address"
            />
          </Form.Item>
        </Col>
      </Row>
    </div>
  );

  // Sub-step 2: Vehicle Details
  const renderSubStep2 = (isSmallScreen) => (
    <div className="sub-step-content">
      <Title level={4} style={{ marginBottom: 16 }}>
        <CarOutlined style={{ marginRight: 8 }} />
        Vehicle Details
      </Title>
      <Row>
        <Col span={24}>
          <Form.Item
            style={{ marginBottom: 12 }}
            label="Vehicle Registration Number"
            name="vehicleRegNo"
            type="text"
            rules={[
              {
                required: true,
                message: "Please input Vehicle Registration Number!",
              },
            ]}
          >
            <Input
              size={isSmallScreen ? "middle" : "large"}
              placeholder="Vehicle Registration Number"
            />
          </Form.Item>
        </Col>
      </Row>
      <Row>
        <Col span={24}>
          <Form.Item
            style={{ marginBottom: 12 }}
            label="Vehicle Identification Number (VIN)"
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
              size={isSmallScreen ? "middle" : "large"}
              placeholder="Vehicle Identification Number"
            />
          </Form.Item>
        </Col>
      </Row>
      <Row>
        <Col span={24}>
          <Form.Item
            style={{ marginBottom: 12 }}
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
              size={isSmallScreen ? "middle" : "large"}
              placeholder="Vehicle Model"
              onChange={(value) => {}}
            >
              {vehicleModels.map((vehicleModel) => {
                return (
                  <Select.Option key={vehicleModel.id} value={vehicleModel.id}>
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
            style={{ marginBottom: 12 }}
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
            style={{ marginBottom: 12 }}
            label="Mileage (KM)"
            name="KmReading"
            type="text"
            rules={[
              {
                required: true,
                message: "Please input Vehicle Mileage in Kilo Meter!",
              },
            ]}
          >
            <Input
              size={isSmallScreen ? "middle" : "large"}
              addonAfter="KM"
              type="number"
              placeholder="Vehicle Mileage(KM)"
              onChange={(e) => {}}
            />
          </Form.Item>
        </Col>
      </Row>
    </div>
  );

  // Sub-step 3: Booking Details
  const renderSubStep3 = (isSmallScreen) => (
    <div className="sub-step-content">
      <Title level={4} style={{ marginBottom: 16 }}>
        <CalendarOutlined style={{ marginRight: 8 }} />
        Booking Details
      </Title>
      {selectedServiceCenter && (
        <Row>
          <Col span={24}>
            <Form.Item
              style={{ marginBottom: 12 }}
              label="Service Center"
              name="serviceCenterCode"
              rules={[
                {
                  required: true,
                  message: "Please select Service Center!",
                },
              ]}
            >
              <Select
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
                    <Select.Option
                      key={serviceCenter.code}
                      value={serviceCenter.code}
                    >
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
            style={{ marginBottom: 12 }}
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
            style={{ marginBottom: 12 }}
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
                      <div className="ant-empty-description">
                        <span>{`No slot available at `}</span>
                        <span
                          style={{ color: colorPrimary, fontWeight: "600" }}
                        >
                          {selectedServiceCenter && selectedServiceCenter.name}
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
                  <Select.Option key={slot.code} value={slot.code}>
                    {twenty4HourTo12Hour(slot.startTime)}
                  </Select.Option>
                );
              })}
            </Select>
          </Form.Item>
        </Col>
      </Row>
    </div>
  );

  // Sub-step 4: Review and Confirm
  const renderSubStep4 = (isSmallScreen) => {
    const formValues = userForm.getFieldsValue(true);
    console.log("Form Values:", formValues); // Debugging line
    console.log("Selected Service Center State:", selectedServiceCenter);
    console.log("Selected Date State:", selectedDate);

    const selectedModel = vehicleModels.find(
      (m) => m.id === formValues.vehicleModelId
    );
    const selectedSlot = availableSlots.find(
      (s) => s.code === formValues.slotCode
    );

    return (
      <div className="sub-step-content">
        <Title level={4} style={{ marginBottom: 16 }}>
          <CheckOutlined style={{ marginRight: 8 }} />
          Review & Confirm
        </Title>

        <div className="review-section">
          <Text strong style={{ fontSize: 16 }}>
            Personal Information
          </Text>
          <Divider style={{ margin: "12px 0" }} />
          <Row gutter={[8, 8]}>
            <Col span={8}>
              <Text type="secondary">Name:</Text>
            </Col>
            <Col span={16}>
              <Text strong>{formValues.customerName}</Text>
            </Col>
            <Col span={8}>
              <Text type="secondary">Email:</Text>
            </Col>
            <Col span={16}>
              <Text strong>{formValues.customerEmail}</Text>
            </Col>
            <Col span={8}>
              <Text type="secondary">Mobile:</Text>
            </Col>
            <Col span={16}>
              <Text strong>+971{formValues.customerMobile}</Text>
            </Col>
            <Col span={8}>
              <Text type="secondary">WhatsApp:</Text>
            </Col>
            <Col span={16}>
              <Text strong>+971{formValues.customerWhatsappNumber}</Text>
            </Col>
          </Row>
        </div>

        <div className="review-section">
          <Text strong style={{ fontSize: 16 }}>
            Vehicle Details
          </Text>
          <Divider style={{ margin: "12px 0" }} />
          <Row gutter={[8, 8]}>
            <Col span={8}>
              <Text type="secondary">Reg. No:</Text>
            </Col>
            <Col span={16}>
              <Text strong>{formValues.vehicleRegNo}</Text>
            </Col>
            <Col span={8}>
              <Text type="secondary">VIN:</Text>
            </Col>
            <Col span={16}>
              <Text strong>{formValues.vinNumber}</Text>
            </Col>
            <Col span={8}>
              <Text type="secondary">Model:</Text>
            </Col>
            <Col span={16}>
              <Text strong>{selectedModel?.desc}</Text>
            </Col>
            <Col span={8}>
              <Text type="secondary">Year:</Text>
            </Col>
            <Col span={16}>
              <Text strong>{formValues.vehicleModelYear}</Text>
            </Col>
            <Col span={8}>
              <Text type="secondary">Mileage:</Text>
            </Col>
            <Col span={16}>
              <Text strong>{formValues.KmReading} KM</Text>
            </Col>
          </Row>
        </div>

        <div className="review-section">
          <Text strong style={{ fontSize: 16 }}>
            Booking Details
          </Text>
          <Divider style={{ margin: "12px 0" }} />
          <Row gutter={[8, 8]}>
            <Col span={8}>
              <Text type="secondary">Service Center:</Text>
            </Col>
            <Col span={16}>
              <Text strong>{selectedServiceCenter?.name}</Text>
            </Col>
            <Col span={8}>
              <Text type="secondary">Date:</Text>
            </Col>
            <Col span={16}>
              <Text strong>
                {formValues.date
                  ? formValues.date.format("MMM DD, YYYY")
                  : selectedDate
                  ? dayjs(selectedDate).format("MMM DD, YYYY")
                  : ""}
              </Text>
            </Col>
            <Col span={8}>
              <Text type="secondary">Time Slot:</Text>
            </Col>
            <Col span={16}>
              <Text strong>
                {selectedSlot
                  ? twenty4HourTo12Hour(selectedSlot.startTime)
                  : ""}
              </Text>
            </Col>
          </Row>
        </div>

        <Row className="terms-row" style={{ marginTop: 16 }}>
          <Col span={24}>
            <Text style={{ fontSize: 13 }}>
              I agree to receive emails or SMS messages from Inter Emirates
              Motors. By joining via SMS or Email, I agree to receive recurring
              marketing messages from Inter Emirates Motors on the mobile number
              or email id provided. View our Terms of Service and Privacy
            </Text>
          </Col>
        </Row>

        <Row style={{ marginTop: 12 }}>
          <Col>
            <Form.Item
              style={{ marginBottom: 12 }}
              name="terms_checked"
              valuePropName="checked"
              rules={[
                {
                  required: true,
                  message: "Please check the terms to proceed!",
                },
              ]}
            >
              <Checkbox>I Agree to Terms & Conditions</Checkbox>
            </Form.Item>
          </Col>
        </Row>

        {bookingErrorMessage && (
          <Row style={{ marginTop: 12 }}>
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
      </div>
    );
  };

  const renderStepThree = () => {
    const isSmallScreen = screens.xs;
    return (
      <Form
        form={userForm}
        layout="vertical"
        className="row-col booking-form"
        autoComplete="off"
        scrollToFirstError={true}
        initialValues={{
          date: dayjs(selectedDate, dateFormat),
        }}
        onFinish={submitForm}
      >
        {/* Progress Indicator */}
        {renderProgressIndicator()}

        {/* Sub-step Content with Animation */}
        <div className="sub-step-container">
          {subStep === 1 && renderSubStep1(isSmallScreen)}
          {subStep === 2 && renderSubStep2(isSmallScreen)}
          {subStep === 3 && renderSubStep3(isSmallScreen)}
          {subStep === 4 && renderSubStep4(isSmallScreen)}
        </div>

        {/* Navigation Buttons */}
        <Row gutter={12} style={{ marginTop: 24 }}>
          {subStep > 1 && (
            <Col xs={12} sm={12} md={8}>
              <Button
                size={isSmallScreen ? "middle" : "large"}
                block
                onClick={handlePrevSubStep}
                icon={<ArrowLeftOutlined />}
              >
                Back
              </Button>
            </Col>
          )}
          <Col
            xs={subStep > 1 ? 12 : 24}
            sm={subStep > 1 ? 12 : 24}
            md={subStep > 1 ? 16 : 24}
          >
            {subStep < 4 ? (
              <Button
                type="primary"
                size={isSmallScreen ? "middle" : "large"}
                htmlType="button"
                block
                onClick={handleNextSubStep}
                icon={<RightOutlined />}
                iconPosition="end"
              >
                Continue
              </Button>
            ) : (
              <Button
                type="primary"
                size={isSmallScreen ? "middle" : "large"}
                htmlType="button"
                block
                loading={bookingLoading}
                icon={<CheckOutlined />}
                iconPosition="end"
                onClick={async () => {
                  try {
                    // Validate the terms checkbox
                    await userForm.validateFields(['terms_checked']);
                    // Get all form values (including those not currently rendered)
                    const allValues = userForm.getFieldsValue(true);
                    console.log("All Form Values on Submit:", allValues);
                    // Call submitForm with all values
                    submitForm(allValues);
                  } catch (error) {
                    console.log("Validation failed:", error);
                  }
                }}
              >
                Confirm Booking
              </Button>
            )}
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
            serviceCentersLoading ||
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
