// import React, { useEffect } from "react";
// import dayjs from "dayjs";

// import {
//   Row,
//   Col,
//   Select,
//   Table,
//   Card,
//   DatePicker,
//   Checkbox,
//   Result,
// } from "antd";
// import { useNavigate } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";

// import {
//   createDeleteHoliday,
//   getStaffHolidaysByServiceCenter,
//   getServiceCenterEmployeeLeaves,
//   getServiceStaff,
//   getMasterHolidaysByMonth,
// } from "../../redux/actions";
// import {
//   getAllDaysInMonth,
//   padTo2Digits,
// } from "../../helpers/helping-functions";
// import { PageLoader } from "../../components";
// import { rolesConstants } from "../../constants";

// const StaffManagement = () => {
//   const dateMonthFormat = "YYYY-MM";
//   const navigate = useNavigate();
//   const dispatch = useDispatch();
//   const dayRef = React.useRef(null);

//   const { loading: profileLoading, data: profile } = useSelector(
//     (state) => state.profile
//   );
//   const { loading: staffHolidaysLoading, list: staffHolidays } = useSelector(
//     (state) => state.staffHolidays.byMonthAndServiceCenter
//   );

//   const { loading: serviceCenterStaffLoading, list: serviceCenterStaff } =
//     useSelector((state) => state.serviceCenterStaff);

//   const { loading: masterHolidaysLoading, list: masterHolidays } = useSelector(
//     (state) => state.masterHolidays
//   );

//   const {
//     loading: serviceCenterEmployeesLeavesLoading,
//     list: serviceCenterEmployeesLeaves,
//   } = useSelector((state) => state.serviceCenterEmployeesLeaves);

//   const [selectedYear, setSelectedYear] = React.useState(dayjs().year());
//   const [selectedMonth, setSelectedMonth] = React.useState(dayjs().month() + 1);
//   const [selectedServiceCenter, setSelectedServiceCenter] =
//     React.useState(null);
//   const [serviceCenterEmployeeIds, setServiceCenterEmployeeIds] =
//     React.useState([]);
//   const [monthDates, setMonthDates] = React.useState([]);
//   const [tableData, setTableData] = React.useState([]);
//   const [monthDatesColumns, setMonthDatesColumns] = React.useState([]);

//   React.useEffect(() => {
//     if (profile && profile.serviceCenters.length) {
//       setSelectedServiceCenter(profile.serviceCenters[0]);
//     }
//   }, [profile]);

//   React.useEffect(() => {
//     if (selectedServiceCenter) {
//       dispatch(getServiceStaff(navigate, selectedServiceCenter.code));
//     }
//   }, [dispatch, navigate, selectedServiceCenter]);

//   React.useEffect(() => {
//     if (selectedMonth && selectedYear && selectedServiceCenter) {
//       const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
//       dispatch(
//         getStaffHolidaysByServiceCenter(
//           navigate,
//           date,
//           selectedServiceCenter.code
//         )
//       );
//       dispatch(getMasterHolidaysByMonth(navigate, date));
//     }
//   }, [selectedMonth, selectedYear, selectedServiceCenter, dispatch, navigate]);

//   React.useEffect(() => {
//     const employeeIds = [];
//     serviceCenterStaff.forEach((item) => {
//       employeeIds.push(item.employeeId);
//     });
//     setServiceCenterEmployeeIds(employeeIds);
//   }, [serviceCenterStaff]);

//   React.useEffect(() => {
//     if (selectedMonth && selectedYear && serviceCenterEmployeeIds.length) {
//       const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
//       const obj = {
//         date: date,
//         employeeIds: serviceCenterEmployeeIds,
//       };
//       dispatch(getServiceCenterEmployeeLeaves(navigate, obj));
//     }
//   }, [
//     dispatch,
//     navigate,
//     serviceCenterEmployeeIds,
//     selectedMonth,
//     selectedYear,
//   ]);

//   React.useEffect(() => {
//     const allDatesInMonth = getAllDaysInMonth(selectedMonth, selectedYear);
//     // const allDatesInMonth = getDaysInWeek(new Date());
//     const formatedDatesInMonth = allDatesInMonth.map((date) => {
//       return {
//         key: `${padTo2Digits(date.getFullYear())}-${padTo2Digits(
//           date.getMonth() + 1
//         )}-${padTo2Digits(date.getDate())}`,
//         value: date.toLocaleDateString([], { month: "short", day: "numeric" }),
//         dayValue: date.getDay(),
//         dayName: date.toLocaleDateString("en-us", { weekday: "short" }),
//       };
//     });
//     setMonthDates(formatedDatesInMonth);
//   }, [selectedMonth, selectedYear]);

