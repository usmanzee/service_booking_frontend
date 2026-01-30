import types from "./types";
import axios from "axios";
import { API } from "../api";
import {
  getToken,
  setToken,
  removeToken,
  setAuthToken,
  removeAuthToken,
  getAuthToken,
} from "../utils/common";
import { message } from "antd";

/**
 * Other Actions
 */

export * from "./AuthActions.js";
export * from "./UserActions.js";
export * from "./BookingTransactionActions";
export * from "./CustomerActions";
export * from "./StaffHolidayActions";

export const handleError = (error, navigate, dispatch) => {
  if (error.code === 401) {
    removeToken();
    removeAuthToken();
    navigate("/unauthorized");
    // navigate("/login");
  }
  message.error(error.message ? error.message : "Something went wrong.");
};

export const setScreenLoader = (status) => async (dispatch) => {
  try {
    dispatch({
      type: types.SCREEN_LOADER_SET,
      payload: status,
    });
  } catch (error) {
    dispatch({
      type: types.SCREEN_LOADER_SET,
      payload: false,
    });
  }
};

export const setSelectedBrand = (brand) => async (dispatch) => {
  try {
    dispatch({
      type: types.SET_SELECTED_BRAND,
      payload: brand,
    });
  } catch (error) {
    dispatch({
      type: types.SET_SELECTED_BRAND,
      payload: null,
    });
  }
};

export const getRolesAction = (navigate, brandCode) => async (dispatch) => {
  try {
    dispatch({
      type: types.ROLES_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
    };
    const response = await API.get(config)("/api/role/all");
    const data = response.data;
    dispatch({
      type: types.ROLES_DATA,
      payload: data,
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.ROLES_ERROR,
    });
  }
};

export const getBrandsAction = (navigate) => async (dispatch) => {
  try {
    dispatch({
      type: types.BRANDS_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken() },
    };
    const response = await API.get(config)("/api/common/brands?actionType=all");
    const data = response.data;
    dispatch({
      type: types.BRANDS_DATA,
      payload: data,
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.BRANDS_ERROR,
    });
  }
};

export const getEmployeesAction = (navigate) => async (dispatch) => {
  try {
    dispatch({
      type: types.EMPLOYEES_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken() },
    };
    const response = await API.get(config)("/api/employee/all");
    const data = response.data;
    dispatch({
      type: types.EMPLOYEES_DATA,
      payload: data,
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.EMPLOYEES_ERROR,
    });
  }
};

export const getBookingSourceAction = (navigate) => async (dispatch) => {
  try {
    dispatch({
      type: types.BOOKING_SOURCES_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken() },
    };
    const response = await API.get(config)(
      "/api/bookingtransaction/booking-sources",
    );
    const data = response.data;
    dispatch({
      type: types.BOOKING_SOURCES_DATA,
      payload: data,
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.BOOKING_SOURCES_ERROR,
    });
  }
};

export const getServiceCentersFetch =
  (navigate, brandCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.SERVICE_CENTERS_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const response = await API.get(config)("/api/servicecenter/all");
      const data = response.data;
      dispatch({
        type: types.SERVICE_CENTERS_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.SERVICE_CENTERS_ERROR,
      });
    }
  };
export const getServiceCenterDetailFetch =
  (navigate, code) => async (dispatch) => {
    try {
      dispatch({
        type: types.SERVICE_CENTER_DETAIL_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken() },
      };
      const response = await API.get(config)(`/api/servicecenter/${code}`);
      const data = response.data;
      dispatch({
        type: types.SERVICE_CENTER_DETAIL_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.SERVICE_CENTER_DETAIL_ERROR,
      });
    }
  };

export const updateServiceCenter =
  (navigate, requestData) => async (dispatch) => {
    try {
      dispatch({
        type: types.UPDATE_SERVICE_CENTER_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: {
          Authorization: "Bearer " + getToken(),
          "Content-Type": "multipart/form-data",
        },
      };
      const response = await API.post(config)(
        "/api/servicecenter/create-update",
        requestData,
      );
      dispatch({
        type: types.UPDATE_SERVICE_CENTER_SUCCESS,
        payload: requestData,
      });
      message.success("Service Center Updated Successfully!");
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.UPDATE_SERVICE_CENTER_ERROR,
      });
    }
  };

export const addDeleteServiceCenterHoliday =
  (navigate, requestData) => async (dispatch) => {
    try {
      dispatch({
        type: types.ADD_DELETE_SERVICE_CENTER_HOLIDAY_FETCH,
      });
      const { brandCode } = requestData;
      const config = {
        apiVersion: "baseUrl",
        headers: {
          Authorization: "Bearer " + getToken(),
          // "Content-Type": "multipart/form-data",
          app_code: brandCode,
        },
      };
      const response = await API.post(config)(
        "/api/servicecenter/add-delete-holiday",
        requestData,
      );
      const payload = {
        brandCode,
        ...response.data,
      };
      console.log("payload: ", payload);
      dispatch({
        type: types.ADD_DELETE_SERVICE_CENTER_HOLIDAY_SUCCESS,
        payload,
      });
      message.success("Service Center Holiday updated successfully!");
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.ADD_DELETE_SERVICE_CENTER_HOLIDAY_ERROR,
      });
    }
  };

