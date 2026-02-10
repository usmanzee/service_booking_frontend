const authState = {
  loading: false,
  success: false,
  error: false,
};

const screenLoaderState = {
  loading: false,
};

const loginState = {
  loading: false,
  success: false,
  error: false,
};

const profileState = {
  loading: false,
  data: null,
  selectedBrand: null,
};

const usersState = {
  loading: false,
  list: [],
  userDetailLoading: false,
  userDetail: null,
  addUserLoading: false,
  addUserSuccess: false,
  addUserError: false,
  updateUserLoading: false,
  updateUserSuccess: false,
  updateUserError: false,
  deleteUserLoading: false,
  deleteUserSuccess: false,
  deleteUserError: false,
};

const brandsState = {
  loading: false,
  list: [],
};

const rolesState = {
  loading: false,
  list: [],
};

const employeesState = {
  loading: false,
  list: [],
};

const bookingSourcesState = {
  loading: false,
  list: [],
};

const serviceCentersState = {
  loading: false,
  list: [],
  detailLoading: false,
  detail: null,
  updateLoading: false,
  updateSuccess: false,
  addDeleteHolidayLoading: false,
  addDeleteHolidaySuccess: false,
};

const userServiceCentersState = {
  loading: false,
  list: [],
};

const vehicleModelsState = {
  loading: false,
  list: [],
  updateLoading: false,
  updateSuccess: false,
};

const timeSlotsState = {
  loading: false,
  list: [],
};

const bookingStatusesState = {
  loading: false,
  list: [],
};

const bookingSubStatusesState = {
  loading: false,
  list: [],
  byStatus: {
    loading: false,
    statusCode: null,
    list: [],
  },
};

const availableTimeSlotsState = {
  loading: false,
  list: [],
};

const bookingTransactionsState = {
  detail: {
    loading: false,
    data: null,
  },
  byMonthAndServiceCenter: {
    loading: false,
    refreshing: false,
    list: [],
  },
  byMonth: {
    loading: false,
    list: [],
  },
  byTodayAndServiceCenter: {
    loading: false,
    list: [],
  },
  byDateAndServiceCenter: {
    loading: false,
    list: [],
  },
  searchAppointments: {
    loading: false,
    refreshing: false,
    list: [],
  },
  addLoading: false,
  addSuccess: false,
  addError: false,
  updateLoading: false,
  updateSuccess: false,
  updateError: false,
};

const serviceCenterStaffState = {
  loading: false,
  list: [],
};

const customerDetailState = {
  loading: false,
  data: null,
};

const staffHolidaysState = {
  byMonthAndServiceCenter: {
    loading: false,
    list: [],
  },
  addDeleteLoading: false,
  addDeleteSuccess: false,
};

const vehicleOperationsState = {
  loading: false,
  list: [],
};

const vehicleOperationsByMillageState = {
  loading: false,
  list: [],
};

const customerHistoryState = {
  loading: false,
  list: [],
};

const publicUserBookingState = {
  otpSentLoading: false,
  otpSentSuccess: false,
  otpVerifyLoading: false,
  otpVerifySuccess: false,
  bookingLoading: false,
  bookingSuccess: false,
  bookingErrorMessage: null,
};

const serviceCentersNextAvailableDatesState = {
  loading: false,
  list: [],
};

const customersByRegNumberState = {
  loading: false,
  list: [],
};

const customersByMobileOrVinState = {
  loading: false,
  list: [],
};

const existingBookingsState = {
  loading: false,
  list: [],
};

const masterHolidaysState = {
  loading: false,
  list: [],
};

const serviceCenterEmployeesLeavesState = {
  loading: false,
  list: [],
};

const ramdanPeriodState = {
  loading: false,
  data: null,
};

const internalNotesState = {
  loading: false,
  success: false,
  error: false,
  data: null,
};

const remarksState = {
  loading: false,
  success: false,
  error: false,
  data: null,
};

const recoveryState = {
  companies: {
    loading: false,
    list: [],
  },
  statuses: {
    loading: false,
    list: [],
  },
  requestsByBooking: {
    loading: false,
    list: [],
  },
  searchRequests: {
    loading: false,
    list: [],
  },
  createRequest: {
    loading: false,
    success: false,
    error: false,
    data: null,
  },
  updateRequest: {
    loading: false,
    success: false,
    error: false,
    data: null,
  },
};

const recoveryInvoiceState = {
  batches: {
    loading: false,
    list: [],
  },
  recoveriesForInvoicing: {
    loading: false,
    list: [],
  },
  createBatch: {
    loading: false,
    success: false,
    error: false,
    data: null,
  },
  batchDetail: {
    loading: false,
    data: null,
  },
};

const invoicePortalState = {
  validation: {
    loading: false,
    isValid: null,
    companyName: null,
    error: null,
  },
  access: {
    loading: false,
    isAuthenticated: false,
    accessCode: null,
  },
  batch: {
    loading: false,
    data: null,
  },
  upload: {
    loading: false,
    success: false,
    error: false,
  },
};

const calendarSummaryState = {
  loading: false,
  data: null,
};

const initialState = {
  auth: authState,
  screenLoader: screenLoaderState,
  login: loginState,
  profile: profileState,
  users: usersState,
  roles: rolesState,
  brands: brandsState,
  employees: employeesState,
  bookingSources: bookingSourcesState,
  serviceCenters: serviceCentersState,
  userServiceCenters: userServiceCentersState,
  vehicleModels: vehicleModelsState,
  bookingStatuses: bookingStatusesState,
  bookingSubStatuses: bookingSubStatusesState,
  timeSlots: timeSlotsState,
  availableTimeSlots: availableTimeSlotsState,
  bookingTransactions: bookingTransactionsState,
  serviceCenterStaff: serviceCenterStaffState,
  customerDetail: customerDetailState,
  staffHolidays: staffHolidaysState,
  vehicleOperations: vehicleOperationsState,
  vehicleOperationsByMillage: vehicleOperationsByMillageState,
  customerHistory: customerHistoryState,
  publicUserBooking: publicUserBookingState,
  serviceCentersNextAvailableDates: serviceCentersNextAvailableDatesState,
  customersByRegNumber: customersByRegNumberState,
  customersByMobileOrVin: customersByMobileOrVinState,
  existingBookings: existingBookingsState,
  masterHolidays: masterHolidaysState,
  serviceCenterEmployeesLeaves: serviceCenterEmployeesLeavesState,
  ramadanPeriod: ramdanPeriodState,
  internalNotes: internalNotesState,
  remarks: remarksState,
  recovery: recoveryState,
  recoveryInvoice: recoveryInvoiceState,
  invoicePortal: invoicePortalState,
  calendarSummary: calendarSummaryState,
};

export { initialState };