//   React.useEffect(() => {
//     if (
//       serviceCenterStaff.length &&
//       monthDates.length &&
//       selectedServiceCenter
//     ) {
//       const todayDate = dayjs().format("YYYY-MM-DD");
//       const td = serviceCenterStaff.map((staff) => {
//         let dataObject = {
//           userId: staff.userId,
//           employeeId: staff.employeeId,
//           employeeName: staff.userName,
//           roleName: staff.roleName,
//           availibility: staff.toDate
//             ? `${staff.fromDate} - ${staff.toDate}`
//             : `${staff.fromDate} - Continue`,
//         };
//         for (const monthDate of monthDates) {
//           const formattedDateKeyString = dayjs(monthDate.key).format(
//             "YYYY-MM-DD"
//           );
//           const formattedDateKey = dayjs(monthDate.key);

//           const isMasterHolidy = masterHolidays.find((masterHoliday) => {
//             const formattedFromDate = dayjs(masterHoliday.fromDate);
//             const formattedToDate = dayjs(masterHoliday.toDate);
//             return (
//               formattedDateKey.isSameOrAfter(formattedFromDate, "day") &&
//               formattedDateKey.isSameOrBefore(formattedToDate, "day")
//             );
//           });

//           const isHolidayExists = staffHolidays.find(
//             (staffHoliday) =>
//               staffHoliday.userId === staff.userId &&
//               staffHoliday.serviceCenterCode === selectedServiceCenter.code &&
//               staffHoliday.date === monthDate.key
//           );

//           const isOnLeave = serviceCenterEmployeesLeaves.find((leave) => {
//             const formattedFromDate = dayjs(leave.fromDate);
//             const formattedToDate = dayjs(leave.toDate);
//             return (
//               staff.employeeId === leave.employeeId &&
//               formattedDateKey.isSameOrAfter(formattedFromDate, "day") &&
//               formattedDateKey.isSameOrBefore(formattedToDate, "day")
//             );
//           });

//           const staffAvailableFromDate = dayjs(staff.fromDate);
//           const staffAvailableToDate = dayjs(staff.toDate);

//           const isStaffAvailableOnDate = staff.toDate
//             ? formattedDateKey.isSameOrAfter(staffAvailableFromDate, "day") &&
//               formattedDateKey.isSameOrBefore(staffAvailableToDate, "day")
//             : formattedDateKey.isSameOrAfter(staffAvailableFromDate, "day");

//           const isSunday = monthDate.dayValue === 0;
//           const dayLongName = new Date(monthDate.key).toLocaleString("en-us", {
//             weekday: "long",
//           });

//           const isServiceCenterOffDay =
//             selectedServiceCenter &&
//             selectedServiceCenter.holidays &&
//             selectedServiceCenter.holidays.find((holiday) => {
//               return holiday.offWeekDay === dayLongName;
//             });

//           const isServiceCenterHoliday =
//             selectedServiceCenter &&
//             selectedServiceCenter.holidays &&
//             selectedServiceCenter.holidays.find((holiday) => {
//               const formattedItemDate = holiday.date
//                 ? dayjs(holiday.date).format("YYYY-MM-DD")
//                 : "";
//               return (
//                 formattedItemDate &&
//                 formattedItemDate === formattedDateKeyString
//               );
//             });

//           dataObject[monthDate.key] = {
//             holidayId: isHolidayExists ? isHolidayExists.id : null,
//             date: monthDate.key,
//             day: monthDate.dayValue,
//             available:
//               !isHolidayExists &&
//               !isOnLeave &&
//               isStaffAvailableOnDate &&
//               !isServiceCenterOffDay, //&& !isSunday,
//             disabled:
//               isMasterHolidy ||
//               !dayjs(todayDate).isSameOrBefore(dayjs(monthDate.key)) ||
//               // isSunday,
//               isServiceCenterOffDay ||
//               isServiceCenterHoliday ||
//               isOnLeave ||
//               !isStaffAvailableOnDate,
//           };
//         }
//         return dataObject;
//       });

//       setTableData(td);
//     }
//   }, [
//     serviceCenterStaff,
//     monthDates,
//     staffHolidays,
//     selectedServiceCenter,
//     serviceCenterEmployeesLeaves,
//     masterHolidays,
//   ]);