export const getUserServiceCentersAction = (navigate) => async (dispatch) => {
  try {
    dispatch({
      type: types.USER_SERVICE_CENTERS_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken() },
    };
    const response = await API.get(config)(
      "/api/servicecenter/user_service_centers",
    );
    const data = response.data;
    dispatch({
      type: types.USER_SERVICE_CENTERS_DATA,
      payload: data,
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.USER_SERVICE_CENTERS_ERROR,
    });
  }
};

export const getVehicleModelsFetch =
  (navigate, brandCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.VEHICLE_MODELS_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const response = await API.get(config)("/api/vehiclemodel/all");
      const data = response.data;
      dispatch({
        type: types.VEHICLE_MODELS_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.VEHICLE_MODELS_ERROR,
      });
    }
  };
export const updateVehicleModel =
  (navigate, requestData) => async (dispatch) => {
    try {
      dispatch({
        type: types.UPDATE_VEHICLE_MODEL_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: {
          Authorization: "Bearer " + getToken(),
          "Content-Type": "multipart/form-data",
        },
      };
      const response = await API.post(config)(
        "/api/vehiclemodel/create-update",
        requestData,
      );
      dispatch({
        type: types.UPDATE_VEHICLE_MODEL_SUCCESS,
        payload: requestData,
      });
      message.success("Vehicle Model Updated Successfully!");
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.UPDATE_VEHICLE_MODEL_ERROR,
      });
    }
  };
export const getSlotsFetch =
  (navigate, brandCode, serviceCenterCode = null) =>
  async (dispatch) => {
    try {
      dispatch({
        type: types.SLOTS_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const response = await API.get(config)(
        "/api/timeslot/all?serviceCenterCode=" +
          (serviceCenterCode ? serviceCenterCode : ""),
      );
      const data = response.data;
      dispatch({
        type: types.SLOTS_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.SLOTS_ERROR,
      });
    }
  };
export const getBookingStatusesFetch =
  (navigate, brandCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.BOOKING_STATUSES_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const response = await API.get(config)("/api/bookingstatus/all");
      const data = response.data;
      dispatch({
        type: types.BOOKING_STATUSES_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.BOOKING_STATUSES_ERROR,
      });
    }
  };

export const getBookingSubStatusesFetch =
  (navigate, brandCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.BOOKING_SUB_STATUSES_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const response = await API.get(config)("/api/bookingstatus/sub-statuses");
      const data = response.data;
      dispatch({
        type: types.BOOKING_SUB_STATUSES_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.BOOKING_SUB_STATUSES_ERROR,
      });
    }
  };

export const getBookingSubStatusesByStatusCodeFetch =
  (navigate, statusCode, brandCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.BOOKING_SUB_STATUSES_BY_STATUS_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const response = await API.get(config)(
        `/api/bookingstatus/sub-statuses/${statusCode}`,
      );
      const data = response.data;
      dispatch({
        type: types.BOOKING_SUB_STATUSES_BY_STATUS_DATA,
        payload: { statusCode, list: data },
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.BOOKING_SUB_STATUSES_BY_STATUS_ERROR,
      });
    }
  };

export const resetBookingSubStatusesByStatusCode = () => (dispatch) => {
  dispatch({
    type: types.BOOKING_SUB_STATUSES_BY_STATUS_RESET,
  });
};

export const getAvailableSlotsFetch =
  (navigate, date, serviceCenterCode, brandCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.AVAILABLE_SLOTS_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const response = await API.get(config)(
        `/api/timeslot/available?date=${date}&location=${serviceCenterCode}`,
      );
      const data = response.data;
      dispatch({
        type: types.AVAILABLE_SLOTS_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.AVAILABLE_SLOTS_ERROR,
      });
    }
  };
export const getServiceStaff =
  (navigate, serviceCenterCode, brandCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.SERVICE_CENTER_STAFF_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const response = await API.get(config)(
        `/api/servicecenter/staff?serviceCenterCode=${serviceCenterCode}`,
      );
      const data = response.data;
      dispatch({
        type: types.SERVICE_CENTER_STAFF_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.SERVICE_CENTER_STAFF_ERROR,
      });
    }
  };

