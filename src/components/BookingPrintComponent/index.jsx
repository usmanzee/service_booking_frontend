import React from "react";
import { Typography, Divider } from "antd";
import dayjs from "dayjs";
import "./print.css";

const { Title, Text } = Typography;

export const BookingPrintComponent = React.forwardRef(
  ({ bookingData, printOnly = false }, ref) => {
    if (!bookingData) return null;

    const formatDate = (date) => {
      return date ? dayjs(date).format("MMM DD, YYYY") : "---";
    };

    const formatTime = (time) => {
      if (!time) return "---";
      const [hours, minutes] = time.split(":");
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? "PM" : "AM";
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    };

    return (
      <div ref={ref} className="booking-print-container">
        {/* Header */}
        <div className="print-header">
          <Title level={2} style={{ margin: 0 }}>
            {bookingData.serviceCenterName || "Service Center"}
          </Title>
          <Text type="secondary">Booking Appointment Details</Text>
        </div>

        <Divider />

        {/* Booking Information */}
        <div className="print-section">
          <Title level={4} className="section-title">
            Booking Information
          </Title>
          <div className="info-row">
            <div className="info-item">
              <Text strong>Booking ID:</Text>
              <Text> {bookingData.id}</Text>
            </div>
            <div className="info-item">
              <Text strong>Booking Date:</Text>
              <Text> {formatDate(bookingData.bookingDate)}</Text>
            </div>
          </div>
          <div className="info-row">
            <div className="info-item">
              <Text strong>Time Slot:</Text>
              <Text>
                {" "}
                {formatTime(bookingData.slotStartTime)} -{" "}
                {formatTime(bookingData.slotEndTime)}
              </Text>
            </div>
            <div className="info-item">
              <Text strong>Status:</Text>
              <Text
                style={{
                  color: bookingData.statusColorCode || "#000",
                  fontWeight: "bold",
                }}
              >
                {" "}
                {bookingData.statusName}
              </Text>
            </div>
          </div>
          {bookingData.subStatusName && (
            <div className="info-row">
              <div className="info-item">
                <Text strong>Status Reason:</Text>
                <Text> {bookingData.subStatusName}</Text>
              </div>
            </div>
          )}
          {!printOnly && (
            <div className="info-row">
              <div className="info-item">
                <Text strong>Booking Source:</Text>
                <Text> {bookingData.bookingSource || "---"}</Text>
              </div>
              <div className="info-item">
                <Text strong>Walk-in:</Text>
                <Text> {bookingData.isWalkin ? "Yes" : "No"}</Text>
              </div>
            </div>
          )}
          {bookingData.carryForwardBookingId && (
            <div className="info-row">
              <div className="info-item">
                <Text strong>Carry Forward From:</Text>
                <Text> Booking #{bookingData.carryForwardBookingId}</Text>
              </div>
            </div>
          )}
        </div>

        <Divider />

        {/* Customer Information */}
        <div className="print-section">
          <Title level={4} className="section-title">
            Customer Information
          </Title>
          <div className="info-row">
            <div className="info-item">
              <Text strong>Name:</Text>
              <Text> {bookingData.customerName}</Text>
            </div>
            <div className="info-item">
              <Text strong>Mobile:</Text>
              <Text> {bookingData.customerMobile}</Text>
            </div>
          </div>
          <div className="info-row">
            <div className="info-item">
              <Text strong>WhatsApp:</Text>
              <Text> {bookingData.customerWhatsAppNumber || "---"}</Text>
            </div>
            <div className="info-item">
              <Text strong>Email:</Text>
              <Text> {bookingData.customerEmail || "---"}</Text>
            </div>
          </div>
        </div>

        <Divider />

        {/* Vehicle Information */}
        <div className="print-section">
          <Title level={4} className="section-title">
            Vehicle Information
          </Title>
          <div className="info-row">
            <div className="info-item">
              <Text strong>Registration Number:</Text>
              <Text> {bookingData.vehicleRegNumber}</Text>
            </div>
            <div className="info-item">
              <Text strong>VIN Number:</Text>
              <Text> {bookingData.vinNumber || "---"}</Text>
            </div>
          </div>
          <div className="info-row">
            <div className="info-item">
              <Text strong>Model:</Text>
              <Text> {bookingData.vehicleModelName || "---"}</Text>
            </div>
            <div className="info-item">
              <Text strong>Model Year:</Text>
              <Text> {bookingData.vehicleModelYear || "---"}</Text>
            </div>
          </div>
          <div className="info-row">
            <div className="info-item">
              <Text strong>Mileage:</Text>
              <Text> {bookingData.kmReading} KM</Text>
            </div>
          </div>
        </div>

        <Divider />

        {/* Service Advisor Information */}
        <div className="print-section">
          <Title level={4} className="section-title">
            Service Advisor
          </Title>
          <div className="info-row">
            <div className="info-item">
              <Text strong>Name:</Text>
              <Text> {bookingData.serviceAdvisorName || "---"}</Text>
            </div>
            <div className="info-item">
              <Text strong>Email:</Text>
              <Text> {bookingData.serviceAdvisorEmail || "---"}</Text>
            </div>
          </div>
        </div>

        {/* Customer Service Representative Information */}
        {(bookingData.csrName || bookingData.csrMobile) && (
          <>
            <Divider />
            <div className="print-section">
              <Title level={4} className="section-title">
                Customer Service Representative
              </Title>
              <div className="info-row">
                <div className="info-item">
                  <Text strong>Name:</Text>
                  <Text> {bookingData.csrName || "---"}</Text>
                </div>
                <div className="info-item">
                  <Text strong>Mobile:</Text>
                  <Text> {bookingData.csrMobile || "---"}</Text>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Vehicle Operations / Services */}
        {bookingData.vehicleOperations &&
          bookingData.vehicleOperations.length > 0 && (
            <>
              <Divider />
              <div className="print-section">
                <Title level={4} className="section-title">
                  Requested Services
                </Title>
                <table className="services-table">
                  <thead>
                    <tr>
                      <th>Service Name</th>
                      <th>Time Required</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookingData.vehicleOperations.map((operation, index) => {
                      const hours = operation.isExtraService
                        ? operation.extraServiceHours
                        : operation.timeHours;
                      return (
                        <tr key={index}>
                          <td>{operation.name}</td>
                          <td>
                            {hours} {hours === 1 ? "hour" : "hours"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

        {/* Remarks */}
        <Divider />
        <div className="print-section">
          <Title level={4} className="section-title">
            Remarks/Notes
          </Title>
          <Text>{bookingData.remarks || "---"}</Text>
        </div>

        {/* Internal Notes */}
        <Divider />
        <div className="print-section">
          <Title level={4} className="section-title">
            Internal Notes
          </Title>
          {bookingData.internalNotes ? (
            <div
              className="internal-notes-content"
              dangerouslySetInnerHTML={{ __html: bookingData.internalNotes }}
            />
          ) : (
            <Text>---</Text>
          )}
        </div>

        {/* Booking History - Only show in modal view */}
        {!printOnly && (
          <>
            <Divider />
            <div className="print-section">
              <Title level={4} className="section-title">
                Booking History
              </Title>
              <div className="info-row">
                <div className="info-item">
                  <Text strong>Created By:</Text>
                  <Text>
                    {" "}
                    {bookingData.bookingUserName || bookingData.bookingBy}
                  </Text>
                </div>
                <div className="info-item">
                  <Text strong>Created At:</Text>
                  <Text>
                    {" "}
                    {dayjs(bookingData.bookingDateTime).format(
                      "MMM DD, YYYY hh:mm A"
                    )}
                  </Text>
                </div>
              </div>
              {bookingData.lastUpdatedUserName && (
                <div className="info-row">
                  <div className="info-item">
                    <Text strong>Last Updated By:</Text>
                    <Text> {bookingData.lastUpdatedUserName}</Text>
                  </div>
                  <div className="info-item">
                    <Text strong>Last Updated At:</Text>
                    <Text>
                      {" "}
                      {dayjs(bookingData.lastUpdatedAt).format(
                        "MMM DD, YYYY hh:mm A"
                      )}
                    </Text>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Footer */}
        <div className="print-footer">
          <Divider />
          <Text type="secondary" style={{ fontSize: "12px" }}>
            Printed on: {dayjs().format("MMM DD, YYYY hh:mm A")}
          </Text>
          {bookingData.serviceCenterMapLocationUrl && (
            <div style={{ marginTop: "8px" }}>
              <Text type="secondary" style={{ fontSize: "12px" }}>
                Location: {bookingData.serviceCenterMapLocationUrl}
              </Text>
            </div>
          )}
        </div>
      </div>
    );
  }
);

BookingPrintComponent.displayName = "BookingPrintComponent";
