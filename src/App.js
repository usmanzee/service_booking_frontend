import { ConfigProvider, Spin } from "antd";
import { useEffect } from "react";
import "./App.css";
import { BrowserRouter } from "react-router-dom";
import { Main } from "./components";
import { useSelector } from "react-redux";

const App = () => {
  const { selectedBrand, loading: profileLoading } = useSelector(
    (state) => state.profile
  );

  const { metaTitle, primaryColor, datePickerSelectColor } =
    selectedBrand || {};

  useEffect(() => {
    if (metaTitle) {
      document.title = metaTitle;
    }
  }, [metaTitle]);

  useEffect(() => {
    if (primaryColor) {
      document.documentElement.style.setProperty(
        "--primary-color",
        primaryColor
      );
    }
    if (datePickerSelectColor) {
      document.documentElement.style.setProperty(
        "--keyboard-selected-color",
        datePickerSelectColor
      );
    }
  }, [primaryColor, datePickerSelectColor]);

  return (
    <ConfigProvider
      theme={{ token: { colorPrimary: primaryColor || "#1DA57A" } }}
    >
      <BrowserRouter>
        {profileLoading && (
          <div className="global-loader">
            <Spin size="large" tip="Loading..." />
          </div>
        )}
        <Main />
      </BrowserRouter>
    </ConfigProvider>
  );
};

export default App;
