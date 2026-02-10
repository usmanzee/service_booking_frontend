import { combineReducers } from "redux";
import types from "./types";

import { initialState } from "./initial_state";

const authReducer = (state = initialState.auth, action) => {
  switch (action.type) {
    case types.AUTH_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.AUTH_SUCCESS:
      return {
        ...state,
        loading: false,
        success: true,
      };
    case types.AUTH_ERROR:
      return {
        ...state,
        loading: false,
        error: true,
      };
    default:
      return state;
  }
};
const screenLoaderReducer = (state = initialState.screenLoader, action) => {
  switch (action.type) {
    case types.SCREEN_LOADER_SET:
      return {
        ...state,
        loading: action.payload,
      };
    default:
      return state;
  }
};

const loginReducer = (state = initialState.login, action) => {
  switch (action.type) {
    case types.USER_LOGIN_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.USER_LOGIN_SUCCESS:
      return {
        ...state,
        loading: false,
        success: true,
      };
    case types.USER_LOGIN_ERROR:
      return {
        ...state,
        loading: false,
        error: true,
      };
    default:
      return state;
  }
};

// const logoutReducer = (state = initialState.login, action) => {
//   switch (action.type) {
//     case types.USER_LOGOUT_FETCH:
//       return {
//         ...state,
//         loading: true,
//       };
//     case types.USER_LOGOUT_SUCCESS:
//       return {
//         ...state,
//         loading: false,
//         success: false,
//       };
//     case types.USER_LOGOUT_ERROR:
//       return {
//         ...state,
//         loading: false,
//         error: true,
//       };
//     default:
//       return state;
//   }
// };

const profileReducer = (state = initialState.profile, action) => {
  switch (action.type) {
    case types.USER_PROFILE_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.USER_PROFILE_DATA:
      return {
        ...state,
        loading: false,
        data: action.payload,
      };
    case types.USER_PROFILE_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.USER_PROFILE_RESET:
      return {
        ...state,
        data: null,
      };
    case types.SET_SELECTED_BRAND:
      return {
        ...state,
        selectedBrand: action.payload,
      };
    case types.ADD_DELETE_SERVICE_CENTER_HOLIDAY_SUCCESS: {
      const { brandCode, code, holidays } = action.payload;

      const updatedBrands = state.data.brands.map((brand) =>
        brand.brandCode === brandCode
          ? {
              ...brand,
              serviceCenters: brand.serviceCenters.map((sc) =>
                sc.code === code ? { ...sc, holidays } : sc
              ),
            }
          : brand
      );

      const updatedSelectedBrand =
        state.selectedBrand?.brandCode === brandCode
          ? updatedBrands.find((b) => b.brandCode === brandCode)
          : state.selectedBrand;

      return {
        ...state,
        data: {
          ...state.data,
          brands: updatedBrands,
        },
        selectedBrand: updatedSelectedBrand,
      };
    }

    default:
      return state;
  }
};

const usersReducer = (state = initialState.users, action) => {
  switch (action.type) {
    case types.USERS_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.USERS_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.USERS_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.ADD_USER_FETCH:
      return {
        ...state,
        addUserLoading: true,
        addUserSuccess: false,
        addUserError: false,
      };
    case types.ADD_USER_SUCCESS:
      return {
        ...state,
        addUserLoading: false,
        addUserSuccess: true,
        list: [...state.list, action.payload],
      };
    case types.ADD_USER_ERROR:
      return {
        ...state,
        addUserLoading: false,
        addUserSuccess: false,
        addUserError: true,
      };
    case types.UPDATE_USER_FETCH:
      return {
        ...state,
        updateUserLoading: true,
      };
    case types.UPDATE_USER_SUCCESS:
      return {
        ...state,
        updateUserLoading: false,
        updateUserSuccess: true,
        userDetail: action.payload,
        // list: [...state.list, action.payload],
      };
    case types.UPDATE_USER_ERROR:
      return {
        ...state,
        updateUserLoading: false,
        updateUserError: false,
      };
    case types.DELETE_USER_FETCH:
      return {
        ...state,
        deleteUserLoading: true,
        deleteUserSuccess: false,
        deleteUserError: false,
      };
    case types.DELETE_USER_SUCCESS:
      return {
        ...state,
        deleteUserLoading: false,
        deleteUserSuccess: true,
        list: state.list.filter((u) => u.id !== action.payload),
      };
    case types.DELETE_USER_ERROR:
      return {
        ...state,
        deleteUserLoading: false,
        deleteUserSuccess: false,
        deleteUserError: true,
      };
    case types.USER_DETAIL_FETCH:
      return {
        ...state,
        userDetailLoading: true,
      };
    case types.USER_DETAIL_DATA:
      return {
        ...state,
        userDetailLoading: false,
        userDetail: action.payload,
      };
    case types.USER_DETAIL_ERROR:
      return {
        ...state,
        userDetailLoading: false,
      };
    default:
      return state;
  }
};

