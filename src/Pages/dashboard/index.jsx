import React from "react";
import dayjs from "dayjs";
import {
  Avatar,
  Card,
  Col,
  DatePicker,
  Modal,
  Row,
  Select,
  Typography,
  theme,
  Statistic,
  Badge,
  Space,
  Tooltip,
  Progress,
  Empty,
  Spin,
} from "antd";
import {
  CalendarOutlined,
  DatabaseOutlined,
  UserOutlined,
  ClockCircleOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getBookingTransactionsByMonth } from "../../redux/BookingTransactionActions";
import {
  getBookingSourceAction,
  getBookingStatusesFetch,
  getServiceCentersNextAvailableDateFetch,
  getBookingSubStatusesByStatusCodeFetch,
} from "../../redux/actions";
import {
  CustomIcon,
  AppointmentsModal,
  AdvisorBreakdownModal,
  CustomerBreakdownModal,
  ServiceHoursBreakdownModal,
} from "../../components";
import { twenty4HourTo12Hour } from "../../helpers/helping-functions";

const { Title, Text } = Typography;

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const dateMonthFormat = "YYYY-MM";
  const dateFormat = "YYYY-MM-DD";
  const today = dayjs();

  const { selectedBrand } = useSelector((state) => state.profile);
  const { loading: nextAvailableDatesLoading, list: nextAvailableDates } =
    useSelector((state) => state.serviceCentersNextAvailableDates);
  const { byMonth: byMonthBookings } = useSelector(
    (state) => state.bookingTransactions
  );
  const { loading: bookingTransactionsLoading, list: bookingTransactions } =
    byMonthBookings;
  const { loading: bookingSourcesLoading, list: bookingSources } = useSelector(
    (state) => state.bookingSources
  );
  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);
  const { byStatus: subStatusState } = useSelector(
    (state) => state.bookingSubStatuses
  );

  const [filterBookingTransactions, setFilterBookingTransactions] =
    React.useState([]);
  const [selectedMonth, setSelectedMonth] = React.useState(dayjs());
  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);

  // Drilldown modal state
  const [drilldownModalOpen, setDrilldownModalOpen] = React.useState(false);
  const [drilldownAppointments, setDrilldownAppointments] = React.useState([]);
  const [drilldownTitle, setDrilldownTitle] = React.useState("Bookings");

  // Advisor breakdown modal state
  const [advisorModalOpen, setAdvisorModalOpen] = React.useState(false);

  // Customer breakdown modal state
  const [customerModalOpen, setCustomerModalOpen] = React.useState(false);

  // Service hours breakdown modal state
  const [serviceHoursModalOpen, setServiceHoursModalOpen] = React.useState(false);

  // Sub-status breakdown modal state
  const [subStatusModalOpen, setSubStatusModalOpen] = React.useState(false);
  const [selectedStatusForSubStatus, setSelectedStatusForSubStatus] = React.useState(null);
  const [subStatusBookings, setSubStatusBookings] = React.useState([]);

  React.useEffect(() => {
    dispatch(getBookingSourceAction(navigate));
  }, [dispatch, navigate]);

  React.useEffect(() => {
    if (selectedBrand) {
      dispatch(getBookingStatusesFetch(navigate, selectedBrand.brandCode));
      dispatch(
        getServiceCentersNextAvailableDateFetch(
          navigate,
          selectedBrand.brandCode
        )
      );
      const startDate = selectedMonth.startOf("month").format(dateFormat);
      const endDate = selectedMonth.endOf("month").format(dateFormat);
      dispatch(
        getBookingTransactionsByMonth(navigate, {
          startDate,
          endDate,
          brandCode: selectedBrand.brandCode,
        })
      );
    }
  }, [dispatch, navigate, selectedBrand, selectedMonth]);

  React.useEffect(() => {
    setSelectedServiceCenter(null);
  }, [selectedBrand]);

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

  // Calculate summary metrics
  const totalBookings = filterBookingTransactions.length;

  const avgServiceHours =
    totalBookings > 0
      ? (
          filterBookingTransactions.reduce((sum, booking) => {
            const totalHours =
              (parseFloat(booking.extraServiceHours) || 0) +
              (booking.vehicleOperations?.reduce(
                (opSum, op) => opSum + (parseFloat(op.timeHours) || 0),
                0
              ) || 0);
            return sum + totalHours;
          }, 0) / totalBookings
        ).toFixed(1)
      : 0;

  const uniqueAdvisors = [
    ...new Set(
      filterBookingTransactions.map((b) => b.serviceAdvisorName).filter(Boolean)
    ),
  ].length;
  const avgBookingsPerAdvisor =
    uniqueAdvisors > 0 ? Math.round(totalBookings / uniqueAdvisors) : 0;

  const customerBookingCounts = filterBookingTransactions.reduce(
    (acc, booking) => {
      const mobile = booking.customerMobile;
      if (mobile) {
        acc[mobile] = (acc[mobile] || 0) + 1;
      }
      return acc;
    },
    {}
  );
  const uniqueCustomers = Object.keys(customerBookingCounts).length;
  const repeatCustomers = Object.values(customerBookingCounts).filter(
    (count) => count > 1
  ).length;
  const repeatCustomerRate =
    uniqueCustomers > 0
      ? ((repeatCustomers / uniqueCustomers) * 100).toFixed(1)
      : 0;

  // Drilldown handler
  const handleDrilldown = (appointments, title) => {
    setDrilldownAppointments(appointments);
    setDrilldownTitle(title);
    setDrilldownModalOpen(true);
  };

  // Sub-status drilldown handler
  const handleSubStatusDrilldown = (statusCode, statusName, bookings) => {
    setSelectedStatusForSubStatus({ code: statusCode, name: statusName });
    setSubStatusBookings(bookings);
    setSubStatusModalOpen(true);
    if (selectedBrand) {
      dispatch(getBookingSubStatusesByStatusCodeFetch(navigate, statusCode, selectedBrand.brandCode));
    }
  };

  // Chart configuration for booking status distribution
  const statusChartOptions = {
    chart: {
      type: "pie",
      height: 350,
      backgroundColor: "transparent",
    },
    title: {
      text: "Status Distribution",
      style: { fontSize: "14px", color: token.colorText },
    },
    credits: {
      enabled: false,
    },
    colors: bookingStatuses.map((status) => status.hexColorCode || "#1890ff"),
    tooltip: {
      pointFormat:
        "{series.name}: <b>{point.y}</b><br/>Percentage: {point.percentage:.1f}%",
    },
    series: [
      {
        name: "Bookings",
        data: bookingStatuses.map((status) => ({
          name: status.name,
          code: status.code,
          y: filterBookingTransactions.filter(
            (transaction) => transaction.statusCode === status.code
          ).length,
        })),
      },
    ],
    plotOptions: {
      pie: {
        allowPointSelect: true,
        cursor: "pointer",
        dataLabels: {
          enabled: true,
          format: "{point.name}: {point.y}",
          style: { color: token.colorText, fontSize: "10px" },
        },
        showInLegend: true,
        point: {
          events: {
            click: function () {
              const statusCode = this.options.code;
              const statusName = this.name;
              const filteredBookings = filterBookingTransactions.filter(
                (t) => t.statusCode === statusCode
              );
              handleSubStatusDrilldown(statusCode, statusName, filteredBookings);
            },
          },
        },
      },
    },
  };

  // Chart configuration for sub-status breakdown (bar chart)
  const subStatusChartOptions = {
    chart: {
      type: "bar",
      height: 300,
      backgroundColor: "transparent",
    },
    title: {
      text: selectedStatusForSubStatus
        ? `Sub-Status Breakdown for ${selectedStatusForSubStatus.name}`
        : "Sub-Status Breakdown",
      style: { fontSize: "14px", color: token.colorText },
    },
    credits: {
      enabled: false,
    },
    xAxis: {
      categories: subStatusState.list.map((subStatus) => subStatus.name),
      title: { text: null },
    },
    yAxis: {
      min: 0,
      title: { text: "Number of Bookings" },
    },
    tooltip: {
      pointFormat: "<b>{point.y}</b> bookings",
    },
    legend: {
      enabled: false,
    },
    series: [
      {
        name: "Bookings",
        data: subStatusState.list.map((subStatus) => ({
          y: subStatusBookings.filter(
            (b) => b.subStatusCode === subStatus.code
          ).length,
          code: subStatus.code,
          name: subStatus.name,
          color: token.colorPrimary,
        })),
      },
    ],
    plotOptions: {
      bar: {
        dataLabels: {
          enabled: true,
          style: { color: token.colorText, fontSize: "10px" },
        },
        cursor: "pointer",
        point: {
          events: {
            click: function () {
              const subStatusCode = this.options.code;
              const subStatusName = this.options.name;
              const filteredBookings = subStatusBookings.filter(
                (b) => b.subStatusCode === subStatusCode
              );
              setSubStatusModalOpen(false);
              handleDrilldown(
                filteredBookings,
                `Bookings - ${selectedStatusForSubStatus?.name} / ${subStatusName}`
              );
            },
          },
        },
      },
    },
  };

  // Chart configuration for bookings by service center
  const serviceCenterChartOptions = {
    chart: {
      type: "column",
      height: 350,
      backgroundColor: "transparent",
    },
    title: {
      text: "Service Centers",
      style: { fontSize: "14px", color: token.colorText },
    },
    credits: {
      enabled: false,
    },
    xAxis: {
      categories: selectedBrand?.serviceCenters.map((sc) => sc.name) || [],
      title: { text: "Service Centers" },
    },
    yAxis: {
      title: { text: "Bookings" },
    },
    tooltip: {
      pointFormat: "<b>{point.y}</b> bookings",
    },
    series: [
      {
        name: "Bookings",
        data:
          selectedBrand?.serviceCenters.map((sc) => ({
            y: filterBookingTransactions.filter(
              (b) => b.locationCode === sc.code
            ).length,
            code: sc.code,
            name: sc.name,
          })) || [],
        color: token.colorPrimary,
      },
    ],
    plotOptions: {
      column: {
        dataLabels: {
          enabled: true,
          style: { color: token.colorText, fontSize: "10px" },
        },
        cursor: "pointer",
        point: {
          events: {
            click: function () {
              const scCode = this.options.code;
              const scName = this.options.name;
              const filteredBookings = filterBookingTransactions.filter(
                (b) => b.locationCode === scCode
              );
              handleDrilldown(filteredBookings, `Bookings - ${scName}`);
            },
          },
        },
      },
    },
  };

  // Chart configuration for bookings by source
  const sourceChartOptions = {
    chart: {
      type: "pie",
      height: 300,
      backgroundColor: "transparent",
    },
    title: {
      text: "Booking Sources",
      style: { fontSize: "14px", color: token.colorText },
    },
    credits: {
      enabled: false,
    },
    colors: [
      "#1890ff",
      "#52c41a",
      "#faad14",
      "#a0d911",
      "#722ed1",
      "#13c2c2",
      "#eb2f96",
    ],
    tooltip: {
      pointFormat:
        "{series.name}: <b>{point.y}</b><br/>Percentage: {point.percentage:.1f}%",
    },
    series: [
      {
        name: "Bookings",
        data: bookingSources.map((source) => ({
          name: source,
          sourceCode: source,
          y: filterBookingTransactions.filter(
            (transaction) => transaction.bookingSource === source
          ).length,
        })),
      },
    ],
    plotOptions: {
      pie: {
        allowPointSelect: true,
        cursor: "pointer",
        dataLabels: {
          enabled: true,
          format: "{point.name}: {point.y}",
          style: { color: token.colorText, fontSize: "10px" },
        },
        showInLegend: true,
        point: {
          events: {
            click: function () {
              const sourceCode = this.options.sourceCode;
              const sourceName = this.name;
              const filteredBookings = filterBookingTransactions.filter(
                (t) => t.bookingSource === sourceCode
              );
              handleDrilldown(filteredBookings, `Bookings - ${sourceName}`);
            },
          },
        },
      },
    },
  };

  return (
    <div>
      <div style={{ marginBottom: "16px" }}>
        <Title level={4} style={{ margin: 0, marginBottom: "12px" }}>
          📊 Dashboard Overview
        </Title>
        <Row gutter={[8, 8]}>
          <Col xs={24} sm={12} md={6}>
            <DatePicker
              style={{ width: "100%", height: "32px" }}
              allowClear={false}
              picker="month"
              defaultValue={dayjs()}
              format={dateMonthFormat}
              onChange={(date) => setSelectedMonth(date || dayjs())}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              allowClear
              placeholder="Select Service Center"
              style={{ width: "100%", height: "32px" }}
              value={
                selectedServiceCenter ? selectedServiceCenter.code : undefined
              }
              onChange={(value) => {
                const selected = selectedBrand?.serviceCenters.find(
                  (item) => item.code === value
                );
                setSelectedServiceCenter(selected || null);
              }}
              options={selectedBrand?.serviceCenters.map((serviceCenter) => ({
                value: serviceCenter.code,
                label: serviceCenter.name,
              }))}
            />
          </Col>
        </Row>
      </div>

      {/* Summary Cards */}
      <Row gutter={[8, 8]} style={{ marginBottom: "12px" }}>
        <Col xs={24} sm={12} md={6}>
          <Card
            hoverable
            loading={bookingTransactionsLoading}
            style={{
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              textAlign: "center",
              borderRadius: "6px",
              cursor: "pointer",
            }}
            styles={{ padding: "12px 8px" }}
            onClick={() =>
              handleDrilldown(filterBookingTransactions, "Total Bookings")
            }
          >
            <Tooltip title="Click to view all bookings">
              <div
                style={{
                  backgroundColor: `${token.colorPrimary}20`,
                  padding: "8px",
                  borderRadius: "50%",
                  display: "inline-block",
                  marginBottom: "6px",
                }}
              >
                <DatabaseOutlined
                  style={{ fontSize: "24px", color: token.colorPrimary }}
                />
              </div>
              <Title
                level={4}
                style={{ marginBottom: "2px", marginTop: "2px" }}
              >
                {totalBookings}
              </Title>
              <Text strong style={{ fontSize: "16px" }}>
                Total Bookings
              </Text>
            </Tooltip>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            hoverable
            loading={bookingTransactionsLoading}
            style={{
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              textAlign: "center",
              borderRadius: "6px",
              cursor: "pointer",
            }}
            styles={{ padding: "12px 8px" }}
            onClick={() => setServiceHoursModalOpen(true)}
          >
            <Tooltip title="Click to view service hours breakdown">
              <div
                style={{
                  backgroundColor: `${token.colorInfo}20`,
                  padding: "8px",
                  borderRadius: "50%",
                  display: "inline-block",
                  marginBottom: "6px",
                }}
              >
                <ClockCircleOutlined
                  style={{ fontSize: "24px", color: token.colorInfo }}
                />
              </div>
              <Title
                level={4}
                style={{ marginBottom: "2px", marginTop: "2px" }}
              >
                {avgServiceHours}
              </Title>
              <Text strong style={{ fontSize: "16px" }}>
                Avg. Service Hours
              </Text>
            </Tooltip>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            hoverable
            loading={bookingTransactionsLoading}
            style={{
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              textAlign: "center",
              borderRadius: "6px",
              cursor: "pointer",
            }}
            styles={{ padding: "12px 8px" }}
            onClick={() => setAdvisorModalOpen(true)}
          >
            <Tooltip title={`Click to view breakdown by ${uniqueAdvisors} advisors`}>
              <div
                style={{
                  backgroundColor: `${token.colorWarning}20`,
                  padding: "8px",
                  borderRadius: "50%",
                  display: "inline-block",
                  marginBottom: "6px",
                }}
              >
                <TeamOutlined
                  style={{ fontSize: "24px", color: token.colorWarning }}
                />
              </div>
              <Title
                level={4}
                style={{ marginBottom: "2px", marginTop: "2px" }}
              >
                {avgBookingsPerAdvisor}
              </Title>
              <Text strong style={{ fontSize: "16px" }}>
                Avg. Bookings/Advisor
              </Text>
            </Tooltip>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            hoverable
            loading={bookingTransactionsLoading}
            style={{
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              textAlign: "center",
              borderRadius: "6px",
              cursor: "pointer",
            }}
            styles={{ padding: "12px 8px" }}
            onClick={() => setCustomerModalOpen(true)}
          >
            <Tooltip
              title={`Click to view ${repeatCustomers} repeat customers`}
            >
              <div
                style={{
                  backgroundColor: `${token.colorSuccess}20`,
                  padding: "8px",
                  borderRadius: "50%",
                  display: "inline-block",
                  marginBottom: "6px",
                }}
              >
                <UserOutlined
                  style={{ fontSize: "24px", color: token.colorSuccess }}
                />
              </div>
              <Title
                level={4}
                style={{ marginBottom: "2px", marginTop: "2px" }}
              >
                {repeatCustomerRate}%
              </Title>
              <Text strong style={{ fontSize: "16px" }}>
                Repeat Customer Rate
              </Text>
            </Tooltip>
          </Card>
        </Col>
      </Row>

      {/* Next Available Dates */}
      <Row gutter={[8, 8]} style={{ marginBottom: "12px" }}>
        <Col span={24}>
          <Card
            title={
              <Space>
                <CalendarOutlined
                  style={{ fontSize: "24px", color: token.colorPrimary }}
                />
                <Title level={5} style={{ margin: 0 }}>
                  Available Booking Dates
                </Title>
              </Space>
            }
            style={{
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              borderRadius: "6px",
            }}
            styles={{ body: { padding: 12 } }}
          >
            <Row gutter={[6, 6]}>
              {selectedBrand?.serviceCenters.map((serviceCenter) => {
                const nextDate = nextAvailableDates.find(
                  (item) => item.serviceCenterCode === serviceCenter.code
                );
                const isSelected =
                  selectedServiceCenter?.code === serviceCenter.code;
                const dateColor =
                  nextDate &&
                  dayjs(nextDate.nextAvailableDate).isBefore(today, "day")
                    ? token.colorError
                    : token.colorSuccess;
                return (
                  <Col xs={24} sm={12} md={8} key={serviceCenter.code}>
                    <Card
                      size="small"
                      hoverable
                      title={serviceCenter.name}
                      loading={nextAvailableDatesLoading}
                      onClick={() => {
                        setSelectedServiceCenter(
                          selectedServiceCenter &&
                            selectedServiceCenter.code === serviceCenter.code
                            ? null
                            : serviceCenter
                        );
                      }}
                      style={{
                        cursor: "pointer",
                        background: isSelected
                          ? token.colorPrimaryBg
                          : undefined,
                        border: isSelected
                          ? `1px solid ${token.colorPrimary}`
                          : undefined,
                        borderRadius: "4px",
                      }}
                      styles={{ padding: "6px" }}
                    >
                      <Text
                        strong
                        style={{ color: dateColor, fontSize: "12px" }}
                      >
                        {nextDate
                          ? dayjs(nextDate.nextAvailableDate).format(
                              "ddd, DD MMM YYYY"
                            )
                          : "N/A"}
                      </Text>
                    </Card>
                  </Col>
                );
              })}
            </Row>
          </Card>
        </Col>
      </Row>

      <Row gutter={[8, 8]} style={{ marginBottom: "12px" }}>
        <Col xs={24} md={12}>
          <Card
            title="📊 Status Distribution"
            style={{
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              borderRadius: "6px",
            }}
            styles={{ body: { padding: 12 } }}
          >
            <HighchartsReact
              highcharts={Highcharts}
              options={statusChartOptions}
              containerProps={{ style: { height: "400px" } }}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card
            title="📱 Booking Sources"
            style={{
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              borderRadius: "6px",
            }}
            styles={{ body: { padding: 12 } }}
            loading={bookingSourcesLoading}
          >
            <HighchartsReact
              highcharts={Highcharts}
              options={sourceChartOptions}
              containerProps={{ style: { height: "400px" } }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[8, 8]} style={{ marginBottom: "12px" }}>
        <Col xs={24}>
          <Card
            title="🏢 Service Centers"
            style={{
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              borderRadius: "6px",
            }}
            styles={{ body: { padding: 12 } }}
          >
            <HighchartsReact
              highcharts={Highcharts}
              options={serviceCenterChartOptions}
              containerProps={{ style: { height: "400px" } }}
            />
          </Card>
        </Col>
      </Row>

      {/* Drilldown Modal */}
      <AppointmentsModal
        open={drilldownModalOpen}
        onOk={() => setDrilldownModalOpen(false)}
        onCancel={() => setDrilldownModalOpen(false)}
        appointments={drilldownAppointments}
        bookingStatuses={bookingStatuses}
        themeToken={token}
        readOnly={true}
        title={drilldownTitle}
      />

      {/* Advisor Breakdown Modal */}
      <AdvisorBreakdownModal
        open={advisorModalOpen}
        onOk={() => setAdvisorModalOpen(false)}
        onCancel={() => setAdvisorModalOpen(false)}
        bookings={filterBookingTransactions}
        title={`Bookings by Service Advisor (Avg: ${avgBookingsPerAdvisor}/advisor)`}
        themeToken={token}
      />

      {/* Customer Breakdown Modal */}
      <CustomerBreakdownModal
        open={customerModalOpen}
        onOk={() => setCustomerModalOpen(false)}
        onCancel={() => setCustomerModalOpen(false)}
        bookings={filterBookingTransactions}
        title={`Repeat Customers (${repeatCustomerRate}% - ${repeatCustomers} of ${uniqueCustomers})`}
        themeToken={token}
        showOnlyRepeat={true}
      />

      {/* Service Hours Breakdown Modal */}
      <ServiceHoursBreakdownModal
        open={serviceHoursModalOpen}
        onOk={() => setServiceHoursModalOpen(false)}
        onCancel={() => setServiceHoursModalOpen(false)}
        bookings={filterBookingTransactions}
        avgServiceHours={avgServiceHours}
        title={`Service Hours Breakdown (Avg: ${avgServiceHours} hrs)`}
        themeToken={token}
      />

      {/* Sub-Status Breakdown Modal */}
      <Modal
        title={`Sub-Status Breakdown - ${selectedStatusForSubStatus?.name || ""}`}
        open={subStatusModalOpen}
        onOk={() => {
          setSubStatusModalOpen(false);
          setSelectedStatusForSubStatus(null);
          setSubStatusBookings([]);
        }}
        onCancel={() => {
          setSubStatusModalOpen(false);
          setSelectedStatusForSubStatus(null);
          setSubStatusBookings([]);
        }}
        width={700}
        footer={null}
      >
        {subStatusState.loading ? (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <Spin size="large" />
          </div>
        ) : subStatusState.list.length > 0 ? (
          <HighchartsReact
            highcharts={Highcharts}
            options={subStatusChartOptions}
          />
        ) : (
          <Empty
            description={`No sub-statuses defined for ${selectedStatusForSubStatus?.name || "this status"}`}
            style={{ padding: "40px" }}
          />
        )}
        <div style={{ marginTop: "16px", textAlign: "center" }}>
          <Text type="secondary">
            Total: {subStatusBookings.length} bookings | Click on a bar to view details
          </Text>
        </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
