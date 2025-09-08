import appConfig from "../appConfig";

const appCode = process.env.REACT_APP_CODE;
const appEnv = process.env.REACT_APP_ENV;

export const getBaseUrl = () => {
  const brandConfig = appConfig[appCode];
  const baseUrl = brandConfig?.apiUrls?.[appEnv];

  if (!baseUrl) {
    console.error(`Base URL not found for ${appCode} in ${appEnv}`);
  }

  return baseUrl;
};

export const defaultConfig = {
  api: {
    baseUrl: getBaseUrl(),
  },
};

export const equipmentCalibrationFrontend = {
  config: defaultConfig,
};

// If window.env is injected externally (for runtime overrides):
window.env = window.env || defaultConfig;
equipmentCalibrationFrontend.config = { ...window.env };

export const baseUrl = () => equipmentCalibrationFrontend.config.api.baseUrl;
