import React from "react";
import { Steps } from "antd";

const steps = [
  {
    title: "Confirm Date & Time",
  },
  {
    title: "Customer Details",
  },
  {
    title: "Confirm Booking",
  },
  {
    title: "Appointment Booked",
  },
];

export const BookingSteps = ({ currentStep }) => {
  return <Steps current={currentStep} items={steps} />;
};