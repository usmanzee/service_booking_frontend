import * as React from "react";
import dayjs from "dayjs";
import {
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  Modal,
  Popover,
  Result,
  Row,
  Select,
  Spin,
  Table,
  Typography,
  theme,
} from "antd";
import { FileSyncOutlined, PlusOutlined } from "@ant-design/icons";
import {
  convertFloatToHoursMinutes,
  twenty4HourTo12Hour,
} from "../../helpers/helping-functions";
import {
  AddBookingModal,
  AppointmentsModal,
  AppointmentsSearchModal,
  PageLoader,
} from "../../components";
import { useDispatch, useSelector } from "react-redux";
import {
  getSlotsFetch,
  getBookingTransactionsByMonthAndServiceCenter,
  getServiceStaff,
  getBookingStatusesFetch,
  getVehicleOprationsAction,
  getCalendarSummary,
} from "../../redux/actions";
import { useNavigate } from "react-router-dom";
import {
  bookingStatusConstants,
  rolesConstants,
  storageConstants,
} from "../../constants";

const { Title, Text } = Typography;

const Bookings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const dayRef = React.useRef(null);
  const dateMonthFormat = "YYYY-MM";
  const dateFormat = "YYYY-MM-DD";

  const {
    loading: profileLoading,
    data: profile,
    selectedBrand,
  } = useSelector((state) => state.profile);
  const { loading: bookingStatusesLoading, list: bookingStatuses } =
    useSelector((state) => state.bookingStatuses);
  const {
    updateLoading: updateBookingLoading,
    updateSuccess: updateBookingSuccess,
    byMonthAndServiceCenter: byMonthAndServiceCenterBookings,
  } = useSelector((state) => state.bookingTransactions);
  const {
    loading: bookingTransactionsLoading,
    refreshing: bookingTransactionsRefreshing,
    list: bookingTransactions,
  } = byMonthAndServiceCenterBookings;
  const { list: serviceCenterStaff } = useSelector(
    (state) => state.serviceCenterStaff
  );
  const { loading: calendarSummaryLoading, data: calendarSummary } =
    useSelector((state) => state.calendarSummary);

  const [selectedYear, setSelectedYear] = React.useState(dayjs().year());
  const [selectedMonth, setSelectedMonth] = React.useState(dayjs().month() + 1);
  const [selectedServiceCenter, setSelectedServiceCenter] =
    React.useState(null);
  const [monthFormatedDates, setMonthFormatedDates] = React.useState([]);
  const [tableColumns, setTableColumns] = React.useState([]);
  const [tableData, setTableData] = React.useState([]);
  const [appointmentsModalOpen, setAppointmentsModalOpen] =
    React.useState(false);
  const [selectedDateSlotAppointments, setSelectedDateSlotAppointments] =
    React.useState([]);
  const [searchModalOpen, setSearchModalOpen] = React.useState(false);
  const [slotAvailableAdvisors, setSlotAvailableAdvisors] = React.useState([]);
  const [availableAdvisorsModalOpen, setAvailableAdvisorsModalOpen] =
    React.useState(false);
  const [autoRefresh, setAutoRefresh] = React.useState(false);
  const [addBookingModalOpen, setAddBookingModalOpen] = React.useState(false);
  const [addBookingModalParams, setAddBookingModalParams] = React.useState({
    initialDate: null,
    initialSlotCode: null,
    initialServiceCenterCode: null,
  });

  // Memoize table loading to prevent re-renders when modal opens
  const tableLoading = React.useMemo(
    () => ({
      indicator: (
        <div>
          <Spin />
        </div>
      ),
      spinning: profileLoading || calendarSummaryLoading,
    }),
    [profileLoading, calendarSummaryLoading]
  );

  const tableScroll = React.useMemo(() => ({ x: "fit-content" }), []);

  // Dynamically generate excludeStatusCodes based on affectsCapacity
  const excludeStatusCodes = React.useMemo(() => {
    return bookingStatuses
      .filter((status) => status.affectsCapacity === false)
      .map((status) => status.code)
      .join(", ");
  }, [bookingStatuses]);

  React.useEffect(() => {
    if (selectedBrand) {
      dispatch(getBookingStatusesFetch(navigate, selectedBrand?.brandCode));
      dispatch(getVehicleOprationsAction(navigate, selectedBrand?.brandCode));
    }
  }, [dispatch, navigate, selectedBrand]);

  React.useEffect(() => {
    if (selectedBrand && selectedServiceCenter) {
      dispatch(
        getSlotsFetch(
          navigate,
          selectedBrand?.brandCode,
          selectedServiceCenter.code
        )
      );
    }
  }, [dispatch, navigate, selectedBrand, selectedServiceCenter]);

  React.useEffect(() => {
    if (selectedBrand && selectedBrand.serviceCenters.length) {
      setSelectedServiceCenter(selectedBrand.serviceCenters[0]);
    }
  }, [selectedBrand]);

  React.useEffect(() => {
    if (selectedServiceCenter && selectedBrand) {
      dispatch(
        getServiceStaff(
          navigate,
          selectedServiceCenter.code,
          selectedBrand?.brandCode
        )
      );
    }
  }, [dispatch, navigate, selectedServiceCenter, selectedBrand]);

  // Fetch calendar summary and booking transactions when month/year/service center changes
  React.useEffect(() => {
    if (
      selectedMonth &&
      selectedYear &&
      selectedServiceCenter &&
      selectedBrand &&
      bookingStatuses.length > 0
    ) {
      const startDate = dayjs()
        .year(selectedYear)
        .month(selectedMonth - 1)
        .startOf("month")
        .format(dateFormat);
      const endDate = dayjs()
        .year(selectedYear)
        .month(selectedMonth - 1)
        .endOf("month")
        .format(dateFormat);
      dispatch(
        getCalendarSummary(navigate, {
          serviceCenterCode: selectedServiceCenter.code,
          month: selectedMonth,
          year: selectedYear,
          brandCode: selectedBrand?.brandCode,
          excludeStatusCodes,
        })
      );
      dispatch(
        getBookingTransactionsByMonthAndServiceCenter(navigate, {
          startDate,
          endDate,
          serviceCenterCode: selectedServiceCenter.code,
          isRefresh: false,
          brandCode: selectedBrand?.brandCode,
          excludeStatusCodes,
        })
      );
    }
  }, [
    dispatch,
    navigate,
    selectedMonth,
    selectedYear,
    selectedServiceCenter,
    selectedBrand,
    bookingStatuses,
    excludeStatusCodes,
  ]);

  // Map calendar summary to monthFormatedDates (replaces heavy client-side computation)
  React.useEffect(() => {
    if (!calendarSummary || !calendarSummary.dates) return;

    if (!calendarSummary.dates.length) {
      // Clear stale data when API returns empty
      setMonthFormatedDates([]);
      setTableData([]);
      setTableColumns([]);
      return;
    }

    const formatedDatesInMonth = calendarSummary.dates.map((dateSummary) => {
      const dateObj = new Date(dateSummary.date + "T00:00:00");
      const dateValue = dateObj.toLocaleDateString([], {
        month: "short",
        day: "numeric",
      });
      const dayValue = dateObj.getDay();
      const dayName = dateObj.toLocaleDateString("en-us", {
        weekday: "short",
      });

      return {
        key: dateSummary.date,
        value: dateValue,
        dayValue,
        dayName,
        transactionsCount: dateSummary.transactionsCount,
        carryForwardTransactionsCount: dateSummary.carryForwardCount,
        availableAdvisorsCount: dateSummary.availableAdvisorsCount,
        totalAvailableHours: dateSummary.totalAvailableHours,
        remainingHours: dateSummary.remainingHours,
        bookedHours: dateSummary.bookedHours,
        isDayInitialHoursPassed: dateSummary.isDayInitialHoursPassed,
        isAvailable: dateSummary.isAvailable,
        disabled: dateSummary.disabled,
        slots: dateSummary.slots,
      };
    });
    setMonthFormatedDates(formatedDatesInMonth);
  }, [calendarSummary]);

  React.useEffect(() => {
    if (selectedMonth && selectedYear && monthFormatedDates.length) {
      renderColumnsCallback(selectedMonth, selectedYear, monthFormatedDates);
    }
  }, [selectedMonth, selectedYear, monthFormatedDates]);

  // Build table data from pre-computed calendar summary slots
  React.useEffect(() => {
    if (
      monthFormatedDates.length &&
      monthFormatedDates[0].slots &&
      monthFormatedDates[0].slots.length
    ) {
      const slots = monthFormatedDates[0].slots;
      const td = slots.map((slot) => {
        let dataObject = {
          time: slot.startTime,
        };
        for (const monthDate of monthFormatedDates) {
          const slotData = monthDate.slots.find(
            (s) => s.slotCode === slot.slotCode
          );
          if (slotData) {
            dataObject[monthDate.key] = {
              date: monthDate.key,
              slot: {
                code: slotData.slotCode,
                startTime: slotData.startTime,
                endTime: slotData.endTime,
              },
              day: monthDate.dayValue,
              disabled: slotData.disabled,
              transactionsCount: slotData.transactionsCount,
              carryForwardTransactionsCount: slotData.carryForwardCount,
              availableAdvisorsCount: slotData.availableAdvisorsCount,
              availableSlots: slotData.availableSlots,
              isAvailable: slotData.isAvailable,
              isDayInitialHoursPassed: slotData.isDayInitialHoursPassed,
            };
          }
        }
        return dataObject;
      });

      setTableData(td);
    }
  }, [monthFormatedDates]);

  const renderColumnsCallback = React.useCallback(() => {
    if (selectedMonth && selectedYear && monthFormatedDates.length) {
      const columns = monthFormatedDates.map((date, index) => {
        const currentMonth = dayjs().month() + 1;
        const currentYear = dayjs().year();
        let divRef = null;
        if (
          dayjs().date() - 2 === new Date(date.key).getDate() &&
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
              <div ref={divRef} style={{ cursor: "pointer" }}>
                <Popover
                  overlayStyle={{ whiteSpace: "pre-line" }}
                  placement="top"
                  title="Day Details"
                  content={
                    <>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        {!date.disabled && (
                          <>
                            <Text>
                              Remaining Hours:{" "}
                              {`${convertFloatToHoursMinutes(
                                date.remainingHours
                              )}`}
                            </Text>
                            <Text>
                              Booked Hours:{" "}
                              {`${convertFloatToHoursMinutes(
                                date.bookedHours
                              )}`}
                            </Text>
                          </>
                        )}
                      </div>
                    </>
                  }
                >
                  <Text>{`${date.value} (${date.dayName}) `}</Text>
                  <br />
                  <Text
                    style={{
                      color:
                        date.remainingHours < 0
                          ? token.colorError
                          : token.colorTextBase,
                    }}
                  >
                    {`Remaining: ${
                      date.disabled
                        ? 0
                        : convertFloatToHoursMinutes(date.remainingHours)
                    }`}
                  </Text>
                  <br />
                  <Text>{`Booked: ${date.transactionsCount}`}</Text>
                  <br />
                  <Text>{`Carry Forward: ${date.carryForwardTransactionsCount}`}</Text>
                </Popover>
              </div>
            );
          },
          dataIndex: date.key,
          key: date.key,
          width: 130,
          render: (value, row, index) => {
            const slotPopoverContent = (
              <div style={{ display: "flex", flexDirection: "column" }}>
                <Text>Date: {`${date.value}, ${selectedYear}`}</Text>
                <Text>Time: {twenty4HourTo12Hour(row.time)}</Text>
                <Text>Booked: {value.transactionsCount}</Text>
                <Text>Available: {value.availableSlots}</Text>
                {value.carryForwardTransactionsCount ? (
                  <Text>
                    Carry Forward: {value.carryForwardTransactionsCount}
                  </Text>
                ) : (
                  ""
                )}
                <Text
                  style={{
                    textDecoration: "underline",
                    cursor: "pointer",
                    color: token.colorPrimary,
                  }}
                  onClick={() => {
                    const advisors = serviceCenterStaff.filter(
                      (s) => s.roleCode === rolesConstants.SERVICE_ADVISOR
                    );
                    const slotBookedAdvisorIds = bookingTransactions
                      .filter(
                        (t) =>
                          t.bookingDate === date.key &&
                          t.slotCode === value.slot.code
                      )
                      .map((t) => Number(t.serviceAdvisorId));
                    const available = advisors.filter(
                      (a) => !slotBookedAdvisorIds.includes(a.userId)
                    );
                    setSlotAvailableAdvisors(available);
                    setAvailableAdvisorsModalOpen(true);
                  }}
                >
                  Available Advisors: {value.availableAdvisorsCount}
                </Text>
              </div>
            );

            let backgroundColor = token.colorSuccessBgHover;
            if (value.disabled) {
              backgroundColor = token.colorBgContainerDisabled;
            } else {
              if (!value.isAvailable) {
                backgroundColor = token.colorErrorBgHover;
              } else {
                if (value.isDayInitialHoursPassed) {
                  backgroundColor = token.colorWarningBgHover;
                } else {
                  backgroundColor = token.colorSuccessBgHover;
                }
              }
            }

            return {
              data: row,
              props: {
                style: {
                  background: backgroundColor,
                  cursor: "pointer",
                  alignItems: "center",
                  border: `1px dotted ${token.colorBorder}`,
                },
              },
              children: (
                <Popover
                  overlayStyle={{ whiteSpace: "pre-line" }}
                  placement="top"
                  title="Slot Details"
                  content={slotPopoverContent}
                >
                  <>
                    <div
                      style={{ textAlign: "center" }}
                      onClick={() => {
                        const clickedDate = date.key;
                        const slotCode = value.slot.code;
                        handleAppointmentsViewClick(clickedDate, slotCode);
                      }}
                    >
                      <Badge
                        size="default"
                        count={value.transactionsCount}
                      ></Badge>
                      <Badge
                        size="default"
                        count={value.carryForwardTransactionsCount}
                        style={{
                          backgroundColor: token.colorWarning,
                        }}
                      ></Badge>
                    </div>
                    {!value.disabled && value.isAvailable && (
                      <PlusOutlined
                        style={{
                          fontSize: "12px",
                          color: token.colorIcon,
                          position: "absolute",
                          bottom: 0,
                          right: 0,
                          padding: "8px",
                          cursor:
                            !value.disabled && value.isAvailable
                              ? "pointer"
                              : "not-allowed",
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenAddBookingModal(date.key, value.slot.code);
                        }}
                      />
                    )}
                  </>
                </Popover>
              ),
            };
          },
        };
      });
      const slotColumn = {
        title: "Slot",
        dataIndex: "time",
        width: 120,
        key: "time",
        fixed: true,
        render: (value, row, index) => {
          return twenty4HourTo12Hour(value);
        },
      };
      setTableColumns([slotColumn, ...columns]);
    }
  }, [
    selectedMonth,
    selectedYear,
    monthFormatedDates,
    selectedServiceCenter,
    token,
    serviceCenterStaff,
    bookingTransactions,
  ]);

  React.useEffect(() => {
    if (
      tableColumns.length &&
      tableData.length &&
      dayRef.current &&
      !autoRefresh
    ) {
      dayRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
        inline: "start",
      });
    }
  }, [tableColumns, tableData, autoRefresh]);

  const handleAppointmentsViewClick = (date, slotCode) => {
    var now = new Date().getTime();
    const appointments = bookingTransactions
      .filter(
        (bookingTransaction) =>
          bookingTransaction.bookingDate === date &&
          bookingTransaction.slotCode === slotCode
      )
      .map((item) => {
        return {
          ...item,
          uuid: now,
        };
      });
    setSelectedDateSlotAppointments(appointments);
    setAppointmentsModalOpen(true);
  };

  const handleAppointmentsModalOk = () => {
    setAppointmentsModalOpen(false);
  };

  const handleAppointmentsCancel = () => {
    setAppointmentsModalOpen(false);
  };

  const showSearchModal = () => {
    setSearchModalOpen(true);
  };

  const handleSearchModalOk = () => {
    setSearchModalOpen(false);
  };

  const handleSearchCancel = () => {
    setSearchModalOpen(false);
  };

  const handleOpenAddBookingModal = (date = null, slotCode = null) => {
    setAddBookingModalParams({
      initialDate: date,
      initialSlotCode: slotCode,
      initialServiceCenterCode: selectedServiceCenter?.code || null,
    });
    setAddBookingModalOpen(true);
  };

  const handleCloseAddBookingModal = () => {
    setAddBookingModalOpen(false);
    setAddBookingModalParams({
      initialDate: null,
      initialSlotCode: null,
      initialServiceCenterCode: null,
    });
  };

  const handleRefreshData = (isRefresh = false) => {
    if (
      selectedMonth &&
      selectedYear &&
      selectedServiceCenter &&
      selectedBrand
    ) {
      if (isRefresh) setAutoRefresh(true);
      const startDate = dayjs()
        .year(selectedYear)
        .month(selectedMonth - 1)
        .startOf("month")
        .format(dateFormat);
      const endDate = dayjs()
        .year(selectedYear)
        .month(selectedMonth - 1)
        .endOf("month")
        .format(dateFormat);
      dispatch(
        getCalendarSummary(navigate, {
          serviceCenterCode: selectedServiceCenter.code,
          month: selectedMonth,
          year: selectedYear,
          brandCode: selectedBrand?.brandCode,
          excludeStatusCodes,
        })
      );
      dispatch(
        getBookingTransactionsByMonthAndServiceCenter(navigate, {
          startDate,
          endDate,
          serviceCenterCode: selectedServiceCenter.code,
          isRefresh: true,
          brandCode: selectedBrand?.brandCode,
          excludeStatusCodes,
        })
      );
    }
  };

  const handleBookingSuccess = () => {
    handleRefreshData(true);
  };

  const slotAvailableAdvisorsColumns = [
    {
      title: "ID",
      dataIndex: "userId",
      key: "userId",
    },
    {
      title: "Advisor Name",
      dataIndex: "userName",
      key: "userName",
    },
  ];

  return (
    <>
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
        <Row>
          <Col span={24}>
            <Card
              title={
                <Row
                  justify="space-between"
                  style={{
                    alignItems: "center",
                  }}
                >
                  <Col>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                      }}
                    >
                      <Title level={3} style={{ marginTop: "0.5em" }}>
                        Bookings
                      </Title>
                      {!calendarSummaryLoading && (
                        <Button
                          loading={bookingTransactionsRefreshing}
                          size="small"
                          icon={<FileSyncOutlined />}
                          style={{ marginLeft: "8px", marginTop: "8px" }}
                          onClick={() => handleRefreshData(true)}
                        >
                          {bookingTransactionsRefreshing
                            ? "Refreshing Appointments"
                            : "Refresh Appointments"}
                        </Button>
                      )}
                    </div>
                  </Col>
                  <Col>
                    <Button
                      type="dashed"
                      onClick={() => {
                        showSearchModal();
                      }}
                    >
                      Search Bookings
                    </Button>
                  </Col>
                </Row>
              }
              style={{ borderRadius: "8px" }}
            >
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
                            localStorage.setItem(
                              storageConstants.selectedBookingServiceCenter,
                              JSON.stringify(selected)
                            );
                          }}
                          options={selectedBrand.serviceCenters.map(
                            (serviceCenter) => ({
                              value: serviceCenter.code,
                              label: serviceCenter.name,
                            })
                          )}
                          placeholder="Select Service Center"
                        />
                      )}
                    </Col>
                  </Row>
                </Col>
                <Col
                  span={4}
                  style={{ display: "flex", justifyContent: "flex-end" }}
                >
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => handleOpenAddBookingModal()}
                  >
                    Add Booking
                  </Button>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <Table
                    columns={tableColumns}
                    dataSource={tableData}
                    bordered
                    rowKey="id"
                    size="middle"
                    virtual
                    scroll={tableScroll}
                    loading={tableLoading}
                    pagination={false}
                  />
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      )}
      <AppointmentsModal
        open={appointmentsModalOpen}
        onOk={handleAppointmentsModalOk}
        onCancel={handleAppointmentsCancel}
        appointments={selectedDateSlotAppointments}
        setAppointments={setSelectedDateSlotAppointments}
        bookingStatusesLoading={bookingStatusesLoading}
        bookingStatuses={bookingStatuses}
        updateBookingLoading={updateBookingLoading}
        updateBookingSuccess={updateBookingSuccess}
        themeToken={token}
        bookingStatusConstants={bookingStatusConstants}
        selectedBrand={selectedBrand}
      />
      <AppointmentsSearchModal
        open={searchModalOpen}
        onOk={handleSearchModalOk}
        onCancel={handleSearchCancel}
        profile={profile}
        selectedBrand={selectedBrand}
      />
      <Modal
        title="Slot Available Advisors"
        open={availableAdvisorsModalOpen}
        onOk={() => setAvailableAdvisorsModalOpen(false)}
        onCancel={() => setAvailableAdvisorsModalOpen(false)}
        footer={null}
        width={600}
      >
        <Table
          size="small"
          dataSource={slotAvailableAdvisors}
          columns={slotAvailableAdvisorsColumns}
          pagination={false}
        />
      </Modal>
      <AddBookingModal
        open={addBookingModalOpen}
        onClose={handleCloseAddBookingModal}
        initialDate={addBookingModalParams.initialDate}
        initialSlotCode={addBookingModalParams.initialSlotCode}
        initialServiceCenterCode={addBookingModalParams.initialServiceCenterCode}
        onBookingSuccess={handleBookingSuccess}
      />
    </>
  );
};

export default Bookings;
