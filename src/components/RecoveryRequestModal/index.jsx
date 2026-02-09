import React from "react";
import {
  Modal,
  Form,
  Select,
  Input,
  Button,
  Spin,
  Typography,
  Divider,
  Tag,
  Descriptions,
  Table,
  DatePicker,
  Row,
  Col,
  Space,
  Checkbox,
} from "antd";
import {
  CarOutlined,
  PlusOutlined,
  EditOutlined,
  DownloadOutlined,
  CopyOutlined,
  LinkOutlined,
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import {
  getRecoveryRequestsByBooking,
  createRecoveryRequest,
  updateRecoveryRequest,
  resetRecoveryRequestsByBooking,
  resetCreateRecoveryRequest,
  resetUpdateRecoveryRequest,
} from "../../redux/RecoveryActions";
import { baseUrl } from "../../api/config";
import { message } from "antd";
import { handleCopyLink } from "../../helpers/helping-functions";

const { Text } = Typography;
const { TextArea } = Input;

// Quill editor configuration
const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ color: [] }, { background: [] }],
    [{ list: "ordered" }, { list: "bullet" }],
    ["clean"],
  ],
};

const quillFormats = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "color",
  "background",
  "list",
  "bullet",
];

export const RecoveryRequestModal = ({
  open,
  onCancel,
  booking,
  brandCode,
  allowCreate = true, // Set to false to hide create buttons (e.g., when opened from Recoveries screen)
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form] = Form.useForm();

  // View mode: 'list' | 'create' | 'update'
  const [viewMode, setViewMode] = React.useState("list");
  const [selectedRecovery, setSelectedRecovery] = React.useState(null);

  const {
    companies: { loading: companiesLoading, list: companies },
    statuses: { loading: statusesLoading, list: statuses },
    requestsByBooking: { loading: requestsLoading, list: existingRequests },
    createRequest: { loading: createLoading, success: createSuccess },
    updateRequest: { loading: updateLoading, success: updateSuccess },
  } = useSelector((state) => state.recovery);

  // Fetch recoveries when modal opens (companies/statuses should be fetched on page load)
  React.useEffect(() => {
    if (open && booking && brandCode) {
      dispatch(getRecoveryRequestsByBooking(navigate, booking.id, brandCode));
      setViewMode("list");
      setSelectedRecovery(null);
    }
  }, [open, booking, brandCode, dispatch, navigate]);

  // Handle create/update success
  React.useEffect(() => {
    // Only handle success if modal is open and booking exists
    // This prevents errors when updates from other components trigger the same Redux state
    if ((createSuccess || updateSuccess) && open && booking && brandCode) {
      // Refresh the list
      dispatch(getRecoveryRequestsByBooking(navigate, booking.id, brandCode));
      dispatch(resetCreateRecoveryRequest());
      dispatch(resetUpdateRecoveryRequest());
      setViewMode("list");
      setSelectedRecovery(null);
      form.resetFields();
    }
  }, [
    createSuccess,
    updateSuccess,
    dispatch,
    navigate,
    booking,
    brandCode,
    form,
    open,
  ]);

  // Swap location values when recovery type changes
  const handleRecoveryTypeChange = (value) => {
    const currentPickup = form.getFieldValue("pickupLocation");
    const currentDropoff = form.getFieldValue("dropoffLocation");
    // Swap the values between pickup and dropoff locations
    form.setFieldsValue({
      pickupLocation: currentDropoff,
      dropoffLocation: currentPickup,
    });
  };

  // Set form values when editing (create mode is handled by handleCreateNew)
  React.useEffect(() => {
    if (viewMode === "update" && selectedRecovery) {
      form.setFieldsValue({
        recoveryCompanyId: selectedRecovery.recoveryCompanyId,
        statusCode: selectedRecovery.statusCode,
        recoveryType: selectedRecovery.recoveryType || "pickup",
        pickupLocation: selectedRecovery.pickupLocation,
        dropoffLocation: selectedRecovery.dropoffLocation,
        scheduledDate: selectedRecovery.scheduledDate
          ? dayjs(selectedRecovery.scheduledDate)
          : null,
        transportDate: selectedRecovery.transportDate
          ? dayjs(selectedRecovery.transportDate)
          : null,
        driverName: selectedRecovery.driverName,
        vehicleReceiverName: selectedRecovery.vehicleReceiverName,
        chargeTo: selectedRecovery.chargeTo,
        recoveryCompanyNotes: selectedRecovery.recoveryCompanyNotes,
        internalNotes: selectedRecovery.internalNotes,
      });
    }
  }, [viewMode, selectedRecovery, form]);

  const handleClose = () => {
    form.resetFields();
    dispatch(resetRecoveryRequestsByBooking());
    dispatch(resetCreateRecoveryRequest());
    dispatch(resetUpdateRecoveryRequest());
    setViewMode("list");
    setSelectedRecovery(null);
    onCancel();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      if (viewMode === "update" && selectedRecovery) {
        // Update existing request
        dispatch(
          updateRecoveryRequest(navigate, {
            id: selectedRecovery.id,
            actionType: "complete_update",
            statusCode: values.statusCode,
            internalNotes: values.internalNotes,
            recoveryCompanyNotes: values.recoveryCompanyNotes,
            chargeTo: values.chargeTo,
            driverName: values.driverName,
            vehicleReceiverName: values.vehicleReceiverName,
            transportDate: values.transportDate
              ? values.transportDate.format("YYYY-MM-DD")
              : null,
            scheduledDate: values.scheduledDate
              ? values.scheduledDate.format("YYYY-MM-DD")
              : null,
            scheduledTime: null, // Disabled for now
            pickupLocation: values.pickupLocation,
            dropoffLocation: values.dropoffLocation,
            brandCode,
          }),
        );
      } else {
        // Create new request
        dispatch(
          createRecoveryRequest(navigate, {
            bookingId: booking.id,
            recoveryCompanyId: values.recoveryCompanyId,
            customerName: booking?.customerName || null,
            customerMobile: booking?.customerMobile || null,
            recoveryType: values.recoveryType || "pickup",
            pickupLocation: values.pickupLocation,
            dropoffLocation: values.dropoffLocation,
            scheduledDate: values.scheduledDate
              ? values.scheduledDate.format("YYYY-MM-DD")
              : null,
            scheduledTime: null, // Disabled for now
            vehicleBrand: booking?.vehicleModelName || null,
            vehicleModel: booking?.vehicleModelYear || null,
            vehicleRegNo: booking?.vehicleRegNumber,
            chassisNo: booking?.vinNumber,
            chargeTo: values.chargeTo,
            recoveryCompanyNotes: values.recoveryCompanyNotes,
            internalNotes: values.internalNotes,
            statusCode: values.statusCode || "tc_shared",
            brandCode,
            sendSmsToCustomer: values.sendSmsToCustomer || false,
          }),
        );
      }
    } catch (error) {
      console.error("Validation failed:", error);
    }
  };

  const handleCreateNew = (type) => {
    setViewMode("create");
    setSelectedRecovery(null);
    form.resetFields();
    const serviceCenterName = booking?.serviceCenterName || "";
    form.setFieldsValue({
      recoveryType: type,
      statusCode: "tc_shared",
      scheduledDate: dayjs(),
      pickupLocation: type === "dropoff" ? serviceCenterName : "",
      dropoffLocation: type === "pickup" ? serviceCenterName : "",
      recoveryCompanyNotes: "KINDLY ARRANGE RECOVERY FOR THE BELOW VEHICLE/S:",
      sendSmsToCustomer: false,
    });
  };

  const handleUpdate = (record) => {
    setSelectedRecovery(record);
    setViewMode("update");
  };

  const handleBackToList = () => {
    setViewMode("list");
    setSelectedRecovery(null);
    form.resetFields();
  };

  // Check which recovery types already exist
  const existingTypes = existingRequests.map((r) => r.recoveryType);
  const canCreatePickup = !existingTypes.includes("pickup");
  const canCreateDropoff = !existingTypes.includes("dropoff");

  // Handle PDF download
  const handleDownloadPdf = async (record) => {
    try {
      const token = localStorage.getItem("token");
      const apiUrl = baseUrl();

      const response = await fetch(
        `${apiUrl}/api/recovery/${record.id}/download-pdf`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            app_code: brandCode,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to download PDF");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Recovery_Request_${record.id}_${record.recoveryType?.toUpperCase()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      message.success("PDF downloaded successfully");
    } catch (error) {
      console.error("PDF download error:", error);
      message.error("Failed to download PDF");
    }
  };

  const handleGenerateNewToken = async (record) => {
    try {
      const token = localStorage.getItem("token");
      const apiUrl = baseUrl();

      const response = await fetch(
        `${apiUrl}/api/recovery/generate-customer-token`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            app_code: brandCode,
          },
          body: JSON.stringify({
            recoveryRequestId: record.id,
            customerMobile: record.customerMobile,
          }),
        },
      );

      const result = await response.json();

      if (response.ok && result.data?.publicLink) {
        await navigator.clipboard.writeText(result.data.publicLink);
        message.success("New customer link generated and copied to clipboard!");
        // Refresh the recovery requests to show updated token
        dispatch(getRecoveryRequestsByBooking(navigate, booking.id, brandCode));
      } else {
        message.error(result.message || "Failed to generate customer link");
      }
    } catch (error) {
      console.error("Generate token error:", error);
      message.error("Failed to generate customer link");
    }
  };

  const isLoading = companiesLoading || statusesLoading || requestsLoading;
  const isSaving = createLoading || updateLoading;

  // Table columns for list view
  const columns = [
    {
      title: "Type",
      dataIndex: "recoveryType",
      key: "recoveryType",
      render: (text) => (
        <Tag color={text === "pickup" ? "blue" : "green"}>
          {text?.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: "Status",
      dataIndex: "statusTitle",
      key: "statusTitle",
      render: (text, record) => <Tag>{text || record.statusCode}</Tag>,
    },
    {
      title: "Company",
      dataIndex: "recoveryCompanyName",
      key: "recoveryCompanyName",
    },
    {
      title: "Scheduled Date",
      dataIndex: "scheduledDate",
      key: "scheduledDate",
      render: (text) => (text ? dayjs(text).format("MMM DD, YYYY") : "-"),
    },
    {
      title: "Customer Signature",
      key: "signature",
      render: (_, record) =>
        record.signaturePath ? (
          <Tag color="green">Signed</Tag>
        ) : (
          <Tag color="default">Not Signed</Tag>
        ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space size="small">
          {record.statusCode !== "completed" && (
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleUpdate(record)}
            >
              Update
            </Button>
          )}
          <Button
            type="link"
            icon={<DownloadOutlined />}
            onClick={() => handleDownloadPdf(record)}
          >
            Download PDF
          </Button>
        </Space>
      ),
    },
  ];

  const renderListView = () => (
    <>
      {/* Booking Info */}
      <Descriptions size="small" column={2} style={{ marginBottom: 16 }}>
        <Descriptions.Item label="Booking ID">
          <Text strong>#{booking?.id}</Text>
        </Descriptions.Item>
        <Descriptions.Item label="Customer">
          {booking?.customerName}
        </Descriptions.Item>
        <Descriptions.Item label="Mobile">
          {booking?.customerMobile}
        </Descriptions.Item>
        <Descriptions.Item label="Vehicle">
          {booking?.vehicleRegNumber}
        </Descriptions.Item>
      </Descriptions>

      <Divider style={{ margin: "12px 0" }} />

      {/* Existing Recoveries Header with Create Buttons */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Text strong>Existing Recovery Requests</Text>
        </Col>
        <Col>
          {/* Create New Recovery Buttons - only shown when allowCreate is true */}
          {allowCreate && (canCreatePickup || canCreateDropoff) && (
            <Space>
              {canCreatePickup && (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => handleCreateNew("pickup")}
                >
                  Create Pickup Recovery
                </Button>
              )}
              {canCreateDropoff && (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => handleCreateNew("dropoff")}
                >
                  Create Dropoff Recovery
                </Button>
              )}
            </Space>
          )}
          {allowCreate && !canCreatePickup && !canCreateDropoff && (
            <Text type="secondary">
              Maximum recoveries (Pickup & Dropoff) already created
            </Text>
          )}
        </Col>
      </Row>

      <Table
        dataSource={existingRequests}
        columns={columns}
        rowKey="id"
        size="small"
        pagination={false}
        locale={{ emptyText: "No recovery requests found for this booking" }}
        expandable={{
          expandedRowRender: (record) => (
            <div style={{ padding: "16px", backgroundColor: "#fafafa" }}>
              <Row gutter={16}>
                <Col span={8}>
                  <Text strong>Pickup Location:</Text>
                  <p>{record.pickupLocation || "N/A"}</p>
                </Col>
                <Col span={8}>
                  <Text strong>Dropoff Location:</Text>
                  <p>{record.dropoffLocation || "N/A"}</p>
                </Col>
                <Col span={8}>
                  <Text strong>Charge To:</Text>
                  <p>{record.chargeTo || "N/A"}</p>
                </Col>
              </Row>

              {(record.signaturePath || record.customerMobile) && (
                <>
                  <Divider style={{ margin: "12px 0" }} />
                  <Row gutter={16}>
                    <Col span={24}>
                      <Text strong style={{ color: "#1890ff" }}>
                        Customer Authorization
                      </Text>
                    </Col>
                  </Row>
                  <Row gutter={16} style={{ marginTop: 8 }}>
                    {record.signaturePath && (
                      <>
                        <Col span={6}>
                          <Text strong>Signed By:</Text>
                          <p>{record.signedByName || "N/A"}</p>
                        </Col>
                        <Col span={6}>
                          <Text strong>Signed At:</Text>
                          <p>
                            {record.signatureCreatedAt
                              ? dayjs(record.signatureCreatedAt).format(
                                  "MMM DD, YYYY HH:mm",
                                )
                              : "N/A"}
                          </p>
                        </Col>
                      </>
                    )}
                    {record.customerMobile && !record.signaturePath && (
                      <Col span={12}>
                        {!record.customerAuthToken ? (
                          <Space direction="vertical" size={4}>
                            <Text type="secondary" style={{ fontSize: "12px" }}>
                              Generate a link to send to customer for authorization.
                            </Text>
                            <Button
                              type="primary"
                              size="small"
                              icon={<LinkOutlined />}
                              onClick={() => handleGenerateNewToken(record)}
                            >
                              Generate Link
                            </Button>
                          </Space>
                        ) : record.isCustomerAuthTokenExpired ? (
                          <Space direction="vertical" size={4}>
                            <Tag color="red">Link Expired</Tag>
                            <Text type="secondary" style={{ fontSize: "12px" }}>
                              The previous link has expired. Generate a new one.
                            </Text>
                            <Button
                              type="primary"
                              size="small"
                              icon={<LinkOutlined />}
                              onClick={() => handleGenerateNewToken(record)}
                            >
                              Generate New Link
                            </Button>
                          </Space>
                        ) : (
                          <Space
                            direction="vertical"
                            size={4}
                            style={{ width: "100%" }}
                          >
                            <Text type="secondary" style={{ fontSize: "12px" }}>
                              Copy and send this link to customer for authorization:
                            </Text>
                            <Space.Compact style={{ width: "100%" }}>
                              <Input
                                value={record.customerAuthToken}
                                readOnly
                                size="small"
                                style={{ fontSize: "11px" }}
                              />
                              <Button
                                type="primary"
                                size="small"
                                icon={<CopyOutlined />}
                                onClick={() =>
                                  handleCopyLink(
                                    record.customerAuthToken,
                                    () => message.success("Link copied!"),
                                    () => message.error("Failed to copy"),
                                  )
                                }
                              />
                            </Space.Compact>
                            <Text type="secondary" style={{ fontSize: "10px" }}>
                              Expires:{" "}
                              {record.customerAuthTokenExpiryDate
                                ? dayjs(
                                    record.customerAuthTokenExpiryDate,
                                  ).format("MMM DD, HH:mm")
                                : "N/A"}
                            </Text>
                          </Space>
                        )}
                      </Col>
                    )}
                    {record.signaturePath && (
                      <Col span={6}>
                        <Text strong>Customer Signature:</Text>
                        <div style={{ marginTop: 4 }}>
                          <img
                            src={record.signaturePath}
                            alt="Customer Signature"
                            style={{
                              maxWidth: "200px",
                              maxHeight: "80px",
                              border: "1px solid #d9d9d9",
                              borderRadius: "4px",
                              backgroundColor: "white",
                            }}
                            onError={(e) => {
                              e.target.style.display = "none";
                              e.target.nextSibling.style.display = "block";
                            }}
                          />
                          <Text type="secondary" style={{ display: "none" }}>
                            Image not available
                          </Text>
                        </div>
                      </Col>
                    )}
                  </Row>
                </>
              )}
            </div>
          ),
          rowExpandable: (record) => true,
        }}
      />
    </>
  );

  const renderFormView = () => (
    <>
      <Button
        type="link"
        onClick={handleBackToList}
        style={{ padding: 0, marginBottom: 16 }}
      >
        &larr; Back to List
      </Button>

      {/* Booking Info */}
      <Descriptions size="small" column={2} style={{ marginBottom: 16 }}>
        <Descriptions.Item label="Booking ID">
          <Text strong>#{booking?.id}</Text>
        </Descriptions.Item>
        <Descriptions.Item label="Customer">
          {booking?.customerName}
        </Descriptions.Item>
        <Descriptions.Item label="Vehicle">
          {booking?.vehicleRegNumber}
        </Descriptions.Item>
      </Descriptions>

      <Divider style={{ margin: "12px 0" }} />

      {/* Form */}
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          recoveryType: "pickup",
          statusCode: "tc_shared",
          sendSmsToCustomer: false,
        }}
      >
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="recoveryCompanyId"
              label="Recovery Company"
              rules={[
                { required: true, message: "Please select a recovery company" },
              ]}
            >
              <Select
                placeholder="Select recovery company"
                loading={companiesLoading}
                showSearch
                optionFilterProp="children"
                disabled={viewMode === "update"}
              >
                {companies.map((company) => (
                  <Select.Option key={company.id} value={company.id}>
                    {company.companyName}
                    {company.phone && ` - ${company.phone}`}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="recoveryType"
              label="Recovery Type"
              rules={[
                { required: true, message: "Please select recovery type" },
              ]}
            >
              <Select
                placeholder="Select recovery type"
                disabled={viewMode === "update"}
                onChange={handleRecoveryTypeChange}
              >
                <Select.Option
                  value="pickup"
                  disabled={viewMode === "create" && !canCreatePickup}
                >
                  Pickup{" "}
                  {viewMode === "create" &&
                    !canCreatePickup &&
                    "(Already exists)"}
                </Select.Option>
                <Select.Option
                  value="dropoff"
                  disabled={viewMode === "create" && !canCreateDropoff}
                >
                  Dropoff{" "}
                  {viewMode === "create" &&
                    !canCreateDropoff &&
                    "(Already exists)"}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="statusCode"
              label="Status"
              rules={[{ required: true, message: "Please select a status" }]}
            >
              <Select
                placeholder="Select status"
                loading={statusesLoading}
                disabled={selectedRecovery?.statusCode === "completed"}
              >
                {statuses.map((status) => (
                  <Select.Option key={status.code} value={status.code}>
                    {status.title}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="scheduledDate"
              label="Scheduled Date"
              rules={[
                { required: true, message: "Please select a scheduled date" },
              ]}
            >
              <DatePicker
                style={{ width: "100%" }}
                format="YYYY-MM-DD"
                disabled={selectedRecovery?.statusCode === "completed"}
              />
            </Form.Item>
          </Col>
        </Row>

        {/* Transport details - only shown in update mode */}
        {viewMode === "update" && (
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="transportDate" label="Transport Date">
                <DatePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="driverName" label="Driver Name">
                <Input placeholder="Enter driver name" maxLength={150} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="vehicleReceiverName"
                label="Vehicle Receiver Name"
              >
                <Input
                  placeholder="Enter vehicle receiver name"
                  maxLength={150}
                />
              </Form.Item>
            </Col>
          </Row>
        )}

        <Form.Item name="chargeTo" label="Charge To">
          <Input
            placeholder="Enter charge to (e.g., Internal, Customer, Recovery Company)"
            maxLength={255}
          />
        </Form.Item>

        <Form.Item
          name="pickupLocation"
          label="Pickup Location"
          rules={[{ required: true, message: "Please enter pickup location" }]}
        >
          <TextArea
            rows={2}
            placeholder="Enter pickup location"
            maxLength={500}
            showCount
          />
        </Form.Item>

        <Form.Item
          name="dropoffLocation"
          label="Dropoff Location"
          rules={[{ required: true, message: "Please enter dropoff location" }]}
        >
          <TextArea
            rows={2}
            placeholder="Enter dropoff location (e.g., service center address)"
            maxLength={500}
            showCount
          />
        </Form.Item>

        <Form.Item name="recoveryCompanyNotes" label="Recovery Company Notes">
          <ReactQuill
            theme="snow"
            modules={quillModules}
            formats={quillFormats}
            placeholder="Enter notes for the recovery company"
            style={{ minHeight: "120px" }}
          />
        </Form.Item>

        <Form.Item name="internalNotes" label="Internal Notes">
          <ReactQuill
            theme="snow"
            modules={quillModules}
            formats={quillFormats}
            placeholder="Enter any internal notes"
            style={{ minHeight: "120px" }}
          />
        </Form.Item>

        {/* SMS notification checkbox - only in create mode */}
        {viewMode === "create" && (
          <Form.Item name="sendSmsToCustomer" valuePropName="checked">
            <Checkbox>
              Send SMS to customer with recovery authorization link
            </Checkbox>
          </Form.Item>
        )}
      </Form>
      <style>{`
        .ql-container {
          min-height: 100px;
          font-size: 14px;
        }
        .ql-editor {
          min-height: 100px;
        }
      `}</style>
    </>
  );

  return (
    <Modal
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <CarOutlined />
          <span>
            {viewMode === "list"
              ? "Vehicle Recovery Requests"
              : viewMode === "create"
                ? "Create Recovery Request"
                : "Update Recovery Request"}
          </span>
        </div>
      }
      open={open}
      onCancel={handleClose}
      width={1200}
      footer={
        viewMode === "list"
          ? [
              <Button key="close" onClick={handleClose}>
                Close
              </Button>,
            ]
          : [
              <Button
                key="cancel"
                onClick={handleBackToList}
                disabled={isSaving}
              >
                Cancel
              </Button>,
              <Button
                key="submit"
                type="primary"
                onClick={handleSubmit}
                loading={isSaving}
                disabled={isLoading || (viewMode === "update" && selectedRecovery?.statusCode === "completed")}
              >
                {viewMode === "update" ? "Update Request" : "Create Request"}
              </Button>,
            ]
      }
    >
      <Spin spinning={isLoading}>
        {viewMode === "list" ? renderListView() : renderFormView()}
      </Spin>
    </Modal>
  );
};
