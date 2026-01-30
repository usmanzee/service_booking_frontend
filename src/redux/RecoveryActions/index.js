import { message } from "antd";
import types from "../types";
import { API } from "../../api";
import { getToken } from "../../utils/common";
import { handleError } from "../actions";

export const getRecoveryCompanies = (navigate, brandCode) => async (dispatch) => {
  try {
    dispatch({
      type: types.RECOVERY_COMPANIES_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
    };
    const url = `/api/recovery/companies`;

    const response = await API.get(config)(url);
    const data = response.data;
    dispatch({
      type: types.RECOVERY_COMPANIES_DATA,
      payload: data || [],
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.RECOVERY_COMPANIES_ERROR,
    });
  }
};

export const getRecoveryStatuses = (navigate, brandCode) => async (dispatch) => {
  try {
    dispatch({
      type: types.RECOVERY_STATUSES_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
    };
    const url = `/api/recovery/statuses`;

    const response = await API.get(config)(url);
    const data = response.data;
    dispatch({
      type: types.RECOVERY_STATUSES_DATA,
      payload: data || [],
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.RECOVERY_STATUSES_ERROR,
    });
  }
};

export const getRecoveryRequestsByBooking = (navigate, bookingId, brandCode) => async (dispatch) => {
  try {
    dispatch({
      type: types.RECOVERY_REQUESTS_BY_BOOKING_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
    };
    const url = `/api/recovery/by-booking/${bookingId}`;

    const response = await API.get(config)(url);
    const data = response.data;
    dispatch({
      type: types.RECOVERY_REQUESTS_BY_BOOKING_DATA,
      payload: data || [],
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.RECOVERY_REQUESTS_BY_BOOKING_ERROR,
    });
  }
};

export const resetRecoveryRequestsByBooking = () => (dispatch) => {
  dispatch({
    type: types.RECOVERY_REQUESTS_BY_BOOKING_RESET,
  });
};

export const searchRecoveryRequests = (navigate, searchParams, brandCode) => async (dispatch) => {
  try {
    dispatch({
      type: types.SEARCH_RECOVERY_REQUESTS_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
    };

    const queryParams = new URLSearchParams();
    if (searchParams.recoveryRequestId) queryParams.append("recoveryRequestId", searchParams.recoveryRequestId);
    if (searchParams.bookingId) queryParams.append("bookingId", searchParams.bookingId);
    if (searchParams.recoveryCompanyId) queryParams.append("recoveryCompanyId", searchParams.recoveryCompanyId);
    if (searchParams.statusCodes) queryParams.append("statusCodes", searchParams.statusCodes);
    if (searchParams.excludeStatusCodes) queryParams.append("excludeStatusCodes", searchParams.excludeStatusCodes);
    if (searchParams.fromDate) queryParams.append("fromDate", searchParams.fromDate);
    if (searchParams.toDate) queryParams.append("toDate", searchParams.toDate);
    if (searchParams.vehicleRegNumber) queryParams.append("vehicleRegNumber", searchParams.vehicleRegNumber);
    if (searchParams.vinNumber) queryParams.append("vinNumber", searchParams.vinNumber);

    const url = `/api/recovery/search?${queryParams.toString()}`;

    const response = await API.get(config)(url);
    const data = response.data;
    dispatch({
      type: types.SEARCH_RECOVERY_REQUESTS_DATA,
      payload: data || [],
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.SEARCH_RECOVERY_REQUESTS_ERROR,
    });
  }
};

export const createRecoveryRequest = (navigate, requestData) => async (dispatch) => {
  try {
    dispatch({
      type: types.CREATE_RECOVERY_REQUEST_FETCH,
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
      "/api/recovery/create",
      requestData
    );
    dispatch({
      type: types.CREATE_RECOVERY_REQUEST_SUCCESS,
      payload: response.data,
    });
    message.success("Recovery request created successfully!");
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.CREATE_RECOVERY_REQUEST_ERROR,
    });
  }
};

export const resetCreateRecoveryRequest = () => (dispatch) => {
  dispatch({
    type: types.CREATE_RECOVERY_REQUEST_RESET,
  });
};

export const updateRecoveryRequest = (navigate, requestData) => async (dispatch) => {
  try {
    dispatch({
      type: types.UPDATE_RECOVERY_REQUEST_FETCH,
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
      "/api/recovery/update",
      requestData
    );
    dispatch({
      type: types.UPDATE_RECOVERY_REQUEST_SUCCESS,
      payload: response.data,
    });
    message.success("Recovery request updated successfully!");
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.UPDATE_RECOVERY_REQUEST_ERROR,
    });
  }
};

export const resetUpdateRecoveryRequest = () => (dispatch) => {
  dispatch({
    type: types.UPDATE_RECOVERY_REQUEST_RESET,
  });
};