const rolesReducer = (state = initialState.roles, action) => {
  switch (action.type) {
    case types.ROLES_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.ROLES_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.ROLES_ERROR:
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

const brandsReducer = (state = initialState.brands, action) => {
  switch (action.type) {
    case types.BRANDS_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.BRANDS_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.BRANDS_ERROR:
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

const employeesReducer = (state = initialState.employees, action) => {
  switch (action.type) {
    case types.EMPLOYEES_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.EMPLOYEES_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.EMPLOYEES_ERROR:
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

const bookingSourcesReducer = (state = initialState.bookingSources, action) => {
  switch (action.type) {
    case types.BOOKING_SOURCES_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.BOOKING_SOURCES_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.BOOKING_SOURCES_ERROR:
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

const serviceCentersReducer = (state = initialState.serviceCenters, action) => {
  switch (action.type) {
    case types.SERVICE_CENTERS_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.SERVICE_CENTERS_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.SERVICE_CENTERS_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.SERVICE_CENTER_DETAIL_FETCH:
      return {
        ...state,
        detailLoading: true,
      };
    case types.SERVICE_CENTER_DETAIL_DATA:
      return {
        ...state,
        detailLoading: false,
        detail: action.payload,
      };
    case types.SERVICE_CENTER_DETAIL_ERROR:
      return {
        ...state,
        detailLoading: false,
      };
    case types.UPDATE_SERVICE_CENTER_FETCH:
      return {
        ...state,
        updateLoading: true,
      };
    case types.UPDATE_SERVICE_CENTER_SUCCESS:
      return {
        ...state,
        updateLoading: false,
        updateSuccess: true,
        list: state.list.map((item) =>
          item.code === action.payload.code ? action.payload : item
        ),
      };
    case types.UPDATE_SERVICE_CENTER_ERROR:
      return {
        ...state,
        updateLoading: false,
        updateError: false,
      };
    case types.ADD_DELETE_SERVICE_CENTER_HOLIDAY_FETCH:
      return {
        ...state,
        addDeleteHolidayLoading: true,
      };
    case types.ADD_DELETE_SERVICE_CENTER_HOLIDAY_SUCCESS: {
      const { code, holidays } = action.payload;

      return {
        ...state,
        addDeleteHolidayLoading: false,
        addDeleteHolidaySuccess: true,
        list: state.list.map((sc) =>
          sc.code === code
            ? {
                ...sc,
                holidays,
              }
            : sc
        ),
      };
    }

    case types.ADD_DELETE_SERVICE_CENTER_HOLIDAY_ERROR:
      return {
        ...state,
        addDeleteHolidayLoading: false,
        addDeleteHolidaySuccess: false,
      };
    default:
      return state;
  }
};

const userServiceCentersReducer = (
  state = initialState.userServiceCenters,
  action
) => {
  switch (action.type) {
    case types.USER_SERVICE_CENTERS_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.USER_SERVICE_CENTERS_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.USER_SERVICE_CENTERS_ERROR:
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

const vehicleModelsReducer = (state = initialState.vehicleModels, action) => {
  switch (action.type) {
    case types.VEHICLE_MODELS_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.VEHICLE_MODELS_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.VEHICLE_MODELS_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.UPDATE_VEHICLE_MODEL_FETCH:
      return {
        ...state,
        updateLoading: true,
      };
    case types.UPDATE_VEHICLE_MODEL_SUCCESS:
      return {
        ...state,
        updateLoading: false,
        updateSuccess: true,
        list: state.list.map((item) =>
          item.id === action.payload.id ? action.payload : item
        ),
      };
    case types.UPDATE_VEHICLE_MODEL_ERROR:
      return {
        ...state,
        updateLoading: false,
        updateError: false,
      };
    default:
      return state;
  }
};
const slotsReducer = (state = initialState.timeSlots, action) => {
  switch (action.type) {
    case types.SLOTS_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.SLOTS_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.SLOTS_ERROR:
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

const bookingStatusesReducer = (
  state = initialState.bookingStatuses,
  action
) => {
  switch (action.type) {
    case types.BOOKING_STATUSES_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.BOOKING_STATUSES_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.BOOKING_STATUSES_ERROR:
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

const bookingSubStatusesReducer = (
  state = initialState.bookingSubStatuses,
  action
) => {
  switch (action.type) {
    case types.BOOKING_SUB_STATUSES_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.BOOKING_SUB_STATUSES_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.BOOKING_SUB_STATUSES_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.BOOKING_SUB_STATUSES_RESET:
      return {
        ...state,
        list: [],
      };
    case types.BOOKING_SUB_STATUSES_BY_STATUS_FETCH:
      return {
        ...state,
        byStatus: {
          ...state.byStatus,
          loading: true,
        },
      };
    case types.BOOKING_SUB_STATUSES_BY_STATUS_DATA:
      return {
        ...state,
        byStatus: {
          ...state.byStatus,
          loading: false,
          statusCode: action.payload.statusCode,
          list: action.payload.list,
        },
      };
    case types.BOOKING_SUB_STATUSES_BY_STATUS_ERROR:
      return {
        ...state,
        byStatus: {
          ...state.byStatus,
          loading: false,
        },
      };
    case types.BOOKING_SUB_STATUSES_BY_STATUS_RESET:
      return {
        ...state,
        byStatus: {
          loading: false,
          statusCode: null,
          list: [],
        },
      };
    default:
      return state;
  }
};

const availableSlotsReducer = (
  state = initialState.availableTimeSlots,
  action
) => {
  switch (action.type) {
    case types.AVAILABLE_SLOTS_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.AVAILABLE_SLOTS_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.AVAILABLE_SLOTS_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.AVAILABLE_SLOTS_RESET:
      return initialState.availableTimeSlots;
    default:
      return state;
  }
};

const bookingTransactionsReducer = (
  state = initialState.bookingTransactions,
  action
) => {
  switch (action.type) {
    case types.BOOKING_TRANSACTIONS_BY_MONTH_AND_SERVICE_CENTER_FETCH:
      console.log(action.payload);
      return {
        ...state,
        byMonthAndServiceCenter: {
          ...state.byMonthAndServiceCenter,
          // loading: true,
          ...(action.payload === "REFRESH" && { refreshing: true }),
          ...(action.payload === "FETCH" && { loading: true }),
        },
      };
    case types.BOOKING_TRANSACTIONS_BY_MONTH_AND_SERVICE_CENTER_DATA:
      return {
        ...state,
        byMonthAndServiceCenter: {
          ...state.byMonthAndServiceCenter,
          loading: false,
          refreshing: false,
          list: action.payload,
        },
      };
    case types.BOOKING_TRANSACTIONS_BY_MONTH_AND_SERVICE_CENTER_ERROR:
      return {
        ...state,
        byMonthAndServiceCenter: {
          ...state.byMonthAndServiceCenter,
          loading: false,
          refreshing: false,
        },
      };

    case types.BOOKING_TRANSACTION_DETAILS_FETCH:
      return {
        ...state,
        detail: {
          ...state.detail,
          loading: true,
        },
      };
    case types.BOOKING_TRANSACTION_DETAILS_DATA:
      return {
        ...state,
        detail: {
          ...state.detail,
          loading: false,
          data: action.payload,
        },
      };
    case types.BOOKING_TRANSACTION_DETAILS_ERROR:
      return {
        ...state,
        detail: {
          ...state.detail,
          loading: false,
        },
      };

    case types.BOOKING_TRANSACTIONS_BY_MONTH_FETCH:
      return {
        ...state,
        byMonth: {
          ...state.byMonth,
          loading: true,
        },
      };
    case types.BOOKING_TRANSACTIONS_BY_MONTH_DATA:
      return {
        ...state,
        list: action.payload,
        byMonth: {
          ...state.byMonth,
          loading: false,
          list: action.payload,
        },
      };
    case types.BOOKING_TRANSACTIONS_BY_MONTH_ERROR:
      return {
        ...state,
        byMonth: {
          ...state.byMonth,
          loading: false,
        },
      };
    case types.BOOKING_TRANSACTIONS_BY_TODAY_SERVICE_CENTER_FETCH:
      return {
        ...state,
        byTodayAndServiceCenter: {
          ...state.byTodayAndServiceCenter,
          loading: true,
        },
      };
    case types.BOOKING_TRANSACTIONS_BY_TODAY_SERVICE_CENTER_DATA:
      return {
        ...state,
        byTodayAndServiceCenter: {
          ...state.byTodayAndServiceCenter,
          loading: false,
          list: action.payload,
        },
      };
    case types.BOOKING_TRANSACTIONS_BY_TODAY_SERVICE_CENTER_ERROR:
      return {
        ...state,
        byTodayAndServiceCenter: {
          ...state.byTodayAndServiceCenter,
          loading: false,
        },
      };
    case types.BOOKING_TRANSACTIONS_BY_DATE_SERVICE_CENTER_FETCH:
      return {
        ...state,
        byDateAndServiceCenter: {
          ...state.byDateAndServiceCenter,
          loading: true,
        },
      };
    case types.BOOKING_TRANSACTIONS_BY_DATE_SERVICE_CENTER_DATA:
      return {
        ...state,
        byDateAndServiceCenter: {
          ...state.byDateAndServiceCenter,
          loading: false,
          list: action.payload,
        },
      };
    case types.BOOKING_TRANSACTIONS_BY_DATE_SERVICE_CENTER_ERROR:
      return {
        ...state,
        byDateAndServiceCenter: {
          ...state.byDateAndServiceCenter,
          loading: false,
        },
      };
    case types.SEARCH_APPOINTMENTS_FETCH:
      return {
        ...state,
        searchAppointments: {
          ...state.searchAppointments,
          ...(action.payload === "REFRESH" && { refreshing: true }),
          ...(action.payload === "FETCH" && { loading: true }),
        },
      };
    case types.SEARCH_APPOINTMENTS_DATA:
      return {
        ...state,
        searchAppointments: {
          ...state.searchAppointments,
          loading: false,
          refreshing: false,
          list: action.payload,
        },
      };
    case types.SEARCH_APPOINTMENTS_ERROR:
      return {
        ...state,
        searchAppointments: {
          ...state.searchAppointments,
          loading: false,
          refreshing: false,
        },
      };
    case types.SEARCH_APPOINTMENTS_RESET:
      return {
        ...state,
        searchAppointments: {
          ...state.searchAppointments,
          list: [],
        },
      };
    case types.BOOKING_TRANSACTION_CREATE_FETCH:
      return {
        ...state,
        addLoading: true,
        addSuccess: false,
      };
    case types.BOOKING_TRANSACTION_CREATE_SUCCESS:
      return {
        ...state,
        addLoading: false,
        addSuccess: true,
        byMonthAndServiceCenter: {
          ...state.byMonthAndServiceCenter,
          list: [...state.byMonthAndServiceCenter.list, action.payload],
        },
      };
    case types.BOOKING_TRANSACTION_CREATE_ERROR:
      return {
        ...state,
        addLoading: false,
        addError: false,
      };
    case types.BOOKING_TRANSACTION_UPDATE_FETCH:
      return {
        ...state,
        updateLoading: true,
        updateSuccess: false,
      };
    case types.BOOKING_TRANSACTION_UPDATE_SUCCESS:
      let newByMonthAndServiceCenter = state.byMonthAndServiceCenter.list;
      if (action.payload.statusAffectsCapacity === false) {
        newByMonthAndServiceCenter = state.byMonthAndServiceCenter.list.filter(
          (item) => item.id !== action.payload.id
        );
      } else {
        newByMonthAndServiceCenter = state.byMonthAndServiceCenter.list.map(
          (item) => (item.id === action.payload.id ? action.payload : item)
        );
      }
      const updatedSearchAppointments = state.searchAppointments.list.map(
        (item) =>
          item.id === action.payload.id ? { ...item, ...action.payload } : item
      );
      return {
        ...state,
        updateLoading: false,
        updateSuccess: true,
        byMonthAndServiceCenter: {
          ...state.byMonthAndServiceCenter,
          list: newByMonthAndServiceCenter,
        },
        searchAppointments: {
          ...state.searchAppointments,
          list: updatedSearchAppointments,
        },
      };
    case types.BOOKING_TRANSACTION_UPDATE_ERROR:
      return {
        ...state,
        updateLoading: false,
        updateSuccess: false,
        updateError: false,
      };
    case types.UPDATE_INTERNAL_NOTES_SUCCESS:
      const updatedSearchAppointmentsWithNotes = state.searchAppointments.list.map(
        (item) =>
          item.id === action.payload.id
            ? { ...item, internalNotes: action.payload.internalNotes }
            : item
      );
      const updatedByMonthAndServiceCenterWithNotes = state.byMonthAndServiceCenter.list.map(
        (item) =>
          item.id === action.payload.id
            ? { ...item, internalNotes: action.payload.internalNotes }
            : item
      );
      const updatedByTodayAndServiceCenterWithNotes = state.byTodayAndServiceCenter.list.map(
        (item) =>
          item.id === action.payload.id
            ? { ...item, internalNotes: action.payload.internalNotes }
            : item
      );
      return {
        ...state,
        searchAppointments: {
          ...state.searchAppointments,
          list: updatedSearchAppointmentsWithNotes,
        },
        byMonthAndServiceCenter: {
          ...state.byMonthAndServiceCenter,
          list: updatedByMonthAndServiceCenterWithNotes,
        },
        byTodayAndServiceCenter: {
          ...state.byTodayAndServiceCenter,
          list: updatedByTodayAndServiceCenterWithNotes,
        },
      };
    default:
      return state;
  }
};

const serviceCenterStaffReducer = (
  state = initialState.serviceCenterStaff,
  action
) => {
  switch (action.type) {
    case types.SERVICE_CENTER_STAFF_FETCH:
      return {
        ...state,
        loading: true,
        list: [],
      };
    case types.SERVICE_CENTER_STAFF_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.SERVICE_CENTER_STAFF_ERROR:
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

const customerDetailReducer = (state = initialState.customerDetail, action) => {
  switch (action.type) {
    case types.GET_CUSTOMER_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.GET_CUSTOMER_DATA:
      return {
        ...state,
        loading: false,
        data: action.payload,
      };
    case types.GET_CUSTOMER_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.GET_CUSTOMER_RESET:
      return initialState.customerDetail;
    default:
      return state;
  }
};

const staffHolidaysReducer = (state = initialState.staffHolidays, action) => {
  switch (action.type) {
    case types.STAFF_HOLIDAYS_BY_MONTH_SERVICE_CENTER_FETCH:
      return {
        ...state,
        byMonthAndServiceCenter: {
          ...state.byMonthAndServiceCenter,
          loading: true,
        },
      };
    case types.STAFF_HOLIDAYS_BY_MONTH_SERVICE_CENTER_DATA:
      return {
        ...state,
        byMonthAndServiceCenter: {
          ...state.byMonthAndServiceCenter,
          loading: false,
          list: action.payload,
        },
      };
    case types.STAFF_HOLIDAYS_BY_MONTH_SERVICE_CENTER_ERROR:
      return {
        ...state,
        byMonthAndServiceCenter: {
          ...state.byMonthAndServiceCenter,
          loading: false,
        },
      };
    case types.STAFF_HOLIDAYS_CREATE_DELETE_FETCH:
      return {
        ...state,
        addDeleteLoading: true,
        addDeleteSuccess: false,
      };
    case types.STAFF_HOLIDAYS_CREATE_DELETE_SUCCESS:
      const isDelete = action.payload.isDelete;

      return {
        ...state,
        addDeleteLoading: false,
        addDeleteSuccess: true,
        byMonthAndServiceCenter: {
          ...state.byMonthAndServiceCenter,
          list: !isDelete
            ? [...state.byMonthAndServiceCenter.list, action.payload]
            : state.byMonthAndServiceCenter.list.filter(
                (item) => item.id !== action.payload.id
              ),
        },
      };
    case types.STAFF_HOLIDAYS_CREATE_DELETE_ERROR:
      return {
        ...state,
        addDeleteLoading: false,
        addDeleteSuccess: false,
      };
    default:
      return state;
  }
};

const vehicleOperationsReducer = (
  state = initialState.vehicleOperations,
  action
) => {
  switch (action.type) {
    case types.VEHICLE_OPERATIONS_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.VEHICLE_OPERATIONS_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.VEHICLE_OPERATIONS_ERROR:
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

const vehicleOperationsByMillageReducer = (
  state = initialState.vehicleOperationsByMillage,
  action
) => {
  switch (action.type) {
    case types.VEHICLE_OPERATIONS_BY_MILLAGE_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.VEHICLE_OPERATIONS_BY_MILLAGE_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.VEHICLE_OPERATIONS_BY_MILLAGE_ERROR:
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

const customerHistoryReducer = (
  state = initialState.customerHistory,
  action
) => {
  switch (action.type) {
    case types.CUSTOMER_HISTORY_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.CUSTOMER_HISTORY_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.CUSTOMER_HISTORY_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.CUSTOMER_HISTORY_RESET:
      return initialState.customerHistory;
    default:
      return state;
  }
};

const publicUserBookingReducer = (
  state = initialState.publicUserBooking,
  action
) => {
  switch (action.type) {
    case types.CUSTOMER_SEND_OTP_FETCH:
      return {
        ...state,
        otpSentLoading: true,
        otpSentSuccess: false,
      };
    case types.CUSTOMER_SEND_OTP_SUCCESS:
      return {
        ...state,
        otpSentLoading: false,
        otpSentSuccess: true,
      };
    case types.CUSTOMER_SEND_OTP_ERROR:
      return {
        ...state,
        otpSentLoading: false,
        otpSentSuccess: false,
      };
    case types.CUSTOMER_SEND_OTP_RESET:
      return {
        ...state,
        otpSentLoading: false,
        otpSentSuccess: false,
      };

    case types.CUSTOMER_VERIFY_OTP_FETCH:
      return {
        ...state,
        otpVerifyLoading: true,
        otpVerifySuccess: false,
      };
    case types.CUSTOMER_VERIFY_OTP_SUCCESS:
      return {
        ...state,
        otpVerifyLoading: false,
        otpVerifySuccess: true,
      };
    case types.CUSTOMER_VERIFY_OTP_ERROR:
      return {
        ...state,
        otpVerifyLoading: false,
        otpVerifySuccess: false,
      };
    case types.CUSTOMER_VERIFY_OTP_RESET:
      return {
        ...state,
        otpVerifyLoading: false,
        otpVerifySuccess: false,
      };
    case types.PUBLIC_BOOKING_CREATE_FETCH:
      return {
        ...state,
        bookingLoading: true,
        bookingSuccess: false,
        bookingErrorMessage: null,
      };
    case types.PUBLIC_BOOKING_CREATE_SUCCESS:
      return {
        ...state,
        bookingLoading: false,
        bookingSuccess: true,
        bookingErrorMessage: null,
      };
    case types.PUBLIC_BOOKING_CREATE_ERROR:
      return {
        ...state,
        bookingLoading: false,
        bookingSuccess: false,
        bookingErrorMessage: action.payload,
      };
    case types.PUBLIC_BOOKING_CREATE_RESET:
      return {
        ...state,
        bookingLoading: false,
        bookingSuccess: false,
        bookingErrorMessage: null,
      };
    default:
      return state;
  }
};

const searchAppointmentsReducer = (
  state = initialState.searchAppointments,
  action
) => {
  switch (action.type) {
    case types.SEARCH_APPOINTMENTS_FETCH:
      return {
        ...state,
        // loading: true,
        ...(action.payload === "REFRESH" && { refreshing: true }),
        ...(action.payload === "FETCH" && { loading: true }),
      };
    case types.SEARCH_APPOINTMENTS_DATA:
      return {
        ...state,
        loading: false,
        refreshing: false,
        list: action.payload,
      };
    case types.SEARCH_APPOINTMENTS_ERROR:
      return {
        ...state,
        loading: false,
        refreshing: false,
      };
    case types.SEARCH_APPOINTMENTS_RESET:
      return initialState.searchAppointments;
    default:
      return state;
  }
};

const serviceCentersNextAvailableDatesReducer = (
  state = initialState.serviceCentersNextAvailableDates,
  action
) => {
  switch (action.type) {
    case types.SERVICE_CENTERS_NEXT_AVAILABLE_DATES_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.SERVICE_CENTERS_NEXT_AVAILABLE_DATES_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.SERVICE_CENTERS_NEXT_AVAILABLE_DATES_ERROR:
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

const customersByRegNumberReducer = (
  state = initialState.customersByRegNumber,
  action
) => {
  switch (action.type) {
    case types.CUSTOMERS_BY_REG_NUMBER_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.CUSTOMERS_BY_REG_NUMBER_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.CUSTOMERS_BY_REG_NUMBER_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.CUSTOMERS_BY_REG_NUMBER_RESET:
      return initialState.customersByRegNumber;
    default:
      return state;
  }
};

const customersByMobileOrVinReducer = (
  state = initialState.customersByMobileOrVin,
  action
) => {
  switch (action.type) {
    case types.CUSTOMERS_BY_MOBILE_OR_VIN_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.CUSTOMERS_BY_MOBILE_OR_VIN_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.CUSTOMERS_BY_MOBILE_OR_VIN_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.CUSTOMERS_BY_MOBILE_OR_VIN_RESET:
      return initialState.customersByMobileOrVin;
    default:
      return state;
  }
};

const existingBookingsReducer = (
  state = initialState.existingBookings,
  action
) => {
  switch (action.type) {
    case types.EXISTING_BOOKINGS_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.EXISTING_BOOKINGS_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.EXISTING_BOOKINGS_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.EXISTING_BOOKINGS_RESET:
      return initialState.existingBookings;
    default:
      return state;
  }
};

const masterHolidaysReducer = (state = initialState.masterHolidays, action) => {
  switch (action.type) {
    case types.MASTER_HOLIDAYS_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.MASTER_HOLIDAYS_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.MASTER_HOLIDAYS_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.MASTER_HOLIDAYS_RESET:
      return initialState.masterHolidays;
    default:
      return state;
  }
};

const serviceCenterEmployeesLeavesReducer = (
  state = initialState.serviceCenterEmployeesLeaves,
  action
) => {
  switch (action.type) {
    case types.SERVICE_CENTER_EMPLOYEES_LEAVES_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.SERVICE_CENTER_EMPLOYEES_LEAVES_DATA:
      return {
        ...state,
        loading: false,
        list: action.payload,
      };
    case types.SERVICE_CENTER_EMPLOYEES_LEAVES_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.SERVICE_CENTER_EMPLOYEES_LEAVES_RESET:
      return initialState.serviceCenterEmployeesLeaves;
    default:
      return state;
  }
};

const ramadanPeriodReducer = (state = initialState.ramadanPeriod, action) => {
  switch (action.type) {
    case types.RAMADAN_PERIOD_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.RAMADAN_PERIOD_DATA:
      return {
        ...state,
        loading: false,
        data: action.payload,
      };
    case types.RAMADAN_PERIOD_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.RAMADAN_PERIOD_RESET:
      return initialState.ramadanPeriod;
    default:
      return state;
  }
};

const internalNotesReducer = (state = initialState.internalNotes, action) => {
  switch (action.type) {
    case types.UPDATE_INTERNAL_NOTES_FETCH:
      return {
        ...state,
        loading: true,
        success: false,
        error: false,
      };
    case types.UPDATE_INTERNAL_NOTES_SUCCESS:
      return {
        ...state,
        loading: false,
        success: true,
        data: action.payload,
      };
    case types.UPDATE_INTERNAL_NOTES_ERROR:
      return {
        ...state,
        loading: false,
        error: true,
      };
    case types.UPDATE_INTERNAL_NOTES_RESET:
      return initialState.internalNotes;
    default:
      return state;
  }
};

const remarksReducer = (state = initialState.remarks, action) => {
  switch (action.type) {
    case types.UPDATE_REMARKS_FETCH:
      return {
        ...state,
        loading: true,
        success: false,
        error: false,
      };
    case types.UPDATE_REMARKS_SUCCESS:
      return {
        ...state,
        loading: false,
        success: true,
        data: action.payload,
      };
    case types.UPDATE_REMARKS_ERROR:
      return {
        ...state,
        loading: false,
        error: true,
      };
    case types.UPDATE_REMARKS_RESET:
      return initialState.remarks;
    default:
      return state;
  }
};

const recoveryReducer = (state = initialState.recovery, action) => {
  switch (action.type) {
    // Companies
    case types.RECOVERY_COMPANIES_FETCH:
      return {
        ...state,
        companies: {
          ...state.companies,
          loading: true,
        },
      };
    case types.RECOVERY_COMPANIES_DATA:
      return {
        ...state,
        companies: {
          ...state.companies,
          loading: false,
          list: action.payload,
        },
      };
    case types.RECOVERY_COMPANIES_ERROR:
      return {
        ...state,
        companies: {
          ...state.companies,
          loading: false,
        },
      };

    // Statuses
    case types.RECOVERY_STATUSES_FETCH:
      return {
        ...state,
        statuses: {
          ...state.statuses,
          loading: true,
        },
      };
    case types.RECOVERY_STATUSES_DATA:
      return {
        ...state,
        statuses: {
          ...state.statuses,
          loading: false,
          list: action.payload,
        },
      };
    case types.RECOVERY_STATUSES_ERROR:
      return {
        ...state,
        statuses: {
          ...state.statuses,
          loading: false,
        },
      };

    // Requests by Booking (list)
    case types.RECOVERY_REQUESTS_BY_BOOKING_FETCH:
      return {
        ...state,
        requestsByBooking: {
          ...state.requestsByBooking,
          loading: true,
        },
      };
    case types.RECOVERY_REQUESTS_BY_BOOKING_DATA:
      return {
        ...state,
        requestsByBooking: {
          ...state.requestsByBooking,
          loading: false,
          list: action.payload,
        },
      };
    case types.RECOVERY_REQUESTS_BY_BOOKING_ERROR:
      return {
        ...state,
        requestsByBooking: {
          ...state.requestsByBooking,
          loading: false,
        },
      };
    case types.RECOVERY_REQUESTS_BY_BOOKING_RESET:
      return {
        ...state,
        requestsByBooking: initialState.recovery.requestsByBooking,
      };

    // Search Requests
    case types.SEARCH_RECOVERY_REQUESTS_FETCH:
      return {
        ...state,
        searchRequests: {
          ...state.searchRequests,
          loading: true,
        },
      };
    case types.SEARCH_RECOVERY_REQUESTS_DATA:
      return {
        ...state,
        searchRequests: {
          ...state.searchRequests,
          loading: false,
          list: action.payload,
        },
      };
    case types.SEARCH_RECOVERY_REQUESTS_ERROR:
      return {
        ...state,
        searchRequests: {
          ...state.searchRequests,
          loading: false,
        },
      };

    // Create Request
    case types.CREATE_RECOVERY_REQUEST_FETCH:
      return {
        ...state,
        createRequest: {
          ...state.createRequest,
          loading: true,
          success: false,
          error: false,
        },
      };
    case types.CREATE_RECOVERY_REQUEST_SUCCESS:
      return {
        ...state,
        createRequest: {
          ...state.createRequest,
          loading: false,
          success: true,
          data: action.payload,
        },
      };
    case types.CREATE_RECOVERY_REQUEST_ERROR:
      return {
        ...state,
        createRequest: {
          ...state.createRequest,
          loading: false,
          error: true,
        },
      };
    case types.CREATE_RECOVERY_REQUEST_RESET:
      return {
        ...state,
        createRequest: initialState.recovery.createRequest,
      };

    // Update Request
    case types.UPDATE_RECOVERY_REQUEST_FETCH:
      return {
        ...state,
        updateRequest: {
          ...state.updateRequest,
          loading: true,
          success: false,
          error: false,
        },
      };
    case types.UPDATE_RECOVERY_REQUEST_SUCCESS:
      return {
        ...state,
        updateRequest: {
          ...state.updateRequest,
          loading: false,
          success: true,
          data: action.payload,
        },
      };
    case types.UPDATE_RECOVERY_REQUEST_ERROR:
      return {
        ...state,
        updateRequest: {
          ...state.updateRequest,
          loading: false,
          error: true,
        },
      };
    case types.UPDATE_RECOVERY_REQUEST_RESET:
      return {
        ...state,
        updateRequest: initialState.recovery.updateRequest,
      };

    default:
      return state;
  }
};

const recoveryInvoiceReducer = (state = initialState.recoveryInvoice, action) => {
  switch (action.type) {
    // Batches List
    case types.RECOVERY_INVOICE_BATCHES_FETCH:
      return {
        ...state,
        batches: {
          ...state.batches,
          loading: true,
        },
      };
    case types.RECOVERY_INVOICE_BATCHES_DATA:
      return {
        ...state,
        batches: {
          ...state.batches,
          loading: false,
          list: action.payload,
        },
      };
    case types.RECOVERY_INVOICE_BATCHES_ERROR:
      return {
        ...state,
        batches: {
          ...state.batches,
          loading: false,
        },
      };

    // Recoveries for Invoicing
    case types.RECOVERIES_FOR_INVOICING_FETCH:
      return {
        ...state,
        recoveriesForInvoicing: {
          ...state.recoveriesForInvoicing,
          loading: true,
        },
      };
    case types.RECOVERIES_FOR_INVOICING_DATA:
      return {
        ...state,
        recoveriesForInvoicing: {
          ...state.recoveriesForInvoicing,
          loading: false,
          list: action.payload,
        },
      };
    case types.RECOVERIES_FOR_INVOICING_ERROR:
      return {
        ...state,
        recoveriesForInvoicing: {
          ...state.recoveriesForInvoicing,
          loading: false,
        },
      };
    case types.RECOVERIES_FOR_INVOICING_RESET:
      return {
        ...state,
        recoveriesForInvoicing: initialState.recoveryInvoice.recoveriesForInvoicing,
      };

    // Create Batch
    case types.CREATE_INVOICE_BATCH_FETCH:
      return {
        ...state,
        createBatch: {
          ...state.createBatch,
          loading: true,
          success: false,
          error: false,
        },
      };
    case types.CREATE_INVOICE_BATCH_SUCCESS:
      return {
        ...state,
        createBatch: {
          ...state.createBatch,
          loading: false,
          success: true,
          data: action.payload,
        },
      };
    case types.CREATE_INVOICE_BATCH_ERROR:
      return {
        ...state,
        createBatch: {
          ...state.createBatch,
          loading: false,
          error: true,
        },
      };
    case types.CREATE_INVOICE_BATCH_RESET:
      return {
        ...state,
        createBatch: initialState.recoveryInvoice.createBatch,
      };

    // Batch Detail
    case types.INVOICE_BATCH_DETAIL_FETCH:
      return {
        ...state,
        batchDetail: {
          ...state.batchDetail,
          loading: true,
        },
      };
    case types.INVOICE_BATCH_DETAIL_DATA:
      return {
        ...state,
        batchDetail: {
          ...state.batchDetail,
          loading: false,
          data: action.payload,
        },
      };
    case types.INVOICE_BATCH_DETAIL_ERROR:
      return {
        ...state,
        batchDetail: {
          ...state.batchDetail,
          loading: false,
        },
      };
    case types.INVOICE_BATCH_DETAIL_RESET:
      return {
        ...state,
        batchDetail: initialState.recoveryInvoice.batchDetail,
      };

    default:
      return state;
  }
};

const invoicePortalReducer = (state = initialState.invoicePortal, action) => {
  switch (action.type) {
    // Validate Token
    case types.INVOICE_PORTAL_VALIDATE_FETCH:
      return {
        ...state,
        validation: {
          ...state.validation,
          loading: true,
          isValid: null,
          error: null,
        },
      };
    case types.INVOICE_PORTAL_VALIDATE_SUCCESS:
      return {
        ...state,
        validation: {
          ...state.validation,
          loading: false,
          isValid: action.payload?.isValid,
          companyName: action.payload?.companyName,
          error: action.payload?.isValid ? null : action.payload?.reason,
        },
      };
    case types.INVOICE_PORTAL_VALIDATE_ERROR:
      return {
        ...state,
        validation: {
          ...state.validation,
          loading: false,
          isValid: false,
          error: "error",
        },
      };
    case types.INVOICE_PORTAL_VALIDATE_RESET:
      return {
        ...state,
        validation: initialState.invoicePortal.validation,
      };

    // Verify Access
    case types.INVOICE_PORTAL_VERIFY_ACCESS_FETCH:
      return {
        ...state,
        access: {
          ...state.access,
          loading: true,
        },
      };
    case types.INVOICE_PORTAL_VERIFY_ACCESS_SUCCESS:
      return {
        ...state,
        access: {
          ...state.access,
          loading: false,
          isAuthenticated: true,
          accessCode: action.payload?.accessCode,
        },
      };
    case types.INVOICE_PORTAL_VERIFY_ACCESS_ERROR:
      return {
        ...state,
        access: {
          ...state.access,
          loading: false,
          isAuthenticated: false,
        },
      };
    case types.INVOICE_PORTAL_VERIFY_ACCESS_RESET:
      return {
        ...state,
        access: initialState.invoicePortal.access,
      };

    // Batch Details
    case types.INVOICE_PORTAL_BATCH_FETCH:
      return {
        ...state,
        batch: {
          ...state.batch,
          loading: true,
        },
      };
    case types.INVOICE_PORTAL_BATCH_DATA:
      return {
        ...state,
        batch: {
          ...state.batch,
          loading: false,
          data: action.payload,
        },
      };
    case types.INVOICE_PORTAL_BATCH_ERROR:
      return {
        ...state,
        batch: {
          ...state.batch,
          loading: false,
        },
      };
    case types.INVOICE_PORTAL_BATCH_RESET:
      return {
        ...state,
        batch: initialState.invoicePortal.batch,
      };

    // Upload Invoice
    case types.INVOICE_PORTAL_UPLOAD_FETCH:
      return {
        ...state,
        upload: {
          ...state.upload,
          loading: true,
          success: false,
          error: false,
        },
      };
    case types.INVOICE_PORTAL_UPLOAD_SUCCESS:
      return {
        ...state,
        upload: {
          ...state.upload,
          loading: false,
          success: true,
        },
      };
    case types.INVOICE_PORTAL_UPLOAD_ERROR:
      return {
        ...state,
        upload: {
          ...state.upload,
          loading: false,
          error: true,
        },
      };
    case types.INVOICE_PORTAL_UPLOAD_RESET:
      return {
        ...state,
        upload: initialState.invoicePortal.upload,
      };

    default:
      return state;
  }
};

const calendarSummaryReducer = (state = initialState.calendarSummary, action) => {
  switch (action.type) {
    case types.CALENDAR_SUMMARY_FETCH:
      return {
        ...state,
        loading: true,
      };
    case types.CALENDAR_SUMMARY_DATA:
      return {
        ...state,
        loading: false,
        data: action.payload,
      };
    case types.CALENDAR_SUMMARY_ERROR:
      return {
        ...state,
        loading: false,
      };
    case types.CALENDAR_SUMMARY_RESET:
      return initialState.calendarSummary;
    default:
      return state;
  }
};

const rootReducer = combineReducers({
  auth: authReducer,
  login: loginReducer,
  profile: profileReducer,
  users: usersReducer,
  employees: employeesReducer,
  bookingSources: bookingSourcesReducer,
  roles: rolesReducer,
  brands: brandsReducer,
  userServiceCenters: userServiceCentersReducer,
  serviceCenters: serviceCentersReducer,
  vehicleModels: vehicleModelsReducer,
  timeSlots: slotsReducer,
  bookingStatuses: bookingStatusesReducer,
  bookingSubStatuses: bookingSubStatusesReducer,
  availableTimeSlots: availableSlotsReducer,
  bookingTransactions: bookingTransactionsReducer,
  screenLoader: screenLoaderReducer,
  serviceCenterStaff: serviceCenterStaffReducer,
  customerDetail: customerDetailReducer,
  staffHolidays: staffHolidaysReducer,
  vehicleOperations: vehicleOperationsReducer,
  vehicleOperationsByMillage: vehicleOperationsByMillageReducer,
  customerHistory: customerHistoryReducer,
  publicUserBooking: publicUserBookingReducer,
  // searchAppointments: searchAppointmentsReducer,
  serviceCentersNextAvailableDates: serviceCentersNextAvailableDatesReducer,
  customersByRegNumber: customersByRegNumberReducer,
  customersByMobileOrVin: customersByMobileOrVinReducer,
  existingBookings: existingBookingsReducer,
  masterHolidays: masterHolidaysReducer,
  serviceCenterEmployeesLeaves: serviceCenterEmployeesLeavesReducer,
  ramadanPeriod: ramadanPeriodReducer,
  internalNotes: internalNotesReducer,
  remarks: remarksReducer,
  recovery: recoveryReducer,
  recoveryInvoice: recoveryInvoiceReducer,
  invoicePortal: invoicePortalReducer,
  calendarSummary: calendarSummaryReducer,
});

export default rootReducer;
