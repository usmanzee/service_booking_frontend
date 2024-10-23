import React, { useEffect } from "react";
import dayjs from "dayjs";
import {
  Avatar,
  Card,
  Col,
  DatePicker,
  Row,
  Select,
  Table,
  Typography,
  theme,
} from "antd";
import {
  UAEFormatNumber,
  padTo2Digits,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";
import { CalendarOutlined, DatabaseOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import { getBookingTransactionsByMonth } from "../../redux/BookingTransactionActions";
import {
  getBookingStatusesFetch,
  getServiceCentersFetch,
  getServiceCentersNextAvailableDateFetch,
} from "../../redux/actions";
import { storageConstants } from "../../constants";
import { CustomIcon } from "../../components";

const { Title, Text } = Typography;

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const dateMonthFormat = "YYYY-MM";

  const { loading: profileLoading, data: profile } = useSelector(
    (state) => state.profile
  );

  const { loading: serviceCentersLoading, list: serviceCenters } = useSelector(
    (state) => state.serviceCenters
  );

  const { loading: nextAvailableDatesLoading, list: nextAvailableDates } =
    useSelector((state) => state.serviceCentersNextAvailableDates);
  const { byMonth: byMonthBookings } = useSelector(
    (state) => state.bookingTransactions
  );

  const { loading: bookingTransactionsLoading, list: bookingTransactions } =
    byMonthBookings;

  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);

  const [filterBookingTransactions, setFilterBookingTransactions] =
    React.useState([]);
  const [selectedYear, setSelectedYear] = React.useState(moment().year());
  const [selectedMonth, setSelectedMonth] = React.useState(
    moment().month() + 1
  );
  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);

  const [availableDatesColumns, setAvailableDatesColumns] = React.useState([]);
  const [availableDatesData, setAvailableDatesData] = React.useState([]);

  React.useEffect(() => {
    dispatch(getBookingStatusesFetch(navigate));
    dispatch(getServiceCentersFetch(navigate));
    dispatch(getServiceCentersNextAvailableDateFetch(navigate));
  }, [dispatch, navigate]);

  React.useEffect(() => {
    // const localSelectedCenterStr = localStorage.getItem(
    //   storageConstants.selectedDashboardServiceCenter
    // );
    // const localSelectedCenter = JSON.parse(localSelectedCenterStr);
    // if (localSelectedCenterStr && localSelectedCenter) {
    //   setSelectedServiceCenter(localSelectedCenter);
    // }
    if (profile && profile.serviceCenters.length) {
      // setSelectedServiceCenter(profile.serviceCenters[0]);
    }
  }, [profile]);

  React.useEffect(() => {
    if (selectedMonth && selectedYear) {
      const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
      dispatch(getBookingTransactionsByMonth(navigate, date));
    }
  }, [dispatch, navigate, selectedMonth, selectedYear]);

  // React.useEffect(() => {
  //   const intervalCall = setInterval(() => {
  //     const date = `${padTo2Digits(selectedMonth)}-${selectedYear}`;
  //     dispatch(getBookingTransactionsByMonth(navigate, date, true));
  //   }, 5000);
  //   return () => {
  //     clearInterval(intervalCall);
  //   };
  // }, [dispatch, navigate, selectedMonth, selectedYear]);

  React.useEffect(() => {
    if (bookingTransactions.length) {
      setFilterBookingTransactions(bookingTransactions);
    }
  }, [bookingTransactions]);

  React.useEffect(() => {
    if (selectedServiceCenter) {
      const filterBookings = bookingTransactions.filter(
        (item) => item.locationCode === selectedServiceCenter.code
      );
      setFilterBookingTransactions(filterBookings);
    } else {
      setFilterBookingTransactions(bookingTransactions);
    }
  }, [bookingTransactions, selectedServiceCenter]);

  React.useEffect(() => {
    if (serviceCenters.length && nextAvailableDates.length) {
      const td = serviceCenters.map((serviceCenter) => {
        const nextDate = nextAvailableDates.find(
          (item) => item.serviceCenterCode === serviceCenter.code
        );
        if (nextDate) {
        }
        return {
          [serviceCenter.code]: nextDate ? nextDate.nextAvailableDate : "N/A",
        };
      });

      let dataObject = {};
      for (const serviceCenter of serviceCenters) {
        const nextDateObj = nextAvailableDates.find(
          (item) => item.serviceCenterCode === serviceCenter.code
        );
        dataObject[serviceCenter.code] = nextDateObj
          ? nextDateObj.nextAvailableDate
          : "N/A";
      }
      setAvailableDatesData([dataObject]);
    }
  }, [serviceCenters, nextAvailableDates]);

  React.useEffect(() => {
    if (serviceCenters.length && nextAvailableDates.length) {
      const newColumns = serviceCenters.map((serviceCenter) => {
        return {
          title: serviceCenter.name,
          dataIndex: serviceCenter.code,
          key: serviceCenter.code,
        };
      });
      setAvailableDatesColumns(newColumns);
    }
  }, [serviceCenters, nextAvailableDates]);

  // const availableDatesColumns = [
  //   {
  //     title: "Booking Date",
  //     dataIndex: "serviceCenterCode",
  //     key: "serviceCenterCode",
  //   },
  // ];

  // useEffect(() => {
  //   const localSelectedCenter = localStorage.getItem(
  //     storageConstants.selectedDashboardServiceCenter
  //   );
  //   // localStorage.removeItem(storageConstants.selectedDashboardServiceCenter);
  //   console.log("localSelectedCenter: ", JSON.parse(localSelectedCenter));
  // }, []);

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      fixed: "left",
      width: 80,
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
                  backgroundColor: token.colorWarningBorder,
                  color: token.colorWarningTextActive,
                }}
              >
                CF
              </Avatar>
            )}
            {` ${value}`}
          </>
        );
      },
      sorter: (a, b) => new Date(a.bookingDate) - new Date(b.bookingDate),
      defaultSortOrder: "descend",
    },
    {
      title: "Booking Time",
      dataIndex: "slotStartTime",
      key: "slotStartTime",
      width: 80,
      render: (value) => {
        return twenty4HourTo12Hour(value);
      },
      sorter: (a, b) => a.slotStartTime.localeCompare(b.slotStartTime),
    },
    {
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
      width: 180,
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
      title: "Status",
      dataIndex: "statusName",
      key: "statusName",
      width: 180,
    },
  ];

  const cardLoader = () => {
    return (
      <Card loading={true}>
        <Card.Meta
          avatar={
            <Avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=1" />
          }
          title="Card title"
          description="This is the description"
        />
      </Card>
    );
  };
  return (
    <>
      <Row gutter={[4]} style={{ marginBottom: "8px" }}>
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
          {serviceCenters.length && (
            <Select
              allowClear={true}
              placeholder="ALL Service Centers"
              style={{ width: "100%" }}
              defaultValue={selectedServiceCenter && selectedServiceCenter.code}
              onChange={(value) => {
                console.log("value: ", value);
                if (value) {
                  const selected = serviceCenters.find(
                    (item) => item.code === value
                  );
                  setSelectedServiceCenter(selected);
                  localStorage.setItem(
                    storageConstants.selectedDashboardServiceCenter,
                    JSON.stringify(selected)
                  );
                } else {
                  setSelectedServiceCenter(null);
                  localStorage.removeItem(
                    storageConstants.selectedDashboardServiceCenter
                  );
                }
              }}
              options={serviceCenters.map((serviceCenter) => {
                return {
                  value: serviceCenter.code,
                  label: serviceCenter.name,
                };
              })}
            />
          )}
        </Col>
      </Row>

      <Row style={{ marginTop: "8px" }}>
        <Col span={24}>
          <Card
            title={
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <CalendarOutlined style={{ fontSize: "20px" }} />
                <Title
                  level={5}
                  style={{ marginTop: "8px", marginLeft: "4px" }}
                >{`Earliest Available Booking Date`}</Title>
              </div>
            }
            bordered={false}
          >
            <Table
              bordered
              rowKey="id"
              size="middle"
              columns={availableDatesColumns}
              dataSource={availableDatesData}
              loading={nextAvailableDatesLoading}
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
      <Row style={{ marginTop: "8px" }}>
        <Col span={24}>
          <Card
            bodyStyle={{
              padding: "20px 20px 0px 20px",
              // backgroundColor: token.colorBgLayout,
            }}
            title={
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <DatabaseOutlined style={{ fontSize: "20px" }} />
                <Title
                  level={5}
                  style={{ marginTop: "8px", marginLeft: "4px" }}
                >{`Total Bookings (${filterBookingTransactions.length})`}</Title>
              </div>
            }
            bordered={false}
          >
            <Row gutter={10}>
              {bookingTransactionsLoading || bookingStatusesLoading ? (
                [1, 2, 3, 4, 5, 6].map(() => {
                  return <Col span={4}>{cardLoader()}</Col>;
                })
              ) : (
                <>
                  {bookingStatuses.map((item) => {
                    const bookings = filterBookingTransactions.filter(
                      (transaction) => transaction.statusCode === item.code
                    );
                    return (
                      <Col span={4} style={{ marginBottom: "10px" }}>
                        <Card
                          title={
                            <>
                              <Text
                                strong
                                style={{
                                  fontSize: 14,
                                }}
                              >
                                {item.name}
                              </Text>
                            </>
                          }
                          bordered={false}
                        >
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "row",
                              alignItems: "center",
                            }}
                          >
                            <div
                              style={{
                                backgroundColor: `${item.hexColorCode}20`,
                                padding: "6px",
                                borderRadius: 50,
                              }}
                            >
                              <CustomIcon
                                type={item.antdLogoName}
                                style={{
                                  fontSize: 25,
                                  color: item.hexColorCode,
                                }}
                              />
                            </div>
                            <div style={{ marginLeft: "10px" }}>
                              <Text type="secondary">{item.name}</Text>
                              <Title
                                level={3}
                                style={{
                                  marginTop: "0px",
                                  marginBottom: "2px",
                                  // color: `${item.hexColorCode}`,
                                }}
                              >
                                {bookings.length}
                              </Title>
                            </div>
                          </div>
                        </Card>
                      </Col>
                    );
                  })}
                </>
              )}
            </Row>
          </Card>
        </Col>
      </Row>
      <Row style={{ marginTop: "8px" }}>
        <Col span={24}>
          <Card
            title={
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <DatabaseOutlined style={{ fontSize: "20px" }} />
                <Title
                  level={5}
                  style={{ marginTop: "8px", marginLeft: "4px" }}
                >{`Bookings List`}</Title>
              </div>
            }
            bordered={false}
          >
            <Table
              rowKey="id"
              size="middle"
              scroll={{ x: "fit-content" }}
              columns={columns}
              dataSource={filterBookingTransactions}
              loading={bookingTransactionsLoading}
              bordered
              pagination={{
                pageSize: 10,
                showSizeChanger: false,
              }}
            />
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default Dashboard;
