import * as React from "react";
import {
  Button,
  Col,
  DatePicker,
  Row,
  Select,
  Table,
  Typography,
  message,
  Card,
  Tag,
  Modal,
  Space,
  Descriptions,
  Divider,
  Input,
} from "antd";
import dayjs from "dayjs";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  PlusOutlined,
  EyeOutlined,
  CopyOutlined,
  LinkOutlined,
} from "@ant-design/icons";
import { rolesConstants } from "../../constants";
import { getRecoveryCompanies } from "../../redux/RecoveryActions";
import {
  getInvoiceBatches,
  getRecoveriesForInvoicing,
  createInvoiceBatch,
  resetCreateInvoiceBatch,
  resetRecoveriesForInvoicing,
  getInvoiceBatchDetail,
  resetInvoiceBatchDetail,
} from "../../redux/RecoveryInvoiceActions";
import { handleCopyLink } from "../../helpers/helping-functions";

const dateFormat = "YYYY-MM-DD";
const { Title, Text } = Typography;
const { SUPER_ADMIN, ADMIN, RECEPTIONIST } = rolesConstants;

const RecoveryInvoices = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    loading: profileLoading,
    data: profile,
    selectedBrand,
  } = useSelector((state) => state.profile);

  const {
    companies: { loading: companiesLoading, list: companies },
  } = useSelector((state) => state.recovery);

  const {
    batches: { loading: batchesLoading, list: batches },
    recoveriesForInvoicing: { loading: recoveriesLoading, list: recoveriesForInvoicing },
    createBatch: { loading: createLoading, success: createSuccess, data: createData },
    batchDetail: { loading: detailLoading, data: batchDetail },
  } = useSelector((state) => state.recoveryInvoice);

  // Filter states
  const [filterCompanyId, setFilterCompanyId] = React.useState(null);
  const [filterStatus, setFilterStatus] = React.useState(null);
  const [filterDateRange, setFilterDateRange] = React.useState(null);

  // Create batch modal states
  const [createModalVisible, setCreateModalVisible] = React.useState(false);
  const [createCompanyId, setCreateCompanyId] = React.useState(null);
  const [createDateRange, setCreateDateRange] = React.useState(null);
  const [showPreview, setShowPreview] = React.useState(false);

  // Batch detail modal states
  const [detailModalVisible, setDetailModalVisible] = React.useState(false);
  const [selectedBatchId, setSelectedBatchId] = React.useState(null);

  // Created batch link modal
  const [linkModalVisible, setLinkModalVisible] = React.useState(false);
  const [createdBatchLink, setCreatedBatchLink] = React.useState(null);

  // Fetch companies on mount
  React.useEffect(() => {
    if (selectedBrand?.brandCode) {
      dispatch(getRecoveryCompanies(navigate, selectedBrand.brandCode));
      handleSearch();
    }
  }, [selectedBrand?.brandCode]);

  // Handle create success
  React.useEffect(() => {
    if (createSuccess && createData?.publicLink) {
      setCreatedBatchLink(createData.publicLink);
      setLinkModalVisible(true);
      setCreateModalVisible(false);
      setShowPreview(false);
      dispatch(resetCreateInvoiceBatch());
      dispatch(resetRecoveriesForInvoicing());
      setCreateCompanyId(null);
      setCreateDateRange(null);
      handleSearch();
    }
  }, [createSuccess, createData]);

  const handleSearch = () => {
    if (!selectedBrand?.brandCode) return;

    const searchParams = {
      recoveryCompanyId: filterCompanyId,
      status: filterStatus,
      dateFrom: filterDateRange?.[0]?.format(dateFormat),
      dateTo: filterDateRange?.[1]?.format(dateFormat),
    };

    dispatch(getInvoiceBatches(navigate, selectedBrand.brandCode, searchParams));
  };

  const handlePreviewRecoveries = () => {
    if (!createCompanyId || !createDateRange || createDateRange.length !== 2) {
      message.error("Please select company and date range");
      return;
    }

    dispatch(
      getRecoveriesForInvoicing(
        navigate,
        selectedBrand.brandCode,
        createCompanyId,
        createDateRange[0].format(dateFormat),
        createDateRange[1].format(dateFormat)
      )
    );
    setShowPreview(true);
  };

  const handleCreateBatch = () => {
    if (!createCompanyId || !createDateRange || createDateRange.length !== 2) {
      message.error("Please select company and date range");
      return;
    }

    if (recoveriesForInvoicing.length === 0) {
      message.error("No recoveries available for invoicing");
      return;
    }

    dispatch(
      createInvoiceBatch(navigate, selectedBrand.brandCode, {
        recoveryCompanyId: createCompanyId,
        dateFrom: createDateRange[0].format(dateFormat),
        dateTo: createDateRange[1].format(dateFormat),
      })
    );
  };

  const handleViewDetail = (batchId) => {
    setSelectedBatchId(batchId);
    dispatch(getInvoiceBatchDetail(navigate, selectedBrand.brandCode, batchId));
    setDetailModalVisible(true);
  };

  const handleCloseCreateModal = () => {
    setCreateModalVisible(false);
    setShowPreview(false);
    setCreateCompanyId(null);
    setCreateDateRange(null);
    dispatch(resetRecoveriesForInvoicing());
  };

  const handleCloseDetailModal = () => {
    setDetailModalVisible(false);
    setSelectedBatchId(null);
    dispatch(resetInvoiceBatchDetail());
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "orange";
      case "viewed":
        return "blue";
      case "completed":
        return "green";
      case "disabled":
        return "red";
      default:
        return "default";
    }
  };

  const canEdit =
    profile && [SUPER_ADMIN, ADMIN, RECEPTIONIST].includes(profile.roleCode);

  const columns = [
    {
      title: "ID",
      dataIndex: "batchId",
      key: "batchId",
      width: 70,
    },
    {
      title: "Company",
      dataIndex: "recoveryCompanyName",
      key: "recoveryCompanyName",
      width: 200,
    },
    {
      title: "Date Range",
      key: "dateRange",
      width: 200,
      render: (_, record) => (
        <span>
          {record.dateFrom ? dayjs(record.dateFrom).format("MMM DD, YYYY") : "-"} -{" "}
          {record.dateTo ? dayjs(record.dateTo).format("MMM DD, YYYY") : "-"}
        </span>
      ),
    },
    {
      title: "Total Recoveries",
      dataIndex: "totalRecoveries",
      key: "totalRecoveries",
      width: 120,
      align: "center",
    },
    {
      title: "Invoices Uploaded",
      dataIndex: "invoicesUploaded",
      key: "invoicesUploaded",
      width: 130,
      align: "center",
      render: (text, record) => (
        <span>
          {text || 0} / {record.totalRecoveries || 0}
        </span>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (text) => (
        <Tag color={getStatusColor(text)}>{text?.toUpperCase()}</Tag>
      ),
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 150,
      render: (text) => (text ? dayjs(text).format("MMM DD, YYYY HH:mm") : "-"),
    },
    {
      title: "Actions",
      key: "actions",
      width: 180,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record.batchId)}
          >
            View
          </Button>
          <Button
            type="default"
            size="small"
            icon={<CopyOutlined />}
            onClick={() =>
              handleCopyLink(
                record.batchToken,
                () => message.success("Link copied!"),
                () => message.error("Failed to copy")
              )
            }
          >
            Copy Link
          </Button>
        </Space>
      ),
    },
  ];

  const previewColumns = [
    {
      title: "Recovery ID",
      dataIndex: "recoveryRequestId",
      key: "recoveryRequestId",
      width: 100,
    },
    {
      title: "Customer",
      dataIndex: "customerName",
      key: "customerName",
      width: 150,
    },
    {
      title: "Vehicle Reg",
      dataIndex: "vehicleRegNo",
      key: "vehicleRegNo",
      width: 120,
    },
    {
      title: "Scheduled Date",
      dataIndex: "scheduledDate",
      key: "scheduledDate",
      width: 120,
      render: (text) => (text ? dayjs(text).format("MMM DD, YYYY") : "-"),
    },
    {
      title: "Type",
      dataIndex: "recoveryType",
      key: "recoveryType",
      width: 100,
      render: (text) => (
        <Tag color={text === "pickup" ? "blue" : "green"}>
          {text?.toUpperCase()}
        </Tag>
      ),
    },
  ];

  const detailItemColumns = [
    {
      title: "Recovery ID",
      dataIndex: "recoveryRequestId",
      key: "recoveryRequestId",
      width: 100,
    },
    {
      title: "Customer",
      dataIndex: "customerName",
      key: "customerName",
      width: 150,
    },
    {
      title: "Vehicle Reg",
      dataIndex: "vehicleRegNo",
      key: "vehicleRegNo",
      width: 120,
    },
    {
      title: "Scheduled Date",
      dataIndex: "scheduledDate",
      key: "scheduledDate",
      width: 120,
      render: (text) => (text ? dayjs(text).format("MMM DD, YYYY") : "-"),
    },
    {
      title: "Invoice #",
      dataIndex: "invoiceNumber",
      key: "invoiceNumber",
      width: 120,
      render: (text) => text || "-",
    },
    {
      title: "Total Amount",
      dataIndex: "totalAmount",
      key: "totalAmount",
      width: 120,
      render: (text) => (text ? `AED ${text.toFixed(2)}` : "-"),
    },
    {
      title: "Invoice",
      dataIndex: "invoiceFilePath",
      key: "invoiceFilePath",
      width: 100,
      render: (text) =>
        text ? (
          <a href={text} target="_blank" rel="noopener noreferrer">
            View
          </a>
        ) : (
          <Tag color="orange">Pending</Tag>
        ),
    },
  ];

  return (
    <Card style={{ margin: "16px" }}>
      <Title level={4}>Recovery Invoices</Title>

      {/* Filters */}
      <Row gutter={8} style={{ marginBottom: "16px" }}>
        <Col span={4}>
          <Text strong>Recovery Company</Text>
          <Select
            allowClear
            placeholder="All Companies"
            style={{ width: "100%" }}
            value={filterCompanyId}
            loading={companiesLoading}
            onChange={(value) => setFilterCompanyId(value)}
          >
            {companies.map((company) => (
              <Select.Option key={company.id} value={company.id}>
                {company.companyName}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col span={3}>
          <Text strong>Status</Text>
          <Select
            allowClear
            placeholder="All Statuses"
            style={{ width: "100%" }}
            value={filterStatus}
            onChange={(value) => setFilterStatus(value)}
          >
            <Select.Option value="pending">Pending</Select.Option>
            <Select.Option value="viewed">Viewed</Select.Option>
            <Select.Option value="completed">Completed</Select.Option>
            <Select.Option value="disabled">Disabled</Select.Option>
          </Select>
        </Col>
        <Col span={5}>
          <Text strong>Created Date Range</Text>
          <DatePicker.RangePicker
            allowClear
            placeholder={["Start Date", "End Date"]}
            value={filterDateRange}
            style={{ width: "100%" }}
            format={dateFormat}
            onChange={(dates) => setFilterDateRange(dates)}
          />
        </Col>
        <Col span={2}>
          <Button
            disabled={batchesLoading}
            type="primary"
            block
            style={{ marginTop: "22px" }}
            onClick={handleSearch}
          >
            Search
          </Button>
        </Col>
        <Col span={10} style={{ textAlign: "right" }}>
          {canEdit && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              style={{ marginTop: "22px" }}
              onClick={() => setCreateModalVisible(true)}
            >
              Create Invoice Batch
            </Button>
          )}
        </Col>
      </Row>

      {/* Results */}
      <Row style={{ marginBottom: 16 }}>
        <Col>
          <Title level={5} style={{ margin: 0 }}>
            Invoice Batches ({batches.length})
          </Title>
        </Col>
      </Row>

      <Table
        bordered
        rowKey="batchId"
        size="middle"
        columns={columns}
        dataSource={batches}
        loading={profileLoading || batchesLoading}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          pageSizeOptions: ["10", "20", "50"],
        }}
      />

      {/* Create Batch Modal */}
      <Modal
        title="Create Invoice Batch"
        open={createModalVisible}
        onCancel={handleCloseCreateModal}
        width={800}
        footer={
          showPreview
            ? [
                <Button key="back" onClick={() => setShowPreview(false)}>
                  Back
                </Button>,
                <Button
                  key="create"
                  type="primary"
                  loading={createLoading}
                  disabled={recoveriesForInvoicing.length === 0}
                  onClick={handleCreateBatch}
                >
                  Create Batch ({recoveriesForInvoicing.length} recoveries)
                </Button>,
              ]
            : [
                <Button key="cancel" onClick={handleCloseCreateModal}>
                  Cancel
                </Button>,
                <Button
                  key="preview"
                  type="primary"
                  loading={recoveriesLoading}
                  onClick={handlePreviewRecoveries}
                >
                  Preview Recoveries
                </Button>,
              ]
        }
      >
        {!showPreview ? (
          <div>
            <Row gutter={16}>
              <Col span={12}>
                <Text strong>Recovery Company *</Text>
                <Select
                  placeholder="Select Company"
                  style={{ width: "100%", marginTop: 8 }}
                  value={createCompanyId}
                  loading={companiesLoading}
                  onChange={(value) => setCreateCompanyId(value)}
                >
                  {companies.map((company) => (
                    <Select.Option key={company.id} value={company.id}>
                      {company.companyName}
                    </Select.Option>
                  ))}
                </Select>
              </Col>
              <Col span={12}>
                <Text strong>Date Range *</Text>
                <DatePicker.RangePicker
                  placeholder={["Start Date", "End Date"]}
                  value={createDateRange}
                  style={{ width: "100%", marginTop: 8 }}
                  format={dateFormat}
                  onChange={(dates) => setCreateDateRange(dates)}
                />
              </Col>
            </Row>
            <div style={{ marginTop: 16 }}>
              <Text type="secondary">
                Only completed recoveries that haven't been invoiced will be included.
              </Text>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Company: </Text>
              <Text>{companies.find((c) => c.id === createCompanyId)?.companyName}</Text>
              <br />
              <Text strong>Date Range: </Text>
              <Text>
                {createDateRange?.[0]?.format("MMM DD, YYYY")} -{" "}
                {createDateRange?.[1]?.format("MMM DD, YYYY")}
              </Text>
            </div>
            <Divider />
            <Table
              bordered
              rowKey="recoveryRequestId"
              size="small"
              columns={previewColumns}
              dataSource={recoveriesForInvoicing}
              loading={recoveriesLoading}
              pagination={false}
              scroll={{ y: 300 }}
              locale={{ emptyText: "No completed recoveries found for invoicing" }}
            />
          </div>
        )}
      </Modal>

      {/* Batch Detail Modal */}
      <Modal
        title={`Invoice Batch Details #${selectedBatchId}`}
        open={detailModalVisible}
        onCancel={handleCloseDetailModal}
        width={1000}
        footer={[
          <Button key="close" onClick={handleCloseDetailModal}>
            Close
          </Button>,
        ]}
      >
        {batchDetail?.batch && (
          <>
            <Descriptions size="small" column={2}>
              <Descriptions.Item label="Company">
                {batchDetail.batch.recoveryCompanyName}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={getStatusColor(batchDetail.batch.status)}>
                  {batchDetail.batch.status?.toUpperCase()}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Date Range">
                {batchDetail.batch.dateFrom
                  ? dayjs(batchDetail.batch.dateFrom).format("MMM DD, YYYY")
                  : "-"}{" "}
                -{" "}
                {batchDetail.batch.dateTo
                  ? dayjs(batchDetail.batch.dateTo).format("MMM DD, YYYY")
                  : "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Created">
                {batchDetail.batch.createdAt
                  ? dayjs(batchDetail.batch.createdAt).format("MMM DD, YYYY HH:mm")
                  : "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Total Recoveries">
                {batchDetail.batch.totalRecoveries || 0}
              </Descriptions.Item>
              <Descriptions.Item label="Public Link">
                <Space.Compact style={{ width: "100%" }}>
                  <Input
                    value={batchDetail.batch.batchToken}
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
                        batchDetail.batch.batchToken,
                        () => message.success("Link copied!"),
                        () => message.error("Failed to copy")
                      )
                    }
                  />
                </Space.Compact>
              </Descriptions.Item>
            </Descriptions>
            <Divider />
            <Title level={5}>Recovery Items</Title>
            <Table
              bordered
              rowKey="invoiceItemId"
              size="small"
              columns={detailItemColumns}
              dataSource={batchDetail.items}
              loading={detailLoading}
              pagination={false}
              scroll={{ y: 400 }}
            />
          </>
        )}
      </Modal>

      {/* Link Created Modal */}
      <Modal
        title="Invoice Batch Created"
        open={linkModalVisible}
        onCancel={() => setLinkModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setLinkModalVisible(false)}>
            Close
          </Button>,
        ]}
      >
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <LinkOutlined style={{ fontSize: 48, color: "#52c41a", marginBottom: 16 }} />
          <Title level={5}>Batch created successfully!</Title>
          <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>
            Share this link with the recovery company:
          </Text>
          <Space.Compact style={{ width: "100%", maxWidth: 500 }}>
            <Input value={createdBatchLink} readOnly />
            <Button
              type="primary"
              icon={<CopyOutlined />}
              onClick={() =>
                handleCopyLink(
                  createdBatchLink,
                  () => message.success("Link copied!"),
                  () => message.error("Failed to copy")
                )
              }
            >
              Copy
            </Button>
          </Space.Compact>
        </div>
      </Modal>
    </Card>
  );
};

export default RecoveryInvoices;
