import { message } from "antd";
import types from "../types";
import { API } from "../../api";
import { getToken } from "../../utils/common";

import { handleError } from "../actions";

export const searchCustomersByMobileRegOrVinNumber =
  (
    navigate,
    {
      mobileNumber = null,
      regNumber = null,
      vinNumber = null,
      brandCode = null,
    }
  ) =>
  async (dispatch) => {
    try {
      dispatch({
        type: types.GET_CUSTOMER_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      let queryPrams = "";
      if (mobileNumber) {
        queryPrams = `?mobileNumber=${mobileNumber}`;
      } else if (regNumber) {
        queryPrams = `?regNumber=${regNumber}`;
      } else if (vinNumber) {
        queryPrams = `?vinNumber=${vinNumber}`;
      }
      const url = `/api/customer/search${queryPrams}`;

      const response = await API.get(config)(url);
      const data = response.data;
      dispatch({
        type: types.GET_CUSTOMER_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.GET_CUSTOMER_ERROR,
      });
    }
  };

export const getCustomerHistory =
  (
    navigate,
    {
      mobileNumber = null,
      regNumber = null,
      vinNumber = null,
      brandCode = null,
    }
  ) =>
  async (dispatch) => {
    try {
      dispatch({
        type: types.CUSTOMER_HISTORY_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      let queryPrams = "";
      if (mobileNumber) {
        queryPrams = `?mobileNumber=${mobileNumber}`;
      } else if (regNumber) {
        queryPrams = `?regNumber=${regNumber}`;
      } else if (vinNumber) {
        queryPrams = `?vinNumber=${vinNumber}`;
      }
      const url = `/api/customer/history${queryPrams}`;

      const response = await API.get(config)(url);
      const data = response.data;
      dispatch({
        type: types.CUSTOMER_HISTORY_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.CUSTOMER_HISTORY_ERROR,
      });
    }
  };

export const getCustomersByRegNumber =
  (navigate, { regNumber = null, brandCode = null }) =>
  async (dispatch) => {
    try {
      dispatch({
        type: types.CUSTOMERS_BY_REG_NUMBER_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
      };
      const url = `/api/customer/search-by-reg-number?regNumber=${regNumber}`;

      const response = await API.get(config)(url);
      const data = response.data;
      dispatch({
        type: types.CUSTOMERS_BY_REG_NUMBER_DATA,
        payload: data,
      });
    } catch (error) {
      handleError(error, navigate, dispatch);
      dispatch({
        type: types.CUSTOMERS_BY_REG_NUMBER_ERROR,
      });
    }
  };