//   React.useEffect(() => {
//     renderColumnsCallback(selectedServiceCenter, monthDates);
//   }, [selectedServiceCenter, monthDates]);

//   const sorter = (a, b) =>
//     isNaN(a) && isNaN(b) ? (a || "").localeCompare(b || "") : a - b;

//   const renderColumnsCallback = React.useCallback(() => {
//     if (selectedServiceCenter && monthDates.length) {
//       setMonthDatesColumns([
//         {
//           title: "Employee ID",
//           dataIndex: "employeeId",
//           key: "employeeId",
//           fixed: "left",
//           width: 100,
//         },
//         {
//           title: "Employee Name",
//           dataIndex: "employeeName",
//           key: "employeeName",
//           fixed: "left",
//           width: 150,
//         },
//         {
//           title: "Type/Role",
//           dataIndex: "roleName",
//           key: "roleName",
//           fixed: "left",
//           width: 170,
//           sorter: (a, b) => a.roleName.localeCompare(b.roleName),
//           defaultSortOrder: "ascend",
//         },
//         {
//           title: "Availibility",
//           dataIndex: "availibility",
//           key: "availibility",
//           fixed: "left",
//           width: 180,
//         },
//       ]);
//       const columns = monthDates.map((date, index) => {
//         const currentMonth = dayjs().month() + 1;
//         const currentYear = dayjs().year();
//         let divRef = null;
//         if (
//           dayjs().date() - 5 === new Date(date.key).getDate() &&
//           currentMonth === selectedMonth &&
//           currentYear === selectedYear
//         ) {
//           divRef = dayRef;
//         } else if (
//           (currentMonth !== selectedMonth || currentYear !== selectedYear) &&
//           index === 0
//         ) {
//           divRef = dayRef;
//         }
//         return {
//           title: () => {
//             return (
//               <div
//                 ref={divRef}
//                 style={{ cursor: "pointer" }}
//               >{`${date.value} (${date.dayName})`}</div>
//             );
//           },
//           dataIndex: date.key,
//           key: date.key,
//           // height: 120,
//           width: 80,
//           render: (value, row, index) => {
//             return {
//               data: row,
//               props: {},
//               children: (
//                 <>
//                   <div style={{ textAlign: "center" }}>
//                     <Checkbox
//                       disabled={value.disabled}
//                       checked={value.available}
//                       onChange={(e) => {
//                         // console.log(e.target.checked);
//                         // console.log(value);
//                         // console.log(row);

//                         const obj = {
//                           ...(value.holidayId && { id: value.holidayId }),
//                           userId: row.userId,
//                           date: value.date,
//                           serviceCenterCode: selectedServiceCenter.code,
//                         };
//                         handleChangeCheckBox(e.target.checked, obj);
//                       }}
//                     ></Checkbox>
//                   </div>
//                 </>
//               ),
//             };
//           },
//         };
//       });
//       setMonthDatesColumns((prev) => [...prev, ...columns]);
//     }
//   }, [selectedServiceCenter, monthDates, selectedMonth, selectedYear]);

//   React.useEffect(() => {
//     if (monthDatesColumns.length && dayRef.current) {
//       dayRef.current.scrollIntoView({
//         behavior: "smooth",
//         block: "end",
//         inline: "start",
//       });
//     }
//   }, [monthDatesColumns]);

//   const handleChangeCheckBox = (newValue, requestObj) => {
//     requestObj["isDelete"] = newValue ? true : false;
//     console.log(newValue, requestObj);
//     dispatch(createDeleteHoliday(navigate, requestObj));
//     // form.resetFields();
//   };

