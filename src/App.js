import { ConfigProvider } from "antd";
import React, { useEffect } from "react";
import "./App.css";
import { BrowserRouter } from "react-router-dom";
import { Main } from "./components";
import appConfig from "./appConfig";

const appCode = process.env.REACT_APP_CODE;
const { metaTitle, primaryColor } = appConfig[appCode] || {};

const App = () => {
  useEffect(() => {
    console.log(metaTitle, primaryColor);
    if (metaTitle) {
      document.title = metaTitle;
    }
  }, []);
  return (
    <ConfigProvider theme={{ token: { colorPrimary: `#${primaryColor}` } }}>
      <BrowserRouter>
        <Main />
      </BrowserRouter>
    </ConfigProvider>
  );
};

export default App;
