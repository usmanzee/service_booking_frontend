const apiBaseUrl = process.env.REACT_APP_API_BASE_URL;

export const getBaseUrl = () => {
  if (!apiBaseUrl) {
    console.error(`Base URL not found for in .env file!`);
  }

  return apiBaseUrl;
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
