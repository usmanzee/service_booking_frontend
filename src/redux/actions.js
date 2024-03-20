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

export const getRolesAction = (navigate) => async (dispatch) => {
  try {
    dispatch({
      type: types.ROLES_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken() },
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

export const getServiceCentersFetch = (navigate) => async (dispatch) => {
  try {
    dispatch({
      type: types.SERVICE_CENTERS_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken() },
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
        requestData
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
      "/api/servicecenter/user_service_centers"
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

export const getVehicleModelsFetch = (navigate) => async (dispatch) => {
  try {
    dispatch({
      type: types.VEHICLE_MODELS_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken() },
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
        requestData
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
export const getSlotsFetch = (navigate) => async (dispatch) => {
  try {
    dispatch({
      type: types.SLOTS_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken() },
    };
    const response = await API.get(config)("/api/timeslot/all");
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
export const getBookingStatusesFetch = (navigate) => async (dispatch) => {
  try {
    dispatch({
      type: types.BOOKING_STATUSES_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken() },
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
export const getAvailableSlotsFetch =
  (navigate, date, serviceCenterCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.AVAILABLE_SLOTS_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken() },
      };
      const response = await API.get(config)(
        `/api/timeslot/available?date=${date}&location=${serviceCenterCode}`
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
  (navigate, serviceCenterCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.SERVICE_CENTER_STAFF_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken() },
      };
      const response = await API.get(config)(
        `/api/servicecenter/staff?serviceCenterCode=${serviceCenterCode}`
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

export const getVehicleOprationsAction = (navigate) => async (dispatch) => {
  try {
    dispatch({
      type: types.VEHICLE_OPERATIONS_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken() },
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
  (navigate) => async (dispatch) => {
    try {
      dispatch({
        type: types.VEHICLE_OPERATIONS_BY_MILLAGE_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken() },
      };
      const response = await API.get(config)(
        "/api/vehicleoperation/operations-by-millage"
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
    const config = {
      apiVersion: "baseUrl",
      headers: {
        "Content-Type": "multipart/form-data",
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
      message.success("Could not send OTP, please try again!");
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
      const config = {
        apiVersion: "baseUrl",
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };
      const response = await API.post(config)("/api/otp/verify", requestData);
      if (response.message === "success") {
        dispatch({
          type: types.CUSTOMER_VERIFY_OTP_SUCCESS,
          payload: requestData,
        });
        message.success("OTP has been send verified!");
      } else {
        dispatch({
          type: types.CUSTOMER_VERIFY_OTP_ERROR,
        });
        message.success("Could not verify OTP, please try again!");
      }
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.CUSTOMER_VERIFY_OTP_ERROR,
      });
    }
  };

export const getServiceCentersNextAvailableDateFetch =
  (navigate) => async (dispatch) => {
    try {
      dispatch({
        type: types.SERVICE_CENTERS_NEXT_AVAILABLE_DATES_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken() },
      };
      const response = await API.get(config)(
        "/api/common/service-centers-next-available-dates"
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
