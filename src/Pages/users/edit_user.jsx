import React, { useState, useEffect } from "react";
import moment from "moment";
import dayjs from "dayjs";
import {
  Row,
  Col,
  Form,
  Button,
  Select,
  Divider,
  message,
  Spin,
  Card,
  DatePicker,
} from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  getUsersAction,
  getUserDetailAction,
  getRolesAction,
  getServiceCentersFetch,
  updateUserAction,
} from "../../redux/actions";

const EditUser = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const params = useParams();
  const [form] = Form.useForm();

  const [selectedCodes, setSelectedCodes] = useState([]);

  const usersLoading = useSelector((state) => state.users.loading);
  const users = useSelector((state) => state.users.list);

  const rolesLoading = useSelector((state) => state.roles.loading);
  const roles = useSelector((state) => state.roles.list);

  const { loading: serviceCentersLoading, list: serviceCenters } = useSelector(
    (state) => state.serviceCenters
  );

  const userDetailLoading = useSelector(
    (state) => state.users.userDetailLoading
  );
  const userDetail = useSelector((state) => state.users.userDetail);
  const updateUserLoading = useSelector(
    (state) => state.users.updateUserLoading
  );

  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [selectedFromDate, setSelectedFromDate] = useState(null);

  useEffect(() => {
    dispatch(getUsersAction(navigate, true));
    dispatch(getServiceCentersFetch(navigate));
    dispatch(getRolesAction(navigate));
  }, []);

  useEffect(() => {
    dispatch(getUserDetailAction(navigate, params.id));
  }, []);

  useEffect(() => {
    if (userDetail) {
      const selectedCentersCodesData = userDetail.serviceCenters.map(
        (serviceCenter) => {
          return serviceCenter.code;
        }
      );
      setSelectedRoleId(userDetail.roleId);
      setSelectedCodes(selectedCentersCodesData);
      if (userDetail.serviceCenters && userDetail.serviceCenters.length) {
        const userServiceCenter = userDetail.serviceCenters[0];
        userDetail["servicecenter_code"] = userServiceCenter.code;
        if (userServiceCenter.fromDate) {
          const fromDateObj = dayjs(userServiceCenter.fromDate);
          setSelectedFromDate(fromDateObj.format("YYYY-MM-DD"));
          userDetail["from_date"] = fromDateObj;
        }
        if (userServiceCenter.toDate) {
          const toDateObj = dayjs(userServiceCenter.toDate);
          userDetail["to_date"] = toDateObj;
        }
      } else {
        userDetail["servicecenter_code"] = null;
        userDetail["from_date"] = null;
        userDetail["to_date"] = null;
      }
      userDetail["role_id"] = userDetail.roleId;
      userDetail["servicecenter_codes"] = selectedCentersCodesData;
      form.setFieldsValue(userDetail);
    }
  }, [userDetail, form]);

  const onFormSubmit = (values) => {
    const selectedEmployee = users.find(
      (user) => user.employeeId === values.employeeId
    );
    if (selectedEmployee)
      return message.error("This Employee has already been added.");

    let centerCodesToAdd = [];
    let centerCodesToDelete = [];

    if (values.servicecenter_codes && values.servicecenter_codes.length) {
      values.servicecenter_codes.forEach((code) => {
        if (!selectedCodes.includes(code)) {
          centerCodesToAdd.push(code);
        }
      });
    }

    if (values.servicecenter_codes && values.servicecenter_codes.length) {
      selectedCodes.forEach((selectedCode) => {
        if (!values.servicecenter_codes.includes(selectedCode)) {
          centerCodesToDelete.push(selectedCode);
        }
      });
    }
    let obj = {};
    if (values.role_id === 1 || values.role_id === 2) {
      obj = {
        ...values,
        servicecenter_codes: centerCodesToAdd,
        delete_servicecenter_codes: centerCodesToDelete,
      };
    } else {
      obj = {
        ...values,
        serviceCenterCode: values["servicecenter_code"],
        fromDate: values["from_date"].format("YYYY-MM-DD"),
        toDate: values["to_date"]
          ? values["to_date"].format("YYYY-MM-DD")
          : null,
      };
    }
    obj["user_id"] = values["id"];
    console.log(obj);
    dispatch(updateUserAction(params.id, obj, navigate));
  };

  return (
    <>
      <div>
        {usersLoading ||
        rolesLoading ||
        serviceCentersLoading ||
        userDetailLoading ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <Spin />
          </div>
        ) : (
          <div>
            <Card style={{ borderRadius: "8px" }}>
              <Row>
                <Col
                  xs={{ span: 24, offset: 0 }}
                  sm={{ span: 18, offset: 3 }}
                  md={{ span: 12, offset: 6 }}
                  lg={{ span: 12, offset: 6 }}
                  xl={{ span: 12, offset: 6 }}
                >
                  <Divider>
                    <h1 style={{ fontSize: "24px", fontWeight: "600" }}>
                      Edit User
                    </h1>
                  </Divider>
                </Col>
              </Row>
              <Row justify="center">
                <Col
                  xs={{ span: 24, offset: 0 }}
                  sm={{ span: 14, offset: 0 }}
                  md={{ span: 12, offset: 0 }}
                  lg={{ span: 12, offset: 0 }}
                  xl={{ span: 12, offset: 0 }}
                >
                  <Form
                    layout="vertical"
                    form={form}
                    onFinish={onFormSubmit}
                    autoComplete="off"
                  >
                    <Row gutter={16}>
                      <Col span={16}>
                        <Form.Item
                          name="id"
                          label="User"
                          rules={[
                            {
                              required: true,
                              message: "Please select user",
                            },
                          ]}
                        >
                          <Select
                            disabled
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
                            {users.map((user) => {
                              return (
                                <Select.Option value={user.id}>
                                  {user.userName}
                                </Select.Option>
                              );
                            })}
                          </Select>
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item
                          name="role_id"
                          label="Role"
                          rules={[
                            {
                              required: true,
                              message: "Please select Role",
                            },
                          ]}
                        >
                          <Select
                            onChange={(value) => {
                              setSelectedRoleId(value);
                            }}
                          >
                            {roles.map((role) => {
                              return (
                                <Select.Option value={role.id}>
                                  {role.name}
                                </Select.Option>
                              );
                            })}
                          </Select>
                        </Form.Item>
                      </Col>
                    </Row>
                    {selectedRoleId === 1 || selectedRoleId === 2 ? (
                      <Row>
                        <Col span={24}>
                          <Form.Item
                            name="servicecenter_codes"
                            label="Service Centers"
                            rules={[
                              {
                                required: true,
                                message: "Please select Service Centers",
                              },
                            ]}
                          >
                            <Select
                              mode="multiple"
                              placeholder="Select Service Centers"
                              showSearch
                              optionFilterProp="children"
                              filterOption={(input, option) => {
                                return (
                                  option.children
                                    .toLowerCase()
                                    .indexOf(input.toLowerCase()) >= 0
                                );
                              }}
                              style={{ width: "100%" }}
                            >
                              {serviceCenters.map((serviceCenter) => {
                                return (
                                  <Select.Option
                                    key={serviceCenter.code}
                                    // value={company.id}
                                  >
                                    {serviceCenter.name}
                                  </Select.Option>
                                );
                              })}
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                    ) : (
                      <Row gutter={12}>
                        <Col span={8}>
                          <Form.Item
                            name="servicecenter_code"
                            label="Service Center"
                            rules={[
                              {
                                required: true,
                                message: "Please select Service Center",
                              },
                            ]}
                          >
                            <Select
                              placeholder="Select Service Center"
                              showSearch
                              optionFilterProp="children"
                              filterOption={(input, option) => {
                                return (
                                  option.children
                                    .toLowerCase()
                                    .indexOf(input.toLowerCase()) >= 0
                                );
                              }}
                              style={{ width: "100%" }}
                            >
                              {serviceCenters.map((serviceCenter) => {
                                return (
                                  <Select.Option key={serviceCenter.code}>
                                    {serviceCenter.name}
                                  </Select.Option>
                                );
                              })}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            initialValue={null}
                            name="from_date"
                            label="From Date"
                            rules={[
                              {
                                required: true,
                                message: "Please select From Date",
                              },
                            ]}
                          >
                            <DatePicker
                              placeholder="Select From Date"
                              format="YYYY-MM-DD"
                              disabledDate={(current) => {
                                let customDate = moment().subtract(1, "day");
                                return moment(customDate) >= current;
                              }}
                              onChange={(value, dateString) => {
                                if (!value) {
                                  form.setFieldsValue({
                                    to_date: null,
                                  });
                                }
                                setSelectedFromDate(dateString);
                              }}
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            name="to_date"
                            label="To Date"
                            rules={[
                              {
                                required: false,
                                message: "Please Select To Date",
                              },
                            ]}
                          >
                            <DatePicker
                              placeholder="Select To Date"
                              format="YYYY-MM-DD"
                              disabled={!selectedFromDate}
                              disabledDate={(current) => {
                                return (
                                  selectedFromDate &&
                                  current &&
                                  current < moment(selectedFromDate)
                                );
                              }}
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    )}
                    {/* <Row>
                      <Col span={24}>
                        <Form.Item
                          name="servicecenter_codes"
                          label="Service Centers"
                          rules={[
                            {
                              required: true,
                              message: "Please select Companies",
                            },
                          ]}
                        >
                          <Select
                            mode="multiple"
                            style={{ width: "100%" }}
                            placeholder="Please Select Service Centers"
                            optionFilterProp="children"
                            filterOption={(input, option) => {
                              return (
                                option.children
                                  .map((x) => x.toLowerCase())
                                  .indexOf(input.toLowerCase()) >= 0
                              );
                            }}
                            onChange={(value) => {
                              console.log(value);
                            }}
                          >
                            {serviceCenters.map((serviceCenter) => {
                              return (
                                <Select.Option
                                  key={`key-${serviceCenter.code}`}
                                  value={serviceCenter.code}
                                >
                                  {serviceCenter.code} - {serviceCenter.name}
                                </Select.Option>
                              );
                            })}
                          </Select>
                        </Form.Item>
                      </Col>
                    </Row> */}
                    <Row justify="space-between">
                      <Col>
                        <Button
                          danger
                          type="primary"
                          onClick={() => navigate(-1)}
                        >
                          Cancel
                        </Button>
                      </Col>
                      <Col>
                        <Button
                          type="primary"
                          htmlType="submit"
                          //   block
                          loading={updateUserLoading}
                          //   onClick={() => handleSubmitClick()}
                        >
                          Submit
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </Col>
              </Row>
            </Card>
          </div>
        )}
      </div>
    </>
  );
};

export default EditUser;
