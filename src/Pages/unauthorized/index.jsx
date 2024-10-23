import React from "react";
import { Layout, Result, Button } from "antd";

import appConfig from "../../appConfig";

const appCode = process.env.REACT_APP_CODE;
const { authReroute } = appConfig[appCode] || {};

const { Footer, Content } = Layout;

const handleRedirect = () => {
  if (authReroute) {
    window.location.href = authReroute; // This redirects and refreshes the page
  } else {
    console.error("REDIRECT_URL is not defined in the .env file");
  }
};

const Unauthorized = () => {
  return (
    <>
      <Content
        style={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Result
          status="403"
          title="Session Expired"
          subTitle="Your login session has expired, please reopen the link again to login."
          extra={
            <Button type="primary" onClick={handleRedirect}>
              Click here to reopen
            </Button>
          }
        />
      </Content>
      <Footer
        style={{
          bottom: "0px",
          position: "fixed",
          width: "100%",
          textAlign: "center",
        }}
      >
        <p> Copyright © {new Date().getFullYear()}</p>
      </Footer>
    </>
  );
};

export default Unauthorized;
