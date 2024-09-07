import React from "react";

import { Layout, Result, Button } from "antd";
const { Header, Footer, Content } = Layout;

const handleRedirect = () => {
  const newUrl = process.env.REACT_APP_AUTH_REROUTE_URL;
  if (newUrl) {
    window.location.href = newUrl; // This redirects and refreshes the page
  } else {
    console.error("REDIRECT_URL is not defined in the .env file");
  }
};

const Unauthorized = () => {
  return (
    <>
      <Layout>
        <Header style={{ background: "#fff" }}></Header>
        <Content style={{ margin: "60px" }}>
          <Result
            status="403"
            title="403"
            subTitle="Sorry, your session has expired, please reopen the link."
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
          <p> Copyright © 2024</p>
        </Footer>
      </Layout>
    </>
  );
};

export default Unauthorized;
