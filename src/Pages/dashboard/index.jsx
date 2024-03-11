import React from "react";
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
import { DatabaseOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import { getBookingTransactionsByMonth } from "../../redux/BookingTransactionActions";
import {
  getBookingStatusesFetch,
  getServiceCentersFetch,
} from "../../redux/actions";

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

  const { byMonth: byMonthBookings } = useSelector(
    (state) => state.bookingTransactions
  );

  const { loading: bookingTransactionsLoading, list: bookingTransactions } =
    byMonthBookings;

  const [filterBookingTransactions, setFilterBookingTransactions] =
    React.useState([]);
  const [selectedYear, setSelectedYear] = React.useState(moment().year());
  const [selectedMonth, setSelectedMonth] = React.useState(
    moment().month() + 1
  );
  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);

  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);

  React.useEffect(() => {
    dispatch(getBookingStatusesFetch(navigate));
    dispatch(getServiceCentersFetch(navigate));
  }, []);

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

  const columns = [
    {
      title: "Booking Date",
      dataIndex: "bookingDate",
      key: "bookingDate",
    },
    {
      title: "Booking Time",
      dataIndex: "slotStartTime",
      key: "slotStartTime",
      render: (value) => {
        return twenty4HourTo12Hour(value);
      },
    },
    {
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
    },
    {
      title: "Customer Mobile",
      dataIndex: "customerMobile",
      key: "customerMobile",
    },
    {
      title: "Customer Email",
      dataIndex: "customerEmail",
      key: "customerEmail",
    },
    {
      title: "Vehicle Reg. Number",
      dataIndex: "vehicleRegNumber",
      key: "vehicleRegNumber",
    },
    {
      title: "Vehicle Model",
      dataIndex: "vehicleModelName",
      key: "vehicleModelName",
    },
    {
      title: "Vehicle Model Year",
      dataIndex: "vehicleModelYear",
      key: "vehicleModelYear",
    },
    {
      title: "Vehicle Milage(KM)",
      dataIndex: "kmReading",
      key: "kmReading",
      render: (value) => {
        return `${UAEFormatNumber(value)} KM`;
      },
    },
    {
      title: "Booking Created At",
      dataIndex: "bookingDateTime",
      key: "bookingDateTime",
    },
    {
      title: "Booking Created By",
      dataIndex: "bookingBy",
      key: "bookingBy",
    },
    {
      title: "Status",
      dataIndex: "statusName",
      key: "statusName",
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
              placeholder="Select Service Center"
              style={{ width: "100%" }}
              // defaultValue={selectedServiceCenter.code}
              onChange={(value) => {
                if (value) {
                  const selected = serviceCenters.find(
                    (item) => item.code === value
                  );
                  setSelectedServiceCenter(selected);
                } else {
                  setSelectedServiceCenter(null);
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
      <Row>
        <Col span={24}>
          <Row gutter={8}>
            {bookingTransactionsLoading || bookingStatusesLoading ? (
              [1, 2, 3, 4, 5, 6].map(() => {
                return <Col span={4}>{cardLoader()}</Col>;
              })
            ) : (
              <>
                <Col span={4}>
                  <Card
                    title={
                      <>
                        {/* <DatabaseOutlined
                          style={{ color: token.colorPrimary }}
                        /> */}
                        <Text
                          strong
                          style={{
                            // marginLeft: "5px",
                            fontSize: 16,
                          }}
                        >
                          Total Bookings
                        </Text>
                      </>
                    }
                    bordered={false}
                  >
                    <div>
                      <Title
                        level={3}
                        style={{
                          marginTop: "0px",
                          marginBottom: "2px",
                          color: token.colorPrimary,
                        }}
                      >
                        {filterBookingTransactions.length}
                      </Title>
                      <Text type="secondary">Total Bookings</Text>
                    </div>
                  </Card>
                </Col>
                {bookingStatuses.map((item) => {
                  const bookings = filterBookingTransactions.filter(
                    (transaction) => transaction.statusId === item.id
                  );
                  return (
                    item.id !== 4 && (
                      <Col span={4}>
                        <Card
                          title={
                            <>
                              {/* <ClockCircleOutlined
                                style={{ color: token.colorWarningText }}
                              /> */}
                              <Text
                                strong
                                style={{
                                  // marginLeft: "5px",
                                  fontSize: 14,
                                }}
                              >
                                {item.name}
                              </Text>
                            </>
                          }
                          bordered={false}
                        >
                          <Title
                            level={3}
                            style={{
                              marginTop: "0px",
                              marginBottom: "2px",
                              color: token.colorWarningText,
                            }}
                          >
                            {bookings.length}
                          </Title>

                          <Text type="secondary">{item.name}</Text>
                        </Card>
                      </Col>
                    )
                  );
                })}
              </>
            )}
          </Row>
        </Col>
      </Row>
      <Row style={{ marginTop: "8px" }}>
        <Col span={24}>
          <Card
            title={
              <>
                <DatabaseOutlined /> <Text>Bookings</Text>{" "}
              </>
            }
            bordered={false}
          >
            <Table
              bordered
              rowKey="id"
              size="middle"
              columns={columns}
              dataSource={filterBookingTransactions}
              loading={bookingTransactionsLoading}
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default Dashboard;
