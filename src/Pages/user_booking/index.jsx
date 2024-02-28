import React, { useState } from "react";
import {
  AutoComplete,
  Avatar,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Divider,
  Dropdown,
  Form,
  Input,
  Layout,
  Menu,
  Row,
  Select,
  Space,
  theme,
  Typography,
} from "antd";
import dayjs from "dayjs";
import { DownOutlined, MenuOutlined, PhoneOutlined } from "@ant-design/icons";
import userImage from "../../assets/images/user.png";
import bgImage from "../../assets/images/user_booking_image_2.jpg";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  getAvailableSlotsFetch,
  getServiceCentersFetch,
  getServiceStaff,
  getSlotsFetch,
  getVehicleModelsFetch,
  getVehicleOprationsAction,
} from "../../redux/actions";
import {
  getTechniciansTotalAvailableTime,
  padTo2Digits,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;

const UserBooking = () => {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();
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

  const { byDateAndServiceCenter: byDateAndServiceCenterBookings } =
    useSelector((state) => state.bookingTransactions);

  const { loading: bookingTransactionsLoading, list: bookingTransactions } =
    byDateAndServiceCenterBookings;

  const [selectedDate, setSelectedDate] = useState(dayjs().format(dateFormat));
  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);
  const [serviceTechnicians, setServiceTechnicians] = React.useState([]);
  const [remainingHours, setRemainingHours] = React.useState(0);

  React.useEffect(() => {
    dispatch(getSlotsFetch(navigate));
    dispatch(getVehicleModelsFetch(navigate));
    dispatch(getServiceCentersFetch(navigate));
    dispatch(getVehicleOprationsAction(navigate));
  }, []);

  React.useEffect(() => {
    if (serviceCenters.length) {
      setSelectedServiceCenter(serviceCenters[0]);
    }
  }, [serviceCenters]);

  React.useEffect(() => {
    if (selectedServiceCenter) {
      dispatch(getServiceStaff(navigate, selectedServiceCenter.code));
    }
  }, [dispatch, navigate, selectedServiceCenter]);

  React.useEffect(() => {
    if (selectedDate && selectedServiceCenter) {
      const code = selectedServiceCenter.code;
      const fdate = dayjs(selectedDate).format("MMM,DD YYYY");
      dispatch(getAvailableSlotsFetch(navigate, fdate, code));
    }
  }, [dispatch, navigate, selectedDate, selectedServiceCenter]);

  React.useEffect(() => {
    if (serviceCenterStaff.length) {
      const technicians = serviceCenterStaff.filter(
        (item) => item.roleId === 4
      );
      setServiceTechnicians(technicians);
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
    } else {
      setRemainingHours(0);
    }
  }, [selectedDate, staffHolidays, serviceTechnicians, bookingTransactions]);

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
        {/* <Header
          className="header"
          style={{
            position: "sticky",
            top: 0,
            zIndex: 1,
            width: "100%",
            alignItems: "center",
          }}
        >
          <div className="demo-logo" />
          <Row justify="space-between" className="header-menu">
            <Col></Col>
            <Col>
              <PhoneOutlined />
            </Col>
          </Row>
        </Header> */}
        <Row
          justify="center"
          style={{
            padding: "100px 0px",
          }}
        >
          <Col span={16}>
            <Row gutter={16}>
              <Col span={12}>
                <Title style={{ marginTop: "0px" }}>Book a Service</Title>
                <div>
                  <Text strong style={{ fontSize: "18px" }}>
                    If your MG is due to service, feel free to book in with the
                    team today. With our state-of-the-art workshop, talented and
                    experienced team of technicians, and host of
                    manufacturer-approved parts and accessories, we are able to
                    help keep your vehicle running at its best for longer.
                    Simply complete the form below with a few key details and a
                    member of our team will be in touch to make an appointment
                    at a time that suits you. They will also be able to detail
                    the full range of services and pricing. We look forward to
                    hearing from you soon.
                  </Text>
                </div>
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
              <Col span={12}>
                <Card style={{ borderRadius: "2px" }}>
                  <Form
                    form={userForm}
                    layout="vertical"
                    className="row-col"
                    autoComplete="off"
                    scrollToFirstError={true}
                  >
                    <Row>
                      <Col span={24}>
                        <Form.Item
                          label="Contact Number"
                          name="customerMobile"
                          type="text"
                          rules={[
                            {
                              required: true,
                              message: "Please input Contact Number",
                            },
                            {
                              pattern:
                                /^(?:2|3|4|6|7|9|50|51|52|55|56)[0-9]{7}$/,
                              message: "Please enter a valid Contact number",
                            },
                          ]}
                        >
                          <Input
                            size="large"
                            addonBefore="+971"
                            type="number"
                            placeholder="Contact Number(9 Digits) e.g; 50xxxxxxx"
                            count={{
                              show: true,
                              len: 9,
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
                              defaultValue={selectedServiceCenter.code}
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
                          label="Vehicle Model"
                          name="vehicleModelId"
                          rules={[
                            {
                              required: true,
                              message: "Please select Vehicle Model!",
                            },
                          ]}
                        >
                          <Select size="large" placeholder="Vehicle Model">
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
                          label="Vehicle Registeration Number"
                          name="vehicleRegNo"
                          type="text"
                          rules={[
                            {
                              required: true,
                              message:
                                "Please input Vehicle Registeration Number!",
                            },
                          ]}
                        >
                          <Input
                            size="large"
                            placeholder="Vehicle Registeration Number"
                          />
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
                              message:
                                "Please input Vehicle Milage in Kilo Meter!",
                            },
                          ]}
                        >
                          <Input
                            size="large"
                            addonAfter="KM"
                            type="number"
                            placeholder="Vehicle Milage(KM)"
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
                              message:
                                "Please input Vehicle Milage in Kilo Meter!",
                            },
                          ]}
                        >
                          <DatePicker
                            allowClear={false}
                            defaultValue={dayjs(selectedDate, dateFormat)}
                            size="large"
                            style={{ width: "100%" }}
                            onChange={(date, dateString) => {
                              const todayDate = date.date();
                              const month = date.month() + 1;
                              const year = date.year();
                              const dateStr = `${padTo2Digits(
                                year
                              )}-${padTo2Digits(month)}-${padTo2Digits(
                                todayDate
                              )}`;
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
                                <svg
                                  width="64"
                                  height="41"
                                  viewBox="0 0 64 41"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <g
                                    transform="translate(0 1)"
                                    fill="none"
                                    fill-rule="evenodd"
                                  >
                                    <ellipse
                                      fill="#f5f5f5"
                                      cx="32"
                                      cy="33"
                                      rx="32"
                                      ry="7"
                                    ></ellipse>
                                    <g fill-rule="nonzero" stroke="#d9d9d9">
                                      <path d="M55 12.76L44.854 1.258C44.367.474 43.656 0 42.907 0H21.093c-.749 0-1.46.474-1.947 1.257L9 12.761V22h46v-9.24z"></path>
                                      <path
                                        d="M41.613 15.931c0-1.605.994-2.93 2.227-2.931H55v18.137C55 33.26 53.68 35 52.05 35h-40.1C10.32 35 9 33.259 9 31.137V13h11.16c1.233 0 2.227 1.323 2.227 2.928v.022c0 1.605 1.005 2.901 2.237 2.901h14.752c1.232 0 2.237-1.308 2.237-2.913v-.007z"
                                        fill="#fafafa"
                                      ></path>
                                    </g>
                                  </g>
                                </svg>
                                <div class="ant-empty-description">
                                  {`No available slot found at ${
                                    selectedServiceCenter &&
                                    selectedServiceCenter.name
                                  } on ${dayjs(selectedDate).format(
                                    "MMM, DD YYYY"
                                  )}.`}
                                </div>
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
                    <Row>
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
                              message:
                                "Please select Vehicle Service Operations",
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
                                  disabled={
                                    remainingHours < operation.timeHours
                                  }
                                >
                                  <div
                                    style={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                    }}
                                  >
                                    <Text>{operation.name}</Text>
                                    <Text type="secondary" italic>
                                      {`${operation.timeHours} Hours`}
                                    </Text>
                                  </div>
                                </Select.Option>
                              );
                            })}
                          </Select>
                        </Form.Item>
                      </Col>
                    </Row>
                    <Row>
                      <Col span={24}>
                        <Text>
                          I agree to receive emails or SMS messages from Inter
                          Emirates Motors. By joining via SMS or Email, I agree
                          to receive recurring marketing messages from Inter
                          Emirates Motors on the mobile number or email id
                          provided. View our Terms of Service and Privacy
                        </Text>
                      </Col>
                    </Row>
                    <Row>
                      <Col>
                        <Form.Item
                          name="remember"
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
                          <Button type="primary" htmlType="submit" block>
                            Submit
                          </Button>
                        </Form.Item>
                      </Col>
                    </Row>
                  </Form>
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>
        {/* <Footer
          style={{
            textAlign: "center",
          }}
        >
          Ali & Sons©{new Date().getFullYear()}
        </Footer> */}
      </Content>
    </Layout>
  );
};
export default UserBooking;
