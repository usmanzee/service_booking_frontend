import { message } from "antd";
import types from "../types";
import { API } from "../../api";
import { getToken } from "../../utils/common";

import { handleError } from "../actions";

export const getBookingTransactionsDetails =
  (navigate, id) => async (dispatch) => {
    try {
      dispatch({
        type: types.BOOKING_TRANSACTION_DETAILS_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken() },
      };
      const url = `/api/bookingtransaction/${id}`;

      const response = await API.get(config)(url);
      const data = response.data;
      dispatch({
        type: types.BOOKING_TRANSACTION_DETAILS_DATA,
        payload: data ? data : null,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.BOOKING_TRANSACTION_DETAILS_ERROR,
      });
    }
  };

export const getBookingTransactionsByTodayAndServiceCenter =
  (navigate, date, serviceCenterCode, isUpdate = false) =>
  async (dispatch) => {
    try {
      if (!isUpdate) {
        dispatch({
          type: types.BOOKING_TRANSACTIONS_BY_TODAY_SERVICE_CENTER_FETCH,
        });
      }
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken() },
      };
      const url = `/api/bookingtransaction/by-date-servicecenter?date=${date}&serviceCenterCode=${serviceCenterCode}`;

      const response = await API.get(config)(url);
      const data = response.data;
      dispatch({
        type: types.BOOKING_TRANSACTIONS_BY_TODAY_SERVICE_CENTER_DATA,
        payload: data.length ? data : [],
      });
    } catch (error) {
      if (!isUpdate) {
        handleError(error, navigate, dispatch);
        dispatch({
          type: types.BOOKING_TRANSACTIONS_BY_TODAY_SERVICE_CENTER_ERROR,
        });
      }
    }
  };

export const getBookingTransactionsByDateAndServiceCenter =
  (navigate, date, serviceCenterCode, isUpdate = false) =>
  async (dispatch) => {
    try {
      if (!isUpdate) {
        dispatch({
          type: types.BOOKING_TRANSACTIONS_BY_DATE_SERVICE_CENTER_FETCH,
        });
      }
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken() },
      };
      const url = `/api/bookingtransaction/by-date-servicecenter?date=${date}&serviceCenterCode=${serviceCenterCode}`;

      const response = await API.get(config)(url);
      const data = response.data;
      dispatch({
        type: types.BOOKING_TRANSACTIONS_BY_DATE_SERVICE_CENTER_DATA,
        payload: data.length ? data : [],
      });
    } catch (error) {
      if (!isUpdate) {
        handleError(error, navigate, dispatch);
        dispatch({
          type: types.BOOKING_TRANSACTIONS_BY_DATE_SERVICE_CENTER_ERROR,
        });
      }
    }
  };

export const getBookingTransactionsByMonthAndServiceCenter =
  (navigate, date, serviceCenterCode, isRefresh = false) =>
  async (dispatch) => {
    try {
      dispatch({
        type: types.BOOKING_TRANSACTIONS_BY_MONTH_AND_SERVICE_CENTER_FETCH,
        payload: isRefresh ? "REFRESH" : "FETCH",
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken() },
      };
      const url = `/api/bookingtransaction/by-month-servicecenter?date=${date}&serviceCenterCode=${serviceCenterCode}`;

      const response = await API.get(config)(url);
      const data = response.data;
      dispatch({
        type: types.BOOKING_TRANSACTIONS_BY_MONTH_AND_SERVICE_CENTER_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.BOOKING_TRANSACTIONS_BY_MONTH_AND_SERVICE_CENTER_ERROR,
      });
    }
  };
export const getBookingTransactionsByMonth =
  (navigate, date, brandCode, isUpdate = false) =>
  async (dispatch) => {
    try {
      if (!isUpdate) {
        dispatch({
          type: types.BOOKING_TRANSACTIONS_BY_MONTH_FETCH,
        });
      }
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const url = `/api/bookingtransaction/by-month?date=${date}`;

      const response = await API.get(config)(url);
      const data = response.data;
      dispatch({
        type: types.BOOKING_TRANSACTIONS_BY_MONTH_DATA,
        payload: data,
      });
    } catch (error) {
      if (!isUpdate) {
        handleError(error, navigate, dispatch);
        dispatch({
          type: types.BOOKING_TRANSACTIONS_BY_MONTH_ERROR,
        });
      }
    }
  };

