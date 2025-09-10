import axios from "axios";
import { baseUrl } from "./config";

const { REACT_APP_CODE } = process.env;

const getAPI = () => ({
  baseUrl: baseUrl(),
});

const buildRequest = (request, configData) => {
  const { body, method, url } = request;
  const { apiVersion, headers } = configData;
  const api = getAPI();

  const contentType =
    body instanceof FormData ? "multipart/form-data" : "application/json";

  const defaultHeaders = {
    "content-type": contentType,
    // app_code: REACT_APP_CODE ? REACT_APP_CODE : "MG",
  };

  const apiUrl = api[apiVersion];

  const requestConfig = {
    baseURL: apiUrl,
    data: body,
    headers: { ...headers, ...defaultHeaders },
    method,
    url,
    // withCredentials: withCredentials(),
  };

  return requestConfig;
};

export const defaultResponse = {
  status: 500,
  data: {
    error: {
      message: "Server error",
    },
  },
};

export const formatError = (responseError) => {
  const response = responseError.response || defaultResponse;
  const errorMessage =
    response.data && response.data.message
      ? response.data.message
      : "Error on server side, please try later";

  return {
    code: response.status,
    message: errorMessage,
  };
};

export const makeRequest = async (request, configData) => {
  const requestConfig = buildRequest(request, configData);

  return new Promise((resolve, reject) => {
    const axiosRequest = axios(requestConfig);
    axiosRequest
      .then((response) => {
        if (configData.withHeaders) {
          resolve(response);
        } else {
          resolve(response.data);
        }
        // resolve(response.data);
      })
      .catch((error) => {
        reject(formatError(error));
      });
  });
};
