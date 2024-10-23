import React, { useEffect } from "react";
import { Layout, Row, Col, Typography, Spin, Result } from "antd";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { logoutAction, authAction } from "../../redux/actions";

const { Title } = Typography;
const { Footer, Content } = Layout;

const Auth = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const location = useLocation();
  const search = location.search;
  let urlParams = new URLSearchParams(search);

  const { loading: authLoading, error: authError } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (urlParams.get("token")) {
      //Do Authentication
      dispatch(logoutAction(navigate));
      dispatch(authAction(urlParams.get("token"), navigate));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      {/* <Layout> */}
      <Content
        style={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {authLoading ? (
          <Spin tip="Authenticating, please wait...">
            <Row>
              <Col span={24}>
                <Title className="mb-15">Authenticating</Title>
              </Col>
            </Row>
          </Spin>
        ) : authError ? (
          <Result
            status="500"
            title="Server Error"
            subTitle="Sorry, something went wrong. Please contact support."
          />
        ) : (
          ""
        )}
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
      {/* </Layout> */}
    </>
  );
};

export default Auth;
