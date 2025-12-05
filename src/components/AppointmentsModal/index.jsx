import * as React from "react";
import {
  Avatar,
  Button,
  Modal,
  Popover,
  Select,
  Table,
  theme,
  Tooltip,
  Typography,
} from "antd";
import {
  convertFloatToHoursMinutes,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { updateBooking } from "../../redux/BookingTransactionActions";
import moment from "moment";
import {
  ArrowRightOutlined,
  EditOutlined,
  UserSwitchOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

export const AppointmentsModal = (props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    open,
    onOk,
    onCancel,
    appointments,
    setAppointments,
    bookingStatusesLoading,
    bookingStatuses,
    updateBookingLoading,
    updateBookingSuccess,
    themeToken,
    bookingStatusConstants,
    selectedBrand,
    readOnly = false, // New prop to hide status dropdown and actions
    title = "Bookings", // New prop for custom title
  } = props;

  const [appointmentToUpdate, setAppointmentToUpdate] = React.useState(null);
  const [updatedStatusCode, setUpdatedStatusCode] = React.useState(null);

  React.useEffect(() => {
    if (updateBookingSuccess && appointmentToUpdate && updatedStatusCode) {
      const newList = appointments.map((item) =>
        item.id === appointmentToUpdate.id
          ? {
              ...item,
              statusCode: updatedStatusCode,
            }
          : item
      );
      setAppointments(newList);
    }
  }, [updateBookingSuccess]);

  const handleStatusChange = async (newStatusCode, appointment) => {
    if (newStatusCode === appointment.statusCode) {
      return;
    }
    // Find the new status object to check if SMS should be sent
    const newStatus = bookingStatuses.find(
      (status) => status.code === newStatusCode
    );
    const showSMSOption = newStatus?.sendSms || false;

    const modalInstance = Modal.confirm({
      width: showSMSOption ? "30%" : "25%",
      title: !showSMSOption
        ? `Update Status`
        : `Update Status & Send SMS Confirmation"`,
      content: !showSMSOption
        ? `Are you sure you want to update the status to  "${newStatusCode}"?`
        : `Are you sure you want to update the status & notify customer via SMS alert about the new "${newStatusCode}" status?`,
      closable: true,
      footer: (
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: 16,
          }}
        >
          <Button
            danger
            type="primary"
            onClick={() => modalInstance.destroy()}
            disabled={updateBookingLoading}
          >
            Cancel
          </Button>

          <div>
            {showSMSOption && (
              <Button
                type="primary"
                onClick={() => {
                  updateBookingStatus(newStatusCode, appointment, true);
                  modalInstance.destroy();
                }}
                style={{
                  marginLeft: 8,
                  background: themeToken.colorWarningText,
                }}
                disabled={updateBookingLoading}
              >
                Update & Send SMS
              </Button>
            )}

            <Button
              type="default"
              onClick={() => {
                updateBookingStatus(newStatusCode, appointment, false);
                modalInstance.destroy();
              }}
              style={{
                marginLeft: 8,
                background: themeToken.colorSuccessText,
                color: themeToken.colorWhite,
                borderColor: "transparent",
              }}
              disabled={updateBookingLoading}
            >
              {!showSMSOption ? "Update" : "Only Update"}
            </Button>
          </div>
        </div>
      ),
    });
  };

  const updateBookingStatus = async (
    newStatusCode,
    appointment,
    sendSmsToCustomer
  ) => {
    setAppointmentToUpdate(appointment);
    setUpdatedStatusCode(newStatusCode);
    const requestData = {
      ...appointment,
      date: moment(appointment.bookingDate).format("MMM,DD YYYY"),
      location: appointment.locationCode,
      timeSlot: appointment.slotCode,
      vehicleModel: appointment.vehicleModelCode.toString(),
      vehicleModelYear: appointment.vehicleModelYear.toString(),
      vehicleRegNo: appointment.vehicleRegNumber.toString(),
      statusCode: newStatusCode,
      sendSmsToCustomer,
      actionType: "updateStatus",
      brandCode: appointment?.appCode,
    };
    dispatch(updateBooking(navigate, requestData));
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      fixed: "left",
      width: 80,
      render: (_, row) => {
        return (
          <Popover
            overlayStyle={{ whiteSpace: "pre-line" }}
            placement="top"
            title="Services"
            content={
              <>
                <ul style={{ paddingLeft: "24px" }}>
                  {row.vehicleOperations &&
                    row.vehicleOperations.map((item) => (
                      <li>
                        {`${item.name} (${convertFloatToHoursMinutes(
                          item.isExtraService
                            ? item.extraServiceHours
                            : item.timeHours
                        )})`}
                        <br />
                      </li>
                    ))}
                </ul>
              </>
            }
          >
            <Text style={{ textDecoration: "underline", cursor: "pointer" }}>
              {row.id}
            </Text>
          </Popover>
        );
      },
    },
    {
      title: "Booking Date",
      dataIndex: "bookingDate",
      key: "bookingDate",
      width: 100,
      render: (value, row) => {
        return (
          <>
            {row.carryForwardBookingId && (
              <Avatar
                style={{
                  backgroundColor: themeToken.colorWarningBorder,
                  color: themeToken.colorWarningTextActive,
                }}
              >
                CF
              </Avatar>
            )}
            {` ${value}`}
          </>
        );
      },
    },
    {
      title: "Booking Time",
      dataIndex: "slotStartTime",
      key: "slotStartTime",
      width: 80,
      render: (value) => {
        return twenty4HourTo12Hour(value);
      },
    },
    {
      title: "Service Advisor",
      dataIndex: "serviceAdvisorName",
      key: "serviceAdvisorName",
      width: 120,
      render: (value) => {
        return value ? value : "N/A";
      },
    },
    {
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
      width: 120,
      render: (value, row) => {
        const hasCsr = row.csrName || row.csrMobile;
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span>{value}</span>
            {hasCsr && (
              <Tooltip
                title={
                  <div>
                    <div>
                      <strong>Customer Service Representative:</strong>
                    </div>
                    <div>Name: {row.csrName || "N/A"}</div>
                    <div>
                      Mobile: {row.csrMobile ? `+971 ${row.csrMobile}` : "N/A"}
                    </div>
                  </div>
                }
                placement="top"
              >
                <Button
                  type="text"
                  size="small"
                  style={{
                    padding: 0,
                    minWidth: "auto",
                    height: "auto",
                    fontSize: "14px",
                  }}
                  icon={<UserSwitchOutlined />}
                />
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      title: "Customer Mobile",
      dataIndex: "customerMobile",
      key: "customerMobile",
      width: 100,
    },
    {
      title: "Reg. Number",
      dataIndex: "vehicleRegNumber",
      key: "vehicleRegNumber",
      width: 120,
    },
    {
      title: "VIN. Number",
      dataIndex: "vinNumber",
      key: "vinNumber",
      width: 120,
    },
    {
      title: "Model",
      dataIndex: "vehicleModelName",
      key: "vehicleModelName",
      width: 150,
    },
    {
      title: "Year",
      dataIndex: "vehicleModelYear",
      key: "vehicleModelYear",
      width: 50,
    },
    {
      title: "Milage(KM)",
      dataIndex: "kmReading",
      key: "kmReading",
      width: 100,
      render: (value) => {
        return `${value} KM`;
      },
    },
    {
      title: "Created At",
      dataIndex: "bookingDateTime",
      key: "bookingDateTime",
      width: 180,
    },
    {
      title: "Booking Created By",
      dataIndex: "bookingBy",
      key: "bookingBy",
      width: 180,
      render: (value, row) => {
        return row.bookingUserName ? row.bookingUserName : value;
      },
    },
    {
      title: "Remarks/Notes",
      dataIndex: "remarks",
      key: "remarks",
      fixed: "right",
      width: 180,
      render: (value) => (value ? value : "---"),
    },
    {
      title: "Booking Status",
      dataIndex: "statusCode",
      key: "statusCode",
      fixed: "right",
      width: readOnly ? 120 : 220,
      render: (value, row) => {
        if (readOnly) {
          const status = bookingStatuses.find((s) => s.code === row.statusCode);
          return (
            <Text
              style={{
                color: status?.hexColorCode || "#000",
                fontWeight: "bold",
              }}
            >
              {status?.name || row.statusCode}
            </Text>
          );
        }
        return (
          <Select
            style={{ width: "100%" }}
            value={row.statusCode}
            onChange={(newValue) => handleStatusChange(newValue, row)}
          >
            {bookingStatuses.map((item) => {
              return (
                <Select.Option value={item.code}>{item.name}</Select.Option>
              );
            })}
          </Select>
        );
      },
    },
    {
      title: "Actions",
      key: "action",
      fixed: "right",
      width: 160,
      render: (row, value) => {
        return (
          <>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <Link
                to={`/update-booking/${row.id}?brandCode=${value?.appCode}`}
                target="_blank"
                style={{ marginBottom: "8px" }}
              >
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  iconPosition="start"
                  style={{ width: "140px" }}
                >
                  Update
                </Button>
              </Link>
              <Link
                to={`/add-booking?brandCode=${value?.appCode}&serviceCenterCode=${row.locationCode}&carryForward=${row.id}`}
                target="_blank"
              >
                <Button
                  type="dashed"
                  icon={<ArrowRightOutlined />}
                  iconPosition="start"
                >
                  Carry Forward
                </Button>
              </Link>
            </div>
          </>
        );
      },
    },
  ];

  // Filter out Actions column when in readOnly mode
  const displayColumns = readOnly
    ? columns.filter((col) => col.key !== "action")
    : columns;

  return (
    <>
      <Modal
        title={title}
        maskClosable={false}
        open={open}
        onOk={() => {
          if (setAppointments) setAppointments([]);
          onOk();
        }}
        onCancel={() => {
          if (setAppointments) setAppointments([]);
          onCancel();
        }}
        width={"90%"}
        cancelButtonProps={{ style: { display: "none" } }}
        styles={{
          body: {
            maxHeight: "70vh",
            overflowY: "auto",
          },
        }}
      >
        <Table
          bordered
          rowKey="id"
          size="middle"
          // scroll={{ x: "calc(20%)" }}
          scroll={{ x: "fit-content" }}
          columns={displayColumns}
          dataSource={appointments}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
          }}
          loading={bookingStatusesLoading || updateBookingLoading}
        />
      </Modal>
    </>
  );
};
