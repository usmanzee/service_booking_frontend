import React from "react";
import { Card, Select, Typography, Button } from "antd";
import ReactDatePicker, { CalendarContainer } from "react-datepicker";
import moment from "moment";

const { Text } = Typography;

const DatePickerContainer = ({ className, children }) => {
  return (
    <div style={{ width: "100%" }}>
      <CalendarContainer className={className}>
        <div style={{ position: "relative", width: "100%" }}>{children}</div>
      </CalendarContainer>
    </div>
  );
};

export const ServiceCenterDateSelector = ({
  selectedBrand,
  selectedServiceCenter,
  selectedDate,
  onServiceCenterChange,
  onDateChange,
  carryForwardId,
  location,
  navigate
}) => {
  return (
    <Card>
      <Text strong>Service Center:</Text>
      <div style={{ marginBottom: "16px" }}>
        {selectedBrand && selectedServiceCenter && (
          <>
            <Select
              disabled={carryForwardId}
              style={{ width: "100%" }}
              value={
                selectedServiceCenter
                  ? selectedServiceCenter.code
                  : undefined
              }
              onChange={onServiceCenterChange}
              options={selectedBrand.serviceCenters.map(
                (serviceCenter) => ({
                  value: serviceCenter.code,
                  label: serviceCenter.name,
                })
              )}
              placeholder="Select Service Center"
            />
            {carryForwardId && (
              <>
                <Text type="warning">
                  You can not switch service center when carry forward
                </Text>
                <Button
                  type="link"
                  onClick={() => {
                    const searchParams = new URLSearchParams(
                      location.search
                    );
                    searchParams.delete("carryForward");
                    const newUrl = `${
                      location.pathname
                    }?${searchParams.toString()}`;
                    navigate(newUrl, { replace: true });
                    window.location.reload();
                  }}
                >
                  (Click Here To Book Normal)
                </Button>
              </>
            )}
          </>
        )}
      </div>
      <Text strong>Date:</Text>
      <ReactDatePicker
        selected={selectedDate ? new Date(selectedDate) : new Date()}
        inline
        minDate={moment().toDate()}
        calendarContainer={DatePickerContainer}
        dateFormat="YYYY-MM-DD"
        onChange={onDateChange}
      />
    </Card>
  );
};