export const getVehicleOprationsAction =
  (navigate, brandCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.VEHICLE_OPERATIONS_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const response = await API.get(config)("/api/vehicleoperation/all");
      const data = response.data;
      dispatch({
        type: types.VEHICLE_OPERATIONS_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.VEHICLE_OPERATIONS_ERROR,
      });
    }
  };

export const getVehicleOprationsByMillageAction =
  (navigate, brandCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.VEHICLE_OPERATIONS_BY_MILLAGE_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const response = await API.get(config)(
        "/api/vehicleoperation/operations-by-millage",
      );
      const data = response.data;
      dispatch({
        type: types.VEHICLE_OPERATIONS_BY_MILLAGE_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.VEHICLE_OPERATIONS_BY_MILLAGE_ERROR,
      });
    }
  };

export const customerSendOTP = (navigate, requestData) => async (dispatch) => {
  try {
    dispatch({
      type: types.CUSTOMER_SEND_OTP_FETCH,
    });
    const { brandCode } = requestData;
    const config = {
      apiVersion: "baseUrl",
      headers: {
        app_code: brandCode,
      },
    };
    const response = await API.post(config)("/api/otp/send", requestData);
    if (response.message === "success") {
      dispatch({
        type: types.CUSTOMER_SEND_OTP_SUCCESS,
        payload: requestData,
      });
      message.success("OTP has been send successfully!");
    } else {
      dispatch({
        type: types.CUSTOMER_SEND_OTP_ERROR,
      });
      message.error("Could not send OTP, please try again!");
    }
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.CUSTOMER_SEND_OTP_ERROR,
    });
  }
};
export const customerOTPVerify =
  (navigate, requestData) => async (dispatch) => {
    try {
      dispatch({
        type: types.CUSTOMER_VERIFY_OTP_FETCH,
      });
      const { brandCode } = requestData;
      const config = {
        apiVersion: "baseUrl",
        headers: {
          app_code: brandCode,
        },
      };
      const response = await API.post(config)("/api/otp/verify", requestData);
      if (response.message === "success") {
        dispatch({
          type: types.CUSTOMER_VERIFY_OTP_SUCCESS,
          payload: requestData,
        });
        dispatch({
          type: types.GET_CUSTOMER_DATA,
          payload: response && response.data ? response.data : null,
        });
        message.success("OTP has been send verified!");
      } else {
        dispatch({
          type: types.CUSTOMER_VERIFY_OTP_ERROR,
        });
        message.error("Invalid OTP, Please enter the four digits valid OTP.");
      }
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.CUSTOMER_VERIFY_OTP_ERROR,
      });
    }
  };

export const getServiceCentersNextAvailableDateFetch =
  (navigate, brandCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.SERVICE_CENTERS_NEXT_AVAILABLE_DATES_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };

      const response = await API.get(config)(
        "/api/common/service-centers-next-available-dates",
      );
      const data = response.data;
      dispatch({
        type: types.SERVICE_CENTERS_NEXT_AVAILABLE_DATES_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.SERVICE_CENTERS_NEXT_AVAILABLE_DATES_ERROR,
      });
    }
  };
export const getMasterHolidaysByMonth =
  (navigate, brandCode, date, actionType = "month") =>
  async (dispatch) => {
    try {
      dispatch({
        type: types.MASTER_HOLIDAYS_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const response = await API.get(config)(
        `/api/common/holidays-by-month?date=${date}&actionType=${actionType}`,
      );
      const data = response.data;
      dispatch({
        type: types.MASTER_HOLIDAYS_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.MASTER_HOLIDAYS_ERROR,
      });
    }
  };

export const getServiceCenterEmployeeLeaves =
  (navigate, requestData, actionType = "month") =>
  async (dispatch) => {
    try {
      dispatch({
        type: types.SERVICE_CENTER_EMPLOYEES_LEAVES_FETCH,
      });
      const { brandCode } = requestData;
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const bodyData = {
        ...requestData,
        actionType,
      };
      const response = await API.post(config)(
        "/api/employee/leaves-by-month",
        bodyData,
      );
      const data = response.data;
      dispatch({
        type: types.SERVICE_CENTER_EMPLOYEES_LEAVES_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.SERVICE_CENTER_EMPLOYEES_LEAVES_ERROR,
      });
    }
  };

export const getRamadanPeriod = (navigate, year) => async (dispatch) => {
  try {
    dispatch({
      type: types.RAMADAN_PERIOD_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken() },
    };
    let url = `/api/common/ramadan-timings`;
    if (year) {
      url += `?year=${year}`;
    }
    const response = await API.get(config)(url);
    const data = response.data;

    // const data = {
    //   year: "2024",
    //   fromDate: "2025-02-27",
    //   toDate: "2025-02-27",
    // };

    dispatch({
      type: types.RAMADAN_PERIOD_DATA,
      payload: data,
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.RAMADAN_PERIOD_ERROR,
    });
  }
};
