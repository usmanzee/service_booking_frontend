import { message } from "antd";
import types from "../types";
import { API } from "../../api";
import { getToken } from "../../utils/common";

import { handleError } from "../actions";

export const searchCustomersByMobileNumberOrRegNumber =
  (navigate, mobileNumber = null, regNumber = null) =>
  async (dispatch) => {
    try {
      dispatch({
        type: types.GET_CUSTOMER_FETCH,
      });
      const config = {
        apiVersion: "baseUrl",
        headers: { Authorization: "Bearer " + getToken() },
      };
      let queryPrams = "";
      if (mobileNumber) {
        queryPrams = `?mobileNumber=${mobileNumber}`;
      } else if (regNumber) {
        queryPrams = `?regNumber=${regNumber}`;
      }
      const url = `/api/customer/mobile-reg-number${queryPrams}`;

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
