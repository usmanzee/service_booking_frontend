import * as React from "react";
import {
  Button,
  Col,
  DatePicker,
  Input,
  Row,
  Select,
  Table,
  Typography,
  message,
  Card,
  Tag,
  Modal,
  Form,
  Spin,
  Space,
} from "antd";
import dayjs from "dayjs";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  searchRecoveryRequests,
  getRecoveryCompanies,
  getRecoveryStatuses,
  updateRecoveryRequest,
  resetUpdateRecoveryRequest,
} from "../../redux/RecoveryActions";
import { EditOutlined, SettingOutlined, PlusOutlined } from "@ant-design/icons";
import { rolesConstants } from "../../constants";
import { InternalNotesModal, RecoveryRequestModal } from "../../components";
import { API } from "../../api";
import { getToken } from "../../utils/common";

const dateFormat = "YYYY-MM-DD";
const currentDate = dayjs();
const currentDateString = currentDate.format(dateFormat);

const { Title, Text } = Typography;
const { TextArea } = Input;

const { SUPER_ADMIN, ADMIN, RECEPTIONIST } = rolesConstants;

const Recoveries = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    loading: profileLoading,
    data: profile,
    selectedBrand,
  } = useSelector((state) => state.profile);

  const {
    companies: { loading: companiesLoading, list: companies },
    statuses: { loading: statusesLoading, list: statuses },
    searchRequests: { loading: searchLoading, list: recoveryRequests },
    updateRequest: { loading: updateLoading, success: updateSuccess },
  } = useSelector((state) => state.recovery);

  // Filter states
  const [dateRange, setDateRange] = React.useState([
    dayjs(currentDate, dateFormat),
    dayjs(currentDate, dateFormat),
  ]);
  const [startDateStr, setStartDateStr] = React.useState(currentDateString);
  const [endDateStr, setEndDateStr] = React.useState(currentDateString);
  const [recoveryRequestId, setRecoveryRequestId] = React.useState(null);
  const [bookingId, setBookingId] = React.useState(null);
  const [recoveryCompanyId, setRecoveryCompanyId] = React.useState(null);
  const [selectedStatusCodes, setSelectedStatusCodes] = React.useState([]);
  const [vehicleRegNumber, setVehicleRegNumber] = React.useState(null);
  const [vinNumber, setVinNumber] = React.useState(null);

  // Status update modal
  const [statusModalVisible, setStatusModalVisible] = React.useState(false);
  const [selectedRecoveryForStatus, setSelectedRecoveryForStatus] =
    React.useState(null);
  const [newStatusCode, setNewStatusCode] = React.useState(null);

  // Internal notes modal
  const [notesModalVisible, setNotesModalVisible] = React.useState(false);
  const [selectedRecoveryForNotes, setSelectedRecoveryForNotes] =
    React.useState(null);

  // Recovery company notes modal
  const [companyNotesModalVisible, setCompanyNotesModalVisible] =
    React.useState(false);
  const [selectedRecoveryForCompanyNotes, setSelectedRecoveryForCompanyNotes] =
    React.useState(null);

  // Simple field update modal (for chargeTo, driverName, vehicleReceiverName, transportDate)
  const [fieldEditModalVisible, setFieldEditModalVisible] =
    React.useState(false);
  const [fieldEditConfig, setFieldEditConfig] = React.useState({
    field: null,
    record: null,
    value: null,
  });

  // Recovery update modal
  const [recoveryModalVisible, setRecoveryModalVisible] = React.useState(false);
  const [selectedRecoveryForUpdate, setSelectedRecoveryForUpdate] =
    React.useState(null);

  // Add recovery modal (booking search)
  const [addRecoveryModalVisible, setAddRecoveryModalVisible] =
    React.useState(false);
  const [searchBookingId, setSearchBookingId] = React.useState("");
  const [bookingSearchLoading, setBookingSearchLoading] = React.useState(false);
  const [foundBooking, setFoundBooking] = React.useState(null);
  const [createRecoveryModalVisible, setCreateRecoveryModalVisible] =
    React.useState(false);

  // Fetch companies and statuses on mount
  React.useEffect(() => {
    if (selectedBrand?.brandCode) {
      dispatch(getRecoveryCompanies(navigate, selectedBrand.brandCode));
      dispatch(getRecoveryStatuses(navigate, selectedBrand.brandCode));

      // Auto-search on brand change
      handleSearch();
    }
  }, [selectedBrand?.brandCode]);

  // Handle update success
  React.useEffect(() => {
    if (updateSuccess) {
      dispatch(resetUpdateRecoveryRequest());
      setStatusModalVisible(false);
      setSelectedRecoveryForStatus(null);
      setNewStatusCode(null);
      setCompanyNotesModalVisible(false);
      setSelectedRecoveryForCompanyNotes(null);
      setFieldEditModalVisible(false);
      setFieldEditConfig({ field: null, record: null, value: null });
      // Refresh the list
      handleSearch();
    }
  }, [updateSuccess]);

  const handleSearch = () => {
    if (!selectedBrand?.brandCode) {
      message.error("Please select a brand first!");
      return;
    }

    const searchParams = {
      recoveryRequestId: recoveryRequestId || null,
      bookingId: bookingId || null,
      recoveryCompanyId: recoveryCompanyId || null,
      statusCodes: selectedStatusCodes.length
        ? selectedStatusCodes.join(",")
        : null,
      fromDate: startDateStr || null,
      toDate: endDateStr || null,
      vehicleRegNumber: vehicleRegNumber || null,
      vinNumber: vinNumber || null,
    };

    dispatch(
      searchRecoveryRequests(navigate, searchParams, selectedBrand.brandCode),
    );
  };

  const handleStatusUpdate = () => {
    if (!selectedRecoveryForStatus || !newStatusCode) return;

    dispatch(
      updateRecoveryRequest(navigate, {
        id: selectedRecoveryForStatus.id,
        actionType: "update_status",
        statusCode: newStatusCode,
        brandCode: selectedBrand?.brandCode,
      }),
    );
  };

  const handleNotesUpdate = (recoveryId, notes) => {
    if (!recoveryId) return;

    dispatch(
      updateRecoveryRequest(navigate, {
        id: recoveryId,
        actionType: "update_internal_notes",
        internalNotes: notes,
        brandCode: selectedBrand?.brandCode,
      }),
    );
  };

  const handleCompanyNotesUpdate = (recoveryId, notes) => {
    if (!recoveryId) return;

    dispatch(
      updateRecoveryRequest(navigate, {
        id: recoveryId,
        actionType: "update_recovery_company_notes",
        recoveryCompanyNotes: notes,
        brandCode: selectedBrand?.brandCode,
      }),
    );
  };

  const handleFieldUpdate = () => {
    if (!fieldEditConfig.record || !fieldEditConfig.field) return;

    const fieldActionMap = {
      chargeTo: "update_charge_to",
      driverName: "update_driver_name",
      vehicleReceiverName: "update_vehicle_receiver_name",
      transportDate: "update_transport_date",
    };

    const payload = {
      id: fieldEditConfig.record.id,
      actionType: fieldActionMap[fieldEditConfig.field],
      brandCode: selectedBrand?.brandCode,
    };

    // Add the field value
    if (fieldEditConfig.field === "transportDate") {
      payload.transportDate = fieldEditConfig.value
        ? fieldEditConfig.value.format("YYYY-MM-DD")
        : null;
    } else {
      payload[fieldEditConfig.field] = fieldEditConfig.value;
    }

    dispatch(updateRecoveryRequest(navigate, payload));
  };

  const openFieldEditModal = (record, field, currentValue) => {
    setFieldEditConfig({
      field,
      record,
      value:
        field === "transportDate" && currentValue
          ? dayjs(currentValue)
          : currentValue || "",
    });
    setFieldEditModalVisible(true);
  };

  const openCompanyNotesModal = (record) => {
    setSelectedRecoveryForCompanyNotes(record);
    setCompanyNotesModalVisible(true);
  };

  const openRecoveryModal = (record) => {
    // Build a booking-like object for the RecoveryRequestModal
    setSelectedRecoveryForUpdate({
      id: record.bookingId,
      customerName: record.customerName,
      customerMobile: record.customerMobile,
      vehicleRegNumber: record.vehicleRegNo,
      vinNumber: record.chassisNo,
      serviceCenterName: record.serviceCenterName,
      vehicleModelName: record.vehicleBrand,
      vehicleModelYear: record.vehicleModel,
    });
    setRecoveryModalVisible(true);
  };

  const openStatusModal = (record) => {
    setSelectedRecoveryForStatus(record);
    setNewStatusCode(record.statusCode);
    setStatusModalVisible(true);
  };

  const openNotesModal = (record) => {
    setSelectedRecoveryForNotes(record);
    setNotesModalVisible(true);
  };

  // Search booking by ID for add recovery
  const handleBookingSearch = async () => {
    if (!searchBookingId || !searchBookingId.trim()) {
      message.error("Please enter a booking ID");
      return;
    }

    if (!selectedBrand?.brandCode) {
      message.error("Please select a brand first");
      return;
    }

    setBookingSearchLoading(true);
    try {
      const config = {
        apiVersion: "baseUrl",
        headers: {
          Authorization: "Bearer " + getToken(),
          app_code: selectedBrand.brandCode,
        },
      };
      const url = `/api/bookingtransaction/search-advanced?bookingId=${searchBookingId.trim()}`;
      const response = await API.get(config)(url);
      const data = response.data;

      if (data && data.length > 0) {
        setFoundBooking(data[0]);
        setAddRecoveryModalVisible(false);
        setCreateRecoveryModalVisible(true);
      } else {
        message.error("No booking found with the given ID");
      }
    } catch (error) {
      message.error(error.message || "Failed to search booking");
    } finally {
      setBookingSearchLoading(false);
    }
  };

  const handleAddRecoveryClick = () => {
    setSearchBookingId("");
    setFoundBooking(null);
    setAddRecoveryModalVisible(true);
  };

  const handleCopyLink = (link) => {
    navigator.clipboard
      .writeText(link)
      .then(() => {
        message.success("Customer authorization link copied to clipboard!");
      })
      .catch(() => {
        message.error("Failed to copy link");
      });
  };

  const handleGenerateNewToken = async (record) => {
    if (!record.customerMobile) {
      message.error("No customer mobile number available");
      return;
    }

    try {
      const config = {
        apiVersion: "baseUrl",
        headers: {
          Authorization: "Bearer " + getToken(),
          app_code: selectedBrand.brandCode,
        },
      };

      const response = await API.post(config)(
        "/api/recovery/generate-customer-token",
        {
          recoveryRequestId: record.id,
          customerMobile: record.customerMobile,
        },
      );

      if (response.data && response.data.publicLink) {
        message.success("New customer authorization link generated!");
        handleSearch(); // Refresh the list
      } else {
        message.error("Failed to generate new link");
      }
    } catch (error) {
      message.error(error.message || "Failed to generate new link");
    }
  };

  const canEdit =
    profile && [SUPER_ADMIN, ADMIN, RECEPTIONIST].includes(profile.roleCode);

  // Helper to extract text from HTML
  const getTextFromHtml = (html) => {
    if (!html) return "-";
    const div = document.createElement("div");
    div.innerHTML = html;
    const text = div.textContent || div.innerText || "";
    return text.trim() || "-";
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 70,
      fixed: "left",
    },
    {
      title: "Booking ID",
      dataIndex: "bookingId",
      key: "bookingId",
      width: 100,
      fixed: "left",
    },
    {
      title: "Type",
      dataIndex: "recoveryType",
      key: "recoveryType",
      fixed: "left",
      width: 100,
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
      width: 180,
      fixed: "left",
      render: (text, record) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Tag
            style={{
              maxWidth: 120,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {text || record.statusCode}
          </Tag>
          {canEdit && record.statusCode !== "completed" && (
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openStatusModal(record)}
              style={{ flexShrink: 0 }}
            />
          )}
        </div>
      ),
    },
    {
      title: "Company",
      dataIndex: "recoveryCompanyName",
      key: "recoveryCompanyName",
      width: 150,
    },
    {
      title: "Vehicle Reg",
      dataIndex: "vehicleRegNo",
      key: "vehicleRegNo",
      width: 120,
    },
    {
      title: "VIN",
      dataIndex: "chassisNo",
      key: "chassisNo",
      width: 150,
    },
    {
      title: "Scheduled Date",
      dataIndex: "scheduledDate",
      key: "scheduledDate",
      width: 120,
      render: (text) => (text ? dayjs(text).format("MMM DD, YYYY") : "-"),
    },
    {
      title: "Transport Date",
      dataIndex: "transportDate",
      key: "transportDate",
      width: 140,
      render: (text, record) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span>{text ? dayjs(text).format("MMM DD, YYYY") : "-"}</span>
          {canEdit && record.statusCode !== "completed" && (
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openFieldEditModal(record, "transportDate", text)}
              style={{ flexShrink: 0 }}
            />
          )}
        </div>
      ),
    },
    {
      title: "Driver",
      dataIndex: "driverName",
      key: "driverName",
      width: 140,
      render: (text, record) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: 90,
            }}
          >
            {text || "-"}
          </span>
          {canEdit && record.statusCode !== "completed" && (
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openFieldEditModal(record, "driverName", text)}
              style={{ flexShrink: 0 }}
            />
          )}
        </div>
      ),
    },
    {
      title: "Receiver",
      dataIndex: "vehicleReceiverName",
      key: "vehicleReceiverName",
      width: 140,
      render: (text, record) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: 90,
            }}
          >
            {text || "-"}
          </span>
          {canEdit && record.statusCode !== "completed" && (
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() =>
                openFieldEditModal(record, "vehicleReceiverName", text)
              }
              style={{ flexShrink: 0 }}
            />
          )}
        </div>
      ),
    },
    {
      title: "Charge To",
      dataIndex: "chargeTo",
      key: "chargeTo",
      width: 140,
      render: (text, record) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: 90,
            }}
          >
            {text || "-"}
          </span>
          {canEdit && record.statusCode !== "completed" && (
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openFieldEditModal(record, "chargeTo", text)}
              style={{ flexShrink: 0 }}
            />
          )}
        </div>
      ),
    },
    {
      title: "Pickup Location",
      dataIndex: "pickupLocation",
      key: "pickupLocation",
      width: 200,
      ellipsis: true,
    },
    {
      title: "Dropoff Location",
      dataIndex: "dropoffLocation",
      key: "dropoffLocation",
      width: 200,
      ellipsis: true,
    },
    {
      title: "Company Notes",
      dataIndex: "recoveryCompanyNotes",
      key: "recoveryCompanyNotes",
      width: 150,
      render: (text, record) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: 100,
            }}
          >
            {getTextFromHtml(text)}
          </span>
          {canEdit && record.statusCode !== "completed" && (
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openCompanyNotesModal(record)}
              style={{ flexShrink: 0 }}
            />
          )}
        </div>
      ),
    },
    {
      title: "Internal Notes",
      dataIndex: "internalNotes",
      key: "internalNotes",
      width: 150,
      render: (text, record) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: 100,
            }}
          >
            {getTextFromHtml(text)}
          </span>
          {canEdit && record.statusCode !== "completed" && (
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openNotesModal(record)}
              style={{ flexShrink: 0 }}
            />
          )}
        </div>
      ),
    },

    {
      title: "Customer Signature",
      key: "signature",
      width: 100,
      fixed: "right",
      render: (_, record) =>
        record.signaturePath ? (
          <Tag color="green">Signed</Tag>
        ) : (
          <Tag color="default">Not Signed</Tag>
        ),
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 150,
      fixed: "right",
      render: (text) => (text ? dayjs(text).format("MMM DD, YYYY HH:mm") : "-"),
    },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      fixed: "right",
      render: (_, record) =>
        canEdit ? (
          <Button
            type="primary"
            size="small"
            icon={<SettingOutlined />}
            onClick={() => openRecoveryModal(record)}
          >
            Details
          </Button>
        ) : null,
    },
  ];

  return (
    <Card style={{ margin: "16px" }}>
      <Title level={4}>Recovery Requests</Title>

      {/* Filters Row 1 */}
      <Row gutter={8} style={{ marginBottom: "8px" }}>
        <Col span={2}>
          <Text strong>Recovery ID</Text>
          <Input
            placeholder="Recovery ID"
            value={recoveryRequestId}
            onChange={(e) => setRecoveryRequestId(e.target.value)}
          />
        </Col>
        <Col span={2}>
          <Text strong>Booking ID</Text>
          <Input
            placeholder="Booking ID"
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
          />
        </Col>
        <Col span={4}>
          <Text strong>Recovery Company</Text>
          <Select
            allowClear
            placeholder="All Companies"
            style={{ width: "100%" }}
            value={recoveryCompanyId}
            loading={companiesLoading}
            onChange={(value) => setRecoveryCompanyId(value)}
          >
            {companies.map((company) => (
              <Select.Option key={company.id} value={company.id}>
                {company.companyName}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col span={4}>
          <Text strong>Date Range</Text>
          <DatePicker.RangePicker
            allowClear
            placeholder={["Start Date", "End Date"]}
            value={dateRange}
            style={{ width: "100%" }}
            format={dateFormat}
            onChange={(dates, dateStrings) => {
              setDateRange(dates ? dates : null);
              setStartDateStr(dates ? dateStrings[0] : null);
              setEndDateStr(dates ? dateStrings[1] : null);
            }}
          />
        </Col>
        <Col span={3}>
          <Text strong>Vehicle Reg</Text>
          <Input
            placeholder="Vehicle Reg"
            value={vehicleRegNumber}
            onChange={(e) => setVehicleRegNumber(e.target.value)}
          />
        </Col>
        <Col span={3}>
          <Text strong>VIN Number</Text>
          <Input
            placeholder="VIN Number"
            value={vinNumber}
            onChange={(e) => setVinNumber(e.target.value)}
          />
        </Col>
      </Row>

      {/* Filters Row 2 */}
      <Row gutter={8} style={{ marginBottom: "16px" }}>
        <Col span={6}>
          <Text strong>Status</Text>
          <Select
            allowClear
            placeholder="All Statuses"
            mode="multiple"
            style={{ width: "100%" }}
            value={selectedStatusCodes}
            loading={statusesLoading}
            onChange={(values) => setSelectedStatusCodes(values)}
          >
            {statuses.map((status) => (
              <Select.Option key={status.code} value={status.code}>
                {status.title}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col span={2}>
          <Button
            disabled={searchLoading}
            type="primary"
            block
            style={{ marginTop: "20px" }}
            onClick={handleSearch}
          >
            Search
          </Button>
        </Col>
      </Row>

      {/* Results */}
      <Row
        justify="space-between"
        style={{ alignItems: "center", marginBottom: 16 }}
      >
        <Col>
          <Title level={5} style={{ margin: 0 }}>
            Recovery Requests Count: ({recoveryRequests.length})
          </Title>
        </Col>
        <Col>
          {canEdit && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddRecoveryClick}
            >
              Add Recovery
            </Button>
          )}
        </Col>
      </Row>

      <Table
        bordered
        rowKey="id"
        size="middle"
        columns={columns}
        scroll={{ x: 2600 }}
        dataSource={recoveryRequests}
        loading={profileLoading || searchLoading}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          pageSizeOptions: ["10", "20", "50"],
        }}
      />

      {/* Status Update Modal */}
      <Modal
        title="Update Recovery Status"
        open={statusModalVisible}
        onCancel={() => {
          setStatusModalVisible(false);
          setSelectedRecoveryForStatus(null);
          setNewStatusCode(null);
        }}
        onOk={handleStatusUpdate}
        confirmLoading={updateLoading}
      >
        <Spin spinning={statusesLoading}>
          <div style={{ marginBottom: 16 }}>
            <Text>Recovery ID: </Text>
            <Text strong>#{selectedRecoveryForStatus?.id}</Text>
            <br />
            <Text>Current Status: </Text>
            <Tag>
              {selectedRecoveryForStatus?.statusTitle ||
                selectedRecoveryForStatus?.statusCode}
            </Tag>
          </div>
          <div>
            <Text strong>New Status:</Text>
            <Select
              style={{ width: "100%", marginTop: 8 }}
              value={newStatusCode}
              onChange={(value) => setNewStatusCode(value)}
              placeholder="Select new status"
            >
              {statuses.map((status) => (
                <Select.Option key={status.code} value={status.code}>
                  {status.title}
                </Select.Option>
              ))}
            </Select>
          </div>
        </Spin>
      </Modal>

      {/* Internal Notes Modal */}
      <InternalNotesModal
        open={notesModalVisible}
        bookingId={selectedRecoveryForNotes?.id}
        initialNotes={selectedRecoveryForNotes?.internalNotes}
        onCancel={() => {
          setNotesModalVisible(false);
          setSelectedRecoveryForNotes(null);
        }}
        onSave={(recoveryId, notes) => {
          handleNotesUpdate(recoveryId, notes);
          setNotesModalVisible(false);
          setSelectedRecoveryForNotes(null);
        }}
        loading={updateLoading}
      />

      {/* Recovery Update Modal */}
      <RecoveryRequestModal
        open={recoveryModalVisible}
        onCancel={() => {
          setRecoveryModalVisible(false);
          setSelectedRecoveryForUpdate(null);
          // Refresh the list after modal closes
          handleSearch();
        }}
        booking={selectedRecoveryForUpdate}
        brandCode={selectedBrand?.brandCode}
        allowCreate={false}
      />

      {/* Recovery Company Notes Modal */}
      <InternalNotesModal
        open={companyNotesModalVisible}
        bookingId={selectedRecoveryForCompanyNotes?.id}
        initialNotes={selectedRecoveryForCompanyNotes?.recoveryCompanyNotes}
        onCancel={() => {
          setCompanyNotesModalVisible(false);
          setSelectedRecoveryForCompanyNotes(null);
        }}
        onSave={(recoveryId, notes) => {
          handleCompanyNotesUpdate(recoveryId, notes);
          setCompanyNotesModalVisible(false);
          setSelectedRecoveryForCompanyNotes(null);
        }}
        loading={updateLoading}
      />

      {/* Field Edit Modal */}
      <Modal
        title={`Update ${
          fieldEditConfig.field === "chargeTo"
            ? "Charge To"
            : fieldEditConfig.field === "driverName"
              ? "Driver Name"
              : fieldEditConfig.field === "vehicleReceiverName"
                ? "Vehicle Receiver Name"
                : fieldEditConfig.field === "transportDate"
                  ? "Transport Date"
                  : "Field"
        }`}
        open={fieldEditModalVisible}
        onCancel={() => {
          setFieldEditModalVisible(false);
          setFieldEditConfig({ field: null, record: null, value: null });
        }}
        onOk={handleFieldUpdate}
        confirmLoading={updateLoading}
      >
        <div style={{ marginBottom: 16 }}>
          <Text>Recovery ID: </Text>
          <Text strong>#{fieldEditConfig.record?.id}</Text>
        </div>
        {fieldEditConfig.field === "transportDate" ? (
          <DatePicker
            style={{ width: "100%" }}
            format="YYYY-MM-DD"
            value={fieldEditConfig.value}
            onChange={(date) =>
              setFieldEditConfig({ ...fieldEditConfig, value: date })
            }
            placeholder="Select transport date"
          />
        ) : (
          <Input
            value={fieldEditConfig.value}
            onChange={(e) =>
              setFieldEditConfig({ ...fieldEditConfig, value: e.target.value })
            }
            placeholder={`Enter ${
              fieldEditConfig.field === "chargeTo"
                ? "charge to"
                : fieldEditConfig.field === "driverName"
                  ? "driver name"
                  : fieldEditConfig.field === "vehicleReceiverName"
                    ? "vehicle receiver name"
                    : ""
            }`}
            maxLength={fieldEditConfig.field === "chargeTo" ? 255 : 150}
          />
        )}
      </Modal>

      {/* Booking Search Modal (Add Recovery) */}
      <Modal
        title="Add Recovery - Enter Booking ID"
        open={addRecoveryModalVisible}
        onCancel={() => {
          setAddRecoveryModalVisible(false);
          setSearchBookingId("");
        }}
        onOk={handleBookingSearch}
        okText="Search"
        confirmLoading={bookingSearchLoading}
      >
        <div style={{ marginBottom: 16 }}>
          <Text>
            Enter the booking ID to create a recovery request for that booking.
          </Text>
        </div>
        <Input
          placeholder="Enter Booking ID"
          value={searchBookingId}
          onChange={(e) => setSearchBookingId(e.target.value)}
          onPressEnter={handleBookingSearch}
          size="large"
        />
      </Modal>

      {/* Create Recovery Modal (after booking search) */}
      <RecoveryRequestModal
        open={createRecoveryModalVisible}
        onCancel={() => {
          setCreateRecoveryModalVisible(false);
          setFoundBooking(null);
          // Refresh the list after modal closes
          handleSearch();
        }}
        booking={foundBooking}
        brandCode={selectedBrand?.brandCode}
        allowCreate={true}
      />
    </Card>
  );
};

export default Recoveries;