export const searchAppointments =
  (
    navigate,
    date = null,
    vehicleRegNumber = null,
    customerMobileNumber = null,
    customerName = null,
    serviceCenterCode = null,
    serviceAdvisorUserId = null,
    statusCodes = null,
    isRefresh = false
  ) =>
  async (dispatch) => {
    try {
      dispatch({
        type: types.SEARCH_APPOINTMENTS_FETCH,
        payload: isRefresh ? "REFRESH" : "FETCH",
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken() },
      };
      let query = "";
      if (date) {
        if (query) {
          query += `&date=${date}`;
        } else {
          query += `?date=${date}`;
        }
      }
      if (vehicleRegNumber) {
        if (query) {
          query += `&vehicleRegNumber=${vehicleRegNumber}`;
        } else {
          query += `?vehicleRegNumber=${vehicleRegNumber}`;
        }
      }
      if (customerMobileNumber) {
        if (query) {
          query += `&customerMobileNumber=${customerMobileNumber}`;
        } else {
          query += `?customerMobileNumber=${customerMobileNumber}`;
        }
      }
      if (customerName) {
        if (query) {
          query += `&customerName=${customerName}`;
        } else {
          query += `?customerName=${customerName}`;
        }
      }
      if (serviceCenterCode) {
        if (query) {
          query += `&serviceCenterCode=${serviceCenterCode}`;
        } else {
          query += `?serviceCenterCode=${serviceCenterCode}`;
        }
      }
      if (serviceAdvisorUserId) {
        if (query) {
          query += `&serviceAdvisorUserId=${serviceAdvisorUserId}`;
        } else {
          query += `?serviceAdvisorUserId=${serviceAdvisorUserId}`;
        }
      }
      if (statusCodes) {
        if (query) {
          query += `&statusCodes=${
            statusCodes.length ? statusCodes.toString() : null
          }`;
        } else {
          query += `?statusCodes=${
            statusCodes.length ? statusCodes.toString() : null
          }`;
        }
      }
      const url = `/api/bookingtransaction/search${query}`;

      const response = await API.get(config)(url);
      const data = response.data;
      dispatch({
        type: types.SEARCH_APPOINTMENTS_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.SEARCH_APPOINTMENTS_ERROR,
      });
    }
  };

export const createNewBooking = (navigate, requestData) => async (dispatch) => {
  try {
    dispatch({
      type: types.BOOKING_TRANSACTION_CREATE_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: {
        Authorization: "Bearer " + getToken(),
        "Content-Type": "multipart/form-data",
      },
    };
    const response = await API.post(config)(
      "/api/bookingtransaction/create",
      requestData
    );
    dispatch({
      type: types.BOOKING_TRANSACTION_CREATE_SUCCESS,
      payload: response.data,
    });

    message.success(
      requestData.isPublicUser
        ? "Your Booking has been done, don't forget to visit."
        : "Booking Created Successfully!"
    );
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.BOOKING_TRANSACTION_CREATE_ERROR,
    });
  }
};
export const updateBooking = (navigate, requestData) => async (dispatch) => {
  try {
    dispatch({
      type: types.BOOKING_TRANSACTION_UPDATE_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: {
        Authorization: "Bearer " + getToken(),
        "Content-Type": "multipart/form-data",
      },
    };
    const response = await API.post(config)(
      "/api/bookingtransaction/update",
      requestData
    );
    dispatch({
      type: types.BOOKING_TRANSACTION_UPDATE_SUCCESS,
      payload: response.data,
    });
    message.success("Booking Updated Successfully!");
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.BOOKING_TRANSACTION_UPDATE_ERROR,
    });
  }
};

export const createNewPublicBooking =
  (navigate, requestData) => async (dispatch) => {
    try {
      dispatch({
        type: types.PUBLIC_BOOKING_CREATE_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: {
          Authorization: "Bearer " + getToken(),
        },
      };
      await API.post(config)(
        "/api/bookingtransaction/public-create",
        requestData
      );
      dispatch({
        type: types.PUBLIC_BOOKING_CREATE_SUCCESS,
      });

      message.success("Your Booking has been done, don't forget to visit.");
    } catch (error) {
      // handleError(error, navigate, dispatch);
      dispatch({
        type: types.PUBLIC_BOOKING_CREATE_ERROR,
        payload: error.message
          ? error.message
          : "Something went wrong, Please try again in few minutes",
      });
    }
  };