//   return (
//     <>
//       <Card
//         title="Staff Management (Availability)"
//         style={{ borderRadius: "8px" }}
//       >
//         {profileLoading ? (
//           <PageLoader />
//         ) : profile &&
//           ![
//             rolesConstants.SUPER_ADMIN,
//             rolesConstants.ADMIN,
//             rolesConstants.RECEPTIONIST,
//           ].includes(profile.roleCode) ? (
//           <Result
//             status="403"
//             title="Unauthorized"
//             subTitle="Sorry, you are not authorized to access this page."
//           />
//         ) : (
//           <>
//             <Row justify="space-between" style={{ marginBottom: "10px" }}>
//               <Col span={20}>
//                 <Row gutter={[4]}>
//                   <Col span={6}>
//                     <DatePicker
//                       style={{ width: "100%" }}
//                       allowClear={false}
//                       picker="month"
//                       defaultValue={dayjs(dayjs(), dateMonthFormat)}
//                       format={dateMonthFormat}
//                       onChange={(date, dateString) => {
//                         setSelectedMonth(date.month() + 1);
//                         setSelectedYear(date.year());
//                       }}
//                     />
//                   </Col>
//                   <Col span={6}>
//                     {selectedServiceCenter && (
//                       <Select
//                         style={{ width: "100%" }}
//                         defaultValue={selectedServiceCenter.code}
//                         onChange={(value) => {
//                           const selected = profile.serviceCenters.find(
//                             (item) => item.code === value
//                           );
//                           setSelectedServiceCenter(selected);
//                         }}
//                         options={profile.serviceCenters.map((serviceCenter) => {
//                           return {
//                             value: serviceCenter.code,
//                             label: serviceCenter.name,
//                           };
//                         })}
//                       />
//                     )}
//                   </Col>
//                 </Row>
//               </Col>
//             </Row>
//             <Row>
//               <Col md={{ span: 24, offset: 0 }}>
//                 <Table
//                   bordered
//                   // dataSource={serviceAdvisors}
//                   // columns={usersTableColumns}
//                   columns={monthDatesColumns}
//                   dataSource={tableData}
//                   pagination={false}
//                   rowKey="user_id"
//                   scroll={{ x: "fit-content" }}
//                   // scroll={{ x: "fit-content", y: "calc(100vh - 150px)" }}
//                   loading={
//                     profileLoading ||
//                     staffHolidaysLoading ||
//                     serviceCenterStaffLoading ||
//                     masterHolidaysLoading ||
//                     serviceCenterEmployeesLeavesLoading
//                   }
//                 />
//               </Col>
//             </Row>
//           </>
//         )}
//       </Card>
//     </>
//   );
// };

// export default StaffManagement;

import React, { useEffect } from "react";
import dayjs from "dayjs";
import {
  Row,
  Col,
  Select,
  Table,
  Card,
  DatePicker,
  Checkbox,
  Result,
} from "antd";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  createDeleteHoliday,
  getStaffHolidaysByServiceCenter,
  getServiceCenterEmployeeLeaves,
  getServiceStaff,
  getMasterHolidaysByMonth,
} from "../../redux/actions";
import {
  getAllDaysInMonth,
  padTo2Digits,
} from "../../helpers/helping-functions";
import { PageLoader } from "../../components";
import { rolesConstants } from "../../constants";

