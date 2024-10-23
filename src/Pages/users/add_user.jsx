import React, { useState, useEffect } from "react";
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
  Tag,
  DatePicker,
  Result,
} from "antd";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  getUsersAction,
  getRolesAction,
  getEmployeesAction,
  addUserAction,
  getServiceCentersFetch,
} from "../../redux/actions";
import { PageLoader } from "../../components";
import Search from "antd/es/input/Search";
import { rolesConstants } from "../../constants";

const {
  SUPER_ADMIN,
  ADMIN,
  RECEPTIONIST,
  SERVICE_ADVISOR,
  SERVICE_TECHNICIAN,
  VIEW_ONLY,
} = rolesConstants;
const AddUser = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [form] = Form.useForm();

  const profileLoading = useSelector((state) => state.profile.loading);
  const profile = useSelector((state) => state.profile.data);

  const usersLoading = useSelector((state) => state.users.loading);
  const users = useSelector((state) => state.users.list);

  const rolesLoading = useSelector((state) => state.roles.loading);
  const roles = useSelector((state) => state.roles.list);

  const employeesLoading = useSelector((state) => state.employees.loading);
  const employees = useSelector((state) => state.employees.list);

  const { loading: serviceCentersLoading, list: serviceCenters } = useSelector(
    (state) => state.serviceCenters
  );
  const { addUserLoading, addUserSuccess } = useSelector(
    (state) => state.users
  );

  const [filterEmployees, setFilterEmployees] = useState([]);
  const [filterUsers, setFilterUsers] = useState([]);

  const [selectedRoleCode, setSelectedRoleCode] = useState(null);
  const [selectedFromDate, setSelectedFromDate] = useState(null);

  useEffect(() => {
    dispatch(getUsersAction(navigate, true));
    dispatch(getEmployeesAction(navigate));
    dispatch(getRolesAction(navigate));
    dispatch(getServiceCentersFetch(navigate));
  }, []);

  useEffect(() => {
    if (roles.length) {
      const roleCode = roles[0].code;
      form.setFieldsValue({
        role_code: roleCode,
      });
      setSelectedRoleCode(roleCode);
    }
  }, [roles, form]);

  useEffect(() => {
    if (employees.length) {
      const filterEmployees = employees.filter((employee) => {
        return !users.find((user) => user.employeeId === employee.employeeId);
      });
      setFilterEmployees(filterEmployees);
    }
  }, [employees, users]);

  useEffect(() => {
    setFilterUsers(users);
    if (users.length) {
    }
  }, [users]);

  useEffect(() => {
    if (addUserSuccess) {
      form.resetFields();
    }
  }, [addUserSuccess, form]);

  const handleSubmitClick = () => {
    form.submit();
  };

  const onFormSubmit = (values) => {
    const selectedEmployee = users.find(
      (user) => user.employeeId === values.employeeId
    );
    if (selectedEmployee)
      return message.error("This Employee has already been added.");
    let obj = {};
    if ([SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(values.role_code)) {
      obj = {
        ...values,
        serviceCenterCode: values["servicecenter_code"],
        fromDate: values["from_date"].format("YYYY-MM-DD"),
        toDate: values["to_date"]
          ? values["to_date"].format("YYYY-MM-DD")
          : null,
      };
    } else {
      obj = values;
    }
    console.log(obj);
    dispatch(addUserAction(obj, navigate));
    // form.resetFields();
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
      render: (_, row) => {
        return row.email ? row.email : "N/A";
      },
    },
    {
      title: "Service Centers",
      dataIndex: "serviceCenters",
      key: "serviceCenters",
      render: (_, row) => {
        return [SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(row.roleCode) ? (
          row.serviceCenters.length ? (
            <Tag>{`${row.serviceCenters[0].code} (${dayjs(
              row.serviceCenters[0].fromDate
            ).format("YYYY-MM-DD")} - ${
              row.serviceCenters[0].toDate
                ? dayjs(row.serviceCenters[0].toDate).format("YYYY-MM-DD")
                : "Continue"
            })`}</Tag>
          ) : (
            "---"
          )
        ) : row.serviceCenters.length ? (
          row.serviceCenters.map((company) => <Tag>{company.code}</Tag>)
        ) : (
          "---"
        );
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
      {profileLoading ? (
        <PageLoader />
      ) : profile && profile.roleCode !== SUPER_ADMIN ? (
        <Result
          status="403"
          title="Unauthorized"
          subTitle="Sorry, you are not authorized to access this page."
        />
      ) : usersLoading ||
        rolesLoading ||
        employeesLoading ||
        serviceCentersLoading ? (
        <PageLoader />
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
                    Add New User
                  </h1>
                </Divider>
              </Col>
            </Row>
            <Row justify="space-between">
              <Col
                xs={{ span: 24, offset: 0 }}
                sm={{ span: 18, offset: 3 }}
                md={{ span: 12, offset: 6 }}
                lg={{ span: 12, offset: 6 }}
                xl={{ span: 12, offset: 6 }}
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
                        name="emp_id"
                        label="Employee"
                        rules={[
                          {
                            required: true,
                            message: "Please select Employee",
                          },
                        ]}
                      >
                        <Select
                          placeholder="Select Employee"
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
                          {filterEmployees.map((employee) => {
                            return (
                              <Select.Option value={employee.employeeId}>
                                {`${employee.employeeId} - ${employee.name}`}
                              </Select.Option>
                            );
                          })}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        name="role_code"
                        label="Role"
                        rules={[
                          {
                            required: true,
                            message: "Please select Role",
                          },
                        ]}
                      >
                        <Select
                          value={selectedRoleCode}
                          onChange={(value) => {
                            setSelectedRoleCode(value);
                          }}
                          placeholder="Select Role"
                        >
                          {roles.map((role) => {
                            return (
                              <Select.Option value={role.code}>
                                {role.name}
                              </Select.Option>
                            );
                          })}
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>
                  {[SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(
                    selectedRoleCode
                  ) ? (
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
                            disabledDate={(current) => {
                              let customDate = dayjs().subtract(1, "day");
                              return dayjs(customDate) >= current;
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
                            disabled={!selectedFromDate}
                            disabledDate={(current) => {
                              return (
                                selectedFromDate &&
                                current &&
                                current < dayjs(selectedFromDate)
                              );
                            }}
                            style={{ width: "100%" }}
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  ) : (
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
                  )}
                  <Row>
                    <Col span={24}>
                      <Button
                        type="primary"
                        htmlType="submit"
                        //   block
                        loading={addUserLoading}
                        // onClick={() => handleSubmitClick()}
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
          <Card style={{ borderRadius: "8px", marginTop: "8px" }}>
            <Row style={{ marginBottom: "16px" }}>
              <Col span={6}>
                <Search
                  disabled={usersLoading}
                  placeholder="Search existing employees"
                  allowClear
                  enterButton="Search"
                  onSearch={(value) => {
                    const searchUsers = users.filter((user) => {
                      return (
                        user.userName
                          .toLowerCase()
                          .includes(value.trim().toLowerCase()) ||
                        user.employeeId.trim().includes(value.trim())
                      );
                    });
                    setFilterUsers(searchUsers);
                    // console.log(value);
                  }}
                />
              </Col>
            </Row>
            <Row>
              <Col md={{ span: 24, offset: 0 }}>
                <Table
                  bordered
                  dataSource={filterUsers}
                  columns={usersTableColumns}
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: false,
                  }}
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
    </>
  );
};

export default AddUser;
