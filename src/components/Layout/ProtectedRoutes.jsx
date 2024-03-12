import { Row, Col, Layout, Divider, Typography, Avatar, Spin } from "antd";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
// import appLogo from "../../assets/images/ali_sons_plain_logo.png";
// import appLogo from "../../assets/images/app_logo.png";
import appLogo from "../../assets/images/app_logo1.png";
import { AppSidebar, AppFooter, AppHeader } from "../../components";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { getProfileAction } from "../../redux/AuthActions.js";

const { Title } = Typography;
const { Sider, Content } = Layout;

const ProtectedRoutes = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem("token") ? true : false;
  const profileLoading = useSelector((state) => state.profile.loading);
  const profile = useSelector((state) => state.profile.data);

  const { loading: spinning } = useSelector((state) => state.screenLoader);

  useEffect(() => {
    if (isAuthenticated) {
      console.log("isAuthenticated");
      dispatch(getProfileAction(navigate));
    }
  }, [isAuthenticated]);

  // useEffect(() => {
  //   if (profile && profile.roleId !== 1) {
  //     navigate("/bookings");
  //   }
  // }, [navigate, profile]);

  return isAuthenticated === true ? (
    <Layout hasSider>
      <Sider
        style={{
          overflow: "auto",
          height: "100vh",
          position: "sticky",
          left: 0,
          top: 0,
          bottom: 0,
        }}
        // className="sidebar"
        breakpoint={"lg"}
        theme="light"
        collapsedWidth={0}
        trigger={null}
      >
        <Row
          style={{ marginTop: "10px", alignItems: "center" }}
          justify="center"
        >
          <Col>
            <Avatar size={50} shape="square" src={appLogo} />
          </Col>
          <Col>
            <Title level={5} style={{ marginTop: "12px", marginLeft: "5px" }}>
              Booking App
            </Title>
          </Col>
        </Row>
        <Divider style={{ margin: "16px 0px" }} />
        <AppSidebar profileLoading={profileLoading} profile={profile} />
      </Sider>
      <Layout>
        <AppHeader />
        <Spin tip="Loading..." spinning={spinning}>
          <Content style={{ margin: "8px 8px 0", overflow: "initial" }}>
            <div
              style={{
                height: "100%",
              }}
            >
              <Outlet />
            </div>
          </Content>
        </Spin>
        <AppFooter />
      </Layout>
    </Layout>
  ) : (
    <Navigate to="/unauthorized" replace />
  );
};
export default ProtectedRoutes;
