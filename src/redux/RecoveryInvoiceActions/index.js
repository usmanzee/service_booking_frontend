import { message } from "antd";
import types from "../types";
import { API } from "../../api";
import { getToken } from "../../utils/common";
import { handleError } from "../actions";

export const getInvoiceBatches = (navigate, brandCode, searchParams = {}) => async (dispatch) => {
  try {
    dispatch({
      type: types.RECOVERY_INVOICE_BATCHES_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
    };

    const queryParams = new URLSearchParams();
    if (searchParams.recoveryCompanyId) queryParams.append("recoveryCompanyId", searchParams.recoveryCompanyId);
    if (searchParams.status) queryParams.append("status", searchParams.status);
    if (searchParams.dateFrom) queryParams.append("dateFrom", searchParams.dateFrom);
    if (searchParams.dateTo) queryParams.append("dateTo", searchParams.dateTo);

    const url = `/api/recovery-invoice/batches?${queryParams.toString()}`;

    const response = await API.get(config)(url);
    const data = response.data;
    dispatch({
      type: types.RECOVERY_INVOICE_BATCHES_DATA,
      payload: data || [],
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.RECOVERY_INVOICE_BATCHES_ERROR,
    });
  }
};

export const getRecoveriesForInvoicing = (navigate, brandCode, recoveryCompanyId, dateFrom, dateTo) => async (dispatch) => {
  try {
    dispatch({
      type: types.RECOVERIES_FOR_INVOICING_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
    };

    const url = `/api/recovery-invoice/recoveries-for-invoicing?recoveryCompanyId=${recoveryCompanyId}&dateFrom=${dateFrom}&dateTo=${dateTo}`;

    const response = await API.get(config)(url);
    const data = response.data;
    dispatch({
      type: types.RECOVERIES_FOR_INVOICING_DATA,
      payload: data || [],
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.RECOVERIES_FOR_INVOICING_ERROR,
    });
  }
};

export const resetRecoveriesForInvoicing = () => (dispatch) => {
  dispatch({
    type: types.RECOVERIES_FOR_INVOICING_RESET,
  });
};

export const createInvoiceBatch = (navigate, brandCode, data) => async (dispatch) => {
  try {
    dispatch({
      type: types.CREATE_INVOICE_BATCH_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: {
        Authorization: "Bearer " + getToken(),
        app_code: brandCode,
      },
    };
    const response = await API.post(config)(
      "/api/recovery-invoice/batch/create",
      data
    );
    dispatch({
      type: types.CREATE_INVOICE_BATCH_SUCCESS,
      payload: response.data,
    });
    message.success("Invoice batch created successfully!");
    return response.data;
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.CREATE_INVOICE_BATCH_ERROR,
    });
    return null;
  }
};

export const resetCreateInvoiceBatch = () => (dispatch) => {
  dispatch({
    type: types.CREATE_INVOICE_BATCH_RESET,
  });
};

export const getInvoiceBatchDetail = (navigate, brandCode, batchId) => async (dispatch) => {
  try {
    dispatch({
      type: types.INVOICE_BATCH_DETAIL_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: { Authorization: "Bearer " + getToken(), app_code: brandCode },
    };

    const url = `/api/recovery-invoice/batch/${batchId}`;

    const response = await API.get(config)(url);
    const data = response.data;
    dispatch({
      type: types.INVOICE_BATCH_DETAIL_DATA,
      payload: data,
    });
  } catch (error) {
    handleError(error, navigate, dispatch);
    dispatch({
      type: types.INVOICE_BATCH_DETAIL_ERROR,
    });
  }
};

export const resetInvoiceBatchDetail = () => (dispatch) => {
  dispatch({
    type: types.INVOICE_BATCH_DETAIL_RESET,
  });
};

// Public Invoice Portal Actions
export const validateInvoicePortalToken = (token) => async (dispatch) => {
  try {
    dispatch({
      type: types.INVOICE_PORTAL_VALIDATE_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
    };
    const response = await API.get(config)(
      `/api/public/invoice-portal/validate/${token}`
    );
    const data = response.data?.Data || response.data?.data || response.data;
    dispatch({
      type: types.INVOICE_PORTAL_VALIDATE_SUCCESS,
      payload: data,
    });
    return data;
  } catch (error) {
    dispatch({
      type: types.INVOICE_PORTAL_VALIDATE_ERROR,
    });
    return null;
  }
};

export const resetInvoicePortalValidation = () => (dispatch) => {
  dispatch({
    type: types.INVOICE_PORTAL_VALIDATE_RESET,
  });
};

export const verifyInvoicePortalAccess = (token, accessCode) => async (dispatch) => {
  try {
    dispatch({
      type: types.INVOICE_PORTAL_VERIFY_ACCESS_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
    };
    const response = await API.post(config)(
      "/api/public/invoice-portal/verify-access",
      {
        batchToken: token,
        accessCode: accessCode,
      }
    );
    const data = response.data?.Data || response.data?.data || response.data;
    if (data?.isValid) {
      dispatch({
        type: types.INVOICE_PORTAL_VERIFY_ACCESS_SUCCESS,
        payload: { accessCode },
      });
      return true;
    } else {
      message.error("Invalid access code. Please try again.");
      dispatch({
        type: types.INVOICE_PORTAL_VERIFY_ACCESS_ERROR,
      });
      return false;
    }
  } catch (error) {
    message.error("Failed to verify access code");
    dispatch({
      type: types.INVOICE_PORTAL_VERIFY_ACCESS_ERROR,
    });
    return false;
  }
};

export const resetInvoicePortalAccess = () => (dispatch) => {
  dispatch({
    type: types.INVOICE_PORTAL_VERIFY_ACCESS_RESET,
  });
};

export const getInvoicePortalBatch = (token, accessCode) => async (dispatch) => {
  try {
    dispatch({
      type: types.INVOICE_PORTAL_BATCH_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
    };
    const response = await API.get(config)(
      `/api/public/invoice-portal/batch/${token}?accessCode=${accessCode}`
    );
    const data = response.data?.Data || response.data?.data || response.data;
    dispatch({
      type: types.INVOICE_PORTAL_BATCH_DATA,
      payload: data,
    });
    return data;
  } catch (error) {
    message.error("Failed to fetch batch details");
    dispatch({
      type: types.INVOICE_PORTAL_BATCH_ERROR,
    });
    return null;
  }
};

export const resetInvoicePortalBatch = () => (dispatch) => {
  dispatch({
    type: types.INVOICE_PORTAL_BATCH_RESET,
  });
};

export const uploadInvoicePortalInvoice = (formData) => async (dispatch) => {
  try {
    dispatch({
      type: types.INVOICE_PORTAL_UPLOAD_FETCH,
    });
    const config = {
      apiVersion: "baseUrl",
      headers: {
        "Content-Type": "multipart/form-data",
      },
    };
    await API.post(config)(
      "/api/public/invoice-portal/upload-invoice",
      formData
    );
    message.success("Invoice uploaded successfully");
    dispatch({
      type: types.INVOICE_PORTAL_UPLOAD_SUCCESS,
    });
    return true;
  } catch (error) {
    message.error("Failed to upload invoice");
    dispatch({
      type: types.INVOICE_PORTAL_UPLOAD_ERROR,
    });
    return false;
  }
};

export const resetInvoicePortalUpload = () => (dispatch) => {
  dispatch({
    type: types.INVOICE_PORTAL_UPLOAD_RESET,
  });
};
