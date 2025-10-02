import React from "react";
import { Button, Row, Col } from "antd";
import { ArrowLeftOutlined, SaveOutlined } from "@ant-design/icons";

export const BookingNavigation = ({
  currentStep,
  onPrevious,
  onNext,
  onSubmit,
  loading,
  isUpdate = false
}) => {
  const isLastStep = currentStep === 2;
  const isFirstStep = currentStep === 0;

  return (
    <Row justify="space-between" style={{ marginTop: "16px" }}>
      <Col>
        {!isFirstStep && (
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={onPrevious}
            disabled={loading}
          >
            Previous
          </Button>
        )}
      </Col>
      <Col>
        {isLastStep ? (
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={onSubmit}
            loading={loading}
          >
            {isUpdate ? "Update Booking" : "Create Booking"}
          </Button>
        ) : (
          <Button type="primary" onClick={onNext} disabled={loading}>
            Next
          </Button>
        )}
      </Col>
    </Row>
  );
};