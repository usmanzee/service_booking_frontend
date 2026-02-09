import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Card,
  Input,
  Button,
  Table,
  Typography,
  Space,
  Tag,
  Modal,
  Form,
  DatePicker,
  InputNumber,
  Upload,
  Result,
  Spin,
  Descriptions,
  Divider,
} from "antd";
import {
  LockOutlined,
  UploadOutlined,
  FileTextOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { useParams } from "react-router-dom";
import dayjs from "dayjs";
import {
  validateInvoicePortalToken,
  verifyInvoicePortalAccess,
  getInvoicePortalBatch,
  uploadInvoicePortalInvoice,
  resetInvoicePortalUpload,
} from "../../redux/RecoveryInvoiceActions";

const { Title, Text, Paragraph } = Typography;

const InvoicePortal = () => {
  const { token } = useParams();
  const dispatch = useDispatch();
  const [accessCode, setAccessCode] = useState("");
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [form] = Form.useForm();

  // Redux state
  const {
    validation: {
      loading: validating,
      isValid,
      companyName,
      error: tokenError,
    },
    access: {
      loading: verifyingAccess,
      isAuthenticated,
      accessCode: storedAccessCode,
    },
    batch: { loading: batchLoading, data: batchData },
    upload: { loading: uploading, success: uploadSuccess },
  } = useSelector((state) => state.invoicePortal);

  // Validate token on mount
  useEffect(() => {
    if (token) {
      dispatch(validateInvoicePortalToken(token));
    }
  }, [token, dispatch]);

  // Fetch batch details after authentication
  useEffect(() => {
    if (isAuthenticated && storedAccessCode) {
      dispatch(getInvoicePortalBatch(token, storedAccessCode));
    }
  }, [isAuthenticated, storedAccessCode, token, dispatch]);

  // Handle upload success
  useEffect(() => {
    if (uploadSuccess) {
      setUploadModalVisible(false);
      dispatch(resetInvoicePortalUpload());
      // Refresh batch details
      if (storedAccessCode) {
        dispatch(getInvoicePortalBatch(token, storedAccessCode));
      }
    }
  }, [uploadSuccess, storedAccessCode, token, dispatch]);

  const handleVerifyAccessCode = async () => {
    if (!accessCode || accessCode.length !== 6) {
      return;
    }
    dispatch(verifyInvoicePortalAccess(token, accessCode));
  };

  const handleUploadClick = (record) => {
    setSelectedItem(record);
    form.resetFields();
    if (record.invoiceNumber) {
      form.setFieldsValue({
        invoiceNumber: record.invoiceNumber,
        invoiceDate: record.invoiceDate ? dayjs(record.invoiceDate) : null,
        invoiceAmount: record.invoiceAmount,
        taxPercentage: record.taxPercentage,
        taxAmount: record.taxAmount,
        totalAmount: record.totalAmount,
        notes: record.notes,
      });
    }
    setUploadModalVisible(true);
  };

  const handleUploadSubmit = async () => {
    try {
      const values = await form.validateFields();

      const formData = new FormData();
      formData.append("BatchToken", token);
      formData.append("AccessCode", storedAccessCode);
      formData.append("InvoiceItemId", selectedItem.invoiceItemId);
      formData.append("InvoiceNumber", values.invoiceNumber || "");
      if (values.invoiceDate) {
        formData.append("InvoiceDate", values.invoiceDate.format("YYYY-MM-DD"));
      }
      if (values.invoiceAmount) {
        formData.append("InvoiceAmount", values.invoiceAmount);
      }
      if (values.taxPercentage) {
        formData.append("TaxPercentage", values.taxPercentage);
      }
      if (values.taxAmount) {
        formData.append("TaxAmount", values.taxAmount);
      }
      if (values.totalAmount) {
        formData.append("TotalAmount", values.totalAmount);
      }
      if (values.notes) {
        formData.append("Notes", values.notes);
      }
      if (values.invoiceFile?.file) {
        formData.append("InvoiceFile", values.invoiceFile.file);
      }

      dispatch(uploadInvoicePortalInvoice(formData));
    } catch (error) {
      // Form validation failed
    }
  };

  const calculateTaxAmount = () => {
    const invoiceAmount = form.getFieldValue("invoiceAmount") || 0;
    const taxPercentage = form.getFieldValue("taxPercentage") || 0;
    const taxAmount = (invoiceAmount * taxPercentage) / 100;
    const totalAmount = invoiceAmount + taxAmount;
    form.setFieldsValue({ taxAmount, totalAmount });
  };

  const columns = [
    {
      title: "Recovery #",
      dataIndex: "recoveryRequestId",
      key: "recoveryRequestId",
    },
    {
      title: "Customer",
      dataIndex: "customerName",
      key: "customerName",
    },
    {
      title: "Vehicle",
      dataIndex: "vehicleRegNo",
      key: "vehicleRegNo",
    },
    {
      title: "Scheduled Date",
      dataIndex: "scheduledDate",
      key: "scheduledDate",
      render: (date) => (date ? dayjs(date).format("DD MMM YYYY") : "-"),
    },
    {
      title: "Invoice Status",
      key: "invoiceStatus",
      render: (_, record) => (
        <Tag color={record.invoiceNumber ? "green" : "orange"}>
          {record.invoiceNumber ? "Uploaded" : "Pending"}
        </Tag>
      ),
    },
    {
      title: "Invoice #",
      dataIndex: "invoiceNumber",
      key: "invoiceNumber",
      render: (text) => text || "-",
    },
    {
      title: "Amount",
      dataIndex: "totalAmount",
      key: "totalAmount",
      render: (amount) => (amount ? `AED ${amount.toLocaleString()}` : "-"),
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Space>
          <Button
            type={record.invoiceNumber ? "default" : "primary"}
            icon={record.invoiceNumber ? <EyeOutlined /> : <UploadOutlined />}
            onClick={() => handleUploadClick(record)}
          >
            {record.invoiceNumber ? "View/Edit" : "Upload Invoice"}
          </Button>
          {record.invoiceFilePath && (
            <Button
              icon={<FileTextOutlined />}
              href={record.invoiceFilePath}
              target="_blank"
            >
              View File
            </Button>
          )}
        </Space>
      ),
    },
  ];

  // Loading state
  if (validating) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "#f0f2f5",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  // Invalid token states
  if (isValid === false) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "#f0f2f5",
        }}
      >
        <Result
          status={tokenError === "disabled" ? "warning" : "error"}
          title={
            tokenError === "disabled"
              ? "Link Disabled"
              : "Invalid or Expired Link"
          }
          subTitle={
            tokenError === "disabled"
              ? "This invoice portal link has been disabled by the administrator."
              : "The link you are trying to access is invalid or has expired. Please contact the administrator for a new link."
          }
        />
      </div>
    );
  }

  // Access code entry
  if (!isAuthenticated) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "#f0f2f5",
        }}
      >
        <Card
          style={{
            width: 400,
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <LockOutlined style={{ fontSize: 48, color: "#1890ff" }} />
            <Title level={3} style={{ marginTop: 16, marginBottom: 8 }}>
              Invoice Portal
            </Title>
            <Text type="secondary">
              {companyName && `Welcome, ${companyName}`}
            </Text>
          </div>

          <Paragraph style={{ textAlign: "center", marginBottom: 24 }}>
            Please enter the 6-digit access code that was sent to you to view
            and upload invoices.
          </Paragraph>

          <Input
            size="large"
            placeholder="Enter 6-digit access code"
            value={accessCode}
            onChange={(e) =>
              setAccessCode(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            maxLength={6}
            style={{ textAlign: "center", letterSpacing: 8, fontSize: 24 }}
            onPressEnter={handleVerifyAccessCode}
          />

          <Button
            type="primary"
            size="large"
            block
            style={{ marginTop: 16 }}
            onClick={handleVerifyAccessCode}
            loading={verifyingAccess}
            disabled={accessCode.length !== 6}
          >
            Verify & Continue
          </Button>
        </Card>
      </div>
    );
  }

  // Main portal view
  return (
    <div style={{ padding: 24, background: "#f0f2f5", minHeight: "100vh" }}>
      <Card>
        <div style={{ marginBottom: 24 }}>
          <Title level={3}>
            <FileTextOutlined style={{ marginRight: 8 }} />
            Invoice Portal
          </Title>
          <Text type="secondary">
            Upload invoices for the recoveries listed below
          </Text>
        </div>

        {batchData?.batch && (
          <>
            <Descriptions bordered size="small" column={3}>
              <Descriptions.Item label="Company">
                {batchData.batch.recoveryCompanyName}
              </Descriptions.Item>
              <Descriptions.Item label="Date Range">
                {batchData.batch.dateFrom
                  ? dayjs(batchData.batch.dateFrom).format("DD MMM YYYY")
                  : "-"}{" "}
                -{" "}
                {batchData.batch.dateTo
                  ? dayjs(batchData.batch.dateTo).format("DD MMM YYYY")
                  : "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag
                  color={
                    batchData.batch.status === "completed"
                      ? "green"
                      : batchData.batch.status === "viewed"
                        ? "blue"
                        : "orange"
                  }
                >
                  {batchData.batch.status?.toUpperCase()}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Total Recoveries">
                {batchData.items?.length || 0}
              </Descriptions.Item>
              <Descriptions.Item label="Invoices Uploaded">
                {batchData.items?.filter((i) => i.invoiceNumber).length || 0} /{" "}
                {batchData.items?.length || 0}
              </Descriptions.Item>
              <Descriptions.Item label="Created">
                {batchData.batch.createdAt &&
                batchData.batch.createdAt !== "0001-01-01T00:00:00"
                  ? dayjs(batchData.batch.createdAt).format("DD MMM YYYY")
                  : "-"}
              </Descriptions.Item>
            </Descriptions>

            <Divider />

            {batchData.batch.status === "completed" && (
              <Result
                status="success"
                title="All Invoices Uploaded"
                subTitle="Thank you! All invoices for this batch have been uploaded successfully."
                style={{ marginBottom: 24 }}
              />
            )}

            <Table
              columns={columns}
              dataSource={batchData.items || []}
              rowKey="invoiceItemId"
              loading={batchLoading}
              pagination={false}
            />
          </>
        )}

        {batchLoading && !batchData && (
          <div style={{ textAlign: "center", padding: 50 }}>
            <Spin size="large" />
          </div>
        )}
      </Card>

      {/* Upload Invoice Modal */}
      <Modal
        title={
          selectedItem?.invoiceNumber
            ? `Edit Invoice - Recovery #${selectedItem?.recoveryRequestId}`
            : `Upload Invoice - Recovery #${selectedItem?.recoveryRequestId}`
        }
        open={uploadModalVisible}
        onCancel={() => setUploadModalVisible(false)}
        onOk={handleUploadSubmit}
        confirmLoading={uploading}
        width={800}
      >
        <Form form={form} layout="vertical">
          <Descriptions
            bordered
            size="small"
            column={2}
            style={{ marginBottom: 16 }}
          >
            <Descriptions.Item label="Customer">
              {selectedItem?.customerName}
            </Descriptions.Item>
            <Descriptions.Item label="Vehicle">
              {selectedItem?.vehicleRegNo}
            </Descriptions.Item>
            <Descriptions.Item label="Scheduled Date">
              {selectedItem?.scheduledDate
                ? dayjs(selectedItem.scheduledDate).format("DD MMM YYYY")
                : "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Location">
              {selectedItem?.pickupLocation ||
                selectedItem?.dropoffLocation ||
                "-"}
            </Descriptions.Item>
          </Descriptions>

          <Divider />

          <Form.Item
            name="invoiceNumber"
            label="Invoice Number"
            rules={[{ required: true, message: "Please enter invoice number" }]}
          >
            <Input placeholder="Enter invoice number" />
          </Form.Item>

          <Form.Item name="invoiceDate" label="Invoice Date">
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>

          <Space style={{ width: "100%" }} size="middle">
            <Form.Item
              name="invoiceAmount"
              label="Invoice Amount (AED)"
              style={{ flex: 1 }}
            >
              <InputNumber
                style={{ width: "100%" }}
                min={0}
                placeholder="0.00"
                onChange={calculateTaxAmount}
              />
            </Form.Item>

            <Form.Item
              name="taxPercentage"
              label="Tax %"
              style={{ width: 100 }}
            >
              <InputNumber
                style={{ width: "100%" }}
                min={0}
                max={100}
                placeholder="0"
                onChange={calculateTaxAmount}
              />
            </Form.Item>

            <Form.Item
              name="taxAmount"
              label="Tax Amount"
              style={{ width: 120 }}
            >
              <InputNumber style={{ width: "100%" }} disabled />
            </Form.Item>

            <Form.Item
              name="totalAmount"
              label="Total Amount"
              style={{ width: 140 }}
            >
              <InputNumber style={{ width: "100%" }} disabled />
            </Form.Item>
          </Space>

          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={2} placeholder="Any additional notes" />
          </Form.Item>

          <Form.Item
            name="invoiceFile"
            label="Invoice File (PDF or Image)"
            valuePropName="file"
          >
            <Upload
              beforeUpload={() => false}
              maxCount={1}
              accept=".pdf,.jpg,.jpeg,.png"
            >
              <Button icon={<UploadOutlined />}>Select File</Button>
            </Upload>
          </Form.Item>

          {selectedItem?.invoiceFilePath && (
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">Current file: </Text>
              <a
                href={selectedItem.invoiceFilePath}
                target="_blank"
                rel="noopener noreferrer"
              >
                View uploaded file
              </a>
            </div>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default InvoicePortal;
