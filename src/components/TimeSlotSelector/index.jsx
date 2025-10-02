import React from "react";
import { Card, List, Skeleton, Divider, Typography } from "antd";
import { ArrowRightOutlined } from "@ant-design/icons";
import { twenty4HourTo12Hour } from "../../helpers/helping-functions";
import moment from "moment";

const { Text } = Typography;

export const TimeSlotSelector = ({
  morningSlots,
  afternoonSlots,
  availableSlots,
  selectedTimeSlot,
  selectedDate,
  onSlotClick,
  loading,
  token
}) => {
  const renderSlotsLoading = () => {
    return (
      <List
        grid={{ gutter: 8, column: 6 }}
        dataSource={Array.from({ length: 25 }, () =>
          Math.floor(Math.random() * 10)
        )}
        renderItem={(item) => {
          return (
            <List.Item
              style={{
                marginBlockEnd: "8px",
              }}
            >
              <Card
                bodyStyle={{
                  padding: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Skeleton.Input active={true} size="small" />
                </div>
              </Card>
            </List.Item>
          );
        }}
      />
    );
  };

  const renderSlots = (slots) => {
    const todayDate = moment().format("YYYY-MM-DD");
    const isPassed =
      selectedDate && moment(todayDate).isAfter(moment(selectedDate));

    return (
      <List
        grid={{ gutter: 8, column: 6 }}
        dataSource={slots}
        renderItem={(item) => {
          const availableSlot = availableSlots.find(
            (availableSlot) => availableSlot.code === item.code
          );
          const isAvailable = !isPassed && availableSlot;
          return (
            <List.Item
              key={item.id}
              style={{
                marginBlockEnd: "8px",
              }}
              onClick={() => (isAvailable ? onSlotClick(item) : null)}
            >
              <Card
                style={{
                  textDecoration: !isAvailable ? "line-through" : "none",
                  cursor: isAvailable ? "pointer" : "not-allowed",
                  background:
                    selectedTimeSlot && selectedTimeSlot.code === item.code
                      ? token.colorPrimary
                      : !isAvailable
                      ? token.colorBgLayout
                      : token.colorBgContainer,
                  color: isAvailable
                    ? selectedTimeSlot && selectedTimeSlot.code === item.code
                      ? token.colorWhite
                      : token.colorText
                    : token.colorTextQuaternary,
                }}
                bodyStyle={{
                  padding: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  {selectedTimeSlot && selectedTimeSlot.code === item.code ? (
                    <ArrowRightOutlined
                      style={{
                        marginRight: "8px",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        height: "15px",
                        width: "15px",
                        borderRadius: "50%",
                        border: "1px dotted",
                        marginRight: "8px",
                      }}
                    ></div>
                  )}
                  {twenty4HourTo12Hour(item.startTime)}
                </div>
              </Card>
            </List.Item>
          );
        }}
      />
    );
  };

  return (
    <Card>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginBottom: "8px",
        }}
      >
        <Text strong>Morning Slots:</Text>
        <Text type="secondary">
          {loading
            ? "-- -- -- --"
            : `${
                morningSlots.length &&
                twenty4HourTo12Hour(morningSlots[0].startTime)
              } - ${
                morningSlots.length &&
                twenty4HourTo12Hour(
                  morningSlots[morningSlots.length - 1].startTime
                )
              }`}
        </Text>
      </div>
      <div>
        {loading ? renderSlotsLoading() : renderSlots(morningSlots)}
      </div>
      <Divider style={{ margin: "6px 0px 8px 0px" }} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginBottom: "8px",
        }}
      >
        <Text strong>Afternoon Slots:</Text>
        <Text type="secondary">
          {loading
            ? "-- -- -- --"
            : `${
                afternoonSlots.length &&
                twenty4HourTo12Hour(afternoonSlots[0].startTime)
              } - ${
                afternoonSlots.length &&
                twenty4HourTo12Hour(
                  afternoonSlots[afternoonSlots.length - 1].startTime
                )
              }`}
        </Text>
      </div>
      <div>
        {loading ? renderSlotsLoading() : renderSlots(afternoonSlots)}
      </div>
    </Card>
  );
};