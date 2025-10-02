import React from "react";
import { Form, Input, Select, InputNumber, Checkbox, Divider, Row, Col, Typography } from "antd";

const { Text } = Typography;

export const BookingForm = ({
  form,
  serviceAdvisors,
  availableServiceAdvisors,
  vehicleModels,
  vehicleOperations,
  selectedVehicleOperations,
  showExtraHoursField,
  bookingStatuses,
  onServiceAdvisorChange,
  onMobileNumberSearch,
  onVinNumberSearch,
  onRegNumberSearch,
  onVehicleModelChange,
  onOperationSelect,
  onOperationDeselect,
  onWhatsappChange,
  carryForwardId,
  sendSmsToCustomer,
  onSendSmsChange
}) => {
  return (
    <Form
      form={form}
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
                  onChange={onServiceAdvisorChange}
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
                    message: "Please input customer mobile number!",
                  },
                ]}
              >
                <Input
                  placeholder="Customer Mobile"
                  onPressEnter={(e) => onMobileNumberSearch(e.target.value)}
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
                    message: "Please input customer whatsapp number!",
                  },
                ]}
              >
                <Input
                  placeholder="Customer Whatsapp Number"
                  onChange={onWhatsappChange}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item
                label="Customer Name"
                name="customerName"
                rules={[
                  {
                    required: true,
                    message: "Please input customer name!",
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
                rules={[
                  {
                    required: false,
                    message: "Please input customer email!",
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
                label="Vehicle Registration Number"
                name="vehicleRegNo"
                rules={[
                  {
                    required: true,
                    message: "Please input vehicle registration number!",
                  },
                ]}
              >
                <Input
                  placeholder="Vehicle Registration Number"
                  onPressEnter={(e) => onRegNumberSearch(e.target.value)}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item
                label="VIN Number"
                name="vinNumber"
                rules={[
                  {
                    required: true,
                    message: "Please input VIN number!",
                  },
                ]}
              >
                <Input
                  placeholder="VIN Number"
                  onPressEnter={(e) => onVinNumberSearch(e.target.value)}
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
                    message: "Please select vehicle model!",
                  },
                ]}
              >
                <Select
                  placeholder="Vehicle Model"
                  onChange={onVehicleModelChange}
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
                rules={[
                  {
                    required: true,
                    message: "Please input vehicle model year!",
                  },
                ]}
              >
                <InputNumber
                  style={{ width: "100%" }}
                  placeholder="Vehicle Model Year"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item
                label="KM Reading"
                name="KmReading"
                rules={[
                  {
                    required: true,
                    message: "Please input KM reading!",
                  },
                ]}
              >
                <InputNumber
                  style={{ width: "100%" }}
                  placeholder="KM Reading"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item
                label="Vehicle Operations"
                name="vehicleOperationIds"
                rules={[
                  {
                    required: true,
                    message: "Please select vehicle operations!",
                  },
                ]}
              >
                <Select
                  mode="multiple"
                  placeholder="Vehicle Operations"
                  onSelect={onOperationSelect}
                  onDeselect={onOperationDeselect}
                >
                  {vehicleOperations.map((operation) => {
                    return (
                      <Select.Option value={operation.id}>
                        {operation.name}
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
                      message: "Please input extra service hours!",
                    },
                  ]}
                >
                  <InputNumber
                    style={{ width: "100%" }}
                    placeholder="Extra Service Hours"
                  />
                </Form.Item>
              </Col>
            </Row>
          )}
          <Row>
            <Col span={24}>
              <Form.Item
                label="Status"
                name="statusCode"
                rules={[
                  {
                    required: true,
                    message: "Please select status!",
                  },
                ]}
              >
                <Select placeholder="Status">
                  {bookingStatuses.map((status) => {
                    return (
                      <Select.Option value={status.code}>
                        {status.name}
                      </Select.Option>
                    );
                  })}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item label="Remarks" name="remarks">
                <Input.TextArea placeholder="Remarks" />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item name="sendSmsToCustomer" valuePropName="checked">
                <Checkbox onChange={onSendSmsChange}>
                  Send SMS to Customer
                </Checkbox>
              </Form.Item>
            </Col>
          </Row>
        </Col>
      </Row>
    </Form>
  );
};