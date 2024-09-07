import React, { useState, useEffect } from "react";
import moment from "moment";

import {
  Row,
  Col,
  Form,
  Button,
  Select,
  Divider,
  Table,
  message,
  Spin,
  Card,
  Popconfirm,
  Tag,
  Input,
} from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  getUsersAction,
  getRolesAction,
  getEmployeesAction,
  addUserAction,
  getServiceCentersFetch,
  getServiceCenterDetailFetch,
} from "../../redux/actions";
import { PageLoader } from "../../components";
import { weekDays } from "../../constants";

const UpdateServiceCenter = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const params = useParams();

  const [form] = Form.useForm();

  const usersLoading = useSelector((state) => state.users.loading);
  const users = useSelector((state) => state.users.list);

  const rolesLoading = useSelector((state) => state.roles.loading);
  const roles = useSelector((state) => state.roles.list);

  const employeesLoading = useSelector((state) => state.employees.loading);
  const employees = useSelector((state) => state.employees.list);

  const {
    loading: serviceCentersLoading,
    list: serviceCenters,
    detailLoading: serviceCenterDetailLoading,
    detail: serviceCenterDetail,
  } = useSelector((state) => state.serviceCenters);

  const addUserLoading = useSelector((state) => state.users.addUserLoading);

  const [filterEmployees, setFilterEmployees] = useState([]);
  const [selectedOffDays, setSelectedOffDays] = useState([]);

  useEffect(() => {
    dispatch(getUsersAction(navigate, true));
    dispatch(getEmployeesAction(navigate));
    dispatch(getRolesAction(navigate));
    dispatch(getServiceCentersFetch(navigate));
  }, []);

  useEffect(() => {
    dispatch(getServiceCenterDetailFetch(navigate, params.code));
  }, []);

  useEffect(() => {
    if (serviceCenterDetail) {
      setSelectedOffDays(serviceCenterDetail.offDays);
      serviceCenterDetail["off_weeks_days"] = serviceCenterDetail.offDays;
      serviceCenterDetail["service_center_name"] = serviceCenterDetail.name;
      form.setFieldsValue(serviceCenterDetail);
    }
  }, [form, serviceCenterDetail]);

  useEffect(() => {
    if (employees.length) {
      const filterEmployees = employees.filter((employee) => {
        return !users.find((user) => user.employeeId === employee.employeeId);
      });
      setFilterEmployees(filterEmployees);
    }
  }, [employees, users]);

  const handleSubmitClick = () => {
    form.submit();
  };

  const onFormSubmit = (values) => {
    const selectedEmployee = users.find(
      (user) => user.employeeId === values.employeeId
    );
    if (selectedEmployee)
      return message.error("This Employee has already been added.");

    dispatch(addUserAction(values, navigate));
    form.resetFields();
  };

  const usersTableColumns = [
    {
      title: "User ID",
      dataIndex: "id",
      key: "id",
      defaultSortOrder: "descend",
      sorter: {
        compare: (a, b) => a.id - b.id,
      },
    },
    {
      title: "Employee Id",
      dataIndex: "employeeId",
      key: "employeeId",
    },
    {
      title: "Name",
      dataIndex: "userName",
      key: "userName",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (value, row, index) => {
        return row.email ? row.email : "N/A";
      },
    },
    {
      title: "Service Centers",
      dataIndex: "serviceCenters",
      key: "serviceCenters",
      render: (value, row, index) => {
        return row.serviceCenters.length
          ? row.serviceCenters.map((company) => <Tag>{company.code}</Tag>)
          : "N/A";
      },
    },
    {
      title: "Role",
      dataIndex: "roleName",
      key: "roleName",
    },
    {
      title: "Actions",
      dataIndex: "actions",
      fixed: "right",
      width: 100,
      render: (_, row) => (
        <Button
          type="link"
          onClick={() => {
            navigate(`/users/edit/${row.id}`);
          }}
        >
          Edit
        </Button>
      ),
    },
  ];

  return (
    <>
      <div>
        {usersLoading &&
        rolesLoading &&
        employeesLoading &&
        serviceCentersLoading ? (
          <PageLoader />
        ) : (
          <div>
            <Card
              title="Update Name/Off Week days"
              style={{ borderRadius: "8px", marginBottom: "8px" }}
            >
              <Row justify="space-between">
                <Col
                  xs={{ span: 24, offset: 0 }}
                  sm={{ span: 18, offset: 3 }}
                  md={{ span: 8, offset: 8 }}
                  lg={{ span: 8, offset: 8 }}
                  xl={{ span: 8, offset: 8 }}
                >
                  <Form
                    layout="vertical"
                    form={form}
                    onFinish={onFormSubmit}
                    autoComplete="off"
                  >
                    <Row gutter={16}>
                      <Col span={24}>
                        <Form.Item
                          name="service_center_name"
                          label="Service Center Name"
                          rules={[
                            {
                              required: true,
                              message: "Please add Service Center Name",
                            },
                          ]}
                        >
                          <Input placeholder="Service Center Name" />
                        </Form.Item>
                      </Col>
                    </Row>
                    <Row>
                      <Col span={24}>
                        <Form.Item
                          name="off_weeks_days"
                          label="Off Week Days"
                          rules={[
                            {
                              required: true,
                              message: "Please select off week days",
                            },
                          ]}
                        >
                          <Select
                            mode="multiple"
                            placeholder="Select Off Week Days"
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
                            {weekDays.map((weekDay) => {
                              return (
                                <Select.Option key={weekDay.value}>
                                  {weekDay.name}
                                </Select.Option>
                              );
                            })}
                          </Select>
                        </Form.Item>
                      </Col>
                    </Row>
                    <Row>
                      <Col span={24}>
                        <Button
                          type="primary"
                          htmlType="submit"
                          //   block
                          loading={addUserLoading}
                          onClick={() => handleSubmitClick()}
                        >
                          Submit
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </Col>
                <Col
                  xs={{ span: 24, offset: 0 }}
                  sm={{ span: 18, offset: 0 }}
                  md={{ span: 12, offset: 0 }}
                  lg={{ span: 12, offset: 0 }}
                  xl={{ span: 12, offset: 0 }}
                ></Col>
              </Row>
            </Card>

            <Card title="Update Holidays" style={{ borderRadius: "8px" }}>
              <Row>
                <Col md={{ span: 24, offset: 0 }}>
                  <Table
                    bordered
                    dataSource={[]}
                    columns={usersTableColumns}
                    pagination={false}
                    rowKey="user_id"
                    loading={{
                      indicator: (
                        <div>
                          <Spin />
                        </div>
                      ),
                      spinning: usersLoading,
                    }}
                  />
                </Col>
              </Row>
            </Card>
          </div>
        )}
      </div>
    </>
  );
};

export default UpdateServiceCenter;
