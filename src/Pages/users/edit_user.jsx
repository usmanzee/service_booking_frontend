import React, { useState, useEffect } from "react";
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
  Drawer,
  DatePicker,
  Table,
  Popconfirm,
  Result,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  getUserDetailAction,
  getRolesAction,
  getServiceCentersFetch,
  updateUserAction,
  getBrandsAction,
} from "../../redux/actions";
import { PageLoader } from "../../components";
import { rolesConstants } from "../../constants";

const {
  SUPER_ADMIN,
  ADMIN,
  RECEPTIONIST,
  SERVICE_ADVISOR,
  SERVICE_TECHNICIAN,
  VIEW_ONLY,
} = rolesConstants;

const EditUser = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const params = useParams();
  const [form] = Form.useForm();
  const [addAssignmentForm] = Form.useForm();

  const { loading: profileLoading, data: profile } = useSelector(
    (state) => state.profile
  );
  const { loading: rolesLoading, list: roles } = useSelector(
    (state) => state.roles
  );
  const { loading: serviceCentersLoading, list: serviceCenters } = useSelector(
    (state) => state.serviceCenters
  );
  const { loading: brandsLoading, list: brands } = useSelector(
    (state) => state.brands
  );

  const userDetailLoading = useSelector(
    (state) => state.users.userDetailLoading
  );
  const userDetail = useSelector((state) => state.users.userDetail);
  const updateUserLoading = useSelector(
    (state) => state.users.updateUserLoading
  );

  const [selectedRoleCode, setSelectedRoleCode] = useState(null);
  const [selectedAssignments, setSelectedAssignments] = useState([]);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [brandServiceCenters, setBrandServiceCenters] = useState({});
  const [currentFetchingBrand, setCurrentFetchingBrand] = useState(null);
  const [selectedBrandInDrawer, setSelectedBrandInDrawer] = useState(null);
  const [initialServiceCentersFetched, setInitialServiceCentersFetched] = useState(false);

  const fetchServiceCenters = (brandCode) => {
    if (!brandCode || brandServiceCenters[brandCode] || currentFetchingBrand === brandCode) return;
    setCurrentFetchingBrand(brandCode);
    dispatch(getServiceCentersFetch(navigate, brandCode));
  };

  useEffect(() => {
    dispatch(getBrandsAction(navigate));
    dispatch(getRolesAction(navigate));
    dispatch(getUserDetailAction(navigate, params.id));
  }, [dispatch, navigate, params.id]);

  // Store service centers when they are fetched
  useEffect(() => {
    if (!serviceCentersLoading && currentFetchingBrand && serviceCenters) {
      console.log("Storing service centers for brand:", currentFetchingBrand, serviceCenters);
      setBrandServiceCenters((prev) => {
        const updated = {
          ...prev,
          [currentFetchingBrand]: [...serviceCenters],
        };
        console.log("Updated brandServiceCenters:", updated);
        return updated;
      });
      setCurrentFetchingBrand(null);
    }
  }, [serviceCentersLoading, currentFetchingBrand, serviceCenters]);

  useEffect(() => {
    if (userDetail) {
      form.setFieldsValue({
        id: userDetail.id,
        role_code: userDetail.roleCode,
      });
      setSelectedRoleCode(userDetail.roleCode);

      const isServiceRole = [SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(
        userDetail.roleCode
      );

      const assignments = [];
      if (userDetail.brands && userDetail.brands.length > 0) {
        userDetail.brands.forEach((brand) => {
          const scCodes = brand.serviceCenters
            ? brand.serviceCenters.map((sc) => sc.code)
            : [];
          const fromDate =
            brand.serviceCenters && brand.serviceCenters.length > 0
              ? brand.serviceCenters[0].fromDate
              : null;
          const toDate =
            brand.serviceCenters && brand.serviceCenters.length > 0
              ? brand.serviceCenters[0].toDate
              : null;
          assignments.push({
            key: Date.now() + Math.random(), // Unique key for table
            brandCode: brand.brandCode,
            brandName: brand.brandName || brand.brandCode, // Use brandCode as fallback
            serviceCenterCodes: scCodes,
            fromDate: fromDate ? dayjs(fromDate) : null,
            toDate: toDate ? dayjs(toDate) : null,
          });
        });
      }

      console.log("Setting initial assignments from userDetail:", assignments);
      setSelectedAssignments(assignments);

      if (isServiceRole && assignments.length > 0) {
        const firstAssignment = assignments[0];
        form.setFieldsValue({
          brandCode: firstAssignment.brandCode,
          servicecenter_code: firstAssignment.serviceCenterCodes[0],
          from_date: firstAssignment.fromDate,
          to_date: firstAssignment.toDate,
        });
      }
    }
  }, [userDetail]);

  // Pre-fetch service centers for existing brands (run only once after initial load)
  useEffect(() => {
    if (selectedAssignments.length > 0 && userDetail && !initialServiceCentersFetched) {
      // Pre-fetch service centers for all existing brands asynchronously
      const existingBrandCodes = [...new Set(selectedAssignments.map(a => a.brandCode))];
      console.log("Pre-fetching service centers for brands:", existingBrandCodes);

      existingBrandCodes.forEach((brandCode, index) => {
        if (brandCode && !brandServiceCenters[brandCode]) {
          // Stagger the requests to avoid conflicts
          setTimeout(() => {
            console.log("Fetching service centers for brand:", brandCode);
            fetchServiceCenters(brandCode);
          }, index * 200);
        }
      });
      setInitialServiceCentersFetched(true);
    }
  }, [selectedAssignments.length, userDetail?.id]); // Only depend on the length and user id

  // Update selectedAssignments when role changes
  useEffect(() => {
    if (selectedRoleCode) {
      const isServiceRole = [SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(
        selectedRoleCode
      );
      if (!isServiceRole && selectedAssignments.length === 0) {
        // For other roles, ensure at least one empty assignment if none
        setSelectedAssignments([
          {
            key: Date.now() + Math.random(),
            brandCode: null,
            brandName: "",
            serviceCenterCodes: [],
            fromDate: null,
            toDate: null,
          },
        ]);
      }
    }
  }, [selectedRoleCode]);

  // Open drawer for add
  const openAddDrawer = () => {
    setEditingAssignment(null);
    setSelectedBrandInDrawer(null);
    addAssignmentForm.resetFields();
    setDrawerVisible(true);
  };

  // Open drawer for edit
  const openEditDrawer = (assignment, index) => {
    setEditingAssignment({ ...assignment, index });
    setSelectedBrandInDrawer(assignment.brandCode);
    addAssignmentForm.setFieldsValue({
      brandCode: assignment.brandCode,
      serviceCenterCodes:
        assignment.serviceCenterCodes.length === 1
          ? assignment.serviceCenterCodes[0]
          : assignment.serviceCenterCodes,
      fromDate: assignment.fromDate,
      toDate: assignment.toDate,
    });

    // Fetch service centers for the brand if not already available
    if (assignment.brandCode && !brandServiceCenters[assignment.brandCode]) {
      fetchServiceCenters(assignment.brandCode);
    }

    setDrawerVisible(true);
  };

  // Handle form submit in drawer
  const onAssignmentFormSubmit = (values) => {
    const isServiceRole = [SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(
      selectedRoleCode
    );
    const brand = brands.find((b) => b.brandCode === values.brandCode);

    // For service roles, serviceCenterCodes should be single value, convert to array
    const serviceCenterCodes = isServiceRole
      ? [values.serviceCenterCodes] // Single service center for service roles
      : Array.isArray(values.serviceCenterCodes)
      ? values.serviceCenterCodes
      : [values.serviceCenterCodes];

    const assignmentData = {
      key: editingAssignment
        ? editingAssignment.key
        : Date.now() + Math.random(),
      brandCode: values.brandCode,
      brandName: brand ? brand.brandName : values.brandCode, // Use brandCode as fallback
      serviceCenterCodes,
      fromDate: values.fromDate || null,
      toDate: values.toDate || null,
    };

    if (editingAssignment) {
      // Edit existing assignment
      console.log("Editing assignment at index:", editingAssignment.index, assignmentData);
      const updatedAssignments = [...selectedAssignments];
      updatedAssignments[editingAssignment.index] = assignmentData;
      console.log("Updated assignments after edit:", updatedAssignments);
      setSelectedAssignments(updatedAssignments);
      message.success("Assignment updated successfully.");
    } else {
      // Add new assignment
      console.log("Adding new assignment:", assignmentData);
      console.log("Current assignments before add:", selectedAssignments);
      const newAssignments = [...selectedAssignments, assignmentData];
      console.log("New assignments after add:", newAssignments);
      setSelectedAssignments(newAssignments);
      message.success("Assignment added successfully.");
    }

    setDrawerVisible(false);
    setEditingAssignment(null);
    setSelectedBrandInDrawer(null);
  };

  // Delete assignment
  const handleDeleteAssignment = (index) => {
    const updated = selectedAssignments.filter((_, i) => i !== index);
    setSelectedAssignments(updated);
    message.success("Assignment deleted successfully.");
  };

  // Main form submit
  const onFormSubmit = (values) => {
    const isServiceRole = [SERVICE_ADVISOR, SERVICE_TECHNICIAN].includes(
      values.role_code
    );
    if (isServiceRole && selectedAssignments.length === 0) {
      return message.error("Please add a brand assignment.");
    }
    if (!isServiceRole && selectedAssignments.length === 0) {
      return message.error("Please add at least one brand assignment.");
    }

    let obj = {
      user_id: values.id,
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

    console.log("Submit:", obj);
    dispatch(updateUserAction(params.id, obj, navigate));
  };

  const filterOption = (input, option) =>
    (option?.label ?? "").toLowerCase().indexOf(input.toLowerCase()) >= 0;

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
          <Button
            type="link"
            size="small"
            onClick={() => openEditDrawer(record, index)}
          >
            Edit
          </Button>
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
      ) : rolesLoading || userDetailLoading || brandsLoading ? (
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
            <Row>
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
                          filterOption={filterOption}
                        >
                          {userDetail && (
                            <Select.Option
                              key={userDetail.id}
                              value={userDetail.id}
                            >
                              {userDetail.userName}
                            </Select.Option>
                          )}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      {/* <Form.Item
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
                          onChange={(value) => setSelectedRoleCode(value)}
                        >
                          {roles.map((role) => (
                            <Select.Option key={role.code} value={role.code}>
                              {role.name}
                            </Select.Option>
                          ))}
                        </Select>
                      </Form.Item> */}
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
                          onChange={(value) => setSelectedRoleCode(value)}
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

                  {/* Assignments Section */}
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
                          {isServiceRole
                            ? "Service Assignments"
                            : "Brand Assignments"}
                        </h3>
                        <Button
                          type="primary"
                          onClick={openAddDrawer}
                          icon={<PlusOutlined />}
                        >
                          {isServiceRole
                            ? "Add Assignment"
                            : "Add Brand Assignment"}
                        </Button>
                      </div>
                      <Table
                        dataSource={selectedAssignments}
                        columns={assignmentColumns}
                        pagination={false}
                        rowKey="key"
                        loading={userDetailLoading}
                        size="small"
                      />
                    </Col>
                  </Row>

                  <Row justify="space-between" style={{ marginTop: 24 }}>
                    <Col>
                      <Button
                        danger
                        type="primary"
                        onClick={() => navigate(-1)}
                      >
                        Back
                      </Button>
                    </Col>
                    <Col>
                      <Button
                        type="primary"
                        htmlType="submit"
                        loading={updateUserLoading}
                      >
                        Update
                      </Button>
                    </Col>
                  </Row>
                </Form>
              </Col>
            </Row>
          </Card>

          {/* Assignment Drawer */}
          <Drawer
            title={editingAssignment ? "Edit Assignment" : "Add Assignment"}
            width={520}
            onClose={() => {
              setDrawerVisible(false);
              setEditingAssignment(null);
              setSelectedBrandInDrawer(null);
            }}
            open={drawerVisible}
            bodyStyle={{ paddingBottom: 80 }}
            footer={
              <div
                style={{
                  textAlign: "right",
                }}
              >
                <Button
                  onClick={() => {
                    setDrawerVisible(false);
                    setEditingAssignment(null);
                    setSelectedBrandInDrawer(null);
                  }}
                  style={{ marginRight: 8 }}
                >
                  Cancel
                </Button>
                <Button onClick={addAssignmentForm.submit} type="primary">
                  {editingAssignment ? "Update" : "Add"}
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
                      (a, index) =>
                        a.brandCode === brand.brandCode &&
                        (!editingAssignment ||
                          index !== editingAssignment.index)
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
                  onChange={(value) => {
                    addAssignmentForm.setFieldsValue({
                      serviceCenterCodes: value,
                    });
                  }}
                >
                  {(brandServiceCenters[selectedBrandInDrawer] || []).map(
                    (serviceCenter) => (
                      <Select.Option
                        key={serviceCenter.code}
                        value={serviceCenter.code}
                      >
                        {serviceCenter.name}
                      </Select.Option>
                    )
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

export default EditUser;
