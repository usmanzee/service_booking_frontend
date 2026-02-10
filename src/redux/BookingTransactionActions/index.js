import { message } from "antd";
import types from "../types";
import { API } from "../../api";
import { getToken } from "../../utils/common";

import { handleError } from "../actions";

export const getBookingTransactionsDetails =
  (navigate, id, brandCode) => async (dispatch) => {
    try {
      dispatch({
        type: types.BOOKING_TRANSACTION_DETAILS_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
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
  (
    navigate,
    { startDate, endDate, serviceCenterCode, brandCode, isUpdate = false }
  ) =>
  async (dispatch) => {
    try {
      if (!isUpdate) {
        dispatch({
          type: types.BOOKING_TRANSACTIONS_BY_TODAY_SERVICE_CENTER_FETCH,
        });
      }
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const url = `/api/bookingtransaction/search-advanced?fromDate=${startDate}&toDate=${endDate}&serviceCenterCode=${serviceCenterCode}`;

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
  (
    navigate,
    {
      startDate,
      endDate,
      serviceCenterCode,
      isUpdate = false,
      brandCode,
      excludeStatusCodes,
    }
  ) =>
  async (dispatch) => {
    try {
      if (!isUpdate) {
        dispatch({
          type: types.BOOKING_TRANSACTIONS_BY_DATE_SERVICE_CENTER_FETCH,
        });
      }
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const url = `/api/bookingtransaction/search-advanced?fromDate=${startDate}&toDate=${endDate}&serviceCenterCode=${serviceCenterCode}&excludeStatusCodes=${excludeStatusCodes}`;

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
  (
    navigate,
    {
      startDate,
      endDate,
      serviceCenterCode,
      isRefresh = false,
      brandCode,
      excludeStatusCodes,
    }
  ) =>
  async (dispatch) => {
    try {
      dispatch({
        type: types.BOOKING_TRANSACTIONS_BY_MONTH_AND_SERVICE_CENTER_FETCH,
        payload: isRefresh ? "REFRESH" : "FETCH",
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const url = `/api/bookingtransaction/search-advanced?fromDate=${startDate}&toDate=${endDate}&serviceCenterCode=${serviceCenterCode}&excludeStatusCodes=${excludeStatusCodes}`;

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
  (navigate, { startDate, endDate, brandCode, isUpdate = false }) =>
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
      const url = `/api/bookingtransaction/search-advanced?fromDate=${startDate}&toDate=${endDate}`;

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

export const searchAppointments = (requestData) => async (dispatch) => {
  const {
    navigate,
    startDate,
    endDate,
    vinNumber,
    vehicleRegNumber,
    customerMobileNumber,
    customerName,
    serviceCenterCode,
    serviceAdvisorUserId,
    statusCodes,
    isRefresh,
    brandCode,
    bookingId,
  } = requestData;
  try {
    dispatch({
      type: types.SEARCH_APPOINTMENTS_FETCH,
      payload: isRefresh ? "REFRESH" : "FETCH",
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
    };
    let query = "";

    if (startDate) {
      if (query) {
        query += `&fromDate=${startDate}`;
      } else {
        query += `?fromDate=${startDate}`;
      }
    }
    if (endDate) {
      if (query) {
        query += `&toDate=${endDate}`;
      } else {
        query += `?toDate=${endDate}`;
      }
    }
    if (bookingId) {
      if (query) {
        query += `&bookingId=${bookingId}`;
      } else {
        query += `?bookingId=${bookingId}`;
      }
    }
    if (vehicleRegNumber) {
      if (query) {
        query += `&vehicleRegNumber=${vehicleRegNumber}`;
      } else {
        query += `?vehicleRegNumber=${vehicleRegNumber}`;
      }
    }
    if (vinNumber) {
      if (query) {
        query += `&vinNumber=${vinNumber}`;
      } else {
        query += `?vinNumber=${vinNumber}`;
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
    const url = `/api/bookingtransaction/search-advanced${query}`;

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
    const { brandCode } = requestData;
    const config = {
      apiVersion: "baseUrl",
      headers: {
        Authorization: "Bearer " + getToken(),
        app_code: brandCode,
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
    const { brandCode } = requestData;
    const config = {
      apiVersion: "baseUrl",
      headers: {
        Authorization: "Bearer " + getToken(),
        app_code: brandCode,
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
      const { brandCode } = requestData;
      const config = {
        apiVersion: "baseUrl",
        headers: {
          Authorization: "Bearer " + getToken(),
          app_code: brandCode,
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

export const updateInternalNotes =
  (navigate, requestData) => async (dispatch) => {
    try {
      dispatch({
        type: types.UPDATE_INTERNAL_NOTES_FETCH,
      });
      const { appCode } = requestData;
      const config = {
        apiVersion: "baseUrl",
        headers: {
          Authorization: "Bearer " + getToken(),
          app_code: appCode,
        },
      };
      const response = await API.post(config)(
        "/api/bookingtransaction/update-notes",
        requestData
      );
      dispatch({
        type: types.UPDATE_INTERNAL_NOTES_SUCCESS,
        payload: response.data,
      });
      message.success("Notes updated successfully!");
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.UPDATE_INTERNAL_NOTES_ERROR,
      });
    }
  };

export const resetInternalNotesState = () => (dispatch) => {
  dispatch({
    type: types.UPDATE_INTERNAL_NOTES_RESET,
  });
};

export const updateRemarks = (navigate, requestData) => async (dispatch) => {
  try {
    dispatch({
      type: types.UPDATE_REMARKS_FETCH,
    });
    const { appCode } = requestData;
    const config = {
      apiVersion: "baseUrl",
      headers: {
        Authorization: "Bearer " + getToken(),
        app_code: appCode,
      },
    };
    const response = await API.post(config)(
      "/api/bookingtransaction/update-remarks",
      requestData
    );
    dispatch({
      type: types.UPDATE_REMARKS_SUCCESS,
      payload: response.data,
    });
    message.success("Remarks updated successfully!");
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.UPDATE_REMARKS_ERROR,
    });
  }
};

export const resetRemarksState = () => (dispatch) => {
  dispatch({
    type: types.UPDATE_REMARKS_RESET,
  });
};

export const getCalendarSummary =
  (navigate, { serviceCenterCode, month, year, brandCode, excludeStatusCodes }) =>
  async (dispatch) => {
    try {
      dispatch({
        type: types.CALENDAR_SUMMARY_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      let url = `/api/calendar/summary?serviceCenterCode=${serviceCenterCode}&month=${month}&year=${year}`;
      if (excludeStatusCodes) {
        url += `&excludeStatusCodes=${excludeStatusCodes}`;
      }

      const response = await API.get(config)(url);
      const data = response.data;
      dispatch({
        type: types.CALENDAR_SUMMARY_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.CALENDAR_SUMMARY_ERROR,
      });
    }
  };

export const resetCalendarSummary = () => (dispatch) => {
  dispatch({
    type: types.CALENDAR_SUMMARY_RESET,
  });
};
