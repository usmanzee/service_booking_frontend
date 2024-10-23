import React, { useEffect, useState } from "react";
import dayjs from "dayjs";

import {
  Row,
  Col,
  Form,
  Select,
  Table,
  Card,
  Typography,
  message,
  Checkbox,
  DatePicker,
  Result,
} from "antd";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  addDeleteServiceCenterHoliday,
  getServiceCentersFetch,
} from "../../redux/actions";
import { rolesConstants, weekDays } from "../../constants";
import {
  getAllDaysInMonth,
  padTo2Digits,
} from "../../helpers/helping-functions";
import { PageLoader } from "../../components";

var isSameOrBefore = require("dayjs/plugin/isSameOrBefore");
var isSameOrAfter = require("dayjs/plugin/isSameOrAfter");

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

const { Title } = Typography;
const dateMonthFormat = "YYYY-MM";

const ServiceCenters = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const dayRef = React.useRef(null);

  const [form] = Form.useForm();
  const [editingKey, setEditingKey] = useState("");

  const { loading: profileLoading, data: profile } = useSelector(
    (state) => state.profile
  );
  const {
    loading: serviceCentersLoading,
    list: serviceCenters,
    addDeleteHolidayLoading,
  } = useSelector((state) => state.serviceCenters);
  //   const addUserLoading = useSelector((state) => state.users.addUserLoading);

  const [selectedYear, setSelectedYear] = React.useState(dayjs().year());
  const [selectedMonth, setSelectedMonth] = React.useState(dayjs().month() + 1);

  const [monthDates, setMonthDates] = React.useState([]);
  const [tableData, setTableData] = React.useState([]);
  const [monthDatesColumns, setMonthDatesColumns] = React.useState([]);
  const [scrollFirstRender, setScrollFirstRender] = React.useState(false);

  useEffect(() => {
    dispatch(getServiceCentersFetch(navigate));
  }, [dispatch, navigate]);

  React.useEffect(() => {
    const allDatesInMonth = getAllDaysInMonth(selectedMonth, selectedYear);
    // const allDatesInMonth = getDaysInWeek(new Date());
    const formatedDatesInMonth = allDatesInMonth.map((date) => {
      return {
        key: `${padTo2Digits(date.getFullYear())}-${padTo2Digits(
          date.getMonth() + 1
        )}-${padTo2Digits(date.getDate())}`,
        value: date.toLocaleDateString([], { month: "short", day: "numeric" }),
        dayValue: date.getDay(),
        dayName: date.toLocaleDateString("en-us", { weekday: "short" }),
      };
    });
    setMonthDates(formatedDatesInMonth);
  }, [selectedMonth, selectedYear]);

  React.useEffect(() => {
    if (serviceCenters.length && monthDates.length) {
      const todayDate = dayjs().format("YYYY-MM-DD");
      const td = serviceCenters.map((serviceCenter) => {
        let dataObject = {
          code: serviceCenter.code,
          name: serviceCenter.name,
          offDays: serviceCenter.holidays,
        };
        for (const monthDate of monthDates) {
          const formattedDateString = dayjs(monthDate.key).format("YYYY-MM-DD");
          const dayLongName = new Date(monthDate.key).toLocaleString("en-us", {
            weekday: "long",
          });
          const isServiceCenterOffDay = serviceCenter.holidays.find(
            (holiday) => {
              return holiday.offWeekDay === dayLongName;
            }
          );
          const isHolidayExists = serviceCenter.holidays.find((holiday) => {
            const formattedItemDate = holiday.date
              ? dayjs(holiday.date).format("YYYY-MM-DD")
              : "";
            return formattedItemDate === formattedDateString;
          });

          const isSunday = monthDate.dayValue === 0;
          dataObject[monthDate.key] = {
            holidayId: isHolidayExists ? isHolidayExists.id : null,
            date: monthDate.key,
            day: monthDate.dayValue,
            available: !isHolidayExists && !isServiceCenterOffDay,
            disabled:
              !dayjs(todayDate).isSameOrBefore(dayjs(monthDate.key)) ||
              isServiceCenterOffDay,
          };
        }
        return dataObject;
      });

      setTableData(td);
    }
  }, [serviceCenters, monthDates]);

  React.useEffect(() => {
    renderColumnsCallback(monthDates, serviceCenters);
  }, [monthDates, serviceCenters]);

  React.useEffect(() => {
    if (monthDatesColumns.length && dayRef.current && !scrollFirstRender) {
      dayRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
        inline: "start",
      });
      setScrollFirstRender(true);
    }
  }, [monthDatesColumns, scrollFirstRender]);

  const renderColumnsCallback = React.useCallback(() => {
    if (monthDates.length && serviceCenters.length) {
      setMonthDatesColumns([
        {
          title: "Code",
          dataIndex: "code",
          key: "code",
          fixed: "left",
          width: 80,
        },
        {
          title: "Name",
          dataIndex: "name",
          key: "name",
          fixed: "left",
          width: 150,
        },
        {
          title: "Week Off Days",
          dataIndex: "offDays",
          key: "offDays",
          fixed: "left",
          width: 250,
          render: (value, row, index) => {
            const defaultDays = [];
            row.offDays.map((offDay) => {
              if (offDay.offWeekDay) {
                defaultDays.push(offDay.offWeekDay);
              }
              return offDay.offWeekDay && offDay.offWeekDay;
            });

            return (
              <Select
                defaultValue={defaultDays}
                mode="multiple"
                placeholder="Select Off Week Days"
                showSearch
                optionFilterProp="children"
                filterOption={(input, option) => {
                  return (
                    option.children
                      .toLowerCase()
                      .indexOf(input.toLowerCase()) >= 0
                  );
                }}
                style={{ width: "100%" }}
                onSelect={(value) => {
                  const obj = {
                    code: row.code,
                    isAdd: true,
                    weekDay: value,
                  };
                  dispatch(addDeleteServiceCenterHoliday(navigate, obj));
                }}
                onDeselect={(value) => {
                  const obj = {
                    code: row.code,
                    isAdd: false,
                    weekDay: value,
                  };
                  console.log("onDeselect: ", obj);
                  dispatch(addDeleteServiceCenterHoliday(navigate, obj));
                }}
                onChange={(values) => {
                  // console.log("row: ", row);
                  // handleWeekDaysChange(row, values);
                }}
              >
                {weekDays.map((weekDay) => {
                  return (
                    <Select.Option key={weekDay.value}>
                      {weekDay.name}
                    </Select.Option>
                  );
                })}
              </Select>
            );
          },
        },
      ]);
      const columns = monthDates.map((date, index) => {
        const currentMonth = dayjs().month() + 1;
        const currentYear = dayjs().year();
        let divRef = null;
        if (
          dayjs().date() - 6 === new Date(date.key).getDate() &&
          currentMonth === selectedMonth &&
          currentYear === selectedYear
        ) {
          divRef = dayRef;
        } else if (
          (currentMonth !== selectedMonth || currentYear !== selectedYear) &&
          index === 0
        ) {
          divRef = dayRef;
        }
        return {
          title: () => {
            return (
              <div
                ref={divRef}
                style={{ cursor: "pointer" }}
              >{`${date.value} (${date.dayName})`}</div>
            );
          },
          dataIndex: date.key,
          key: date.key,
          // height: 120,
          width: 80,
          render: (value, row, index) => {
            return {
              data: row,
              props: {},
              children: (
                <>
                  <div style={{ textAlign: "center" }}>
                    <Checkbox
                      disabled={value.disabled}
                      checked={value.available}
                      onChange={(e) => {
                        const obj = {
                          code: row.code,
                          isAdd: e.target.checked ? false : true,
                          date: value.date,
                        };
                        dispatch(addDeleteServiceCenterHoliday(navigate, obj));
                      }}
                    ></Checkbox>
                  </div>
                </>
              ),
            };
          },
        };
      });
      setMonthDatesColumns((prev) => [...prev, ...columns]);
    }
  }, [monthDates, serviceCenters]);

  const handleWeekDaysChange = (serviceCenter, selectedDays) => {
    console.log("serviceCenter: ", serviceCenter);
    const selected = serviceCenters.find(
      (item) => item.code === serviceCenter.code
    );
    if (!selected) {
      message.error("Invalid service center.");
      return;
    }
    const existingOffDays = [];
    for (var holiday of selected.holidays) {
      if (holiday.offWeekDay) {
        existingOffDays.push(holiday.offWeekDay);
      }
    }

    let daysToAdd = [];
    let daysToDelete = [];

    if (selectedDays.length) {
      selectedDays.forEach((selectedDay) => {
        if (!existingOffDays.includes(selectedDay)) {
          daysToAdd.push(selectedDay);
        }
      });
    }

    if (selectedDays.length) {
      existingOffDays.forEach((existingOffDay) => {
        if (!selectedDays.includes(existingOffDay)) {
          daysToDelete.push(existingOffDay);
        }
      });
    }

    const obj = {
      code: serviceCenter.code,
      addDays: daysToAdd,
      deleteDays: daysToDelete,
    };

    console.log(obj);
  };

  return (
    <>
      <Card
        title={<Title level={4}>Service Centers</Title>}
        style={{ borderRadius: "8px" }}
      >
        {profileLoading ? (
          <PageLoader />
        ) : profile && profile.roleCode !== rolesConstants.SUPER_ADMIN ? (
          <Result
            status="403"
            title="Unauthorized"
            subTitle="Sorry, you are not authorized to access this page."
          />
        ) : (
          <>
            <Row justify="space-between" style={{ marginBottom: "10px" }}>
              <Col span={20}>
                <Row gutter={[4]}>
                  <Col span={6}>
                    <DatePicker
                      style={{ width: "100%" }}
                      allowClear={false}
                      picker="month"
                      defaultValue={dayjs(dayjs(), dateMonthFormat)}
                      format={dateMonthFormat}
                      onChange={(date, dateString) => {
                        setSelectedMonth(date.month() + 1);
                        setSelectedYear(date.year());
                      }}
                    />
                  </Col>
                </Row>
              </Col>
            </Row>
            <Row>
              <Col md={{ span: 24, offset: 0 }}>
                <Table
                  bordered
                  columns={monthDatesColumns}
                  dataSource={tableData}
                  pagination={false}
                  rowKey="code"
                  scroll={{ x: "fit-content" }}
                  loading={serviceCentersLoading || addDeleteHolidayLoading}
                />
              </Col>
            </Row>
          </>
        )}
      </Card>
    </>
  );
};

export default ServiceCenters;
