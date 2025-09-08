import { ConfigProvider } from "antd";
import React, { useEffect } from "react";
import "./App.css";
import { BrowserRouter } from "react-router-dom";
import { Main } from "./components";
import appConfig from "./appConfig";

const appCode = process.env.REACT_APP_CODE;
const brand = appConfig[appCode] || {};

const { metaTitle, primaryColor, keyboardSelectedColor } = brand;

if (primaryColor) {
  document.documentElement.style.setProperty("--primary-color", primaryColor);
}
if (keyboardSelectedColor) {
  document.documentElement.style.setProperty(
    "--keyboard-selected-color",
    keyboardSelectedColor
  );
}

const App = () => {
  useEffect(() => {
    if (metaTitle) {
      document.title = metaTitle;
    }
  }, []);
  return (
    <ConfigProvider theme={{ token: { colorPrimary: `${primaryColor}` } }}>
      <BrowserRouter>
        <Main />
      </BrowserRouter>
    </ConfigProvider>
  );
};

export default App;