const StaffManagement = () => {
  const dateMonthFormat = "YYYY-MM";
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const dayRef = React.useRef(null);

  const {
    loading: profileLoading,
    data: profile,
    selectedBrand,
  } = useSelector((state) => state.profile);
  const { loading: staffHolidaysLoading, list: staffHolidays } = useSelector(
    (state) => state.staffHolidays.byMonthAndServiceCenter
  );
  const { loading: serviceCenterStaffLoading, list: serviceCenterStaff } =
    useSelector((state) => state.serviceCenterStaff);
  const { loading: masterHolidaysLoading, list: masterHolidays } = useSelector(
    (state) => state.masterHolidays
  );
  const {
    loading: serviceCenterEmployeesLeavesLoading,
    list: serviceCenterEmployeesLeaves,
  } = useSelector((state) => state.serviceCenterEmployeesLeaves);

  const [selectedYear, setSelectedYear] = React.useState(dayjs().year());
  const [selectedMonth, setSelectedMonth] = React.useState(dayjs().month() + 1);
  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);
  const [serviceCenterEmployeeIds, setServiceCenterEmployeeIds] =
    React.useState([]);
  const [monthDates, setMonthDates] = React.useState([]);
  const [tableData, setTableData] = React.useState([]);
  const [monthDatesColumns, setMonthDatesColumns] = React.useState([]);

  React.useEffect(() => {
    if (selectedBrand && selectedBrand.serviceCenters.length) {
      setSelectedServiceCenter(selectedBrand.serviceCenters[0]);
    }
  }, [selectedBrand]);

  React.useEffect(() => {
    if (selectedServiceCenter) {
      dispatch(
        getServiceStaff(
          navigate,
          selectedServiceCenter.code,
          selectedBrand.brandCode
        )
      );
    }
  }, [dispatch, navigate, selectedServiceCenter, selectedBrand]);

  React.useEffect(() => {
    if (
      selectedMonth &&
      selectedYear &&
      selectedServiceCenter &&
      selectedBrand
    ) {
      const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
      dispatch(
        getStaffHolidaysByServiceCenter(
          navigate,
          date,
          selectedServiceCenter.code,
          selectedBrand.brandCode
        )
      );
      dispatch(
        getMasterHolidaysByMonth(navigate, selectedBrand.brandCode, date)
      );
    }
  }, [
    selectedMonth,
    selectedYear,
    selectedServiceCenter,
    selectedBrand,
    dispatch,
    navigate,
  ]);

  React.useEffect(() => {
    const employeeIds = [];
    serviceCenterStaff.forEach((item) => {
      employeeIds.push(item.employeeId);
    });
    setServiceCenterEmployeeIds(employeeIds);
  }, [serviceCenterStaff]);

  React.useEffect(() => {
    if (selectedMonth && selectedYear && serviceCenterEmployeeIds.length) {
      const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
      const obj = {
        date: date,
        employeeIds: serviceCenterEmployeeIds,
        brandCode: selectedBrand.brandCode,
      };
      dispatch(getServiceCenterEmployeeLeaves(navigate, obj));
    }
  }, [
    dispatch,
    navigate,
    serviceCenterEmployeeIds,
    selectedMonth,
    selectedYear,
    selectedBrand,
  ]);

  React.useEffect(() => {
    const allDatesInMonth = getAllDaysInMonth(selectedMonth, selectedYear);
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
    if (
      serviceCenterStaff.length &&
      monthDates.length &&
      selectedServiceCenter &&
      selectedBrand
    ) {
      const todayDate = dayjs().format("YYYY-MM-DD");
      const td = serviceCenterStaff.map((staff) => {
        let dataObject = {
          userId: staff.userId,
          employeeId: staff.employeeId,
          employeeName: staff.userName,
          roleName: staff.roleName,
          availibility: staff.toDate
            ? `${staff.fromDate} - ${staff.toDate}`
            : `${staff.fromDate} - Continue`,
        };
        for (const monthDate of monthDates) {
          const formattedDateKeyString = dayjs(monthDate.key).format(
            "YYYY-MM-DD"
          );
          const formattedDateKey = dayjs(monthDate.key);

          const isMasterHolidy = masterHolidays.find((masterHoliday) => {
            const formattedFromDate = dayjs(masterHoliday.fromDate);
            const formattedToDate = dayjs(masterHoliday.toDate);
            return (
              formattedDateKey.isSameOrAfter(formattedFromDate, "day") &&
              formattedDateKey.isSameOrBefore(formattedToDate, "day")
            );
          });

          const isHolidayExists = staffHolidays.find(
            (staffHoliday) =>
              staffHoliday.userId === staff.userId &&
              staffHoliday.serviceCenterCode === selectedServiceCenter.code &&
              staffHoliday.date === monthDate.key
          );

          const isOnLeave = serviceCenterEmployeesLeaves.find((leave) => {
            const formattedFromDate = dayjs(leave.fromDate);
            const formattedToDate = dayjs(leave.toDate);
            return (
              staff.employeeId === leave.employeeId &&
              formattedDateKey.isSameOrAfter(formattedFromDate, "day") &&
              formattedDateKey.isSameOrBefore(formattedToDate, "day")
            );
          });

          const staffAvailableFromDate = dayjs(staff.fromDate);
          const staffAvailableToDate = dayjs(staff.toDate);

          const isStaffAvailableOnDate = staff.toDate
            ? formattedDateKey.isSameOrAfter(staffAvailableFromDate, "day") &&
              formattedDateKey.isSameOrBefore(staffAvailableToDate, "day")
            : formattedDateKey.isSameOrAfter(staffAvailableFromDate, "day");

          const isSunday = monthDate.dayValue === 0;
          const dayLongName = new Date(monthDate.key).toLocaleString("en-us", {
            weekday: "long",
          });

          const isServiceCenterOffDay =
            selectedServiceCenter &&
            selectedServiceCenter.holidays &&
            selectedServiceCenter.holidays.find((holiday) => {
              return holiday.offWeekDay === dayLongName;
            });

          const isServiceCenterHoliday =
            selectedServiceCenter &&
            selectedServiceCenter.holidays &&
            selectedServiceCenter.holidays.find((holiday) => {
              const formattedItemDate = holiday.date
                ? dayjs(holiday.date).format("YYYY-MM-DD")
                : "";
              return (
                formattedItemDate &&
                formattedItemDate === formattedDateKeyString
              );
            });

          dataObject[monthDate.key] = {
            holidayId: isHolidayExists ? isHolidayExists.id : null,
            date: monthDate.key,
            day: monthDate.dayValue,
            available:
              !isHolidayExists &&
              !isOnLeave &&
              isStaffAvailableOnDate &&
              !isServiceCenterOffDay,
            disabled:
              isMasterHolidy ||
              !dayjs(todayDate).isSameOrBefore(dayjs(monthDate.key)) ||
              isServiceCenterOffDay ||
              isServiceCenterHoliday ||
              isOnLeave ||
              !isStaffAvailableOnDate,
          };
        }
        return dataObject;
      });

      setTableData(td);
    }
  }, [
    serviceCenterStaff,
    monthDates,
    staffHolidays,
    selectedServiceCenter,
    serviceCenterEmployeesLeaves,
    masterHolidays,
    selectedBrand,
  ]);

  React.useEffect(() => {
    renderColumnsCallback(selectedServiceCenter, monthDates);
  }, [selectedServiceCenter, monthDates]);

  const sorter = (a, b) =>
    isNaN(a) && isNaN(b) ? (a || "").localeCompare(b || "") : a - b;

  const renderColumnsCallback = React.useCallback(() => {
    if (selectedServiceCenter && monthDates.length) {
      setMonthDatesColumns([
        {
          title: "Employee ID",
          dataIndex: "employeeId",
          key: "employeeId",
          fixed: "left",
          width: 100,
        },
        {
          title: "Employee Name",
          dataIndex: "employeeName",
          key: "employeeName",
          fixed: "left",
          width: 150,
        },
        {
          title: "Type/Role",
          dataIndex: "roleName",
          key: "roleName",
          fixed: "left",
          width: 170,
          sorter: (a, b) => a.roleName.localeCompare(b.roleName),
          defaultSortOrder: "ascend",
        },
        {
          title: "Availibility",
          dataIndex: "availibility",
          key: "availibility",
          fixed: "left",
          width: 180,
        },
      ]);
      const columns = monthDates.map((date, index) => {
        const currentMonth = dayjs().month() + 1;
        const currentYear = dayjs().year();
        let divRef = null;
        if (
          dayjs().date() - 5 === new Date(date.key).getDate() &&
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
                          ...(value.holidayId && { id: value.holidayId }),
                          userId: row.userId,
                          date: value.date,
                          serviceCenterCode: selectedServiceCenter.code,
                          brandCode: selectedBrand?.brandCode,
                        };
                        handleChangeCheckBox(e.target.checked, obj);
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
  }, [
    selectedServiceCenter,
    monthDates,
    selectedMonth,
    selectedYear,
    selectedBrand,
  ]);

  React.useEffect(() => {
    if (monthDatesColumns.length && dayRef.current) {
      dayRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
        inline: "start",
      });
    }
  }, [monthDatesColumns]);

  const handleChangeCheckBox = (newValue, requestObj) => {
    requestObj["isDelete"] = newValue ? true : false;
    dispatch(createDeleteHoliday(navigate, requestObj));
  };

  return (
    <>
      <Card
        title="Staff Management (Availability)"
        style={{ borderRadius: "8px" }}
      >
        {profileLoading ? (
          <PageLoader />
        ) : profile &&
          ![
            rolesConstants.SUPER_ADMIN,
            rolesConstants.ADMIN,
            rolesConstants.RECEPTIONIST,
          ].includes(profile.roleCode) ? (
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
                  <Col span={6}>
                    {selectedBrand && selectedServiceCenter && (
                      <Select
                        style={{ width: "100%" }}
                        value={
                          selectedServiceCenter
                            ? selectedServiceCenter.code
                            : undefined
                        }
                        onChange={(value) => {
                          const selected = selectedBrand.serviceCenters.find(
                            (item) => item.code === value
                          );
                          setSelectedServiceCenter(selected);
                        }}
                        options={selectedBrand.serviceCenters.map(
                          (serviceCenter) => {
                            return {
                              value: serviceCenter.code,
                              label: serviceCenter.name,
                            };
                          }
                        )}
                      />
                    )}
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
                  rowKey="userId"
                  scroll={{ x: "fit-content" }}
                  loading={
                    profileLoading ||
                    staffHolidaysLoading ||
                    serviceCenterStaffLoading ||
                    masterHolidaysLoading ||
                    serviceCenterEmployeesLeavesLoading
                  }
                />
              </Col>
            </Row>
          </>
        )}
      </Card>
    </>
  );
};

export default StaffManagement;
