import React, { useState, useEffect, useCallback } from "react";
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
  DatePicker,
  Result,
  Popconfirm,
  Drawer,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  getUsersAction,
  getRolesAction,
  getEmployeesAction,
  addUserAction,
  getServiceCentersFetch,
  getBrandsAction,
  deleteUserAction,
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

  const {
    loading: profileLoading,
    data: profile,
    selectedBrand: selectedGlobalBrand,
  } = useSelector((state) => state.profile);
  const {
    loading: usersLoading,
    list: users,
    addUserLoading,
    addUserSuccess,
    deleteUserLoading,
  } = useSelector((state) => state.users);
  const { loading: rolesLoading, list: roles } = useSelector(
    (state) => state.roles,
  );

  const { loading: employeesLoading, list: employees } = useSelector(
    (state) => state.employees,
  );

  const { loading: serviceCentersLoading, list: serviceCenters } = useSelector(
    (state) => state.serviceCenters,
  );
  const { loading: brandsLoading, list: brands } = useSelector(
    (state) => state.brands,
  );

  const [filterEmployees, setFilterEmployees] = useState([]);
  const [filterUsers, setFilterUsers] = useState([]);
  const [selectedRoleCode, setSelectedRoleCode] = useState(null);
  const [selectedFromDate, setSelectedFromDate] = useState(null);
  const [brandServiceCenters, setBrandServiceCenters] = useState({});
  const [currentFetchingBrand, setCurrentFetchingBrand] = useState(null);
  const [selectedAssignments, setSelectedAssignments] = useState([]);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [addAssignmentForm] = Form.useForm();
  const [selectedBrandInDrawer, setSelectedBrandInDrawer] = useState(null);

  const fetchServiceCenters = useCallback(
    (brandCode) => {
      if (serviceCentersLoading || brandServiceCenters[brandCode]) return;
      setCurrentFetchingBrand(brandCode);
      dispatch(getServiceCentersFetch(navigate, brandCode));
    },
    [dispatch, navigate, serviceCentersLoading, brandServiceCenters],
  );

  useEffect(() => {
    if (!serviceCentersLoading && currentFetchingBrand) {
      setBrandServiceCenters((prev) => ({
        ...prev,
        [currentFetchingBrand]: [...serviceCenters],
      }));
      setCurrentFetchingBrand(null);
    }
  }, [serviceCentersLoading, currentFetchingBrand, serviceCenters]);

  useEffect(() => {
    dispatch(getBrandsAction(navigate));
    dispatch(getEmployeesAction(navigate));
    dispatch(getUsersAction(navigate, true));
  }, [dispatch, navigate]);

  useEffect(() => {
    if (brands.length > 0 && roles.length === 0) {
      dispatch(getRolesAction(navigate, brands[0].brandCode));
    }
  }, [brands, roles, dispatch, navigate]);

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
  }, [users]);

  useEffect(() => {
    if (addUserSuccess) {
      form.resetFields();
      setSelectedFromDate(null);
      setSelectedAssignments([]);
    }
  }, [addUserSuccess, form]);

  const onFormSubmit = (values) => {
    const selectedEmployee = users.find(
      (user) => user.employeeId === values.employeeId,
    );
    if (selectedEmployee)
      return message.error("This Employee has already been added.");

    if (selectedAssignments.length === 0) {
      return message.error("Please add at least one brand assignment.");
    }

    const isServiceRole = [SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(
      values.role_code,
    );

    const obj = {
      employeeId: values.employeeId,
      role_code: values.role_code,
      brands: selectedAssignments.map((assign) => ({
        brandCode: assign.brandCode,
        serviceCenters: assign.serviceCenterCodes.map((sc) => ({
          code: sc,
          fromDate: isServiceRole
            ? assign.fromDate
              ? assign.fromDate.format("YYYY-MM-DD")
              : null
            : null,
          toDate: isServiceRole
            ? assign.toDate
              ? assign.toDate.format("YYYY-MM-DD")
              : null
            : null,
        })),
      })),
    };

    console.log("Submitting user:", obj);
    dispatch(addUserAction(obj, navigate));
  };

  const usersTableColumns = [
    {
      title: "User ID",
      dataIndex: "id",
      key: "id",
      defaultSortOrder: "descend",
      sorter: (a, b) => a.id - b.id,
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
      render: (_, row) => (row.email ? row.email : "N/A"),
    },
    {
      title: "Role",
      dataIndex: "roleName",
      key: "roleName",
    },
    {
      title: "Service Centers",
      key: "serviceCenters",
      render: (_, row) => {
        if (!row.brands || !row.brands.length) return "---";

        return row.brands.map((brand) => (
          <div key={brand.brandCode} style={{ marginBottom: 8 }}>
            <strong>{brand.brandName}</strong>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                marginTop: 4,
              }}
            >
              {(brand.serviceCenters || []).map((sc) => (
                <div
                  key={sc.code}
                  style={{
                    padding: "2px 8px",
                    background: "#f0f0f0",
                    borderRadius: "12px",
                    fontSize: 12,
                  }}
                >
                  {sc.code}
                  {[SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(
                    row.roleCode,
                  ) && (
                    <div style={{ fontSize: 10, color: "#888" }}>
                      {sc.fromDate
                        ? `${dayjs(sc.fromDate).format("DD MMM")} - ${
                            sc.toDate
                              ? dayjs(sc.toDate).format("DD MMM")
                              : "Continue"
                          }`
                        : ""}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ));
      },
    },

    {
      title: "Actions",
      dataIndex: "actions",
      fixed: "right",
      width: 150,
      render: (_, row) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Button
            type="link"
            onClick={() => {
              window.open(
                `/users/edit/${row.id}?brandCode=${selectedGlobalBrand?.brandCode}`,
                "_blank",
                "noopener,noreferrer",
              );
            }}
          >
            Edit
          </Button>

          <Popconfirm
            title="Are you sure to delete this user?"
            description="This action cannot be undone."
            okText="Yes"
            cancelText="No"
            onConfirm={() => {
              dispatch(deleteUserAction(row.id, navigate));
            }}
          >
            <Button type="link" danger>
              Delete
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  const filterOption = (input, option) =>
    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0;

  const handleRoleChange = (value) => {
    setSelectedRoleCode(value);
    setSelectedAssignments([]);
    setSelectedFromDate(null);
  };

  // Open drawer for add
  const openAddDrawer = () => {
    addAssignmentForm.resetFields();
    setSelectedBrandInDrawer(null);
    setDrawerVisible(true);
  };

  // Handle form submit in drawer
  const onAssignmentFormSubmit = (values) => {
    const isServiceRole = [SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(
      selectedRoleCode,
    );
    const brand = brands.find((b) => b.brandCode === values.brandCode);

    // For service roles, serviceCenterCodes should be single value, convert to array
    const serviceCenterCodes = isServiceRole
      ? [values.serviceCenterCodes] // Single service center for service roles
      : Array.isArray(values.serviceCenterCodes)
        ? values.serviceCenterCodes
        : [values.serviceCenterCodes];

    const newAssignment = {
      key: Date.now() + Math.random(),
      brandCode: values.brandCode,
      brandName: brand ? brand.brandName : "",
      serviceCenterCodes,
      fromDate: values.fromDate || null,
      toDate: values.toDate || null,
    };

    setSelectedAssignments([...selectedAssignments, newAssignment]);
    setDrawerVisible(false);
    message.success("Assignment added successfully.");
  };

  // Delete assignment
  const handleDeleteAssignment = (index) => {
    const updated = selectedAssignments.filter((_, i) => i !== index);
    setSelectedAssignments(updated);
    message.success("Assignment deleted successfully.");
  };

  const isServiceRole =
    selectedRoleCode &&
    [SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(selectedRoleCode);

  const assignmentColumns = [
    {
      title: "Brand",
      dataIndex: "brandName",
      key: "brandName",
    },
    {
      title: "Service Centers",
      key: "serviceCenters",
      render: (_, record) => record.serviceCenterCodes.join(", "),
    },
    ...(isServiceRole
      ? [
          {
            title: "From Date",
            dataIndex: "fromDate",
            key: "fromDate",
            render: (date) => (date ? date.format("YYYY-MM-DD") : "-"),
          },
          {
            title: "To Date",
            dataIndex: "toDate",
            key: "toDate",
            render: (date) => (date ? date.format("YYYY-MM-DD") : "-"),
          },
        ]
      : []),
    {
      title: "Actions",
      key: "actions",
      render: (_, record, index) => (
        <span>
          <Popconfirm
            title="Delete this assignment?"
            onConfirm={() => handleDeleteAssignment(index)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger size="small">
              Delete
            </Button>
          </Popconfirm>
        </span>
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
      ) : usersLoading || rolesLoading || employeesLoading || brandsLoading ? (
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
                        name="employeeId"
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
                          filterOption={filterOption}
                        >
                          {filterEmployees.map((employee) => (
                            <Select.Option
                              key={employee.employeeId}
                              value={employee.employeeId}
                            >
                              {`${employee.employeeId} - ${employee.name}`}
                            </Select.Option>
                          ))}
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
                          onChange={handleRoleChange}
                          placeholder="Select Role"
                        >
                          {roles.map((role) => (
                            <Select.Option key={role.code} value={role.code}>
                              {role.name}
                            </Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>
                  {selectedRoleCode && (
                    <Row gutter={16} style={{ marginTop: 16 }}>
                      <Col span={24}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: 16,
                          }}
                        >
                          <h3>
                            {[SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(
                              selectedRoleCode,
                            )
                              ? "Service Assignments"
                              : "Brand Assignments"}
                          </h3>
                          <div style={{ textAlign: "right" }}>
                            <Button
                              type="primary"
                              onClick={openAddDrawer}
                              icon={<PlusOutlined />}
                            >
                              {[SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(
                                selectedRoleCode,
                              )
                                ? "Add Assignment"
                                : "Add Brand Assignment"}
                            </Button>
                          </div>
                        </div>
                        <Table
                          dataSource={selectedAssignments}
                          columns={assignmentColumns}
                          pagination={false}
                          rowKey="key"
                          size="small"
                        />
                      </Col>
                    </Row>
                  )}
                  <Row>
                    <Col span={24}>
                      <Button
                        type="primary"
                        htmlType="submit"
                        loading={addUserLoading}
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
                  rowKey="id"
                  loading={{
                    indicator: (
                      <div>
                        <Spin />
                      </div>
                    ),
                    spinning: usersLoading || deleteUserLoading,
                  }}
                />
              </Col>
            </Row>
          </Card>

          {/* Assignment Drawer */}
          <Drawer
            title="Add Assignment"
            width={520}
            onClose={() => setDrawerVisible(false)}
            open={drawerVisible}
            bodyStyle={{ paddingBottom: 80 }}
            footer={
              <div
                style={{
                  textAlign: "right",
                }}
              >
                <Button
                  onClick={() => setDrawerVisible(false)}
                  style={{ marginRight: 8 }}
                >
                  Cancel
                </Button>
                <Button onClick={addAssignmentForm.submit} type="primary">
                  Add
                </Button>
              </div>
            }
          >
            <Form
              layout="vertical"
              form={addAssignmentForm}
              onFinish={onAssignmentFormSubmit}
              autoComplete="off"
            >
              <Form.Item
                name="brandCode"
                label="Brand"
                rules={[{ required: true, message: "Please select Brand" }]}
              >
                <Select
                  placeholder="Select Brand"
                  showSearch
                  optionFilterProp="children"
                  filterOption={filterOption}
                  onChange={(value) => {
                    setSelectedBrandInDrawer(value);
                    addAssignmentForm.setFieldsValue({
                      serviceCenterCodes: isServiceRole ? null : [],
                      fromDate: null,
                      toDate: null,
                    });
                    if (value) {
                      fetchServiceCenters(value);
                    }
                  }}
                >
                  {brands.map((brand) => {
                    const alreadyAssigned = selectedAssignments.some(
                      (a) => a.brandCode === brand.brandCode,
                    );
                    return (
                      <Select.Option
                        key={brand.brandCode}
                        value={brand.brandCode}
                        disabled={alreadyAssigned}
                      >
                        {brand.brandName}
                      </Select.Option>
                    );
                  })}
                </Select>
              </Form.Item>

              <Form.Item
                name="serviceCenterCodes"
                label="Service Center(s)"
                rules={[
                  {
                    required: true,
                    message: "Please select Service Center(s)",
                  },
                  ...(isServiceRole
                    ? []
                    : [
                        {
                          type: "array",
                          min: 1,
                          message: "Please select at least one Service Center",
                        },
                      ]),
                ]}
              >
                <Select
                  mode={isServiceRole ? undefined : "multiple"}
                  placeholder={
                    isServiceRole
                      ? "Select Service Center"
                      : "Select Service Centers"
                  }
                  showSearch
                  optionFilterProp="children"
                  filterOption={filterOption}
                  disabled={!selectedBrandInDrawer}
                  loading={
                    serviceCentersLoading &&
                    currentFetchingBrand === selectedBrandInDrawer
                  }
                >
                  {(brandServiceCenters[selectedBrandInDrawer] || []).map(
                    (serviceCenter) => (
                      <Select.Option
                        key={serviceCenter.code}
                        value={serviceCenter.code}
                      >
                        {`${serviceCenter.code} - ${serviceCenter.name}`}
                      </Select.Option>
                    ),
                  )}
                </Select>
              </Form.Item>

              {isServiceRole && (
                <>
                  <Form.Item
                    name="fromDate"
                    label="From Date"
                    rules={[
                      { required: true, message: "Please select From Date" },
                    ]}
                  >
                    <DatePicker
                      placeholder="Select From Date"
                      style={{ width: "100%" }}
                      disabledDate={(current) =>
                        current && current < dayjs().startOf("day")
                      }
                      onChange={(value) => {
                        if (!value) {
                          addAssignmentForm.setFieldsValue({ toDate: null });
                        }
                      }}
                    />
                  </Form.Item>
                  <Form.Item name="toDate" label="To Date">
                    <DatePicker
                      placeholder="Select To Date"
                      style={{ width: "100%" }}
                      disabledDate={(current) => {
                        const fromDate =
                          addAssignmentForm.getFieldValue("fromDate");
                        return fromDate && current && current < dayjs(fromDate);
                      }}
                    />
                  </Form.Item>
                </>
              )}
            </Form>
          </Drawer>
        </div>
      )}
    </>
  );
};

export default AddUser;
