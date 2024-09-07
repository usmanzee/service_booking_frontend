import React, { useEffect, useState } from "react";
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
} from "antd";
import dayjs from "dayjs";
import bgImage from "../../assets/images/user_booking_image_2.jpg";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  createNewBooking,
  customerOTPVerify,
  customerSendOTP,
  getAvailableSlotsFetch,
  getBookingTransactionsByDateAndServiceCenter,
  getMasterHolidaysByMonth,
  getServiceCentersFetch,
  getServiceStaff,
  getSlotsFetch,
  getStaffHolidaysByServiceCenter,
  getVehicleModelsFetch,
  getVehicleOprationsAction,
  getVehicleOprationsByMillageAction,
  searchCustomersByMobileRegOrVinNumber,
  serviceCenterEmployeeLeavesByMonth,
} from "../../redux/actions";
import {
  getAvailableTechniciansByDate,
  getBookedHoursByDate,
  getTechniciansTotalAvailableTime,
  getTransactionsByDate,
  padTo2Digits,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";
import { CheckCircleOutlined, RightOutlined } from "@ant-design/icons";
import types from "../../redux/types";

const { Content } = Layout;
const { Title, Text } = Typography;

const UserBooking = () => {
  const {
    token: { colorPrimary, colorSuccess },
  } = theme.useToken();
  const [mobileNumberForm] = Form.useForm();
  const [otpForm] = Form.useForm();
  const [userForm] = Form.useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dateFormat = "YYYY-MM-DD";

  const { loading: allSlotsLoading, list: allSlots } = useSelector(
    (state) => state.timeSlots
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

  const {
    sentLoading: otpSentLoading,
    sent: otpSent,
    verifiedLoading: otpVerifiedLoading,
    verified: otpVerified,
  } = useSelector((state) => state.customerOTP);

  const { loading: bookingTransactionsLoading, list: bookingTransactions } =
    byDateAndServiceCenterBookings;

  const { loading: customerLoading, data: customer } = useSelector(
    (state) => state.customerDetail
  );
  const {
    loading: vehicleOperationsByMillageLoading,
    list: vehicleOperationsByMillage,
  } = useSelector((state) => state.vehicleOperationsByMillage);

  const { addLoading: createBookingLoading, addSuccess: createBookingSuccess } =
    useSelector((state) => state.bookingTransactions);

  const [selectedDate, setSelectedDate] = useState(dayjs().format(dateFormat));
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

  React.useEffect(() => {
    dispatch(getSlotsFetch(navigate));
    dispatch(getVehicleModelsFetch(navigate));
    dispatch(getServiceCentersFetch(navigate));
    dispatch(getVehicleOprationsAction(navigate));
    dispatch(getVehicleOprationsByMillageAction(navigate));
  }, []);

  React.useEffect(() => {
    if (serviceCenters.length) {
      setSelectedServiceCenter(serviceCenters[0]);
      userForm.setFieldsValue({
        serviceCenterCode: serviceCenters[0].code,
      });
    }
  }, [userForm, serviceCenters]);

  React.useEffect(() => {
    if (selectedServiceCenter) {
      dispatch(getServiceStaff(navigate, selectedServiceCenter.code));
    }
  }, [dispatch, navigate, selectedServiceCenter]);

  React.useEffect(() => {
    if (selectedDate && selectedServiceCenter) {
      const code = selectedServiceCenter.code;
      const fdate = dayjs(selectedDate).format("MMM,DD YYYY");
      const fdate2 = dayjs(selectedDate).format("DD-MM-YYYY");
      userForm.setFieldsValue({
        slotCode: null,
      });
      dispatch(
        getBookingTransactionsByDateAndServiceCenter(navigate, fdate2, code)
      );
      dispatch(getAvailableSlotsFetch(navigate, fdate, code));

      dispatch(getStaffHolidaysByServiceCenter(navigate, fdate2, code, "date"));

      dispatch(getMasterHolidaysByMonth(navigate, fdate2, "date"));
    }
  }, [dispatch, navigate, selectedDate, selectedServiceCenter, userForm]);

  React.useEffect(() => {
    if (selectedDate && serviceCenterEmployeeIds.length) {
      const date = dayjs(selectedDate).format("DD-MM-YYYY");
      const obj = {
        date: date,
        employeeIds: serviceCenterEmployeeIds,
      };
      dispatch(serviceCenterEmployeeLeavesByMonth(navigate, obj, "date"));
    }
  }, [dispatch, navigate, selectedDate, serviceCenterEmployeeIds]);

  React.useEffect(() => {
    const employeeIds = [];
    if (serviceCenterStaff.length) {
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
      const techniciansAvailableTime = getTechniciansTotalAvailableTime(
        availableTechnicians.length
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
  }, [selectedDate, staffHolidays, serviceTechnicians, bookingTransactions]);

  useEffect(() => {
    if (step === 1 && otpSent) {
      setStep(2);
    }
  }, [step, otpSent]);

  useEffect(() => {
    if (step === 2 && otpVerified) {
      dispatch(
        searchCustomersByMobileRegOrVinNumber(navigate, userPhoneNumber)
      );
      setStep(3);
    }
  }, [dispatch, navigate, userPhoneNumber, step, otpVerified]);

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
  }, [step, userForm, searchBy, customer, vehicleModels]);

  useEffect(() => {
    if (createBookingSuccess) {
      setStep(4);
    }
  }, [createBookingSuccess]);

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
    const techniciansAvailableTime = getTechniciansTotalAvailableTime(
      availableTechnicians.length
    );
    const dateBookedHours = getBookedHoursByDate(dateTransactions);
    console.log("AHours: ", techniciansAvailableTime);
    console.log("BHours: ", dateBookedHours);
    const technicianRemainingHours = techniciansAvailableTime - dateBookedHours;
    console.log("RHours: ", technicianRemainingHours);
    console.log("SHours: ", selectedTimeHours);
    if (technicianRemainingHours < selectedTimeHours) {
      message.error(
        "Unfortunately, booking can not be done on this date, please change the date and slot and try again."
      );
      return;
    }
    await dispatch(createNewBooking(navigate, requestData));
    const fdate2 = dayjs(selectedDate).format("DD-MM-YYYY");
    dispatch(
      getBookingTransactionsByDateAndServiceCenter(
        navigate,
        fdate2,
        selectedServiceCenter.code
      )
    );
  };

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
            mobileNumber: `+971${values.verifyMobileNumber}`,
          };
          setUserPhoneNumber(values.verifyMobileNumber);
          dispatch(customerSendOTP(navigate, payload));
        }}
      >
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
          const payload = {
            mobileNumber: `+971${userPhoneNumber}`,
            otp: values.otp,
          };
          dispatch(customerOTPVerify(navigate, payload));
        }}
      >
        <Row style={{ textAlign: "left" }}>
          <Col span={24}>
            <Text italic>
              {` A FOUR digits OTP has been sent to +971${userPhoneNumber}, please check your Phone
              and enter the OTP here.`}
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
                  message: "Please input OTP",
                },
                { len: 4, message: "OTP must be 4 digits." },
              ]}
            >
              <Input
                autoFocus={true}
                size="large"
                type="number"
                placeholder="Enter OTP"
                count={{
                  show: true,
                  len: 4,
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
                loading={otpVerifiedLoading}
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
    return (
      <Form
        form={userForm}
        layout="vertical"
        className="row-col"
        autoComplete="off"
        scrollToFirstError={true}
        initialValues={{
          // ...(serviceCenters.length && {
          //   serviceCenterCode: serviceCenters[0].code,
          // }),
          date: dayjs(selectedDate, dateFormat),
        }}
        onFinish={submitForm}
      >
        <Row>
          <Col span={24}>
            <Form.Item
              label="Mobile Number"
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
            <Form.Item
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
                size="large"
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
              <Input size="large" placeholder="Full Name" />
            </Form.Item>
          </Col>
        </Row>

        <Row>
          <Col span={24}>
            <Form.Item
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
              <Input size="large" placeholder="Email Address" />
            </Form.Item>
          </Col>
        </Row>

        {selectedServiceCenter && (
          <Row>
            <Col span={24}>
              <Form.Item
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
                  size="large"
                  placeholder="Service Center"
                  onChange={(value) => {
                    const center = serviceCenters.find(
                      (item) => item.code === value
                    );
                    setSelectedServiceCenter(center);
                  }}
                >
                  {serviceCenters.map((serviceCenter) => {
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
              <Input size="large" placeholder="Vehicle Registeration Number" />
            </Form.Item>
          </Col>
        </Row>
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
                size="large"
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
                size="large"
                type="number"
                placeholder="Vehicle Model Year"
              />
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
                size="large"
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
                size="large"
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
                size="large"
                placeholder="Select Time Slot"
                disabled={availableSlotsLoading}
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
                          {/* {`No available slot available at ${
                            selectedServiceCenter && selectedServiceCenter.name
                          } on ${dayjs(selectedDate).format("MMM, DD YYYY")}.`} */}
                        </div>
                      }
                    />
                  </div>
                }
              >
                {/* {allSlots.map((slot) => {
              const isSlotAvailable = !availableSlots.find(
                (avblSlot) => avblSlot.code === slot.code
              );
              return (
                <Select.Option
                  value={slot.code}
                  disabled={isSlotAvailable}
                >
                  {twenty4HourTo12Hour(slot.startTime)}
                </Select.Option>
              );
            })} */}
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
        {/* <Row style={{ display: "" }}>
          <Col span={24}>
            <Form.Item
              name="vehicleOperationIds"
              label={`Service Operations`}
              extra={`Remaining Hours: ${remainingHours} ${
                remainingHours === 1 ? "Hr" : "Hrs"
              }`}
              rules={[
                {
                  required: true,
                  message: "Please select Vehicle Service Operations",
                },
                {
                  validator: async (rule, values, cb) => {
                    if (values) {
                      let selectedOperationsTime = 0;
                      for (const id of values) {
                        const operation = vehicleOperations.find(
                          (item) => item.id === id
                        );
                        selectedOperationsTime += operation
                          ? operation.timeHours
                          : 0;
                      }
                      if (
                        // selectedOperationsTime >
                        // remainingHours + selectedHours
                        remainingHours < 0
                      ) {
                        return Promise.reject(
                          new Error(
                            "This service can not be booked at this selected date and slot!"
                          )
                        );
                      }
                      return Promise.resolve();
                    }
                  },
                },
              ]}
            >
              <Select
                disabled
                size="large"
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
                    <Select.Option
                      value={operation.id}
                      disabled={remainingHours < operation.timeHours}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <Text>{operation.name}</Text>
                        <Text type="secondary" italic>
                          {`${convertFloatToHoursMinutes(operation.timeHours)}`}
                        </Text>
                      </div>
                    </Select.Option>
                  );
                })}
              </Select>
            </Form.Item>
          </Col>
        </Row> */}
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
        <Row>
          <Col span={24}>
            <Form.Item style={{ marginBottom: "0px" }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={createBookingLoading}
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
      <Card style={{ borderRadius: "2px" }}>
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
            style={{
              marginTop: "12px",
              color: colorPrimary,
              paddingRight: "4px",
            }}
            type="link"
            onClick={() => {
              mobileNumberForm.resetFields();
              otpForm.resetFields();
              userForm.resetFields();
              setSelectedDate(dayjs().format(dateFormat));
              userForm.setFieldValue("date", dayjs());
              setSelectedVehicleModel(null);
              setWhatsappChanged(false);
              setStep(1);
              dispatch({
                type: types.CUSTOMER_SEND_OTP_RESET,
              });
              dispatch({
                type: types.CUSTOMER_VERIFY_OTP_RESET,
              });
              dispatch({
                type: types.AVAILABLE_SLOTS_RESET,
              });
            }}
          >
            Book Another
          </Button>
          <RightOutlined style={{ fontSize: "12px", color: colorPrimary }} />
        </div>
      </div>
    );
  };

  return (
    <Layout>
      <Content
        style={{
          //   height: "100vh",
          //   backgroundImage: "linear-gradient(to left,#42275a, #734b6d)",
          background: `url(${bgImage})`,
          backgroundSize: "cover",
          //   backgroundPosition: "bottom",
          //   backgroundRepeat: "no-repeat",
        }}
      >
        <Row justify="center">
          <Col span={16}>
            <div
              className="public-header"
              style={{
                // position: "sticky",
                // top: 0,
                // zIndex: 1,
                // width: "100%",
                // alignItems: "center",
                background: "transparent",
              }}
            >
              <div className="demo-logo" />
              {/* <Row style={{ alignItems: "center" }} justify="space-between">
                <Col></Col>
                <Col>
                  <Title
                    level={5}
                    style={{ marginTop: "12px", marginLeft: "5px" }}
                  >
                    Booking App
                  </Title>
                </Col>
                <Col>
                  <div style={{ display: "flex", flexDirection: "row" }}>
                    <div>
                      <Text style={{ marginLeft: "4px", fontSize: "20px" }}>
                        Contact Us
                      </Text>
                    </div>
                    <div style={{ marginLeft: "40px" }}>
                      <Text style={{ marginLeft: "4px", fontSize: "20px" }}>
                        More Info
                      </Text>
                    </div>
                  </div>
                </Col>
              </Row> */}
            </div>
          </Col>
        </Row>
        <Row
          justify="center"
          // style={{
          //   padding: "40px 0px",
          // }}
          className="content-row"
        >
          <Col xs={24} sm={24} md={16} lg={16} xl={16}>
            <Row gutter={16}>
              <Col xs={24} sm={24} md={12} lg={12} xl={12}>
                <Row>
                  <Col span={24}>
                    <Title style={{ marginTop: "0px" }}>Book a Service</Title>
                  </Col>
                  <Col span={24} className="mobile-forms">
                    {renderForms()}
                  </Col>
                  <Col span={24}>
                    <div>
                      <Text strong style={{ fontSize: "18px" }}>
                        If your MG is due to service, feel free to book in with
                        the team today. With our state-of-the-art workshop,
                        talented and experienced team of technicians, and host
                        of manufacturer-approved parts and accessories, we are
                        able to help keep your vehicle running at its best for
                        longer. Simply complete the form below with a few key
                        details and a member of our team will be in touch to
                        make an appointment at a time that suits you. They will
                        also be able to detail the full range of services and
                        pricing. We look forward to hearing from you soon.
                      </Text>
                    </div>
                  </Col>
                </Row>

                <div style={{ margin: "10px 0px" }}>
                  <Text italic style={{ fontSize: "18px" }}>
                    T&C*:
                  </Text>
                </div>
                <div style={{ margin: "10px 0px" }}>
                  <Text italic style={{ fontSize: "18px" }}>
                    Inter Emirates Motors - MG UAE highly recommend early
                    booking for your upcoming vehicle service appointment to
                    ensure prompt and efficient assistance.
                  </Text>
                </div>
                <div>
                  <Text italic style={{ fontSize: "18px" }}>
                    For Further assistance please contact us on 800 64 823
                  </Text>
                </div>
              </Col>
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
            </Row>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};
export default UserBooking;
