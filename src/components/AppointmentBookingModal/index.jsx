import * as React from "react";
import "./index.css";
import dayjs from "dayjs";
import "dayjs/locale/zh-cn";
import dayLocaleData from "dayjs/plugin/localeData";
import {
  Button,
  Card,
  Col,
  Form,
  Modal,
  Row,
  Select,
  Steps,
  theme,
  Typography,
  List,
  Divider,
  Input,
  Descriptions,
  Skeleton,
  Tag,
  Table,
  AutoComplete,
  Space,
  Checkbox,
} from "antd";
import moment from "moment/moment";
import {
  UAEFormatNumber,
  convertFloatToHoursMinutes,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";
import ReactDatePicker, { CalendarContainer } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ArrowRightOutlined } from "@ant-design/icons";
dayjs.extend(dayLocaleData);

const { Text } = Typography;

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

export const AppointmentBookingModal = (props) => {
  const { token } = theme.useToken();

  const {
    open,
    onOk,
    onCancel,
    morningSlots,
    afternoonSlots,
    selectedDate,
    setSelectedDate,
    selectedSlot,
    setSelectedSlot,
    selectedServiceCenter,
    availableSlotsLoading,
    availableSlots,
    serviceAdvisors,
    availableServiceAdvisors,
    vehicleModelsLoading,
    vehicleModels,
    createBookingLoading,
    updateBookingLoading,
    form,
    currentStep,
    formValues,
    isEditing,
    selectedAppointment,
    bookingStatusesLoading,
    bookingStatuses,
    vehicleOperationsLoading,
    vehicleOperations,
    customerLoading,
    customer,
    customersByRegNumberLoading,
    customersByRegNumber,
    filteredCustomersByRegNumber,
    customerHistoryLoading,
    customerHistory,
    selectedVehicleModel,
    setSelectedVehicleModel,
    selectedBookingStatus,
    setSelectedBookingStatus,
    remainingHours,
    whatsappChanged,
    setWhatsappChanged,
    kmReading,
    setkmReading,
    customerFilledMobile,
    setCustomerFilledMobile,
    handleOperationValuesSelect,
    handleOperationValuesDeSelect,
    searchByMobileNumber,
    searchByVinNumber,
    searchByRegisterationNumber,
    searchCustomersByRegNumber,
    handleStepNext,
    handleStepPrev,
    submitCustomerForm,
    handleSlotClick,
    fetchAvailableSlot,
    onVehicleRegNumberTagClick,
    resetBookingModalAndForm,
    regNumberCustomersModalOpen,
    setRegNumberCustomersModalOpen,
    selectedVehicleOperations,
    showExtraHoursField,
    setExtraHours,
    onExtraHourChange,
    selectedServiceAdvisor,
    setSelectedServiceAdvisor,
  } = props;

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
        grid={{ gutter: 8, column: 4 }}
        dataSource={[1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15]}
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
                  {/* <Skeleton.Button active={true} /> */}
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
        grid={{ gutter: 8, column: 4 }}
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
                  // background: isAvailable
                  //   ? selectedSlot && selectedSlot.code === item.code
                  //     ? token.colorPrimary
                  //     : token.colorBgContainer
                  //   : token.colorBgLayout,

                  background:
                    selectedSlot && selectedSlot.code === item.code
                      ? token.colorPrimary
                      : !isAvailable
                      ? token.colorBgLayout
                      : token.colorBgContainer,
                  color: isAvailable
                    ? selectedSlot && selectedSlot.code === item.code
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
                  {selectedSlot && selectedSlot.code === item.code ? (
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
              <ReactDatePicker
                selected={selectedDate ? new Date(selectedDate) : new Date()}
                inline
                minDate={moment().toDate()}
                // disabled={true}
                calendarContainer={DatePickerContainer}
                dateFormat="YYYY-MM-DD"
                onChange={(date) => {
                  const formatDate = moment(date).format("YYYY-MM-DD");
                  setSelectedDate(formatDate);
                  setSelectedSlot(null);
                  const code = selectedServiceCenter.code;
                  fetchAvailableSlot(formatDate, code);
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
                <Text strong underline>
                  Morning Slots:
                </Text>
                <Text type="secondary">
                  {availableSlotsLoading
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
                <Text strong underline>
                  Afternoon Slots:
                </Text>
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
                <b>{twenty4HourTo12Hour(selectedSlot.startTime)}</b>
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
          form={form}
          layout="vertical"
          className="row-col"
          autoComplete="off"
          initialValues={{
            ...(!isEditing &&
              bookingStatuses.length && {
                statusId: bookingStatuses[0].id,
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
                          form.setFieldsValue({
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
                    extra={`Remaining: ${convertFloatToHoursMinutes(
                      remainingHours
                    )}`}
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
                      disabled={
                        selectedAppointment &&
                        selectedAppointment.statusId === 5
                      }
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
                              {operation.id !== 13 ? (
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
                      label="Extra Service Time(Hours)"
                      name="extraServiceHours"
                      type="number"
                      rules={[
                        {
                          required: true,
                          message: "Please input Extra Service Time!",
                        },
                        {
                          validator: async (rule, values, cb) => {
                            if (values) {
                              if (remainingHours < 0) {
                                return Promise.reject(
                                  new Error(
                                    "Extra time should not exceed the remaining time!"
                                  )
                                );
                              }
                              return Promise.resolve();
                            }
                          },
                        },
                      ]}
                    >
                      <Input
                        type="number"
                        placeholder="Extra Service Time"
                        onChange={(e) => {
                          console.log(e.target.value);
                          // setExtraHours(e.target.value);
                          onExtraHourChange(e.target.value);
                        }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              )}

              <Row>
                <Col span={24}>
                  <Form.Item
                    name="statusId"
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
                      disabled={
                        selectedAppointment &&
                        selectedAppointment.statusId === 5
                      }
                      loading={bookingStatusesLoading}
                      onChange={(value) => {
                        const status = bookingStatuses.find(
                          (item) => item.id === value
                        );
                        setSelectedBookingStatus(status);
                      }}
                    >
                      {bookingStatuses.map((bookingStatus) => {
                        return (
                          <Select.Option value={bookingStatus.id}>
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
          {/* {!isEditing &&
            selectedBookingStatus &&
            (selectedBookingStatus.id === 1 ||
              selectedBookingStatus.id === 2 ||
              selectedBookingStatus.id === 3) && (
              <Row>
                <Col>
                  <Form.Item
                    label=""
                    name="sendBookingSms"
                    type="text"
                    rules={[
                      {
                        required: false,
                        message: "Please input Remarks!",
                      },
                    ]}
                  >
                    <Checkbox checked>Send booking SMS to customer</Checkbox>
                  </Form.Item>
                </Col>
              </Row>
            )} */}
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
            <Card
              // title="Confirm Details"
              style={{ marginTop: "20px" }}
            >
              <Divider style={{ margin: "10px 0px" }} orientation="left">
                Date & Time / Location
              </Divider>
              <div style={divContainer}>
                <Text type="secondary">Date & Time:</Text>
                <Text strong>
                  {moment(selectedDate).format("MMM,DD YYYY")} at{" "}
                  {twenty4HourTo12Hour(selectedSlot.startTime)}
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
              {/* <div
                style={{
                  ...divContainer,
                  marginTop: "10px",
                }}
              >
                <Text type="secondary">Service Provider:</Text>
                <Text strong>Service provider 1</Text>
              </div> */}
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
                <Text strong>{formValues.customerName}</Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Customer Mobile:</Text>
                <Text strong>+971 {formValues.customerMobile}</Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Customer Email:</Text>
                <Text strong>{formValues.customerEmail}</Text>
              </div>
              <Divider style={{ margin: "10px 0px" }} orientation="left">
                Vehicle Details
              </Divider>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Vehicle Registeration No.:</Text>
                <Text strong>{formValues.vehicleRegNo}</Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Vehicle Model:</Text>
                <Text strong>
                  {selectedVehicleModel ? selectedVehicleModel.desc : "N/A"}
                </Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Vehicle Model Year:</Text>
                <Text strong>{formValues.vehicleModelYear}</Text>
              </div>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Milage(KM):</Text>
                <Text strong>{formValues.KmReading} KM</Text>
              </div>
              <Divider style={{ margin: "10px 0px" }} orientation="left">
                Booking Operations / Status / Remarks
              </Divider>
              <div style={{ ...divContainer, marginTop: "10px" }}>
                <Text type="secondary">Booking Operations:</Text>
                <div>
                  {formValues.vehicleOperationIds.map((id) => {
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
                          id === 13
                            ? formValues.extraServiceHours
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
                <Text strong>{form.getFieldValue("remarks")}</Text>
              </div>
            </Card>
          </Col>
        </Row>
      </>
    );
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return renderStepOneContent();
      case 1:
        return renderStepTwoContent();
      default:
        return renderStepThreeContent();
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
      <Modal
        title={isEditing ? "Update Booking" : "New Booking"}
        maskClosable={false}
        open={open}
        onOk={onOk}
        onCancel={() => {
          resetBookingModalAndForm();
        }}
        width={1200}
        footer={[
          <div
            style={{
              marginTop: 24,
            }}
          >
            {currentStep > 0 && (
              <Button
                style={{
                  margin: "0 8px",
                }}
                onClick={() => handleStepPrev()}
              >
                Previous
              </Button>
            )}
            {currentStep < steps.length - 1 && (
              <Button type="primary" onClick={() => handleStepNext()}>
                Next
              </Button>
            )}
            {currentStep === steps.length - 1 && (
              <Button
                type="primary"
                loading={createBookingLoading || updateBookingLoading}
                onClick={() => submitCustomerForm()}
              >
                {isEditing ? "Update" : "Submit"}
              </Button>
            )}
          </div>,
        ]}
      >
        <Steps
          size="small"
          current={currentStep}
          items={stepsItems}
          style={{ marginTop: "25px" }}
        />

        <div style={{}}>
          {/* {steps[currentStep].content(morningSlots, afternoonSlots, form)} */}
          {renderStepContent()}
        </div>
      </Modal>

      <Modal
        title="Customers By Registeration Number"
        open={regNumberCustomersModalOpen}
        onOk={() => setRegNumberCustomersModalOpen(false)}
        onCancel={() => setRegNumberCustomersModalOpen(false)}
        footer={null}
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
